// Antigravity CLI sessions (Google's coding agent, the `agy` command) shown as the same call as Claude Code sessions. Nothing is ever written in Antigravity's folder.
// Read from real sessions of agy 1.5.20 (2026-11-30). In its folder (~/.gemini/antigravity-cli):
// - brain/<id>/.system_generated/logs/transcript_full.jsonl: one line per step of a conversation, only ever added to (a step written RUNNING stays so). It is the one read:
//   transcript.jsonl has the same lines, but any field over about 4 KB keeps only its two ends around "<truncated N bytes>" (a long answer lost its middle). A step: { step_index, source (USER_EXPLICIT, MODEL, SYSTEM), type (USER_INPUT, PLANNER_RESPONSE, GENERIC, SYSTEM_MESSAGE,
//   ERROR_MESSAGE…), status (DONE, RUNNING, ERROR), created_at, content, thinking, tool_calls [{ name, args }], model, input_tokens, cache_read_tokens, output_tokens, error }.
//   The results of a response's tool calls are the MODEL steps after it, one per call, in the same order; each starts with "Created At:" and "Completed At:" lines.
// - brain/<id>/.system_generated/subagents/<child id>.json: a sub-agent the session started (invoke_subagent), with its role, its type and the step of the call's result.
//   A sub-agent is a conversation of its own (a brain folder of its own): its first step is the order it was given, and it reports with send_message.
// - conversation_summaries.db (SQLite): per conversation its title, folder (workspace_uris), run status (CASCADE_RUN_STATUS_RUNNING or _IDLE), not_fully_idle (a command
//   in the background or a sub-agent still at work) and parent_conversation_id. conversations/<id>.db: the steps again, each with a status number, 9 while a permission
//   prompt waits on the person (then 3, done; 2 is running). Both are read with Node's own node:sqlite (22.13 and later: VS Code, the desktop app), and never in a way that
//   writes: read-only while agy has the file open, as a file that does not change when it does not. While agy writes an answer, its step is in conversations/<id>.db only
//   (step_type 15, status 8), its step_payload (protobuf) growing every few hundred milliseconds: field 20 holds the answer so far (20.1) and the reasoning (20.3), field 5.1
//   the time it started. The transcript gets the step once it is done. draft() reads it, so the call shows the answer as it is written. Without node:sqlite every session is still shown, from its transcript,
//   with a guessed state, and the folder it was started in from cache/last_conversations.json (the last session of each folder only).
// All Antigravity sessions are listed under one made-up project, PROJ, like Codex and Vibe ones.
const fs = require('fs'), os = require('os'), path = require('path'), url = require('url');
const PROJ = '_antigravity', SOURCE = 'antigravity', SYS = '.system_generated';
// Where agy keeps its files: AGENT_STANDUP_ANTIGRAVITY (a folder; "0" or "off" turns Antigravity sessions off), else ~/.gemini/antigravity-cli.
// When AGENT_STANDUP_PROJECTS points the app at one folder of Claude Code sessions (--projects, the tests), Antigravity is only read if it is asked for too.
function home() {
  const v = process.env.AGENT_STANDUP_ANTIGRAVITY;
  if (v != null) return /^(0|off|no|false)?$/i.test(v.trim()) ? null : v;
  if (process.env.AGENT_STANDUP_PROJECTS) return null;
  return path.join(os.homedir(), '.gemini', 'antigravity-cli');
}
const dirKey = (cwd) => String(cwd || '').replace(/[^a-zA-Z0-9]/g, '-');   // the name Claude Code gives the same folder: how "this project" is asked for everywhere else
const SAFE = /^[\w][\w.\-]*$/;   // a conversation is known by the name of its folder; one that could not be an id elsewhere in the app is left out
const stat = (f) => { try { return fs.statSync(f); } catch { return null; } };
const str = (v) => (v == null ? '' : typeof v === 'string' ? v : JSON.stringify(v));
const fromUri = (u) => { try { return typeof u === 'string' && /^file:\/\//.test(u) ? url.fileURLToPath(u) : ''; } catch { return ''; } };
const logFile = (dir) => { const d = path.join(dir, SYS, 'logs'), full = path.join(d, 'transcript_full.jsonl'); return stat(full) ? full : path.join(d, 'transcript.jsonl'); };   // the whole lines when agy wrote them (always, in 1.5.20), else the cut ones
const lite = (r) => { const f = path.join(path.dirname(r.file), 'transcript.jsonl'); return f !== r.file && stat(f) ? f : r.file; };   // the cut transcript: enough for a title or the board's guess, and small (the board reads every session at each poll when agy's databases cannot be read)
const BIG = 256 * 1024, OUT = 8 * 1024, trim = (v, n = BIG) => (typeof v === 'string' && v.length > n ? v.slice(0, n * 3 / 4) + '\n…\n' + v.slice(-n / 4) : v);   // the whole file is kept in memory: an answer keeps up to 256 KB, a tool's output 8 KB (the call shows its first 1,900 characters; its exit code is at the start, a test summary at the end)

// ---- SQLite, read only
let Sqlite;   // undefined: not looked for yet; null: this Node has none
function sqlite() {
  if (Sqlite !== undefined) return Sqlite;
  Sqlite = null; const [maj, min] = process.versions.node.split('.').map(Number); if (!(maj > 22 || (maj === 22 && min >= 13))) return null;   // before 22.13 it is behind a flag
  const warn = process.emitWarning;   // Node 22 says once that SQLite is experimental: not something to print in the person's terminal
  try { process.emitWarning = function (w, ...a) { if (/SQLite/i.test(str(w && w.message ? w.message : w))) return; return warn.call(process, w, ...a); }; Sqlite = require('node:sqlite').DatabaseSync; } catch { Sqlite = null; } finally { process.emitWarning = warn; }
  return Sqlite;
}
// SQLite in WAL mode makes the -wal and -shm files beside a database even for a read-only reader, when they are not there. They are there while agy has the database open:
// it is read as it is, its last writes included. They are not when no agy has it open (agy folds them in when it closes it): nothing writes it then, and it is read as a file
// that does not change, which makes nothing.
function query(file, sql) {
  const D = sqlite(); if (!D || !stat(file)) return null;
  let db; try {
    const live = !!stat(file + '-wal') && !!stat(file + '-shm'), u = url.pathToFileURL(file); if (!live) u.search = 'immutable=1';
    db = new D(live ? file : u, { readOnly: true }); return db.prepare(sql).all();
  } catch { return null; } finally { try { if (db) db.close(); } catch {} }
}
const dbSig = (file) => { const a = stat(file), b = stat(file + '-wal'); return (a ? a.mtimeMs + ':' + a.size : '') + '|' + (b ? b.mtimeMs + ':' + b.size : ''); };

// ---- what agy says of each conversation (conversation_summaries.db): null when it cannot be read
let sums = { at: 0, h: undefined, sig: '', map: null };
const when = (t) => { const v = Date.parse(String(t || '').replace(' ', 'T')); return v > 0 ? v : 0; };   // '2026-11-30 14:27:42.178227+00:00'; agy writes the year 1 for "never"
function summaries() {
  const h = home(), now = Date.now(); if (sums.h === h && now - sums.at < 2000) return sums.map;
  const f = h ? path.join(h, 'conversation_summaries.db') : '', sig = f ? dbSig(f) : ''; if (sums.h === h && sig === sums.sig && sums.map) { sums.at = now; return sums.map; }
  let map = null; const rows = f ? query(f, 'select conversation_id, title, workspace_uris, status, not_fully_idle, killed, parent_conversation_id, last_user_input_time from conversation_summaries') : null;
  if (rows) {
    map = new Map();
    for (const r of rows) {
      const id = str(r.conversation_id); if (!SAFE.test(id)) continue; let ws = []; try { ws = JSON.parse(r.workspace_uris || '[]'); } catch {}
      map.set(id, { title: str(r.title).trim(), cwd: fromUri(Array.isArray(ws) ? ws[0] : ''), status: str(r.status).replace(/^CASCADE_RUN_STATUS_/, '').toLowerCase(), busy: !!Number(r.not_fully_idle), killed: !!Number(r.killed), parent: SAFE.test(str(r.parent_conversation_id)) ? str(r.parent_conversation_id) : '', asked: when(r.last_user_input_time) });
    }
  }
  sums = { at: now, h, sig, map }; return map;
}
// The folder each conversation was started in, when the summaries cannot be read: agy keeps the last conversation of each folder (cache/last_conversations.json)
let lastConv = { at: 0, h: undefined, map: new Map() };
function lastFolders() {
  const h = home(), now = Date.now(); if (lastConv.h === h && now - lastConv.at < 5000) return lastConv.map;
  const map = new Map(); try { const j = JSON.parse(fs.readFileSync(path.join(h, 'cache', 'last_conversations.json'), 'utf8')); for (const [dir, id] of Object.entries(j || {})) if (typeof id === 'string' && path.isAbsolute(dir)) map.set(id, dir); } catch {}
  lastConv = { at: now, h, map }; return map;
}
// Whether a conversation waits on the person (a permission prompt is open): true, false, or null when it cannot be told
const waitMemo = new Map();
function waitsOnYou(id) {
  const h = home(); if (!h || !SAFE.test(id)) return null; const f = path.join(h, 'conversations', id + '.db'), sig = dbSig(f), hit = waitMemo.get(id); if (hit && hit.sig === sig) return hit.v;
  const rows = query(f, 'select status from steps order by idx desc limit 12'), v = rows ? rows.some((r) => Number(r.status) === 9) : null;
  if (waitMemo.size > 300) waitMemo.delete(waitMemo.keys().next().value); waitMemo.set(id, { sig, v }); return v;
}

// ---- the answer agy is writing (see the top): read from its step in conversations/<id>.db, as protobuf. Numbers and length-delimited fields are kept (bytes as Buffers).
function fields(b) {   // field number → its values (numbers, Buffers); null when the bytes are not a message
  const out = new Map(); let i = 0; const vint = () => { let v = 0, m = 1; for (;;) { if (i >= b.length) throw 0; const x = b[i++]; v += (x & 0x7f) * m; if (!(x & 0x80)) return v; m *= 128; if (m > 2 ** 56) throw 0; } };
  try { while (i < b.length) { const k = vint(), f = Math.floor(k / 8), w = k % 8; if (!f) return null; const add = (v) => { if (!out.has(f)) out.set(f, []); out.get(f).push(v); }; if (w === 0) add(vint()); else if (w === 1) i += 8; else if (w === 5) i += 4; else if (w === 2) { const n = vint(); if (i + n > b.length) return null; add(b.subarray(i, i + n)); i += n; } else return null; } } catch { return null; }
  return i === b.length ? out : null;
}
const one = (m, f) => (m && m.get(f) ? m.get(f)[0] : null), buf = (m, f) => { const v = one(m, f); return Buffer.isBuffer(v) ? v : null; };
const draftMemo = new Map();   // id → { sig, v }
function draft(id) {   // { idx, ts, text, thinking } of the answer being written, or null
  const h = home(); if (!h || !SAFE.test(String(id))) return null; const f = path.join(h, 'conversations', id + '.db'); if (!stat(f + '-wal')) return null;   // no -wal: no agy has the conversation open, nothing is being written
  const sig = dbSig(f), hit = draftMemo.get(id); if (hit && hit.sig === sig) return hit.v;
  let v = null; const rows = query(f, 'select idx, step_payload p from steps where step_type = 15 and status = 8 order by idx desc limit 1');
  if (rows && rows[0] && rows[0].p) {
    const top = fields(Buffer.from(rows[0].p)), pr = buf(top, 20) && fields(buf(top, 20)), meta = buf(top, 5) && fields(buf(top, 5)), at = buf(meta, 1) && fields(buf(meta, 1)), t = (b) => (b ? b.toString('utf8') : '');
    if (pr) v = { idx: Number(rows[0].idx), ts: typeof one(at, 1) === 'number' ? one(at, 1) * 1000 : 0, text: t(buf(pr, 1)) || t(buf(pr, 8)), thinking: t(buf(pr, 3)) };
  }
  if (draftMemo.size > 300) draftMemo.delete(draftMemo.keys().next().value); draftMemo.set(id, { sig, v }); return v;
}
const upTo = (t) => { const k = t.lastIndexOf('\n\n'); return k > 0 ? t.slice(0, k).trimEnd() : ''; };   // what is written so far, to the end of its last whole paragraph: the voice never reads half a sentence

// ---- the sub-agents a conversation started (brain/<id>/.system_generated/subagents/*.json)
const kidMemo = new Map();   // folder → { sig, list }
function children(dir) {
  const sd = path.join(dir, SYS, 'subagents'), st = stat(sd); if (!st) return [];
  const sig = st.mtimeMs + ':' + st.size, hit = kidMemo.get(dir); if (hit && hit.sig === sig) return hit.list;
  const list = []; let names = []; try { names = fs.readdirSync(sd).filter((f) => f.endsWith('.json')).sort(); } catch {}
  for (const n of names) {
    let j; try { j = JSON.parse(fs.readFileSync(path.join(sd, n), 'utf8')); } catch { continue; }
    const id = str(j && j.conversationId); if (!SAFE.test(id)) continue; const d = (j.subagentDescriptor && typeof j.subagentDescriptor === 'object') ? j.subagentDescriptor : {};
    list.push({ id, role: str(d.role).trim(), type: str(d.typeName).trim(), spawn: Number.isInteger(j.spawnStepIndex) ? j.spawnStepIndex : -1, cwd: fromUri(Array.isArray(j.workspaceUris) ? j.workspaceUris[0] : '') });
  }
  if (kidMemo.size > 2000) kidMemo.clear(); kidMemo.set(dir, { sig, list }); return list;
}

// ---- finding the sessions
let memo = { at: 0, home: undefined, rows: [], byId: new Map() };
function scan() {   // every conversation with the date and size of its transcript, newest first; shared by all the polls of two seconds
  const h = home(), now = Date.now(); if (memo.home === h && now - memo.at < 2000) return memo;
  const all = [], byId = new Map(), root = h ? path.join(h, 'brain') : '';
  let names = []; if (root) { try { names = fs.readdirSync(root, { withFileTypes: true }); } catch {} }
  for (const e of names) {
    if (!e.isDirectory() || !SAFE.test(e.name)) continue;
    const dir = path.join(root, e.name), file = logFile(dir), st = stat(file); if (!st || !st.isFile()) continue;
    const row = { id: e.name, dir, file, mtime: st.mtimeMs, size: st.size }; all.push(row); byId.set(row.id, row);
  }
  all.sort((a, b) => b.mtime - a.mtime);
  const kids = new Set(), s = summaries(); if (s) for (const [id, v] of s) if (v.parent) kids.add(id);
  const kidCwd = new Map(); for (const r of all.slice(0, 200)) for (const k of children(r.dir)) { kids.add(k.id); if (k.cwd && !kidCwd.has(k.id)) kidCwd.set(k.id, k.cwd); }   // a sub-agent just started may not be in the summaries yet: its lead names it, and says where it works (cwd() reads it here, once per scan)
  for (const r of all) if (kids.has(r.id)) r.child = true;
  memo = { at: now, home: h, rows: all.filter((r) => !r.child), byId, kidCwd }; return memo;   // a sub-agent is read as part of its lead's call, not listed as a session of its own
}
const row = (id) => scan().byId.get(String(id)) || null;
const fileOf = (id) => { const r = row(id); return r ? r.file : null; };
function cwd(id) {   // the folder the conversation was started in: where a file it names by a relative path is
  const s = summaries(), v = s && s.get(String(id)); if (v && v.cwd) return v.cwd;
  const last = lastFolders().get(String(id)); if (last) return last;
  const kc = scan().kidCwd; return (kc && kc.get(String(id))) || '';   // a sub-agent: its lead wrote where it works (kept by scan(): walking the leads here cost thousands of stats per poll for every session whose folder is unknown)
}
function sessions(limit = 80) { return scan().rows.slice(0, limit).map((r) => { const c = cwd(r.id); return { ...r, cwd: c, key: dirKey(c) }; }); }
const under = (c, key) => { for (let d = String(c || ''); d;) { if (dirKey(d) === key) return true; const up = path.dirname(d); if (up === d) return false; d = up; } return false; };   // key is the folder itself or one above it: a dashed name alone cannot tell app/old (inside app) from app-old (beside it)
const inProject = (id, key) => { const r = row(id); if (!r || !key) return false; if (key === PROJ) return true; const c = cwd(id), d = dirKey(c); return d === key || (d.startsWith(key + '-') && under(c, key)); };
const projectLabel = (c) => { const h = os.homedir(), rel = c && c.startsWith(h + path.sep) ? c.slice(h.length + 1) : c; return 'Antigravity' + (rel ? ' · ' + rel.split(path.sep).join('/') : ''); };

// ---- reading a transcript: only what was added since the last look; read again whole when it got shorter (a new file in its place)
const logs = new Map();   // file → { ino, off, rest, steps }
function steps(file) {
  const st = stat(file); if (!st) return [];
  let c = logs.get(file); if (!c || c.ino !== st.ino || st.size < c.off) c = { ino: st.ino, off: 0, rest: '', steps: [] };
  if (st.size > c.off) {
    let fd; try { fd = fs.openSync(file, 'r'); const n = Math.min(st.size - c.off, 64 * 1024 * 1024), buf = Buffer.alloc(n), got = fs.readSync(fd, buf, 0, n, c.off); c.off += got; c.rest += buf.subarray(0, got).toString('utf8'); } catch { return c.steps; } finally { if (fd != null) fs.closeSync(fd); }
    const lines = c.rest.split('\n'); c.rest = lines.pop();   // a last line still being written is read next time
    for (const l of lines) { if (!l.trim()) continue; try { const j = JSON.parse(l); if (j && typeof j === 'object') { const n = j.type === 'PLANNER_RESPONSE' || j.type === 'USER_INPUT' ? BIG : OUT; for (const f of ['content', 'thinking', 'error']) if (typeof j[f] === 'string' && j[f].length > n) j[f] = trim(j[f], n); c.steps.push(j); } } catch {} }
  }
  logs.delete(file); if (logs.size >= 24) logs.delete(logs.keys().next().value); logs.set(file, c); return c.steps;   // the transcripts of the last few conversations looked at
}
const request = (t) => { const s = str(t), m = /<USER_REQUEST>\n?([\s\S]*?)\n?<\/USER_REQUEST>/.exec(s); return (m ? m[1] : s.replace(/<(ADDITIONAL_METADATA|USER_SETTINGS_CHANGE)>[\s\S]*?<\/\1>/g, '')).trim(); };   // what the person typed, without what agy adds to it
const sender = (t) => { const m = /\bsender=([\w.\-]+)/.exec(str(t)); return m ? m[1] : ''; };
const brief = (s) => { const m = /^(.{8,70}?)[.!?](\s|$)/.exec(s); if (m) return m[1]; if (s.length <= 56) return s; const cut = s.slice(0, 56), sp = cut.lastIndexOf(' '); return (sp > 30 ? cut.slice(0, sp) : cut) + '…'; };   // what a sub-agent was asked, in a few words
const promptMemo = new Map();
function firstPrompt(r) {
  const hit = promptMemo.get(r.file); if (hit != null) return hit;
  let out = ''; for (const s of steps(lite(r))) if (s.type === 'USER_INPUT') { out = request(s.content).replace(/\s+/g, ' ').slice(0, 90); if (out) break; }
  if (out) { if (promptMemo.size > 2000) promptMemo.clear(); promptMemo.set(r.file, out); }
  return out;
}
const title = (r) => { const s = summaries(), v = s && s.get(r.id); return (v && v.title) || firstPrompt(r) || r.id; };

// ---- the events of the call
let helpers = { toolLabel: (b, ts) => ({ id: b.id, ts, name: b.name, arg: '' }), clip: (t, n) => String(t).slice(0, n), resultMax: {} };   // set by parser(): the server's own way of describing a tool call
const pathOf = (a) => str(a.AbsolutePath || a.Path || a.TargetFile || a.File || a.FilePath || fromUri(a.Uri) || '');
function asTool(name, a) {   // an agy tool call as the Claude Code tool the call knows how to show
  switch (name) {
    case 'run_command': return { name: 'Bash', input: { command: str(a.CommandLine || a.Command || a.Cmd), description: str(a.toolSummary) } };
    case 'read_file': case 'view_file': case 'view_file_outline': case 'view_code_item': { const s = +a.StartLine > 0 ? +a.StartLine : undefined, e = +a.EndLine > 0 ? +a.EndLine : undefined; return { name: 'Read', input: { file_path: pathOf(a), offset: s, limit: s && e && e >= s ? e - s + 1 : undefined } }; }
    case 'write_file': case 'write_to_file': return { name: 'Write', input: { file_path: pathOf(a), content: str(a.Content != null ? a.Content : a.CodeContent) } };
    case 'edit_file': case 'replace_file_content': return { name: 'Edit', input: { file_path: pathOf(a), old_string: str(a.Target != null ? a.Target : a.TargetContent), new_string: str(a.Replacement != null ? a.Replacement : a.ReplacementContent) } };
    case 'multi_replace_file_content': { const ch = (Array.isArray(a.ReplacementChunks) ? a.ReplacementChunks : Array.isArray(a.Edits) ? a.Edits : []).filter((x) => x && typeof x === 'object'); return { name: 'Edit', input: { file_path: pathOf(a), old_string: ch.map((x) => str(x.TargetContent != null ? x.TargetContent : x.Target)).join('\n…\n'), new_string: ch.map((x) => str(x.ReplacementContent != null ? x.ReplacementContent : x.Replacement)).join('\n…\n') } }; }
    case 'grep_search': case 'search_in_file': case 'codebase_search': return { name: 'Grep', input: { pattern: str(a.Query || a.Pattern || a.SearchTerm), path: str(a.SearchPath || a.SearchDirectory || pathOf(a)) } };
    case 'find_by_name': return { name: 'Glob', input: { pattern: str(a.Pattern || a.Query), path: str(a.SearchDirectory || a.SearchPath) } };
    case 'list_dir': return { name: 'LS', input: { path: str(a.DirectoryPath || pathOf(a)) } };
    case 'search_web': return { name: 'WebSearch', input: { query: str(a.query || a.Query) } };
    case 'read_url_content': case 'open_browser_url': return { name: 'WebFetch', input: { url: str(a.Url || a.url) } };
    case 'update_steps': return { name: 'TodoWrite', input: { todos: (Array.isArray(a.steps) ? a.steps : []).filter((x) => x && typeof x === 'object').map((x) => ({ content: str(x.title || x.content), status: x.status === 'done' || x.status === 'completed' || x.status === 'cancelled' ? 'completed' : x.status === 'in_progress' ? 'in_progress' : 'pending' })) } };
    default: return { name: name || 'tool', input: a };
  }
}
// What a tool step gave back: its times, whether it failed, and its output as it would read on the agent's screen (a command's exit code first when it is not 0, as Claude Code's)
function outcome(s) {
  let text = str(s.content).replace(/\r\n/g, '\n'), start = 0, end = 0;
  const head = /^(?:(?:Created|Completed) At: [^\n]*\n)+/.exec(text); if (head) { for (const m of head[0].matchAll(/(Created|Completed) At: ([^\n]+)/g)) { const t = when(m[2]); if (!t) continue; if (m[1] === 'Created' && !start) start = t; if (m[1] === 'Completed') end = t; } text = text.slice(head[0].length); }
  let err = s.status === 'ERROR', code = null;
  const c = /^Command exited with code (-?\d+)\.[^\S\n]*\n*(?:Command output:\n)?/.exec(text); if (c) { code = +c[1]; text = text.slice(c[0].length); if (code !== 0) err = true; }
  if (s.status === 'ERROR') text = str(s.error || text.replace(/^Encountered error in step execution: /, ''));
  if (code != null && code !== 0) text = 'Exit code ' + code + '\n' + text;
  return { start, end, err, out: text.trimEnd(), bg: s.status === 'RUNNING' && /^Tool is running as a background task/.test(text) };
}
// One conversation's steps → the events of one agent of the call. me: this conversation's id; dr: the answer agy is writing in it (draft()), if any.
function build(stepsList, agent, me, dr) {
  const { toolLabel, clip, resultMax } = helpers, st = { agent, raw: [], toolName: {}, msgUsage: new Map(), lastTs: 0 }, pending = [], spawns = new Map(), orders = new Map();
  let th = '', n = 0, last = -1; const idxs = new Set(), push = (e, key) => { e.k = key || agent + ':' + n++; st.raw.push(e); if (e.ts > st.lastTs) st.lastTs = e.ts; return e; }, take = () => { const t = th; th = ''; return t ? { th: t } : {}; };
  for (const s of stepsList) {
    try {
      const ts = when(s.created_at), idx = Number.isInteger(s.step_index) ? s.step_index : -1; if (idx > last) last = idx; idxs.add(idx);
      if (s.type === 'USER_INPUT') { pending.length = 0; const t = request(s.content); if (t && agent === 'main') push({ ts, agent: 'user', kind: 'user', text: t }); continue; }
      if (s.type === 'PLANNER_RESPONSE') {
        pending.length = 0;
        if (+s.input_tokens > 0 || +s.output_tokens > 0) st.msgUsage.set('g' + idx, { ts, u: { i: +s.input_tokens || 0, o: +s.output_tokens || 0, r: +s.cache_read_tokens || 0, w: 0 }, model: str(s.model) || 'gemini', ...(/^gemini/i.test(str(s.model)) ? { cw: 1048576 } : {}) });   // agy counts the cached part apart, as Claude does; Gemini's window is a million tokens (the page knows Claude's)
        const think = str(s.thinking).trim(); if (think) th = clip(think.replace(/[^\S\n]+/g, ' ').replace(/ ?\n[\n ]*/g, '\n').trim(), 900);
        const calls = (Array.isArray(s.tool_calls) ? s.tool_calls : []).filter((c) => c && typeof c === 'object' && c.name), text = str(s.content).trim();
        if (text) { const e = push({ ts, agent, kind: 'say', text, ...take() }, agent + ':g' + idx); if (!calls.length && agent === 'main') e.end = 1; }   // a plain answer closes the lead's turn
        calls.forEach((c, i) => {
          const id = me.slice(0, 8) + '_' + idx + '_' + i, a = c.args && typeof c.args === 'object' ? c.args : {}, name = str(c.name);
          if (name === 'invoke_subagent') { st.toolName[id] = 'Task'; spawns.set(id, push({ ts, agent, kind: 'agentcall', toolId: id, bg: true, text: str(a.Prompt), title: str(a.Role) || str(a.TypeName) || 'agent', ...(str(a.Role) ? { nm: str(a.Role) } : {}), ...take() })); pending.push({ id, name: 'Task', spawn: true }); return; }
          if (name === 'send_message') { const to = str(a.Recipient), msg = str(a.Message).trim(); pending.push({ id, name: 'SendMessage', quiet: true }); if (!msg) return; if (agent === 'main') { if (SAFE.test(to)) orders.set(id, push({ ts, agent, to, kind: 'order', toolId: id, bg: true, text: msg })); } else push({ ts, agent, kind: 'say', text: msg, ...take() }); return; }   // the lead gives a sub-agent more work; a sub-agent reports
          const t = asTool(name, a); st.toolName[id] = t.name; const e = push({ ts, agent, kind: 'tool', tool: toolLabel({ id, name: t.name, input: t.input }, ts), ...take() }); pending.push({ id, name: t.name, e, quiet: t.name === 'TodoWrite' });
        });
        continue;
      }
      if (s.source === 'MODEL' && pending.length) {   // the result of the next call still waiting for one
        const p = pending.shift(), o = outcome(s);
        if (p.e && o.start && o.start < p.e.ts + 60000 && o.start > p.e.ts - 60000) { p.e.ts = Math.max(p.e.ts, o.start); if (p.e.tool) p.e.tool.ts = p.e.ts; }
        if (p.spawn) { const m = /"conversationId":\s*"([\w.\-]+)"/.exec(o.out), call = spawns.get(p.id); if (call) { call.step = idx; if (m) call.cid = m[1]; } continue; }   // which sub-agent the call started
        if (p.quiet) continue;
        push({ ts: Math.max(o.end || ts, ts), agent, kind: 'results', items: [{ id: p.id, err: o.err, out: clip(o.out, resultMax[p.name] || 600) }] });
        continue;
      }
      if (s.type === 'CHECKPOINT') push({ ts, agent, kind: 'compact' });   // agy folded the conversation into a summary
    } catch {}   // a step in a shape this reader does not expect is left out: it must never stop the rest, nor the sessions of the other tools
  }
  const so = !dr ? '' : dr.gone ? (idxs.has(dr.idx) ? '' : str(dr.said)) : dr.idx === last + 1 ? upTo(dr.text) : '';   // gone: said while it was written, then done or dropped by agy before its transcript has it: it stays said   // the answer being written, right after the last step written down (with a step missing in between, its place in the call would not be the one it gets once done)
  if (so.length >= 120) { const think = str(dr.thinking).trim(); if (think) th = clip(think.replace(/[^\S\n]+/g, ' ').replace(/ ?\n[\n ]*/g, '\n').trim(), 900); push({ ts: dr.ts || st.lastTs, agent, kind: 'say', text: so, ...(dr.gone ? {} : { part: 1 }), ...take() }, agent + ':g' + dr.idx); if (!dr.gone) { dr.said = so; st.until = (dr.walAt || Date.now()) + 91000; } }   // until: the server builds the call again then, even if nothing is written: a stopped agy's answer stops being "written"   // part: still being written. Its key (the step's number) is the one the answer gets once agy writes it down: the call updates the line instead of adding one
  else if (dr && !dr.gone && dr.idx === last + 1 && str(dr.thinking).trim()) { const t = str(dr.thinking).trim(), tail = t.length > 700 ? t.slice(t.indexOf('\n', t.length - 700) + 1 || t.length - 700) : t; st.musing = { text: tail, ts: dr.ts || st.lastTs }; st.until = (dr.walAt || Date.now()) + 91000; }   // still thinking, nothing written yet: its newest lines, which the page shows in the lead's bubble as they come (not an event: it is gone once the answer starts)
  return { st, spawns, orders, last, idxs };
}
// A conversation and its sub-agents, built again only when one of their transcripts or databases changed (an answer being written is only in its database)
const callMemo = new Map(), kept = new Map();   // lead id → { sig, v } · conversation id → the last answer seen being written
const convDb = (id) => path.join(home() || '', 'conversations', id + '.db');
function call(r) {
  const kids = children(r.dir), files = [r.file, ...kids.map((k) => { const kr = row(k.id); return kr ? kr.file : ''; })], sig = files.map((f) => { const s = f && stat(f); return s ? s.mtimeMs + ':' + s.size : ''; }).join('|') + '|' + [r.id, ...kids.map((k) => k.id)].map((id) => { const w = stat(convDb(id) + '-wal'); return dbSig(convDb(id)) + (w && Date.now() - w.mtimeMs > 90000 ? 'z' : ''); }).join('|');   // z: quiet for 90 s, an answer still at status 8 is no longer being written
  const hit = callMemo.get(r.id); if (hit && hit.sig === sig) return hit.v;
  const s = summaries(), writing = (id) => {
    const v = s && s.get(id), w = stat(convDb(id) + '-wal'), d = (v && (v.status !== 'running' || v.killed)) || !w || Date.now() - w.mtimeMs > 90000 ? null : draft(id);   // a step left at 8 by an agy that stopped (or was killed, or wrote nothing for 90 s) is not being written
    if (d && (d.text || d.thinking)) { d.walAt = w.mtimeMs; const was = kept.get(id); if (was && was.idx === d.idx) d.said = was.said; kept.delete(id); if (kept.size > 300) kept.delete(kept.keys().next().value); kept.set(id, d); return d; }
    const k = kept.get(id); return k && k.said ? Object.assign(k, { gone: true }) : null;   // done, or stopped, before the transcript has it: what was said stays said, under its key, until the step is written down (a line that vanished would make the call load again and read it twice)
  };
  const lead = build(steps(r.file), 'main', r.id, writing(r.id)), forget = (id, b) => { const k = kept.get(id); if (k && b.idxs.has(k.idx)) kept.delete(id); }; forget(r.id, lead); const sv = s && s.get(r.id), out = [];   // forget: a kept answer written down at last. One agy dropped stays said until the server restarts (a line that vanished would make an open call load again)
  const leadIdle = !!sv && sv.status === 'idle' && !sv.busy;
  for (const k of kids) {
    const kr = row(k.id); if (!kr) continue;
    const call0 = [...lead.spawns.values()].find((e) => e.cid === k.id) || [...lead.spawns.values()].find((e) => e.step === k.spawn) || null;
    const ks = steps(kr.file), b = build(ks, k.id, k.id, writing(k.id)); forget(k.id, b); const kv = s && s.get(k.id), last = ks[ks.length - 1];
    const turnOver = !!last && last.type === 'PLANNER_RESPONSE' && !(Array.isArray(last.tool_calls) && last.tool_calls.length) && (!kv || kv.status !== 'running');   // its own turn is over: it has handed back
    const done = turnOver || leadIdle;
    if (done && call0) lead.st.raw.push({ ts: Math.max(b.st.lastTs, call0.ts + 1), agent: 'main', kind: 'agentdone', toolId: call0.toolId, k: 'main:done:' + k.id });
    const prompt = call0 ? call0.text : '';
    out.push({ id: k.id, file: kr.file, st: b.st, mtime: kr.mtime, done, live: !done, meta: { agentType: k.type || 'agent', description: k.role || brief(prompt.replace(/\s+/g, ' ').trim()) || 'agent', ...(call0 ? { toolUseId: call0.toolId } : {}) } });
  }
  for (const e of lead.orders.values()) if (!out.some((k) => k.id === e.to)) delete e.to;   // an order to a sub-agent this reader does not know: said in the room
  lead.st.raw.sort((a, b) => a.ts - b.ts || (b.kind === 'agentdone') - (a.kind === 'agentdone'));   // times are to the second: a sub-agent that hands back does so before its lead speaks of it
  const v = { main: lead.st, kids: out };
  callMemo.delete(r.id); if (callMemo.size >= 8) callMemo.delete(callMemo.keys().next().value); callMemo.set(r.id, { sig, v }); return v;
}
const state = (id) => { const r = row(id); return r && !r.child ? call(r).main : null; };
function subFiles(id) {
  const out = []; out.dirs = []; out.journals = []; const r = row(id); if (!r) return out;
  out.dirs.push(path.join(r.dir, SYS, 'subagents'));   // a new sub-agent appears there
  for (const k of call(r).kids) out.push({ file: k.file, aid: k.id, id0: k.id, run: '', st: k.st, mtime: k.mtime, meta: k.meta });
  return out;
}
const subCount = (id) => { const r = row(id); return r ? children(r.dir).length : 0; };
const watch = (id) => { const h = home(), r = h && SAFE.test(String(id)) ? row(id) : null; return r ? [r.id, ...children(r.dir).map((k) => k.id)].map((x) => convDb(x) + '-wal') : []; };   // written when a step changes status (a permission prompt opens or is answered) and as an answer is written, the lead's and its sub-agents'

// ---- the board: is the agent in the middle of a turn, waiting on the person, or is it the person's turn?
function boardRow(r, now) {
  const s = summaries(), v = s && s.get(r.id), kids = children(r.dir), kidRows = kids.map((k) => row(k.id)).filter(Boolean), newest = Math.max(r.mtime, ...kidRows.map((k) => k.mtime)), age = now - newest;
  let state, sure = false;
  if (v) {   // agy says whether the conversation runs; its steps say whether one waits on a permission prompt
    const open = v.status === 'running' || v.busy, asks = open && !v.killed ? [r.id, ...kidRows.filter((k) => { const kv = s.get(k.id); return !kv || kv.status === 'running'; }).map((k) => k.id)].some((id) => waitsOnYou(id) === true) : false;
    if (v.killed) state = 'idle';
    else if (asks && age < 4 * 3600e3) { state = 'blocked'; sure = true; }   // a prompt left open over lunch still waits on you; one older than that belongs to an agy that is gone
    else if (age >= 30 * 60e3) state = 'idle';
    else if (v.status === 'running') state = 'working';
    else if (v.busy) state = 'waiting';   // its turn is over but a command in the background or a sub-agent still works: it will go on by itself
    else state = 'turn';
  } else {   // no summaries to read (an older Node): the last step says
    const st = steps(lite(r)), last = st[st.length - 1], closed = !!last && last.type === 'PLANNER_RESPONSE' && !(Array.isArray(last.tool_calls) && last.tool_calls.length);
    state = age >= 30 * 60e3 ? 'idle' : closed ? 'turn' : age < 10 * 60e3 ? 'working' : 'idle';
  }
  const quiet = state === 'idle' || state === 'turn', live = quiet ? 0 : kidRows.filter((k) => { const kv = s && s.get(k.id); return kv ? kv.status === 'running' : now - k.mtime < 240000; }).length;
  let asked = v && v.asked ? v.asked : 0; if (!asked) { const st = steps(lite(r)); for (let i = st.length - 1; i >= 0; i--) if (st[i].type === 'USER_INPUT') { asked = when(st[i].created_at); break; } }
  return { proj: PROJ, id: r.id, title: title(r), mtime: newest, state, tool: '', ageMs: age, subActive: live, subTotal: kids.length, asked, dir: dirKey(cwd(r.id)), source: SOURCE, ...(sure ? { sure: 1 } : {}) };   /* sure: agy wrote that a step waits on the person, not a guess */
}

// The server reads Codex and Vibe line by line with a parser of theirs; an Antigravity conversation is handed over whole by state(), so the parser only takes the server's helpers.
function parser(h) { helpers = { toolLabel: h.toolLabel, clip: h.clip, resultMax: h.resultMax || {} }; const record = function () {}; return record; }

module.exports = { PROJ, SOURCE, home, dirKey, sessions, row, fileOf, cwd, inProject, projectLabel, title, boardRow, subFiles, subCount, watch, state, parser, _query: query };
