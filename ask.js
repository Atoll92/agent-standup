// ask.js: a second opinion from another model, for the coding agent that runs it (`agent-standup ask`, and the plugin's second-opinion skill).
// The reviewer is one of the agent command lines the person already uses and is signed in to (Antigravity, Codex, Mistral Vibe, Claude Code with
// another model), or a plain model through Simon Willison's `llm`, or a command of their own. It runs read-only, with a time limit and a cap per session.
// Agent Standup itself still sends nothing: the reviewer's own tool sends what it reads to its own provider, and only when the agent asks.
// Each answer is noted in links.jsonl (which reviewer session answered which Claude Code session), so that the call shows the reviewer as a sub-agent
// of the lead (server.js), and leaves it out of the list of sessions. A reviewer that keeps no session of its own (llm, a command of the person's)
// gets one written here, in Claude Code's transcript format, which the call reads like any other.
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), { spawn, spawnSync } = require('child_process');

const DIR = () => process.env.AGENT_STANDUP_ASK_DIR || (process.platform === 'win32'
  ? path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'agent-standup', 'ask')
  : path.join(os.homedir(), '.config', 'agent-standup', 'ask'));
const file = (n) => path.join(DIR(), n);
const SAFE = /^[\w][\w.\-]{0,127}$/;
const dirKey = (cwd) => String(cwd || '').replace(/[^a-zA-Z0-9]/g, '-');   // the name Claude Code gives a folder
const readJson = (f, or) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return or; } };
const writeJson = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); const t = f + '.' + process.pid + '.tmp'; fs.writeFileSync(t, JSON.stringify(v, null, 2) + '\n'); fs.renameSync(t, f); };
const clipTo = (s, n) => { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) + '\n… (cut: ' + (s.length - n) + ' more characters)' : s; };

// ---- which command lines are there
function which(bin) {
  if (!bin) return '';
  const executable = (f) => { try { if (!fs.statSync(f).isFile()) return false; if (process.platform !== 'win32') fs.accessSync(f, fs.constants.X_OK); return true; } catch { return false; } };
  if (path.isAbsolute(bin)) return executable(bin) ? bin : '';
  const exts = process.platform === 'win32' ? (process.env.PATHEXT || '.EXE;.CMD;.BAT').split(';') : [''];
  const dirs = String(process.env.PATH || '').split(path.delimiter).concat(process.platform === 'win32' ? [] : [path.join(os.homedir(), '.local', 'bin'), '/opt/homebrew/bin', '/usr/local/bin']);
  for (const d of dirs) for (const e of exts) { if (!d) continue; const f = path.join(d, bin + e); if (executable(f)) return f; }
  return '';
}

// The environment a reviewer runs in: the one the agent's command runs in, without what would make a Claude Code reviewer think it is a part of the
// session that asked (and, whatever the tool, without that session's private channel)
function childEnv() {
  const e = { ...process.env };
  for (const k of Object.keys(e)) if (/^(CLAUDECODE|CLAUDE_PID|CLAUDE_AGENT_SDK_VERSION|CLAUDE_EFFORT|CLAUDE_CODE_(ENTRYPOINT|SESSION_ID|CHILD_SESSION|SESSION_ATTENDED|MESSAGING_\w+|CHILD_NOTES_DIR|EXECPATH|STARTUP_\w+|EMIT_\w+|QUESTION_PREVIEW_FORMAT|ENABLE_SDK_FILE_CHECKPOINTING))$/.test(k)) delete e[k];   // the asking session's own; its sign-in settings (Bedrock, Vertex, a token) stay
  return e;
}

