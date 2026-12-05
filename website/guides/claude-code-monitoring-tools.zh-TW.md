# 監控 Claude Code 代理的工具比較
description: Claude Code 的 agent view、Agent Standup、Claude Squad、CCManager、Conductor、Nimbalyst、Vibe Kanban、opcode、ccusage 等：哪些負責查看你的工作階段，哪些負責執行工作階段，哪些追蹤費用，又該選哪一個。

只要同時跑起不只一個 Claude Code 工作階段，難的就是搞清楚哪個在工作、哪個卡住了、哪個已經等你回覆二十分鐘了。現在能幫上忙的工具很多，但它們做的事差異很大。大多數工具負責**啟動並驅動**你的代理（在 tmux、git worktree 或容器裡）。只有少數幾個**只查看**你自己啟動的工作階段。還有一些追蹤的是**用量和費用**，而不是狀態。本頁依照它們實際做的事分類，資訊截至 2026 年 12 月，皆取自各專案自己的文件。

聲明：本頁由 Agent Standup 的開發者撰寫，它也是下面列出的工具之一。我們盡量依照每個工具自己文件的說法來介紹，包括我們自己的。

## 一覽

| 工具 | 做什麼 | 會啟動代理嗎？ | 支援的代理 | 形式 | 價格 |
|---|---|---|---|---|---|
| Claude Code agent view | 內建的背景工作階段清單：需要輸入、工作中、已完成、失敗 | 是 | Claude Code | 終端機 | 已內含 |
| Agent Standup | 把每個工作階段變成即時視訊通話：誰在工作、誰在等誰、誰需要你 | 否，只查看 | Claude Code、Codex、Mistral Vibe、Antigravity CLI、Cowork | VS Code、終端機、桌面應用程式 | 免費，MIT |
| Claude Squad | 執行多個代理，每個都在 tmux 和自己的 worktree 裡 | 是 | Claude Code、Codex、Gemini、Aider、OpenCode、Amp | 終端機（tmux） | 免費，AGPL-3.0 |
| CCManager | 跨 worktree 的工作階段管理器，有 busy / waiting / idle 狀態 | 是 | Claude Code、Codex、Gemini CLI、Copilot CLI、Cursor 等 | 終端機 | 免費，MIT |
| Agent Deck | 以 tmux 為基礎的工作階段，有 working / waiting / done 狀態和費用檢視 | 是 | Claude Code、Codex、Gemini、Antigravity CLI、OpenCode | 終端機和網頁 | 免費，MIT |
| Conductor | 在隔離工作區裡平行執行代理的 Mac 應用程式，可審查 diff | 是 | Claude Code、Codex、Cursor、OpenCode 等 | macOS 應用程式 | 免費方案和付費方案 |
| Nimbalyst（前身為 Crystal） | 附工作階段看板的工作區：進行中、等待中、已完成 | 是 | Claude Code、Codex | 桌面和 iOS | 個人免費 |
| Vibe Kanban | 由代理執行的任務看板，附 diff 和預覽 | 是 | Claude Code、Codex、Gemini、Copilot、Amp 等 | 本機網頁應用程式 | 免費，Apache-2.0 |
| opcode（前身為 Claudia） | Claude Code 的桌面圖形介面：專案、工作階段、用量 | 是 | Claude Code | 桌面應用程式 | 免費，AGPL-3.0 |
| CloudCLI（Claude Code UI） | 能找到你的工作階段並和它們對話的網頁介面 | 是 | Claude Code、Codex、Cursor CLI、OpenCode | 網頁，支援手機 | 自行架設免費，雲端付費 |
| Happy | 包裝各個 CLI 的行動用戶端，附推播通知 | 是 | Claude Code、Codex 等 | iOS、Android、網頁 | 免費，MIT |
| ccusage | 從本機檔案產生用量和費用報告，即時顯示 5 小時額度區段 | 否，只查看 | Claude Code、Codex 等眾多工具 | 終端機 | 免費，MIT |
| Claude Code Usage Monitor | 對照方案上限，即時顯示 token、費用和消耗速度 | 否，只查看 | Claude Code | 終端機 | 免費，MIT |

## Claude Code 內建功能

**Agent view**（`claude agents`，研究預覽版：https://code.claude.com/docs/en/agent-view）會列出你用 `claude --bg` 或 `/bg` 派出去的背景工作階段，分成需要輸入、工作中、已完成和失敗四組。你可以偷看某個工作階段的輸出；它會在終端機分頁上顯示等待輸入的工作階段數；也提供 `--json` 給狀態列使用。它涵蓋的是透過它啟動的 Claude Code 工作階段。

**Remote Control**（https://code.claude.com/docs/en/remote-control）讓你在付費方案下，從 claude.ai 或 Claude 行動應用程式接續一個本機工作階段。

