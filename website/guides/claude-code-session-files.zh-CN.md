# Claude Code 工作时往磁盘上写了什么
description: Claude Code 把对话记录、子代理、实时状态和后台输出保存在哪里，以及怎样从这些文件判断一个智能体是已经完成、卡住了，还是在等你。

我想知道关于编程智能体的三个答案，又不想整天切换标签页：它做完了吗？它卡住了吗？它在等我吗？Claude Code 没有为此提供 API，但它也不需要：它边工作边把做的每件事都写到磁盘上。下面是我花了几个月读这些文件留下的笔记，写给想在它们之上做东西的人。以下所有内容都在真实会话上验证过，版本从 Claude Code 2.1.59 到 2.1.310。这些都不是有文档说明的接口，所以随时可能变化。

## 对话记录：每个事件一行 JSON

每个会话是一个文件：

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` 是会话启动时所在的目录，其中每个不是字母或数字的字符都换成了 `-`。所以 `/Users/you/my.app` 会变成 `-Users-you-my-app`。如果你设置了 `CLAUDE_CONFIG_DIR`，整个目录树都会移到那里。

这个文件只追加：每行一个 JSON 对象，在会话运行时写入。大多数行是 `user` 或 `assistant` 记录，带有 `timestamp`、`cwd` 和一个 `message`，其 `content` 是一个块列表：`text`、`tool_use`（模型调用工具）和 `tool_result`（结果，由 `user` 记录携带）。每条记录还在 `entrypoint` 里说明会话是从哪里启动的：`cli` 表示终端，`claude-vscode` 表示 VS Code 面板，`claude-desktop` 表示桌面应用，`sdk-cli` 表示 `claude -p` 和基于 Agent SDK 构建的程序。

里面有三样东西值得了解。

- **一轮怎样结束。** 较新的版本会在每条 assistant 消息上加一个 `stop_reason`：模型准备调用工具时是 `tool_use`，把对话交还给你时是 `end_turn`。这一个字段就是最干净的“它做完了吗？”信号。较旧的版本（2.1.59 仍是如此）在工具调用前写下那句话时根本不带 `stop_reason`，所以读取对话记录的代码必须能应对它缺失的情况。
- **Claude Code 对一次调用的记录。** 携带 `tool_result` 的 `user` 记录旁边经常有一个 `toolUseResult` 字段：这是 Claude Code 自己对这次调用的结构化记录。对于 `Edit` 或 `Write`，它包含 `structuredPatch`，也就是这次修改的各个 hunk。它比模型看到的文本更丰富，靠它就能显示智能体实际应用的 diff。
- **任务列表。** 模型的待办清单就是它 `TodoWrite` 调用的输入：一个条目数组，每项带有内容和状态（pending、in progress、completed）。读取最新的一次，你就知道了计划以及进行到哪一步。

对话被压缩时，一条 `subtype: "compact_boundary"` 的 `system` 记录会标出这个位置，随后的摘要以一条带 `isCompactSummary: true` 标记的 `user` 记录出现。它看起来像你发的消息，但并不是。带 `isMeta` 标记的记录也不是你发的。

## 子代理有自己的文件

子代理的对话记录不在主文件里。它放在主文件旁边一个以会话命名的文件夹里：

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

在较新的版本中，子代理完成后 `.meta.json` 会写上 `"finished": true`。由工作流启动的子代理还要再深一层，在 `subagents/workflows/<run>/agent-*.jsonl` 里，每次运行还会保留一个 `journal.jsonl`，它不是智能体。带 `isSidechain: true` 标记的记录属于子代理，不属于主代理：统计主代理的轮次时要跳过它们。

要知道谁启动了谁，就把主代理的 `tool_use` 调用（它下达的指令）和它收到的 `tool_result`（子代理的报告）对应起来。

## 实时状态：~/.claude/sessions

对话记录告诉你发生过什么。至于此刻正在发生什么，Claude Code 为每个运行中的进程保留一个小文件：

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

智能体工作时 `status` 是 `busy`，停在提示符时是 `idle`，有菜单打开时是 `waiting`。这就是“它在等我吗？”的答案。终端从 2.1.221 开始写这个文件，VS Code 面板、桌面应用和 Agent SDK 从 2.1.269 开始。有三个坑：

- **`waiting` 不一定是在提问。** `waitingFor` 会说明原因：`permission prompt` 和 `input needed` 是真正的请求，但 `dialog open` 表示是用户自己打开了一个对话框（`/model`、`/config`、`/resume`…）。把它当作 idle 处理，否则每次 `/model` 看起来都像智能体在求助。
- **文件比进程活得久。** 被杀掉的进程不会自己清理。在相信这个文件之前，先检查 `pid` 是否还活着。
- **待处理的调用经常不在对话记录里。** 菜单打开时，它背后的工具调用可能还没写入。计划审批（`ExitPlanMode`）要等回答之后才会写入，会话的第一个问题也可能过一会儿才出现。计划本身已经在磁盘上了，在 `~/.claude/plans/<name>.md`。

## 后台命令实时写入临时文件夹

在后台启动的命令会在运行时把输出实时写入系统临时文件夹下的一个文件：

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

在 macOS 上是 `/tmp/claude-501/…`。用 tail 跟着读，就能实时看到一次测试或构建，而对话记录要到之后才会给出摘要。

## 没有对话记录的时候

设置了 `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1` 时，会话会写状态文件，但不写对话记录，并提示“Transcript saving is off”。带着继承来的 `CLAUDE_CODE_CHILD_SESSION` 标记启动的会话两者都不写。所以“没有对话记录”并不总是意味着“没有会话”。

## 对比一下 Codex

OpenAI 的 Codex 为每个线程保留一个“rollout”文件，按日期归档：`~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`。它的桌面应用之后会压缩没人再用的线程（`.jsonl.zst`），线程名字则保存在 `~/.codex/session_index.jsonl`。格式不同，但思路一样：一份只追加的日志，不用问工具本身就能读。

## 如果你要基于这些文件开发

- **只读，绝不写。** 这些文件属于一个正在运行的程序。
- **增量读取。** 记住上次读到的字节偏移，只读之后新增的内容，并把写了一半的最后一行留到下一次。每秒重新解析一个 50 MB 的对话记录，是让笔记本风扇狂转的最快方法。
- **容忍缺失的字段。** 你终端里的 `claude` 可能比编辑器里的那个旧好几个月，而两者写的是同一个文件夹。
- **排除临时文件夹。** 测试和脚本会在 `/tmp` 下启动一次性的会话，你很少会想在视图里看到它们。

| 问题 | 答案在哪里 |
|---|---|
| 它做完了吗？ | 最后一条 assistant 消息带有 `stop_reason: "end_turn"`，并且状态文件显示 `idle` |
| 它在等我吗？ | 状态文件显示 `waiting`，并且 `waitingFor` 不是 `dialog open` |
| 它卡住了吗？ | 状态是 `busy`，但对话记录或任务输出几分钟都没有新内容 |
| 它在做什么？ | 最后一个 `tool_use` 块、它的 `toolUseResult`，以及最新的 `TodoWrite` 列表 |
| 哪些子代理还在运行？ | 没有 `"finished": true` 的 `subagents/*.meta.json` |

## 我用它做了什么

以上就是 [Agent Standup](https://agent-standup.com) 读取的全部内容。它把你电脑上的每个 Claude Code、Codex 和 Mistral Vibe 会话展示成一场实时视频通话：每个智能体都是镜头前的一个角色，正在工作的那个共享它的屏幕（真实的命令输出、diff 或测试运行），需要你的那个会举手。它只读取上面这些文件，所以零 token，并且无论会话在哪里启动都能用。它免费，采用 MIT 许可：https://github.com/Atoll92/agent-standup

无需安装任何东西就能试用（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`