// ---- the recipes. kind: 'repo' (it reads the project itself, read-only) or 'brief' (it gets everything in the prompt).
// args(o): o = { prompt, promptFile, resume, id, model, cwd, budget, seconds, lastFile }; parse(out, err, code, o) → { answer, id, model, error }
const RECIPES = {
  agy: {
    label: 'Antigravity', tool: 'antigravity', bin: 'agy', kind: 'repo', readOnly: 'plan mode (it researches and answers; no edits, no commands that change anything)',
    args: (o) => ['-p', o.prompt, '--mode', 'plan', ...(o.model ? ['--model', o.model] : []), ...(o.resume ? ['--conversation', o.resume] : [])],
    parse: (out, err, code, o) => {
      const text = String(out || '').trim(), bad = /AGY_ERROR|quota reached|RESOURCE_EXHAUSTED/i.exec(String(err || '') + '\n' + text);
      if (code !== 0 || !text) return { error: lastLines(err || out, 4) || 'agy exited with code ' + code + (bad ? '' : ' and no answer') };
      return { answer: text, id: o.resume || newAgyConversation(o, true) };
    },
  },
  codex: {
    label: 'Codex', tool: 'codex', bin: 'codex', kind: 'repo', readOnly: 'its read-only sandbox (--sandbox read-only)',
    args: (o) => ['exec', '--sandbox', 'read-only', '--skip-git-repo-check', '--json', '-o', o.lastFile, ...(o.model ? ['-m', o.model] : []),
      ...(o.resume ? ['resume', o.resume, o.prompt] : ['-C', o.cwd, o.prompt])],
    parse: (out, err, code, o) => {
      let id = o.resume || '', last = '', error = '';
      for (const l of String(out || '').split('\n')) { let j; try { j = JSON.parse(l); } catch { continue; } if (!j || typeof j !== 'object') continue;
        if (j.type === 'thread.started' && typeof j.thread_id === 'string') id = j.thread_id;
        if (j.type === 'item.completed' && j.item && (j.item.type === 'agent_message' || j.item.item_type === 'assistant_message') && typeof j.item.text === 'string') last = j.item.text;
        if ((j.type === 'error' || j.type === 'turn.failed') && !error) error = String(j.message || (j.error && j.error.message) || 'Codex failed'); }
      let answer = ''; try { answer = fs.readFileSync(o.lastFile, 'utf8').trim(); } catch {} answer = answer || last.trim();
      if (!answer) return { error: error || lastLines(err, 4) || 'codex exited with code ' + code + ' and no answer' };
      return { answer, id };
    },
  },
  vibe: {
    label: 'Mistral Vibe', tool: 'vibe', bin: 'vibe', kind: 'brief', readOnly: 'no tools: under the "ask" approval policy a headless run refuses every tool call, so it answers from the brief',
    args: (o) => ['--prompt-file', o.promptFile, '--output', 'json', '--max-turns', '4', '--max-price', String(o.budget), '--time-limit', String(o.seconds), '--approval-policy', 'ask', '--enabled-tools', 'read_file', '--enabled-tools', 'grep',   // its default policy (accept-edits) lets it write files, even headless: "ask" refuses every tool when no one can be asked
      ...(o.model ? ['--model', o.model] : []), ...(o.resume ? ['--resume', o.resume] : [])],
    parse: (out, err, code) => {
      let j = null; try { j = JSON.parse(String(out || '')); } catch {}
      if (!Array.isArray(j)) return { error: lastLines(err || out, 4) || 'vibe exited with code ' + code + ' and no answer' };
      const id = (j.find((e) => e && typeof e.sessionId === 'string') || {}).sessionId || '';
      let lastUser = -1; j.forEach((e, i) => { if (e && e.type === 'message' && e.role === 'user') lastUser = i; });
      const said = j.slice(lastUser + 1).filter((e) => e && e.type === 'message' && e.role === 'assistant').map((e) => (Array.isArray(e.content) ? e.content : []).filter((c) => c && c.type === 'text').map((c) => c.text).join('')).filter(Boolean);
      if (!said.length) return { error: (lastLines(err, 2) || 'vibe gave no answer') + (code ? ' (exit ' + code + ')' : '') };
      return { answer: said.join('\n\n').trim(), id };
    },
  },
  claude: {
    label: 'Claude', tool: 'claude', bin: 'claude', kind: 'repo', readOnly: 'plan mode (it reads; no edits, no commands), without your MCP servers', model: 'sonnet',
    args: (o) => ['-p', '--output-format', 'json', '--permission-mode', 'plan', '--strict-mcp-config', '--max-budget-usd', String(o.budget),
      ...(o.model ? ['--model', o.model] : []), ...(o.resume ? ['--resume', o.resume] : ['--session-id', o.id])],
    stdin: true,
    parse: (out, err, code, o) => {
      let j = null; try { j = JSON.parse(String(out || '').trim().split('\n').pop()); } catch {}
      if (!j || typeof j !== 'object') return { error: lastLines(err || out, 4) || 'claude exited with code ' + code };
      const mu = j.modelUsage && typeof j.modelUsage === 'object' ? j.modelUsage : {}, model = Object.keys(mu).sort((a, b) => ((mu[b] || {}).outputTokens || 0) - ((mu[a] || {}).outputTokens || 0))[0] || '';   // the model that wrote the most: Claude Code also calls a small one for itself
      if (j.is_error || typeof j.result !== 'string' || !j.result.trim()) return { error: (Array.isArray(j.errors) && j.errors.length ? j.errors.join('; ') : j.subtype || 'claude gave no answer'), id: j.session_id || o.resume || o.id, model };
      return { answer: j.result.trim(), id: j.session_id || o.resume || o.id, model };
    },
  },
  llm: {
    label: 'llm', tool: 'own', bin: 'llm', kind: 'brief', readOnly: 'a plain model: it sees only the brief',
    args: (o) => ['prompt', ...(o.model ? ['-m', o.model] : []), ...(o.resume ? ['--cid', o.resume] : [])],
    stdin: true,
    parse: (out, err, code, o) => {
      const answer = String(out || '').trim(); if (code !== 0 || !answer) return { error: lastLines(err || out, 4) || 'llm exited with code ' + code };
      let id = o.resume || '', model = o.model || '';
      const r = spawnSync(o.binPath, ['logs', '-n', '1', '--json'], { encoding: 'utf8', timeout: 15000, env: childEnv() });
      try { const l = JSON.parse(r.stdout)[0] || {}; if (typeof l.conversation_id === 'string') id = l.conversation_id; if (typeof l.model === 'string') model = l.model; } catch {}
      return { answer, id, model };
    },
  },
};
const ORDER = ['agy', 'codex', 'vibe', 'claude', 'llm'];   // the order in which installed reviewers are offered
const MAX_AT_ONCE = 4;   // reviewers asked the same question at once (--with codex,agy)
const splitNames = (v) => [...new Set(String(v || '').split(/[,\s]+/).map((x) => x.trim()).filter(Boolean))];

const ARGV_MAX = 100000;   // a brief on a command line: Linux takes 128 KB in one argument
const lastLines = (s, n) => String(s || '').trim().split('\n').filter((l) => l.trim()).slice(-n).join('\n').slice(0, 800);

