# 并行运行多个 Claude Code 会话
description: 怎样同时运行多个 Claude Code 会话又不让它们互相干扰（worktree、后台会话、agent teams），以及怎样看出哪个会话需要你。

一个 Claude Code 会话已经很快了。同时开三四个会更快，直到其中两个改了同一个文件，一个在权限请求上等了二十分钟你都没发现，而你的用量额度到午饭时就用完了。本页根据官方文档，汇总了 Claude Code 为并行运行会话提供的功能，以及怎样同时掌握所有会话的情况。

## 1. 让每个会话有一份自己的代码：worktree

同一个文件夹里的两个会话会改同一批文件，而 Claude Code 没有锁来阻止这种情况。官方文档给出的办法是每个会话一个 git worktree：同一个仓库的一份独立检出，在自己的分支上（https://code.claude.com/docs/en/worktrees）。

```
claude --worktree feature-auth
```

- **`--worktree <name>`**（或 `-w`）会在仓库根目录创建 `.claude/worktrees/<name>/`，放在新分支 `worktree-<name>` 上，并在那里启动会话。不给名字的话，Claude Code 会自己起一个。仓库里至少要有一次提交。
- **要审查一个拉取请求：** `claude --worktree "#1234"`（保留引号）。
- **你的 `.env` 和其他未跟踪的文件**不在新的 worktree 里。把它们列在仓库根目录的 `.worktreeinclude` 文件里（语法和 `.gitignore` 相同），它们就会被复制进去。
- **清理：** 当你离开一个 worktree 没有改动的会话时，它会连同分支一起被删除；如果有改动，Claude Code 会问你是否保留。
- **手动操作**，传统方法也行：`git worktree add ../project-feature-a -b feature-a`，然后 `cd ../project-feature-a && claude`。

## 2. 启动会话并在会话之间切换

- **Agent view**（`claude agents`，自 Claude Code 2.1.139 起的研究预览版）把你的会话按 Needs input、Working 和 Completed 分组列出。`claude --bg "your prompt"` 在后台启动一个会话；在会话里用 `/bg` 把它送到后台；在某一行上按 Enter 会重新连接到它（https://code.claude.com/docs/en/agent-view）。
- **桌面应用：** 侧边栏里的 **+ New**（Cmd+N 或 Ctrl+N），用 Ctrl+Tab 切换，还有分屏视图可以并排看两个会话（https://code.claude.com/docs/en/desktop）。
- **VS Code：** 从命令面板执行“Open in New Tab”，每个会话一个标签页。标签页上的蓝点表示有权限请求在等待，橙点表示 Claude 在标签页隐藏时已经完成（https://code.claude.com/docs/en/vs-code）。
- **在终端里：** 每个会话一个终端标签页或 tmux 窗格，各自在自己的 worktree 里。

## 3. 在一个会话内部并行：子代理和 agent teams

你并不总是需要分开的会话。一个会话可以把工作交给**子代理**，它们并行运行，然后向这个会话汇报。**Agent teams** 更进一步：由一个主会话协调的一组队友，各自有自己的上下文，还会互相发消息。这个功能还是实验性的，默认关闭（设置 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`）；队友显示在同一个终端里，或者显示在 tmux 或 iTerm2 的分屏窗格里（https://code.claude.com/docs/en/agent-teams）。队友不会被放在单独的 worktree 里：官方文档建议给每个队友分配不同的文件。

## 4. 留意你的用量

每个会话都计入同一个套餐。Agent view 的页面说得很直白：并行运行十个智能体，消耗额度的速度大约是只运行一个时的十倍（https://code.claude.com/docs/en/agent-view）。先从两三个会话开始，留意你的 5 小时和每周额度，日常工作用小一点的模型。

## 5. 重新找到一个会话

- `claude --continue` 会重新打开当前文件夹最近的会话；`claude --resume` 会打开一个选择器，在里面按 **Ctrl+A** 显示所有项目，按 **Ctrl+W** 显示仓库的所有 worktree（https://code.claude.com/docs/en/sessions）。
- 启动会话时就给它起名，`claude -n auth-refactor`，或者之后用 `/rename`：选择器会好读得多。
- 不要在两个终端里同时恢复同一个会话：两边会写入同一份对话记录。改用 `--fork-session` 复制一份。

## 6. 同时看到所有会话，以及哪个需要你

这正是 Claude Code 留给你自己处理的部分：随时知道每个会话在做什么、哪个在等你。Agent Standup 把你电脑上的每个 Claude Code 会话展示成一场实时团队通话，无论它是在哪里启动的（终端、worktree、VS Code、桌面应用）。

![Agent Standup：一个会话里的智能体在工作、互相等待、已完成](../media/hero.jpg)

- **一个包含所有会话的看板，**按需要你处理的优先排序：需要你、轮到你了、工作中、等待子代理、空闲。
- **“需要你”，并附上问题。** 一个在等权限或问题回答的会话会被标出来，显示它在问什么、等了多久；在通话里，一行红字会指出另一个正在等你的会话。
- **顶部显示你的套餐额度：**你的 5 小时窗口和每周窗口已经用了多少，读取自你电脑上已有的文件。
- **在 VS Code 里，**状态栏实时显示计数，某个会话开始等你时会弹出通知。**在终端里，**`agent-standup-band` 插件会在你的提示符上方显示一行，指出正在等你的会话。
- **Codex 和 Mistral Vibe 的会话也一样，**在同一个看板上。
- **无需配置，零 token。** 它只读取 Claude Code 本来就会写在 `~/.claude/projects` 里的会话文件；没有任何数据离开你的电脑。

## 试一试

- **在 VS Code 或 Cursor 里：** 在扩展视图里搜索“Agent Standup”，然后从活动栏打开通话。
- **在终端里，无需安装任何东西**（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`。
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://agent-standup.com

## 常见问题

**应该同时运行多少个会话？** 官方文档没有给出数字。真正的上限是你套餐的额度和你自己的注意力：每个停下来问你问题的会话，都要等到你看它时才会继续。

**worktree 能把一切都隔离开吗？** 不能。它们共享仓库的 `.git` 文件夹，所以分支和提交是共享的；仓库之外的任何东西（数据库、端口、正在运行的开发服务器）对所有会话来说仍然是同一个。

**用 agent view 有什么不同？** Agent view 负责启动和列出会话；Agent Standup 显示它们内部在做什么：谁在跑哪条命令、谁在等谁，以及共享屏幕上的真实输出。两者配合得很好。
