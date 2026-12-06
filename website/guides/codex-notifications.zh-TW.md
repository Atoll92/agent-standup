# Codex 通知：知道 Codex 什麼時候做完或需要你
description: Codex CLI 完成一輪或等你核准時收到通知：tui.notifications、notify 程式（附一個可以直接複製的腳本），以及一個能看到所有 Codex 工作階段的畫面。

Codex 可能在一個任務上連續工作好幾分鐘。你切到另一個視窗，結果不是回來查看得太頻繁，就是它早就停下來問你問題了，你很久之後才回來。Codex 有兩個相關設定，分別涵蓋不同的情況。本頁介紹這兩個設定，附上一個可以直接複製的腳本，以及一個完全不用設定就能同時查看所有 Codex 工作階段的方法。

## 1. 內建的終端機通知

Codex CLI 可以在它執行的終端機裡自己通知你。在 `~/.codex/config.toml` 裡：

```
[tui]
notifications = true
```

根據官方設定參考（https://developers.openai.com/codex/config-reference），由三個鍵控制：

- **`tui.notifications`**：設為 `true` 即開啟，或設為一個清單，只保留部分事件，例如 `["agent-turn-complete", "approval-requested"]`：一輪結束，以及一個指令在等你核准。
- **`tui.notification_method`**：`auto`（預設）、`osc9` 或 `bel`。在 `auto` 模式下，如果你的終端機看起來支援 OSC 9 序列，Codex 就送出它，有些終端機會把它顯示成桌面通知；否則就響終端機鈴聲。
- **`tui.notification_condition`**：`unfocused`（預設：只在終端機不在最前面時）或 `always`。

如果什麼都沒出現，可能是你的終端機忽略了 OSC 9，或鈴聲是靜音的：試試 `notification_method = "bel"`，並開啟終端機的鈴聲或「visual bell」設定。

## 2. 用 `notify` 執行你自己的程式

如果想在任何終端機裡都收到真正的桌面通知、聽到提示音，或把訊息傳到手機或聊天工具，Codex 可以執行你自己的程式。在使用者層級的 `~/.codex/config.toml` 裡（Codex 會忽略專案自己的 `.codex/config.toml` 裡的 `notify`）：

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex 執行它時會傳入一個引數：一個包含 `type`、`thread-id`、`turn-id`、`cwd`、`input-messages` 和 `last-assistant-message` 的 JSON 物件（https://developers.openai.com/codex/config-advanced）。目前 `notify` 只在 `agent-turn-complete`（一輪結束）時觸發，指令等你核准時不會觸發：這種情況請用上面的 `tui.notifications`。

一個適用於 macOS 和 Linux 的小腳本，在 Mac 上不用安裝任何東西（它用 `osascript`；在 Linux 上用 `notify-send`）：

```
#!/usr/bin/env python3
import json, platform, subprocess, sys

event = json.loads(sys.argv[1])
if event.get("type") != "agent-turn-complete":
    sys.exit(0)
title = "Codex is done"
text = (event.get("last-assistant-message") or "Turn complete")[:180]

if platform.system() == "Darwin":
    subprocess.run(["osascript", "-e", "on run argv",
                    "-e", "display notification (item 1 of argv) with title (item 2 of argv)",
                    "-e", "end run", text, title])
else:
    subprocess.run(["notify-send", title, text])
```

在 macOS 上，第一次的通知是從「Script Editor」（工序指令編寫程式）發出的：如果沒有出現，到 System Settings → Notifications（系統設定 → 通知）裡允許它。官方頁面用 `terminal-notifier` 實作了同樣的概念，有 Python、TypeScript、Go 等多個版本。

## 3. 同時查看所有 Codex 工作階段，不用設定

通知一次只告訴你一個工作階段的狀況。如果你同時執行好幾個 Codex 工作階段，或 Codex 和 Claude Code 一起用，Agent Standup 會把它們全部呈現成一場即時團隊通話：誰在工作（在跑哪個指令）、誰的這一輪已經結束，以及每個代理執行的真實輸出。

![Agent Standup 顯示一個 Codex 工作階段：代理共享畫面，呈現失敗的測試和修正](../media/codex-poster.jpg)

- **完全不用設定。** 它讀取 Codex 本來就會寫在 `~/.codex/sessions` 裡的檔案（CLI 和桌面應用程式都包括，壓縮過的工作階段也包括），從不往那裡寫入。不需要 hook，不用改 `config.toml`，零 token。
- **一個列出所有工作階段的看板**，在等你的排在最前面，Codex、Claude Code 和 Mistral Vibe 都在一起。
- **在 VS Code 裡**，狀態列即時顯示你開啟的資料夾的計數；團隊工作了一陣子後安靜下來時，會響起柔和的提示音。
- **老實說一個限制：** 一個在等你核准的 Codex 指令目前還不會顯示為「需要你」（Claude Code 和 Mistral Vibe 的工作階段會）。核准請求還是要靠開著 `tui.notifications`。

## 試試看

- **在 VS Code 或 Cursor 裡：** 在擴充功能檢視中搜尋「Agent Standup」，然後從活動列開啟通話。
- **在終端機裡，不用安裝任何東西**（Node 18 或更新版本；讀取 Codex 的壓縮工作階段需要 Node 22.15+）：`npx @double_geste/agent-standup@latest --open`。
- **作為桌面應用程式**，支援 macOS、Windows 和 Linux，下載位置：https://agent-standup.com

## 常見問題

**兩個設定都需要嗎？** 如果你用的終端機能顯示 OSC 9 通知，`tui.notifications` 就夠了。其他需求再加上 `notify`：提示音、手機、聊天頻道，或是不依賴終端機的通知。

**為什麼終端機在最前面時什麼都沒發生？** `tui.notification_condition` 預設是 `unfocused`。把它設為 `"always"`，這時也會通知你。

**Agent Standup 會把我的工作階段傳到別的地方嗎？** 不會。它在你的電腦上讀取工作階段，也在你的電腦上顯示。請參考隱私權頁面：https://agent-standup.com/privacy/
