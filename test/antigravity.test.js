// test/antigravity.test.js: Antigravity CLI (agy) sessions. The shapes are those of real agy 1.5.20 sessions (2026-11-30), cut down: a lead that makes a task list, runs
// a failing test, edits a file, runs the test again and starts a sub-agent, which reads a file and reports with send_message. conversation_summaries.db and
// conversations/<id>.db are made here with the columns agy gives them; while a test keeps one open, it has its -wal and -shm files, as when agy runs.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), url = require('url');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'as-agy-')), WORK = path.join(HOME, 'work');
process.env.AGENT_STANDUP_ANTIGRAVITY = HOME;
const agy = require('../antigravity.js');
const Sqlite = (() => { try { const [a, b] = process.versions.node.split('.').map(Number); return a > 22 || (a === 22 && b >= 13) ? require('node:sqlite').DatabaseSync : null; } catch { return null; } })();
const labels = [];
agy.parser({ toolLabel: (b, ts) => { const l = { id: b.id, ts, name: b.name, input: b.input }; labels.push(l); return l; }, clip: (t, n) => String(t).slice(0, n), resultMax: {} });
test.after(() => fs.rmSync(HOME, { recursive: true, force: true }));

const LEAD = 'ede7ae63-3827-4372-be6b-024cb6f31158', KID = '685a2260-8f59-4fd3-be5d-34020ec38a4c', T0 = Date.now() - 5 * 60e3;
const at = (s) => new Date(T0 + s * 1000).toISOString().replace(/\.\d+Z$/, 'Z'), local = (s) => new Date(T0 + s * 1000).toISOString().replace(/\.\d+Z$/, '+00:00');
const head = (a, b) => `Created At: ${local(a)}\nCompleted At: ${local(b)}\nCreated At: ${local(a)}\nCompleted At: ${local(b)}\n`;
const user = (i, s, text) => ({ step_index: i, source: 'USER_EXPLICIT', type: 'USER_INPUT', status: 'DONE', created_at: at(s), content: `<USER_REQUEST>\n${text}\n</USER_REQUEST>\n<ADDITIONAL_METADATA>\nThe current local time is: ${local(s)}.\n</ADDITIONAL_METADATA>` });
const plan = (i, s, o) => ({ step_index: i, source: 'MODEL', type: 'PLANNER_RESPONSE', status: 'DONE', created_at: at(s), model: 'gemini-3.8-flash-medium', input_tokens: 2000 + i, cache_read_tokens: 7000, output_tokens: 300, ...o });
const res = (i, s, e, text, status = 'DONE', more = {}) => ({ step_index: i, source: 'MODEL', type: 'GENERIC', status, created_at: at(s), content: head(s, e) + text, ...more });
const file = (f) => path.join(WORK, f);
const LEAD_STEPS = [
  user(0, 0, 'Fix the bug in math.js, run the tests, and have a sub-agent check README.md.'),
  plan(1, 1, { thinking: 'Structuring a plan.\n\n', tool_calls: [{ name: 'update_steps', args: { steps: [{ status: 'in_progress', title: 'Run the tests' }, { status: 'pending', title: 'Fix math.js' }] } }, { name: 'run_command', args: { CommandLine: 'node --test', WaitMsBeforeAsync: 5000, toolSummary: 'Run the tests' } }] }),
  res(2, 2, 2, 'OK'),
  res(3, 2, 3, 'Command exited with code 1.\n\nCommand output:\n✖ add (1.65ms)\r\n  AssertionError: -1 !== 5\r\n'),
  plan(4, 4, { content: 'The test fails: add subtracts.', tool_calls: [{ name: 'read_file', args: { Path: file('math.js') } }, { name: 'edit_file', args: { Path: file('math.js'), Target: 'return a - b;', Replacement: 'return a + b;' } }, { name: 'run_command', args: { CommandLine: 'node --test', WaitMsBeforeAsync: 5000 } }] }),
  res(5, 5, 5, 'Showing lines 1-2 of 2\n1: function add(a, b) { return a - b; }\n2: module.exports = { add };'),
  res(6, 5, 6, 'Made 1 replacement in ' + file('math.js')),
  res(7, 6, 7, 'Command exited with code 0.\n\nCommand output:\n✔ add (0.96ms)\r\n'),
  { step_index: 8, source: 'SYSTEM', type: 'ERROR_MESSAGE', status: 'DONE', error: 'API error (attempt 1): transport error (Unavailable, HTTP 503)', created_at: at(8) },
  plan(9, 9, { tool_calls: [{ name: 'run_command', args: { CommandLine: 'ls -la' } }, { name: 'invoke_subagent', args: { Prompt: 'Check README.md for typos and report back.', Role: 'Documentation Proofreader', TypeName: 'research' } }] }),
  res(10, 10, 10, '', 'ERROR', { error: 'permission check failed for unsandboxed "ls -la": user denied permission to run command:\nls -la' }),
  res(11, 10, 11, `Created the following subagent:\n{\n  "conversationId":  "${KID}",\n  "workspaceUris":  [\n    "${url.pathToFileURL(WORK).href}"\n  ]\n}\nThe subagent will send you a message when it has completed its task.`),
  plan(12, 12, { content: 'I have launched the sub-agent. Waiting for its response.' }),
  { step_index: 13, source: 'SYSTEM', type: 'SYSTEM_MESSAGE', status: 'DONE', created_at: at(20), content: `<SYSTEM_MESSAGE>\n[Message] timestamp=${at(20)} sender=${KID} priority=MESSAGE_PRIORITY_HIGH content=No typos in README.md.\n</SYSTEM_MESSAGE>` },
  plan(14, 20, { content: 'The sub-agent found no typos. All done.' }),
];
const KID_STEPS = [
  { step_index: 0, source: 'SYSTEM', type: 'SYSTEM_MESSAGE', status: 'DONE', created_at: at(11), content: `<SYSTEM_MESSAGE>\n[Message] timestamp=${at(11)} sender=${LEAD} priority=MESSAGE_PRIORITY_HIGH content=Check README.md for typos and report back.\n</SYSTEM_MESSAGE>` },
  plan(1, 11, { tool_calls: [{ name: 'read_file', args: { Path: file('README.md') } }] }),
  res(2, 12, 12, 'Showing lines 1-2 of 2\n1: # Math\n2: Adds numbers.'),
  plan(3, 19, { tool_calls: [{ name: 'send_message', args: { Message: 'No typos in README.md.', Recipient: LEAD } }] }),
  res(4, 20, 20, `Message sent to "${LEAD}".`),
  plan(5, 20, { content: 'I have reported to the caller.' }),
];
function brain(id, stepsList) {
  const logs = path.join(HOME, 'brain', id, '.system_generated', 'logs'); fs.mkdirSync(logs, { recursive: true });
  const text = stepsList.map((s) => JSON.stringify(s)).join('\n') + '\n'; fs.writeFileSync(path.join(logs, 'transcript.jsonl'), text); fs.writeFileSync(path.join(logs, 'transcript_full.jsonl'), text);
  return path.join(logs, 'transcript_full.jsonl');   // the file read: transcript.jsonl has the same lines, long fields cut
}
fs.mkdirSync(WORK, { recursive: true });
const LEAD_FILE = brain(LEAD, LEAD_STEPS); brain(KID, KID_STEPS);
fs.mkdirSync(path.join(HOME, 'brain', LEAD, '.system_generated', 'subagents'), { recursive: true });
fs.writeFileSync(path.join(HOME, 'brain', LEAD, '.system_generated', 'subagents', KID + '.json'), JSON.stringify({ conversationId: KID, subagentDescriptor: { typeName: 'research', role: 'Documentation Proofreader' }, state: 'SUBAGENT_STATE_ALIVE', spawnStepIndex: 11, workspaceUris: [url.pathToFileURL(WORK).href] }));
const fresh = () => { const r = agy.row(LEAD); return r; };
const tick = () => new Promise((r) => setTimeout(r, 2100));   // the list of sessions is read again every two seconds at most

