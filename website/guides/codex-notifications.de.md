# Codex-Benachrichtigungen: wissen, wann Codex fertig ist oder dich braucht
description: Lass dich benachrichtigen, wenn die Codex CLI einen Turn beendet oder auf deine Freigabe wartet: tui.notifications, das notify-Programm (mit einem Skript zum Kopieren) und eine Ansicht aller Codex-Sitzungen.

Codex kann minutenlang an einer Aufgabe arbeiten. Du wechselst in ein anderes Fenster, und dann schaust du entweder zu oft nach oder kommst erst lange nachdem es angehalten hat, um dich etwas zu fragen, zurück. Codex hat dafür zwei Einstellungen, und sie decken verschiedene Fälle ab. Diese Seite zeigt beide, mit einem Skript zum Kopieren, und einen Weg, alle Codex-Sitzungen gleichzeitig zu beobachten, ohne etwas einzurichten.

## 1. Die eingebauten Terminal-Benachrichtigungen

Die Codex CLI kann dich selbst benachrichtigen, aus dem Terminal heraus, in dem sie läuft. In `~/.codex/config.toml`:

```
[tui]
notifications = true
```

Drei Schlüssel steuern das, laut der offiziellen Konfigurationsreferenz (https://developers.openai.com/codex/config-reference):

- **`tui.notifications`**: `true`, um sie einzuschalten, oder eine Liste, um nur bestimmte Ereignisse zu behalten, zum Beispiel `["agent-turn-complete", "approval-requested"]`: das Ende eines Turns und ein Befehl, der auf deine Freigabe wartet.
- **`tui.notification_method`**: `auto` (Standard), `osc9` oder `bel`. Bei `auto` sendet Codex eine OSC-9-Sequenz, wenn dein Terminal sie zu unterstützen scheint, was manche Terminals als Desktop-Benachrichtigung anzeigen, und lässt sonst die Terminalglocke läuten.
- **`tui.notification_condition`**: `unfocused` (Standard: nur, wenn das Terminal nicht im Vordergrund ist) oder `always`.

Wenn nichts erscheint, ignoriert dein Terminal OSC 9 vermutlich oder die Glocke ist stumm: Probier `notification_method = "bel"` und schalte die Glocke oder die „visuelle Glocke“ in deinem Terminal ein.

## 2. Dein eigenes Programm, mit `notify`

Für eine echte Desktop-Benachrichtigung in jedem Terminal, einen Ton oder eine Nachricht an dein Handy oder einen Chat kann Codex ein Programm von dir ausführen. In der `~/.codex/config.toml` auf Benutzerebene (Codex ignoriert `notify` in der eigenen `.codex/config.toml` eines Projekts):

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex führt es mit einem Argument aus: einem JSON-Objekt mit `type`, `thread-id`, `turn-id`, `cwd`, `input-messages` und `last-assistant-message` (https://developers.openai.com/codex/config-advanced). Derzeit wird `notify` nur bei `agent-turn-complete` ausgelöst, dem Ende eines Turns, nicht, wenn ein Befehl auf deine Freigabe wartet: Nimm dafür `tui.notifications` von oben.

Ein kleines Skript für macOS und Linux, auf dem Mac ohne Installation (es nutzt `osascript`; unter Linux `notify-send`):

```
#!/usr/bin/env python3
import json, platform, subprocess, sys

event = json.loads(sys.argv[1])
if event.get("type") != "agent-turn-complete":
    sys.exit(0)
title = "Codex is done"
text = (event.get("last-assistant-message") or "Turn complete")[:180]

if platform.system() == "Darwin":
    subprocess.run(["osascript", "-e", "on run argv",
                    "-e", "display notification (item 1 of argv) with title (item 2 of argv)",
                    "-e", "end run", text, title])
else:
    subprocess.run(["notify-send", title, text])
```

Unter macOS kommt die Benachrichtigung beim ersten Mal von „Script Editor“ (Skripteditor): Erlaube sie unter System Settings → Notifications (Systemeinstellungen → Mitteilungen), falls sie nicht erscheint. Die offizielle Seite zeigt dieselbe Idee mit `terminal-notifier`, in Python, TypeScript, Go und mehr.

## 3. Alle Codex-Sitzungen auf einmal, ohne Einrichtung

Benachrichtigungen informieren dich über eine Sitzung nach der anderen. Wenn du mehrere Codex-Sitzungen laufen lässt, oder Codex neben Claude Code, zeigt Agent Standup sie alle zusammen als Live-Teamcall: wer arbeitet (und an welchem Befehl), wessen Turn vorbei ist und die echte Ausgabe dessen, was jeder Agent ausgeführt hat.

![Agent Standup zeigt eine Codex-Sitzung: Der Agent teilt seinen Bildschirm mit dem fehlschlagenden Test und der Korrektur](../media/codex-poster.jpg)

- **Nichts zu konfigurieren.** Es liest die Dateien, die Codex ohnehin in `~/.codex/sessions` schreibt (CLI und Desktop-App, komprimierte Sitzungen eingeschlossen), und schreibt dort nie. Keine Hooks, keine Änderung an `config.toml`, null Tokens.
- **Ein Board mit allen Sitzungen**, sortiert danach, was zuerst auf dich wartet, über Codex, Claude Code und Mistral Vibe hinweg.
- **In VS Code** Live-Zähler in der Statusleiste für den geöffneten Ordner und ein sanftes Klingeln, wenn das Team eine Weile gearbeitet hat und still geworden ist.
- **Ehrliche Grenze:** Ein Codex-Befehl, der auf deine Freigabe wartet, erscheint noch nicht als „braucht dich“ (bei Claude-Code- und Mistral-Vibe-Sitzungen schon). Lass `tui.notifications` für Freigaben eingeschaltet.

## Ausprobieren

- **In VS Code oder Cursor:** Such in der Erweiterungsansicht nach „Agent Standup“ und öffne dann den Call über die Aktivitätsleiste.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer; Node 22.15+, um die komprimierten Sitzungen von Codex zu lesen): `npx @double_geste/agent-standup@latest --open`.
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

## Fragen

**Brauche ich beide Einstellungen?** `tui.notifications` reicht, wenn du in einem Terminal arbeitest, das OSC-9-Benachrichtigungen anzeigt. Nimm `notify` für alles andere dazu: einen Ton, dein Handy, einen Chat-Kanal oder eine Benachrichtigung, die nicht vom Terminal abhängt.

**Warum passiert nichts, wenn das Terminal im Vordergrund ist?** `tui.notification_condition` steht standardmäßig auf `unfocused`. Setz es auf `"always"`, um auch dann benachrichtigt zu werden.

**Schickt Agent Standup meine Sitzungen irgendwohin?** Nein. Es liest sie auf deinem Rechner und zeigt sie dort an. Siehe die Datenschutzseite: https://agent-standup.com/privacy/
