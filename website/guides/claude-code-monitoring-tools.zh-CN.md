# 监控 Claude Code 智能体的工具对比
description: Claude Code 的 agent view、Agent Standup、Claude Squad、CCManager、Conductor、Nimbalyst、Vibe Kanban、opcode、ccusage 等：哪些负责查看你的会话，哪些负责运行会话，哪些追踪费用，又该选哪个。

一旦同时跑起不止一个 Claude Code 会话，难点就在于弄清楚哪个在工作、哪个卡住了、哪个已经等你回复二十分钟了。现在能帮忙的工具很多，但它们做的事情差别很大。大多数工具负责**启动并驱动**你的智能体（在 tmux、git worktree 或容器里）。只有少数几个**只查看**你自己启动的会话。还有一些追踪的是**用量和费用**，而不是状态。本页按它们实际做的事情分类，信息截至 2026 年 12 月，均来自各项目自己的文档。

声明：本页由 Agent Standup 的开发者撰写，它也是下面列出的工具之一。我们尽量按照每个工具自己文档的说法来介绍它们，包括我们自己的。

## 一览

| 工具 | 做什么 | 会启动智能体吗？ | 支持的智能体 | 形式 | 价格 |
|---|---|---|---|---|---|
| Claude Code agent view | 内置的后台会话列表：需要输入、工作中、已完成、失败 | 是 | Claude Code | 终端 | 已包含 |
| Agent Standup | 把每个会话变成实时视频通话：谁在工作、谁在等谁、谁需要你 | 否，只查看 | Claude Code、Codex、Mistral Vibe、Antigravity CLI、Cowork | VS Code、终端、桌面应用 | 免费，MIT |
| Claude Squad | 运行多个智能体，每个都在 tmux 和自己的 worktree 里 | 是 | Claude Code、Codex、Gemini、Aider、OpenCode、Amp | 终端（tmux） | 免费，AGPL-3.0 |
| CCManager | 跨 worktree 的会话管理器，带 busy / waiting / idle 状态 | 是 | Claude Code、Codex、Gemini CLI、Copilot CLI、Cursor 等 | 终端 | 免费，MIT |
| Agent Deck | 基于 tmux 的会话，带 working / waiting / done 状态和费用视图 | 是 | Claude Code、Codex、Gemini、Antigravity CLI、OpenCode | 终端和网页 | 免费，MIT |
| Conductor | 在隔离工作区里并行运行智能体的 Mac 应用，支持审查 diff | 是 | Claude Code、Codex、Cursor、OpenCode 等 | macOS 应用 | 免费版和付费方案 |
| Nimbalyst（原 Crystal） | 带会话看板的工作区：活跃、等待中、已完成 | 是 | Claude Code、Codex | 桌面和 iOS | 个人免费 |
| Vibe Kanban | 由智能体执行的任务看板，带 diff 和预览 | 是 | Claude Code、Codex、Gemini、Copilot、Amp 等 | 本地网页应用 | 免费，Apache-2.0 |
| opcode（原 Claudia） | Claude Code 的桌面图形界面：项目、会话、用量 | 是 | Claude Code | 桌面应用 | 免费，AGPL-3.0 |
| CloudCLI（Claude Code UI） | 能找到你的会话并和它们对话的网页界面 | 是 | Claude Code、Codex、Cursor CLI、OpenCode | 网页，适配手机 | 自托管免费，云端付费 |
| Happy | 封装各个 CLI 的移动客户端，带推送通知 | 是 | Claude Code、Codex 等 | iOS、Android、网页 | 免费，MIT |
| ccusage | 根据本地文件生成用量和费用报告，实时显示 5 小时额度窗口 | 否，只查看 | Claude Code、Codex 等众多工具 | 终端 | 免费，MIT |
| Claude Code Usage Monitor | 对照套餐上限，实时显示 token、费用和消耗速度 | 否，只查看 | Claude Code | 终端 | 免费，MIT |

## Claude Code 内置功能

**Agent view**（`claude agents`，研究预览版：https://code.claude.com/docs/en/agent-view）列出你用 `claude --bg` 或 `/bg` 派出去的后台会话，分为需要输入、工作中、已完成和失败四组。你可以瞄一眼某个会话的输出；它会在终端标签页上显示等待输入的会话数；还提供 `--json` 供状态栏使用。它覆盖的是通过它启动的 Claude Code 会话。

**Remote Control**（https://code.claude.com/docs/en/remote-control）让你在付费方案下，从 claude.ai 或 Claude 移动应用继续一个本地会话。

