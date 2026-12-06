# Was Claude Code während der Arbeit auf die Festplatte schreibt
description: Wo Claude Code seine Transkripte, Subagenten, den Live-Status und die Ausgabe von Hintergrundbefehlen ablegt, und wie du daran erkennst, ob ein Agent fertig ist, feststeckt oder auf dich wartet.

Ich wollte drei Antworten über meine Coding-Agenten, ohne den ganzen Tag Tabs zu wechseln: Ist er fertig, steckt er fest, wartet er auf mich? Claude Code bietet dafür keine API, braucht aber auch keine: Es schreibt ohnehin alles, was es tut, laufend auf die Festplatte. Das hier sind meine Notizen aus ein paar Monaten Lesen dieser Dateien, für alle, die darauf aufbauen wollen. Alles unten wurde an echten Sitzungen geprüft, von Claude Code 2.1.59 bis 2.1.310. Nichts davon ist eine dokumentierte Schnittstelle, rechne also damit, dass es sich ändert.

## Das Transkript: eine JSON-Zeile pro Ereignis

Jede Sitzung ist eine Datei:

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` ist das Verzeichnis, in dem die Sitzung gestartet wurde, wobei jedes Zeichen, das kein Buchstabe und keine Ziffer ist, zu `-` wird. Aus `/Users/you/my.app` wird also `-Users-you-my-app`. Wenn du `CLAUDE_CONFIG_DIR` setzt, zieht der ganze Baum dorthin um.

Die Datei wird nur ergänzt: ein JSON-Objekt pro Zeile, geschrieben, während die Sitzung läuft. Die meisten Zeilen sind `user`- oder `assistant`-Einträge mit einem `timestamp`, dem `cwd` und einer `message`, deren `content` eine Liste von Blöcken ist: `text`, `tool_use` (das Modell ruft ein Tool auf) und `tool_result` (die Antwort, getragen von einem `user`-Eintrag). Jeder Eintrag sagt in `entrypoint` auch, was die Sitzung gestartet hat: `cli` für ein Terminal, `claude-vscode` für das VS-Code-Panel, `claude-desktop` für die Desktop-App, `sdk-cli` für `claude -p` und Programme, die auf dem Agent SDK aufbauen.

Drei Dinge darin sind wissenswert.

- **Wie ein Turn endet.** Neuere Versionen setzen an jede Assistant-Nachricht einen `stop_reason`: `tool_use`, wenn das Modell gleich ein Tool aufruft, `end_turn`, wenn es dir das Gespräch zurückgibt. Dieses eine Feld ist das sauberste Signal für „ist er fertig?“, das es gibt. Ältere Versionen (2.1.59 tut es noch) schreiben den Satz vor einem Tool-Aufruf ganz ohne `stop_reason`, Code, der Transkripte liest, muss also damit klarkommen, dass er fehlt.
- **Was Claude Code zu einem Aufruf notiert hat.** Der `user`-Eintrag, der ein `tool_result` trägt, hat daneben oft ein Feld `toolUseResult`: Claude Codes eigene strukturierte Notiz zum Aufruf. Bei einem `Edit` oder `Write` enthält es `structuredPatch`, die Hunks der Änderung. Es ist reichhaltiger als der Text, den das Modell sieht, und damit kannst du den tatsächlichen Diff zeigen, den ein Agent angewendet hat.
- **Die Aufgabenliste.** Die To-do-Liste des Modells ist der Input seiner `TodoWrite`-Aufrufe: ein Array von Einträgen mit Inhalt und Status (pending, in progress, completed). Lies den neuesten, und du hast den Plan und wie weit er fortgeschritten ist.

Wenn das Gespräch komprimiert wird, markiert ein `system`-Eintrag mit `subtype: "compact_boundary"` die Stelle, und die Zusammenfassung danach kommt als `user`-Eintrag mit dem Flag `isCompactSummary: true`. Sie sieht aus wie eine Nachricht von dir, ist aber keine. Einträge mit dem Flag `isMeta` stammen auch nicht von dir.

## Subagenten bekommen eigene Dateien

Das Transkript eines Subagenten steht nicht in der Hauptdatei. Es liegt in einem Ordner, der nach der Sitzung benannt ist, direkt daneben:

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

In neueren Versionen steht in der `.meta.json` `"finished": true`, sobald der Subagent fertig ist. Von einem Workflow gestartete Subagenten liegen eine Ebene tiefer, in `subagents/workflows/<run>/agent-*.jsonl`, und jeder Lauf führt außerdem ein `journal.jsonl`, das kein Agent ist. Einträge mit dem Flag `isSidechain: true` gehören zu einem Subagenten, nicht zum Hauptagenten: Überspring sie, wenn du die Turns des Hauptagenten zählst.

Um zu wissen, wer wen gestartet hat, ordne die `tool_use`-Aufrufe des Hauptagenten (den Auftrag, den er gegeben hat) dem `tool_result` zu, das er zurückbekommen hat (dem Bericht des Subagenten).

## Der Live-Status: ~/.claude/sessions

Das Transkript sagt dir, was passiert ist. Für das, was gerade passiert, hält Claude Code eine kleine Datei pro laufendem Prozess:

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

`status` ist `busy`, während der Agent arbeitet, `idle` am Prompt und `waiting`, solange ein Menü offen ist. Das ist deine Antwort auf „wartet er auf mich?“. Das Terminal schreibt diese Datei seit 2.1.221, das VS-Code-Panel, die Desktop-App und das Agent SDK seit 2.1.269. Drei Fallen:

- **`waiting` ist nicht immer eine Frage.** `waitingFor` sagt, warum: `permission prompt` und `input needed` sind echte Anfragen, aber `dialog open` heißt, dass die Person selbst einen Dialog geöffnet hat (`/model`, `/config`, `/resume`…). Behandle das als idle, sonst sieht jedes `/model` aus wie ein Agent, der um Hilfe bittet.
- **Die Datei überlebt ihren Prozess.** Ein abgeschossener Prozess räumt nicht hinter sich auf. Prüf, ob die `pid` noch lebt, bevor du der Datei traust.
- **Der ausstehende Aufruf fehlt oft im Transkript.** Solange ein Menü offen ist, ist der Tool-Aufruf dahinter womöglich noch nicht geschrieben. Eine Plan-Freigabe (`ExitPlanMode`) wird erst geschrieben, wenn sie beantwortet ist, und die erste Frage einer Sitzung kann eine Weile brauchen, bis sie auftaucht. Der Plan selbst liegt schon auf der Festplatte, in `~/.claude/plans/<name>.md`.

## Hintergrundbefehle streamen in einen Temp-Ordner

Ein im Hintergrund gestarteter Befehl schreibt seine Ausgabe live in eine Datei unter dem Temp-Ordner des Systems, während er läuft:

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

Unter macOS ist das `/tmp/claude-501/…`. Verfolge sie mit tail, und du kannst einem Testlauf oder einem Build zusehen, den das Transkript erst später zusammenfasst.

## Wenn es kein Transkript gibt

Mit gesetztem `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1` schreibt die Sitzung ihre Statusdatei, aber kein Transkript, und meldet „Transcript saving is off“. Eine Sitzung, die mit einem geerbten `CLAUDE_CODE_CHILD_SESSION`-Marker gestartet wurde, schreibt keins von beiden. „Kein Transkript“ heißt also nicht immer „keine Sitzung“.

## Zum Vergleich: Codex

Codex von OpenAI führt pro Thread eine „Rollout“-Datei, nach Datum sortiert: `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`. Seine Desktop-App komprimiert später Threads, die niemand nutzt (`.jsonl.zst`), und die Namen der Threads stehen in `~/.codex/session_index.jsonl`. Ein anderes Format, aber dieselbe Idee: ein Log, das nur ergänzt wird und das du lesen kannst, ohne das Tool irgendetwas zu fragen.

## Wenn du auf diesen Dateien aufbaust

- **Lesen, nie schreiben.** Diese Dateien gehören einem laufenden Programm.
- **Inkrementell lesen.** Merk dir den Byte-Offset, an dem du aufgehört hast, lies nur, was seitdem dazugekommen ist, und heb eine halb geschriebene letzte Zeile für den nächsten Durchgang auf. Ein 50-MB-Transkript jede Sekunde neu zu parsen ist der schnellste Weg, den Lüfter deines Laptops aufheulen zu lassen.
- **Fehlende Felder tolerieren.** Das `claude` in deinem Terminal kann Monate älter sein als das in deinem Editor, und beide schreiben in denselben Ordner.
- **Temp-Ordner auslassen.** Tests und Skripte starten Wegwerf-Sitzungen unter `/tmp`, und die willst du selten in deiner Ansicht.

| Frage | Wo die Antwort steht |
|---|---|
| Ist er fertig? | Die letzte Assistant-Nachricht hat `stop_reason: "end_turn"`, und die Statusdatei sagt `idle` |
| Wartet er auf mich? | Die Statusdatei sagt `waiting`, und `waitingFor` ist nicht `dialog open` |
| Steckt er fest? | `busy`, aber seit Minuten nichts Neues im Transkript oder in der Task-Ausgabe |
| Was macht er gerade? | Der letzte `tool_use`-Block, sein `toolUseResult` und die neueste `TodoWrite`-Liste |
| Welche Subagenten laufen noch? | `subagents/*.meta.json` ohne `"finished": true` |

## Was ich damit gebaut habe

All das liest [Agent Standup](https://agent-standup.com). Es zeigt jede Claude-Code-, Codex- und Mistral-Vibe-Sitzung auf deinem Rechner als Live-Videoanruf: Jeder Agent ist eine Figur vor der Kamera, der, der arbeitet, teilt seinen Bildschirm (die echte Befehlsausgabe, der Diff oder der Testlauf), und der, der dich braucht, hebt die Hand. Es liest nur die Dateien oben, kostet also null Tokens und funktioniert mit Sitzungen, die irgendwo gestartet wurden. Es ist kostenlos und steht unter MIT-Lizenz: https://github.com/Atoll92/agent-standup

Probier es aus, ohne etwas zu installieren (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`
