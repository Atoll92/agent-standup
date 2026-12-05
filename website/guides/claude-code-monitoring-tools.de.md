# Tools zur Überwachung von Claude-Code-Agenten im Vergleich
description: Claude Code agent view, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage und mehr: welche deine Sitzungen beobachten, welche sie ausführen, welche die Kosten verfolgen und welches passt.

Sobald du mehr als eine Claude-Code-Sitzung laufen lässt, wird es schwierig zu wissen, welche gerade arbeitet, welche feststeckt und welche seit zwanzig Minuten auf deine Antwort wartet. Inzwischen helfen viele Tools dabei, aber sie tun ganz verschiedene Dinge. Die meisten **starten und steuern** deine Agenten (in tmux, git worktrees oder Containern). Einige wenige **beobachten** nur Sitzungen, die du selbst gestartet hast. Andere verfolgen **Nutzung und Kosten**, nicht den Status. Diese Seite sortiert sie danach, was sie tatsächlich tun, Stand Dezember 2026, nach der Dokumentation des jeweiligen Projekts.

Offenlegung: Diese Seite stammt von den Machern von Agent Standup, einem der Tools unten. Wir haben versucht, jedes Tool, unseres eingeschlossen, so zu beschreiben, wie es seine eigene Dokumentation tut.

## Auf einen Blick

| Tool | Was es tut | Startet Agenten? | Agenten | Form | Preis |
|---|---|---|---|---|---|
| Claude Code agent view | Eingebaute Liste der Hintergrundsitzungen: braucht Eingabe, arbeitet, abgeschlossen, fehlgeschlagen | Ja | Claude Code | Terminal | Inklusive |
| Agent Standup | Jede Sitzung als Live-Videoanruf: wer arbeitet, wer auf wen wartet, wer dich braucht | Nein, beobachtet nur | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, Terminal, Desktop-App | Kostenlos, MIT |
| Claude Squad | Führt mehrere Agenten aus, jeden in tmux und in einem eigenen Worktree | Ja | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | Terminal (tmux) | Kostenlos, AGPL-3.0 |
| CCManager | Sitzungsmanager über Worktrees hinweg, mit den Zuständen busy / waiting / idle | Ja | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor, weitere | Terminal | Kostenlos, MIT |
| Agent Deck | tmux-basierte Sitzungen mit den Zuständen working / waiting / done und einer Kostenansicht | Ja | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | Terminal und Web | Kostenlos, MIT |
| Conductor | Mac-App für parallele Agenten in isolierten Workspaces, mit Diff-Review | Ja | Claude Code, Codex, Cursor, OpenCode, weitere | macOS-App | Kostenlose Stufe und Bezahlpläne |
| Nimbalyst (früher Crystal) | Workspace mit einem Kanban der Sitzungen: aktiv, wartend, abgeschlossen | Ja | Claude Code, Codex | Desktop und iOS | Kostenlos für Einzelpersonen |
| Vibe Kanban | Kanban mit Aufgaben, die Agenten ausführen, mit Diffs und Vorschauen | Ja | Claude Code, Codex, Gemini, Copilot, Amp, weitere | Lokale Web-App | Kostenlos, Apache-2.0 |
| opcode (früher Claudia) | Desktop-GUI für Claude Code: Projekte, Sitzungen, Nutzung | Ja | Claude Code | Desktop-App | Kostenlos, AGPL-3.0 |
| CloudCLI (Claude Code UI) | Web-UI, die deine Sitzungen findet und dich mit ihnen chatten lässt | Ja | Claude Code, Codex, Cursor CLI, OpenCode | Web, handytauglich | Kostenlos selbst gehostet, Cloud kostenpflichtig |
| Happy | Mobiler Client um die CLIs herum, mit Push-Benachrichtigungen | Ja | Claude Code, Codex, weitere | iOS, Android, Web | Kostenlos, MIT |
| ccusage | Nutzungs- und Kostenberichte aus lokalen Dateien, live 5-Stunden-Blöcke | Nein, beobachtet nur | Claude Code, Codex, viele weitere | Terminal | Kostenlos, MIT |
| Claude Code Usage Monitor | Tokens, Kosten und Verbrauchsrate live, gemessen an deinem Planlimit | Nein, beobachtet nur | Claude Code | Terminal | Kostenlos, MIT |

