# Claude Code 通知：做完或在等你時提醒你
description: Claude Code 完成工作或需要你授權時，收到桌面通知或提示音：內建設定、適用於 macOS、Linux 和 Windows 的 hook、通知沒出現時的排解方法，以及一個能看到所有工作階段的畫面。

你在另一個視窗時，Claude Code 停下來要求權限，或做完了一個耗時的任務。如果沒有任何提醒，它就一直停在那裡。Claude Code 有兩種方式通知你：一個內建設定，在部分終端機裡不用設定就能用；以及在任何地方都能用的 hook。本頁介紹這兩種方式、通知沒出現時該檢查什麼，以及如何同時盯著好幾個工作階段。

## 1. 內建設定

當 Claude Code 需要你、而你似乎不在終端機前時，它可以自己傳桌面通知。對應的是 `/config` 裡的 **Local notifications** 項目，或設定檔（例如 `~/.claude/settings.json`）裡的 `preferredNotifChannel` 鍵（https://code.claude.com/docs/en/settings-reference）：

| 值 | 作用 |
|---|---|
| `auto`（預設） | 在 iTerm2、Ghostty 和 Kitty 裡傳桌面通知；在其他終端機裡幾乎沒有或完全沒有效果 |
| `terminal_bell` | 在任何終端機裡響終端機鈴聲 |
| `iterm2` / `iterm2_with_bell` | iTerm2 通知，帶或不帶鈴聲 |
| `kitty` / `ghostty` | Kitty 或 Ghostty 通知 |
| `notifications_disabled` | 什麼都不做 |

例如：

```
{ "preferredNotifChannel": "terminal_bell" }
```

需要知道的幾件事（https://code.claude.com/docs/en/terminal-config）：

- **iTerm2** 要在它的設定裡開啟「Notification Center Alerts」和「Send escape sequence-generated alerts」之後才會顯示通知。
- **Apple 的「終端機」、VS Code 整合式終端機、Warp 以及大多數其他終端機**不會因為這個設定收到桌面通知。請改用 hook（下一節）或 `terminal_bell`。
- **透過 SSH 使用時**，在執行 Claude Code 的那台機器上明確設定通道（`iterm2`、`kitty` 或 `ghostty`）。

## 2. Hook：任何終端機、任何系統都能收到通知

Hook 會在 Claude Code 的事件發生時執行你自己的指令（https://code.claude.com/docs/en/hooks）。這裡有兩個比較重要：

- **`Notification`** 在 Claude Code 需要你注意時觸發。它的 `permission_prompt` 類型在一個權限請求等了大約六秒後觸發；`idle_prompt` 在 Claude 大約一分鐘前已經完成、而你之後都沒有輸入時觸發。
- **`Stop`** 在主代理每次回應完畢時觸發（你中斷它時不會觸發）。

在 macOS 上，寫在 `~/.claude/settings.json` 裡，需要你時傳一則通知，完成時再傳一則：

```
{
  "hooks": {
    "Notification": [
      { "matcher": "", "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs you\" with title \"Claude Code\"'" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code is done\" with title \"Claude Code\"'" } ] }
    ]
  }
}
```

- **Linux：** 把指令換成 `notify-send 'Claude Code' 'Claude Code needs you'`（需要一個通知常駐程式；在 Debian 或 Ubuntu 上，安裝 `libnotify-bin`）。
- **在 macOS 上改用音效：** `afplay /System/Library/Sounds/Glass.aiff`。
- **Windows：** 官方文件提供了一個會跳出訊息方塊的 PowerShell 指令：https://code.claude.com/docs/en/hooks-guide
- **「完成」通知太多？** `Stop` 每次回應後都會觸發，就算你正看著也一樣。把它拿掉，只留 `Notification`：它的 `idle_prompt` 類型會在 Claude 已經完成一分鐘、而你還沒回來時提醒你。
- **只要權限請求的通知：** 把 `""` 換成 `"matcher": "permission_prompt"`。

## 通知沒有作用？

- **macOS 上用 `osascript` 時：** 通知是從 Script Editor（工序指令編寫程式）發出的。如果它沒有權限，指令會無聲無息地失敗。到 System Settings → Notifications → Script Editor（系統設定 → 通知 → 工序指令編寫程式）裡允許它。
- **內建設定什麼都沒顯示：** 檢查系統設定裡是否允許你的終端機應用程式本身傳送通知。
- **在 tmux 裡：** 預設情況下通知到不了外層的終端機。在 `~/.tmux.conf` 裡加上 `set -g allow-passthrough on`，執行 `tmux source-file ~/.tmux.conf`，然後重新啟動 Claude Code。
- **透過 SSH 使用 Linux、在容器裡或在伺服器上：** `notify-send` 沒有桌面可以顯示。改成在 hook 裡把訊息傳到別的地方（聊天 webhook、手機推播服務）。
- **在 VS Code 擴充功能裡：** 工作階段分頁上的藍點表示有權限請求待處理，橘點表示 Claude 在分頁隱藏時已經完成；工作階段清單可以依 Needs input 篩選（https://code.claude.com/docs/en/vs-code）。

## 3. 多個工作階段：一眼看出哪個需要你

Hook 對單一工作階段來說很完美。可是當三、四個工作階段在不同資料夾裡同時執行時，一堆一模一樣的通知沒辦法告訴你是哪個工作階段在問什麼。Agent Standup 把你電腦上的每個 Claude Code 工作階段呈現成一場即時團隊通話，需要你的排在最前面。

![Agent Standup：主代理在等一個子代理，另一個在工作，兩個已完成](../media/hero.jpg)

- **「需要你」，並附上問題。** 一個在等權限或等你回答問題的工作階段會被標成紅色，顯示它在問什麼、等了多久，在通話裡、在所有工作階段的看板上、在 VS Code 狀態列裡都看得到。
- **在 VS Code 裡**，當你工作區裡的某個工作階段開始等你時，會跳出一則附有 **前往工作階段** 按鈕的通知，每次等待只跳一次。
- **用耳朵聽：** 代理問你問題時，會響起清脆的兩聲叮；整個團隊完成時，會響起柔和的提示音。
- **在終端機裡：** 免費的 `agent-standup-band` 外掛會在你的 Claude Code 提示字元上方加一行，指出正在等你的另一個工作階段。
- **不需要 hook，不需要設定，零 token。** 它只讀取 Claude Code 本來就會寫在 `~/.claude` 裡的檔案，沒有任何資料離開你的電腦。它也能顯示 Codex 和 Mistral Vibe 的工作階段。

## 試試看

- **在 VS Code 或 Cursor 裡：** 在擴充功能檢視中搜尋「Agent Standup」，然後從活動列開啟通話。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本）：`npx @double_geste/agent-standup@latest --open`。
- **在 Claude Code 裡：** 用 `/plugin install agent-standup-band --marketplace Atoll92/agent-standup` 安裝提示字元上方的那一行。
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://agent-standup.com

## 常見問題

**為什麼通知會晚幾秒才來？** 這是刻意的：Claude Code 在權限請求上會等大約六秒，在完成後會等大約一分鐘，這樣你就不會為了一件你正看著的事收到通知。

**能在手機上收到嗎？** Hook 能把訊息傳到任何指令能傳到的地方：聊天 webhook 或推播通知服務。Claude Code 的 Remote Control 也有手機推播通知：https://code.claude.com/docs/en/remote-control

**Agent Standup 能取代 hook 嗎？** 不能，兩者是搭配使用的。Hook 告訴你某一個事件；Agent Standup 在同一個地方顯示你所有工作階段在做什麼、每個工作階段在問什麼。
