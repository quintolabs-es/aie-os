// Thread interface that the server adds to the page: a thread under every element marked data-review-id,
// a box for threads whose item is no longer on the page, a notice when the page is rebuilt, and the review bar:
// the Finish button, the list of changes to confirm, and the last message of the review.
// Every text goes in with textContent; nothing from a thread or the page is parsed as HTML.
{
  const headers = { 'content-type': 'application/json', 'x-review-token': window.REVIEW_TOKEN };
  const SUMMARY = 'review-summary';

  const style = document.createElement('style');
  style.textContent = `
    :root { --ir-line:#d9d9d4; --ir-muted:#6b6b66; --ir-me:#e8f0fe; --ir-agent:#f1f1ee; --ir-accent:#1f6feb; --ir-field:#fff; --ir-ink:#1d1d1b; --ir-card:#fff; }
    @media (prefers-color-scheme: dark) {
      :root { --ir-line:#3a3a36; --ir-muted:#9a9a94; --ir-me:#1c2b45; --ir-agent:#262624; --ir-accent:#6ea8fe; --ir-field:#141413; --ir-ink:#ececea; --ir-card:#1e1e1c; }
    }
    .ir-box { margin-top:14px; border-top:1px solid var(--ir-line); padding-top:10px; font:14px/1.5 system-ui,-apple-system,sans-serif; color:var(--ir-ink); }
    .ir-toggle { font:inherit; background:none; border:1px solid var(--ir-line); border-radius:999px; padding:3px 12px; color:var(--ir-ink); cursor:pointer; }
    .ir-toggle.ir-wait { border-color:var(--ir-accent); }
    .ir-toggle.ir-done { color:var(--ir-muted); }
    .ir-panel { margin-top:10px; }
    .ir-msgs { display:flex; flex-direction:column; gap:8px; margin-bottom:10px; }
    .ir-msg { padding:8px 12px; border-radius:8px; white-space:pre-wrap; overflow-wrap:anywhere; max-width:90%; }
    .ir-msg.user { background:var(--ir-me); align-self:flex-end; }
    .ir-msg.agent { background:var(--ir-agent); align-self:flex-start; }
    .ir-who { display:block; font-size:12px; color:var(--ir-muted); }
    .ir-note { color:var(--ir-muted); font-style:italic; font-size:13px; }
    .ir-form { display:flex; gap:8px; }
    .ir-form[hidden] { display:none; }
    .ir-form textarea { flex:1; min-width:0; min-height:44px; resize:vertical; font:inherit; padding:8px; border:1px solid var(--ir-line); border-radius:8px; background:var(--ir-field); color:var(--ir-ink); }
    .ir-form button, .ir-banner button { font:inherit; padding:8px 16px; border:0; border-radius:8px; background:var(--ir-accent); color:#fff; cursor:pointer; }
    .ir-err { color:#d1242f; font-size:13px; margin:6px 0 0; }
    .ir-orphans { max-width:860px; margin:24px auto; padding:0 16px; font:14px/1.5 system-ui,-apple-system,sans-serif; color:var(--ir-ink); }
    .ir-orphans h2 { font-size:17px; margin:0 0 4px; }
    .ir-orphans > p { color:var(--ir-muted); margin:0 0 12px; }
    .ir-orphan { background:var(--ir-card); border:1px solid var(--ir-line); border-radius:10px; padding:14px 16px; margin-bottom:12px; }
    .ir-orphan h3 { font-size:15px; margin:0; }
    .ir-bar { max-width:860px; margin:16px auto 0; padding:0 16px; font:14px/1.5 system-ui,-apple-system,sans-serif; color:var(--ir-ink); }
    .ir-bar-in { background:var(--ir-card); border:1px solid var(--ir-line); border-radius:10px; padding:12px 16px; }
    .ir-bar-in.ir-active { border-color:var(--ir-accent); }
    .ir-bar-row { display:flex; gap:12px; align-items:center; justify-content:space-between; flex-wrap:wrap; }
    .ir-bar-row button { font:inherit; padding:6px 14px; border:0; border-radius:8px; background:var(--ir-accent); color:#fff; cursor:pointer; }
    .ir-bar-row button:disabled { opacity:.5; cursor:default; }
    .ir-status { color:var(--ir-muted); }
    .ir-summary .ir-box { border-top:0; padding-top:4px; }
    .ir-banner { position:fixed; left:50%; bottom:16px; transform:translateX(-50%); display:flex; gap:12px; align-items:center; max-width:calc(100% - 32px);
      background:var(--ir-card); color:var(--ir-ink); border:1px solid var(--ir-accent); border-radius:10px; padding:10px 14px; box-shadow:0 4px 18px rgba(0,0,0,.18); font:14px/1.4 system-ui,-apple-system,sans-serif; z-index:10; }
  `;
  document.head.append(style);

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  // One thread box under a host element.
  function attach(host, id, item, { open = false, placeholder = 'Ask about this…' } = {}) {
    const box = el('div', 'ir-box');
    const toggle = el('button', 'ir-toggle', 'Discuss');
    toggle.type = 'button';
    const panel = el('div', 'ir-panel');
    panel.hidden = !open;
    toggle.hidden = open;
    const msgs = el('div', 'ir-msgs');
    const form = el('form', 'ir-form');
    const field = el('textarea');
    field.placeholder = placeholder;
    field.setAttribute('aria-label', `Ask about ${item}`);
    const send = el('button', null, 'Send');
    send.type = 'submit';
    const err = el('p', 'ir-err');
    err.hidden = true;
    form.append(field, send);
    panel.append(msgs, form, err);
    box.append(toggle, panel);
    host.append(box);

    toggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) field.focus();
    });
    field.addEventListener('keydown', (e) => {
      // Enter sends, Shift+Enter adds a line; Enter that confirms an IME candidate does neither.
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      form.requestSubmit();
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = field.value.trim();
      if (!text) return;
      err.hidden = true;
      try {
        const r = await fetch('/ask', { method: 'POST', headers, body: JSON.stringify({ thread_id: id, item, text }) });
        if (!r.ok) throw new Error((await r.json()).error || r.status);
        field.value = '';
        refresh(true);
      } catch (x) {
        err.textContent = 'Not sent: ' + x.message;
        err.hidden = false;
      }
    });

    const render = (t) => {
      const n = t?.messages?.length ?? 0;
      const last = t?.messages?.at(-1);
      const pending = t && t.status !== 'resolved' && last?.from === 'user' && !last.confirm;
      toggle.textContent = !t ? 'Discuss' : t.status === 'resolved' ? `Resolved (${n})` : pending ? `Waiting for the agent (${n})` : `Discussion (${n})`;
      toggle.classList.toggle('ir-wait', !!pending);
      toggle.classList.toggle('ir-done', t?.status === 'resolved');
      if (pending && panel.hidden && !toggle.dataset.opened) {
        panel.hidden = false;
        toggle.dataset.opened = '1';
      }
      msgs.replaceChildren();
      for (const m of t?.messages ?? []) {
        const div = el('div', 'ir-msg ' + (m.from === 'user' ? 'user' : 'agent'));
        div.append(el('span', 'ir-who', m.from === 'user' ? 'You' : 'Agent'), document.createTextNode(m.text));
        msgs.append(div);
      }
      if (pending) msgs.append(el('div', 'ir-note', 'Waiting for the agent…'));
      if (t?.status === 'resolved') msgs.append(el('div', 'ir-note', 'Resolved. A new message opens it again.'));
    };
    render.form = form;
    return render;
  }

  const renderers = new Map();
  for (const host of document.querySelectorAll('[data-review-id]')) {
    const id = host.dataset.reviewId;
    if (id.startsWith(SUMMARY)) continue; // reserved for the review bar
    const item = host.dataset.reviewTitle || host.querySelector('h1,h2,h3,h4')?.textContent.trim() || id;
    renderers.set(id, attach(host, id, item));
  }

  // Threads whose item the page no longer shows.
  let orphanBox = null;
  function orphan(id, t) {
    if (!orphanBox) {
      orphanBox = el('section', 'ir-orphans');
      orphanBox.append(
        el('h2', null, 'Threads on items no longer on the page'),
        el('p', null, 'The page was rebuilt without these items. Their threads stay here.'),
      );
      (document.querySelector('main') || document.body).append(orphanBox);
    }
    const host = el('div', 'ir-orphan');
    host.append(el('h3', null, t.item || id));
    orphanBox.append(host);
    const render = attach(host, id, t.item || id);
    renderers.set(id, render);
    return render;
  }

  // The review bar: Finish, the list of changes to confirm, and the last message.
  const bar = el('section', 'ir-bar');
  bar.setAttribute('aria-label', 'Review');
  const barIn = el('div', 'ir-bar-in');
  const row = el('div', 'ir-bar-row');
  const status = el('span', 'ir-status', 'Ask about any item below. When you have no more questions, finish the review.');
  const finish = el('button', null, 'Finish review');
  finish.type = 'button';
  const confirm = el('button', null, 'Confirm the list');
  confirm.type = 'button';
  confirm.hidden = true;
  row.append(status, el('span'));
  row.lastChild.append(finish, confirm);
  const summaryHost = el('div', 'ir-summary');
  summaryHost.hidden = true;
  barIn.append(row, summaryHost);
  bar.append(barIn);
  const main = document.querySelector('main');
  if (main) main.prepend(bar); else document.body.prepend(bar);
  const renderSummary = attach(summaryHost, SUMMARY, 'Review summary', { open: true, placeholder: 'Reply to correct the list…' });
  renderers.set(SUMMARY, renderSummary);
  const post = async (path) => {
    const r = await fetch(path, { method: 'POST', headers, body: '{}' });
    if (!r.ok) throw new Error((await r.json()).error || r.status);
  };
  finish.addEventListener('click', async () => {
    finish.disabled = true;
    try { await post('/finish'); refresh(true); } catch (x) { status.textContent = 'Not sent: ' + x.message; finish.disabled = false; }
  });
  confirm.addEventListener('click', async () => {
    confirm.disabled = true;
    try { await post('/confirm'); refresh(true); } catch (x) { status.textContent = 'Not sent: ' + x.message; confirm.disabled = false; }
  });
  const STATUS = {
    open: 'Ask about any item below. When you have no more questions, finish the review.',
    finishing: 'The agent is collecting the changes you asked for…',
    confirm: 'Check the list of changes. Confirm it, or reply below to correct it.',
    confirmed: 'Confirmed. The agent is closing the review…',
    closed: 'The review is closed.',
  };
  function renderBar(state) {
    status.textContent = STATUS[state] || STATUS.open;
    finish.hidden = state !== 'open' && state !== 'finishing';
    finish.disabled = state !== 'open';
    confirm.hidden = state !== 'confirm';
    confirm.disabled = state !== 'confirm';
    summaryHost.hidden = state === 'open';
    renderSummary.form.hidden = state !== 'confirm';
    barIn.classList.toggle('ir-active', state !== 'open');
    for (const f of document.querySelectorAll('.ir-form')) if (f !== renderSummary.form) f.hidden = state === 'closed';
  }

  // A notice when the page file changes under an open page.
  let firstVersion = null;
  let banner = null;
  function pageChanged() {
    if (banner) return;
    banner = el('div', 'ir-banner');
    banner.setAttribute('role', 'status');
    const reload = el('button', null, 'Reload');
    reload.type = 'button';
    reload.addEventListener('click', () => location.reload());
    banner.append(el('span', null, 'This page was updated.'), reload);
    document.body.append(banner);
  }

  let seen = '';
  async function refresh(force) {
    try {
      const r = await fetch('/state', { headers });
      if (!r.ok) return;
      const { page_version, review, threads } = await r.json();
      renderBar(review?.state || 'open');
      firstVersion ??= page_version;
      if (page_version !== firstVersion) pageChanged();
      const snap = JSON.stringify(threads);
      if (!force && snap === seen) return;
      seen = snap;
      for (const [id, t] of Object.entries(threads)) if (!renderers.has(id) && !id.startsWith(SUMMARY)) orphan(id, t);
      for (const [id, render] of renderers) render(threads[id]);
    } catch {
      /* server stopped: keep the page as it is */
    }
  }
  refresh(true);
  setInterval(refresh, 1500);
}
