# Mistral Vibe 工作階段檢視器
description: 把你的 Mistral Vibe 工作階段和子代理變成即時通話來追蹤和重播，Vibe 的兩種日誌格式都支援。免費、在本機執行、零 token。

Mistral Vibe 是 Mistral 的程式開發代理（`vibe` 指令），它會為每個工作階段保留完整的日誌，但格式是給程式看的，不是給你看的。Agent Standup 讀取這些日誌，把每個 Vibe 工作階段呈現成一場即時通話：你輸入了什麼、代理說了什麼、每次工具呼叫和它的真實輸出、它的待辦清單，還有它的子代理以主代理取的名字加入通話。你的 Vibe 工作階段會和 Claude Code、Codex 的工作階段並排顯示。

## 你能看到什麼

- **每次工具呼叫和它的真實輸出**，以及它有沒有失敗。
- **建立或修改的檔案**和代理的待辦清單。
- **它的子代理**，每個加入通話時都帶著收到的指示和交回的答覆。
- **Vibe 什麼時候需要你：** 一個在等你核准或回答的工作階段會顯示為「需要你」，因為 Vibe 會把這件事記錄下來。
- **它的推理過程**，以代理的內心獨白呈現，以及 token 總數。
- **一個列出所有工作階段的看板**，Vibe、Claude Code 和 Codex 都在一起。
- **重播**任何一個過去的 Vibe 工作階段。

## Vibe 的兩種格式

Vibe 把工作階段存在 `~/.vibe/logs/session`（或在 `$VIBE_HOME` 底下），有兩種格式，Agent Standup 都能讀：

- **目前的引擎**（Vibe 2.26 起的預設引擎）為每個工作階段寫入快照和一份事件紀錄，附上每個事件的時間，所以通話是精確的。子代理在這裡不留下自己的歷史紀錄：你看得到主代理問了它什麼、它回答了什麼。
- **較早的引擎**（`vibe --legacy-harness` 以及更舊的版本）每行寫一則訊息，不附時間，在每一步結束時儲存。在這種格式下，你還能看到子代理自己執行的每個指令。

Agent Standup 從不往 Vibe 的資料夾寫入，顯示工作階段時也不呼叫任何模型：零 token，沒有任何資料離開你的電腦。已用 Vibe 2.26.1 的真實工作階段驗證過。

## 試試看

- **在 VS Code、Cursor 或 Windsurf 裡：** 在擴充功能檢視中搜尋「Agent Standup」。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://agent-standup.com

如果不想顯示 Vibe，在 VS Code 裡用設定 `agentStandup.vibe`，或在命令列用 `--vibe off`。如果 Vibe 把日誌存在別的地方（`session_logging.save_dir`），用 `--vibe /path/to/vibe-home` 讓 Agent Standup 指向那個主資料夾。

## 常見問題

**它會吃掉我的 Mistral 額度嗎？** 不會。它只讀取已經在你磁碟上的檔案。

**它是開源的嗎？** 是的，採用 MIT 授權：https://github.com/Atoll92/agent-standup 。與 Mistral AI 無關。