**Hooks** 可以在工作階段結束或要求權限時，傳桌面通知給你或播放提示音：請參考我們的 [Claude Code 通知](https://agent-standup.com/claude-code-notifications/)指南。

## 只查看的工具

這些工具讀取代理本來就會寫下的檔案，從不啟動、停止或對代理下指令。無論工作階段是在哪裡啟動的都能用：終端機、VS Code、桌面應用程式。

- **Agent Standup**（https://agent-standup.com）把電腦上的每個工作階段呈現成一場由手繪角色組成的即時團隊通話：主代理和每個子代理，誰在工作，誰在等另一個代理，誰需要你。共享畫面上會顯示真實的指令、輸出和檔案編輯；在 VS Code 裡，當某個工作階段在等你回覆時，狀態列裡的計數會變紅。它同時支援 Claude Code、Codex、Mistral Vibe、Antigravity CLI 和 Cowork，預設不傳送任何資料，也不消耗 token。它不執行也不操控代理，也不是費用追蹤工具。
- **ccusage**（https://github.com/ccusage/ccusage）從本機檔案依日、週、月和工作階段回報 token 用量和費用，還能即時查看目前的 5 小時區段，並提供狀態列。它每天傳送一次匿名 ping，可以關閉。
- **Claude Code Usage Monitor**（https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor）在終端機裡即時顯示 token、費用和消耗速度，並預測你何時會碰到 5 小時上限。
- **CCSeva**（https://github.com/Iamshankhadeep/ccseva）把 Claude Code 的 token 用量放到 macOS 選單列上。

## 替你執行代理的工具

這些工具自己啟動每個代理，通常放在各自的 git worktree 裡，讓平行的工作階段不會改到同一批檔案；因為工作階段歸它們管，所以能顯示狀態。在它們之外啟動的工作階段不會出現，或只顯示一部分。

- **Claude Squad**（https://github.com/smtg-ai/claude-squad）：以 tmux 為基礎的終端機介面，每個代理一個 worktree，可預覽每個代理並查看 diff。
- **CCManager**（https://github.com/kbwo/ccmanager）：終端機裡的工作階段管理器，把每個工作階段標成 busy、waiting 或 idle，狀態改變時可以執行一個指令（例如跳出桌面提醒）。
- **Agent Deck**（https://github.com/asheshgoplani/agent-deck）：以 tmux 為基礎，有 working、waiting 和 done 狀態、費用儀表板和網頁檢視。
- **Conductor**（https://conductor.build）：閉源的 Mac 應用程式，在隔離的工作區裡執行代理，讓你審查並合併它們的 diff。
- **Nimbalyst**（https://nimbalyst.com），Crystal 的後繼者：附工作階段看板的桌面工作區，外加一個 iOS 應用程式。
- **Vibe Kanban**（https://github.com/BloopAI/vibe-kanban）：看板上的任務，每個都由一個代理在自己的工作區裡執行。背後的公司已在 2026 年 4 月結束營運；專案以社群維護的開源專案形式繼續下去。
- **opcode**（https://github.com/winfunc/opcode），前身為 Claudia：一個桌面應用程式，可瀏覽 Claude Code 的專案和工作階段、執行自訂代理、查看用量。
- **CloudCLI**（https://github.com/siteboon/claudecodeui）：手機也能用的網頁介面，會找出你的工作階段，讓你和它們對話、瀏覽檔案、開啟 shell。
- **Happy**（https://github.com/slopus/happy）：用 `happy claude` 啟動工作階段，再從手機追蹤，端對端加密，附推播通知。

## 該選哪一個

- **你想讓 Claude Code 幫你管理背景工作：** 先從內建的 agent view 開始。
- **你想在不同 worktree 裡平行執行代理，而且幫你設定好：** 終端機裡用 Claude Squad 或 CCManager，應用程式的話選 Conductor 或 Nimbalyst。
- **你已經用自己的方式執行工作階段，想跨工具即時看到全部：** Agent Standup。
- **你想知道花了多少錢、什麼時候會碰到上限：** ccusage 或 Claude Code Usage Monitor。
- **你不在電腦前：** Remote Control 或 Happy。

查看類和管理類工具可以搭配使用：管理器啟動的工作階段就是同一台電腦上一般的 Claude Code 或 Codex 工作階段，Agent Standup 會像讀取其他工作階段一樣讀取它們。

## 試試 Agent Standup

- **在 VS Code 或 Cursor 裡：** 在擴充功能檢視中搜尋「Agent Standup」，然後從活動列開啟通話。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`。它會在瀏覽器中開啟；如果你還沒有工作階段，會先播放示範。
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://github.com/Atoll92/agent-standup/releases/latest

## 常見問題

**有沒有能看到我所有 Claude Code 工作階段的儀表板？** Claude Code 的 agent view 會列出它自己啟動的背景工作階段。如果想看到電腦上的每個工作階段，包括在終端機或 VS Code 裡啟動的，以及並排顯示的 Codex 或 Mistral Vibe 工作階段，可以用 Agent Standup 這類查看工具。

**怎麼知道某個 Claude Code 工作階段在等我？** Notification hook 會傳桌面提醒給你，agent view 會把需要輸入的工作階段歸成一組，Agent Standup 會把你叫進通話，VS Code 狀態列裡的計數也會變紅。我們的[通知指南](https://agent-standup.com/claude-code-notifications/)裡有可以直接複製的 hook。

**這些工具會消耗 token 嗎？** 上面的查看工具只讀取本機檔案，完全不消耗。管理器自己執行代理，所以代理本身的用量照常計算。
