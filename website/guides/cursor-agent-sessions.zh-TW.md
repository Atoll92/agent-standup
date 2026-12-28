# Cursor Agent CLI 工作階段檢視器
description: 把你的 Cursor Agent CLI 工作階段和子代理變成即時通話來追蹤和重播：工具呼叫、等你回答的問題、每一輪的結束。免費、在本機執行、零 token。

Cursor Agent CLI 是 Cursor 在終端機裡的程式開發代理（`agent` 或 `cursor-agent` 指令），它會把每段對話的紀錄寫到你的磁碟上。Agent Standup 讀取這些紀錄，把每個 Cursor 工作階段呈現成一場即時通話：你輸入了什麼、代理說了什麼、它的每次工具呼叫，還有它的子代理帶著主代理交付的任務加入通話。你的 Cursor 工作階段會和 Claude Code、Codex、Mistral Vibe、Antigravity 的工作階段並排顯示。

## 你能看到什麼

- **每次工具呼叫：** 它執行的指令、讀取和編輯的檔案、它的搜尋，以及它問你的問題。
- **它的子代理：** 主代理啟動的每個 Task 都會以自己的角色加入通話，帶著收到的指示。子代理在前景工作時，主代理會顯示為正在等它。
- **Cursor 什麼時候需要你：** 一個停下來等你回答問題的工作階段會顯示為「需要你」。一旦你回答或關閉這個問題，就不會再這樣顯示。
- **每一輪的結束**，所以已經完成的工作階段會顯示為已完成。
- **Cursor 給這段對話取的標題**，以及它執行所在的資料夾。
- **一個列出所有工作階段的看板**，Cursor、Claude Code、Codex、Mistral Vibe 和 Antigravity 都在一起。
- **重播**任何一個過去的 Cursor 工作階段。

不會顯示的：每次工具呼叫的輸出（Cursor 不會把它寫進紀錄）、圖片，以及 token 總數。

## Cursor 把工作階段存在哪裡

全部都在 `~/.cursor`（或 `$CURSOR_DATA_DIR`）底下：

- **對話紀錄**，每段對話一份，在 `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`，子代理自己的紀錄則在旁邊的 `subagents/` 資料夾裡。
- **每段對話的標題和資料夾**，在 `chats/<hash>/<id>/meta.json`。

Agent Standup 只讀取這些檔案，而且長的紀錄會一段一段地讀，不會每次重新整理都從頭全部再讀一遍。它從不往 Cursor 的資料夾寫入，顯示工作階段時也不呼叫任何模型：零 token，沒有任何資料離開你的電腦。

這裡指的是 Cursor Agent CLI，加上使用相同紀錄的 Agents Window 對話。Cursor 編輯器裡的對話用另一種方式保存，不會被讀取。

## 試試看

- **在 VS Code、Cursor 或 Windsurf 裡：** 在擴充功能檢視中搜尋「Agent Standup」。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://agent-standup.com

如果不想顯示 Cursor 工作階段，在 VS Code 裡用設定 `agentStandup.cursor`，或在命令列用 `--cursor off`。如果 Cursor 把檔案存在別的地方，用 `--cursor /path/to/cursor-home` 讓 Agent Standup 指向那個資料夾。

## 常見問題

**它會用掉我的 Cursor 請求次數嗎？** 不會。它只讀取已經在你磁碟上的檔案。

**它和 Cursor 裡的 Agent Standup 擴充功能是同一個東西嗎？** 不是，這是兩件不同的事。這個擴充功能可以像在 VS Code 裡一樣從 Open VSX 安裝到 Cursor，會顯示你電腦上的所有工作階段。讀取 Cursor Agent CLI 工作階段是另一項獨立的功能，不論應用程式在哪裡執行，都預設開啟。

**它是開源的嗎？** 是的，採用 MIT 授權：https://github.com/Atoll92/agent-standup 。與 Anysphere 或 Cursor 無關。