**Hooks** 可以在会话结束或请求权限时，给你发桌面通知或播放提示音：参见我们的 [Claude Code 通知](https://agent-standup.com/claude-code-notifications/)指南。

## 只查看的工具

这些工具读取智能体本来就会写下的文件，从不启动、停止或向智能体发指令。无论会话是在哪里启动的都能用：终端、VS Code、桌面应用。

- **Agent Standup**（https://agent-standup.com）把电脑上的每个会话展示成一场由手绘角色组成的实时团队通话：主代理和每个子代理，谁在工作，谁在等另一个智能体，谁需要你。共享屏幕上显示真实的命令、输出和文件修改；在 VS Code 里，当某个会话在等你回复时，状态栏里的计数会变红。它同时支持 Claude Code、Codex、Mistral Vibe、Antigravity CLI 和 Cowork，默认不发送任何数据，也不消耗 token。它不运行也不操控智能体，也不是费用追踪工具。
- **ccusage**（https://github.com/ccusage/ccusage）根据本地文件，按天、周、月和会话报告 token 用量和费用，还能实时查看当前的 5 小时窗口，并提供状态栏。它每天发送一次匿名 ping，可以关闭。
- **Claude Code Usage Monitor**（https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor）在终端里实时显示 token、费用和消耗速度，并预测你何时会碰到 5 小时上限。
- **CCSeva**（https://github.com/Iamshankhadeep/ccseva）把 Claude Code 的 token 用量放到 macOS 菜单栏里。

## 替你运行智能体的工具

这些工具自己启动每个智能体，通常放在各自的 git worktree 里，这样并行的会话不会改到同一批文件；因为会话归它们管，所以能显示状态。在它们之外启动的会话不会出现，或者只显示一部分。

- **Claude Squad**（https://github.com/smtg-ai/claude-squad）：基于 tmux 的终端界面，每个智能体一个 worktree，可以预览每个智能体并查看 diff。
- **CCManager**（https://github.com/kbwo/ccmanager）：终端里的会话管理器，把每个会话标记为 busy、waiting 或 idle，状态变化时可以运行一条命令（比如弹出桌面提醒）。
- **Agent Deck**（https://github.com/asheshgoplani/agent-deck）：基于 tmux，有 working、waiting 和 done 状态、费用仪表盘和网页视图。
- **Conductor**（https://conductor.build）：闭源的 Mac 应用，在隔离的工作区里运行智能体，让你审查并合并它们的 diff。
- **Nimbalyst**（https://nimbalyst.com），Crystal 的后继者：带会话看板的桌面工作区，外加一个 iOS 应用。
- **Vibe Kanban**（https://github.com/BloopAI/vibe-kanban）：看板上的任务，每个都由一个智能体在自己的工作区里执行。背后的公司已于 2026 年 4 月关闭；项目作为社区维护的开源项目继续存在。
- **opcode**（https://github.com/winfunc/opcode），原名 Claudia：一个桌面应用，用来浏览 Claude Code 的项目和会话、运行自定义智能体、查看用量。
- **CloudCLI**（https://github.com/siteboon/claudecodeui）：可以在手机上用的网页界面，能发现你的会话，让你和它们对话、浏览文件、打开 shell。
- **Happy**（https://github.com/slopus/happy）：用 `happy claude` 启动会话，然后在手机上跟进，端到端加密，带推送通知。

## 该选哪个

- **你想让 Claude Code 替你管理后台工作：** 先从内置的 agent view 开始。
- **你想要在不同 worktree 里并行运行智能体，并且帮你配置好：** 终端里用 Claude Squad 或 CCManager，应用的话选 Conductor 或 Nimbalyst。
- **你已经按自己的方式运行会话，想跨工具实时看到所有会话：** Agent Standup。
- **你想知道花了多少钱、什么时候会碰到上限：** ccusage 或 Claude Code Usage Monitor。
- **你不在电脑前：** Remote Control 或 Happy。

查看类和管理类工具可以搭配使用：管理器启动的会话就是同一台电脑上普通的 Claude Code 或 Codex 会话，Agent Standup 会像读取其他会话一样读取它们。

## 试试 Agent Standup

- **在 VS Code 或 Cursor 里：** 在扩展视图里搜索“Agent Standup”，然后从活动栏打开通话。
- **在终端里，无需安装任何东西**（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`。它会在浏览器里打开；如果你还没有会话，会先播放演示。
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://github.com/Atoll92/agent-standup/releases/latest

## 常见问题

**有没有能看到我所有 Claude Code 会话的仪表盘？** Claude Code 的 agent view 会列出它自己启动的后台会话。如果想看到电脑上的每个会话，包括在终端或 VS Code 里启动的会话，以及并排显示的 Codex 或 Mistral Vibe 会话，可以用 Agent Standup 这样的查看工具。

**怎么知道某个 Claude Code 会话在等我？** Notification hook 会给你发桌面提醒，agent view 会把需要输入的会话归到一组，Agent Standup 会把你叫进通话，VS Code 状态栏里的计数也会变红。我们的[通知指南](https://agent-standup.com/claude-code-notifications/)里有可以直接复制的 hook。

**这些工具会消耗 token 吗？** 上面的查看工具只读取本地文件，完全不消耗。管理器自己运行智能体，所以智能体本身的用量照常计算。
