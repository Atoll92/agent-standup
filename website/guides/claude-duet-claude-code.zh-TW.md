# Claude Duet 與你的 Claude Code 工作階段
description: Anthropic 的工作代理 Claude Duet 會拿你的 Claude Code 工作階段做什麼、它在哪裡執行、要用掉多少用量，以及如何看到你電腦上的每個工作階段，不管是誰啟動的。

Claude Duet 是 Anthropic 推出的主動型工作代理，自 2026 年 12 月 10 日起結束研究預覽。它會留意你的電子郵件和行事曆，每天早上寄給你一份簡報，維護一份和你共用的待辦清單，還能啟動你的 Claude Code 工作階段和 Cowork 任務，或傳訊息給它們。本頁整理了 Anthropic 官方頁面對 Duet 和 Claude Code 的說法，以及如何在你自己的電腦上看到這些工作階段在做什麼。

## 1. Claude Duet 是什麼

- **一個獨立的應用程式，**支援 Mac、iOS、Android 和網頁（https://claude.ai/duet）。Anthropic 稱它為「一個主動的工作 AI 代理」（https://claude.com/product/claude-duet）。
- **它在雲端執行。** Duet 有自己的虛擬機器和自己的瀏覽器，所以闔上筆電後它也會繼續工作。在 Mac 上，它還可以使用你允許的應用程式、讀取你允許的資料夾（https://support.claude.com/en/articles/17631495-get-started-with-claude-duet）。
- **一段持續進行的對話，加上一個 Tasks 分頁：** 你像交代給隊友一樣把目標交給它，Tasks 分頁會顯示它正在處理的事（https://claude.com/resources/articles/claude-duet-waitlist-lifted）。
- **有風險的動作之前會先問你，**例如付款和刪除，會跳出一張卡片，顯示它的建議。其餘的事你可以設定固定規則。
- **誰能用：** Pro、Max、Ultra 和 Team 方案，涵蓋 153 個國家。Team 方案將於 2026 年 12 月 17 日開通。它在歐洲經濟區、英國和瑞士尚未開放。Enterprise 處於封閉測試階段。

## 2. 它拿 Claude Code 做什麼

- **它可以從應用程式啟動一個 Claude Code 工作階段或一個專案，**也可以傳訊息給你既有的工作階段、專案和 Cowork 任務（它不能傳訊息給傳統專案）。
- **傳訊息給工作階段之前它會先問你，**除非你選擇一律允許。自 12 月的更新起，它傳訊息給你的 Claude Code 工作階段時不再每次跳出權限卡片，由 Auto mode 檢查每則訊息。
- **它能看到什麼由你決定：** 網頁上是 Settings > General，手機上是 Settings，Mac 上是 Settings > Connections > Other Claude apps。你可以選擇它能看到哪些專案。在 Team 方案裡，由擁有者決定 Duet 能否處理每個人的聊天、專案、Claude Code 工作階段和 Cowork 任務。
- **對於你電腦上的工作階段，**它可能會先要求你把這段聊天限制在你信任的裝置上。

Anthropic 的頁面沒有說明 Duet 啟動的工作階段是在你的電腦上執行還是在雲端執行，也沒說明 Duet 如何找到你既有的工作階段。實際是哪一種，請在應用程式裡確認。

## 3. 留意你的用量

Duet 的工作和 Claude、Claude Code 共用同樣的額度。它的背景工作（早晨簡報和定時查看）會計入你的每週額度，但不計入 5 小時額度；達到該額度時它會暫停。它啟動的或讓它保持忙碌的每個 Claude Code 工作階段，都會像你自己啟動的工作階段一樣用掉你的方案額度。

## 4. Duet 讓你看到什麼，看不到什麼

任務完成或需要你做決定時，Duet 會在主對話串裡告訴你，你也可以看著它的瀏覽器操作，並隨時接手。它每隔幾個小時查看一次你的帳號，所以緊急的事它可能不會馬上看到。它不會讓你看到的是每個 Claude Code 工作階段內部在做什麼：哪個指令在跑、哪個子代理卡住了、哪個工作階段已經等一個權限等了二十分鐘。

## 5. 看到你電腦上的每個 Claude Code 工作階段，不管是誰啟動的

Agent Standup 把你電腦上的每個 Claude Code 工作階段呈現成一場即時團隊通話：包括你在終端機、VS Code 或桌面應用程式裡啟動的，以及 Duet 啟動的或傳過訊息的，只要它們在這台電腦上執行。它讀取的是 Claude Code 本來就會寫下的工作階段檔案，所以是誰下的指令都沒關係。

![Agent Standup：一個工作階段裡的代理在工作、互相等待、已完成](../media/hero.jpg)

- **一個列出所有工作階段的看板，**依需要你處理的優先排序：需要你、換你了、工作中、等待子代理、閒置。
- **「需要你」，並附上問題。** 一個在等權限或等你回答問題的工作階段會被標出來，顯示它在問什麼、等了多久。
- **子代理**會以各自的角色出現在主代理旁邊，共享畫面上會顯示指令及其輸出，以及被編輯的檔案。
- **頂端顯示你的方案額度：**你的 5 小時區段和每週區段已經用了多少（包括 Duet 的工作），讀取自你電腦上既有的檔案。
- **你 Mac 上的 Cowork 任務**也顯示在同一個看板上，Codex 和 Mistral Vibe 的工作階段也一樣。
- **不用設定，零 token。** 沒有任何資料離開你的電腦。

Agent Standup 看不到在雲端執行的東西：Duet 自己的虛擬機器、它在電子郵件和瀏覽器裡的工作，或網頁版的 Claude Code 工作階段。

## 試試看

- **在 VS Code 或 Cursor 裡：** 在擴充功能檢視中搜尋「Agent Standup」，然後從活動列開啟通話。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`。
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://agent-standup.com

## 常見問題

**Claude Duet 是 Claude Code 的結對程式設計模式嗎？** 不是。它是一個獨立的應用程式，一個橫跨你的電子郵件、行事曆和各個 Claude 應用程式的工作代理。它可以啟動 Claude Code 工作階段並傳訊息給它們，但它不是一種讓兩個代理一起寫程式的新方式。

**Agent Standup 需要 Duet 提供什麼嗎？** 不需要。它不連接 Duet，也不連接你的 Claude 帳號。它讀取你電腦上的 Claude Code 工作階段檔案，不管工作階段是誰啟動的。

**Duet 的工作階段在通話裡會標明是 Duet 的嗎？** 暫時不會：它們和其他工作階段顯示得一樣。等我們能在一台真實的電腦上看到這樣的工作階段後，再考慮把它們區分開來。
