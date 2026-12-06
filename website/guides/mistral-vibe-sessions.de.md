# Viewer für Mistral-Vibe-Sitzungen
description: Verfolge deine Mistral-Vibe-Sitzungen und Subagenten live als Call oder spiele sie erneut ab, in beiden Log-Formaten von Vibe. Kostenlos, lokal, null Tokens.

Mistral Vibe, der Coding-Agent von Mistral (der Befehl `vibe`), führt ein vollständiges Log jeder Sitzung, aber in einer Form, die fürs Programm gemacht ist, nicht für dich. Agent Standup liest diese Logs und zeigt jede Vibe-Sitzung als Live-Call: was du getippt hast, was der Agent sagt, jeden Tool-Aufruf mit seiner echten Ausgabe, seine To-do-Liste und seine Subagenten, die dem Call unter den Namen beitreten, die der Hauptagent ihnen gegeben hat. Deine Vibe-Sitzungen erscheinen neben deinen Claude-Code- und Codex-Sitzungen.

## Was du siehst

- **Jeden Tool-Aufruf mit seiner echten Ausgabe**, und ob er fehlgeschlagen ist.
- **Erstellte oder geänderte Dateien** und die To-do-Liste des Agenten.
- **Seine Subagenten**, die jeweils dem Call beitreten, mit dem Auftrag, den sie bekommen haben, und der Antwort, die sie zurückgeschickt haben.
- **Wann Vibe dich braucht:** Eine Sitzung, die auf deine Freigabe oder deine Antwort wartet, erscheint als „braucht dich“, weil Vibe das festhält.
- **Seinen Denkprozess**, als innere Gedanken des Agenten dargestellt, und die Token-Summen.
- **Ein Board mit allen Sitzungen**, Vibe, Claude Code und Codex zusammen.
- **Wiedergabe** jeder früheren Vibe-Sitzung.

## Beide Formate von Vibe

Vibe speichert seine Sitzungen in `~/.vibe/logs/session` (oder unter `$VIBE_HOME`), in zwei Formaten, und Agent Standup liest beide:

- **Die aktuelle Engine** (Standard seit Vibe 2.26) schreibt für jede Sitzung Snapshots und ein Journal, mit der Uhrzeit jedes Ereignisses, sodass der Call genau ist. Ein Subagent hinterlässt dort keinen eigenen Verlauf: Du siehst, was der Hauptagent ihn gefragt und was er geantwortet hat.
- **Die frühere Engine** (`vibe --legacy-harness` und ältere Versionen) schreibt eine Nachricht pro Zeile ohne Uhrzeiten und speichert am Ende jedes Schritts. Hier siehst du auch jeden einzelnen Befehl eines Subagenten.

Agent Standup schreibt nie in den Ordner von Vibe und ruft kein Modell auf, um die Sitzungen anzuzeigen: null Tokens, und nichts verlässt deinen Rechner. Geprüft an echten Sitzungen von Vibe 2.26.1.

## Ausprobieren

- **In VS Code, Cursor oder Windsurf:** Such in der Erweiterungsansicht nach „Agent Standup“.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

Um Vibe auszulassen, nutze in VS Code die Einstellung `agentStandup.vibe` oder im Terminal `--vibe off`. Wenn Vibe seine Logs woanders speichert (`session_logging.save_dir`), richte Agent Standup mit `--vibe /path/to/vibe-home` auf diesen Home-Ordner.

## Fragen

**Verbraucht es mein Mistral-Kontingent?** Nein. Es liest nur Dateien, die schon auf deiner Festplatte liegen.

**Ist es Open Source?** Ja, unter MIT-Lizenz: https://github.com/Atoll92/agent-standup . Nicht mit Mistral AI verbunden.
