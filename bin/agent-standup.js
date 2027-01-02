#!/usr/bin/env node
// Agent Standup from a terminal: the live call in your browser, and one-line status for status bars (Claude Code, tmux, Neovim…).
//   agent-standup [serve] [--port 4747] [--open]   start the local server and (optionally) open the page
//   agent-standup status [--here] [--json] [--titles]  counts of working / needs you / your turn
//   agent-standup statusline                        same, one short line; reads Claude Code's statusLine JSON on stdin
//   agent-standup report [--day D] [--here] [--json] [--titles]  what each session did that day: time worked, time it waited for you, calls (and their kinds: read, test, delete…), test runs, files (the plugin's whiteboard and timesheet skills read it)
//   agent-standup ask [QUESTION] [--with NAME]      a second opinion from another model, read-only (ask.js)
//   agent-standup credits [--session ID] [--here] [--json]  a line for a pull request: who was on the call (the lead and its sub-agents, named as the call names them) and what they did (the plugin's credits skill)
// Everything reads the local session files Claude Code already writes. Nothing is sent anywhere unless the call is in French, Spanish or Brazilian Portuguese (or German, Danish, Japanese, Korean, Vietnamese, Turkish or Chinese, once you say yes) or you turn on the jokes (they use your own Claude login or ANTHROPIC_API_KEY).
const path = require('path'), { spawn } = require('child_process');
const pkg = require('../package.json');
if (process.argv[2] === 'ask') { require('../ask.js').main(process.argv.slice(3)).then((code) => { process.exitCode = code; }, (e) => { console.error(e && e.message ? e.message : String(e)); process.exitCode = 1; }); return; }   // a second opinion from another model (ask.js): its own options, read before the others
const argv = process.argv.slice(2), flags = {}, rest = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i], val = () => { if (argv[i + 1] === undefined || argv[i + 1].startsWith('--') || argv[i + 1] === '-h' || argv[i + 1] === '-v') { console.error(`Missing value for ${a}.`); process.exit(2); } return argv[++i]; };
  if (a === '--port') flags.port = val(); else if (a === '--projects') flags.projects = val(); else if (a === '--codex') flags.codex = val(); else if (a === '--vibe') flags.vibe = val(); else if (a === '--antigravity') flags.antigravity = val(); else if (a === '--cursor') flags.cursor = val(); else if (a === '--cowork') flags.cowork = val(); else if (a === '--characters') flags.characters = val(); else if (a === '--config-dir') flags.config = val();
  else if (a === '--reply') flags.reply = /^(0|1|on|off|yes|no|true|false)$/i.test(argv[i + 1] || '') ? val() : 'on';   // alone or followed by on / off
  else if (a === '--from') flags.from = val(); else if (a === '--open') flags.open = true; else if (a === '--here') flags.here = true; else if (a === '--json') flags.json = true; else if (a === '--titles') flags.titles = true; else if (a === '--config') flags.config = val(); else if (a === '--day') flags.day = val(); else if (a === '--session') flags.session = val();
  else if (a === '-h' || a === '--help') flags.help = true; else if (a === '-v' || a === '--version') flags.version = true; else if (a.startsWith('-')) { console.error(`Unknown option "${a}".`); process.exit(2); } else rest.push(a);
}
const cmd = rest[0] || 'serve';
const HELP = `Agent Standup ${pkg.version} — your Claude Code, Codex and Mistral Vibe agents as a live video call

Usage
  agent-standup [serve] [--port 4747] [--open]   start the local server (http://localhost:4747)
  agent-standup status [--here] [--json]          what is going on right now (--here: this folder; inside Claude Code, also the folder it was launched in)
  agent-standup statusline                        one short line for a status bar (reads Claude Code's JSON on stdin)
  agent-standup report [--day D] [--json]         what each session did that day: time worked, waits for you, calls, test runs, files
  agent-standup credits [--session ID] [--here] [--json]   a credits line for a pull request: the lead and sub-agents of a session, its time and calls
  agent-standup ask [QUESTION] [--with NAME]     a second opinion from another model (Antigravity, Codex, Mistral Vibe, Claude, llm…), read-only (ask --help)

Options
  --port N          port of the local server (default 4747)
  --open            open the page in your browser
  --projects DIR    where the session files are (default ~/.claude/projects, or $CLAUDE_CONFIG_DIR/projects, and those of
                    each ~/.claude-<name> folder of another account); when it is named projects, the sessions folder
                    beside it is read too (what waits for you)
  --config DIR      Claude Code's config folder, as CLAUDE_CONFIG_DIR (its projects and sessions folders are read, and
                    no other account's)
  --codex DIR       where Codex keeps its files (default ~/.codex, or $CODEX_HOME); "off" to leave Codex sessions out
  --vibe DIR        where Mistral Vibe keeps its files (default ~/.vibe, or $VIBE_HOME); "off" to leave Vibe sessions out
  --antigravity DIR where the Antigravity CLI (agy) keeps its files (default ~/.gemini/antigravity-cli); "off" to leave its sessions out
  --cursor DIR      where the Cursor Agent CLI keeps its files (default ~/.cursor, or $CURSOR_DATA_DIR); "off" to leave its sessions out
  --cowork DIR      where the Claude desktop app keeps its Cowork sessions (default: its local-agent-mode-sessions folder); "off" to leave them out
  --reply           let the call type into the followed Claude Code session's tmux pane (Linux, off by default; anyone who can run commands as you can then type into your sessions)
  --characters DIR  folder with your own pixel-art characters (default ~/.agent-standup/characters)
  --from plugin     how the Claude Code plugin starts it (its usage, if you agree to share it, is counted apart); also AGENT_STANDUP_FROM=plugin,
                    which older versions ignore instead of refusing
  --here            status, report, credits: only sessions of the current folder (matched on its real path, as Claude Code names it);
                    inside Claude Code, the folder it was launched in counts too
  --json            status, report, credits: machine-readable output
  --day D           report: the day to tell, YYYY-MM-DD, today (the default) or yesterday, in local time
  --titles          include session titles, questions, commands and errors
  --session ID      credits: the session to credit (default: the Claude Code session it runs in, $CLAUDE_CODE_SESSION_ID;
                    with --here and no id, the latest session in the folders matched by --here)
`;
if (flags.help || cmd === 'help') { process.stdout.write(HELP); process.exit(0); }
if (flags.version || cmd === 'version') { console.log(pkg.version); process.exit(0); }
if (flags.projects) process.env.AGENT_STANDUP_PROJECTS = path.resolve(flags.projects);
if (flags.projects && path.basename(path.resolve(flags.projects)) === 'projects' && !process.env.AGENT_STANDUP_CC_SESSIONS) process.env.AGENT_STANDUP_CC_SESSIONS = path.join(path.dirname(path.resolve(flags.projects)), 'sessions');   // another Claude Code folder: its sessions' status (what needs you) is beside its projects
if (flags.codex !== undefined) process.env.AGENT_STANDUP_CODEX = /^(0|off|no|false)?$/i.test(String(flags.codex)) ? 'off' : path.resolve(String(flags.codex));
if (flags.vibe !== undefined) process.env.AGENT_STANDUP_VIBE = /^(0|off|no|false)?$/i.test(String(flags.vibe)) ? 'off' : path.resolve(String(flags.vibe)); if (flags.antigravity !== undefined) process.env.AGENT_STANDUP_ANTIGRAVITY = /^(0|off|no|false)?$/i.test(String(flags.antigravity)) ? 'off' : path.resolve(String(flags.antigravity)); if (flags.cursor !== undefined) process.env.AGENT_STANDUP_CURSOR = /^(0|off|no|false)?$/i.test(String(flags.cursor)) ? 'off' : path.resolve(String(flags.cursor));
if (flags.cowork !== undefined) process.env.AGENT_STANDUP_COWORK = /^(0|off|no|false)?$/i.test(String(flags.cowork)) ? 'off' : path.resolve(String(flags.cowork));
if (flags.reply !== undefined) { if (/^(1|on|yes|true)$/i.test(flags.reply)) process.env.AGENT_STANDUP_REPLY = 'on'; else delete process.env.AGENT_STANDUP_REPLY; }
if (flags.config) { process.env.CLAUDE_CONFIG_DIR = path.resolve(flags.config); process.env.AGENT_STANDUP_CLAUDE_DIRS = 'off'; }   // the one account asked for, not the other Claude Code folders
if (flags.characters) process.env.AGENT_STANDUP_CHARACTERS = path.resolve(flags.characters);
if (flags.port !== undefined) {   // a real port number or nothing: no silent fallback to another port
  if (!/^\d+$/.test(String(flags.port)) || +flags.port < 1 || +flags.port > 65535) { console.error(`Invalid --port "${flags.port}": use a number between 1 and 65535.`); process.exit(2); }
  process.env.PORT = String(+flags.port);
}
process.env.AGENT_STANDUP_HOST = (flags.from || process.env.AGENT_STANDUP_FROM) === 'plugin' ? 'claude code plugin' : 'command line';   // named in a problem report (⚙ › Report a problem), and what the usage count counts (--from plugin or AGENT_STANDUP_FROM=plugin: the Claude Code plugin's commands; the plugin uses the variable, since a version without --from refuses the flag)
const server = require('../server.js'), steps = require('../steps.js');
const projKey = (dir) => String(dir || '').replace(/[^a-zA-Z0-9]/g, '-'), fold = (k) => (process.platform === 'win32' ? String(k || '').toLowerCase() : k);   // Claude Code's project folder naming · fold: on Windows a folder is the same whatever its case (c: or C:)
const folderKeys = (dir) => [...new Set((Array.isArray(dir) ? dir : dir ? [dir] : []).filter(Boolean).map((d) => fold(projKey(d))))];
function hereDirs() {
  const id = process.env.CLAUDE_CODE_SESSION_ID, cwd = process.cwd(); if (!process.env.CLAUDECODE || !id || !/^[\w-]+$/.test(id)) return [cwd];
  try { const fs = require('fs'); let d = cwd, launch = ''; for (;;) { if (fs.existsSync(server.transcriptFile(projKey(d), id))) { launch = projKey(d); break; } const parent = path.dirname(d); if (parent === d) break; d = parent; } if (!launch) { const r = server.sessionRows().find((x) => x.id === id && !x.source && x.proj !== '_cowork'); launch = r && r.proj; } return launch ? [launch, cwd] : [cwd]; } catch { return [cwd]; }   // the transcript path avoids the capped, title-building session list
}

