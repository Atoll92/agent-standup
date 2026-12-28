# Cursor Agent CLI 会话查看器
description: 把你的 Cursor Agent CLI 会话和子代理变成实时通话来跟进和回放：工具调用、等你回答的问题、每一轮的结束。免费、本地运行、零 token。

Cursor Agent CLI 是 Cursor 在终端里的编程智能体（`agent` 或 `cursor-agent` 命令），它会把每段对话的记录写到你的磁盘上。Agent Standup 读取这些记录，把每个 Cursor 会话展示成一场实时通话：你输入了什么、智能体说了什么、它的每次工具调用，还有它的子代理带着主代理交给它们的任务加入通话。你的 Cursor 会话会和 Claude Code、Codex、Mistral Vibe、Antigravity 的会话并排显示。

## 你能看到什么

- **每次工具调用：** 它运行的命令、读取和编辑的文件、它的搜索，以及它向你提的问题。
- **它的子代理：** 主代理启动的每个 Task 都会以自己的角色加入通话，带着收到的指令。子代理在前台工作时，主代理会显示为正在等它。
- **Cursor 什么时候需要你：** 一个停下来等你回答问题的会话会显示为“需要你”。一旦你回答或关闭这个问题，就不再这样显示。
- **每一轮的结束**，所以已经完成的会话会显示为已完成。
- **Cursor 给这段对话起的标题**，以及它运行所在的文件夹。
- **一个包含所有会话的看板**，Cursor、Claude Code、Codex、Mistral Vibe 和 Antigravity 都在一起。
- **回放**任意一个过去的 Cursor 会话。

不显示的：每次工具调用的输出（Cursor 不会把它写进记录）、图片，以及 token 总数。

## Cursor 把会话保存在哪里

全部都在 `~/.cursor`（或 `$CURSOR_DATA_DIR`）下：

- **对话记录**，每段对话一份，在 `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`，子代理自己的记录在旁边的 `subagents/` 文件夹里。
- **每段对话的标题和文件夹**，在 `chats/<hash>/<id>/meta.json`。

Agent Standup 只读取这些文件，长记录会一段一段地读，而不是每次刷新都从头全部重读。它从不往 Cursor 的文件夹里写东西，显示会话时也不调用任何模型：零 token，没有任何数据离开你的电脑。

这里指的是 Cursor Agent CLI，以及使用相同记录的 Agents Window 对话。Cursor 编辑器里的对话以另一种方式保存，不会被读取。

## 试一试

- **在 VS Code、Cursor 或 Windsurf 里：** 在扩展视图里搜索“Agent Standup”。
- **在终端里，无需安装任何东西**（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://agent-standup.com

如果不想显示 Cursor 会话，在 VS Code 里用设置项 `agentStandup.cursor`，或在命令行里用 `--cursor off`。如果 Cursor 把文件保存在别处，用 `--cursor /path/to/cursor-home` 让 Agent Standup 指向那个文件夹。

## 常见问题

**它会占用我的 Cursor 请求次数吗？** 不会。它只读取已经在你磁盘上的文件。

**它和 Cursor 里的 Agent Standup 扩展是同一个东西吗？** 不是，这是两回事。这个扩展可以像在 VS Code 里一样从 Open VSX 安装到 Cursor，会显示你电脑上的所有会话。读取 Cursor Agent CLI 会话是一项单独的功能，无论应用在哪里运行都默认开启。

**它开源吗？** 是的，采用 MIT 许可：https://github.com/Atoll92/agent-standup 。与 Anysphere 或 Cursor 无关联。
