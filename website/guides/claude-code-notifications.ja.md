# Claude Code の通知：終わったとき、あなたを待っているときに知らせる
description: Claude Code が作業を終えたときや許可を求めたときに、デスクトップ通知や音で知らせてもらう方法。組み込みの設定、macOS・Linux・Windows 向けの hooks、何も表示されないときの対処法、そしてすべてのセッションを見渡す方法。

あなたが別のウィンドウにいる間に、Claude Code が止まって許可を求めたり、長いタスクを終えたりします。何も知らせてくれなければ、そのまま待ち続けます。Claude Code にはあなたに知らせる方法が 2 つあります。一部のターミナルでは設定なしで動く組み込みの設定と、どこでも動く hooks です。このページでは両方と、通知が出ないときに確認すること、そして複数のセッションを同時に見守る方法を紹介します。

## 1. 組み込みの設定

Claude Code は、あなたを必要としていて、あなたがターミナルから離れているように見えるとき、自分でデスクトップ通知を送れます。`/config` の **Local notifications** 項目、または `~/.claude/settings.json` などの設定ファイルの `preferredNotifChannel` キーです（https://code.claude.com/docs/en/settings-reference）：

| 値 | 何をするか |
|---|---|
| `auto`（デフォルト） | iTerm2、Ghostty、Kitty ではデスクトップ通知。ほかのターミナルではほとんど、あるいはまったく何も出ない |
| `terminal_bell` | どのターミナルでもターミナルのベルを鳴らす |
| `iterm2` / `iterm2_with_bell` | iTerm2 の通知、ベルあり・なし |
| `kitty` / `ghostty` | Kitty または Ghostty の通知 |
| `notifications_disabled` | 何もしない |

たとえば：

```
{ "preferredNotifChannel": "terminal_bell" }
```

知っておくこと（https://code.claude.com/docs/en/terminal-config）：

- **iTerm2** は、設定で「Notification Center Alerts」と「Send escape sequence-generated alerts」をオンにしないと通知を表示しません。
- **Apple のターミナル、VS Code の統合ターミナル、Warp、その他ほとんど**では、この設定ではデスクトップ通知が出ません。hook（次のセクション）か `terminal_bell` を使ってください。
- **SSH 越し**では、Claude Code を動かしているマシンでチャンネル（`iterm2`、`kitty`、`ghostty`）を明示的に設定します。

## 2. Hooks：どのターミナルでも、どのシステムでも通知

Hooks は、Claude Code のイベントに合わせてあなたのコマンドを実行します（https://code.claude.com/docs/en/hooks）。ここで重要なのは 2 つです：

- **`Notification`** は、Claude Code があなたの注意を引きたいときに発火します。`permission_prompt` タイプは許可が約 6 秒待たされたときに、`idle_prompt` は Claude が約 1 分前に終わってからあなたが何も入力していないときに発火します。
- **`Stop`** は、メインエージェントが応答を終えるたびに発火します（あなたが中断したときは発火しません）。

macOS で `~/.claude/settings.json` に書く例。あなたを必要とするときと、終わったときにそれぞれ通知します：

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

- **Linux：** コマンドに `notify-send 'Claude Code' 'Claude Code needs you'` を使います（通知デーモンが必要です。Debian や Ubuntu では `libnotify-bin` をインストールしてください）。
- **macOS で通知の代わりに音を鳴らす：** `afplay /System/Library/Sounds/Glass.aiff`。
- **Windows：** ドキュメントに、メッセージボックスを開く PowerShell コマンドが載っています：https://code.claude.com/docs/en/hooks-guide
- **「終わった」通知が多すぎる？** `Stop` は、あなたが見ているときでも、毎回の回答のあとに発火します。これを外して `Notification` を残しましょう。その `idle_prompt` タイプが、Claude が終わってから 1 分経ってもあなたが戻ってこないときに知らせてくれます。
- **許可だけ知りたい：** `""` の代わりに `"matcher": "permission_prompt"` と書きます。