function snapshot(dir) {
  const keys = folderKeys(dir);
  const now = Date.now(), all = server.boardRows(), rows = keys.length ? all.filter((r) => keys.some((key) => fold(r.proj) === key || (!!r.dir && fold(r.dir) === key))) : all;   // dir: a folder or a list of folders whose sessions belong on this line ('' : every session); a Codex session's dir is the folder it was started in, named the same way
  const act = rows.filter((r) => r.state !== 'idle' || now - r.mtime < 15 * 60e3), n = (st) => act.filter((r) => r.state === st).length;
  const turn = act.filter((r) => r.state === 'turn'), free = turn.filter((r) => !r.limit && !r.auth), lim = turn.find((r) => r.limit);   // a session stopped on your usage limit, or on a login that is gone: not a turn you can take
  return { rows: act, needsYou: n('blocked'), working: n('working') + n('waiting'), yourTurn: free.length, idle: rows.length - act.length, limit: lim ? (turn.every((r) => !r.limit || r.limit.resets === lim.limit.resets) ? lim.limit.resets || '' : '') : null, auth: turn.some((r) => r.auth), free: !!free.length };
}
const line = (s, short) => {
  const p = []; if (s.needsYou) p.push(short ? `✋${s.needsYou}` : `✋ ${s.needsYou} needs you`); if (s.working) p.push(short ? `⚙${s.working}` : `⚙ ${s.working} working`);
  if (s.auth) p.push(short ? '⚠login' : '⚠ logged out: run /login'); if (s.limit != null) p.push(short ? '⏳' + s.limit.replace(/\s*\([^)]*\)\s*$/, '') : '⏳ usage limit' + (s.limit ? ' · resets ' + s.limit : ''));   // short: the time without its zone
  if (!s.needsYou && !s.working && s.free) p.push(short ? '✓' : '✓ your turn'); return p.join(short ? ' ' : ' · ') || (short ? '' : 'idle');
};

