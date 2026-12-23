#!/usr/bin/env node
// explain-implementation-inline: a local page whose threads the agent answers.
// One file, Node built-ins only. The server speaks HTTP and files; nothing in it is specific to an agent.
import { createServer } from 'node:http';
import {
  readFileSync, writeFileSync, existsSync, appendFileSync, statSync,
  openSync, readSync, closeSync, unlinkSync, renameSync,
} from 'node:fs';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const UI = join(dirname(SELF), 'review-ui.js');
const SUMMARY = 'review-summary';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.woff': 'font/woff',
}; // the thread of the list of changes; no item of a page may use this id

const USAGE = `Usage: review.mjs <command> <page-dir> [args]

  start <dir> [--port N] [--wake "<cmd>"]   start the server for <dir>/index.html; prints the page URL
  serve <dir> [--port N] [--listen ADDR] [--public-port N] [--wake "<cmd>"]
                                            run the server in the foreground, e.g. in a container: it listens on
                                            ADDR (default 127.0.0.1) and takes requests for 127.0.0.1:<public port>
  watch <dir> [--nul]                       one JSON line per event: what still waits first, then each new one
                                            (--nul: new events only, each as type, thread, item and text ended by NUL)
  threads <dir> [--open]                    print the threads as JSON (--open: only those waiting for an answer)
  reply <dir> <thread-id> <text>            answer in a thread
  resolve <dir> <thread-id>                 mark a thread resolved
  summary <dir> <text>                      post the list of changes at the top of the page, for the person to confirm
  close <dir> <text>                        close the review with a last message: what was agreed and the next step
  stop <dir>                                stop the server

--wake runs a shell command for every event, with REVIEW_DIR, REVIEW_EVENT, REVIEW_THREAD,
REVIEW_ITEM and REVIEW_TEXT in its environment, for a harness that cannot watch a stream.`;