// The conversation agy started: the brain folder that appeared while it ran (several at once: the one whose folder is ours, as agy noted it)
function agyHome() { const v = process.env.AGENT_STANDUP_ANTIGRAVITY; return v && !/^(0|off|no|false)$/i.test(v) ? v : path.join(os.homedir(), '.gemini', 'antigravity-cli'); }
const agyBrains = () => { try { return new Set(fs.readdirSync(path.join(agyHome(), 'brain')).filter((n) => SAFE.test(n))); } catch { return new Set(); } };
function newAgyConversation(o, final) {   // final: agy is done; before that, only a conversation agy noted in our folder (another agy started meanwhile must not be taken for the reviewer)
  const now = agyBrains(), fresh = [...now].filter((n) => !o.agyBefore || !o.agyBefore.has(n)); if (!fresh.length) return '';
  let agy = null; try { agy = require('./antigravity.js'); } catch {}
  const where = (id) => { try { return agy ? String(agy.cwd(id) || '') : ''; } catch { return ''; } }, here = realCwd(o.cwd);
  const mine = fresh.filter((id) => { const c = where(id); return c && realCwd(c) === here; }); if (mine.length) return mine.sort((a, b) => mtime(path.join(agyHome(), 'brain', b)) - mtime(path.join(agyHome(), 'brain', a)))[0];
  if (!final) return '';
  const unknown = fresh.filter((id) => !where(id)); return unknown.length === 1 ? unknown[0] : '';   // its folder not noted (an agy without the summaries): only when it is the one new conversation
}
const mtime = (f) => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };

// ---- the person's settings: { default, models: { name: model }, budgetUsd, timeoutSeconds, maxPerSession, reviewers: { name: { label, command: [...], kind, readOnly } } }
const config = () => { const c = readJson(file('config.json'), {}); return c && typeof c === 'object' && !Array.isArray(c) ? c : {}; };
function reviewers(c = config()) {   // every reviewer known: the built-in ones, then the person's own commands
  const all = {};
  for (const n of ORDER) all[n] = { name: n, ...RECIPES[n] };
  const own = c.reviewers && typeof c.reviewers === 'object' ? c.reviewers : {};
  for (const [n, r] of Object.entries(own)) {
    if (!SAFE.test(n) || !r || typeof r !== 'object' || !Array.isArray(r.command) || !r.command.length || !r.command.every((x) => typeof x === 'string')) continue;
    all[n] = { name: n, label: String(r.label || n), tool: 'own', bin: r.command[0], kind: r.kind === 'repo' ? 'repo' : 'brief', own: r, readOnly: r.readOnly === true ? String(r.readOnlyHow || 'said read-only in your settings') : '', stdin: !r.command.some((x) => /\{prompt\}|\{promptFile\}/.test(x)) };
  }
  for (const r of Object.values(all)) r.path = which(r.bin);
  return all;
}

// ---- the brief
function brief(o) {
  const lines = [];
  lines.push(`You are giving a second opinion to another AI coding agent${o.lead ? ` (${o.lead})` : ''}, working in ${o.cwd}.`);
  lines.push(o.kind === 'repo'
    ? 'You may read the project\'s files to check what you say. Do not change any file, and do not run anything that changes state.'
    : 'You cannot see the project and must not use any tool: everything you have is below. Do not ask to see more; say what you would need to be sure.');
  lines.push('Be direct and concrete: say what you agree with, what you would do differently and why, and any bug or risk you see. Under 300 words unless asked for more. Answer in the language of the question.');
  lines.push('', 'Question:', o.question.trim());
  if (o.context) lines.push('', 'Context:', clipTo(o.context, 60000));
  if (o.diff) lines.push('', 'Diff:', '```diff', clipTo(o.diff, 100000), '```');
  for (const f of o.files || []) lines.push('', `File ${f.name}:`, '```', clipTo(f.text, 40000), '```');
  return lines.join('\n');
}
const isRev = (v) => /^[\w./~^@{}-]{1,200}$/.test(v) && spawnSync('git', ['rev-parse', '--verify', '--quiet', v + '^{commit}'], { encoding: 'utf8', timeout: 5000 }).status === 0;
function gitDiff(cwd, range) {
  const args = range && range !== true ? ['diff', String(range)] : ['diff', 'HEAD'];
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 20000 });
  if (r.status !== 0) { const r2 = spawnSync('git', ['diff'], { cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 20000 }); return r2.status === 0 ? r2.stdout : ''; }
  return r.stdout;
}

