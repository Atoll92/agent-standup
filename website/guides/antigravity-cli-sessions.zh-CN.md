# Antigravity CLI 会话查看器
description: 把你的 Antigravity CLI（agy）会话和子代理变成实时通话来跟进和回放：命令和它们的输出、正在写出的回答、权限提示。免费、本地运行、零 token。

Antigravity CLI 是 Google 在终端里的编程智能体（`agy` 命令），它会在你的磁盘上为每段对话保留完整的记录，分散在对话记录文件和两个 SQLite 数据库里。Agent Standup 读取这些文件，把每个 Antigravity 会话展示成一场实时通话：你输入了什么、智能体说了什么、每条命令和它的真实输出、它修改的文件，还有它的子代理以 agy 给它们的角色加入通话。你的 Antigravity 会话会和 Claude Code、Codex、Mistral Vibe 的会话并排显示。

## 你能看到什么

- **每条命令和每次工具调用，以及它们的真实输出**和退出码，还有它有没有失败。
- **正在写出的回答：** agy 写一段长回答时，回答会像一页文档一样一行一行填满共享屏幕，语音也能从最先写完的几个段落开始朗读。在那之前，主代理的气泡会一句一句显示它的推理过程。
- **它读取、创建或修改的文件**，以及它的待办清单。
- **它的子代理**，每个加入通话时都带着收到的指令和交回的消息。
- **agy 什么时候需要你：** 权限提示还开着的会话会显示为“需要你”，因为 agy 会把提示记录下来。本轮已经结束、但还有命令在后台运行或子代理还在工作的会话，会显示为等待中。
- **它的模型和 token**，以及作为智能体内心独白显示的推理过程。
- **一个包含所有会话的看板**，Antigravity、Claude Code、Codex 和 Mistral Vibe 都在一起。
- **回放**任意一个过去的 Antigravity 会话。

## agy 把会话保存在哪里

全部都在 `~/.gemini/antigravity-cli`：

- **对话记录文件**，每段对话一份，在 `brain/<id>/.system_generated/logs/`。Agent Standup 读取 `transcript_full.jsonl`：旁边较短的 `transcript.jsonl` 会把每个长字段裁成只剩首尾两端，所以长回答或长的命令输出会丢掉中间部分。
- **子代理**，在 `brain/<id>/.system_generated/subagents/`，每个都是一段独立的对话。
- **两个 SQLite 数据库：** `conversation_summaries.db` 保存每段对话的标题、文件夹和运行状态，`conversations/<id>.db` 保存开着的权限提示和还在写的回答。

Agent Standup 只读取这些文件。数据库以只读方式打开，使用 Node 自带的 `node:sqlite`（Node 22.13 或更高版本，VS Code 和桌面应用都有），而且打开方式不会留下任何文件。在较旧的 Node 上，每个会话仍然会从对话记录文件显示出来，只是没有开着的提示和正在写出的回答。它从不往 agy 的文件夹里写东西，显示会话时也不调用任何模型：零 token，没有任何数据离开你的电脑。

目前还不支持：Antigravity IDE（它用另一种方式保存对话），以及留在后台运行的命令的实时输出。

## 试一试

- **在 VS Code、Cursor 或 Windsurf 里：** 在扩展视图里搜索“Agent Standup”。
- **在终端里，无需安装任何东西**（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://agent-standup.com

如果不想显示 Antigravity，在 VS Code 里用设置项 `agentStandup.antigravity`，或在命令行里用 `--antigravity off`。如果 agy 把文件保存在别处，用 `--antigravity /path/to/antigravity-cli` 让 Agent Standup 指向那个文件夹。

## 常见问题

**它会占用我的 Gemini 额度吗？** 不会。它只读取已经在你磁盘上的文件。

**我的 Claude Code 会话能请 Antigravity 给出第二意见吗？** 可以：`agent-standup ask "QUESTION" --with agy` 会以只读方式让 agy 回答你的问题，它的答复会作为提问会话的子代理加入通话。

**它开源吗？** 是的，采用 MIT 许可：https://github.com/Atoll92/agent-standup 。与 Google 无关联。