// What each session did in one day, from the timelines the call is drawn from: what the plugin's whiteboard (the standup, drawn) and timesheet (a row a session) skills fill their artifact with.
// Time is told from the gaps between a session's events, all its agents together (sub-agents working side by side are not counted twice): a gap of up to 10 minutes inside a turn is work; the gap
// before your next message, and a longer one inside a turn (most often a question or a permission menu, sometimes a long command), is time it waited for you, an hour at most each (a session left for the night did not wait all night).
const GAP_WORK = 10 * 60e3, GAP_WAIT = 60 * 60e3, pad = (n) => String(n).padStart(2, '0');
const ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }, hm = (t) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const dur = (min) => (min >= 60 ? `${Math.floor(min / 60)}h${pad(min % 60)}` : `${min}m`), clipT = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
function dayRange(d) {   // [start, end) of a local day
  const t = new Date(); t.setHours(0, 0, 0, 0);
  if (d === 'yesterday') t.setDate(t.getDate() - 1);
  else if (d && d !== 'today') { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d); if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) { console.error(`Invalid --day "${d}": use YYYY-MM-DD, today or yesterday.`); process.exit(2); } t.setFullYear(+m[1], +m[2] - 1, +m[3]); if (t.getMonth() !== +m[2] - 1) { console.error(`Invalid --day "${d}": there is no such day.`); process.exit(2); } }
  const end = new Date(t); end.setDate(end.getDate() + 1); return [+t, +end];
}
const TOOLS = { codex: 'Codex', vibe: 'Mistral Vibe', antigravity: 'Antigravity', cursor: 'Cursor', cowork: 'Cowork' }, projLabel = (p) => (path.isAbsolute(String(p)) ? String(p).split(/[\\/]+/).filter(Boolean).slice(-2).join('/') : p);   // a folder written whole (Codex, Vibe): its last two names, as Claude Code's projects read
const CALLS = { cmd: 'commands', edit: 'edits', write: 'edits', read: 'reads', web: 'web', browser: 'browser', artifact: 'artifacts' };
async function report(day, dir, titles) {
  const [from, to] = dayRange(day);
  const keys = folderKeys(dir);
  if (server.sessionsSince) { server.sessionsSince(from); for (let i = 0; i < 600 && server.codexPending && server.codexPending(); i++) await new Promise((r) => setTimeout(r, 100)); }   // Codex's compressed threads are read in the background: wait for them (a minute at most) before listing
  const live = new Map(server.boardRows().map((r) => [r.proj + '/' + r.id, r])), home = require('os').homedir(), short = (f) => (f.startsWith(home + path.sep) ? '~' + f.slice(home.length) : f), rows = [];
  for (const r of (server.sessionsSince ? server.sessionsSince(from) : server.sessionRows())) {   // every session written since that day began, not only the most recent ones
    if (r.mtime < from) continue;
    if (!r.source && r.proj !== '_demo') { try { const fs = require('fs'), fd = fs.openSync(server.transcriptFile(r.proj, r.id), 'r'), b = Buffer.alloc(32768), n = fs.readSync(fd, b, 0, b.length, 0); fs.closeSync(fd); const m = /"timestamp":"([^"]{10,40})"/.exec(b.toString('utf8', 0, n)), t0 = m ? Date.parse(m[1]) : NaN; if (t0 >= to) continue; } catch {} }   // a Claude Code session whose first record is after that day has nothing of it (its first record says when it began; a copied file's dates do not)
    const b = live.get(r.proj + '/' + r.id);
    if (keys.length && !keys.some((key) => fold(r.proj) === key || (r.dir && fold(r.dir) === key) || (b && b.dir && fold(b.dir) === key))) continue;
    let tl; try { tl = server.timeline(r.proj, r.id); } catch { continue; }   // a session that cannot be read costs that session only
    const ev = tl.events.filter((e) => e.ts >= from && e.ts < to).sort((x, y) => x.ts - y.ts); if (!ev.length) continue;
    let work = 0, wait = 0, turns = 0, asked = '', said = ''; const calls = {}, files = new Set(), subs = new Set(), arts = new Map(), kinds = {}, runs = [], answers = new Map();
    ev.forEach((e, i) => {
      if (e.kind === 'user') { turns++; if (!asked) asked = e.text; }
      if (e.kind === 'say' && e.agent === 'main') said = e.text;
      if (e.agent !== 'main' && e.agent !== 'user') subs.add(e.agent);
      if (e.kind === 'tools') for (const t of e.tools) { const k = CALLS[t.d && t.d.kind] || 'other'; calls[k] = (calls[k] || 0) + 1; if (t.step) kinds[t.step] = (kinds[t.step] || 0) + 1; if (t.tr != null) runs.push(t); if (t.d && (t.d.kind === 'edit' || t.d.kind === 'write') && typeof t.d.file === 'string' && t.d.file) files.add(short(t.d.file)); }
      if (e.kind === 'results') for (const it of e.items) { answers.set(it.id, it); if (it.art && it.art.url) arts.set(it.art.url, it.art.title || (arts.get(it.art.url) || '')); }
      if (i) { const gap = ev[i].ts - ev[i - 1].ts; if (e.kind === 'user' || gap > GAP_WORK) wait += Math.min(gap, GAP_WAIT); else work += gap; }
    });
    const tool = TOOLS[r.source] || r.source || (r.project === 'Cowork' ? 'Cowork' : 'Claude Code');
    const outs = runs.map((t) => steps.testOutcome(t, answers.get(t.id))), lt = outs[outs.length - 1], tests = runs.length ? { runs: runs.length, failed: outs.filter((o) => o.st === 'fail').length, last: lt.st, ...(lt.tests ? { pass: lt.tests.pass, fail: lt.tests.fail, total: lt.tests.total } : {}) } : null;   // the day's test runs: how many, how many failed, and the last one (ran: its outcome is not in the record)
    rows.push({ project: projLabel(String(r.project || r.proj).replace(/^(Codex|Mistral Vibe|Vibe|Antigravity|Cursor) · /, '')), tool, id: r.id, state: b ? b.state : 'idle', start: hm(ev[0].ts), end: hm(ev[ev.length - 1].ts), t0: ev[0].ts,
      workMin: Math.round(work / 60e3), waitMin: Math.round(wait / 60e3), turns, subAgents: subs.size, calls, steps: kinds, ...(tests ? { tests } : {}), filesChanged: files.size,
      ...(titles ? { title: clipT(r.title, 120), asked: clipT(asked, 240), said: clipT(said, 400), files: [...files].slice(0, 30), artifacts: [...arts].map(([url, title]) => ({ title: clipT(title, 120), url })) } : {}) });
  }
  rows.sort((a, b) => a.t0 - b.t0); rows.forEach((r) => delete r.t0);
  return { day: ymd(from), sessions: rows.length, workMin: rows.reduce((n, r) => n + r.workMin, 0), waitMin: rows.reduce((n, r) => n + r.waitMin, 0), rows };
}

