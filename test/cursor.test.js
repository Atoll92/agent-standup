// test/cursor.test.js: Cursor Agent CLI sessions (cursor.js) read as a call, next to a Claude Code session that must stay exactly as it was.
// Made-up agent-transcripts + chats/meta.json under a stand-in ~/.cursor, and a real server on a free port.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), crypto = require('crypto');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'as-cursor-')), CU = path.join(tmp, 'cursor'), PROJECTS = path.join(tmp, 'projects');
process.env.AGENT_STANDUP_PREFS = path.join(tmp, 'prefs.json'); process.env.AGENT_STANDUP_KOKORO_DIR = path.join(tmp, 'kokoro'); process.env.AGENT_STANDUP_PROJECTS = PROJECTS; process.env.AGENT_STANDUP_CURSOR = CU;
const get = (port, p) => new Promise((res, rej) => http.get({ port, path: p }, (x) => { let b = ''; x.on('data', (d) => { b += d; }); x.on('end', () => res({ status: x.statusCode, json: () => JSON.parse(b) })); }).on('error', rej));
const serve = async () => { const srv = require('../server.js').start(0); await new Promise((r) => srv.once('listening', r)); return { port: srv.address().port, stop: () => { srv.close(); require('../server.js').shutdown(); } }; };

const NOW = Date.now(), WORK = path.join(os.homedir(), 'work', 'shop'), HASH = crypto.createHash('md5').update(WORK).digest('hex');
const NEW = '01b00000-0000-7000-8000-00000000000a', OLD = '01b00000-0000-7000-8000-00000000000b', KID = '01b00000-0000-7000-8000-00000000000c';
const SLUG = 'home-work-shop';
const put = (id, lines, meta, mtime, sub) => {
  const dir = path.join(CU, 'projects', SLUG, 'agent-transcripts', id); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, id + '.jsonl'); fs.writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
  if (sub) { const sd = path.join(dir, 'subagents'); fs.mkdirSync(sd, { recursive: true }); for (const [aid, rows] of Object.entries(sub)) { const f = path.join(sd, aid + '.jsonl'); fs.writeFileSync(f, rows.map((l) => JSON.stringify(l)).join('\n') + '\n'); fs.utimesSync(f, mtime / 1000, mtime / 1000); } }
  const cd = path.join(CU, 'chats', HASH, id); fs.mkdirSync(cd, { recursive: true });
  fs.writeFileSync(path.join(cd, 'meta.json'), JSON.stringify({ schemaVersion: 1, createdAtMs: meta.created || mtime - 60000, hasConversation: true, title: meta.title || '', updatedAtMs: mtime, cwd: WORK }));
  fs.utimesSync(file, mtime / 1000, mtime / 1000); return file;
};
const user = (text, at) => ({ role: 'user', message: { content: [{ type: 'text', text: `<timestamp>${new Date(at).toUTCString()}</timestamp>\n<user_query>\n${text}\n</user_query>` }] } });
const asst = (parts) => ({ role: 'assistant', message: { content: parts } });
const text = (t) => ({ type: 'text', text: t });
const tool = (name, input) => ({ type: 'tool_use', id: null, name, input });

const TASK = 'Find every place the cart total is computed.\nReport the files.';
put(NEW, [
  user('Why is the cart total wrong?', NOW - 8 * 60e3),
  asst([text('I will read the cart code first.'), tool('Shell', { command: 'cat src/cart.js' })]),
  asst([tool('Read', { path: path.join(WORK, 'src/cart.js') }), tool('AskQuestion', { title: 'Ship it?', questions: [{ id: 'q1', prompt: 'Ship the fix now?', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'Not yet' }] }] })]),
  asst([tool('CallDynamicTool', { namespace: 'cursor', toolName: 'Task', arguments: { description: 'Find total sites', subagent_type: 'explore', prompt: TASK, run_in_background: false } })]),
  asst([text('Waiting on the scout.')]),
  { type: 'turn_ended', status: 'success' },
], { title: 'Fix the cart total', created: NOW - 10 * 60e3 }, NOW - 5 * 60e3, {
  [KID]: [user(TASK, NOW - 7 * 60e3), asst([text('Two places: cart.js and checkout.js.')]), { type: 'turn_ended', status: 'success' }],
});
put(OLD, [user('An older question', NOW - 30 * 3600e3), asst([text('An older answer.')]), { type: 'turn_ended', status: 'success' }], { title: '', created: NOW - 30 * 3600e3 }, NOW - 29 * 3600e3);

