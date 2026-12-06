# 平行執行多個 Claude Code 工作階段
description: 如何同時執行多個 Claude Code 工作階段又不讓它們互相干擾（worktree、背景工作階段、agent teams），以及如何看出哪個工作階段需要你。

一個 Claude Code 工作階段已經很快了。同時開三、四個會更快，直到其中兩個改了同一個檔案，一個在權限請求上等了二十分鐘你都沒發現，而你的用量額度到午餐時就用完了。本頁根據官方文件，整理了 Claude Code 為平行執行工作階段提供的功能，以及如何同時掌握所有工作階段的狀況。

## 1. 讓每個工作階段有一份自己的程式碼：worktree

同一個資料夾裡的兩個工作階段會改同一批檔案，而 Claude Code 沒有鎖定機制來阻止這種情況。官方文件給出的做法是每個工作階段一個 git worktree：同一個儲存庫的一份獨立簽出，在自己的分支上（https://code.claude.com/docs/en/worktrees）。

```
claude --worktree feature-auth
```

- **`--worktree <name>`**（或 `-w`）會在儲存庫根目錄建立 `.claude/worktrees/<name>/`，放在新分支 `worktree-<name>` 上，並在那裡啟動工作階段。沒給名稱的話，Claude Code 會自己取一個。儲存庫裡至少要有一個提交。
- **要審查一個 pull request：** `claude --worktree "#1234"`（保留引號）。
- **你的 `.env` 和其他未追蹤的檔案**不在新的 worktree 裡。把它們列在儲存庫根目錄的 `.worktreeinclude` 檔案裡（語法和 `.gitignore` 相同），它們就會被複製進去。
- **清理：** 當你離開一個 worktree 沒有變更的工作階段時，它會連同分支一起被刪除；如果有變更，Claude Code 會問你要不要保留。
- **手動操作**，傳統做法也行：`git worktree add ../project-feature-a -b feature-a`，然後 `cd ../project-feature-a && claude`。

## 2. 啟動工作階段並在工作階段之間切換

- **Agent view**（`claude agents`，自 Claude Code 2.1.139 起的研究預覽版）把你的工作階段依 Needs input、Working 和 Completed 分組列出。`claude --bg "your prompt"` 在背景啟動一個工作階段；在工作階段裡用 `/bg` 把它送到背景；在某一列上按 Enter 會重新連回它（https://code.claude.com/docs/en/agent-view）。
- **桌面應用程式：** 側邊欄裡的 **+ New**（Cmd+N 或 Ctrl+N），用 Ctrl+Tab 切換，還有分割檢視可以並排看兩個工作階段（https://code.claude.com/docs/en/desktop）。
- **VS Code：** 從命令選擇區執行「Open in New Tab」，每個工作階段一個分頁。分頁上的藍點表示有權限請求在等待，橘點表示 Claude 在分頁隱藏時已經完成（https://code.claude.com/docs/en/vs-code）。
- **在終端機裡：** 每個工作階段一個終端機分頁或 tmux 窗格，各自在自己的 worktree 裡。

## 3. 在一個工作階段內平行：子代理和 agent teams

你不一定需要分開的工作階段。一個工作階段可以把工作交給**子代理**，它們平行執行，然後向這個工作階段回報。**Agent teams** 更進一步：由一個主工作階段協調的一組隊友，各自有自己的脈絡，還會互相傳訊息。這個功能還在實驗階段，預設關閉（設定 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`）；隊友會顯示在同一個終端機裡，或顯示在 tmux 或 iTerm2 的分割窗格裡（https://code.claude.com/docs/en/agent-teams）。隊友不會被放在個別的 worktree 裡：官方文件建議給每個隊友負責不同的檔案。

## 4. 留意你的用量

每個工作階段都算在同一個方案裡。Agent view 的頁面說得很直接：平行執行十個代理，消耗額度的速度大約是只執行一個時的十倍（https://code.claude.com/docs/en/agent-view）。先從兩、三個工作階段開始，留意你的 5 小時和每週額度，例行工作用小一點的模型。

## 5. 重新找到一個工作階段

- `claude --continue` 會重新開啟目前資料夾最近的工作階段；`claude --resume` 會開啟一個選擇器，在裡面按 **Ctrl+A** 顯示所有專案，按 **Ctrl+W** 顯示儲存庫的所有 worktree（https://code.claude.com/docs/en/sessions）。
- 啟動工作階段時就幫它命名，`claude -n auth-refactor`，或之後用 `/rename`：選擇器會好讀很多。
- 不要在兩個終端機裡同時恢復同一個工作階段：兩邊會寫入同一份對話紀錄。改用 `--fork-session` 複製一份。

## 6. 同時看到所有工作階段，以及哪個需要你

這正是 Claude Code 留給你自己處理的部分：隨時知道每個工作階段在做什麼、哪個在等你。Agent Standup 把你電腦上的每個 Claude Code 工作階段呈現成一場即時團隊通話，不管它是在哪裡啟動的（終端機、worktree、VS Code、桌面應用程式）。

![Agent Standup：一個工作階段裡的代理在工作、互相等待、已完成](../media/hero.jpg)

- **一個列出所有工作階段的看板，**依需要你處理的優先排序：需要你、換你了、工作中、等待子代理、閒置。
- **「需要你」，並附上問題。** 一個在等權限或等你回答問題的工作階段會被標出來，顯示它在問什麼、等了多久；在通話裡，一行紅字會指出另一個正在等你的工作階段。
- **頂端顯示你的方案額度：**你的 5 小時區段和每週區段已經用了多少，讀取自你電腦上既有的檔案。
- **在 VS Code 裡，**狀態列即時顯示計數，某個工作階段開始等你時會跳出通知。**在終端機裡，**`agent-standup-band` 外掛會在你的提示字元上方顯示一行，指出正在等你的工作階段。
- **Codex 和 Mistral Vibe 的工作階段也一樣，**在同一個看板上。
- **不用設定，零 token。** 它只讀取 Claude Code 本來就會寫在 `~/.claude/projects` 裡的工作階段檔案；沒有任何資料離開你的電腦。

## 試試看

- **在 VS Code 或 Cursor 裡：** 在擴充功能檢視中搜尋「Agent Standup」，然後從活動列開啟通話。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`。
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://agent-standup.com

## 常見問題

**應該同時執行幾個工作階段？** 官方文件沒有給出數字。真正的上限是你方案的額度和你自己的注意力：每個停下來問你問題的工作階段，都要等到你去看它才會繼續。

**worktree 能把一切都隔離開來嗎？** 不能。它們共用儲存庫的 `.git` 資料夾，所以分支和提交是共用的；儲存庫以外的任何東西（資料庫、連接埠、正在執行的開發伺服器）對所有工作階段來說仍然是同一個。

**用 agent view 有什麼不同？** Agent view 負責啟動和列出工作階段；Agent Standup 顯示它們內部在做什麼：誰在跑哪個指令、誰在等誰，以及共享畫面上的真實輸出。兩者搭配得很好。
