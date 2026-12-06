# Codex 通知：知道 Codex 什么时候做完或需要你
description: Codex CLI 完成一轮或等你批准时收到通知：tui.notifications、notify 程序（附一个可以直接复制的脚本），以及一个能看到所有 Codex 会话的视图。

Codex 可能在一个任务上连续工作好几分钟。你切到另一个窗口，结果不是回来查看得太频繁，就是它早就停下来问你问题了，你很久之后才回来。Codex 有两个相关设置，分别覆盖不同的情况。本页介绍这两个设置，附一个可以直接复制的脚本，以及一种无需任何配置就能同时查看所有 Codex 会话的方法。

## 1. 内置的终端通知

Codex CLI 可以在它所运行的终端里自己通知你。在 `~/.codex/config.toml` 里：

```
[tui]
notifications = true
```

根据官方配置参考（https://developers.openai.com/codex/config-reference），由三个键控制：

- **`tui.notifications`**：设为 `true` 即开启，或者设为一个列表，只保留部分事件，例如 `["agent-turn-complete", "approval-requested"]`：一轮结束，以及一条命令在等你批准。
- **`tui.notification_method`**：`auto`（默认）、`osc9` 或 `bel`。在 `auto` 模式下，如果你的终端看起来支持 OSC 9 序列，Codex 就发送它，有些终端会把它显示成桌面通知；否则就响终端铃声。
- **`tui.notification_condition`**：`unfocused`（默认：只在终端不在前台时）或 `always`。

如果什么都没出现，可能是你的终端忽略了 OSC 9，或者铃声是静音的：试试 `notification_method = "bel"`，并打开终端的铃声或“visual bell”设置。

## 2. 用 `notify` 运行你自己的程序

如果想在任何终端里都收到真正的桌面通知、听到提示音，或者把消息发到手机或聊天工具，Codex 可以运行你自己的程序。在用户级的 `~/.codex/config.toml` 里（Codex 会忽略项目自己的 `.codex/config.toml` 里的 `notify`）：

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex 运行它时传入一个参数：一个包含 `type`、`thread-id`、`turn-id`、`cwd`、`input-messages` 和 `last-assistant-message` 的 JSON 对象（https://developers.openai.com/codex/config-advanced）。目前 `notify` 只在 `agent-turn-complete`（一轮结束）时触发，命令等你批准时不会触发：这种情况请用上面的 `tui.notifications`。

一个适用于 macOS 和 Linux 的小脚本，在 Mac 上无需安装任何东西（它用 `osascript`；在 Linux 上用 `notify-send`）：

```
#!/usr/bin/env python3
import json, platform, subprocess, sys

event = json.loads(sys.argv[1])
if event.get("type") != "agent-turn-complete":
    sys.exit(0)
title = "Codex is done"
text = (event.get("last-assistant-message") or "Turn complete")[:180]

if platform.system() == "Darwin":
    subprocess.run(["osascript", "-e", "on run argv",
                    "-e", "display notification (item 1 of argv) with title (item 2 of argv)",
                    "-e", "end run", text, title])
else:
    subprocess.run(["notify-send", title, text])
```

在 macOS 上，第一次通知来自“Script Editor”（脚本编辑器）：如果没有出现，到 System Settings → Notifications（系统设置 → 通知）里允许它。官方页面用 `terminal-notifier` 实现了同样的思路，有 Python、TypeScript、Go 等多个版本。

## 3. 同时查看所有 Codex 会话，无需配置

通知一次只告诉你一个会话的情况。如果你同时运行多个 Codex 会话，或者 Codex 和 Claude Code 一起用，Agent Standup 会把它们全部展示成一场实时团队通话：谁在工作（在跑哪条命令）、谁的这一轮已经结束，以及每个智能体执行的真实输出。

![Agent Standup 显示一个 Codex 会话：智能体共享屏幕，展示失败的测试和修复](../media/codex-poster.jpg)

- **无需任何配置。** 它读取 Codex 本来就会写在 `~/.codex/sessions` 里的文件（CLI 和桌面应用都包括，压缩过的会话也包括），从不往那里写东西。不需要 hook，不用改 `config.toml`，零 token。
- **一个包含所有会话的看板**，按等你的优先排序，Codex、Claude Code 和 Mistral Vibe 都在一起。
- **在 VS Code 里**，状态栏实时显示你打开的文件夹的计数；团队工作了一段时间后安静下来时，会响起柔和的提示音。
- **坦白说一个限制：** 一条在等你批准的 Codex 命令目前还不会显示为“需要你”（Claude Code 和 Mistral Vibe 的会话会）。批准请求还是要靠开着 `tui.notifications`。

## 试一试

- **在 VS Code 或 Cursor 里：** 在扩展视图里搜索“Agent Standup”，然后从活动栏打开通话。
- **在终端里，无需安装任何东西**（Node 18 或更高版本；读取 Codex 的压缩会话需要 Node 22.15+）：`npx @double_geste/agent-standup@latest --open`。
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://agent-standup.com

## 常见问题

**两个设置都需要吗？** 如果你用的终端能显示 OSC 9 通知，`tui.notifications` 就够了。其他需求再加上 `notify`：提示音、手机、聊天频道，或者不依赖终端的通知。

**为什么终端在前台时什么都不发生？** `tui.notification_condition` 默认是 `unfocused`。把它设为 `"always"`，这时也会通知你。

**Agent Standup 会把我的会话发到别处吗？** 不会。它在你的电脑上读取会话，也在你的电脑上显示。请看隐私页面：https://agent-standup.com/privacy/
