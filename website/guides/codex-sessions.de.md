# Viewer für Codex-Sitzungen
description: Verfolge deine OpenAI-Codex-Sitzungen (Desktop-App und CLI) live als Call oder spiele sie erneut ab: Prompts, Befehle mit ihrer Ausgabe, Dateiänderungen. Kostenlos, lokal, null Tokens.

Codex, sowohl die Desktop-App als auch der Befehl `codex` im Terminal, zeichnet jeden Thread auf deinem Rechner auf, aber diese Aufzeichnungen sind lange JSON-Dateien, die sich schwer lesen lassen. Agent Standup liest sie und spielt jede Codex-Sitzung als Live-Call ab: was du getippt hast, was der Agent sagt, jeden Befehl mit seiner echten Ausgabe und die Dateien, die er ändert. Deine Codex-Sitzungen erscheinen neben deinen Claude-Code- und Mistral-Vibe-Sitzungen.

## Was du siehst

- **Was du getippt hast und was der Agent sagt**, während die Sitzung läuft.
- **Jeden Befehl mit seiner echten Ausgabe**, und ob er fehlgeschlagen ist.
- **Erstellte oder geänderte Dateien**, Websuchen, MCP-Aufrufe und die Fragen, die Codex dir stellt.
- **Seine Zusammenfassungen des Denkprozesses**, als innere Gedanken des Agenten dargestellt.
- **Token-Zahlen** und das Ende jedes Turns.
- **Codex-Subagenten** im Call ihres Hauptagenten, jeder mit eigenem Namen, eigenen Befehlen, Ergebnissen, Token-Zahlen und Abschlussbericht. Auch die Subagenten eines Subagenten treten bei.
- **Ein Board mit allen Sitzungen**, Codex, Claude Code und Mistral Vibe zusammen, die, die dich brauchen, zuerst.
- **Wiedergabe** jeder früheren Codex-Sitzung, mit Zusammenfassung.

## Wie es funktioniert

Codex schreibt pro Thread eine „Rollout“-Datei in `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl` (oder unter `$CODEX_HOME`) und die Namen der Threads in `session_index.jsonl`. Agent Standup liest diese Dateien und nichts sonst im Codex-Ordner. Es schreibt dort nie und ruft kein Modell auf, um sie anzuzeigen: null Tokens, und nichts verlässt deinen Rechner.

Ein Befehl erscheint im Call, sobald er beendet ist, denn erst dann schreibt Codex ihn auf. Die kurzen automatischen Reviews, die Codex vor manchen Befehlen ausführt, werden nicht als Sitzungen angezeigt. Der Thread eines Subagenten ist keine eigene Sitzung: Er tritt dem Call des Threads bei, der ihn gestartet hat, und hält diese Sitzung oben in der Liste, solange er arbeitet.

## Ausprobieren

- **In VS Code, Cursor oder Windsurf:** Such in der Erweiterungsansicht nach „Agent Standup“.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

Um Codex auszulassen, nutze in VS Code die Einstellung `agentStandup.codex` oder im Terminal `--codex off`. Um Codex-Sitzungen aus einem anderen Ordner zu lesen: `--codex /path/to/codex-home`.

## Fragen

**Funktioniert es mit der Codex-Desktop-App?** Ja. Die Desktop-App und die Kommandozeile schreiben dieselben Dateien.

**Verbraucht es mein OpenAI-Kontingent?** Nein. Es liest nur Dateien, die schon auf deiner Festplatte liegen.

**Ist es Open Source?** Ja, unter MIT-Lizenz: https://github.com/Atoll92/agent-standup . Nicht mit OpenAI verbunden.