// ---- links.jsonl: one line when a reviewer starts (when its id is known by then) and one when it is done, merged by reviewer and id
function note(v) {
  try { fs.mkdirSync(DIR(), { recursive: true }); fs.appendFileSync(file('links.jsonl'), JSON.stringify({ v: 1, ...v }) + '\n'); } catch {}
}
let linksMemo = { sig: '', v: null };
function links() {   // { byLead: Map(lead id → [link]), ids: Set('tool:id') }; read again only when the file changed; the last 2 MB at most
  const f = file('links.jsonl'); let st = null; try { st = fs.statSync(f); } catch {}
  const sig = st ? st.mtimeMs + ':' + st.size : ''; if (linksMemo.v && linksMemo.sig === sig) return linksMemo.v;
  const byKey = new Map();
  if (st) {
    let text = ''; try { const fd = fs.openSync(f, 'r'), n = Math.min(st.size, 2 * 1024 * 1024), buf = Buffer.alloc(n); fs.readSync(fd, buf, 0, n, st.size - n); fs.closeSync(fd); text = buf.toString('utf8'); } catch {}
    for (const l of text.split('\n')) {
      let j; try { j = JSON.parse(l); } catch { continue; }
      if (!j || typeof j !== 'object' || !SAFE.test(String(j.id || '')) || !/^(claude|antigravity|codex|vibe|own)$/.test(String(j.tool || ''))) continue;
      const k = String(j.lead || '') + '|' + j.tool + ':' + j.id, was = byKey.get(k) || {};
      const qs = (was.questions || []).slice(); if (!j.done && typeof j.question === 'string' && j.question.trim() && !qs.some((q) => q.at === j.at)) qs.push({ at: j.at, text: j.question.trim() });   // each ask of this conversation: its first question, then the follow-ups
      byKey.set(k, { ...was, ...j, at: was.at || j.at, question: was.question || j.question, questions: qs, ...(j.done ? { doneAt: j.done } : {}), asks: qs.length });
    }
  }
  const byLead = new Map(), ids = new Set();
  for (const l of byKey.values()) { if (!SAFE.test(String(l.lead || ''))) continue; ids.add(l.tool + ':' + l.id); if (!byLead.has(l.lead)) byLead.set(l.lead, []); byLead.get(l.lead).push(l); }
  linksMemo = { sig, v: { byLead, ids } }; return linksMemo.v;
}
const isReviewer = (tool, id) => links().ids.has(tool + ':' + id);
function knownConversation(r, id, state) {   // a conversation ask itself had with this reviewer: in its links, or the last one of a folder
  for (const [k, v] of Object.entries(state || {})) if (v && v.id === id && k.slice(k.lastIndexOf('|') + 1) === r.name) return true;
  try { const f = file('links.jsonl'); return fs.readFileSync(f, 'utf8').split('\n').some((l) => { try { const j = JSON.parse(l); return j && (j.id === id || j.id === 'llm-' + id) && j.reviewer === r.name; } catch { return false; } }); } catch { return false; }
}

// A reviewer with no session of its own: its exchange, written in Claude Code's transcript format (sessions/<id>.jsonl)
function writeOwn(id, cwd, q, a, model) {
  const f = file(path.join('sessions', id + '.jsonl')), t = new Date().toISOString();
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.appendFileSync(f, JSON.stringify({ type: 'user', uuid: crypto.randomUUID(), sessionId: id, cwd, timestamp: t, message: { role: 'user', content: q } }) + '\n'
    + JSON.stringify({ type: 'assistant', uuid: crypto.randomUUID(), sessionId: id, cwd, timestamp: new Date().toISOString(), message: { role: 'assistant', model: model || 'model', content: [{ type: 'text', text: a }], stop_reason: 'end_turn' } }) + '\n');
  return f;
}
const ownFile = (id) => (SAFE.test(String(id)) ? file(path.join('sessions', id + '.jsonl')) : '');
const ownHistory = (id) => { const f = ownFile(id); let out = ''; try { for (const l of fs.readFileSync(f, 'utf8').split('\n')) { let j; try { j = JSON.parse(l); } catch { continue; } const c = j && j.message && j.message.content; const text = typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => x.text || '').join('') : ''; if (text) out += (j.type === 'user' ? '\n\n## Asked before\n' : '\n\n## Your answer then\n') + clipTo(text, 8000); } } catch {} return out; };

// ---- running a reviewer
const KIDS = new Set();   // how to stop each reviewer running now: several when one ask goes to several reviewers at once
const QUIT = ['SIGINT', 'SIGTERM', 'SIGHUP'].map((g) => [g, () => { const all = [...KIDS]; for (const stop of all) stop('SIGTERM'); setTimeout(() => { for (const stop of all) stop('SIGKILL'); }, 1500).unref(); process.exit(g === 'SIGINT' ? 130 : 143); }]);
function run(r, o) {
  return new Promise((resolve) => {
    if (!r.stdin && Buffer.byteLength(o.prompt) > ARGV_MAX) o.prompt = Buffer.from(o.prompt).subarray(0, ARGV_MAX - 200).toString('utf8').replace(/\uFFFD$/, '') + '\n… (cut: too long for a command line)';   // in bytes: that is what the limit counts   // given on the command line (agy, codex): a system's limit on one argument
    const args = r.own ? r.own.command.slice(1).map((x) => x.replace(/\{prompt\}/g, o.prompt).replace(/\{promptFile\}/g, o.promptFile).replace(/\{model\}/g, o.model || '')) : r.args(o);
    const viaShell = process.platform === 'win32' && /\.(cmd|bat)$/i.test(r.path);   // Windows starts a .cmd (what npm installs) only through cmd.exe, which would read a question as commands
    if (viaShell && args.some((a) => !/^[\w.\-\/\\:@=]+$/.test(a))) return resolve({ out: '', err: `On Windows, ${path.basename(r.path)} is a script that cannot be handed the question safely. Use a reviewer that takes it on its input (claude, vibe, llm).`, code: -1, ms: 0 });
    let child; try { child = spawn(r.path, args, { cwd: o.cwd, env: childEnv(), stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, shell: viaShell, detached: process.platform !== 'win32' }); } catch (e) { return resolve({ out: '', err: e.message, code: -1, ms: 0 }); }   // detached: a group of its own, so that the time limit stops what it started too
    let out = '', err = '', done = false; const t0 = Date.now();
    const stop = (sig) => { try { if (process.platform !== 'win32' && child.pid) process.kill(-child.pid, sig); else child.kill(sig); } catch { try { child.kill(sig); } catch {} } };
    const off = () => { KIDS.delete(stop); if (!KIDS.size) for (const [g, h] of QUIT) process.removeListener(g, h); };
    const kill = setTimeout(() => { if (done) return; err += `\n(stopped after ${o.seconds} s)`; stop('SIGTERM'); setTimeout(() => { stop('SIGKILL'); if (!done) { done = true; off(); try { child.stdout.destroy(); child.stderr.destroy(); } catch {} resolve({ out, err, code: -1, ms: Date.now() - t0 }); } }, 3000); }, o.seconds * 1000);   // a process that keeps the pipes open is not waited for
    if (!KIDS.size) for (const [g, h] of QUIT) process.on(g, h); KIDS.add(stop);   // Ctrl-C on ask stops every reviewer it runs (each in a group of its own)
    child.stdout.on('data', (d) => { out += d; if (out.length > 16 * 1024 * 1024) out = out.slice(-8 * 1024 * 1024); if (o.onOut) o.onOut(out); });
    child.stderr.on('data', (d) => { err += d; if (err.length > 1024 * 1024) err = err.slice(-512 * 1024); });
    child.on('error', (e) => { if (done) return; done = true; clearTimeout(kill); off(); resolve({ out, err: err + '\n' + e.message, code: -1, ms: Date.now() - t0 }); });
    child.on('close', (code) => { if (done) return; done = true; clearTimeout(kill); off(); resolve({ out, err, code, ms: Date.now() - t0 }); });
    child.stdin.on('error', () => {}); if (r.stdin || (r.own && r.stdin)) child.stdin.end(o.prompt); else child.stdin.end();
  });
}

