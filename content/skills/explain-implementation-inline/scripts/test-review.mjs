// Tests of review.mjs, in the image the skill runs it in, the IMAGE of scripts/review:
//   docker run --rm -v "$PWD:/app:ro" -w /app <IMAGE> node --test test-review.mjs
// The wrapper itself: bash test-review.sh
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { request } from 'node:http';
import { mkdtempSync, writeFileSync, readFileSync, statSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REVIEW = join(dirname(fileURLToPath(import.meta.url)), 'review.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (...args) => execFileSync(process.execPath, [REVIEW, ...args], { encoding: 'utf8' }).trim();

function page(html = '<!DOCTYPE html><html><body><main><div data-review-id="d-one" data-review-title="One"><h3>One</h3></div></main></body></html>') {
  const dir = mkdtempSync(join(tmpdir(), 'explain-implementation-'));
  writeFileSync(join(dir, 'index.html'), html);
  return dir;
}
const server = (dir) => JSON.parse(readFileSync(join(dir, 'server.json'), 'utf8'));
async function pageToken(url) {
  const html = await (await fetch(url)).text();
  return html.match(/REVIEW_TOKEN="([^"]+)"/)[1];
}
async function ask(dir, body, extra = {}) {
  const s = server(dir);
  const token = await pageToken(s.url);
  return fetch(`${s.url}ask`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-review-token': token, origin: s.url.replace(/\/$/, ''), ...extra },
    body: JSON.stringify(body),
  });
}
// The status of a GET with a given Host header, which fetch does not let a caller set.
const status = (url, host) =>
  new Promise((ok, ko) => {
    const req = request(url, { headers: { host } }, (res) => { res.resume(); ok(res.statusCode); });
    req.on('error', ko);
    req.end();
  });
function cleanup(dir) {
  try { run('stop', dir); } catch { /* already stopped */ }
  rmSync(dir, { recursive: true, force: true });
}

test('start serves the page with the interface and the token', async () => {
  const dir = page();
  try {
    assert.match(run('start', dir), /^Review page: http:\/\/127\.0\.0\.1:\d+\/$/);
    assert.equal(run('start', dir), `Review page: ${server(dir).url}`, 'a second start reuses the running server');
    const html = await (await fetch(server(dir).url)).text();
    assert.match(html, /window\.REVIEW_TOKEN="[0-9a-f-]{36}"/);
    assert.match(html, /data-review-id/);
    assert.equal(statSync(join(dir, 'server.json')).mode & 0o777, 0o600, 'server.json is readable by its owner only');
  } finally {
    cleanup(dir);
  }
});

test('the server refuses a foreign host, a missing token and a foreign origin', async () => {
  const dir = page();
  try {
    run('start', dir);
    const s = server(dir);
    assert.equal((await fetch(`${s.url}threads`)).status, 403, 'no token');
    assert.equal(await status(s.url, 'evil.example'), 403, 'foreign host');
    const r = await ask(dir, { thread_id: 'd-one', item: 'One', text: 'hi' }, { origin: 'http://evil.example' });
    assert.equal(r.status, 403, 'foreign origin');
    const bad = await ask(dir, { thread_id: '../x', item: 'One', text: 'hi' });
    assert.equal(bad.status, 400, 'a thread id outside the allowed characters');
  } finally {
    cleanup(dir);
  }
});