const claudeDir = path.join(PROJECTS, '-c'); fs.mkdirSync(claudeDir, { recursive: true });
fs.writeFileSync(path.join(claudeDir, 'cc.jsonl'), [{ type: 'user', timestamp: new Date(NOW - 3600e3).toISOString(), message: { role: 'user', content: 'a Claude Code order' } }, { type: 'assistant', timestamp: new Date(NOW - 3599e3).toISOString(), message: { id: 'm1', stop_reason: 'end_turn', content: [{ type: 'text', text: 'A Claude Code answer.' }] } }].map((r) => JSON.stringify(r)).join('\n') + '\n');
fs.utimesSync(path.join(claudeDir, 'cc.jsonl'), (NOW - 3599e3) / 1000, (NOW - 3599e3) / 1000);

test('Cursor sessions are listed with their names and project; the Claude Code session is still there', async () => {
  const s = await serve();
  try {
    const rows = (await get(s.port, '/api/sessions')).json(), cu = rows.filter((r) => r.proj === '_cursor');
    assert.deepEqual(cu.map((r) => r.id), [NEW, OLD]);
    assert.equal(cu[0].title, 'Fix the cart total'); assert.equal(cu[1].title, 'An older question');
    assert.equal(cu[0].project, 'Cursor · work/shop'); assert.equal(cu[0].source, 'cursor'); assert.equal(cu[0].agents, 1);
    const c = rows.find((r) => r.proj === '-c'); assert.equal(c.id, 'cc'); assert.equal(c.title, 'a Claude Code order'); assert.equal(c.source, undefined);
  } finally { s.stop(); }
});

test('a Cursor session becomes the same events as a Claude Code one: lines, tools, a question, a sub-agent, the end of the turn', async () => {
  const s = await serve();
  try {
    const tl = (await get(s.port, '/api/session?proj=_cursor&id=' + NEW)).json();
    assert.ok(tl.agents.some((a) => a.id === 'main')); assert.ok(tl.agents.some((a) => a.id === KID));
    const kinds = tl.events.map((e) => e.kind);
    assert.ok(kinds.includes('user')); assert.ok(kinds.includes('say')); assert.ok(kinds.includes('tools') || kinds.includes('tool') || tl.events.some((e) => e.kind === 'tools' || (e.tools && e.tools.length)));
    const flat = tl.events.filter((e) => e.kind === 'tools').flatMap((e) => e.tools).concat(tl.events.filter((e) => e.kind === 'tool').map((e) => e.tool)).filter(Boolean);
    const names = flat.map((t) => t.name || t); assert.ok(names.includes('Bash') || names.includes('Shell') || flat.some((t) => /Bash|Shell|cat/.test(JSON.stringify(t))));
    assert.ok(tl.events.some((e) => e.kind === 'agentcall' || e.kind === 'order'));
    assert.ok(tl.events.some((e) => e.kind === 'say' && /Waiting on the scout|cart code|Two places/.test(e.text || '')));
  } finally { s.stop(); }
});

test('the board shows a Cursor session that asked a question as needing you', async () => {
  // Rewrite NEW without turn_ended, ending on AskQuestion, recently written
  const dir = path.join(CU, 'projects', SLUG, 'agent-transcripts', NEW);
  const lines = [
    user('Ship?', NOW - 30e3),
    asst([tool('AskQuestion', { title: 'Go?', questions: [{ id: 'q', prompt: 'Ready to ship?', options: [{ id: 'y', label: 'Yes' }] }] })]),
  ];
  const file = path.join(dir, NEW + '.jsonl'); fs.writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n') + '\n'); fs.utimesSync(file, Date.now() / 1000, Date.now() / 1000);
  const s = await serve();
  try {
    const board = (await get(s.port, '/api/board')).json(), row = board.find((r) => r.proj === '_cursor' && r.id === NEW);
    assert.ok(row); assert.equal(row.state, 'blocked'); assert.equal(row.source, 'cursor'); assert.match(row.ask || '', /Ready to ship/);
  } finally { s.stop(); }
});