// ---- the command
const HELP = `agent-standup ask: a second opinion from another model, for the agent that runs it

Usage
  agent-standup ask [QUESTION] [options]     the question as words, or on stdin
  agent-standup ask --list                   the reviewers this computer has, and which one is the default
  agent-standup ask --default NAME[,NAME]    choose the reviewer (or reviewers, asked together) used when none is named

Options
  --with NAME[,NAME]   the reviewer: ${ORDER.join(', ')}, or one of your own (see below). Several (up to ${MAX_AT_ONCE}),
                       comma-separated, get the same question at once, each on its own: their answers come together
  --model M            the reviewer's model (default: the tool's own; for claude, sonnet)
  --continue           go on with the last conversation with this reviewer (each of them) in this folder
  --conversation ID    go on with that conversation
  --diff [RANGE]       add the working tree's git diff (against HEAD), or that of RANGE (e.g. main...HEAD)
  --file PATH          add a file (repeatable)
  --timeout S          stop the reviewer after S seconds (default 600)
  --budget USD         the most a run may cost, where the tool can cap it (claude, vibe; default 0.5)
  --json               machine-readable output
  --force              go past the limit of asks per session

Every reviewer runs read-only: Antigravity and Claude in plan mode, Codex in its read-only sandbox, Mistral Vibe and llm
with no access to the project (they get a brief: the question, and the diff and files you add). Each answer is noted
so that Agent Standup's call shows the reviewer as a sub-agent of the session that asked.

Your own reviewers, in ${file('config.json')}:
  { "default": "agy", "models": { "claude": "opus" }, "maxPerSession": 10,
    "reviewers": { "local": { "label": "Qwen (Ollama)", "command": ["ollama", "run", "qwen3"], "readOnly": true } } }
  A command gets the brief on stdin, or where it says {prompt} or {promptFile}. It must not be able to change your files:
  set "readOnly": true once you are sure, or it is refused.
`;

function parseArgs(argv) {
  const o = { files: [], words: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], next = () => { const v = argv[++i]; if (v == null || v.startsWith('--') || v === '-h' || v === '-c') throw new Error(`${a} needs a value`); return v; };
    if (a === '--with' || a === '--reviewer') o.with = next();
    else if (a === '--model') o.model = next();
    else if (a === '--continue' || a === '-c') o.cont = true;
    else if (a === '--conversation') o.conversation = next();
    else if (a === '--diff') { const v = argv[i + 1]; if (v != null && !v.startsWith('-') && (/\.\./.test(v) || isRev(v))) { o.diff = v; i++; } else o.diff = true; }   // --diff main, --diff main...HEAD; a question right after it is not a revision
    else if (a === '--file') o.files.push(next());
    else if (a === '--timeout' || a === '--budget') {
      const v = next(), n = Number(v);   /* reads the same forms as before (1e2, 0x10) */
      if (!(Number.isFinite(n) && n > 0)) {
        const need = a === '--timeout' ? 'a number of seconds' : 'an amount in USD';
        throw new Error(`${a} needs ${need} above 0 (got ${JSON.stringify(v)})`);
      }
      if (a === '--timeout') o.timeout = n; else o.budget = n;
    }
    else if (a === '--json') o.json = true;
    else if (a === '--force') o.force = true;
    else if (a === '--list') o.list = true;
    else if (a === '--default') o.setDefault = next();
    else if (a === '-h' || a === '--help') o.help = true;
    else if (a.startsWith('--')) throw new Error(`Unknown option ${a} (agent-standup ask --help)`);
    else o.words.push(a);
  }
  return o;
}
const readStdin = () => new Promise((res) => {   // what is piped in: up to 2 s for it to start (a harness that keeps stdin open without writing is not waited for), then until it ends, a minute at most
  if (process.stdin.isTTY) return res(''); let s = '', got = false, over = false; const end = () => { if (over) return; over = true; clearTimeout(t1); clearTimeout(t2); process.stdin.pause(); res(s); };
  process.stdin.setEncoding('utf8'); process.stdin.on('data', (d) => { got = true; s += d; if (s.length > 2e6) s = s.slice(0, 2e6); }); process.stdin.on('end', end); process.stdin.on('error', end);
  const t1 = setTimeout(() => { if (!got) end(); }, 2000), t2 = setTimeout(end, 60000); t1.unref(); t2.unref();
});