test('the lead is listed, its sub-agent is not; without the summaries the folder comes from cache/last_conversations.json', () => {
  fs.mkdirSync(path.join(HOME, 'cache'), { recursive: true }); fs.writeFileSync(path.join(HOME, 'cache', 'last_conversations.json'), JSON.stringify({ [WORK]: LEAD }));
  const list = agy.sessions();
  assert.deepStrictEqual(list.map((r) => r.id), [LEAD]);
  assert.strictEqual(list[0].cwd, WORK); assert.strictEqual(list[0].key, agy.dirKey(WORK));
  assert.strictEqual(agy.title(fresh()), 'Fix the bug in math.js, run the tests, and have a sub-agent check README.md.');
  assert.strictEqual(agy.projectLabel(path.join(os.homedir(), 'code', 'app')), 'Antigravity · code/app');
  assert.ok(agy.inProject(LEAD, agy.dirKey(WORK))); assert.ok(!agy.inProject(LEAD, agy.dirKey(path.join(HOME, 'elsewhere'))));
  assert.strictEqual(agy.subCount(LEAD), 1);
});

test('the call: what the person asked, the commands and their exit codes, the edit, the task list, the sub-agent and its report', () => {
  const st = agy.state(LEAD), kinds = st.raw.map((e) => e.kind + (e.tool ? ':' + e.tool.name : ''));
  assert.deepStrictEqual(kinds, ['user', 'tool:TodoWrite', 'tool:Bash', 'results', 'say', 'tool:Read', 'tool:Edit', 'results', 'tool:Bash', 'results', 'results', 'agentcall', 'tool:Bash', 'results', 'say', 'agentdone', 'say']);   // in the order things happened: a call starts when agy says it did (Created At), its result comes when it ended
  assert.ok(st.raw.every((e, i) => !i || st.raw[i - 1].ts <= e.ts));
  const r = st.raw.filter((e) => e.kind === 'results').map((e) => e.items[0]);
  assert.strictEqual(r[0].err, true); assert.match(r[0].out, /^Exit code 1\n✖ add/);   // the first line the test light reads, as Claude Code writes it
  assert.ok(!/Created At|Command output/.test(r[0].out) && !/\r/.test(r[0].out));
  assert.match(r[1].out, /^Showing lines 1-2/); assert.strictEqual(r[3].err, false); assert.match(r[3].out, /^✔ add/);
  assert.strictEqual(r[4].err, true); assert.match(r[4].out, /user denied permission/);
  const todo = st.raw.find((e) => e.tool && e.tool.name === 'TodoWrite').tool.input.todos; assert.deepStrictEqual(todo, [{ content: 'Run the tests', status: 'in_progress' }, { content: 'Fix math.js', status: 'pending' }]);
  const edit = st.raw.find((e) => e.tool && e.tool.name === 'Edit').tool.input; assert.deepStrictEqual(edit, { file_path: file('math.js'), old_string: 'return a - b;', new_string: 'return a + b;' });
  assert.strictEqual(st.raw.find((e) => e.tool && e.tool.name === 'Bash').tool.input.description, 'Run the tests');
  assert.strictEqual(st.raw[1].th, 'Structuring a plan.');
  const call = st.raw.find((e) => e.kind === 'agentcall'); assert.strictEqual(call.title, 'Documentation Proofreader'); assert.strictEqual(call.text, 'Check README.md for typos and report back.');
  const done = st.raw.find((e) => e.kind === 'agentdone'); assert.strictEqual(done.toolId, call.toolId);
  assert.strictEqual(st.raw[st.raw.length - 1].end, 1);   // a plain answer closes the turn
  assert.ok(!st.raw.some((e) => /sender=|API error/.test(e.text || '')));   // agy's own notes are not things anyone said
  const u = st.msgUsage.get('g1'); assert.deepStrictEqual(u.u, { i: 2001, o: 300, r: 7000, w: 0 }); assert.strictEqual(u.model, 'gemini-3.8-flash-medium');
  const subs = agy.subFiles(LEAD); assert.strictEqual(subs.length, 1);
  assert.strictEqual(subs[0].aid, KID); assert.deepStrictEqual(subs[0].meta, { agentType: 'research', description: 'Documentation Proofreader', toolUseId: call.toolId });
  assert.deepStrictEqual(subs[0].st.raw.map((e) => e.kind + (e.tool ? ':' + e.tool.name : '')), ['tool:Read', 'results', 'say', 'say']);
  assert.strictEqual(subs[0].st.raw[2].text, 'No typos in README.md.');   // send_message: the sub-agent's report
  assert.ok(subs.dirs[0].endsWith(path.join(LEAD, '.system_generated', 'subagents')));
  assert.deepStrictEqual(agy.watch(LEAD), [LEAD, KID].map((x) => path.join(HOME, 'conversations', x + '.db-wal')));   // the lead's database and its sub-agent's: a step changes status, an answer is written
});

