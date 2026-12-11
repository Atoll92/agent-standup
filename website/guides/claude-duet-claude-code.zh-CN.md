# Claude Duet 与你的 Claude Code 会话
description: Anthropic 的工作智能体 Claude Duet 会拿你的 Claude Code 会话做什么、它在哪里运行、要消耗多少用量，以及怎样看到你电脑上的每个会话，不管是谁启动的。

Claude Duet 是 Anthropic 推出的主动型工作智能体，自 2026 年 12 月 10 日起结束研究预览。它会留意你的邮件和日历，每天早上给你发一份简报，维护一份和你共享的待办清单，还能启动你的 Claude Code 会话和 Cowork 任务，或给它们发消息。本页汇总了 Anthropic 官方页面关于 Duet 和 Claude Code 的说法，以及怎样在你自己的电脑上看到这些会话在做什么。

## 1. Claude Duet 是什么

- **一个独立的应用，**支持 Mac、iOS、Android 和网页（https://claude.ai/duet）。Anthropic 称它为“一个主动的工作 AI 智能体”（https://claude.com/product/claude-duet）。
- **它在云端运行。** Duet 有自己的虚拟机和自己的浏览器，所以合上笔记本电脑后它也会继续工作。在 Mac 上，它还可以使用你允许的应用、读取你允许的文件夹（https://support.claude.com/en/articles/17631495-get-started-with-claude-duet）。
- **一个持续进行的对话，外加一个 Tasks 标签页：** 你像交代给队友一样把目标交给它，Tasks 标签页会显示它正在做的事（https://claude.com/resources/articles/claude-duet-waitlist-lifted）。
- **有风险的操作之前会先问你，**比如付款和删除，会弹出一张卡片，显示它的建议。其余的事你可以设定长期规则。
- **谁能用：** Pro、Max、Ultra 和 Team 套餐，覆盖 153 个国家。Team 套餐将于 2026 年 12 月 17 日开通。它在欧洲经济区、英国和瑞士暂不可用。Enterprise 处于封闭测试阶段。

## 2. 它拿 Claude Code 做什么

- **它可以在应用里启动一个 Claude Code 会话或一个项目，**也可以给你已有的会话、项目和 Cowork 任务发消息（它不能给经典项目发消息）。
- **给会话发消息之前它会先问你，**除非你选择始终允许。自 12 月的更新起，它给你的 Claude Code 会话发消息时不再每次弹出权限卡片，由 Auto mode 检查每条消息。
- **它能看到什么由你决定：** 网页上是 Settings > General，手机上是 Settings，Mac 上是 Settings > Connections > Other Claude apps。你可以选择它能看到哪些项目。在 Team 套餐里，由所有者决定 Duet 能否处理每个人的聊天、项目、Claude Code 会话和 Cowork 任务。
- **对于你电脑上的会话，**它可能会先要求你把这个聊天限制在你信任的设备上。

Anthropic 的页面没有说明 Duet 启动的会话是在你的电脑上运行还是在云端运行，也没说明 Duet 是怎样找到你已有的会话的。具体是哪一种，请在应用里确认。

## 3. 留意你的用量

Duet 的工作和 Claude、Claude Code 共用同样的额度。它的后台工作（早间简报和定时查看）计入你的每周额度，但不计入 5 小时额度；达到该额度时它会暂停。它启动的或让其保持忙碌的每个 Claude Code 会话，都会像你自己启动的会话一样消耗你的套餐。

## 4. Duet 让你看到什么，看不到什么

任务完成或需要你做决定时，Duet 会在主对话里告诉你，你也可以看着它的浏览器操作，并随时接手。它每隔几个小时查看一次你的账户，所以紧急的事它可能不会马上看到。它不会让你看到的是每个 Claude Code 会话内部在做什么：哪条命令在跑，哪个子代理卡住了，哪个会话已经等一个权限等了二十分钟。

## 5. 看到你电脑上的每个 Claude Code 会话，不管是谁启动的

Agent Standup 把你电脑上的每个 Claude Code 会话展示成一场实时团队通话：既有你在终端、VS Code 或桌面应用里启动的，也有 Duet 启动的或发过消息的，只要它们在这台电脑上运行。它读取的是 Claude Code 本来就会写下的会话文件，所以是谁下的指令都无所谓。

![Agent Standup：一个会话里的智能体在工作、互相等待、已完成](../media/hero.jpg)

- **一个包含所有会话的看板，**按需要你处理的优先排序：需要你、轮到你了、工作中、等待子代理、空闲。
- **“需要你”，并附上问题。** 一个在等权限或问题回答的会话会被标出来，显示它在问什么、等了多久。
- **子代理**会作为各自的角色出现在主代理旁边，共享屏幕上会显示命令及其输出，以及被编辑的文件。
- **顶部显示你的套餐额度：**你的 5 小时窗口和每周窗口已经用了多少（包括 Duet 的工作），读取自你电脑上已有的文件。
- **你 Mac 上的 Cowork 任务**也显示在同一个看板上，Codex 和 Mistral Vibe 的会话也一样。
- **无需配置，零 token。** 没有任何数据离开你的电脑。

Agent Standup 看不到在云端运行的东西：Duet 自己的虚拟机、它在邮件和浏览器里的工作，或者网页版的 Claude Code 会话。

## 试一试

- **在 VS Code 或 Cursor 里：** 在扩展视图里搜索“Agent Standup”，然后从活动栏打开通话。
- **在终端里，无需安装任何东西**（Node 18 或更高版本）：`npx @double_geste/agent-standup@latest --open`。
- **作为桌面应用**，支持 macOS、Windows 和 Linux，下载地址：https://agent-standup.com

## 常见问题

**Claude Duet 是 Claude Code 的结对编程模式吗？** 不是。它是一个独立的应用，一个横跨你的邮件、日历和各个 Claude 应用的工作智能体。它可以启动 Claude Code 会话并给它们发消息，但它不是一种让两个智能体一起写代码的新方式。

**Agent Standup 需要 Duet 提供什么吗？** 不需要。它不连接 Duet，也不连接你的 Claude 账户。它读取你电脑上的 Claude Code 会话文件，不管会话是谁启动的。

**Duet 的会话在通话里会标明是 Duet 的吗？** 暂时不会：它们和其他会话显示得一样。等我们能在一台真实的电脑上看到这样的会话后，再考虑把它们区分开。
