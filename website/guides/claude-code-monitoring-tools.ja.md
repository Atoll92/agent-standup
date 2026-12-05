# Claude Code エージェントを見守るツールの比較
description: Claude Code の agent view、Agent Standup、Claude Squad、CCManager、Conductor、Nimbalyst、Vibe Kanban、opcode、ccusage など。どれがセッションを見守り、どれがセッションを動かし、どれがコストを追うのか、そしてどれが合うのか。

Claude Code のセッションを 2 つ以上動かし始めると、難しいのは、どれが作業中で、どれが止まっていて、どれが 20 分前からあなたの返事を待っているのかを把握することです。助けになるツールは今やたくさんありますが、やっていることはまったく違います。ほとんどはエージェントを**起動して操作する**ツールです（tmux、git worktree、コンテナの中で）。自分で始めたセッションを**見守るだけ**のものはわずかです。ほかに、状態ではなく**使用量とコスト**を追うものもあります。このページでは、2026 年 12 月時点で、各プロジェクト自身のドキュメントをもとに、実際に何をするかで分類しています。

開示：このページは、下のツールのひとつである Agent Standup の作者が書いています。自分たちのものも含め、どのツールもそれぞれのドキュメントに書かれているとおりに説明するよう努めました。

## ひと目で比較

| ツール | 何をするか | エージェントを起動する？ | 対応エージェント | 形態 | 価格 |
|---|---|---|---|---|---|
| Claude Code agent view | バックグラウンドセッションの組み込み一覧：入力待ち、作業中、完了、失敗 | はい | Claude Code | ターミナル | 込み |
| Agent Standup | すべてのセッションをライブのビデオ通話に：誰が作業中か、誰が誰を待っているか、誰があなたを必要としているか | いいえ、見守るだけ | Claude Code、Codex、Mistral Vibe、Antigravity CLI、Cowork | VS Code、ターミナル、デスクトップアプリ | 無料、MIT |
| Claude Squad | 複数のエージェントを、それぞれ tmux と専用の worktree で動かす | はい | Claude Code、Codex、Gemini、Aider、OpenCode、Amp | ターミナル（tmux） | 無料、AGPL-3.0 |
| CCManager | worktree をまたぐセッションマネージャー、busy / waiting / idle の状態つき | はい | Claude Code、Codex、Gemini CLI、Copilot CLI、Cursor など | ターミナル | 無料、MIT |
| Agent Deck | tmux ベースのセッション、working / waiting / done の状態とコスト表示つき | はい | Claude Code、Codex、Gemini、Antigravity CLI、OpenCode | ターミナルと Web | 無料、MIT |
| Conductor | 分離されたワークスペースで並列エージェントを動かす Mac アプリ、差分レビューつき | はい | Claude Code、Codex、Cursor、OpenCode など | macOS アプリ | 無料枠と有料プラン |
| Nimbalyst（旧 Crystal） | セッションのカンバンを備えたワークスペース：アクティブ、待機中、完了 | はい | Claude Code、Codex | デスクトップと iOS | 個人は無料 |
| Vibe Kanban | エージェントが実行するタスクのカンバン、差分とプレビューつき | はい | Claude Code、Codex、Gemini、Copilot、Amp など | ローカル Web アプリ | 無料、Apache-2.0 |
| opcode（旧 Claudia） | Claude Code のデスクトップ GUI：プロジェクト、セッション、使用量 | はい | Claude Code | デスクトップアプリ | 無料、AGPL-3.0 |
| CloudCLI（Claude Code UI） | セッションを見つけてチャットできる Web UI | はい | Claude Code、Codex、Cursor CLI、OpenCode | Web、スマホ対応 | セルフホストは無料、クラウドは有料 |
| Happy | CLI をラップするモバイルクライアント、プッシュ通知つき | はい | Claude Code、Codex など | iOS、Android、Web | 無料、MIT |
| ccusage | ローカルファイルから使用量とコストをレポート、5 時間ブロックをライブ表示 | いいえ、見守るだけ | Claude Code、Codex ほか多数 | ターミナル | 無料、MIT |
| Claude Code Usage Monitor | トークン、コスト、消費ペースをプランの上限と比べてライブ表示 | いいえ、見守るだけ | Claude Code | ターミナル | 無料、MIT |

## Claude Code に組み込みの機能

**Agent view**（`claude agents`、リサーチプレビュー：https://code.claude.com/docs/en/agent-view）は、`claude --bg` や `/bg` で送り出したバックグラウンドセッションを、入力待ち、作業中、完了、失敗に分けて一覧にします。セッションの出力をのぞくことができ、入力待ちのセッション数をターミナルのタブに表示し、ステータスバー向けに `--json` もあります。対象は、これを通して始めた Claude Code セッションです。

**Remote Control**（https://code.claude.com/docs/en/remote-control）を使うと、有料プランでは、ローカルのセッションを claude.ai や Claude モバイルアプリから続けられます。

