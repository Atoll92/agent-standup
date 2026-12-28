# Viewer für Antigravity-CLI-Sitzungen
description: Verfolge deine Sitzungen und Subagenten der Antigravity CLI (agy) live als Call oder spiele sie erneut ab: Befehle mit ihrer Ausgabe, die Antwort, während sie geschrieben wird, Berechtigungsabfragen. Kostenlos, lokal, null Tokens.

Die Antigravity CLI, der Coding-Agent von Google im Terminal (der Befehl `agy`), führt auf deiner Festplatte eine vollständige Aufzeichnung jeder Unterhaltung, verteilt auf Transkripte und zwei SQLite-Datenbanken. Agent Standup liest sie und zeigt jede Antigravity-Sitzung als Live-Call: was du getippt hast, was der Agent sagt, jeden Befehl mit seiner echten Ausgabe, die Dateien, die er ändert, und seine Subagenten, die dem Call unter der Rolle beitreten, die agy ihnen gegeben hat. Deine Antigravity-Sitzungen erscheinen neben deinen Claude-Code-, Codex- und Mistral-Vibe-Sitzungen.

## Was du siehst

- **Jeden Befehl und jeden Tool-Aufruf mit seiner echten Ausgabe** und seinem Exit-Code, und ob er fehlgeschlagen ist.
- **Die Antwort, während sie geschrieben wird:** Während agy eine lange Antwort schreibt, füllt sie den geteilten Bildschirm wie eine Seite, Zeile für Zeile, und die Stimme kann sie ab den ersten vollständigen Absätzen vorlesen. Davor zeigt die Sprechblase des Hauptagenten seinen Denkprozess, einen Satz nach dem anderen.
- **Dateien, die er gelesen, erstellt oder geändert hat**, und seine To-do-Liste.
- **Seine Subagenten**, die jeweils dem Call beitreten, mit dem Auftrag, den sie bekommen haben, und der Nachricht, die sie zurückgeschickt haben.
- **Wann agy dich braucht:** Eine Sitzung mit offener Berechtigungsabfrage erscheint als „braucht dich“, weil agy die Abfrage festhält. Eine Sitzung, deren Zug vorbei ist, während noch ein Befehl im Hintergrund läuft oder ein Subagent noch arbeitet, erscheint als wartend.
- **Sein Modell und seine Tokens**, und seinen Denkprozess als innere Gedanken des Agenten.
- **Ein Board mit allen Sitzungen**, Antigravity, Claude Code, Codex und Mistral Vibe zusammen.
- **Wiedergabe** jeder früheren Antigravity-Sitzung.

## Wo agy seine Sitzungen speichert

Alles liegt in `~/.gemini/antigravity-cli`:

- **Die Transkripte**, eines pro Unterhaltung, in `brain/<id>/.system_generated/logs/`. Agent Standup liest `transcript_full.jsonl`: Das kürzere `transcript.jsonl` daneben kürzt jedes lange Feld auf seine beiden Enden, sodass einer langen Antwort oder Befehlsausgabe die Mitte fehlt.
- **Die Subagenten**, in `brain/<id>/.system_generated/subagents/`, jeder eine eigene Unterhaltung.
- **Zwei SQLite-Datenbanken:** `conversation_summaries.db` für Titel, Ordner und Laufstatus jeder Unterhaltung, und `conversations/<id>.db` für eine offene Berechtigungsabfrage und eine Antwort, die noch geschrieben wird.

Agent Standup liest diese Dateien nur. Die Datenbanken werden schreibgeschützt geöffnet, mit Nodes eigenem `node:sqlite` (Node 22.13 oder neuer, was VS Code und die Desktop-App haben), und zwar so, dass keine Datei zurückbleibt. Mit einem älteren Node wird jede Sitzung trotzdem aus ihrem Transkript angezeigt, nur ohne die offene Abfrage und die Antwort, die gerade geschrieben wird. Es schreibt nie in den Ordner von agy und ruft kein Modell auf, um die Sitzungen anzuzeigen: null Tokens, und nichts verlässt deinen Rechner.

Noch nicht angezeigt: die Antigravity-IDE, die ihre Unterhaltungen anders speichert, und die Live-Ausgabe eines Befehls, der im Hintergrund weiterläuft.

## Ausprobieren

- **In VS Code, Cursor oder Windsurf:** Such in der Erweiterungsansicht nach „Agent Standup“.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

Um Antigravity auszulassen, nutze in VS Code die Einstellung `agentStandup.antigravity` oder im Terminal `--antigravity off`. Wenn agy seine Dateien woanders speichert, richte Agent Standup mit `--antigravity /path/to/antigravity-cli` auf diesen Ordner.

## Fragen

**Verbraucht es mein Gemini-Kontingent?** Nein. Es liest nur Dateien, die schon auf deiner Festplatte liegen.

**Kann meine Claude-Code-Sitzung Antigravity um eine zweite Meinung bitten?** Ja: `agent-standup ask "QUESTION" --with agy` lässt agy schreibgeschützt auf deine Frage los, und seine Antwort tritt dem Call als Subagent der Sitzung bei, die gefragt hat.

**Ist es Open Source?** Ja, unter MIT-Lizenz: https://github.com/Atoll92/agent-standup . Nicht mit Google verbunden.
