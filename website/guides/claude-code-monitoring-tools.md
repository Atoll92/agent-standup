# Tools to monitor Claude Code agents, compared

Once you run more than one Claude Code session, the hard part is knowing which one is working, which one is stuck, and which one has been waiting for your answer for twenty minutes. Plenty of tools now help, but they do very different things. Most of them **start and drive** your agents (in tmux, git worktrees or containers). A few only **watch** sessions you started yourself. Others track **usage and cost**, not status. This page sorts them by what they actually do, as of December 2026, from each project's own documentation.

Disclosure: this page is written by the makers of Agent Standup, which is one of the tools below. We have tried to describe every tool, ours included, as its own documentation does.

## At a glance

| Tool | What it does | Starts agents? | Agents | Form | Price |
|---|---|---|---|---|---|
| Claude Code agent view | Built-in list of background sessions: needs input, working, completed, failed | Yes | Claude Code | Terminal | Included |
| Agent Standup | Every session as a live video call: who works, who waits on whom, who needs you | No, watches only | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, terminal, desktop app | Free, MIT |
| Claude Squad | Runs several agents, each in tmux and its own worktree | Yes | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | Terminal (tmux) | Free, AGPL-3.0 |
| CCManager | Session manager across worktrees, with busy / waiting / idle states | Yes | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor, more | Terminal | Free, MIT |
| Agent Deck | tmux-based sessions with working / waiting / done states and a cost view | Yes | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | Terminal and web | Free, MIT |
| Conductor | Mac app for parallel agents in isolated workspaces, with diff review | Yes | Claude Code, Codex, Cursor, OpenCode, more | macOS app | Free tier and paid plans |
| Nimbalyst (formerly Crystal) | Workspace with a kanban of sessions: active, waiting, completed | Yes | Claude Code, Codex | Desktop and iOS | Free for individuals |
| Vibe Kanban | Kanban of tasks that agents run, with diffs and previews | Yes | Claude Code, Codex, Gemini, Copilot, Amp, more | Local web app | Free, Apache-2.0 |
| opcode (formerly Claudia) | Desktop GUI for Claude Code: projects, sessions, usage | Yes | Claude Code | Desktop app | Free, AGPL-3.0 |
| CloudCLI (Claude Code UI) | Web UI that finds your sessions and lets you chat with them | Yes | Claude Code, Codex, Cursor CLI, OpenCode | Web, phone-friendly | Free self-hosted, paid cloud |
| Happy | Mobile client wrapping the CLIs, with push notifications | Yes | Claude Code, Codex, more | iOS, Android, web | Free, MIT |
| ccusage | Usage and cost reports from local files, live 5-hour blocks | No, watches only | Claude Code, Codex, many more | Terminal | Free, MIT |
| Claude Code Usage Monitor | Live tokens, cost and burn rate against your plan limit | No, watches only | Claude Code | Terminal | Free, MIT |

## Built into Claude Code

