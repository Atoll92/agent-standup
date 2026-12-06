# Claude Code 通知：它做完了或在等你时提醒你
description: Claude Code 完成任务或需要你授权时，收到桌面通知或提示音：内置设置、适用于 macOS、Linux 和 Windows 的 hook、通知不出现时的排查方法，以及一个能看到所有会话的视图。

你在另一个窗口里时，Claude Code 停下来请求权限，或者做完了一个耗时的任务。如果没有任何提醒，它就一直停在那里。Claude Code 有两种方式通知你：一个内置设置，在部分终端里无需配置就能用；以及在任何地方都能用的 hook。本页介绍这两种方式、通知不出现时该检查什么，以及如何同时盯住多个会话。

## 1. 内置设置

当 Claude Code 需要你、而你似乎不在终端前时，它可以自己发桌面通知。对应的是 `/config` 里的 **Local notifications** 选项，或者设置文件（比如 `~/.claude/settings.json`）里的 `preferredNotifChannel` 键（https://code.claude.com/docs/en/settings-reference）：

| 值 | 作用 |
|---|---|
| `auto`（默认） | 在 iTerm2、Ghostty 和 Kitty 里发桌面通知；在其他终端里几乎没有或完全没有效果 |
| `terminal_bell` | 在任何终端里响终端铃声 |
| `iterm2` / `iterm2_with_bell` | iTerm2 通知，带或不带铃声 |
| `kitty` / `ghostty` | Kitty 或 Ghostty 通知 |
| `notifications_disabled` | 什么都不做 |

例如：

```
{ "preferredNotifChannel": "terminal_bell" }
```

需要知道的几点（https://code.claude.com/docs/en/terminal-config）：

- **iTerm2** 要在它的设置里打开“Notification Center Alerts”和“Send escape sequence-generated alerts”之后才会显示通知。
- **Apple 的“终端”、VS Code 集成终端、Warp 以及大多数其他终端**不会因为这个设置收到桌面通知。请用 hook（下一节）或 `terminal_bell`。
- **通过 SSH 使用时**，在运行 Claude Code 的那台机器上明确设置通道（`iterm2`、`kitty` 或 `ghostty`）。

## 2. Hook：任何终端、任何系统都能收到通知

Hook 会在 Claude Code 的事件发生时运行你自己的命令（https://code.claude.com/docs/en/hooks）。这里有两个比较重要：

- **`Notification`** 在 Claude Code 需要你注意时触发。它的 `permission_prompt` 类型在一个权限请求等了大约六秒后触发；`idle_prompt` 在 Claude 大约一分钟前已经完成、而你之后一直没有输入时触发。
- **`Stop`** 在主智能体每次回答完毕时触发（你中断它时不触发）。

在 macOS 上，写在 `~/.claude/settings.json` 里，需要你时发一条通知，完成时再发一条：

```
{
  "hooks": {
    "Notification": [
      { "matcher": "", "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs you\" with title \"Claude Code\"'" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code is done\" with title \"Claude Code\"'" } ] }
    ]
  }
}
```

- **Linux：** 把命令换成 `notify-send 'Claude Code' 'Claude Code needs you'`（需要一个通知守护进程；在 Debian 或 Ubuntu 上，安装 `libnotify-bin`）。
- **在 macOS 上改用声音：** `afplay /System/Library/Sounds/Glass.aiff`。
- **Windows：** 官方文档给出了一条会弹出消息框的 PowerShell 命令：https://code.claude.com/docs/en/hooks-guide
- **“完成”通知太多？** `Stop` 在每次回答后都会触发，即使你正看着。把它去掉，只保留 `Notification`：它的 `idle_prompt` 类型会在 Claude 已经完成一分钟、而你还没回来时提醒你。
- **只要权限请求的通知：** 把 `""` 换成 `"matcher": "permission_prompt"`。

## 通知不起作用？

- **macOS 上用 `osascript` 时：** 通知来自 Script Editor（脚本编辑器）。如果它没有权限，命令会静默失败。到 System Settings → Notifications → Script Editor（系统设置 → 通知 → 脚本编辑器）里允许它。
- **内置设置什么都不显示：** 检查系统设置里是否允许你的终端应用本身发送通知。
- **在 tmux 里：** 默认情况下通知到不了外层终端。在 `~/.tmux.conf` 里加上 `set -g allow-passthrough on`，运行 `tmux source-file ~/.tmux.conf`，然后重启 Claude Code。
- **通过 SSH 使用 Linux、在容器里或在服务器上：** `notify-send` 没有桌面可以显示。改为在 hook 里把消息发到别处（聊天 webhook、手机推送服务）。
- **在 VS Code 扩展里：** 会话标签页上的蓝点表示有权限请求待处理，橙点表示 Claude 在标签页隐藏时已经完成；会话列表可以按 Needs input 筛选（https://code.claude.com/docs/en/vs-code）。

## 3. 多个会话：一眼看出哪个需要你

Hook 对一个会话来说很完美。可当三四个会话在不同文件夹里同时运行时，一堆一模一样的通知并不能告诉你是哪个会话在问什么。Agent Standup 把你电脑上的每个 Claude Code 会话展示成一场实时团队通话，需要你的排在最前面。

![Agent Standup：主代理在等一个子代理，另一个在工作，两个已完成](../media/hero.jpg)

- **“需要你”，并附上问题。** 一个在等权限或问题回答的会话会被标红，显示它在问什么、等了多久，在通话里、在所有会话的看板上、在 VS Code 状态栏里都能看到。
- **在 VS Code 里**，当你工作区里的某个会话开始等你时，会弹出一条带 **前往会话** 按钮的通知，每次等待只弹一次。
- **用耳朵听：** 智能体问你问题时，会响起清脆的两声叮；整个团队完成时，会响起柔和的提示音。
- **在终端里：** 免费的 `agent-standup-band` 插件会在你的 Claude Code 提示符上方加一行，指出正在等你的另一个会话。
- **不需要 hook，不需要配置，零 token。** 它只读取 Claude Code 本来就会写在 `~/.claude` 里的文件，没有任何数据离开你的电脑。它也能显示 Codex 和 Mistral Vibe 的会话。

## 试一试

- **在 VS Code 或 Cursor 里：** 在扩展视图里搜索“Agent Standup”，然后从活动栏打开通话。
- **在终端里，无需安装任何东西**（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`。
- **在 Claude Code 里：** 用 `/plugin install agent-standup-band --marketplace Atoll92/agent-standup` 安装提示符上方的那一行。
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://agent-standup.com

## 常见问题

**为什么通知会晚几秒才来？** 这是故意的：Claude Code 在权限请求上会等大约六秒，在完成后会等大约一分钟，这样你就不会为一件你正看着的事收到通知。

**能在手机上收到吗？** Hook 能把消息发到任何命令能发到的地方：聊天 webhook 或推送通知服务。Claude Code 的 Remote Control 也有手机推送通知：https://code.claude.com/docs/en/remote-control

**Agent Standup 能取代 hook 吗？** 不能，两者是配合使用的。Hook 告诉你某一个事件；Agent Standup 在一个地方显示你所有会话在做什么、每个会话在问什么。