test('ask, reply, resolve and a new question that opens the thread again', async () => {
  const dir = page();
  try {
    run('start', dir);
    assert.equal((await ask(dir, { thread_id: 'd-one', item: 'One', text: 'Why?' })).status, 200);
    assert.deepEqual(Object.keys(JSON.parse(run('threads', dir, '--open'))), ['d-one']);
    assert.equal(run('reply', dir, 'd-one', 'Because.'), 'ok');
    assert.deepEqual(JSON.parse(run('threads', dir, '--open')), {}, 'answered: no longer waiting');
    assert.equal(run('resolve', dir, 'd-one'), 'ok');
    let t = JSON.parse(run('threads', dir))['d-one'];
    assert.equal(t.status, 'resolved');
    assert.deepEqual(t.messages.map((m) => m.from), ['user', 'agent']);
    await ask(dir, { thread_id: 'd-one', item: 'One', text: 'And then?' });
    t = JSON.parse(run('threads', dir))['d-one'];
    assert.equal(t.status, 'open', 'a new question opens a resolved thread');
    const events = readFileSync(join(dir, 'events.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
    assert.deepEqual(events.map((e) => e.text), ['Why?', 'And then?']);
  } finally {
    cleanup(dir);
  }
});

test('/state gives the page version, which changes when the page is rebuilt', async () => {
  const dir = page();
  try {
    run('start', dir);
    const s = server(dir);
    const token = await pageToken(s.url);
    const state = async () => (await fetch(`${s.url}state`, { headers: { 'x-review-token': token } })).json();
    const before = (await state()).page_version;
    await sleep(20);
    writeFileSync(join(dir, 'index.html'), '<!DOCTYPE html><html><body><main>rebuilt</main></body></html>');
    assert.notEqual((await state()).page_version, before);
  } finally {
    cleanup(dir);
  }
});

test('watch repeats the waiting questions first, then streams new ones, and ends when the server stops', async () => {
  const dir = page();
  try {
    run('start', dir);
    await ask(dir, { thread_id: 'd-one', item: 'One', text: 'Waiting before the watch' });
    const w = spawn(process.execPath, [REVIEW, 'watch', dir]);
    const lines = [];
    let buf = '';
    w.stdout.on('data', (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        lines.push(JSON.parse(buf.slice(0, i)));
        buf = buf.slice(i + 1);
      }
    });
    await sleep(300);
    await ask(dir, { thread_id: 'd-two', item: 'Two', text: 'New after the watch' });
    await sleep(900);
    run('stop', dir);
    await new Promise((r) => w.on('exit', r));
    assert.equal(lines[0].pending, true);
    assert.equal(lines[0].text, 'Waiting before the watch');
    assert.equal(lines[1].text, 'New after the watch');
    assert.equal(lines.at(-1).type, 'server-stopped');
  } finally {
    cleanup(dir);
  }
});

test('the wake command gets the question in its environment, never in its text', async () => {
  const dir = page();
  const out = join(dir, 'wake.txt');
  try {
    run('start', dir, '--wake', `printf '%s|%s|%s' "$REVIEW_THREAD" "$REVIEW_ITEM" "$REVIEW_TEXT" > '${out}'`);
    const text = 'quote " and $(touch injected) stay text';
    await ask(dir, { thread_id: 'd-one', item: 'One', text });
    for (let i = 0; i < 20 && !existsSync(out); i++) await sleep(100);
    assert.equal(readFileSync(out, 'utf8'), `d-one|One|${text}`);
    assert.equal(existsSync(join(dir, 'injected')), false);
  } finally {
    cleanup(dir);
  }
});

test('each page folder has its own server, and a restart takes the last port again', async () => {
  const a = page();
  const b = page();
  try {
    run('start', a);
    run('start', b);
    const pa = server(a).port;
    assert.notEqual(pa, server(b).port);
    run('stop', a);
    assert.equal(existsSync(join(a, 'server.json')), false);
    run('start', a);
    assert.equal(server(a).port, pa, 'same link after a restart');
  } finally {
    cleanup(a);
    cleanup(b);
  }
});

async function pagePost(dir, path, body = {}) {
  const s = server(dir);
  const token = await pageToken(s.url);
  return fetch(`${s.url}${path.replace(/^\//, '')}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-review-token': token, origin: s.url.replace(/\/$/, '') },
    body: JSON.stringify(body),
  });
}
const reviewState = (dir) => JSON.parse(readFileSync(join(dir, 'review.json'), 'utf8')).state;
const events = (dir) => readFileSync(join(dir, 'events.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);

test('finish from the page, a correction, confirm, and close', async () => {
  const dir = page();
  try {
    run('start', dir);
    assert.equal(reviewState(dir), 'open');
    assert.equal((await pagePost(dir, '/confirm')).status, 409, 'nothing to confirm before a list');
    assert.equal((await pagePost(dir, '/finish')).status, 200);
    assert.equal((await pagePost(dir, '/finish')).status, 200, 'a second press changes nothing');
    assert.equal(reviewState(dir), 'finishing');
    assert.deepEqual(events(dir).map((e) => e.type), ['finish']);

    assert.equal(run('summary', dir, '- One: rename it'), 'ok');
    assert.equal(reviewState(dir), 'confirm');
    await ask(dir, { thread_id: 'review-summary', item: 'Review summary', text: 'Also drop Two' });
    assert.equal(reviewState(dir), 'finishing', 'a reply to the list asks for a new list');
    run('summary', dir, '- One: rename it\n- Two: drop it');
    assert.equal((await pagePost(dir, '/confirm')).status, 200);
    assert.equal(reviewState(dir), 'confirmed');
    assert.deepEqual(events(dir).map((e) => e.type), ['finish', 'question', 'confirm']);

    run('close', dir, 'Next: rerun from the feature pack.');
    assert.equal(reviewState(dir), 'closed');
    const summary = JSON.parse(run('threads', dir))['review-summary'].messages.map((m) => `${m.from}: ${m.text}`);
    assert.deepEqual(summary, [
      'agent: - One: rename it', 'user: Also drop Two', 'agent: - One: rename it\n- Two: drop it',
      'user: Confirmed.', 'agent: Next: rerun from the feature pack.',
    ]);
    assert.equal((await ask(dir, { thread_id: 'd-one', item: 'One', text: 'late' })).status, 409, 'a closed review takes no question');
  } finally {
    cleanup(dir);
  }
});

test('watch repeats a finish or a confirm that still waits', async () => {
  const dir = page();
  try {
    run('start', dir);
    await pagePost(dir, '/finish');
    const first = execFileSync('sh', ['-c', `node '${REVIEW}' watch '${dir}' & p=$!; sleep 1; kill $p`], { encoding: 'utf8' });
    assert.deepEqual(first.trim().split('\n').map(JSON.parse), [{ type: 'finish', pending: true }]);
    run('summary', dir, '- One: rename it');
    await pagePost(dir, '/confirm');
    const second = execFileSync('sh', ['-c', `node '${REVIEW}' watch '${dir}' & p=$!; sleep 1; kill $p`], { encoding: 'utf8' });
    assert.deepEqual(second.trim().split('\n').map(JSON.parse), [{ type: 'confirm', pending: true }]);
  } finally {
    cleanup(dir);
  }
});

test('a closed review opens again as a new round on the next start, without the old summary', async () => {
  const dir = page();
  try {
    run('start', dir);
    await ask(dir, { thread_id: 'd-one', item: 'One', text: 'Why?' });
    await pagePost(dir, '/finish');
    run('summary', dir, 'No changes.');
    run('close', dir, 'Accepted.');
    run('stop', dir);
    run('start', dir);
    assert.equal(reviewState(dir), 'open');
    const threads = JSON.parse(run('threads', dir));
    assert.deepEqual(Object.keys(threads), ['d-one'], 'the item threads stay, the summary goes');
  } finally {
    cleanup(dir);
  }
});

test('in a container: serve takes requests for the published port and the port inside, and no other', async () => {
  const dir = page();
  const child = spawn(process.execPath, [REVIEW, 'serve', dir, '--port', '0', '--listen', '127.0.0.1', '--public-port', '51999'], { stdio: 'ignore' });
  try {
    for (let i = 0; i < 50 && !existsSync(join(dir, 'server.json')); i++) await sleep(100);
    const s = server(dir);
    assert.equal(s.url, 'http://127.0.0.1:51999/', 'the link names the published port');
    assert.equal(readFileSync(join(dir, '.last-port'), 'utf8'), '51999', 'a restart asks for the published port again');
    const inside = `http://127.0.0.1:${s.port}/`;
    assert.equal(await status(inside, '127.0.0.1:51999'), 200, 'the page, as the browser asks for it');
    assert.equal(await status(inside, `127.0.0.1:${s.port}`), 200, 'the command line in the container');
    assert.equal(await status(inside, '127.0.0.1:1'), 403, 'any other port');
    assert.throws(() => run('reply', dir, 'd-none', 'x'), (e) => /no such thread/.test(e.stderr),
      'the command line reaches the server: an unknown thread, not a refused host');
  } finally {
    child.kill('SIGTERM');
    rmSync(dir, { recursive: true, force: true });
  }
});