## In Claude Code eingebaut

**Agent view** (`claude agents`, eine Research Preview: https://code.claude.com/docs/en/agent-view) listet die Hintergrundsitzungen, die du mit `claude --bg` oder `/bg` losschickst, gruppiert nach braucht Eingabe, arbeitet, abgeschlossen und fehlgeschlagen. Du kannst einen Blick in die Ausgabe einer Sitzung werfen, im Terminal-Tab steht die Zahl der Sitzungen, die auf Eingabe warten, und mit `--json` gibt es Daten für Statusleisten. Es deckt Claude-Code-Sitzungen ab, die darüber gestartet wurden.

**Remote Control** (https://code.claude.com/docs/en/remote-control) lässt dich eine lokale Sitzung auf claude.ai oder in der Claude-App fürs Handy fortsetzen, in den Bezahlplänen.

**Hooks** können dir eine Desktop-Benachrichtigung oder einen Ton schicken, wenn eine Sitzung fertig ist oder um eine Berechtigung bittet: siehe unseren Leitfaden zu [Claude-Code-Benachrichtigungen](https://agent-standup.com/claude-code-notifications/).

## Tools, die nur beobachten

Diese lesen die Dateien, die deine Agenten ohnehin schreiben, und starten, stoppen oder instruieren nie einen Agenten. Sie funktionieren mit Sitzungen, die irgendwo gestartet wurden: in einem Terminal, in VS Code, in der Desktop-App.

- **Agent Standup** (https://agent-standup.com) zeigt jede Sitzung auf dem Rechner als Live-Teamcall mit gezeichneten Figuren: der Hauptagent und jeder Subagent, wer arbeitet, wer auf einen anderen Agenten wartet und wer dich braucht. Ein geteilter Bildschirm zeigt die echten Befehle, die Ausgabe und die Dateiänderungen; in VS Code werden Zähler in der Statusleiste rot, wenn eine Sitzung auf deine Antwort wartet. Es deckt Claude Code, Codex, Mistral Vibe, die Antigravity CLI und Cowork nebeneinander ab, sendet standardmäßig nichts und kostet keine Tokens. Es führt keine Agenten aus und steuert sie nicht, und es ist kein Kosten-Tracker.
- **ccusage** (https://github.com/ccusage/ccusage) berichtet Token-Nutzung und Kosten pro Tag, Woche, Monat und Sitzung aus lokalen Dateien, mit einer Live-Ansicht des aktuellen 5-Stunden-Blocks und einer Statuszeile. Es sendet einen anonymen Ping pro Tag, den du abschalten kannst.
- **Claude Code Usage Monitor** (https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) zeigt Tokens, Kosten und Verbrauchsrate live im Terminal und sagt voraus, wann du das 5-Stunden-Limit erreichst.
- **CCSeva** (https://github.com/Iamshankhadeep/ccseva) bringt die Token-Nutzung von Claude Code in die macOS-Menüleiste.

## Tools, die deine Agenten für dich ausführen

Diese starten jeden Agenten selbst, meist in einem eigenen git worktree, damit parallele Sitzungen nicht dieselben Dateien bearbeiten, und zeigen ihren Zustand, weil sie sie selbst verwalten. Eine Sitzung, die du außerhalb startest, erscheint nicht oder nur teilweise.

- **Claude Squad** (https://github.com/smtg-ai/claude-squad): eine Terminal-UI über tmux, ein Worktree pro Agent, mit Vorschau und Diff für jeden.
- **CCManager** (https://github.com/kbwo/ccmanager): ein Sitzungsmanager fürs Terminal, der jede Sitzung als busy, waiting oder idle markiert und bei einem Zustandswechsel einen Befehl ausführen kann (zum Beispiel einen Desktop-Hinweis).
- **Agent Deck** (https://github.com/asheshgoplani/agent-deck): tmux-basiert, mit den Zuständen working, waiting und done, einem Kosten-Dashboard und einer Web-Ansicht.
- **Conductor** (https://conductor.build): eine Closed-Source-Mac-App, die Agenten in isolierten Workspaces ausführt und dich ihre Diffs prüfen und mergen lässt.
- **Nimbalyst** (https://nimbalyst.com), der Nachfolger von Crystal: ein Desktop-Workspace mit einem Kanban der Sitzungen und einer iOS-App.
- **Vibe Kanban** (https://github.com/BloopAI/vibe-kanban): Aufgaben auf einem Board, jede von einem Agenten in einem eigenen Workspace ausgeführt. Die Firma dahinter hat im April 2026 geschlossen; das Projekt läuft als von der Community gepflegtes Open Source weiter.
- **opcode** (https://github.com/winfunc/opcode), früher Claudia: eine Desktop-App, um Claude-Code-Projekte und -Sitzungen zu durchsuchen, eigene Agenten auszuführen und die Nutzung zu sehen.
- **CloudCLI** (https://github.com/siteboon/claudecodeui): eine Web-UI, auch vom Handy aus nutzbar, die deine Sitzungen findet und dich mit ihnen chatten, Dateien durchsuchen und eine Shell öffnen lässt.
- **Happy** (https://github.com/slopus/happy): Starte Sitzungen mit `happy claude` und verfolge sie vom Handy aus, Ende-zu-Ende-verschlüsselt, mit Push-Benachrichtigungen.

## Welches passt

- **Du willst, dass Claude Code Hintergrundarbeit für dich verwaltet:** Fang mit der eingebauten agent view an.
- **Du willst parallele Agenten in getrennten Worktrees, fertig eingerichtet:** Claude Squad oder CCManager im Terminal, Conductor oder Nimbalyst als App.
- **Du startest Sitzungen schon auf deine Art und willst sie alle sehen, live, über Tools hinweg:** Agent Standup.
- **Du willst wissen, was es kostet und wann du dein Limit erreichst:** ccusage oder Claude Code Usage Monitor.
- **Du bist nicht am Schreibtisch:** Remote Control oder Happy.

Beobachter und Manager lassen sich gut kombinieren: Agent Standup liest die Sitzungen, die ein Manager startet, wie jede andere, denn es sind ganz normale Claude-Code- oder Codex-Sitzungen auf demselben Rechner.

## Agent Standup ausprobieren

- **In VS Code oder Cursor:** Such in der Erweiterungsansicht nach „Agent Standup“ und öffne dann den Call über die Aktivitätsleiste.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`. Es öffnet sich in deinem Browser, mit einer Demo, falls du noch keine Sitzung hast.
- **Als Desktop-App** für macOS, Windows und Linux, unter https://github.com/Atoll92/agent-standup/releases/latest

## Fragen

**Gibt es ein Dashboard für alle meine Claude-Code-Sitzungen?** Die agent view von Claude Code listet die Hintergrundsitzungen, die sie gestartet hat. Um jede Sitzung auf dem Rechner zu sehen, auch solche, die in einem Terminal oder in VS Code gestartet wurden, und daneben Codex- oder Mistral-Vibe-Sitzungen, nimm einen Beobachter wie Agent Standup.

**Woran erkenne ich, dass eine Claude-Code-Sitzung auf mich wartet?** Ein Notification-Hook gibt dir einen Desktop-Hinweis, die agent view gruppiert Sitzungen, die Eingabe brauchen, und Agent Standup ruft dich dazu, mit einem Zähler in der VS-Code-Statusleiste, der rot wird. Unser [Leitfaden zu Benachrichtigungen](https://agent-standup.com/claude-code-notifications/) enthält den Hook zum Kopieren.

**Kosten diese Tools Tokens?** Die Beobachter oben lesen lokale Dateien und verbrauchen keine. Manager führen die Agenten selbst aus, also zählt die Nutzung der Agenten wie üblich.