const paths = (dir) => ({
  page: join(dir, 'index.html'),
  threads: join(dir, 'threads.json'),
  review: join(dir, 'review.json'),
  events: join(dir, 'events.jsonl'),
  server: join(dir, 'server.json'),
  lastPort: join(dir, '.last-port'),
  log: join(dir, 'server.log'),
});
const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback);
const writeJson = (f, v, mode = 0o644) => {
  writeFileSync(`${f}.tmp`, JSON.stringify(v, null, 2) + '\n', { mode });
  renameSync(`${f}.tmp`, f);
};
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
const die = (msg) => {
  process.stderr.write(msg + '\n');
  process.exit(1);
};
// A thread waits for an answer when its last message is a question; the person's confirmation of the list is none.
const waiting = (t) => t.status !== 'resolved' && t.messages.at(-1)?.from === 'user' && !t.messages.at(-1).confirm;
const running = (dir) => {
  const s = readJson(paths(dir).server, null);
  return s && alive(s.pid) ? s : null;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- server ----------
function serve(dir, { port, wake, listen = '127.0.0.1', publicPort } = {}) {
  const p = paths(dir);
  if (!existsSync(p.page)) die(`no index.html in ${dir}`);
  const token = randomUUID();
  let threads = readJson(p.threads, {});
  // The state of the review: open -> finishing (Finish pressed) -> confirm (list posted) -> confirmed -> closed.
  let review = readJson(p.review, { state: 'open' });
  if (review.state === 'closed') {
    // A new round: the summary of the last one is in changes.md.
    review = { state: 'open' };
    delete threads[SUMMARY];
    writeJson(p.threads, threads);
  }
  writeJson(p.review, review);
  let hosts = new Set();
  let origins = new Set();
  const save = () => writeJson(p.threads, threads);
  const setState = (state, extra = {}) => {
    review = { ...review, state, ...extra, at: new Date().toISOString() };
    writeJson(p.review, review);
  };
  const log = (...a) => process.stderr.write(`[explain-implementation-inline] ${a.join(' ')}\n`);
  const pageVersion = () => (existsSync(p.page) ? statSync(p.page).mtimeMs : 0);

  const json = (res, code, body) => {
    res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(body));
  };
  const body = (req) =>
    new Promise((ok, ko) => {
      let b = '';
      req.on('data', (c) => {
        b += c;
        if (b.length > 100_000) req.destroy(new Error('too large'));
      });
      req.on('end', () => {
        try {
          ok(JSON.parse(b || '{}'));
        } catch (e) {
          ko(e);
        }
      });
      req.on('error', ko);
    });
  const text = (v) => typeof v === 'string' && v.trim().length > 0;
  const message = (id, item, from, t, extra = {}) => {
    const th = (threads[id] ??= { item, status: 'open', messages: [] });
    if (from === 'user') th.status = 'open';
    th.messages.push({ from, text: t, at: new Date().toISOString(), ...extra });
    save();
    return th;
  };

  // Every event goes to the events file, and to the wake command when there is one.
  // The wake command gets the values in its environment, never in its text.
  const emit = (ev) => {
    appendFileSync(p.events, JSON.stringify(ev) + '\n');
    if (!wake) return;
    const env = {
      ...process.env,
      REVIEW_DIR: dir, REVIEW_EVENT: ev.type,
      REVIEW_THREAD: ev.thread_id ?? '', REVIEW_ITEM: ev.item ?? '', REVIEW_TEXT: ev.text ?? '',
    };
    const child = spawn('/bin/sh', ['-c', wake], { env, stdio: 'ignore', detached: true });
    child.on('error', (e) => log('wake command failed:', e.message));
    child.unref();
  };

  const server = createServer(async (req, res) => {
    try {
      if (!hosts.has(req.headers.host)) return json(res, 403, { error: 'host' }); // blocks DNS rebinding
      const url = new URL(req.url, 'http://localhost');

      if (req.method === 'GET' && url.pathname === '/') {
        if (!existsSync(p.page)) return json(res, 404, { error: 'no page' });
        const ui = `<script>window.REVIEW_TOKEN=${JSON.stringify(token)};</script>\n<script>\n${readFileSync(UI, 'utf8')}\n</script>\n`;
        let html = readFileSync(p.page, 'utf8');
        html = html.includes('</body>') ? html.replace('</body>', () => ui + '</body>') : html + ui;
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        return res.end(html);
      }

      // A mockup framed by the page, and the files it links: mockup.html and assets/, nothing else of the folder.
      if (req.method === 'GET' && (url.pathname === '/mockup.html' || url.pathname.startsWith('/assets/'))) {
        const rel = decodeURIComponent(url.pathname.slice(1));
        const file = resolve(dir, rel);
        if (rel.split('/').includes('..') || !file.startsWith(resolve(dir, rel === 'mockup.html' ? '' : 'assets') + sep) || !existsSync(file) || !statSync(file).isFile()) {
          return json(res, 404, { error: 'not found' });
        }
        const type = TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
        res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
        return res.end(readFileSync(file));
      }

      // Every other call carries the token: the page gets it when served, the command line reads it from server.json.
      if (req.headers['x-review-token'] !== token) return json(res, 403, { error: 'token' });
      if (req.headers.origin && !origins.has(req.headers.origin)) return json(res, 403, { error: 'origin' });

      if (req.method === 'GET' && url.pathname === '/threads') return json(res, 200, threads);
      if (req.method === 'GET' && url.pathname === '/state') {
        return json(res, 200, { page_version: pageVersion(), review: { state: review.state }, threads });
      }
      if (req.method !== 'POST') return json(res, 404, { error: 'not found' });

      const b = await body(req);
      const closed = review.state === 'closed';

      // From the page.
      if (url.pathname === '/finish') {
        if (closed) return json(res, 409, { error: 'the review is closed' });
        if (review.state === 'open') {
          setState('finishing');
          emit({ type: 'finish', at: review.at });
        }
        return json(res, 200, { ok: true, state: review.state });
      }
      if (url.pathname === '/confirm') {
        if (review.state !== 'confirm') return json(res, 409, { error: 'no list of changes to confirm' });
        message(SUMMARY, 'Review summary', 'user', 'Confirmed.', { confirm: true });
        setState('confirmed');
        emit({ type: 'confirm', at: review.at });
        return json(res, 200, { ok: true });
      }

      // From the command line: the list of changes, and the end of the review.
      if (url.pathname === '/summary' || url.pathname === '/close') {
        if (!text(b.text)) return json(res, 400, { error: 'text is required' });
        if (closed) return json(res, 409, { error: 'the review is closed' });
        message(SUMMARY, 'Review summary', 'agent', b.text);
        setState(url.pathname === '/summary' ? 'confirm' : 'closed');
        return json(res, 200, { ok: true });
      }

      if (!text(b.thread_id) || !/^[A-Za-z0-9_-]{1,100}$/.test(b.thread_id)) return json(res, 400, { error: 'thread_id' });

      if (url.pathname === '/ask') {
        if (closed) return json(res, 409, { error: 'the review is closed' });
        if (!text(b.text) || !text(b.item)) return json(res, 400, { error: 'item and text are required' });
        const t = message(b.thread_id, b.item, 'user', b.text);
        // A reply to the list of changes corrects it: the agent posts the list again.
        if (b.thread_id === SUMMARY && review.state === 'confirm') setState('finishing');
        emit({ type: 'question', thread_id: b.thread_id, item: t.item, text: b.text, at: t.messages.at(-1).at });
        return json(res, 200, { ok: true });
      }

      const t = threads[b.thread_id];
      if (!t) return json(res, 404, { error: 'no such thread' });
      if (url.pathname === '/reply') {
        if (!text(b.text)) return json(res, 400, { error: 'text is required' });
        message(b.thread_id, t.item, 'agent', b.text);
        return json(res, 200, { ok: true });
      }
      if (url.pathname === '/resolve') {
        t.status = 'resolved';
        save();
        return json(res, 200, { ok: true });
      }
      return json(res, 404, { error: 'not found' });
    } catch (e) {
      return json(res, 400, { error: e.message });
    }
  });

  // Take the port of the last run of this folder, so the link stays the same; any free port when it is taken.
  let wanted = port ?? (existsSync(p.lastPort) ? Number(readFileSync(p.lastPort, 'utf8')) || 0 : 0);
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE' && port === undefined && wanted !== 0) {
      wanted = 0;
      return server.listen(0, listen);
    }
    die(`server error: ${e.message}`);
  });
  server.on('listening', () => {
    // In a container the page is reached on the port published on the machine, not on the one inside.
    // The command line in the same container still calls the port inside.
    const inside = server.address().port;
    const actual = publicPort ?? inside;
    const ports = new Set([actual, inside]);
    hosts = new Set([...ports].flatMap((n) => [`127.0.0.1:${n}`, `localhost:${n}`]));
    origins = new Set([...hosts].map((h) => `http://${h}`));
    writeFileSync(p.lastPort, String(actual));
    writeJson(p.server, { pid: process.pid, port: inside, token, url: `http://127.0.0.1:${actual}/`, dir }, 0o600);
    log(`serving ${dir} at http://127.0.0.1:${actual}/`);
  });
  server.listen(wanted, listen);

  const quit = () => {
    if (readJson(p.server, {}).pid === process.pid) unlinkSync(p.server);
    process.exit(0);
  };
  process.on('SIGTERM', quit);
  process.on('SIGINT', quit);
}

