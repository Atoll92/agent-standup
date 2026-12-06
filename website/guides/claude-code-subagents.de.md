# Monitor für Claude-Code-Subagenten
description: Sieh live, welcher Claude-Code-Subagent arbeitet, feststeckt, auf einen anderen wartet oder Tokens verbrennt, aus den Sitzungsdateien, die Claude Code ohnehin schreibt. Kostenlos, lokal, null Tokens.

Wenn eine Claude-Code-Sitzung Arbeit an Subagenten abgibt, zeigt das Terminal eine Zeile pro Agent und kaum mehr. Du siehst nicht ohne Weiteres, welcher Subagent noch arbeitet, welcher auf einen anderen wartet, welcher an einem langen Befehl hängt oder welche Sitzung mit einer Frage auf dich wartet. Agent Standup beantwortet diese Fragen, indem es die Dateien liest, die Claude Code ohnehin schreibt, und zeigt jeden Agenten jeder Sitzung als Live-Call.

## Was du siehst

- **Wer arbeitet, wartet oder feststeckt.** Jeder Agent hat genau einen Status: arbeitet (und woran), wartet auf einen anderen Agenten (auf welchen), braucht dich (eine Berechtigung oder eine Frage ist offen) oder fertig. Eine Kachel wird markiert, wenn ein Befehl länger als eine Minute läuft oder wenn ein arbeitender Agent seit drei Minuten still ist.
- **Den ganzen Baum der Subagenten.** Du, der Hauptagent, seine Subagenten und deren Subagenten, mit dem Auftrag, den jeder bekommen hat, und dem Bericht, den er zurückgeschickt hat.
- **Tokens pro Agent.** Input, Output, Cache-Schreib- und Cache-Lesevorgänge, einmal pro Nachricht gezählt, so wie Claude Code sie festhält, damit der teure Subagent auffällt.
- **Die echte Arbeit.** Wenn ein Agent arbeitet, wird sein Bildschirm im Call geteilt: der Befehl und seine tatsächliche Ausgabe, die Datei, die er liest, oder der genaue Diff, den er anwendet.
- **Alle Sitzungen auf einmal.** Ein Board mit all deinen Claude-Code-Sitzungen, sortiert danach, was dich zuerst braucht.
- **Wiedergabe.** Öffne eine beliebige frühere Sitzung, spule durch, sieh eine Zeitleiste, wer wann gearbeitet hat, und erhalte eine Zusammenfassung der ausgeführten Befehle und geänderten Dateien.

## Wie es funktioniert und was es kostet

Claude Code schreibt jede Sitzung laufend auf die Festplatte, in `~/.claude/projects/<folder>/<session>.jsonl`, und jeden Subagenten in eine eigene Datei daneben. Agent Standup liest diese Dateien, und zwar nur lesend: Es schreibt dort nie, braucht keine Hooks und keine Einrichtung und ruft Claude nicht auf, um den Call zu zeigen. Es kostet null Tokens, und nichts verlässt deinen Rechner. Die einzigen optionalen Funktionen, die ein Modell aufrufen, sind die Übersetzung des Calls ins Französische, Spanische oder brasilianische Portugiesisch und der Witze-Modus, beide über deine eigene Claude-Anmeldung.

## Ausprobieren

- **In VS Code oder Cursor:** Such in der Erweiterungsansicht nach „Agent Standup“ und öffne dann den Call über die Aktivitätsleiste.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`. Der Call öffnet sich in deinem Browser, mit einer eingebauten Demo, falls du noch keine Sitzung hast.
- **In Claude Code:** Das Plugin fügt `/agent-standup:open` und `/agent-standup:status` hinzu.
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

Es liest auch Codex- und Mistral-Vibe-Sitzungen, sodass die Sitzungen aller drei Tools nebeneinander erscheinen.

## Fragen

**Bremst es Claude Code aus oder verbraucht es mein Kontingent?** Nein. Es läuft neben Claude Code und liest nur dessen Logdateien, wie `tail -f` mit Gesicht.

**Funktioniert es mit Sitzungen, die in einem Terminal gestartet wurden?** Ja. Es liest jede Sitzung in `~/.claude/projects` (oder `CLAUDE_CONFIG_DIR`), egal wo sie gestartet wurde.

**Ist es Open Source?** Ja, unter MIT-Lizenz: https://github.com/Atoll92/agent-standup
