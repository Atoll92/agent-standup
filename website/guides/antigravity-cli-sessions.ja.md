# Antigravity CLI セッションビューアー
description: Antigravity CLI（agy）のセッションとサブエージェントを、ライブの通話として追いかけ、リプレイできます。コマンドとその出力、書かれていく途中の回答、許可の確認まで。無料、ローカル、トークン消費ゼロ。

Google のターミナル向けコーディングエージェントである Antigravity CLI（`agy` コマンド）は、すべての会話の完全な記録をディスクに残します。記録はトランスクリプトと 2 つの SQLite データベースに分かれています。Agent Standup はそれらを読み込み、Antigravity の各セッションをライブの通話として見せます。あなたが入力したこと、エージェントが話すこと、実際の出力つきのすべてのコマンド、変更されるファイル、そして agy が与えた役割で通話に参加するサブエージェント。Antigravity のセッションは、Claude Code、Codex、Mistral Vibe のセッションと並んで表示されます。

## 見えるもの

- **すべてのコマンドとツール呼び出しとその実際の出力**、終了コード、そして失敗したかどうか。
- **書かれていく途中の回答：** agy が長い回答を書いている間、回答は 1 行ずつページのように共有画面を埋めていき、音声は最初に書き終わった段落から読み上げられます。それより前は、メインエージェントの吹き出しが推論を 1 文ずつ見せます。
- **読み込み・作成・変更したファイル**と、ToDo リスト。
- **サブエージェント**。それぞれが受けた指示と返したメッセージを持って通話に参加します。
- **agy があなたを必要としているとき：** 許可の確認が開いたままのセッションは「あなた待ち」と表示されます。agy がその確認を書き残しているからです。ターンは終わったものの、コマンドがまだバックグラウンドで動いている、あるいはサブエージェントがまだ作業しているセッションは、待機中と表示されます。
- **モデルとトークン**、そしてエージェントの心の声としての推論。
- **全セッションのボード**：Antigravity、Claude Code、Codex、Mistral Vibe をまとめて。
- 過去の Antigravity セッションの**リプレイ**。

## agy がセッションを保存する場所

すべて `~/.gemini/antigravity-cli` にあります：

- **トランスクリプト**：会話ごとに 1 つ、`brain/<id>/.system_generated/logs/` にあります。Agent Standup は `transcript_full.jsonl` を読みます。隣にある短い `transcript.jsonl` は長いフィールドをすべて両端だけに切り詰めるので、長い回答やコマンド出力の真ん中が失われるからです。
- **サブエージェント**：`brain/<id>/.system_generated/subagents/` にあり、それぞれが独立した会話です。
- **2 つの SQLite データベース：** 各会話のタイトル、フォルダ、実行状態は `conversation_summaries.db` に、開いたままの許可の確認と書きかけの回答は `conversations/<id>.db` にあります。

Agent Standup はこれらのファイルを読むだけです。データベースは Node 自身の `node:sqlite`（Node 22.13 以降。VS Code とデスクトップアプリには入っています）で読み取り専用として開かれ、その開き方はファイルを何も残しません。古い Node では、開いたままの確認や書きかけの回答は出ませんが、どのセッションもトランスクリプトから表示されます。agy のフォルダに書き込むことはなく、セッションを表示するためにモデルを呼び出すこともありません。トークン消費はゼロで、何もマシンの外に出ません。

まだ表示されないもの：会話を別の方法で保存する Antigravity IDE と、バックグラウンドで動かしたままのコマンドのライブ出力。

## 試してみる

- **VS Code、Cursor、Windsurf で：** 拡張機能ビューで「Agent Standup」を検索します。
- **ターミナルで、何もインストールせずに**（Node 18 以降）：`npx @double_geste/agent-standup@latest --open`
- **デスクトップアプリとして**（macOS、Windows、Linux）：https://agent-standup.com から。

Antigravity を対象から外すには、VS Code では設定 `agentStandup.antigravity`、コマンドラインでは `--antigravity off` を使います。agy がファイルを別の場所に保存している場合は、`--antigravity /path/to/antigravity-cli` で Agent Standup にそのフォルダを指定します。

## よくある質問

**Gemini の使用枠を消費しますか？** いいえ。ディスクにすでにあるファイルを読むだけです。

**Claude Code のセッションから Antigravity にセカンドオピニオンを求められますか？** はい：`agent-standup ask "QUESTION" --with agy` は、あなたの質問について agy を読み取り専用で実行します。その回答は、質問したセッションのサブエージェントとして通話に参加します。

**オープンソースですか？** はい、MIT ライセンスです：https://github.com/Atoll92/agent-standup 。Google とは関係ありません。
