# Antigravity CLI session viewer

The Antigravity CLI, Google's coding agent in the terminal (the `agy` command), keeps a full record of every conversation on your disk, spread over transcripts and two SQLite databases. Agent Standup reads them and shows each Antigravity session as a live call: what you typed, what the agent says, every command with its real output, the files it changes, and its sub-agents joining the call under the role agy gave them. Your Antigravity sessions show up next to your Claude Code, Codex and Mistral Vibe ones.

## What you can see

- **Every command and tool call with its real output** and exit code, and whether it failed.
- **The answer as it is written:** while agy writes a long answer, it fills the shared screen as a page, line by line, and the voice can read it from its first whole paragraphs. Before that, the lead's bubble shows its reasoning, one sentence at a time.
- **Files it read, created or changed**, and its task list.
- **Its sub-agents**, each joining the call with the order it was given and the message it sent back.
- **When agy needs you:** a session whose permission prompt is open shows as "needs you", because agy writes the prompt down. A session whose turn is over while a command still runs in the background, or a sub-agent still works, shows as waiting.
- **Its model and tokens**, and its reasoning as the agent's inner thoughts.
- **A board of every session**, Antigravity, Claude Code, Codex and Mistral Vibe together.
- **Replay** of any past Antigravity session.

## Where agy keeps its sessions

Everything is in `~/.gemini/antigravity-cli`:

- **The transcripts**, one per conversation, in `brain/<id>/.system_generated/logs/`. Agent Standup reads `transcript_full.jsonl`: the shorter `transcript.jsonl` beside it cuts every long field down to its two ends, so a long answer or command output loses its middle.
- **The sub-agents**, in `brain/<id>/.system_generated/subagents/`, each a conversation of its own.
- **Two SQLite databases:** `conversation_summaries.db` for each conversation's title, folder and run status, and `conversations/<id>.db` for an open permission prompt and an answer still being written.

Agent Standup only reads those files. The databases are opened read-only, with Node's own `node:sqlite` (Node 22.13 or later, which VS Code and the desktop app have), in a way that leaves no file behind. On an older Node, every session is still shown from its transcript, without the open prompt or the answer being written. It never writes in agy's folder and makes no model call to show the sessions: zero tokens, and nothing leaves your machine.

Not shown yet: the Antigravity IDE, which keeps its conversations another way, and the live output of a command left running in the background.

## Try it

- **In VS Code, Cursor or Windsurf:** search "Agent Standup" in the Extensions view.
- **In a terminal, without installing anything** (Node 18 or later): `npx @double_geste/agent-standup@latest --open`
- **As a desktop app** for macOS, Windows and Linux, from https://agent-standup.com

To leave Antigravity out, use the setting `agentStandup.antigravity` in VS Code, or `--antigravity off` on the command line. If agy keeps its files elsewhere, point Agent Standup at that folder with `--antigravity /path/to/antigravity-cli`.

## Questions

**Does it use my Gemini quota?** No. It only reads files already on your disk.

**Can my Claude Code session ask Antigravity for a second opinion?** Yes: `agent-standup ask "QUESTION" --with agy` runs agy read-only on your question, and its answer joins the call as a sub-agent of the session that asked.

**Is it open source?** Yes, MIT licensed: https://github.com/Atoll92/agent-standup . Not affiliated with Google.