test('only what was added is read; a transcript that got shorter is read again from the start', async () => {
  const before = agy.state(LEAD).raw.length;
  fs.appendFileSync(LEAD_FILE, JSON.stringify(user(15, 30, 'Now add a sub function.')) + '\n' + '{"step_index":16,"source":"MODEL","type":"PLANNER_RES');   // the last line still being written
  await tick();
  let st = agy.state(LEAD); assert.strictEqual(st.raw.length, before + 1); assert.strictEqual(st.raw[st.raw.length - 1].text, 'Now add a sub function.');
  fs.appendFileSync(LEAD_FILE, 'PONSE","status":"DONE","created_at":"' + at(31) + '","content":"Added sub."}\n'); await tick();
  st = agy.state(LEAD); assert.strictEqual(st.raw[st.raw.length - 1].text, 'Added sub.');
  fs.writeFileSync(LEAD_FILE, LEAD_STEPS.map((s) => JSON.stringify(s)).join('\n') + '\n'); await tick();
  assert.strictEqual(agy.state(LEAD).raw.length, before);
});

test('without the summaries, the board guesses from the last step', async () => {
  const now = Date.now(), r = agy.boardRow(fresh(), now);
  assert.strictEqual(r.state, 'turn'); assert.strictEqual(r.source, 'antigravity'); assert.strictEqual(r.proj, '_antigravity'); assert.strictEqual(r.subTotal, 1); assert.strictEqual(r.sure, undefined);
  assert.strictEqual(r.asked, Date.parse(at(0)));
  const CUT = path.join(path.dirname(LEAD_FILE), 'transcript.jsonl'), line = JSON.stringify(plan(15, 40, { tool_calls: [{ name: 'run_command', args: { CommandLine: 'npm test' } }] })) + '\n';
  fs.appendFileSync(LEAD_FILE, line); fs.appendFileSync(CUT, line); await tick();   // agy writes both; the board reads the cut one
  assert.strictEqual(agy.boardRow(fresh(), Date.now()).state, 'working');
  assert.strictEqual(agy.boardRow(fresh(), Date.now() + 40 * 60e3).state, 'idle');
  for (const f of [LEAD_FILE, CUT]) fs.writeFileSync(f, LEAD_STEPS.map((s) => JSON.stringify(s)).join('\n') + '\n'); await tick();
});