// ---------- commands ----------
async function start(dir, opts) {
  const s = running(dir);
  if (s) return console.log(`Review page: ${s.url}`);
  const p = paths(dir);
  if (!existsSync(p.page)) die(`no index.html in ${dir}`);
  const args = [SELF, 'serve', dir];
  if (opts.port !== undefined) args.push('--port', String(opts.port));
  if (opts.wake) args.push('--wake', opts.wake);
  const log = openSync(p.log, 'a');
  const child = spawn(process.execPath, args, { detached: true, stdio: ['ignore', log, log] });
  child.unref();
  for (let i = 0; i < 50; i++) {
    await sleep(100);
    const now = readJson(p.server, null);
    if (now?.pid === child.pid) return console.log(`Review page: ${now.url}`);
    if (!alive(child.pid)) break;
  }
  die(`server did not start; see ${p.log}`);
}

function watch(dir, { nul } = {}) {
  const p = paths(dir);
  const out = (o) => process.stdout.write(JSON.stringify(o) + '\n');
  // --nul feeds a wake command run outside, e.g. outside a container: the new events only, as the server
  // itself would wake for them, each as four fields ended by NUL, safe for any text.
  const field = (v) => String(v ?? '').replaceAll('\0', '');
  const fields = (e) => process.stdout.write([e.type, e.thread_id, e.item, e.text].map(field).join('\0') + '\0');
  // Catch up first with what still waits, so a watch started again loses nothing.
  const threads = nul ? {} : readJson(p.threads, {});
  for (const [id, t] of Object.entries(threads)) {
    if (waiting(t)) out({ type: 'question', thread_id: id, item: t.item, text: t.messages.at(-1).text, pending: true });
  }
  const state = nul ? 'open' : readJson(p.review, { state: 'open' }).state;
  if (state === 'finishing' && !(threads[SUMMARY] && waiting(threads[SUMMARY]))) out({ type: 'finish', pending: true });
  if (state === 'confirmed') out({ type: 'confirm', pending: true });

  let pos = existsSync(p.events) ? statSync(p.events).size : 0;
  let rest = '';
  setInterval(() => {
    if (!running(dir)) {
      if (!nul) out({ type: 'server-stopped', dir });
      process.exit(0);
    }
    if (!existsSync(p.events)) return;
    const size = statSync(p.events).size;
    if (size < pos) pos = 0;
    if (size === pos) return;
    const fd = openSync(p.events, 'r');
    const buf = Buffer.alloc(size - pos);
    readSync(fd, buf, 0, buf.length, pos);
    closeSync(fd);
    pos = size;
    const lines = (rest + buf.toString('utf8')).split('\n');
    rest = lines.pop();
    for (const l of lines) {
      if (!l.trim()) continue;
      if (!nul) process.stdout.write(l + '\n');
      else {
        try { fields(JSON.parse(l)); } catch { /* a line cut by a crash */ }
      }
    }
  }, 500);
}