**Agent view** (`claude agents`, a research preview: https://code.claude.com/docs/en/agent-view) lists the background sessions you dispatch with `claude --bg` or `/bg`, grouped as needs input, working, completed and failed. You can peek at a session's output, it puts a count of sessions awaiting input in the terminal tab, and it has `--json` for status bars. It covers Claude Code sessions started through it.

**Remote Control** (https://code.claude.com/docs/en/remote-control) lets you continue a local session from claude.ai or the Claude mobile app, on paid plans.

**Hooks** can send you a desktop notification or a sound when a session finishes or asks for a permission: see our guide to [Claude Code notifications](https://agent-standup.com/claude-code-notifications/).

## Tools that only watch

These read the files your agents already write and never start, stop or prompt an agent. They work with sessions started anywhere: a terminal, VS Code, the desktop app.

- **Agent Standup** (https://agent-standup.com) shows every session on the computer as a live team call with drawn characters: the lead and each sub-agent, who is working, who waits on another agent, and who needs you. A shared screen shows the real commands, output and file edits; in VS Code, counts in the status bar turn red when a session waits for your answer. It covers Claude Code, Codex, Mistral Vibe, the Antigravity CLI and Cowork side by side, sends nothing by default and costs no tokens. It does not run or steer agents, and it is not a cost tracker.
- **ccusage** (https://github.com/ccusage/ccusage) reports token use and cost per day, week, month and session from local files, with a live view of the current 5-hour block and a status line. It sends one anonymous ping a day, which you can turn off.
- **Claude Code Usage Monitor** (https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) shows tokens, cost and burn rate live in the terminal, and predicts when you will hit the 5-hour limit.
- **CCSeva** (https://github.com/Iamshankhadeep/ccseva) puts Claude Code token usage in the macOS menu bar.

## Tools that run your agents for you

These start each agent themselves, usually in its own git worktree so parallel sessions do not edit the same files, and show their state because they own them. A session you start outside them does not appear, or appears only partly.

- **Claude Squad** (https://github.com/smtg-ai/claude-squad): a terminal UI over tmux, one worktree per agent, with a preview and diff of each.
- **CCManager** (https://github.com/kbwo/ccmanager): a terminal session manager that marks each session busy, waiting or idle, and can run a command (a desktop alert, for instance) when a state changes.
- **Agent Deck** (https://github.com/asheshgoplani/agent-deck): tmux-based, with working, waiting and done states, a cost dashboard and a web view.
- **Conductor** (https://conductor.build): a closed-source Mac app that runs agents in isolated workspaces and lets you review and merge their diffs.
- **Nimbalyst** (https://nimbalyst.com), the successor of Crystal: a desktop workspace with a kanban of sessions and an iOS app.
- **Vibe Kanban** (https://github.com/BloopAI/vibe-kanban): tasks on a board, each run by an agent in its own workspace. The company behind it closed in April 2026; the project continues as community-maintained open source.
- **opcode** (https://github.com/winfunc/opcode), formerly Claudia: a desktop app to browse Claude Code projects and sessions, run custom agents and see usage.
- **CloudCLI** (https://github.com/siteboon/claudecodeui): a web UI, usable from a phone, that discovers your sessions and lets you chat with them, browse files and open a shell.
- **Happy** (https://github.com/slopus/happy): start sessions with `happy claude` and follow them from your phone, end-to-end encrypted, with push notifications.

## Which one fits

- **You want Claude Code to manage background work for you:** start with the built-in agent view.
- **You want parallel agents in separate worktrees, set up for you:** Claude Squad or CCManager in the terminal, Conductor or Nimbalyst as an app.
- **You already run sessions your own way and want to see them all, live, across tools:** Agent Standup.
- **You want to know what it costs and when you hit your limit:** ccusage or Claude Code Usage Monitor.
- **You are away from your desk:** Remote Control or Happy.

Watchers and managers combine well: Agent Standup reads the sessions a manager starts like any other, since they are ordinary Claude Code or Codex sessions on the same computer.

## Try Agent Standup

- **In VS Code or Cursor:** search "Agent Standup" in the Extensions view, then open the call from the Activity Bar.
- **In a terminal, without installing anything** (Node 18 or later): `npx @double_geste/agent-standup@latest --open`. It opens in your browser, with a demo if you have no session yet.
- **As a desktop app** for macOS, Windows and Linux, from https://github.com/Atoll92/agent-standup/releases/latest

## Questions

**Is there a dashboard for all my Claude Code sessions?** Claude Code's agent view lists the background sessions it started. To see every session on the computer, including ones started in a terminal or VS Code, and Codex or Mistral Vibe sessions beside them, use a watcher such as Agent Standup.

**How do I know when a Claude Code session is waiting for me?** A Notification hook gives you a desktop alert, agent view groups sessions that need input, and Agent Standup calls you in, with a count in the VS Code status bar that turns red. Our [notifications guide](https://agent-standup.com/claude-code-notifications/) has the hook to copy.

**Do these tools cost tokens?** The watchers above read local files and use none. Managers run the agents themselves, so the agents' own usage counts as usual.