test('a transcript that cannot be read costs only its own session', async () => {
  const BAD = 'bad00000-0000-4000-8000-000000000000'; const f = brain(BAD, []); fs.writeFileSync(f, 'not json\n{"step_index":0,"type":"USER_INPUT","content":42}\n[1,2]\n{"type":"PLANNER_RESPONSE","tool_calls":"nope","created_at":{}}\n'); await tick();
  assert.ok(agy.sessions().some((r) => r.id === LEAD)); assert.ok(agy.sessions().some((r) => r.id === BAD));
  assert.doesNotThrow(() => { agy.state(BAD); agy.boardRow(agy.row(BAD), Date.now()); agy.title(agy.row(BAD)); agy.subFiles(BAD); });
  fs.rmSync(path.join(HOME, 'brain', BAD), { recursive: true, force: true }); await tick();
});

test('a long answer is read whole from transcript_full.jsonl, not cut as in transcript.jsonl; without it, transcript.jsonl is read', async () => {
  const LONG = 'long0000-0000-4000-8000-000000000000', parts = Array.from({ length: 6 }, (_, i) => `## PART ${i + 1}\n` + 'Detail. '.repeat(400)).join('\n'), answer = plan(1, 1, { content: parts });
  const f = brain(LONG, [user(0, 0, 'Sum up the audit.'), answer]), cut = { ...answer, content: parts.slice(0, 2000) + '\n<truncated ' + (parts.length - 4000) + ' bytes>\n' + parts.slice(-2000), truncated_fields: ['content'] };
  fs.writeFileSync(path.join(path.dirname(f), 'transcript.jsonl'), [user(0, 0, 'Sum up the audit.'), cut].map((s) => JSON.stringify(s)).join('\n') + '\n'); await tick();
  const say = (id) => agy.state(id).raw.filter((e) => e.kind === 'say').map((e) => e.text).join('');
  assert.strictEqual(agy.fileOf(LONG), f); assert.strictEqual(say(LONG), parts.trim()); assert.ok(/## PART 3/.test(say(LONG)));
  fs.rmSync(f); await tick();
  assert.strictEqual(agy.fileOf(LONG), path.join(path.dirname(f), 'transcript.jsonl')); assert.ok(/<truncated \d+ bytes>/.test(say(LONG)));   // an agy that writes only the cut file still shows its sessions
  fs.rmSync(path.join(HOME, 'brain', LONG), { recursive: true, force: true }); await tick();
});

test('with the summaries: title, folder, and a permission prompt that waits on you', { skip: !Sqlite && 'this Node has no node:sqlite' }, async () => {
  const S = path.join(HOME, 'conversation_summaries.db'), C = path.join(HOME, 'conversations', LEAD + '.db'); fs.mkdirSync(path.dirname(C), { recursive: true });
  const sums = new Sqlite(S); sums.exec("pragma journal_mode=wal; CREATE TABLE `conversation_summaries` (`conversation_id` text,`title` text NOT NULL DEFAULT '',`preview` text NOT NULL DEFAULT '',`step_count` integer NOT NULL DEFAULT 0,`last_modified_time` datetime NOT NULL,`workspace_uris` text NOT NULL,`status` text NOT NULL DEFAULT '',`not_fully_idle` numeric NOT NULL DEFAULT false,`killed` numeric NOT NULL DEFAULT false,`parent_conversation_id` text NOT NULL DEFAULT '',`last_user_input_time` datetime NOT NULL,PRIMARY KEY (`conversation_id`))");
  const put = sums.prepare('insert or replace into conversation_summaries (conversation_id, title, last_modified_time, workspace_uris, status, not_fully_idle, parent_conversation_id, last_user_input_time) values (?, ?, ?, ?, ?, ?, ?, ?)');
  const OTHER = path.join(HOME, 'other'), ws = (d) => JSON.stringify([url.pathToFileURL(d).href]);
  put.run(LEAD, 'Fix Math Bug', '2026-11-30 14:31:15+00:00', ws(OTHER), 'CASCADE_RUN_STATUS_RUNNING', 0, '', new Date(T0).toISOString().replace('T', ' ').replace('Z', '+00:00'));
  put.run(KID, '', '2026-11-30 14:31:20+00:00', ws(OTHER), 'CASCADE_RUN_STATUS_IDLE', 0, LEAD, '0001-01-01 00:00:00+00:00');
  const conv = new Sqlite(C); conv.exec('pragma journal_mode=wal; CREATE TABLE `steps` (`idx` integer,`step_type` integer NOT NULL DEFAULT 0,`status` integer NOT NULL DEFAULT 0,`permissions` blob,PRIMARY KEY (`idx`)); insert into steps (idx, step_type, status) values (0, 14, 3), (1, 15, 3), (2, 132, 9)');
  await tick();
  assert.strictEqual(agy.title(fresh()), 'Fix Math Bug'); assert.strictEqual(agy.cwd(LEAD), OTHER);   // the summaries win over the cache
  let r = agy.boardRow(fresh(), Date.now()); assert.strictEqual(r.state, 'blocked'); assert.strictEqual(r.sure, 1); assert.strictEqual(r.asked, T0);
  conv.exec('update steps set status = 3 where idx = 2'); await tick();
  r = agy.boardRow(fresh(), Date.now()); assert.strictEqual(r.state, 'working'); assert.strictEqual(r.sure, undefined);
  sums.exec(`update conversation_summaries set status = 'CASCADE_RUN_STATUS_IDLE', not_fully_idle = 1 where conversation_id = '${LEAD}'`); await tick();
  assert.strictEqual(agy.boardRow(fresh(), Date.now()).state, 'waiting');   // a command in the background or a sub-agent still works: it goes on by itself
  sums.exec(`update conversation_summaries set not_fully_idle = 0 where conversation_id = '${LEAD}'`); await tick();
  assert.strictEqual(agy.boardRow(fresh(), Date.now()).state, 'turn');
  sums.exec(`update conversation_summaries set killed = 1 where conversation_id = '${LEAD}'`); await tick();
  assert.strictEqual(agy.boardRow(fresh(), Date.now()).state, 'idle');
  conv.close(); sums.close();
});

test('nothing is ever written in agy\'s folder, whether agy has its databases open or not', { skip: !Sqlite && 'this Node has no node:sqlite' }, async () => {
  const list = () => { const out = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else { const s = fs.statSync(f); out.push(f + ' ' + s.size + ' ' + s.mtimeMs); } } }; walk(HOME); return out.sort(); };
  assert.ok(!fs.existsSync(path.join(HOME, 'conversation_summaries.db-wal')), 'the last connection folded the -wal in');   // as when agy has closed it
  const before = list(); await tick();
  agy.sessions(); agy.boardRow(fresh(), Date.now()); agy.cwd(LEAD); agy.title(fresh()); assert.strictEqual(agy.title(fresh()), 'Fix Math Bug');   // read as a file that does not change
  assert.deepStrictEqual(list(), before);
  const open = new Sqlite(path.join(HOME, 'conversation_summaries.db')); open.exec("update conversation_summaries set title = 'Renamed' where conversation_id = '" + LEAD + "'");   // agy running: its -wal and -shm are there
  const during = list(); await tick();
  assert.strictEqual(agy.title(fresh()), 'Renamed'); agy.boardRow(fresh(), Date.now());   // its last writes, still in the -wal, are read
  assert.deepStrictEqual(list(), during); open.close();
});