async function post(dir, path, payload) {
  const s = running(dir) ?? die(`no review server for ${dir}; run: review.mjs start ${dir}`);
  const r = await fetch(`http://127.0.0.1:${s.port}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-review-token': s.token },
    body: JSON.stringify(payload),
  });
  const out = await r.json();
  if (!r.ok) die(`error: ${out.error}`);
  console.log('ok');
}

async function stop(dir) {
  const s = running(dir);
  if (!s) return console.log('not running');
  // Right after a close, give the open page time to fetch the last message.
  const review = readJson(paths(dir).review, {});
  if (review.state === 'closed' && review.at) {
    const left = 3000 - (Date.now() - Date.parse(review.at));
    if (left > 0) await sleep(left);
  }
  process.kill(s.pid, 'SIGTERM');
  for (let i = 0; i < 30 && alive(s.pid); i++) await sleep(100);
  console.log('stopped');
}

// ---------- main ----------
const argv = process.argv.slice(2);
const opts = {};
const pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--port') opts.port = Number(argv[++i]);
  else if (argv[i] === '--wake') opts.wake = argv[++i];
  else if (argv[i] === '--open') opts.open = true;
  else if (argv[i] === '--nul') opts.nul = true;
  else if (argv[i] === '--listen') opts.listen = argv[++i];
  else if (argv[i] === '--public-port') opts.publicPort = Number(argv[++i]);
  else pos.push(argv[i]);
}
const [cmd, dirArg, ...rest] = pos;
if (!cmd || !dirArg) die(USAGE);
const dir = resolve(dirArg);

switch (cmd) {
  case 'serve': serve(dir, opts); break;
  case 'start': await start(dir, opts); break;
  case 'watch': watch(dir, opts); break;
  case 'threads': {
    const all = readJson(paths(dir).threads, {});
    const out = opts.open ? Object.fromEntries(Object.entries(all).filter(([, t]) => waiting(t))) : all;
    console.log(JSON.stringify(out, null, 2));
    break;
  }
  case 'reply':
    if (rest.length < 2) die(USAGE);
    await post(dir, '/reply', { thread_id: rest[0], text: rest.slice(1).join(' ') });
    break;
  case 'resolve':
    if (!rest[0]) die(USAGE);
    await post(dir, '/resolve', { thread_id: rest[0] });
    break;
  case 'summary':
  case 'close':
    if (!rest.length) die(USAGE);
    await post(dir, `/${cmd}`, { text: rest.join(' ') });
    break;
  case 'stop': await stop(dir); break;
  default: die(USAGE);
}