// The points of the review of PR #21, each on a home of its own (cursor.js read directly, then through the server for the times)
const withHome = (fn) => { const keep = process.env.AGENT_STANDUP_CURSOR, h = fs.mkdtempSync(path.join(tmp, 'h-')); process.env.AGENT_STANDUP_CURSOR = h; try { return fn(h); } finally { process.env.AGENT_STANDUP_CURSOR = keep; } };
const putIn = (h, id, lines, mtime, sub = {}, meta = null, slug = SLUG) => {
  const dir = path.join(h, 'projects', slug, 'agent-transcripts', id); fs.mkdirSync(path.join(dir, 'subagents'), { recursive: true });
  const file = path.join(dir, id + '.jsonl'); fs.writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n') + '\n'); fs.utimesSync(file, mtime / 1000, mtime / 1000);
  for (const [aid, [rows, at]] of Object.entries(sub)) { const f = path.join(dir, 'subagents', aid + '.jsonl'); fs.writeFileSync(f, rows.map((l) => JSON.stringify(l)).join('\n') + '\n'); fs.utimesSync(f, at / 1000, at / 1000); }
  if (meta) { const cd = path.join(h, 'chats', HASH, id); fs.mkdirSync(cd, { recursive: true }); fs.writeFileSync(path.join(cd, 'meta.json'), JSON.stringify({ cwd: WORK, ...meta })); }
};
const later = () => { const real = Date.now; let shift = 0; return { step: () => { shift += 3000; Date.now = () => real() + shift; }, done: () => { Date.now = real; } }; };
const ID = (n) => '02c00000-0000-7000-8000-' + String(n).padStart(12, '0');

test('a block the user did not type (user_info, rules…) is removed with what it holds, not only its tags', () => withHome((h) => {
  const cu = require('../cursor.js'), clock = later(); clock.step();
  try {
    putIn(h, ID(1), [{ role: 'user', message: { content: [{ type: 'text', text: '<user_info>OS mac, shell zsh</user_info>\n<rules>be terse</rules>\nFix the login page' }] } }], Date.now());
    assert.equal(cu.title(cu.sessions().find((r) => r.id === ID(1))), 'Fix the login page');
  } finally { clock.done(); }
}));

test('a question dismissed with Esc (turn_ended) no longer shows the session as needing you', () => withHome((h) => {
  const cu = require('../cursor.js'), clock = later(); clock.step();
  try {
    const now = Date.now(); putIn(h, ID(2), [user('Ship?', now - 60e3), asst([tool('AskQuestion', { questions: [{ prompt: 'Ready to ship?' }] })]), { type: 'turn_ended', status: 'aborted' }], now - 5e3);
    const row = cu.boardRow(cu.sessions().find((r) => r.id === ID(2)), now); assert.notEqual(row.state, 'blocked'); assert.equal(row.ask, undefined);
  } finally { clock.done(); }
}));

test('two scouts sent with the same prompt keep two ids, each linked to its own sub-agent', () => withHome((h) => {
  const cu = require('../cursor.js'), clock = later(); clock.step();
  try {
    const now = Date.now(), P = 'Look for dead code in src/.', task = () => tool('Task', { description: 'Scout', subagent_type: 'explore', prompt: P });
    putIn(h, ID(3), [user('Clean up', now - 60e3), asst([task(), task()])], now - 5e3, { a1: [[user(P, now - 50e3)], now - 4e3], a2: [[user(P, now - 50e3)], now - 4e3] });
    const kids = cu.subFiles(ID(3)), ids = kids.map((k) => k.meta.toolUseId); assert.equal(kids.length, 2); assert.ok(ids[0] && ids[1]); assert.notEqual(ids[0], ids[1]);
  } finally { clock.done(); }
}));

test('a lead waits while a sub-agent it called still works, and while background ones work after its turn', () => withHome((h) => {
  const cu = require('../cursor.js'), clock = later(); clock.step();
  try {
    const now = Date.now(), P = 'Read the docs folder.';
    putIn(h, ID(4), [user('Go', now - 60e3), asst([tool('Task', { description: 'Reader', prompt: P })])], now - 30e3, { k: [[user(P, now - 50e3)], now - 2e3] });
    assert.equal(cu.boardRow(cu.sessions().find((r) => r.id === ID(4)), now).state, 'waiting', 'its open call is a sub-agent that works');
    putIn(h, ID(5), [user('Go', now - 60e3), asst([tool('Task', { description: 'Reader', prompt: P, run_in_background: true })]), asst([text('Started it.')]), { type: 'turn_ended', status: 'success' }], now - 30e3, { k: [[user(P, now - 50e3)], now - 2e3] });
    clock.step(); assert.equal(cu.boardRow(cu.sessions().find((r) => r.id === ID(5)), Date.now()).state, 'waiting', 'turn over, its background sub-agent still works');
  } finally { clock.done(); }
}));

