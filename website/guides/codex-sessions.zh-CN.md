# Codex 会话查看器
description: 把你的 OpenAI Codex 会话（桌面应用和 CLI）变成实时通话来跟进和回放：提示词、命令及其输出、文件改动。免费、本地运行、零 token。

Codex 的桌面应用和 `codex` 命令行都会把每个线程记录在你的电脑上，但这些记录是很长的 JSON 文件，很难读。Agent Standup 读取它们，把每个 Codex 会话播放成一场实时通话：你输入了什么、智能体说了什么、每条命令和它的真实输出，以及它改动的文件。你的 Codex 会话会和 Claude Code、Mistral Vibe 的会话并排显示。

## 你能看到什么

- **你输入了什么、智能体说了什么**，随会话进行实时显示。
- **每条命令和它的真实输出**，以及它有没有失败。
- **创建或修改的文件**、网页搜索、MCP 调用，以及 Codex 问你的问题。
- **它的推理摘要**，作为智能体的内心独白显示。
- **token 数**和每一轮的结束。
- **Codex 子代理**出现在它们主代理的通话里，每个都有自己的名字、命令、结果、token 数和最终报告。子代理自己的子代理也会加入。
- **一个包含所有会话的看板**，Codex、Claude Code 和 Mistral Vibe 都在一起，需要你的排在最前面。
- **回放**任意一个过去的 Codex 会话，并附带回顾。

## 工作原理

Codex 为每个线程写一个“rollout”文件，位置是 `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`（或在 `$CODEX_HOME` 下），线程的名字则写在 `session_index.jsonl` 里。Agent Standup 读取这些文件，不读 Codex 文件夹里的其他任何东西。它从不往那里写东西，显示会话时也不调用任何模型：零 token，没有任何数据离开你的电脑。

一条命令要等执行完才会出现在通话里，因为 Codex 是在那时才把它写下来的。Codex 在某些命令之前自动运行的简短审查不会显示为会话。子代理的线程不算一个独立的会话：它会加入启动它的那个线程的通话，并在工作期间让那个会话保持在列表顶部。

## 试一试

- **在 VS Code、Cursor 或 Windsurf 里：** 在扩展视图里搜索“Agent Standup”。
- **在终端里，无需安装任何东西**（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://agent-standup.com

如果不想显示 Codex，在 VS Code 里用设置项 `agentStandup.codex`，或在命令行里用 `--codex off`。要从其他文件夹读取 Codex 会话：`--codex /path/to/codex-home`。

## 常见问题

**Codex 桌面应用也能用吗？** 能。桌面应用和命令行写的是同样的文件。

**它会占用我的 OpenAI 额度吗？** 不会。它只读取已经在你磁盘上的文件。

**它开源吗？** 是的，采用 MIT 许可：https://github.com/Atoll92/agent-standup 。与 OpenAI 无关联。