test('watch --nul gives the new events only, as four fields ended by NUL', async () => {
  const dir = page();
  try {
    run('start', dir);
    await ask(dir, { thread_id: 'd-one', item: 'One', text: 'waiting before the watch' });
    const lines = [];
    const w = spawn(process.execPath, [REVIEW, 'watch', dir, '--nul']);
    w.stdout.on('data', (d) => lines.push(d.toString()));
    await sleep(700);
    await ask(dir, { thread_id: 'd-one', item: 'One', text: 'two\nlines' });
    await sleep(900);
    run('stop', dir);
    await new Promise((r) => w.on('exit', r));
    assert.equal(lines.join(''), 'question\0d-one\0One\0two\nlines\0', 'no catch-up, no line for the stop');
  } finally {
    cleanup(dir);
  }
});

test('the server serves the framed mockup and its assets, and no other file of the folder', async () => {
  const dir = page();
  try {
    writeFileSync(join(dir, 'mockup.html'), '<!DOCTYPE html><p>mockup</p>');
    execFileSync('mkdir', ['-p', join(dir, 'assets')]);
    writeFileSync(join(dir, 'assets', 'logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
    run('start', dir);
    const s = server(dir);
    const get = (p) => fetch(`${s.url}${p}`);
    const mock = await get('mockup.html');
    assert.equal(mock.status, 200);
    assert.match(mock.headers.get('content-type'), /text\/html/);
    assert.equal((await get('assets/logo.svg')).headers.get('content-type'), 'image/svg+xml');
    for (const p of ['server.json', 'threads.json', 'assets/../server.json', 'assets/%2e%2e/server.json', 'assets/missing.png', 'assets']) {
      assert.ok([403, 404].includes((await get(p)).status), `${p} is refused`);
    }
  } finally {
    cleanup(dir);
  }
});