test('events keep their real times in order, even when the chat says it was created after them', async () => {
  const h = fs.mkdtempSync(path.join(tmp, 'h-')), keep = process.env.AGENT_STANDUP_CURSOR, id = ID(6), t0 = NOW - 20 * 60e3;
  putIn(h, id, [user('First', t0), asst([text('One.')]), user('Second', t0 + 5 * 60e3), asst([text('Two.')])], NOW - 60e3, {}, { createdAtMs: t0 + 10 * 60e3, updatedAtMs: NOW - 60e3 });
  process.env.AGENT_STANDUP_CURSOR = h; const s = await serve();
  try {
    const ev = (await get(s.port, '/api/session?proj=_cursor&id=' + id)).json().events, users = ev.filter((e) => e.kind === 'user');
    assert.ok(Math.abs(users[0].ts - t0) < 1000, 'the first line keeps its own time (written to the second)'); const one = ev.find((e) => e.kind === 'say' && e.text === 'One.'); assert.ok(one.ts >= users[0].ts && one.ts <= users[1].ts, 'the answer to the first line comes before the second line');
  } finally { s.stop(); process.env.AGENT_STANDUP_CURSOR = keep; }
});

test('a session without meta.json takes its folder from the files its tool calls name, when that folder fits the project slug', () => withHome((h) => {
  const cu = require('../cursor.js'), clock = later(); clock.step();
  const base = path.join(h, 'work'), shop = path.join(base, 'my_shop.v2'), other = path.join(base, 'else'), slugOf = (d) => d.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-/, '');
  for (const d of [path.join(shop, 'src'), path.join(shop, '文档'), other]) fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(base, 'notes.md'), 'x');
  try {
    const now = Date.now(), slug = slugOf(shop), put1 = (n, calls, o = {}) => putIn(h, ID(n), [user('Go', now - 60e3), ...calls.map((c) => asst([c]))], o.at || now - 5e3, {}, o.meta || null, o.slug || slug), cwd = (n) => cu.sessions().find((r) => r.id === ID(n)).cwd;
    const read = (f) => tool('Read', { path: f });
    put1(20, [read(path.join(other, 'a.js')), read(path.join(shop, 'src', 'cart.js'))]);
    put1(21, [tool('Glob', { target_directory: shop + path.sep, glob_pattern: '*' })]);
    put1(22, [tool('Shell', { command: 'ls', working_directory: shop })], { slug: slug.toLowerCase() });
    put1(23, [read(path.join(shop, '文档', 'a.md'))]);   /* 文档 adds nothing to a slug: the folder above it is the one */
    put1(24, [read(path.join(other, 'a.js')), read('src/cart.js'), tool('Shell', { command: 'cat ' + shop })]);   /* no call names a file in it */
    put1(25, [read(path.join(base, 'notes.md'))], { slug: slugOf(path.join(base, 'notes.md')) });   /* a file is not a folder */
    put1(26, [read(path.join(base, 'gone', 'a.js'))], { slug: slugOf(path.join(base, 'gone')) });   /* not on the disk */
    put1(27, [read(path.join(shop, 'a.js'))], { meta: {} });   /* meta.json comes first */
    assert.deepEqual([20, 21, 22, 23, 24, 25, 26, 27].map(cwd), [shop, shop, shop, shop, '', '', '', WORK]);
    assert.equal(cu.cwd(ID(20)), shop); assert.equal(cu.inProject(ID(20), cu.dirKey(shop)), true); assert.equal(cu.inProject(ID(20), cu.dirKey(other)), false);
    put1(24, [read('src/cart.js'), read(path.join(shop, 'src', 'cart.js'))], { at: now + 1000 }); clock.step();
    assert.equal(cwd(24), shop, 'found once a later call names one');
  } finally { clock.done(); }
}));
