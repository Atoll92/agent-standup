# Claude Code 工作時往磁碟寫了什麼
description: Claude Code 把對話紀錄、子代理、即時狀態和背景輸出存在哪裡，以及如何從這些檔案判斷一個代理是已經完成、卡住了，還是在等你。

我想知道關於程式開發代理的三個答案，又不想整天切換分頁：它做完了嗎？它卡住了嗎？它在等我嗎？Claude Code 沒有為此提供 API，但它也不需要：它邊工作邊把做的每件事都寫到磁碟上。以下是我花了幾個月讀這些檔案留下的筆記，寫給想在它們之上開發東西的人。下面所有內容都在真實的工作階段上驗證過，版本從 Claude Code 2.1.59 到 2.1.310。這些都不是有文件說明的介面，所以隨時可能改變。

## 對話紀錄：每個事件一行 JSON

每個工作階段是一個檔案：

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` 是工作階段啟動時所在的目錄，其中每個不是字母或數字的字元都換成了 `-`。所以 `/Users/you/my.app` 會變成 `-Users-you-my-app`。如果你設定了 `CLAUDE_CONFIG_DIR`，整個目錄樹都會移到那裡。

這個檔案只會附加：每行一個 JSON 物件，在工作階段執行時寫入。大多數行是 `user` 或 `assistant` 紀錄，帶有 `timestamp`、`cwd` 和一個 `message`，其 `content` 是一個區塊清單：`text`、`tool_use`（模型呼叫工具）和 `tool_result`（結果，由 `user` 紀錄攜帶）。每筆紀錄也會在 `entrypoint` 裡說明工作階段是從哪裡啟動的：`cli` 代表終端機，`claude-vscode` 代表 VS Code 面板，`claude-desktop` 代表桌面應用程式，`sdk-cli` 代表 `claude -p` 和以 Agent SDK 打造的程式。

裡面有三樣東西值得知道。

- **一輪怎麼結束。** 較新的版本會在每則 assistant 訊息上加一個 `stop_reason`：模型準備呼叫工具時是 `tool_use`，把對話交還給你時是 `end_turn`。這一個欄位就是最乾淨的「它做完了嗎？」訊號。較舊的版本（2.1.59 仍是如此）在工具呼叫前寫下那句話時完全不帶 `stop_reason`，所以讀取對話紀錄的程式碼必須能處理它缺少的情況。
- **Claude Code 對一次呼叫的紀錄。** 攜帶 `tool_result` 的 `user` 紀錄旁邊常常有一個 `toolUseResult` 欄位：這是 Claude Code 自己對這次呼叫的結構化紀錄。對於 `Edit` 或 `Write`，它包含 `structuredPatch`，也就是這次修改的各個 hunk。它比模型看到的文字更豐富，靠它就能顯示代理實際套用的 diff。
- **任務清單。** 模型的待辦清單就是它 `TodoWrite` 呼叫的輸入：一個項目陣列，每項附有內容和狀態（pending、in progress、completed）。讀取最新的那一次，你就知道計畫以及進行到哪一步。

對話被壓縮時，一筆 `subtype: "compact_boundary"` 的 `system` 紀錄會標出這個位置，接著的摘要以一筆帶 `isCompactSummary: true` 標記的 `user` 紀錄出現。它看起來像你發的訊息，但並不是。帶 `isMeta` 標記的紀錄也不是你發的。

## 子代理有自己的檔案

子代理的對話紀錄不在主檔案裡。它放在主檔案旁邊一個以工作階段命名的資料夾裡：

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

在較新的版本中，子代理完成後 `.meta.json` 會寫上 `"finished": true`。由工作流程啟動的子代理還要再深一層，在 `subagents/workflows/<run>/agent-*.jsonl` 裡，每次執行也會保留一個 `journal.jsonl`，它不是代理。帶 `isSidechain: true` 標記的紀錄屬於子代理，不屬於主代理：計算主代理的輪次時要略過它們。

要知道誰啟動了誰，就把主代理的 `tool_use` 呼叫（它下達的指示）和它收到的 `tool_result`（子代理的報告）對應起來。

## 即時狀態：~/.claude/sessions

對話紀錄告訴你發生過什麼。至於此刻正在發生什麼，Claude Code 會為每個執行中的程序保留一個小檔案：

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

代理工作時 `status` 是 `busy`，停在提示字元時是 `idle`，有選單開著時是 `waiting`。這就是「它在等我嗎？」的答案。終端機從 2.1.221 開始寫這個檔案，VS Code 面板、桌面應用程式和 Agent SDK 從 2.1.269 開始。有三個陷阱：

- **`waiting` 不一定是在提問。** `waitingFor` 會說明原因：`permission prompt` 和 `input needed` 是真正的請求，但 `dialog open` 表示是使用者自己開了一個對話框（`/model`、`/config`、`/resume`…）。把它當成 idle 處理，否則每次 `/model` 看起來都像代理在求救。
- **檔案比程序活得久。** 被終止的程序不會自己清理。在相信這個檔案之前，先確認 `pid` 是否還活著。
- **待處理的呼叫常常不在對話紀錄裡。** 選單開著時，它背後的工具呼叫可能還沒寫入。計畫核准（`ExitPlanMode`）要等回答之後才會寫入，工作階段的第一個問題也可能過一陣子才出現。計畫本身已經在磁碟上了，在 `~/.claude/plans/<name>.md`。

## 背景指令即時寫入暫存資料夾

在背景啟動的指令會在執行時把輸出即時寫入系統暫存資料夾底下的一個檔案：

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

在 macOS 上是 `/tmp/claude-501/…`。用 tail 跟著讀，就能即時看到一次測試或建置，而對話紀錄要到之後才會給出摘要。

## 沒有對話紀錄的時候

設定了 `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1` 時，工作階段會寫狀態檔，但不寫對話紀錄，並顯示「Transcript saving is off」。帶著繼承來的 `CLAUDE_CODE_CHILD_SESSION` 標記啟動的工作階段兩者都不寫。所以「沒有對話紀錄」不一定代表「沒有工作階段」。

## 對照一下 Codex

OpenAI 的 Codex 為每個對話串保留一個「rollout」檔案，依日期歸檔：`~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`。它的桌面應用程式之後會壓縮沒人再用的對話串（`.jsonl.zst`），對話串名稱則存在 `~/.codex/session_index.jsonl`。格式不同，但概念一樣：一份只會附加的日誌，不用詢問工具本身就能讀。

## 如果你要以這些檔案為基礎開發

- **只讀，絕不寫入。** 這些檔案屬於一個正在執行的程式。
- **增量讀取。** 記住上次讀到的位元組位移，只讀之後新增的內容，並把寫到一半的最後一行留到下一次。每秒重新解析一個 50 MB 的對話紀錄，是讓筆電風扇狂轉的最快方法。
- **容忍缺少的欄位。** 你終端機裡的 `claude` 可能比編輯器裡的那個舊好幾個月，而兩者寫的是同一個資料夾。
- **排除暫存資料夾。** 測試和腳本會在 `/tmp` 底下啟動用完即丟的工作階段，你很少會想在畫面上看到它們。

| 問題 | 答案在哪裡 |
|---|---|
| 它做完了嗎？ | 最後一則 assistant 訊息帶有 `stop_reason: "end_turn"`，而且狀態檔顯示 `idle` |
| 它在等我嗎？ | 狀態檔顯示 `waiting`，而且 `waitingFor` 不是 `dialog open` |
| 它卡住了嗎？ | 狀態是 `busy`，但對話紀錄或任務輸出好幾分鐘都沒有新內容 |
| 它在做什麼？ | 最後一個 `tool_use` 區塊、它的 `toolUseResult`，以及最新的 `TodoWrite` 清單 |
| 哪些子代理還在執行？ | 沒有 `"finished": true` 的 `subagents/*.meta.json` |

## 我用它做了什麼

以上就是 [Agent Standup](https://agent-standup.com) 讀取的全部內容。它把你電腦上的每個 Claude Code、Codex 和 Mistral Vibe 工作階段呈現成一場即時視訊通話：每個代理都是鏡頭前的一個角色，正在工作的那個會共享它的畫面（真實的指令輸出、diff 或測試執行），需要你的那個會舉手。它只讀取上面這些檔案，所以零 token，而且不管工作階段在哪裡啟動都能用。它免費，採用 MIT 授權：https://github.com/Atoll92/agent-standup

不用安裝任何東西就能試用（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`
