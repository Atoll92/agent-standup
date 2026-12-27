// test/ask.test.js: `agent-standup ask` (ask.js), a second opinion from another model, with stand-in reviewers that note how they were started:
// each must run read-only, get the brief, and answer under a conversation the next ask can continue; then the reviewer joins its lead's call (server.js).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'as-ask-')), BIN = path.join(tmp, 'bin'), ASK = path.join(tmp, 'ask'), AGY = path.join(tmp, 'agy-home'), WORK = path.join(tmp, 'work'), LOG = path.join(tmp, 'calls.jsonl'), PROJ = path.join(tmp, 'projects');
for (const d of [BIN, ASK, AGY, WORK, PROJ]) fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(WORK, 'math.js'), 'function add(a, b) { return a - b; }\n');
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
const LEAD = 'aaaa1111-2222-4333-8444-555566667777';

// Stand-ins: each writes { name, argv, cwd, env, stdin } to calls.jsonl, then answers as the real tool does
const head = `#!/usr/bin/env node
const fs = require('fs'), path = require('path'), a = process.argv.slice(2); let stdin = ''; try { stdin = fs.readFileSync(0, 'utf8'); } catch {}
const env = Object.keys(process.env).filter((k) => /^CLAUDE/.test(k)); fs.appendFileSync(${JSON.stringify(LOG)}, JSON.stringify({ name: path.basename(process.argv[1]), argv: a, cwd: process.cwd(), env, stdin }) + '\\n');
const after = (f) => a[a.indexOf(f) + 1];
`;
const FAKES = {
  claude: `const id = a.includes('--resume') ? after('--resume') : after('--session-id'); fs.mkdirSync(${JSON.stringify(path.join(PROJ, '-work'))}, { recursive: true });
fs.appendFileSync(${JSON.stringify(path.join(PROJ, '-work'))} + '/' + id + '.jsonl', JSON.stringify({ type: 'user', sessionId: id, cwd: process.cwd(), timestamp: new Date().toISOString(), uuid: 'u' + Date.now(), message: { role: 'user', content: stdin } }) + '\\n' + JSON.stringify({ type: 'assistant', sessionId: id, timestamp: new Date().toISOString(), uuid: 'a' + Date.now(), message: { id: 'msg_' + Date.now(), role: 'assistant', model: 'claude-sonnet-x', content: [{ type: 'text', text: 'Claude says: add subtracts.' }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } } }) + '\\n');
console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: 'Claude says: add subtracts.', session_id: id, modelUsage: { 'claude-haiku-y': { outputTokens: 2 }, 'claude-sonnet-x': { outputTokens: 50 } } }));`,
  agy: `const id = a.includes('--conversation') ? after('--conversation') : 'c0ffee00-0000-4000-8000-' + String(Date.now()).slice(-12); fs.mkdirSync(${JSON.stringify(AGY)} + '/brain/' + id + '/.system_generated/logs', { recursive: true });
console.log('Gemini says: add subtracts.');`,
  codex: `const o = after('-o'); const id = a.includes('resume') ? a[a.indexOf('resume') + 1] : '019a0000-0000-7000-8000-000000000001'; console.log(JSON.stringify({ type: 'thread.started', thread_id: id })); console.log(JSON.stringify({ type: 'item.completed', item: { type: 'agent_message', text: 'from the stream' } })); fs.writeFileSync(o, 'Codex says: add subtracts.');`,
  vibe: `const p = fs.readFileSync(after('--prompt-file'), 'utf8'); console.log(JSON.stringify([{ type: 'message', role: 'user', sessionId: 'vv000000-0000-4000-8000-000000000001', content: [{ type: 'text', text: p }] }, { type: 'message', role: 'assistant', sessionId: 'vv000000-0000-4000-8000-000000000001', content: [{ type: 'text', text: 'Vibe says: add subtracts.' }] }]));`,
  llm: `if (a[0] === 'logs') console.log(JSON.stringify([{ conversation_id: '01hz8x', model: 'gpt-test' }])); else console.log('llm says: add subtracts.');`,
  slow: `setTimeout(() => console.log('too late'), 30000);`,
  mine: `console.log('Mine says: ' + (a.join(' ').includes('Question:') ? 'got the brief' : 'no brief'));`,
};
for (const [n, body] of Object.entries(FAKES)) { const f = path.join(BIN, n); fs.writeFileSync(f, head + body + '\n'); fs.chmodSync(f, 0o755); }
const env = { ...process.env, PATH: BIN + path.delimiter + path.dirname(process.execPath) + path.delimiter + '/usr/bin:/bin', HOME: tmp, AGENT_STANDUP_ASK_DIR: ASK, AGENT_STANDUP_ANTIGRAVITY: AGY, CLAUDECODE: '1', CLAUDE_CODE_SESSION_ID: LEAD, CLAUDE_CODE_ENTRYPOINT: 'cli' };
const ask = (args, more = {}) => { fs.writeFileSync(LOG, ''); const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'bin', 'agent-standup.js'), 'ask', ...args], { cwd: WORK, env: { ...env, ...more }, encoding: 'utf8', input: more.STDIN || '', timeout: 60000 }); const calls = fs.readFileSync(LOG, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)); return { ...r, calls, call: calls[0] }; };
const links = () => fs.readFileSync(path.join(ASK, 'links.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const setCfg = (c) => fs.writeFileSync(path.join(ASK, 'config.json'), JSON.stringify(c));

test('options that need a value do not swallow the next option or short flag', () => {
  for (const opt of ['--with', '--reviewer', '--model', '--conversation', '--file', '--timeout', '--budget', '--default']) { const r = ask(['Q?', opt, '--json']); assert.strictEqual(r.status, 2, opt); assert.strictEqual(r.stderr, `${opt} needs a value\n`); assert.strictEqual(r.calls.length, 0); }
  for (const flag of ['-h', '-c']) { const r = ask(['Q?', '--with', flag]); assert.strictEqual(r.status, 2, flag); assert.strictEqual(r.stderr, '--with needs a value\n'); assert.strictEqual(r.calls.length, 0); }
  const missing = ask(['Q?', '--with']); assert.strictEqual(missing.status, 2); assert.strictEqual(missing.stderr, '--with needs a value\n'); assert.strictEqual(missing.calls.length, 0);
  const normal = require('../ask.js')._parseArgs(['Q?', '--with', 'claude', '--file', 'math.js']); assert.strictEqual(normal.with, 'claude'); assert.deepStrictEqual(normal.files, ['math.js']);
});

for (const [opt, value, stderr] of [
  ['--timeout', '30s', '--timeout needs a number of seconds above 0 (got "30s")\n'],
  ['--timeout', 'ten', '--timeout needs a number of seconds above 0 (got "ten")\n'],
  ['--timeout', '0', '--timeout needs a number of seconds above 0 (got "0")\n'],
  ['--timeout', '-5', '--timeout needs a number of seconds above 0 (got "-5")\n'],
  ['--timeout', 'Infinity', '--timeout needs a number of seconds above 0 (got "Infinity")\n'],
  ['--timeout', '1e309', '--timeout needs a number of seconds above 0 (got "1e309")\n'],
  ['--budget', 'free', '--budget needs an amount in USD above 0 (got "free")\n'],
  ['--budget', '$1', '--budget needs an amount in USD above 0 (got "$1")\n'],
  ['--budget', '0', '--budget needs an amount in USD above 0 (got "0")\n'],
  ['--budget', '', '--budget needs an amount in USD above 0 (got "")\n'],
]) {
  test(`rejects invalid ${opt} value ${JSON.stringify(value)} before starting a reviewer`, () => {
    const r = ask(['Q?', '--with', 'vibe', '--force', opt, value]);
    assert.strictEqual(r.status, 2); assert.strictEqual(r.stderr, stderr); assert.strictEqual(r.calls.length, 0);
  });
}

test('passes valid timeout and budget values to the reviewer', () => {
  const more = { AGENT_STANDUP_ASK_DIR: path.join(tmp, 'valid-limits') };
  const r = ask(['Q?', '--with', 'vibe', '--timeout', '45', '--budget', '0.25'], more); assert.strictEqual(r.status, 0, r.stderr);
  const a = r.call.argv; assert.strictEqual(a[a.indexOf('--time-limit') + 1], '45'); assert.strictEqual(a[a.indexOf('--max-price') + 1], '0.25');
  const scientific = ask(['Q?', '--with', 'vibe', '--timeout', '1e2'], more); assert.strictEqual(scientific.status, 0, scientific.stderr);
  const b = scientific.call.argv; assert.strictEqual(b[b.indexOf('--time-limit') + 1], '100');
});

test('a non-executable reviewer command is not listed as installed', { skip: process.platform === 'win32' }, () => {
  const command = path.join(BIN, 'not-executable'); fs.writeFileSync(command, '#!/bin/sh\nexit 0\n', { mode: 0o644 });
  const reviewer = require('../ask.js').reviewers({ reviewers: { blocked: { command: [command], readOnly: true } } }).blocked;
  assert.strictEqual(reviewer.path, '');
});

test('the reviewers on this computer are listed; with several and none chosen, it asks which one instead of picking', () => {
  const l = ask(['--list', '--json']); assert.strictEqual(l.status, 0); const j = JSON.parse(l.stdout);
  for (const n of ['agy', 'codex', 'vibe', 'claude', 'llm']) assert.ok(j.reviewers.find((r) => r.name === n).installed, n);
  const r = ask(['Is add right?']); assert.strictEqual(r.status, 3); assert.match(r.stderr, /Which reviewer\?/); assert.strictEqual(r.calls.length, 0);
  assert.strictEqual(ask(['--default', 'claude']).status, 0); assert.strictEqual(JSON.parse(fs.readFileSync(path.join(ASK, 'config.json'), 'utf8')).default, 'claude');
});

test('claude: plan mode, no MCP servers, a session id chosen ahead, the brief on stdin, none of the asking session\'s variables; --continue resumes it', () => {
  const r = ask(['Is add right?', '--file', 'math.js'], { STDIN: '', CLAUDE_CODE_USE_BEDROCK: '1' }); assert.strictEqual(r.status, 0, r.stderr);
  const a = r.call.argv; assert.deepStrictEqual([a.includes('-p'), a[a.indexOf('--permission-mode') + 1], a.includes('--strict-mcp-config'), a[a.indexOf('--model') + 1]], [true, 'plan', true, 'sonnet']);
  const id = a[a.indexOf('--session-id') + 1]; assert.match(id, /^[0-9a-f-]{36}$/);
  assert.deepStrictEqual(r.call.env.filter((k) => /^(CLAUDECODE|CLAUDE_CODE_(SESSION_ID|ENTRYPOINT|MESSAGING_\w+|CHILD_SESSION))$/.test(k)), []); assert.ok(r.call.env.includes('CLAUDE_CODE_USE_BEDROCK'));   // the asking session's markers go; its sign-in settings stay
  assert.match(r.call.stdin, /Question:\nIs add right\?/); assert.match(r.call.stdin, /File math\.js:\n```\nfunction add/); assert.match(r.call.stdin, /Do not change any file/);
  assert.match(r.stdout, /Second opinion from Claude \(claude-sonnet-x\)/); assert.match(r.stdout, /Claude says: add subtracts\./);
  const ln = links().filter((l) => l.id === id); assert.ok(ln.length >= 2); assert.strictEqual(ln[0].lead, LEAD); assert.strictEqual(ln[0].tool, 'claude'); assert.ok(ln.some((l) => l.done && l.ok));
  const c = ask(['And the tests?', '--continue']); assert.strictEqual(c.status, 0, c.stderr); assert.strictEqual(c.call.argv[c.call.argv.indexOf('--resume') + 1], id); assert.ok(!c.call.argv.includes('--session-id'));
});

test('agy: plan mode, the conversation it started found in its folder, continued with --conversation', () => {
  const r = ask(['Is add right?', '--with', 'agy']); assert.strictEqual(r.status, 0, r.stderr);
  assert.strictEqual(r.call.argv[0], '-p'); assert.match(r.call.argv[1], /Question:\nIs add right\?/); assert.strictEqual(r.call.argv[r.call.argv.indexOf('--mode') + 1], 'plan');
  const id = fs.readdirSync(path.join(AGY, 'brain'))[0]; assert.match(r.stdout, new RegExp('conversation ' + id)); assert.match(r.stdout, /Gemini says/);
  const c = ask(['More?', '--with', 'agy', '--continue']); assert.strictEqual(c.call.argv[c.call.argv.indexOf('--conversation') + 1], id);
});

test('codex: its read-only sandbox, the thread id from its JSON events, the answer from --output-last-message; resume after the flags', () => {
  const r = ask(['Is add right?', '--with', 'codex', '--json']); assert.strictEqual(r.status, 0, r.stderr); const a = r.call.argv;
  assert.deepStrictEqual([a[0], a[a.indexOf('--sandbox') + 1], a.includes('--json'), fs.realpathSync(a[a.indexOf('-C') + 1])], ['exec', 'read-only', true, fs.realpathSync(WORK)]);
  const j = JSON.parse(r.stdout); assert.strictEqual(j.answer, 'Codex says: add subtracts.'); assert.strictEqual(j.conversation, '019a0000-0000-7000-8000-000000000001');
  const c = ask(['More?', '--with', 'codex', '--continue']); const b = c.call.argv; assert.ok(b.indexOf('--sandbox') < b.indexOf('resume')); assert.strictEqual(b[b.indexOf('resume') + 1], '019a0000-0000-7000-8000-000000000001');
});

test('vibe: the brief in a prompt file, told it cannot see the project, a cap on its price; its session id from its JSON', () => {
  const r = ask(['Is add right?', '--with', 'vibe', '--file', 'math.js', '--budget', '0.2']); assert.strictEqual(r.status, 0, r.stderr); const a = r.call.argv;
  assert.strictEqual(a[a.indexOf('--max-price') + 1], '0.2'); assert.ok(!a.includes('--auto-approve') && !a.includes('--yolo') && !a.includes('--trust'));
  assert.strictEqual(a[a.indexOf('--approval-policy') + 1], 'ask');   // its default policy lets it write files, even headless; under "ask", a headless run refuses every tool
  assert.deepStrictEqual(a.filter((x, i) => a[i - 1] === '--enabled-tools').sort(), ['grep', 'read_file']);
  assert.match(r.stdout, /Vibe says/); assert.match(r.stdout, /conversation vv000000-0000-4000-8000-000000000001/);
});

test('llm: the brief on stdin, its conversation id from its logs, an exchange written for the call, continued with --cid', () => {
  const r = ask(['Is add right?', '--with', 'llm']); assert.strictEqual(r.status, 0, r.stderr); assert.match(r.calls[0].stdin, /You cannot see the project/);
  assert.match(r.stdout, /conversation llm-01hz8x/); const f = path.join(ASK, 'sessions', 'llm-01hz8x.jsonl'), lines = fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.deepStrictEqual(lines.map((l) => l.type), ['user', 'assistant']); assert.strictEqual(lines[1].message.content[0].text, 'llm says: add subtracts.');
  const c = ask(['More?', '--with', 'llm', '--continue']); assert.strictEqual(c.calls[0].argv[c.calls[0].argv.indexOf('--cid') + 1], '01hz8x');
  const follow = { CLAUDE_CODE_SESSION_ID: 'eeee1111-2222-4333-8444-555566667777' };
  const prefixed = ask(['More?', '--with', 'llm', '--conversation', 'llm-01hz8x'], follow); assert.strictEqual(prefixed.status, 0, prefixed.stderr); assert.strictEqual(prefixed.call.argv[prefixed.call.argv.indexOf('--cid') + 1], '01hz8x');
  const raw = ask(['More?', '--with', 'llm', '--conversation', '01hz8x'], follow); assert.strictEqual(raw.status, 0, raw.stderr); assert.strictEqual(raw.call.argv[raw.call.argv.indexOf('--cid') + 1], '01hz8x');
  const continued = fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)); assert.deepStrictEqual(continued.map((l) => l.type), ['user', 'assistant', 'user', 'assistant', 'user', 'assistant', 'user', 'assistant']); assert.ok(!fs.existsSync(path.join(ASK, 'sessions', 'llm-llm-01hz8x.jsonl')));
});

test('a command of your own runs only once marked read-only; a reviewer past its time is stopped; a session has a cap on asks', () => {
  setCfg({ default: 'claude', reviewers: { llm: { label: 'Mine', command: [path.join(BIN, 'mine'), '{prompt}'], readOnly: true } } });   // a command of your own named llm keeps its llm-<id> conversation
  const o1 = ask(['First?', '--with', 'llm', '--force']); assert.strictEqual(o1.status, 0, o1.stderr); const oid = /conversation (llm-[0-9a-f]{8})/.exec(o1.stdout)[1];
  const o2 = ask(['Again?', '--with', 'llm', '--continue', '--force']); assert.strictEqual(o2.status, 0, o2.stderr); assert.match(o2.call.argv.join(' '), /First\?/); assert.strictEqual(fs.readFileSync(path.join(ASK, 'sessions', oid + '.jsonl'), 'utf8').trim().split('\n').length, 4);
  setCfg({ default: 'claude', reviewers: { mine: { label: 'Mine', command: [path.join(BIN, 'mine'), '{prompt}'] } } });
  let r = ask(['Q?', '--with', 'mine']); assert.strictEqual(r.status, 3); assert.match(r.stderr, /not marked read-only/); assert.strictEqual(r.calls.length, 0);
  setCfg({ default: 'claude', reviewers: { mine: { label: 'Mine', command: [path.join(BIN, 'mine'), '{prompt}'], readOnly: true }, slow: { label: 'Slow', command: [path.join(BIN, 'slow')], readOnly: true } } });
  r = ask(['Q?', '--with', 'mine', '--force']); assert.strictEqual(r.status, 0, r.stderr);   // --force: this session asked ten times already assert.match(r.stdout, /Mine says: got the brief/);
  const t0 = Date.now(); r = ask(['Q?', '--with', 'slow', '--timeout', '1', '--force']); assert.strictEqual(r.status, 1); assert.match(r.stderr, /stopped after 1 s/); assert.ok(Date.now() - t0 < 15000);
  setCfg({ default: 'claude', maxPerSession: 1 }); const other = 'bbbb1111-2222-4333-8444-555566667777';
  assert.strictEqual(ask(['Q?'], { CLAUDE_CODE_SESSION_ID: other }).status, 0);
  r = ask(['Q?'], { CLAUDE_CODE_SESSION_ID: other }); assert.strictEqual(r.status, 4); assert.match(r.stderr, /limit is 1/); assert.strictEqual(r.calls.length, 0);
  assert.strictEqual(ask(['Q?', '--force'], { CLAUDE_CODE_SESSION_ID: other }).status, 0);
  setCfg({ default: 'claude' });
});

test('in the call: the reviewer is a sub-agent of the session that asked, named after its tool, asked the question; it is not a session of its own', () => {
  fs.mkdirSync(path.join(PROJ, '-work'), { recursive: true });
  const t = (s) => new Date(Date.now() - 600000 + s * 1000).toISOString();
  fs.writeFileSync(path.join(PROJ, '-work', LEAD + '.jsonl'), [
    { type: 'user', sessionId: LEAD, cwd: WORK, timestamp: t(0), uuid: 'l1', message: { role: 'user', content: 'Fix add, and get a second opinion.' } },
    { type: 'assistant', sessionId: LEAD, timestamp: t(1), uuid: 'l2', message: { id: 'msg_l2', role: 'assistant', model: 'claude-opus-x', content: [{ type: 'text', text: 'Asking another model.' }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } } },
  ].map((x) => JSON.stringify(x)).join('\n') + '\n');
  process.env.AGENT_STANDUP_PROJECTS = PROJ; process.env.AGENT_STANDUP_ASK_DIR = ASK; process.env.AGENT_STANDUP_PREFS = path.join(tmp, 'prefs.json'); process.env.AGENT_STANDUP_CC_SESSIONS = path.join(tmp, 'sessions');
  const CH = path.join(tmp, 'claude-home'); fs.mkdirSync(path.join(CH, 'plugins'), { recursive: true }); process.env.CLAUDE_CONFIG_DIR = CH;   // the plugin Claude Code has installed: an old one
  fs.writeFileSync(path.join(CH, 'plugins', 'installed_plugins.json'), JSON.stringify({ version: 2, plugins: { 'agent-standup@double-geste': [{ scope: 'user', version: '1.42.0' }], 'other@x': [{ version: '9.0.0' }] } }));
  process.env.AGENT_STANDUP_CODEX = '0'; process.env.AGENT_STANDUP_VIBE = '0'; process.env.AGENT_STANDUP_COWORK = 'off'; process.env.AGENT_STANDUP_ANTIGRAVITY = 'off';
  const server = require('../server.js'), reviewer = links().find((l) => l.tool === 'claude' && l.lead === LEAD).id;
  const tl = server.timeline('-work', LEAD), a = tl.agents.find((x) => x.id === 'rv-claude-' + reviewer);
  assert.ok(a, 'the Claude reviewer is an agent of the call'); assert.strictEqual(a.role, 'Second opinion · Claude'); assert.strictEqual(a.parent, 'main'); assert.strictEqual(a.own, 'Claude');
  const orders = tl.events.filter((e) => e.kind === 'order' && e.to === a.id).map((e) => e.text); assert.deepStrictEqual(orders, ['Is add right?', 'And the tests?']);   // the question, then the follow-up (--continue)
  assert.ok(tl.events.some((e) => e.agent === a.id && (e.kind === 'report' || e.kind === 'say') && /Claude says/.test(e.text)));
  const ids = server.sessionRows ? server.sessionRows().map((r) => r.id) : []; if (server.sessionRows) { assert.ok(ids.includes(LEAD)); assert.ok(!ids.includes(reviewer)); }
});

test('a conversation ask did not start cannot be taken over; a failed start or a process tree past its time ends the ask; an ask outside Claude Code hides nothing', () => {
  setCfg({ default: 'claude', reviewers: { tree: { label: 'Tree', command: ['sh', '-c', 'sleep 30 & sleep 30; echo late'], readOnly: true } } });
  let r = ask(['Q?', '--conversation', 'deadbeef-0000-4000-8000-000000000000', '--force']); assert.strictEqual(r.status, 2); assert.match(r.stderr, /not a conversation agent-standup ask had/); assert.strictEqual(r.calls.length, 0);
  r = ask(['First?', '--with', 'claude', '--force']); assert.strictEqual(r.status, 0, r.stderr); const own = r.call.argv[r.call.argv.indexOf('--session-id') + 1];
  r = ask(['Wrong reviewer?', '--with', 'codex', '--conversation', own, '--force']); assert.strictEqual(r.status, 2); assert.match(r.stderr, /not a conversation agent-standup ask had/); assert.strictEqual(r.calls.length, 0);
  r = ask(['Same reviewer?', '--with', 'claude', '--conversation', own, '--force']); assert.strictEqual(r.status, 0, r.stderr); assert.strictEqual(r.call.argv[r.call.argv.indexOf('--resume') + 1], own);
  const t0 = Date.now(); r = ask(['Q?', '--with', 'tree', '--timeout', '1', '--force']); assert.strictEqual(r.status, 1); assert.ok(Date.now() - t0 < 12000, 'stopped with what it started');
  fs.writeFileSync(path.join(WORK, 'bin.dat'), 'a\0b'); const t1 = Date.now(); r = ask(['Q?', '--with', 'agy', '--file', 'bin.dat', '--force']); assert.ok(Date.now() - t1 < 15000); assert.strictEqual(r.status, 0, r.stderr);   // the NUL byte is left out
  const before = links().length; r = ask(['Q?', '--with', 'claude', '--force'], { CLAUDE_CODE_SESSION_ID: '', CLAUDECODE: '' }); assert.strictEqual(r.status, 0, r.stderr);
  const lone = links().slice(before).find((l) => l.tool === 'claude'); assert.strictEqual(lone.lead, ''); delete require.cache[require.resolve('../ask.js')];
  process.env.AGENT_STANDUP_ASK_DIR = ASK; const askm = require('../ask.js'); assert.strictEqual(askm.isReviewer('claude', lone.id), false);   // no call shows it: it stays a session of its own
  setCfg({ default: 'claude' });
});

test('a follow-up from a second session keeps the reviewer in the first one\'s call too', () => {
  const A = 'cccc1111-2222-4333-8444-555566667777', B = 'dddd1111-2222-4333-8444-555566667777';
  let r = ask(['First?', '--with', 'claude', '--force'], { CLAUDE_CODE_SESSION_ID: A }); assert.strictEqual(r.status, 0, r.stderr); const id = r.call.argv[r.call.argv.indexOf('--session-id') + 1];
  r = ask(['Second?', '--with', 'claude', '--continue', '--force'], { CLAUDE_CODE_SESSION_ID: B }); assert.strictEqual(r.status, 0, r.stderr);
  delete require.cache[require.resolve('../ask.js')]; process.env.AGENT_STANDUP_ASK_DIR = ASK; const l = require('../ask.js').links();
  assert.ok((l.byLead.get(A) || []).some((x) => x.id === id)); assert.ok((l.byLead.get(B) || []).some((x) => x.id === id));
});

test('several reviewers at once: the same question to each, side by side, each joins the call; a default of several; the cap counts each one', () => {
  const L2 = 'bbbb1111-2222-4333-8444-555566667777', more = { CLAUDE_CODE_SESSION_ID: L2 };
  const j = ask(['Is add right?', '--with', 'codex,vibe', '--json'], more); assert.strictEqual(j.status, 0, j.stderr);
  assert.deepStrictEqual(j.calls.map((c) => c.name).sort(), ['codex', 'vibe']);
  const out = JSON.parse(j.stdout); assert.strictEqual(out.ok, true); assert.deepStrictEqual(out.reviewers.map((r) => [r.reviewer, !!r.answer]), [['codex', true], ['vibe', true]]);
  const mine = links().filter((l) => l.lead === L2); assert.ok(mine.some((l) => l.tool === 'codex' && l.done) && mine.some((l) => l.tool === 'vibe' && l.done));
  setCfg({ default: 'codex,llm' }); const t = ask(['Is add right?'], more); assert.strictEqual(t.status, 0, t.stderr);
  assert.match(t.stdout, /2 second opinions/); assert.match(t.stdout, /Second opinion from Codex/); assert.match(t.stdout, /llm says/);
  assert.strictEqual(ask(['x', '--with', 'codex,nope'], more).status, 2); assert.strictEqual(ask(['x', '--with', 'codex,vibe', '--model', 'm'], more).status, 2);
  setCfg({ models: { claude: 'opus' } }); assert.strictEqual(ask(['--default', 'claude,agy']).status, 0);
  const cfg = JSON.parse(fs.readFileSync(path.join(ASK, 'config.json'), 'utf8')); assert.deepStrictEqual([cfg.default, cfg.defaults, cfg.models], ['claude', ['claude', 'agy'], { claude: 'opus' }]);   // "default" stays one name: a plugin pinned to 1.54 reads it so
  const both = ask(['Is add right?', '--json'], more); assert.deepStrictEqual(JSON.parse(both.stdout).reviewers.map((r) => [r.reviewer, r.ok]), [['claude', true], ['agy', true]]);
  fs.writeFileSync(path.join(ASK, 'config.json'), '{ "models": { "claude": "opus" }, }'); const bad = ask(['--default', 'codex']); assert.strictEqual(bad.status, 2); assert.match(bad.stderr, /does not parse/);
  assert.strictEqual(fs.readFileSync(path.join(ASK, 'config.json'), 'utf8'), '{ "models": { "claude": "opus" }, }', 'a hand-written file that does not parse is never written over');
  setCfg({ default: 'vibe', defaults: ['codex', 'agy'] }); const stale = ask(['Is add right?', '--json'], more); assert.strictEqual(JSON.parse(stale.stdout).reviewer, 'vibe', 'an older ask --default changed "default" alone: it wins over a "defaults" that disagrees');
  fs.writeFileSync(path.join(ASK, 'config.json'), ''); assert.strictEqual(ask(['--default', 'codex']).status, 0, 'an empty file is an empty one');
  setCfg({ default: 'codex', defaults: ['codex', 'gone'] }); const left = ask(['Is add right?', '--json'], more); assert.strictEqual(left.status, 0, left.stderr); assert.strictEqual(JSON.parse(left.stdout).reviewer, 'codex'); assert.match(left.stderr, /left out of your saved choice: gone/);
  setCfg({}); const one = ask(['Is add right?', '--with', 'codex', '--force'], more); assert.match(one.stdout, /\(follow up with --continue\)\n/, 'one reviewer: the heading 1.54 printed');
  setCfg({ maxPerSession: 5 }); const cap = ask(['x', '--with', 'codex,vibe'], more); assert.strictEqual(cap.status, 4); assert.match(cap.stderr, /would add 2/); assert.strictEqual(cap.calls.length, 0);
  setCfg({});
});

test('the call\'s Second opinion card: the reviewers installed, the default ones, and whether the plugin Claude Code installed has the skill', () => {
  const server = require('../server.js'), was = process.env.PATH; process.env.PATH = BIN + path.delimiter + was; setCfg({ default: 'codex,nope' });
  const j = server._reviewersInfo(); assert.deepStrictEqual(j.default, ['codex']); assert.ok(j.reviewers.find((r) => r.name === 'codex').installed);
  assert.deepStrictEqual([j.plugin.installed, j.plugin.version, j.plugin.skill, j.plugin.several, j.plugin.behind], [true, '1.42.0', false, false, true]); assert.match(j.plugin.update, /claude plugin update agent-standup@double-geste/);
  const f = path.join(tmp, 'claude-home', 'plugins', 'installed_plugins.json'); fs.writeFileSync(f, JSON.stringify({ version: 2, plugins: { 'agent-standup@double-geste': [{ version: '1.42.0' }, { scope: 'project', version: require('../package.json').version }] } }));
  const k = server._reviewersInfo(); assert.deepStrictEqual([k.plugin.skill, k.plugin.several, k.plugin.behind], [true, true, false]);   // the newest of its installs
  fs.writeFileSync(f, JSON.stringify({ version: 2, plugins: {} })); assert.strictEqual(server._reviewersInfo().plugin.installed, false);
  setCfg({}); process.env.PATH = was;
});