async function main(argv, io = { out: (s) => process.stdout.write(s), err: (s) => process.stderr.write(s) }) {
  let o; try { o = parseArgs(argv); } catch (e) { io.err(e.message + '\n'); return 2; }
  if (o.help) { io.out(HELP); return 0; }
  const c = config(), all = reviewers(c), there = Object.values(all).filter((r) => r.path);
  if (o.list) {
    if (o.json) { io.out(JSON.stringify({ default: defaultNames(c).join(',') || '', config: file('config.json'), reviewers: Object.values(all).map((r) => ({ name: r.name, label: r.label, installed: !!r.path, kind: r.kind, readOnly: r.readOnly || '' })) }, null, 2) + '\n'); return 0; }
    io.out(`Reviewers on this computer (default: ${defaultNames(c).join(', ') || 'none chosen yet'}):\n` + Object.values(all).map((r) => `  ${r.path ? '✓' : '·'} ${r.name.padEnd(8)} ${r.label}${r.path ? '' : ' (not installed)'} · ${r.kind === 'repo' ? 'reads the project' : 'gets a brief'}${r.readOnly ? ' · read-only: ' + r.readOnly : ' · NOT marked read-only'}`).join('\n') + `\nSettings: ${file('config.json')}\n`);
    return 0;
  }
  if (o.setDefault) {
    const want = splitNames(o.setDefault), bad = want.filter((n) => !all[n]);
    if (!want.length || bad.length) { io.err(`No reviewer named "${bad[0] || o.setDefault}". Known: ${Object.keys(all).join(', ')}\n`); return 2; }
    if (want.length > MAX_AT_ONCE) { io.err(`At most ${MAX_AT_ONCE} reviewers at once.\n`); return 2; }
    try { setDefault(want); } catch (e) { io.err(e.message + '\n'); return 2; } io.out(`Default reviewer${want.length > 1 ? 's (asked together)' : ''}: ${want.map((n) => `${n} (${all[n].label})${all[n].path ? '' : ' — not installed yet'}`).join(', ')}\n`); return 0;
  }

  // which reviewers: one, or several asked the same question at once (--with codex,agy, or a default of several)
  let names = splitNames(o.with || defaultNames(c).join(',') || '');
  if (!o.with && names.length) { const gone = names.filter((n) => !all[n]); if (gone.length) io.err(`(left out of your saved choice: ${gone.join(', ')}, no longer a reviewer)\n`); names = names.filter((n) => all[n]).slice(0, MAX_AT_ONCE); }   // a saved choice, as the call's card shows it: a reviewer of your own you removed since costs that one only
  if (!names.length) {
    if (there.length === 1) names = [there[0].name];
    else { io.err(there.length ? `Which reviewer? Installed here: ${there.map((r) => `${r.name} (${r.label})`).join(', ')}.\nAsk the person once, then run: agent-standup ask --default NAME (or pass --with NAME; several, comma-separated, are asked at once).\n` : `No reviewer is installed. Agent Standup can ask: ${ORDER.map((n) => RECIPES[n].label + ' (' + RECIPES[n].bin + ')').join(', ')}, or a command of your own (agent-standup ask --help).\n`); return 3; }
  }
  if (names.length > MAX_AT_ONCE) { io.err(`At most ${MAX_AT_ONCE} reviewers at once.\n`); return 2; }
  for (const name of names) {
    const r = all[name];
    if (!r) { io.err(`No reviewer named "${name}". Known: ${Object.keys(all).join(', ')}\n`); return 2; }
    if (!r.path) { io.err(`${r.label} is not installed on this computer (no "${r.bin}" command found).\n`); return 3; }
    if (r.own && !r.own.readOnly) { io.err(`"${name}" is a command of your own that is not marked read-only. Make sure it cannot change your files, then set "readOnly": true for it in ${file('config.json')}.\n`); return 3; }
  }
  if (o.model && names.length > 1) { io.err(`--model goes with one reviewer. For several, set each one's model in ${file('config.json')} ("models": { "claude": "opus" }).\n`); return 2; }
  if (o.conversation && names.length > 1) { io.err('--conversation goes on with one reviewer\'s conversation: name that reviewer alone with --with.\n'); return 2; }

  // the question and what goes with it
  const stdin = await readStdin(), cwd = process.cwd();
  let question = o.words.join(' ').trim(), context = '';
  if (!question) question = stdin.trim(); else context = stdin.trim();
  if (!question) { io.err('No question. Usage: agent-standup ask "QUESTION" [--with NAME] (agent-standup ask --help)\n'); return 2; }
  const files = [];
  for (const p of o.files) { try { const f = path.resolve(cwd, p); files.push({ name: path.relative(cwd, f) || p, text: fs.readFileSync(f, 'utf8') }); } catch (e) { io.err(`Cannot read ${p}: ${e.message}\n`); return 2; } }
  const diff = o.diff ? gitDiff(cwd, o.diff) : '';
  if (o.diff && !diff.trim()) io.err('(no diff to add: git diff is empty here)\n');

  // limits: asks per session that asked (each reviewer asked counts as one ask)
  const lead = SAFE.test(String(process.env.CLAUDE_CODE_SESSION_ID || '')) ? process.env.CLAUDE_CODE_SESSION_ID : '';
  const max = Number.isFinite(+c.maxPerSession) && +c.maxPerSession > 0 ? +c.maxPerSession : 10;
  if (lead && !o.force) { const n = (links().byLead.get(lead) || []).reduce((s, l) => s + (l.asks || 1), 0); if (n + names.length > max) { io.err(`This session already asked ${n} times${names.length > 1 ? ` and this ask would add ${names.length}` : ''} (the limit is ${max}, "maxPerSession" in ${file('config.json')}). Ask the person before asking again; --force goes past it.\n`); return 4; } }

  if (o.conversation) { const r = all[names[0]], state = readJson(file('state.json'), {}); if (!SAFE.test(o.conversation)) { io.err('That conversation id is not one.\n'); return 2; } if (!knownConversation(r, o.conversation, state)) { io.err(`"${o.conversation}" is not a conversation agent-standup ask had with ${r.label} (ask --continue goes on with the last one in this folder).\n`); return 2; } }   // so that ask never takes over a session of the person's own
  const seconds = Number.isFinite(o.timeout) && o.timeout > 0 ? Math.min(o.timeout, 3600) : (+c.timeoutSeconds > 0 ? +c.timeoutSeconds : 600);
  const budget = Number.isFinite(o.budget) && o.budget > 0 ? o.budget : (+c.budgetUsd > 0 ? +c.budgetUsd : 0.5);
  const job = { o, c, cwd, lead, question, context, diff, files, seconds, budget, io, several: names.length > 1 };
  const results = await Promise.all(names.map((n) => askOne(all[n], job)));

  if (results.length === 1) {   // one reviewer: what ask always printed
    const x = results[0];
    if (!x.ok) { io.err(`${x.label} could not answer: ${x.error}\n`); if (o.json) io.out(JSON.stringify({ reviewer: x.reviewer, label: x.label, ok: false, error: x.error, conversation: x.conversation }, null, 2) + '\n'); return 1; }
    if (o.json) { const { ok, error, ...rest } = x; io.out(JSON.stringify(rest, null, 2) + '\n'); return 0; }
    io.out(heading(x) + `\n\n${x.answer}\n`); return 0;
  }
  const good = results.filter((x) => x.ok);
  for (const x of results) if (!x.ok) io.err(`${x.label} could not answer: ${x.error}\n`);
  if (o.json) { io.out(JSON.stringify({ ok: good.length > 0, reviewers: results.map((x) => (x.ok ? (({ error, ...rest }) => rest)(x) : { reviewer: x.reviewer, label: x.label, ok: false, error: x.error, conversation: x.conversation })) }, null, 2) + '\n'); return good.length ? 0 : 1; }
  if (!good.length) return 1;
  io.out((good.length > 1 ? `${good.length} second opinions on the same question, asked separately (none saw the others' answers). Where they disagree is what to weigh.` : `1 of ${results.length} reviewers answered (see above for ${results.length > 2 ? 'the ones that' : 'the one that'} could not).`) + '\n\n' + good.map((x) => heading(x, true) + `\n\n${x.answer}\n`).join('\n'));
  return 0;
}
const heading = (x, several) => `── Second opinion from ${x.label}${x.model ? ' (' + x.model + ')' : ''} · ${x.seconds} s · read-only${x.conversation ? ` · conversation ${x.conversation} (follow up with ${several ? `--with ${x.reviewer} ` : ''}--continue)` : ''}`;   // one reviewer: the heading 1.54 printed

