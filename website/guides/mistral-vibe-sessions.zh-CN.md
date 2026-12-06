# Mistral Vibe 会话查看器
description: 把你的 Mistral Vibe 会话和子代理变成实时通话来跟进和回放，Vibe 的两种日志格式都支持。免费、本地运行、零 token。

Mistral Vibe 是 Mistral 的编程智能体（`vibe` 命令），它会为每个会话保留完整的日志，但格式是给程序看的，不是给你看的。Agent Standup 读取这些日志，把每个 Vibe 会话展示成一场实时通话：你输入了什么、智能体说了什么、每次工具调用和它的真实输出、它的待办清单，还有它的子代理以主代理给它们起的名字加入通话。你的 Vibe 会话会和 Claude Code、Codex 的会话并排显示。

## 你能看到什么

- **每次工具调用和它的真实输出**，以及它有没有失败。
- **创建或修改的文件**和智能体的待办清单。
- **它的子代理**，每个加入通话时都带着收到的指令和交回的答复。
- **Vibe 什么时候需要你：** 一个在等你批准或回答的会话会显示为“需要你”，因为 Vibe 会把这一点记录下来。
- **它的推理过程**，作为智能体的内心独白显示，以及 token 总数。
- **一个包含所有会话的看板**，Vibe、Claude Code 和 Codex 都在一起。
- **回放**任意一个过去的 Vibe 会话。

## Vibe 的两种格式

Vibe 把会话保存在 `~/.vibe/logs/session`（或在 `$VIBE_HOME` 下），有两种格式，Agent Standup 都能读：

- **当前引擎**（Vibe 2.26 起的默认引擎）为每个会话写快照和一份事件记录，带有每个事件的时间，所以通话是精确的。子代理在这里不留下自己的历史：你能看到主代理问了它什么、它回答了什么。
- **早期引擎**（`vibe --legacy-harness` 以及更早的版本）每行写一条消息，不带时间，在每一步结束时保存。在这种格式下，你还能看到子代理自己执行的每条命令。

Agent Standup 从不往 Vibe 的文件夹里写东西，显示会话时也不调用任何模型：零 token，没有任何数据离开你的电脑。已在 Vibe 2.26.1 的真实会话上验证过。

## 试一试

- **在 VS Code、Cursor 或 Windsurf 里：** 在扩展视图里搜索“Agent Standup”。
- **在终端里，无需安装任何东西**（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://agent-standup.com

如果不想显示 Vibe，在 VS Code 里用设置项 `agentStandup.vibe`，或在命令行里用 `--vibe off`。如果 Vibe 把日志保存在别处（`session_logging.save_dir`），用 `--vibe /path/to/vibe-home` 让 Agent Standup 指向那个主文件夹。

## 常见问题

**它会占用我的 Mistral 额度吗？** 不会。它只读取已经在你磁盘上的文件。

**它开源吗？** 是的，采用 MIT 许可：https://github.com/Atoll92/agent-standup 。与 Mistral AI 无关联。
