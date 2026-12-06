# Claude-Code-Benachrichtigungen: wenn es fertig ist oder auf dich wartet
description: Erhalte eine Desktop-Benachrichtigung oder einen Ton, wenn Claude Code fertig ist oder deine Berechtigung braucht: die eingebaute Einstellung, Hooks für macOS, Linux und Windows, Lösungen, wenn nichts erscheint, und eine Ansicht aller Sitzungen.

Claude Code hält an, um eine Berechtigung zu erfragen, oder beendet eine lange Aufgabe, während du in einem anderen Fenster bist. Wenn dir nichts Bescheid sagt, wartet es einfach. Claude Code hat zwei Wege, dich zu benachrichtigen: eine eingebaute Einstellung, die in manchen Terminals ohne Einrichtung funktioniert, und Hooks, die überall funktionieren. Diese Seite zeigt beide, was du prüfen solltest, wenn keine Benachrichtigungen erscheinen, und wie du mehrere Sitzungen gleichzeitig im Blick behältst.

## 1. Die eingebaute Einstellung

Claude Code kann selbst eine Desktop-Benachrichtigung senden, wenn es dich braucht und du scheinbar nicht am Terminal bist. Das ist der Eintrag **Local notifications** in `/config` oder der Schlüssel `preferredNotifChannel` in einer Einstellungsdatei wie `~/.claude/settings.json` (https://code.claude.com/docs/en/settings-reference):

| Wert | Was er bewirkt |
|---|---|
| `auto` (Standard) | Eine Desktop-Benachrichtigung in iTerm2, Ghostty und Kitty; wenig oder nichts in anderen Terminals |
| `terminal_bell` | Lässt die Terminalglocke läuten, in jedem Terminal |
| `iterm2` / `iterm2_with_bell` | Eine iTerm2-Benachrichtigung, mit oder ohne Glocke |
| `kitty` / `ghostty` | Eine Kitty- oder Ghostty-Benachrichtigung |
| `notifications_disabled` | Nichts |

Zum Beispiel:

```
{ "preferredNotifChannel": "terminal_bell" }
```

Gut zu wissen (https://code.claude.com/docs/en/terminal-config):

- **iTerm2** zeigt sie erst, wenn du in seinen Einstellungen „Notification Center Alerts“ und „Send escape sequence-generated alerts“ einschaltest.
- **Apples Terminal, das integrierte Terminal von VS Code, Warp und die meisten anderen** bekommen über diese Einstellung keine Desktop-Benachrichtigung. Nutze einen Hook (nächster Abschnitt) oder `terminal_bell`.
- **Über SSH** setzt du den Kanal ausdrücklich (`iterm2`, `kitty` oder `ghostty`), auf dem Rechner, auf dem Claude Code läuft.

## 2. Hooks: eine Benachrichtigung in jedem Terminal, auf jedem System

Hooks führen bei Ereignissen von Claude Code einen Befehl von dir aus (https://code.claude.com/docs/en/hooks). Zwei davon zählen hier:

- **`Notification`** wird ausgelöst, wenn Claude Code deine Aufmerksamkeit will. Der Typ `permission_prompt` wird ausgelöst, wenn eine Berechtigung etwa sechs Sekunden gewartet hat; `idle_prompt`, wenn Claude vor etwa einer Minute fertig wurde und du seitdem nichts getippt hast.
- **`Stop`** wird jedes Mal ausgelöst, wenn der Hauptagent mit seiner Antwort fertig ist (nicht, wenn du ihn unterbrichst).

Unter macOS, in `~/.claude/settings.json`, eine Benachrichtigung, wenn es dich braucht, und eine weitere, wenn es fertig ist:

```
{
  "hooks": {
    "Notification": [
      { "matcher": "", "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs you\" with title \"Claude Code\"'" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code is done\" with title \"Claude Code\"'" } ] }
    ]
  }
}
```

- **Linux:** Nimm `notify-send 'Claude Code' 'Claude Code needs you'` als Befehl (das braucht einen Benachrichtigungsdienst; unter Debian oder Ubuntu installierst du `libnotify-bin`).
- **Stattdessen ein Ton, unter macOS:** `afplay /System/Library/Sounds/Glass.aiff`.
- **Windows:** Die Dokumentation nennt einen PowerShell-Befehl, der ein Meldungsfenster öffnet: https://code.claude.com/docs/en/hooks-guide
- **Zu viele „fertig“-Benachrichtigungen?** `Stop` wird nach jeder Antwort ausgelöst, auch wenn du gerade zusiehst. Lass ihn weg und behalte `Notification`: Sein Typ `idle_prompt` sagt dir, wenn Claude seit einer Minute fertig ist und du nicht zurückgekommen bist.
- **Nur Berechtigungen:** Setz `"matcher": "permission_prompt"` statt `""`.

## Benachrichtigungen funktionieren nicht?

- **macOS, mit `osascript`:** Die Benachrichtigung kommt vom Skripteditor (Script Editor). Hat er keine Berechtigung, schlägt der Befehl stillschweigend fehl. Erlaube sie unter System Settings → Notifications → Script Editor (Systemeinstellungen → Mitteilungen → Skripteditor).
- **Die eingebaute Einstellung zeigt nichts:** Prüf in deinen Systemeinstellungen, ob deine Terminal-App selbst Benachrichtigungen senden darf.
- **In tmux:** Benachrichtigungen erreichen das äußere Terminal standardmäßig nicht. Füg `set -g allow-passthrough on` zu `~/.tmux.conf` hinzu, führ `tmux source-file ~/.tmux.conf` aus und starte Claude Code neu.
- **Linux über SSH, in einem Container oder auf einem Server:** `notify-send` hat keinen Desktop, auf dem es etwas zeigen kann. Schick die Nachricht stattdessen aus dem Hook woandershin (ein Chat-Webhook, ein Benachrichtigungsdienst fürs Handy).
- **In der VS-Code-Erweiterung:** Ein blauer Punkt auf dem Tab einer Sitzung heißt, dass eine Berechtigung aussteht, ein orangefarbener, dass Claude fertig wurde, während der Tab verborgen war; die Sitzungsliste kann nach Needs input filtern (https://code.claude.com/docs/en/vs-code).

## 3. Mehrere Sitzungen: auf einen Blick sehen, welche dich braucht

Für eine Sitzung sind Hooks perfekt. Laufen drei oder vier in verschiedenen Ordnern, sagt dir ein Stapel identischer Benachrichtigungen nicht, welche Sitzung was fragt. Agent Standup zeigt jede Claude-Code-Sitzung auf deinem Rechner als Live-Teamcall, die, die dich brauchen, zuerst.

![Agent Standup: Der Hauptagent wartet auf einen Subagenten, ein anderer arbeitet, zwei sind fertig](../media/hero.jpg)

- **„Braucht dich“, mit der Frage.** Eine Sitzung, die auf eine Berechtigung oder eine Frage wartet, wird rot markiert, mit dem, was sie fragt, und seit wann, im Call, auf dem Board aller Sitzungen und in der Statusleiste von VS Code.
- **In VS Code** eine Benachrichtigung, wenn eine Sitzung deines Workspace anfängt, auf dich zu warten, mit **Go to session**, einmal pro Wartezeit.
- **Nach Gehör:** ein heller Doppelton, wenn ein Agent dich etwas fragt, ein sanftes Klingeln, wenn das Team fertig ist.
- **Im Terminal:** Das kostenlose Plugin `agent-standup-band` fügt über deinem Claude-Code-Prompt eine Zeile hinzu, die die andere Sitzung nennt, die auf dich wartet.
- **Keine Hooks, keine Einrichtung, null Tokens.** Es liest nur die Dateien, die Claude Code ohnehin in `~/.claude` schreibt, und nichts verlässt deinen Rechner. Es zeigt auch Codex- und Mistral-Vibe-Sitzungen.

## Ausprobieren

- **In VS Code oder Cursor:** Such in der Erweiterungsansicht nach „Agent Standup“ und öffne dann den Call über die Aktivitätsleiste.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`.
- **In Claude Code:** `/plugin install agent-standup-band --marketplace Atoll92/agent-standup` für die Zeile über dem Prompt.
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

## Fragen

**Warum kommt die Benachrichtigung ein paar Sekunden zu spät?** Mit Absicht: Claude Code wartet bei einer Berechtigung etwa sechs Sekunden und nach dem Fertigwerden etwa eine Minute, damit du nicht über etwas benachrichtigt wirst, das du ohnehin gerade ansiehst.

**Bekomme ich sie aufs Handy?** Ein Hook kann die Nachricht überallhin schicken, wohin ein Befehl sie schicken kann: an einen Chat-Webhook oder einen Push-Benachrichtigungsdienst. Auch Remote Control von Claude Code hat Push-Benachrichtigungen fürs Handy: https://code.claude.com/docs/en/remote-control

**Ersetzt Agent Standup Hooks?** Nein, sie ergänzen sich. Hooks sagen dir Bescheid über ein Ereignis; Agent Standup zeigt an einem Ort, was alle deine Sitzungen tun und was jede fragt.
