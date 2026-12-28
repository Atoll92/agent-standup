# Viewer für Cursor-Agent-CLI-Sitzungen
description: Verfolge deine Cursor-Agent-CLI-Sitzungen und Subagenten live als Call oder spiele sie erneut ab: Tool-Aufrufe, Fragen, die auf dich warten, das Ende jedes Durchgangs. Kostenlos, lokal, null Tokens.

Die Cursor Agent CLI, der Coding-Agent von Cursor im Terminal (der Befehl `agent` oder `cursor-agent`), schreibt von jedem Chat ein Transkript auf deine Festplatte. Agent Standup liest diese Transkripte und zeigt jede Cursor-Sitzung als Live-Call: was du getippt hast, was der Agent sagt, jeden Tool-Aufruf, den er macht, und seine Subagenten, die dem Call mit der Aufgabe beitreten, die der Hauptagent ihnen gegeben hat. Deine Cursor-Sitzungen erscheinen neben deinen Claude-Code-, Codex-, Mistral-Vibe- und Antigravity-Sitzungen.

## Was du siehst

- **Jeden Tool-Aufruf:** die Befehle, die er ausführt, die Dateien, die er liest und bearbeitet, seine Suchen und seine Fragen an dich.
- **Seine Subagenten:** Jeder Task, den der Hauptagent startet, tritt dem Call als eigene Figur bei, mit dem Auftrag, den er bekommen hat. Solange ein Subagent im Vordergrund arbeitet, wird der Hauptagent als wartend auf ihn angezeigt.
- **Wann Cursor dich braucht:** Eine Sitzung, die bei einer Frage an dich stehen bleibt, erscheint als „braucht dich“. Sobald du antwortest oder die Frage verwirfst, nicht mehr.
- **Das Ende jedes Durchgangs**, sodass eine fertige Sitzung als fertig erscheint.
- **Den Titel, den Cursor dem Chat gegeben hat**, und den Ordner, in dem er läuft.
- **Ein Board mit allen Sitzungen**, Cursor, Claude Code, Codex, Mistral Vibe und Antigravity zusammen.
- **Wiedergabe** jeder früheren Cursor-Sitzung.

Nicht angezeigt: die Ausgabe jedes Tool-Aufrufs, die Cursor nicht ins Transkript schreibt, Bilder und Token-Summen.

## Wo Cursor seine Sitzungen ablegt

Alles liegt unter `~/.cursor` (oder `$CURSOR_DATA_DIR`):

- **Die Transkripte**, eines pro Chat, in `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`, mit den eigenen Transkripten der Subagenten in einem Ordner `subagents/` daneben.
- **Titel und Ordner jedes Chats**, in `chats/<hash>/<id>/meta.json`.

Agent Standup liest diese Dateien nur, und ein langes Transkript liest es Stück für Stück, statt es bei jeder Aktualisierung komplett neu zu lesen. Es schreibt nie in den Ordner von Cursor und ruft kein Modell auf, um die Sitzungen anzuzeigen: null Tokens, und nichts verlässt deinen Rechner.

Gemeint ist die Cursor Agent CLI, dazu die Chats im Agents Window, die dieselben Transkripte nutzen. Die Chats im Editor von Cursor werden anders gespeichert und nicht gelesen.

## Ausprobieren

- **In VS Code, Cursor oder Windsurf:** Such in der Erweiterungsansicht nach „Agent Standup“.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

Um Cursor-Sitzungen auszulassen, nutze in VS Code die Einstellung `agentStandup.cursor` oder im Terminal `--cursor off`. Wenn Cursor seine Dateien woanders ablegt, richte Agent Standup mit `--cursor /path/to/cursor-home` auf diesen Ordner.

## Fragen

**Verbraucht es meine Cursor-Anfragen?** Nein. Es liest nur Dateien, die schon auf deiner Festplatte liegen.

**Ist das dasselbe wie die Agent-Standup-Erweiterung in Cursor?** Nein, das sind zwei verschiedene Dinge. Die Erweiterung wird in Cursor wie in VS Code aus Open VSX installiert und zeigt jede Sitzung auf deinem Rechner. Das Lesen von Cursor-Agent-CLI-Sitzungen ist eine eigene Funktion, standardmäßig eingeschaltet, wo auch immer die App läuft.

**Ist es Open Source?** Ja, unter MIT-Lizenz: https://github.com/Atoll92/agent-standup . Nicht mit Anysphere oder Cursor verbunden.
