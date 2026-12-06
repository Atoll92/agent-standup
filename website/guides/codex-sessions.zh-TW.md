# Codex 工作階段檢視器
description: 把你的 OpenAI Codex 工作階段（桌面應用程式和 CLI）變成即時通話來追蹤和重播：提示詞、指令及其輸出、檔案變更。免費、在本機執行、零 token。

Codex 的桌面應用程式和 `codex` 命令列都會把每個對話串記錄在你的電腦上，但這些紀錄是很長的 JSON 檔案，很難閱讀。Agent Standup 讀取它們，把每個 Codex 工作階段播放成一場即時通話：你輸入了什麼、代理說了什麼、每個指令和它的真實輸出，以及它變更的檔案。你的 Codex 工作階段會和 Claude Code、Mistral Vibe 的工作階段並排顯示。

## 你能看到什麼

- **你輸入了什麼、代理說了什麼**，隨著工作階段進行即時顯示。
- **每個指令和它的真實輸出**，以及它有沒有失敗。
- **建立或修改的檔案**、網頁搜尋、MCP 呼叫，以及 Codex 問你的問題。
- **它的推理摘要**，以代理的內心獨白呈現。
- **token 數**和每一輪的結束。
- **Codex 子代理**會出現在它們主代理的通話裡，每個都有自己的名字、指令、結果、token 數和最終報告。子代理自己的子代理也會加入。
- **一個列出所有工作階段的看板**，Codex、Claude Code 和 Mistral Vibe 都在一起，需要你的排在最前面。
- **重播**任何一個過去的 Codex 工作階段，並附上回顧。

## 運作方式

Codex 會為每個對話串寫一個「rollout」檔案，位置是 `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`（或在 `$CODEX_HOME` 底下），對話串的名稱則寫在 `session_index.jsonl` 裡。Agent Standup 讀取這些檔案，不讀 Codex 資料夾裡的其他任何東西。它從不往那裡寫入，顯示工作階段時也不呼叫任何模型：零 token，沒有任何資料離開你的電腦。

一個指令要等執行完才會出現在通話裡，因為 Codex 是在那時才把它寫下來。Codex 在某些指令之前自動執行的簡短審查不會顯示為工作階段。子代理的對話串不算一個獨立的工作階段：它會加入啟動它的那個對話串的通話，並在工作期間讓那個工作階段保持在清單頂端。

## 試試看

- **在 VS Code、Cursor 或 Windsurf 裡：** 在擴充功能檢視中搜尋「Agent Standup」。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://agent-standup.com

如果不想顯示 Codex，在 VS Code 裡用設定 `agentStandup.codex`，或在命令列用 `--codex off`。要從其他資料夾讀取 Codex 工作階段：`--codex /path/to/codex-home`。

## 常見問題

**Codex 桌面應用程式也能用嗎？** 可以。桌面應用程式和命令列寫的是同樣的檔案。

**它會吃掉我的 OpenAI 額度嗎？** 不會。它只讀取已經在你磁碟上的檔案。

**它是開源的嗎？** 是的，採用 MIT 授權：https://github.com/Atoll92/agent-standup 。與 OpenAI 無關。