## 通知が出ないときは

- **macOS で `osascript` を使っている場合：** 通知はスクリプトエディタから届きます。許可がないと、コマンドは何も言わずに失敗します。System Settings → Notifications → Script Editor（システム設定 → 通知 → スクリプトエディタ）で許可してください。
- **組み込みの設定で何も出ない：** システム設定で、ターミナルアプリ自体に通知の送信が許可されているか確認してください。
- **tmux の中：** デフォルトでは、通知は外側のターミナルまで届きません。`~/.tmux.conf` に `set -g allow-passthrough on` を追加し、`tmux source-file ~/.tmux.conf` を実行してから、Claude Code を再起動してください。
- **SSH 越しの Linux、コンテナ、サーバー：** `notify-send` には表示先のデスクトップがありません。代わりに hook からメッセージを別の場所（チャットの webhook、スマホの通知サービス）へ送ってください。
- **VS Code 拡張機能では：** セッションのタブにある青い点は許可が保留中であること、オレンジの点はタブが隠れている間に Claude が終わったことを示します。セッション一覧は Needs input で絞り込めます（https://code.claude.com/docs/en/vs-code）。

## 3. 複数のセッション：どれがあなたを必要としているか、ひと目で

Hooks はセッションが 1 つなら完璧です。別々のフォルダで 3 つ、4 つと動いていると、同じ通知が山積みになっても、どのセッションが何を求めているのかわかりません。Agent Standup は、コンピューター上のすべての Claude Code セッションを、あなたを必要としているものを先頭にして、ライブのチーム通話として見せます。

![Agent Standup：メインエージェントがサブエージェントを待ち、別のエージェントが作業中、2 体は完了](../media/hero.jpg)

- **「あなた待ち」を、その質問と一緒に。** 許可や質問を待っているセッションは赤く表示され、何を求めているか、どれくらい待っているかが、通話の中、全セッションのボード、VS Code のステータスバーに出ます。
- **VS Code では**、ワークスペースのセッションがあなたを待ち始めたときに、**セッションへ移動**（Go to session）ボタン付きの通知が、待ちが発生するたびに 1 回だけ出ます。
- **耳で：** エージェントが何か尋ねるときは鋭いダブルの「ディン」、チームの作業が終わったときはやわらかいチャイム。
- **ターミナルで：** 無料の `agent-standup-band` プラグインが、あなたを待っているほかのセッションの名前を、Claude Code のプロンプトの上に 1 行で表示します。
- **hooks なし、設定なし、トークン消費ゼロ。** Claude Code がもともと `~/.claude` に書き出しているファイルを読むだけで、何もコンピューターの外に出ません。Codex と Mistral Vibe のセッションも表示します。

## 試してみる

- **VS Code または Cursor で：** 拡張機能ビューで「Agent Standup」を検索し、アクティビティバーから通話を開きます。
- **ターミナルで、何もインストールせずに**（Node 18 以降）：`npx @double_geste/agent-standup@latest --open`。
- **Claude Code の中で：** プロンプトの上の 1 行が欲しいなら `/plugin install agent-standup-band --marketplace Atoll92/agent-standup`。
- **デスクトップアプリとして**（macOS、Windows、Linux）：https://agent-standup.com から。

## よくある質問

**なぜ通知が数秒遅れて届くのですか？** わざとです。Claude Code は、許可については約 6 秒、終わったあとは約 1 分待ちます。すでに見ているものについて通知されないようにするためです。

**スマホで受け取れますか？** hook は、コマンドで送れる場所ならどこにでもメッセージを送れます。チャットの webhook やプッシュ通知サービスなどです。Claude Code の Remote Control にもモバイルのプッシュ通知があります：https://code.claude.com/docs/en/remote-control

**Agent Standup は hooks の代わりになりますか？** いいえ、組み合わせて使います。Hooks は 1 つのイベントを知らせ、Agent Standup はすべてのセッションが何をしていて、それぞれが何を求めているかを 1 か所で見せます。