// One reviewer asked: { reviewer, label, ok, answer, error, model, conversation, continueWith, readOnly, seconds }. Several run side by side, each in its own conversation.
async function askOne(r, { o, c, cwd, lead, question, context, diff, files, seconds, budget, io, several }) {
  const name = r.name;
  const state0 = readJson(file('state.json'), {}), skey = dirKey(cwd) + '|' + name;
  const resume0 = o.conversation || (o.cont && state0[skey] && state0[skey].id) || '', resume = r.name === 'llm' && !r.own && resume0.startsWith('llm-') ? resume0.slice(4) : resume0;
  if (o.cont && !resume) io.err(several ? `(no earlier conversation with ${r.label} in this folder: starting one)\n` : '(no earlier conversation with this reviewer in this folder: starting one)\n');
  const kind = r.kind;
  let prompt = brief({ lead: process.env.CLAUDECODE ? 'Claude Code' : '', cwd, kind, question, context, diff, files });
  if (resume && r.own) prompt += ownHistory(resume);   // a command of the person's keeps no conversation: what was said is sent again
  prompt = prompt.replace(/\u0000/g, '');   // a binary file sent along: a command line cannot carry it
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-standup-ask-')), promptFile = path.join(tmp, 'brief.md'), lastFile = path.join(tmp, 'last.txt');
  fs.writeFileSync(promptFile, prompt);
  const model = o.model || (c.models && typeof c.models[name] === 'string' ? c.models[name] : '') || (resume ? '' : r.model || '');
  const id0 = r.tool === 'claude' && !resume ? crypto.randomUUID() : '';
  const ro = { prompt, promptFile, lastFile, resume, id: id0, model, cwd, budget, seconds, binPath: r.path, agyBefore: r.tool === 'antigravity' ? agyBrains() : null };
  const at = Date.now(), base = { at, lead, leadTool: process.env.CLAUDECODE ? 'claude' : '', cwd, reviewer: name, label: r.label, tool: r.tool, question: question.slice(0, 300) };
  let noted = '';
  const early = (id) => { if (!id || noted || !SAFE.test(id)) return; noted = id; note({ ...base, id, ...(r.tool === 'claude' ? { proj: dirKey(realCwd(cwd)) } : {}) }); };   // known before the answer: the call shows the reviewer while it works
  if (id0) early(id0);   // a conversation it goes on with is noted once the reviewer answered in it
  if (r.tool === 'codex') ro.onOut = (out) => { if (noted) return; const m = /"type"\s*:\s*"thread\.started"[^}]*"thread_id"\s*:\s*"([\w.\-]+)"/.exec(out); if (m) early(m[1]); };
  let poll = null; if (r.tool === 'antigravity' && !resume) poll = setInterval(() => { const id = newAgyConversation(ro, false); if (id) { early(id); clearInterval(poll); } }, 1500);

  let res; try { res = await run(r, ro); } finally { if (poll) clearInterval(poll); }
  const p = r.own ? { answer: String(res.out || '').trim(), error: res.code !== 0 || !String(res.out || '').trim() ? lastLines(res.err || res.out, 4) || 'exit code ' + res.code : '' } : r.parse(res.out, res.err, res.code, ro);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
  let id = p.id || noted || '';
  if (p.answer && (r.tool === 'own')) { id = r.name === 'llm' && p.id ? 'llm-' + p.id.replace(/[^\w.\-]/g, '_') : (resume && r.own ? resume : (id || r.name + '-' + crypto.randomUUID().slice(0, 8))); writeOwn(id, cwd, prompt, p.answer, p.model || model || r.label); }
  if (id && SAFE.test(id) && (p.answer || noted === id)) { early(id); note({ ...base, id, done: Date.now(), ok: !!p.answer, model: p.model || model || '', ...(r.name === 'llm' && (p.model || model) ? { label: prettyModel(p.model || model) } : {}) }); }   // through llm, the reviewer is the model it reached: the call names it so
  if (p.answer && id) { const state = readJson(file('state.json'), {}); state[skey] = { id: r.name === 'llm' && p.id ? p.id : id, at: Date.now() }; try { writeJson(file('state.json'), state); } catch {} }   // read again: another reviewer of the same ask may have written it meanwhile
  if (!p.answer) return { reviewer: name, label: r.label, ok: false, error: p.error || 'no answer', conversation: id || null };
  return { reviewer: name, label: r.label, ok: true, model: p.model || model || null, conversation: id || null, continueWith: id ? `agent-standup ask --with ${name} --continue "..."` : null, readOnly: r.readOnly, seconds: Math.round(res.ms / 1000), answer: p.answer };
}
const prettyModel = (m) => String(m).split('/').pop().replace(/[-_:]+/g, ' ').replace(/\b([a-z])/g, (c) => c.toUpperCase()).replace(/\bGpt\b/g, 'GPT').slice(0, 30);   // gemini-3-pro → Gemini 3 Pro, gpt-5 → GPT 5
const realCwd = (d) => { try { return fs.realpathSync(d); } catch { return d; } };