**Hooks** を使えば、セッションが終わったときや許可を求めたときに、デスクトップ通知や音で知らせてもらえます。[Claude Code の通知](https://agent-standup.com/claude-code-notifications/)のガイドを参照してください。

## 見守るだけのツール

これらはエージェントがもともと書き出しているファイルを読むだけで、エージェントを起動したり、止めたり、指示したりはしません。ターミナル、VS Code、デスクトップアプリなど、どこで始めたセッションにも使えます。

- **Agent Standup**（https://agent-standup.com）は、コンピューター上のすべてのセッションを、描かれたキャラクターによるライブのチーム通話として見せます。メインエージェントと各サブエージェント、誰が作業中か、誰がほかのエージェントを待っているか、誰があなたを必要としているか。共有画面には実際のコマンド、出力、ファイル編集が映り、VS Code ではセッションがあなたの返事を待つとステータスバーの数字が赤くなります。Claude Code、Codex、Mistral Vibe、Antigravity CLI、Cowork を並べて扱い、デフォルトでは何も送信せず、トークンも消費しません。エージェントを実行したり操作したりはせず、コスト管理ツールでもありません。
- **ccusage**（https://github.com/ccusage/ccusage）は、ローカルファイルからトークン使用量とコストを日・週・月・セッションごとにレポートし、現在の 5 時間ブロックのライブ表示とステータスラインもあります。1 日 1 回匿名の ping を送りますが、オフにできます。
- **Claude Code Usage Monitor**（https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor）は、トークン、コスト、消費ペースをターミナルにライブ表示し、5 時間の上限に達する時刻を予測します。
- **CCSeva**（https://github.com/Iamshankhadeep/ccseva）は、Claude Code のトークン使用量を macOS のメニューバーに表示します。

## エージェントを代わりに動かすツール

これらは各エージェントを自分で起動します。並列のセッションが同じファイルを編集しないよう、たいていはそれぞれ専用の git worktree で動かし、自分が管理しているのでその状態を表示できます。外で始めたセッションは表示されないか、一部しか表示されません。

- **Claude Squad**（https://github.com/smtg-ai/claude-squad）：tmux の上で動くターミナル UI。エージェントごとに worktree を 1 つ持ち、それぞれのプレビューと差分を表示します。
- **CCManager**（https://github.com/kbwo/ccmanager）：各セッションに busy、waiting、idle の印をつけるターミナルのセッションマネージャー。状態が変わったときにコマンド（たとえばデスクトップ通知）を実行できます。
- **Agent Deck**（https://github.com/asheshgoplani/agent-deck）：tmux ベースで、working、waiting、done の状態、コストのダッシュボード、Web ビューがあります。
- **Conductor**（https://conductor.build）：クローズドソースの Mac アプリ。分離されたワークスペースでエージェントを動かし、その差分をレビューしてマージできます。
- **Nimbalyst**（https://nimbalyst.com）、Crystal の後継：セッションのカンバンを備えたデスクトップのワークスペースと iOS アプリ。
- **Vibe Kanban**（https://github.com/BloopAI/vibe-kanban）：ボード上のタスクを、それぞれエージェントが専用のワークスペースで実行します。開発元の会社は 2026 年 4 月に閉鎖し、プロジェクトはコミュニティが保守するオープンソースとして続いています。
- **opcode**（https://github.com/winfunc/opcode）、旧 Claudia：Claude Code のプロジェクトとセッションを閲覧し、カスタムエージェントを実行し、使用量を確認できるデスクトップアプリ。
- **CloudCLI**（https://github.com/siteboon/claudecodeui）：スマホからも使える Web UI。セッションを見つけ出し、チャットしたり、ファイルを閲覧したり、シェルを開いたりできます。
- **Happy**（https://github.com/slopus/happy）：`happy claude` でセッションを始め、スマホから追いかけられます。エンドツーエンド暗号化で、プッシュ通知つき。

## どれが合うか

- **バックグラウンドの作業を Claude Code に管理してほしい：** まずは組み込みの agent view から。
- **別々の worktree で並列エージェントを、セットアップ込みで動かしたい：** ターミナルなら Claude Squad か CCManager、アプリなら Conductor か Nimbalyst。
- **セッションはもう自分のやり方で動かしていて、ツールをまたいで全部をライブで見たい：** Agent Standup。
- **いくらかかっているか、いつ上限に達するかを知りたい：** ccusage か Claude Code Usage Monitor。
- **デスクを離れている：** Remote Control か Happy。

見守るツールと管理するツールは併用できます。マネージャーが始めたセッションも同じコンピューター上の普通の Claude Code や Codex のセッションなので、Agent Standup はほかのセッションと同じように読み込みます。

## Agent Standup を試す

- **VS Code または Cursor で：** 拡張機能ビューで「Agent Standup」を検索し、アクティビティバーから通話を開きます。
- **ターミナルで、何もインストールせずに**（Node 18 以降）：`npx @double_geste/agent-standup@latest --open`。ブラウザで開き、まだセッションがなければデモが流れます。
- **デスクトップアプリとして**（macOS、Windows、Linux）：https://github.com/Atoll92/agent-standup/releases/latest から

## よくある質問

**Claude Code のすべてのセッションをまとめて見るダッシュボードはありますか？** Claude Code の agent view は、自分が始めたバックグラウンドセッションを一覧にします。ターミナルや VS Code で始めたものも含め、コンピューター上のすべてのセッションを、Codex や Mistral Vibe のセッションと並べて見たいなら、Agent Standup のような見守るツールを使ってください。

**Claude Code のセッションが自分を待っていることは、どうすればわかりますか？** Notification フックならデスクトップ通知が届き、agent view は入力待ちのセッションをまとめて表示し、Agent Standup はあなたを通話に呼び、VS Code のステータスバーの数字が赤くなります。コピーできるフックは[通知のガイド](https://agent-standup.com/claude-code-notifications/)にあります。

**これらのツールはトークンを消費しますか？** 上の見守るツールはローカルファイルを読むだけで、まったく消費しません。マネージャーはエージェントを自分で動かすので、エージェント自身の使用量はいつもどおりカウントされます。