// The cast of one session, named as the call names it: the lead (the editor's setting, this project's, the global one, or Margot), then each sub-agent in the order it was born, a fork after
// the lead (Margot 2), a name of its own when the person turned those on, a tool's own name (Codex's nicknames) unless they gave a list, otherwise a name drawn from its id.
// A copy of public/index.html (NAMES, hash, cleanLead, uniqueName, subName, twinOf): keep the two in step; test/cli-credits.test.js checks the list against the page's.
const NAMES = ['Ada','Linus','Grace','Alan','Margaret','Dennis','Barbara','Ken','Radia','Tim','Hedy','Guido','Frances','Bjarne','Katherine','Brian','Sophie','Niklaus','Annie','Donald','Joan','Edsger','Lynn','Vint','Mae','Rob','Zoe','Ivan','Nina','Otto','Lena','Hugo','Ines','Théo','Maya','Jules','Alma','Remy','Cleo','Noah','Iris','Leo','Mira','Axel','Nora','Eli','Lou','Gaby'];
const fnv = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const cleanName = (v) => Array.from(String(v == null ? '' : v).replace(/'/g, '’').replace(/[\u0000-\u001f\u007f-\u009f<>&"`\\]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 24).join('').trim();
function castOf(agents, prefs, key) {
  prefs = prefs && typeof prefs === 'object' ? prefs : {};
  const lead = cleanName(process.env.AGENT_STANDUP_LEAD_NAME) || (key && cleanName(prefs['leadName:' + key])) || cleanName(prefs.leadName) || 'Margot', low = (n) => String(n).toLocaleLowerCase();
  const isLead = (n) => { const l = low(lead), s = low(n || ''); return !!n && (s === l || (s.startsWith(l + ' ') && /^\d+$/.test(s.slice(l.length + 1)))); };
  const list = []; { const seen = new Set(); for (const v of (typeof prefs.subNames === 'string' ? prefs.subNames : '').split(/[,;\n]+/)) { const n = cleanName(v), k = low(n); if (n && !seen.has(k) && list.length < 200) { seen.add(k); list.push(n); } } }
  const book = {}, names = {};
  const unique = (id, h) => {
    const taken = new Set(Object.values(book).map(low)); taken.add(low(lead));
    const own = list.filter((n) => !isLead(n)), pool = own.length ? own : NAMES, at = own.length ? 0 : h;
    for (let k = 0; k < pool.length; k++) { const n = pool[(at + k) % pool.length]; if (!taken.has(low(n))) return (book[id] = n); }
    for (let r = 2; ; r++) for (let k = 0; k < pool.length; k++) { const b = pool[(at + k) % pool.length]; if (isLead(b)) continue; const n = b + ' ' + r; if (!taken.has(low(n))) return (book[id] = n); }
  };
  const ownFree = (a) => { const taken = new Set(Object.keys(book).filter((k) => k !== a.id).map((k) => low(book[k]))); let n = a.own; for (let r = 2; taken.has(low(n)); r++) n = a.own + ' ' + r; return n; };
  let twins = 0;
  const subs = (agents || []).filter((a) => a && a.id && a.id !== 'main' && a.id !== 'user').map((a, j) => ({ a, j })).sort((x, y) => (x.a.born || Infinity) - (y.a.born || Infinity) || x.j - y.j).map((x) => x.a);
  for (const a of subs) {
    const twinN = /^fork$/i.test(a.type || '') && !('given' in a) && !(a.own && prefs.ownNames) ? 2 + twins++ : 0, given = twinN ? lead + ' ' + twinN : 'given' in a ? a.given : a.name;
    names[a.id] = a.own && prefs.ownNames && !isLead(a.own) ? (book[a.id] = ownFree(a)) : ((twinN || (!isLead(given) && !list.length)) && given) || unique(a.id, fnv(a.id));
  }
  return { lead, names };
}
const SITE = 'https://agent-standup.com';
function credits(id, dir, ccOnly) {   // ccOnly: Claude Code sessions only (run inside Claude Code, see below)
  const keys = folderKeys(dir), want = (r) => (id ? r.id === id : (!ccOnly || !r.source) && (!keys.length || keys.some((key) => fold(r.proj) === key || (!ccOnly && r.dir && fold(r.dir) === key))));
  let r = server.sessionRows().filter(want).sort((a, b) => b.mtime - a.mtime)[0];
  if (!r && server.sessionsSince) r = server.sessionsSince(0).filter(want).sort((a, b) => b.mtime - a.mtime)[0];   // an older session than the recent list holds
  if (!r) return null;
  const tl = server.timeline(r.proj, r.id), ev = tl.events.slice().sort((x, y) => x.ts - y.ts), busy = new Set(), files = new Set(); let work = 0, commands = 0, edits = 0;
  ev.forEach((e, i) => {
    if (e.agent && e.agent !== 'main' && e.agent !== 'user') busy.add(e.agent);
    if (e.kind === 'tools') for (const t of e.tools) { const k = t.d && t.d.kind; if (k === 'cmd') commands++; if (k === 'edit' || k === 'write') { edits++; if (typeof t.d.file === 'string' && t.d.file) files.add(t.d.file); } }
    if (i && e.kind !== 'user') { const gap = e.ts - ev[i - 1].ts; if (gap <= GAP_WORK) work += gap; }   // as report counts it: the gaps within a turn, up to 10 minutes each
  });
  const cast = castOf(tl.agents, server.readPrefs ? server.readPrefs() : null, server.leadKey ? server.leadKey(r.proj, r.id) : ''), subs = (tl.agents || []).filter((a) => a && busy.has(a.id)).map((a) => cast.names[a.id]).filter(Boolean);
  const shown = subs.length > 5 ? [...subs.slice(0, 4), `${subs.length - 4} others`] : subs, who = [cast.lead, ...shown].reduce((s, n, i, all) => (i ? s + (i === all.length - 1 ? ' and ' : ', ') : '') + n, '');
  const workMin = Math.round(work / 60e3), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const facts = [workMin ? `${dur(workMin)} of work` : '', commands ? plural(commands, 'command') : '', edits ? plural(edits, 'edit') + (files.size ? ` in ${plural(files.size, 'file')}` : '') : ''].filter(Boolean);
  const md = (s) => s.replace(/[\\`*_[\]~|#<>]/g, '\\$&');   // names are the person's own words: plain text in the line
  return { session: r.id, project: projLabel(String(r.project || r.proj)), lead: cast.lead, subAgents: subs, workMin, commands, edits, filesChanged: files.size,
    markdown: `<sub><a href="${SITE}"><img src="${SITE}/brand/team-strip.svg" height="16" align="absmiddle" alt="The Agent Standup cast"></a>&nbsp; Built on an <a href="${SITE}">Agent Standup</a> call by ${md(who)}${facts.map((f) => ' · ' + f).join('')}</sub>`,
    text: `Built on an Agent Standup call by ${who}${facts.map((f) => ' · ' + f).join('')} · ${SITE}` };
}

if (cmd === 'credits') {
  const id = flags.session || (flags.here ? '' : process.env.CLAUDE_CODE_SESSION_ID || '');
  if (!id && !flags.here) { console.error('No session to credit: run it from inside a Claude Code session, or pass --session <id> or --here (the current folder\'s latest session).'); process.exit(2); }
  // Inside Claude Code (CLAUDECODE is set), --here credits that folder's latest Claude Code session: the plugin's credits skill falls back to it when an older Claude Code gives no session id, and a Codex or Vibe session of the same folder must not take the credit.
  // Codex's compressed threads are read in the background: credits waits for them only when the session may be one of them, i.e. a --session not found at once, or --here outside Claude Code (a newer Codex thread may be the latest).
  const ccOnly = !id && !!process.env.CLAUDECODE, pick = () => { try { return credits(id, flags.here ? hereDirs() : '', ccOnly); } catch (e) { console.error('Could not read that session: ' + (e && e.message)); process.exit(1); } };
  (async () => {
    let c = id || ccOnly ? pick() : null;
    if (!c && !ccOnly && server.sessionsSince) { server.sessionsSince(0); for (let i = 0; i < 600 && server.codexPending && server.codexPending(); i++) await new Promise((r) => setTimeout(r, 100)); c = pick(); }
    if (!c) { console.error(id ? `No session ${id} in the session files.` : 'No session in this folder.'); process.exit(1); }
    process.stdout.write((flags.json ? JSON.stringify(c, null, 2) : c.markdown) + '\n', () => process.exit(0));
  })();
} else if (cmd === 'status') {
  const s = snapshot(flags.here ? hereDirs() : '');
  if (flags.json) console.log(JSON.stringify({ needsYou: s.needsYou, working: s.working, yourTurn: s.yourTurn, idle: s.idle, sessions: s.rows.map((r) => ({ project: r.proj, id: r.id, state: r.state, tool: r.tool, ageMs: Math.round(r.ageMs), subAgentsActive: r.subActive, subAgents: r.subTotal, ...(r.since ? { since: r.since } : {}), ...(r.ran ? { ran: r.ran } : {}), ...(r.limit ? { limit: r.limit } : {}), ...(r.auth ? { auth: 1 } : {}), ...(flags.titles ? { title: r.title, ...(r.ask ? { ask: r.ask } : {}), ...(r.menu && r.menu.about ? { about: r.menu.about } : {}), ...(r.gave ? { gave: r.gave } : {}) } : {}) })) }, null, 2));   // since: when it started to wait, ran: how long it worked before · with --titles only, what the sessions say (it can hold a path, a command or a secret): ask, the question or command that waits for you, about, what that command is for, gave, the error it stopped on
  else console.log(line(s, false));
} else if (cmd === 'report') {
  report(flags.day, flags.here ? hereDirs() : '', flags.titles).then((rep) => {
  const callLine = (c) => Object.entries(c).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${n} ${n === 1 ? k.replace(/s$/, '') : k}`).join(' · ');
  const testLine = (t) => (!t ? '' : ` · ${t.runs} test run${t.runs === 1 ? '' : 's'}${t.failed ? ` (${t.failed} failed)` : ''}, last ${t.last === 'pass' ? 'passed' + (t.total ? ` ${t.pass}/${t.pass + t.fail}` : '') : t.last === 'fail' ? 'failed' + (t.fail ? ` (${t.fail})` : '') : t.last === 'running' ? 'still running' : 'outcome unknown'}`);
  const text = flags.json ? JSON.stringify(rep, null, 2) : [`${rep.day} · ${rep.sessions} session${rep.sessions === 1 ? '' : 's'} · ${dur(rep.workMin)} worked · ${dur(rep.waitMin)} waited for you`,
    ...rep.rows.map((r) => `  ${r.start}–${r.end}  ${(r.tool + ' · ' + r.project).padEnd(36).slice(0, 36)}  ${dur(r.workMin).padStart(5)} worked  ${dur(r.waitMin).padStart(5)} waited  ${callLine(r.calls)}${testLine(r.tests)}${r.title ? '\n      ' + r.title : ''}`)].join('\n');
  process.stdout.write(text + '\n', () => process.exit(0));   // the timelines leave timers behind: once written, it is done
  });
} else if (cmd === 'statusline') {
  const deadlineMs = 3000;   // last resort for incomplete stdin
  let raw = '', done = false; const go = (wait) => { if (done) return; let dir = '', j; try { j = JSON.parse(raw); } catch { if (wait && raw.trim()) return; } if (j && typeof j === 'object' && !Array.isArray(j)) { const dirs = [j.workspace && j.workspace.project_dir, (j.workspace && j.workspace.current_dir) || j.cwd].filter(Boolean); dir = dirs.length ? dirs : ''; server.saveLimits(j); } done = true; process.stdout.write(line(snapshot(dir), true) + '\n', () => process.exit(0)); };   // both folders: Claude Code keeps a session's file under the folder it was launched in (project_dir), and current_dir follows a cd into a subfolder, whose own sessions count too
  if (process.stdin.isTTY) go(); else { process.stdin.setEncoding('utf8'); process.stdin.on('data', (d) => { raw += d; go(true); }); process.stdin.on('end', go); setTimeout(() => go(true), 800); setTimeout(go, deadlineMs); }
} else if (cmd === 'serve') {
  const port = +process.env.PORT || 4747, srv = server.start(port);
  srv.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use (Agent Standup may already be running, e.g. inside your editor). Try: agent-standup --port ${port + 1}` : String(e)); process.exit(1); });
  srv.on('listening', () => { if (flags.open) { const url = `http://localhost:${port}/`, opener = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]]; try { spawn(opener[0], opener[1], { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch {} } });
  srv.on('listening', () => server.updateInfo().then((u) => { if (u.newer && u.cmd) console.log(`\nAgent Standup ${u.latest} is out (you have ${u.current}). ${u.how === 'plugin' ? 'Update the plugin, then restart Claude Code:' : u.how === 'npx' ? 'Next time, start it with:' : 'Update it with:'}\n  ${u.cmd}\n`); }, () => {}));   // a newer version (server.js, updateInfo: at most one request to npm a day, never with DO_NOT_TRACK or NO_UPDATE_NOTIFIER)
  process.on('SIGINT', () => { try { server.shutdown(); } catch {} process.exit(0); });
} else { console.error(`Unknown command "${cmd}".\n\n${HELP}`); process.exit(2); }
