# Cursor Agent CLI session viewer

The Cursor Agent CLI, Cursor's coding agent in the terminal (the `agent` or `cursor-agent` command), writes a transcript of every chat on your disk. Agent Standup reads those transcripts and shows each Cursor session as a live call: what you typed, what the agent says, each tool call it makes, and its sub-agents joining the call under the task the lead gave them. Your Cursor sessions show up next to your Claude Code, Codex, Mistral Vibe and Antigravity ones.

## What you can see

- **Each tool call:** the commands it runs, the files it reads and edits, its searches and its questions to you.
- **Its sub-agents:** each Task the lead starts joins the call as a character of its own, with the order it was given. While a sub-agent works in the foreground, the lead shows as waiting on it.
- **When Cursor needs you:** a session that stops on a question for you shows as "needs you". Once you answer, or dismiss the question, it no longer does.
- **The end of each turn**, so a session that is done shows as done.
- **The title Cursor gave the chat** and the folder it runs in.
- **A board of every session**, Cursor, Claude Code, Codex, Mistral Vibe and Antigravity together.
- **Replay** of any past Cursor session.

Not shown: the output of each tool call, which Cursor does not write into the transcript, pictures, and token totals.

## Where Cursor keeps its sessions

Everything is under `~/.cursor` (or `$CURSOR_DATA_DIR`):

- **The transcripts**, one per chat, in `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`, with the sub-agents' own transcripts in a `subagents/` folder beside it.
- **Each chat's title and folder**, in `chats/<hash>/<id>/meta.json`.

Agent Standup only reads those files, and reads a long transcript bit by bit rather than all again on every refresh. It never writes in Cursor's folder and makes no model call to show the sessions: zero tokens, and nothing leaves your machine.

This is the Cursor Agent CLI, plus the Agents Window chats that use the same transcripts. The chats of Cursor's editor are kept another way and are not read.

## Try it

- **In VS Code, Cursor or Windsurf:** search "Agent Standup" in the Extensions view.
- **In a terminal, without installing anything** (Node 18 or later): `npx @double_geste/agent-standup@latest --open`
- **As a desktop app** for macOS, Windows and Linux, from https://agent-standup.com

To leave Cursor sessions out, use the setting `agentStandup.cursor` in VS Code, or `--cursor off` on the command line. If Cursor keeps its files elsewhere, point Agent Standup at that folder with `--cursor /path/to/cursor-home`.

## Questions

**Does it use my Cursor requests?** No. It only reads files already on your disk.

**Is it the same as the Agent Standup extension inside Cursor?** No, they are two different things. The extension installs in Cursor like in VS Code, from Open VSX, and shows every session on your computer. Reading Cursor Agent CLI sessions is a separate feature, on by default wherever the app runs.

**Is it open source?** Yes, MIT licensed: https://github.com/Atoll92/agent-standup . Not affiliated with Anysphere or Cursor.
