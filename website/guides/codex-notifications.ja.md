# Codex の通知：Codex が終わったとき、あなたを必要とするときに知る
description: Codex CLI がターンを終えたときや、あなたの承認を待っているときに通知を受け取る方法。tui.notifications、notify プログラム（コピーして使えるスクリプト付き）、そしてすべての Codex セッションを見渡す方法。

Codex はひとつのタスクに何分もかけることがあります。別のウィンドウに切り替えると、確認しに戻りすぎるか、何か尋ねるために止まってからずいぶん経って戻ってくるかのどちらかです。Codex にはこのための設定が 2 つあり、それぞれ別のケースをカバーします。このページでは両方を、コピーして使えるスクリプトとともに紹介し、さらに何も設定せずにすべての Codex セッションを一度に見守る方法も紹介します。

## 1. 組み込みのターミナル通知

Codex CLI は、動いているターミナルから自分で通知を送れます。`~/.codex/config.toml` に：

```
[tui]
notifications = true
```

公式の設定リファレンス（https://developers.openai.com/codex/config-reference）によると、これを制御するキーは 3 つです：

- **`tui.notifications`**：`true` でオンにするか、一部のイベントだけに絞るならリストにします。たとえば `["agent-turn-complete", "approval-requested"]` なら、ターンの終わりと、あなたの承認を待っているコマンドです。
- **`tui.notification_method`**：`auto`（デフォルト）、`osc9`、`bel`。`auto` では、ターミナルが対応していそうなら Codex は OSC 9 シーケンスを送り（一部のターミナルはこれをデスクトップ通知として表示します）、そうでなければターミナルのベルを鳴らします。
- **`tui.notification_condition`**：`unfocused`（デフォルト：ターミナルが前面にないときだけ）または `always`。

何も表示されない場合、おそらくターミナルが OSC 9 を無視しているか、ベルが無音になっています。`notification_method = "bel"` を試し、ターミナルのベルまたは「ビジュアルベル」の設定をオンにしてください。

## 2. `notify` で自分のプログラムを実行

どのターミナルでも本物のデスクトップ通知を出したい、音を鳴らしたい、スマホやチャットにメッセージを送りたいなら、Codex にあなたのプログラムを実行させられます。ユーザーレベルの `~/.codex/config.toml` に書きます（プロジェクト自身の `.codex/config.toml` にある `notify` は Codex に無視されます）：

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex はこれを引数 1 つで実行します。`type`、`thread-id`、`turn-id`、`cwd`、`input-messages`、`last-assistant-message` を持つ JSON オブジェクトです（https://developers.openai.com/codex/config-advanced）。現時点では、`notify` が発火するのはターンの終わりである `agent-turn-complete` だけで、コマンドがあなたの承認を待っているときには発火しません。そちらには上の `tui.notifications` を使ってください。

macOS と Linux 向けの小さなスクリプトです。Mac では何もインストールする必要がありません（`osascript` を使います。Linux では `notify-send`）：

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

macOS では、最初は通知が「Script Editor」（スクリプトエディタ）から届きます。表示されない場合は System Settings → Notifications（システム設定 → 通知）で許可してください。公式ページには、同じ考え方で `terminal-notifier` を使う例が Python、TypeScript、Go などで載っています。

## 3. すべての Codex セッションを一度に、設定なしで

通知が知らせてくれるのは、一度にひとつのセッションです。Codex のセッションを複数動かしている場合や、Codex と Claude Code を並べて使っている場合、Agent Standup はそれらすべてをライブのチーム通話としてまとめて見せます。誰が作業中か（どのコマンドを実行中か）、誰のターンが終わったか、そして各エージェントが実行したものの実際の出力。

![Codex のセッションを表示する Agent Standup：エージェントが失敗したテストと修正を画面共有している](../media/codex-poster.jpg)

- **設定することは何もありません。** Codex がもともと `~/.codex/sessions` に書き出しているファイル（CLI とデスクトップアプリ、圧縮されたセッションも含む）を読むだけで、そこに書き込むことはありません。hooks も、`config.toml` の変更も不要で、トークン消費はゼロです。
- **全セッションのボード**。Codex、Claude Code、Mistral Vibe をまたいで、あなたを待っているものから順に並びます。
- **VS Code では**、開いているフォルダのライブのカウントがステータスバーに表示され、チームがしばらく作業してから静かになると、やわらかいチャイムが鳴ります。
- **正直に言うと、限界もあります：** あなたの承認を待っている Codex のコマンドは、まだ「あなた待ち」とは表示されません（Claude Code と Mistral Vibe のセッションでは表示されます）。承認のためには `tui.notifications` をオンのままにしておいてください。

## 試してみる

- **VS Code または Cursor で：** 拡張機能ビューで「Agent Standup」を検索し、アクティビティバーから通話を開きます。
- **ターミナルで、何もインストールせずに**（Node 18 以降。Codex の圧縮されたセッションを読むには Node 22.15 以降）：`npx @double_geste/agent-standup@latest --open`。
- **デスクトップアプリとして**（macOS、Windows、Linux）：https://agent-standup.com から。

## よくある質問

**両方の設定が必要ですか？** OSC 9 の通知を表示するターミナルで作業しているなら、`tui.notifications` だけで十分です。それ以外のこと、つまり音、スマホ、チャットのチャンネル、ターミナルに依存しない通知が欲しいなら `notify` を追加してください。

**ターミナルが前面にあると何も起きないのはなぜですか？** `tui.notification_condition` のデフォルトが `unfocused` だからです。そのときでも通知を受け取るには `"always"` に設定してください。

**Agent Standup はセッションをどこかに送りますか？** いいえ。あなたのコンピューター上で読み、そこで表示します。プライバシーのページを参照してください：https://agent-standup.com/privacy/
