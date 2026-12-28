# Antigravity CLI 工作階段檢視器
description: 把你的 Antigravity CLI（agy）工作階段和子代理變成即時通話來追蹤和重播：指令和它們的輸出、正在寫出的回答、權限提示。免費、在本機執行、零 token。

Antigravity CLI 是 Google 在終端機裡的程式開發代理（`agy` 指令），它會在你的磁碟上為每一段對話保留完整的紀錄，分散在對話紀錄檔和兩個 SQLite 資料庫裡。Agent Standup 讀取這些檔案，把每個 Antigravity 工作階段呈現成一場即時通話：你輸入了什麼、代理說了什麼、每個指令和它的真實輸出、它修改的檔案，還有它的子代理以 agy 給它們的角色加入通話。你的 Antigravity 工作階段會和 Claude Code、Codex、Mistral Vibe 的工作階段並排顯示。

## 你能看到什麼

- **每個指令和每次工具呼叫，以及它們的真實輸出**和結束代碼，還有它有沒有失敗。
- **正在寫出的回答：** agy 寫一段長回答時，回答會像一頁文件一樣一行一行填滿共享畫面，語音也能從最先寫完的幾個段落開始朗讀。在那之前，主代理的對話泡泡會一句一句顯示它的推理過程。
- **它讀取、建立或修改的檔案**，以及它的待辦清單。
- **它的子代理**，每個加入通話時都帶著收到的指示和交回的訊息。
- **agy 什麼時候需要你：** 權限提示還開著的工作階段會顯示為「需要你」，因為 agy 會把提示記錄下來。輪次已經結束、但還有指令在背景執行或子代理還在工作的工作階段，會顯示為等待中。
- **它的模型和 token**，以及以代理的內心獨白呈現的推理過程。
- **一個列出所有工作階段的看板**，Antigravity、Claude Code、Codex 和 Mistral Vibe 都在一起。
- **重播**任何一個過去的 Antigravity 工作階段。

## agy 把工作階段存在哪裡

全部都在 `~/.gemini/antigravity-cli`：

- **對話紀錄檔**，每段對話一份，在 `brain/<id>/.system_generated/logs/`。Agent Standup 讀取 `transcript_full.jsonl`：旁邊較短的 `transcript.jsonl` 會把每個長欄位裁成只剩頭尾兩端，所以長回答或長的指令輸出會少掉中間的部分。
- **子代理**，在 `brain/<id>/.system_generated/subagents/`，每個都是一段獨立的對話。
- **兩個 SQLite 資料庫：** `conversation_summaries.db` 存放每段對話的標題、資料夾和執行狀態，`conversations/<id>.db` 存放開著的權限提示和還在寫的回答。

Agent Standup 只讀取這些檔案。資料庫以唯讀方式開啟，使用 Node 內建的 `node:sqlite`（Node 22.13 或更新版本，VS Code 和桌面應用程式都有），而且開啟方式不會留下任何檔案。在較舊的 Node 上，每個工作階段仍然會從對話紀錄檔顯示出來，只是沒有開著的提示和正在寫出的回答。它從不往 agy 的資料夾寫入，顯示工作階段時也不呼叫任何模型：零 token，沒有任何資料離開你的電腦。

目前還不支援：Antigravity IDE（它用另一種方式保存對話），以及留在背景執行的指令的即時輸出。

## 試試看

- **在 VS Code、Cursor 或 Windsurf 裡：** 在擴充功能檢視中搜尋「Agent Standup」。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://agent-standup.com

如果不想顯示 Antigravity，在 VS Code 裡用設定 `agentStandup.antigravity`，或在命令列用 `--antigravity off`。如果 agy 把檔案存在別的地方，用 `--antigravity /path/to/antigravity-cli` 讓 Agent Standup 指向那個資料夾。

## 常見問題

**它會吃掉我的 Gemini 額度嗎？** 不會。它只讀取已經在你磁碟上的檔案。

**我的 Claude Code 工作階段能請 Antigravity 提供第二意見嗎？** 可以：`agent-standup ask "QUESTION" --with agy` 會以唯讀模式讓 agy 回答你的問題，它的答覆會以提問那個工作階段的子代理身分加入通話。

**它是開源的嗎？** 是的，採用 MIT 授權：https://github.com/Atoll92/agent-standup 。與 Google 無關。