// The default reviewers (config.json "default": one name, or several separated by commas): written by --default and by the call's "Second opinion" card
// Several are kept in "defaults" ([names]), and "default" stays one name: an older ask (a Claude Code plugin pinned to 1.54) reads "default" as a single reviewer
function setDefault(names) {
  const f = file('config.json'); let c = {};
  if (fs.existsSync(f) && fs.readFileSync(f, 'utf8').trim()) { try { c = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { throw new Error(`${f} does not parse (${e.message}): fix it by hand first, so that your own reviewers and models in it are not lost`); } if (!c || typeof c !== 'object' || Array.isArray(c)) throw new Error(`${f} is not a JSON object: fix it by hand first`); }
  const v = { ...c }; delete v.defaults; delete v.default; if (names.length) v.default = names[0]; if (names.length > 1) v.defaults = names.slice();
  writeJson(f, v);
}
function defaultNames(c) { const d = Array.isArray(c.defaults) && c.defaults.length && c.defaults.every((x) => typeof x === 'string') && c.defaults[0] === c.default ? c.defaults : null; return splitNames(d ? d.join(',') : c.default); }   // "defaults" only while it agrees with "default": an older ask --default changes "default" alone, and then wins
// What the call's card shows: every reviewer known, whether it is installed, and the default ones (server.js, /api/reviewers)
function overview() { const c = config(), all = reviewers(c), def = defaultNames(c).filter((n) => all[n]).slice(0, MAX_AT_ONCE); return { default: def, max: MAX_AT_ONCE, reviewers: Object.values(all).map((r) => ({ name: r.name, label: r.label, installed: !!r.path, own: !!r.own, readOnly: !!r.readOnly })) }; }

module.exports = { main, links, setDefault, overview, MAX_AT_ONCE, isReviewer, ownFile, reviewers, brief, DIR, RECIPES, _parseArgs: parseArgs, _childEnv: childEnv };
