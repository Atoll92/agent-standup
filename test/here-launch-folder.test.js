// test/here-launch-folder.test.js: --here includes a Claude Code session's launch folder after it moves into a subfolder
const { test, after } = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'as-here-launch-')), PROJECTS = path.join(tmp, 'projects'), CC_SESSIONS = path.join(tmp, 'cc-sessions'), X0 = path.join(tmp, 'x'), SUB0 = path.join(X0, 'sub'), Y0 = path.join(tmp, 'y');
fs.mkdirSync(PROJECTS); fs.mkdirSync(CC_SESSIONS); fs.mkdirSync(SUB0, { recursive: true }); fs.mkdirSync(Y0); const X = fs.realpathSync(X0), SUB = fs.realpathSync(SUB0), Y = fs.realpathSync(Y0);
assert.ok(fs.existsSync(PROJECTS)); assert.ok(fs.existsSync(CC_SESSIONS)); assert.ok(fs.existsSync(X)); assert.ok(fs.existsSync(SUB)); assert.ok(fs.existsSync(Y));
const NOW = Date.now(), START = new Date(); START.setHours(0, 0, 0, 0); const at = (ago) => new Date(Math.max(+START, NOW - ago)).toISOString(), CLI = path.join(__dirname, '..', 'bin', 'agent-standup.js');
const ENV = { ...process.env, CLAUDE_CODE_SESSION_ID: '', CLAUDECODE: '', AGENT_STANDUP_PREFS: path.join(tmp, 'prefs.json'), AGENT_STANDUP_CC_SESSIONS: CC_SESSIONS, AGENT_STANDUP_CLAUDE_DIRS: 'off' };
const projectKey = (dir) => dir.replace(/[^a-zA-Z0-9]/g, '-'), COMMON = ['--projects', PROJECTS, '--codex', 'off', '--vibe', 'off', '--antigravity', 'off', '--cowork', 'off'];
const S = 'launch-session', T = 'other-session', U = 'sub-session';
const writeSession = (dir, id, age) => { const file = path.join(PROJECTS, projectKey(dir), id + '.jsonl'); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, [
  { type: 'user', timestamp: at(45000), message: { role: 'user', content: `Work in ${id}` } },
  { type: 'assistant', timestamp: at(30000), message: { role: 'assistant', stop_reason: 'end_turn', content: [{ type: 'text', text: 'Done.' }] } },
].map(JSON.stringify).join('\n') + '\n'); const mtime = new Date(Math.max(+START + 20000 - age, NOW - age)); fs.utimesSync(file, mtime, mtime); assert.ok(fs.existsSync(file)); return file; };
const SF = writeSession(X, S, 5000), TF = writeSession(Y, T, 10000), UF = writeSession(SUB, U, 15000);
assert.ok(fs.statSync(SF).size); assert.ok(fs.statSync(TF).size); assert.ok(fs.statSync(UF).size);
const run = (command, cwd, env) => { const args = [CLI, command, '--here', '--json', ...(command === 'report' ? ['--day', 'today'] : []), ...COMMON], r = spawnSync(process.execPath, args, { cwd, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr || r.stdout); return JSON.parse(r.stdout); };
const check = (cwd, env, expected, credited) => {
  const status = run('status', cwd, env), report = run('report', cwd, env), credits = run('credits', cwd, env), want = expected.slice().sort();
  assert.ok(status.sessions.length, 'status fixture returned no sessions'); assert.ok(report.rows.length, 'report fixture returned no sessions'); assert.deepEqual(status.sessions.map((r) => r.id).sort(), want); assert.deepEqual(report.rows.map((r) => r.id).sort(), want); assert.equal(credits.session, credited); assert.ok(!status.sessions.some((r) => r.id === T)); assert.ok(!report.rows.some((r) => r.id === T));
};
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('inside Claude Code, --here includes the launch folder and current subfolder', () => {
  check(SUB, { ...ENV, CLAUDE_CODE_SESSION_ID: S, CLAUDECODE: '1' }, [S, U], S);
});

test('an inherited Claude Code session id outside Claude Code keeps the current-folder behaviour', () => {
  check(SUB, { ...ENV, CLAUDE_CODE_SESSION_ID: S, CLAUDECODE: '' }, [U], U);
});

test('without a Claude Code session id, --here keeps the current-folder behaviour', () => {
  check(SUB, ENV, [U], U);
});

test('an unknown Claude Code session id falls back to the current folder', () => {
  check(SUB, { ...ENV, CLAUDE_CODE_SESSION_ID: 'missing-session', CLAUDECODE: '1' }, [U], U);
});

test('--here from the launch folder still finds its session without a session id', () => {
  check(X, ENV, [S], S);
});
