# Cursor Agent CLI セッションビューアー
description: Cursor Agent CLI のセッションとサブエージェントを、ライブの通話として追いかけ、リプレイできます。ツール呼び出し、あなたの返事を待つ質問、各ターンの終わりまで。無料、ローカル、トークン消費ゼロ。

ターミナルで動く Cursor のコーディングエージェントである Cursor Agent CLI（`agent` または `cursor-agent` コマンド）は、すべてのチャットのトランスクリプトをディスクに書き出します。Agent Standup はそのトランスクリプトを読み込み、Cursor の各セッションをライブの通話として見せます。あなたが入力したこと、エージェントが話すこと、エージェントが行う各ツール呼び出し、そしてメインエージェントから任されたタスクを持って通話に参加するサブエージェント。Cursor のセッションは、Claude Code、Codex、Mistral Vibe、Antigravity のセッションと並んで表示されます。

## 見えるもの

- **各ツール呼び出し：** 実行するコマンド、読んだり編集したりするファイル、検索、そしてあなたへの質問。
- **サブエージェント：** メインエージェントが始める各 Task は、受けた指示を持って、独自のキャラクターとして通話に参加します。サブエージェントがフォアグラウンドで作業している間、メインエージェントはその完了を待っている状態で表示されます。
- **Cursor があなたを必要としているとき：** あなたへの質問で止まっているセッションは「あなた待ち」と表示されます。答えるか、質問を閉じれば、その表示は消えます。
- **各ターンの終わり**。終わったセッションは終わったものとして表示されます。
- **Cursor がチャットに付けたタイトル**と、実行しているフォルダ。
- **全セッションのボード**：Cursor、Claude Code、Codex、Mistral Vibe、Antigravity をまとめて。
- 過去の Cursor セッションの**リプレイ**。

表示されないもの：各ツール呼び出しの出力（Cursor がトランスクリプトに書き込まないため）、画像、トークンの合計。

## Cursor がセッションを保存する場所

すべて `~/.cursor`（または `$CURSOR_DATA_DIR`）の下にあります：

- **トランスクリプト**：チャットごとに 1 つ、`projects/<folder>/agent-transcripts/<id>/<id>.jsonl` にあり、サブエージェント自身のトランスクリプトはその横の `subagents/` フォルダにあります。
- **各チャットのタイトルとフォルダ**：`chats/<hash>/<id>/meta.json` にあります。

Agent Standup はこれらのファイルを読むだけで、長いトランスクリプトは更新のたびに全部を読み直すのではなく、少しずつ読み込みます。Cursor のフォルダに書き込むことはなく、セッションを表示するためにモデルを呼び出すこともありません。トークン消費はゼロで、何もマシンの外に出ません。

対象は Cursor Agent CLI と、同じトランスクリプトを使う Agents Window のチャットです。Cursor のエディターのチャットは別の方法で保存されており、読み込まれません。

## 試してみる

- **VS Code、Cursor、Windsurf で：** 拡張機能ビューで「Agent Standup」を検索します。
- **ターミナルで、何もインストールせずに**（Node 18 以降）：`npx @double_geste/agent-standup@latest --open`
- **デスクトップアプリとして**（macOS、Windows、Linux）：https://agent-standup.com から。

Cursor のセッションを対象から外すには、VS Code では設定 `agentStandup.cursor`、コマンドラインでは `--cursor off` を使います。Cursor がファイルを別の場所に保存している場合は、`--cursor /path/to/cursor-home` で Agent Standup にそのフォルダを指定します。

## よくある質問

**Cursor のリクエストを消費しますか？** いいえ。ディスクにすでにあるファイルを読むだけです。

**Cursor の中の Agent Standup 拡張機能と同じものですか？** いいえ、別のものです。拡張機能は VS Code と同じように Open VSX から Cursor にインストールでき、コンピューター上のすべてのセッションを表示します。Cursor Agent CLI のセッションを読み込むのは別の機能で、アプリがどこで動いていてもデフォルトでオンです。

**オープンソースですか？** はい、MIT ライセンスです：https://github.com/Atoll92/agent-standup 。Anysphere や Cursor とは関係ありません。