test('an answer agy is still writing (its step at status 8 in conversations/<id>.db) is in the call as it grows, then becomes the answer agy writes down, under the same key', { skip: !Sqlite && 'this Node has no node:sqlite' }, async () => {
  const W = 'wr170000-0000-4000-8000-000000000000', C = path.join(HOME, 'conversations', W + '.db'), vint = (n) => { const b = []; do { b.push((n & 0x7f) | (n >= 0x80 ? 0x80 : 0)); n = Math.floor(n / 128); } while (n); return Buffer.from(b); };
  const msg = (o) => Buffer.concat(Object.entries(o).map(([f, v]) => (typeof v === 'number' ? Buffer.concat([vint(f * 8), vint(v)]) : (v = Buffer.isBuffer(v) ? v : Buffer.from(v, 'utf8'), Buffer.concat([vint(f * 8 + 2), vint(v.length), v])))));   // protobuf, as agy writes its steps
  const payload = (text) => msg({ 1: 15, 4: 8, 5: msg({ 1: msg({ 1: Math.floor((T0 + 61000) / 1000), 2: 5 }) }), 20: msg({ 1: text, 3: 'Planning six parts.' }) });
  const P1 = '## Part 1: Fire\n\nLong before towers, mariners relied on bonfires lit on headlands to mark the way home at night, and kept them burning until dawn.', P2 = '## Part 2: Stone\n\nThe Romans built towers of stone along their coasts.';
  brain(W, [user(0, 60, 'Write the essay.')]); fs.mkdirSync(path.dirname(C), { recursive: true });
  const db = new Sqlite(C); db.exec('pragma journal_mode=wal; CREATE TABLE `steps` (`idx` integer,`step_type` integer NOT NULL DEFAULT 0,`status` integer NOT NULL DEFAULT 0,`step_payload` blob,PRIMARY KEY (`idx`))');
  const put = db.prepare('insert or replace into steps (idx, step_type, status, step_payload) values (?, ?, ?, ?)'); put.run(0, 14, 3, msg({ 1: 14 })); put.run(1, 15, 8, payload(P1.slice(0, 40)));
  await tick(); const say = () => agy.state(W).raw.filter((e) => e.kind === 'say');
  assert.deepStrictEqual(say(), []);   // no whole paragraph yet: nothing is said
  assert.deepStrictEqual(agy.state(W).musing, { text: 'Planning six parts.', ts: Math.floor((T0 + 61000) / 1000) * 1000 });   // what it is thinking meanwhile: beside the events, for the lead's bubble
  put.run(1, 15, 8, payload(P1 + '\n\n' + P2.slice(0, 12))); await tick();
  let s = say(); assert.strictEqual(agy.state(W).musing, undefined); assert.strictEqual(s.length, 1); assert.strictEqual(s[0].text, P1); assert.strictEqual(s[0].part, 1); assert.strictEqual(s[0].th, 'Planning six parts.'); assert.strictEqual(s[0].ts, Math.floor((T0 + 61000) / 1000) * 1000); assert.ok(!s[0].end);
  const key = s[0].k; assert.ok(agy.watch(W).includes(C + '-wal'));   // the server builds the call again when the database is written
  put.run(1, 15, 8, payload(P1 + '\n\n' + P2 + '\n\n## Part 3')); await tick();
  s = say(); assert.strictEqual(s[0].text, P1 + '\n\n' + P2); assert.strictEqual(s[0].k, key);
  put.run(1, 15, 3, payload(P1 + '\n\n' + P2)); await tick();   // done in the database, not yet in the transcript: what was said stays, no longer "being written" (a line that vanished would make the call load again)
  s = say(); assert.strictEqual(s.length, 1); assert.strictEqual(s[0].k, key); assert.strictEqual(s[0].part, undefined); assert.strictEqual(s[0].text, P1 + '\n\n' + P2); assert.strictEqual(agy.state(W).musing, undefined);
  put.run(1, 15, 3, payload(P1 + '\n\n' + P2)); fs.appendFileSync(agy.fileOf(W), JSON.stringify(plan(1, 61, { content: P1 + '\n\n' + P2, thinking: 'Planning six parts.' })) + '\n'); await tick();   // done: agy writes it down
  s = say(); assert.strictEqual(s.length, 1); assert.strictEqual(s[0].k, key); assert.strictEqual(s[0].part, undefined); assert.strictEqual(s[0].end, 1); assert.strictEqual(s[0].text, P1 + '\n\n' + P2);
  put.run(3, 15, 8, payload('A paragraph long enough to be said if it were believed, which it is not, because step 2 is not in the transcript yet: its place in the call would change.\n\nMore.')); await tick();
  assert.strictEqual(say().length, 1);   // a step after one the transcript does not have yet is not shown: its place in the call would change
  db.close(); fs.rmSync(path.join(HOME, 'brain', W), { recursive: true, force: true }); for (const x of ['', '-wal', '-shm']) fs.rmSync(C + x, { force: true });
});

