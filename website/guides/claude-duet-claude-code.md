# Claude Duet and your Claude Code sessions

Claude Duet is Anthropic's proactive agent for work, out of research preview since December 10, 2026. It watches your email and calendar, sends you a brief every morning, keeps a to-do list it shares with you, and can start or message your Claude Code sessions and Cowork tasks. This page puts together what Anthropic's own pages say about Duet and Claude Code, and how to see, on your computer, what those sessions are doing.

## 1. What Claude Duet is

- **A standalone app,** on Mac, iOS, Android and the web (https://claude.ai/duet). Anthropic calls it "a proactive AI agent for work" (https://claude.com/product/claude-duet).
- **It runs in the cloud.** Duet has its own virtual machine with its own browser, so it keeps working when your laptop is closed. On a Mac, it can also use apps and read folders you allow (https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **One ongoing conversation and a Tasks tab:** you hand it objectives as you would a teammate, and the Tasks tab shows what it is working on (https://claude.com/resources/articles/claude-duet-waitlist-lifted).
- **It asks before risky actions** such as payments and deletions, with a card that shows its recommendation. You can set standing rules for the rest.
- **Who can use it:** Pro, Max, Ultra and Team plans, in 153 countries. It turns on for Team plans on December 17, 2026. It is not yet available in the EEA, the UK or Switzerland. Enterprise is in private beta.

## 2. What it does with Claude Code

- **It can start a Claude Code session or a project** from the app, and message your existing sessions, projects and Cowork tasks (it can't message classic projects).
- **It asks before it messages a session,** unless you choose to always allow it. Since the December update it can message your Claude Code sessions without a permission card each time, and Auto mode checks each message.
- **You choose what it sees:** Settings > General on the web, Settings on the phone, Settings > Connections > Other Claude apps on the Mac. You can pick which projects it sees. On a Team plan, the owners choose whether Duet can work with each person's chats, projects, Claude Code sessions and Cowork tasks.
- **For a session on your computer,** it may first ask you to limit the chat to your trusted devices.

Anthropic's pages don't say whether a session Duet starts runs on your computer or in the cloud, or how Duet finds your existing sessions. Check in the app which kind you get.

## 3. Watch your usage

Duet's work uses the same limits as Claude and Claude Code. Its background work (the morning brief and check-ins) counts toward your weekly limit but not your 5-hour limit, and it pauses when you reach that limit. Each Claude Code session it starts or keeps busy uses your plan like one you started yourself.

## 4. What Duet shows you, and what it doesn't

Duet tells you in its main thread when a task is done or needs a decision, and you can watch its browser and take over. It checks your accounts every few hours, so it may not see something urgent right away. What it doesn't show is what each Claude Code session is doing inside: which command runs, which sub-agent is stuck, which session has been waiting on a permission for twenty minutes.

## 5. See every Claude Code session on your computer, whoever started it

Agent Standup shows every Claude Code session on your computer as a live team call: the ones you started in a terminal, VS Code or the desktop app, and the ones Duet started or messaged, as long as they run on this computer. It reads the session files Claude Code already writes, so it doesn't matter who gave the instruction.

![Agent Standup: agents of a session working, waiting on each other, done](../media/hero.jpg)

- **A board of all sessions,** sorted by what needs you first: needs you, your turn, working, waiting on sub-agents, idle.
- **"Needs you", with the question.** A session waiting on a permission or a question is flagged, with what it asks and for how long.
- **Sub-agents** appear as their own characters beside their lead, and a shared screen shows the commands with their output and the files edited.
- **Your plan limits at the top:** how much of your 5-hour and weekly windows you have used, Duet's work included, read from files already on your computer.
- **Cowork tasks** on your Mac show on the same board, and so do Codex and Mistral Vibe sessions.
- **No setup, zero tokens.** Nothing leaves your computer.

Agent Standup can't see what runs in the cloud: Duet's own virtual machine, its email and browser work, or a Claude Code session on the web.

## Try it

- **In VS Code or Cursor:** search "Agent Standup" in the Extensions view, then open the call from the Activity Bar.
- **In a terminal, without installing anything** (Node 18 or later): `npx @double_geste/agent-standup@latest --open`.
- **As a desktop app** for macOS, Windows and Linux, from https://agent-standup.com

## Questions

**Is Claude Duet a pair-programming mode for Claude Code?** No. It is a separate app, an agent for work across your email, calendar and Claude apps. It can start and message Claude Code sessions, but it is not a new way of coding with two agents.

**Does Agent Standup need anything from Duet?** No. It doesn't connect to Duet or to your Claude account. It reads the Claude Code session files on your computer, whoever started the session.

**Will Duet's sessions be labelled as Duet's in the call?** Not yet: they show like any other session. We'll look at telling them apart once we can see one of them on a real computer.