test('an answer agy stopped writing (killed, or nothing written for 90 s) is no longer shown as being written, and keeps its key', { skip: !Sqlite && 'this Node has no node:sqlite' }, async () => {
  const W = 'st0p0000-0000-4000-8000-000000000000', C = path.join(HOME, 'conversations', W + '.db'), vint = (n) => { const b = []; do { b.push((n & 0x7f) | (n >= 0x80 ? 0x80 : 0)); n = Math.floor(n / 128); } while (n); return Buffer.from(b); };
  const msg = (o) => Buffer.concat(Object.entries(o).map(([f, v]) => (typeof v === 'number' ? Buffer.concat([vint(f * 8), vint(v)]) : (v = Buffer.isBuffer(v) ? v : Buffer.from(v, 'utf8'), Buffer.concat([vint(f * 8 + 2), vint(v.length), v])))));
  const text = '## Part 1\n\nA paragraph long enough to be said in the call, about lighthouses and the keepers who tended them through the night.\n\n## Part 2';
  brain(W, [user(0, 60, 'Write.')]); fs.mkdirSync(path.dirname(C), { recursive: true });
  const db = new Sqlite(C); db.exec('pragma journal_mode=wal; CREATE TABLE `steps` (`idx` integer,`step_type` integer NOT NULL DEFAULT 0,`status` integer NOT NULL DEFAULT 0,`step_payload` blob,PRIMARY KEY (`idx`))');
  db.prepare('insert into steps (idx, step_type, status, step_payload) values (?, ?, ?, ?)').run(1, 15, 8, msg({ 1: 15, 4: 8, 20: msg({ 1: text }) })); await tick();
  const say = () => agy.state(W).raw.filter((e) => e.kind === 'say'); let s = say(); assert.strictEqual(s.length, 1); assert.strictEqual(s[0].part, 1); const key = s[0].k;
  const old = (Date.now() - 120000) / 1000; fs.utimesSync(C + '-wal', old, old); await tick();   // agy wrote nothing for two minutes: it stopped
  s = say(); assert.strictEqual(s.length, 1); assert.strictEqual(s[0].k, key); assert.strictEqual(s[0].part, undefined);
  db.close(); fs.rmSync(path.join(HOME, 'brain', W), { recursive: true, force: true }); for (const x of ['', '-wal', '-shm']) fs.rmSync(C + x, { force: true });
});
