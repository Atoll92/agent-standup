# Mehrere Claude-Code-Sitzungen parallel ausführen
description: Wie du mehrere Claude-Code-Sitzungen gleichzeitig laufen lässt, ohne dass sie sich in die Quere kommen (Worktrees, Hintergrundsitzungen, Agent-Teams), und wie du siehst, welche dich braucht.

Eine Claude-Code-Sitzung ist schnell. Drei oder vier gleichzeitig sind schneller, bis zwei davon dieselbe Datei bearbeiten, eine seit zwanzig Minuten unbemerkt auf eine Berechtigung wartet und dein Nutzungslimit schon mittags aufgebraucht ist. Diese Seite fasst zusammen, was Claude Code laut seiner offiziellen Dokumentation bietet, um Sitzungen nebeneinander laufen zu lassen, und wie du den Überblick über alle behältst.

## 1. Gib jeder Sitzung eine eigene Kopie des Codes: Worktrees

Zwei Sitzungen im selben Ordner bearbeiten dieselben Dateien, und Claude Code hat keine Sperre, die das verhindert. Die dokumentierte Lösung ist ein git worktree pro Sitzung: ein separater Checkout desselben Repositorys, auf einem eigenen Branch (https://code.claude.com/docs/en/worktrees).

```
claude --worktree feature-auth
```

- **`--worktree <name>`** (oder `-w`) legt `.claude/worktrees/<name>/` im Wurzelverzeichnis des Repositorys an, auf einem neuen Branch `worktree-<name>`, und startet die Sitzung dort. Ohne Namen denkt sich Claude Code einen aus. Das Repository braucht mindestens einen Commit.
- **Ein Pull Request zum Reviewen:** `claude --worktree "#1234"` (die Anführungszeichen beibehalten).
- **Deine `.env` und andere nicht versionierte Dateien** sind nicht in einem neuen Worktree. Liste sie in einer Datei `.worktreeinclude` im Wurzelverzeichnis auf (gleiche Syntax wie `.gitignore`), dann werden sie hineinkopiert.
- **Aufräumen:** Wenn du eine Sitzung verlässt, deren Worktree keine Änderungen hat, wird er samt Branch entfernt; gibt es Änderungen, fragt Claude Code, ob du sie behalten willst.
- **Von Hand** geht auch der klassische Weg: `git worktree add ../project-feature-a -b feature-a`, dann `cd ../project-feature-a && claude`.

## 2. Sitzungen starten und zwischen ihnen wechseln

- **Agent view** (`claude agents`, eine Research Preview seit Claude Code 2.1.139) listet deine Sitzungen, gruppiert nach Needs input, Working und Completed. `claude --bg "your prompt"` startet eine Sitzung im Hintergrund; `/bg` in einer Sitzung schickt sie dorthin; Enter auf einer Zeile verbindet dich wieder mit ihr (https://code.claude.com/docs/en/agent-view).
- **Die Desktop-App:** **+ New** in der Seitenleiste (Cmd+N oder Ctrl+N), Ctrl+Tab zum Wechseln und eine geteilte Ansicht, um zwei nebeneinander zu sehen (https://code.claude.com/docs/en/desktop).
- **VS Code:** „Open in New Tab“ aus der Befehlspalette, ein Tab pro Sitzung. Ein blauer Punkt auf einem Tab heißt, dass eine Berechtigung wartet, ein orangefarbener, dass Claude fertig wurde, während der Tab verborgen war (https://code.claude.com/docs/en/vs-code).
- **In Terminals:** ein Terminal-Tab oder tmux-Pane pro Sitzung, jede in ihrem eigenen Worktree.

## 3. Parallel innerhalb einer Sitzung: Subagenten und Agent-Teams

Du brauchst nicht immer getrennte Sitzungen. Eine Sitzung kann Arbeit an **Subagenten** abgeben, die parallel laufen und ihr Bericht erstatten. **Agent-Teams** gehen weiter: Teammitglieder mit eigenem Kontext, die sich gegenseitig Nachrichten schicken, koordiniert von einer leitenden Sitzung. Sie sind experimentell und standardmäßig aus (setz `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`); Teammitglieder erscheinen im selben Terminal oder in geteilten Panes in tmux oder iTerm2 (https://code.claude.com/docs/en/agent-teams). Teammitglieder kommen nicht in getrennte Worktrees: Die Dokumentation rät, jedem andere Dateien zuzuteilen.

## 4. Behalte deine Nutzung im Blick

Jede Sitzung zählt gegen denselben Plan. Die Seite zur agent view sagt es klar: Zehn Agenten parallel verbrauchen dein Kontingent ungefähr zehnmal so schnell wie einer (https://code.claude.com/docs/en/agent-view). Fang mit zwei oder drei Sitzungen an, behalte deine 5-Stunden- und Wochenlimits im Auge und nimm für Routinearbeit ein kleineres Modell.

## 5. Eine Sitzung wiederfinden

- `claude --continue` öffnet die neueste Sitzung des aktuellen Ordners wieder; `claude --resume` öffnet eine Auswahl, in der **Ctrl+A** alle Projekte und **Ctrl+W** alle Worktrees des Repositorys zeigt (https://code.claude.com/docs/en/sessions).
- Benenne Sitzungen beim Start, `claude -n auth-refactor`, oder später mit `/rename`: Die Auswahl lässt sich so viel leichter lesen.
- Setz dieselbe Sitzung nicht in zwei Terminals gleichzeitig fort: Beide schreiben in ein Transkript. Nimm stattdessen `--fork-session`, um eine Kopie zu machen.

## 6. Alle Sitzungen auf einmal sehen, und welche dich braucht

Das ist der Teil, den Claude Code dir überlässt: jederzeit zu wissen, was jede Sitzung tut und welche wartet. Agent Standup zeigt jede Claude-Code-Sitzung auf deinem Rechner, egal wo sie gestartet wurde (Terminals, Worktrees, VS Code, die Desktop-App), als Live-Teamcall.

![Agent Standup: Agenten einer Sitzung arbeiten, warten aufeinander, sind fertig](../media/hero.jpg)

- **Ein Board mit allen Sitzungen,** sortiert danach, was dich zuerst braucht: braucht dich, du bist dran, arbeitet, wartet auf Subagenten, untätig.
- **„Braucht dich“, mit der Frage.** Eine Sitzung, die auf eine Berechtigung oder eine Frage wartet, wird markiert, mit dem, was sie fragt, und seit wann; im Call nennt eine rote Zeile eine andere Sitzung, die auf dich wartet.
- **Deine Planlimits oben:** wie viel du von deinem 5-Stunden- und deinem Wochenfenster verbraucht hast, gelesen aus Dateien, die schon auf deinem Rechner liegen.
- **In VS Code** Live-Zähler in der Statusleiste und eine Benachrichtigung, wenn eine Sitzung anfängt, auf dich zu warten. **Im Terminal** zeigt das Plugin `agent-standup-band` über deinem Prompt eine Zeile, die die wartende Sitzung nennt.
- **Auch Codex- und Mistral-Vibe-Sitzungen,** auf demselben Board.
- **Keine Einrichtung, null Tokens.** Es liest nur die Sitzungsdateien, die Claude Code ohnehin in `~/.claude/projects` schreibt; nichts verlässt deinen Rechner.

## Ausprobieren

- **In VS Code oder Cursor:** Such in der Erweiterungsansicht nach „Agent Standup“ und öffne dann den Call über die Aktivitätsleiste.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`.
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

## Fragen

**Wie viele Sitzungen sollte ich gleichzeitig laufen lassen?** Die Dokumentation nennt keine Zahl. Die Limits deines Plans und deine eigene Aufmerksamkeit sind die eigentliche Grenze: Jede Sitzung, die anhält, um dich etwas zu fragen, wartet, bis du hinsiehst.

**Isolieren Worktrees alles?** Nein. Sie teilen sich den `.git`-Ordner des Repositorys, Branches und Commits sind also gemeinsam, und alles außerhalb des Repositorys (eine Datenbank, ein Port, ein laufender Dev-Server) bleibt für alle Sitzungen ein und dasselbe.

**Ist es mit der agent view anders?** Die agent view startet und listet Sitzungen; Agent Standup zeigt, was in ihnen passiert: wer an welchem Befehl arbeitet, wer auf wen wartet, und die echte Ausgabe auf einem geteilten Bildschirm. Beide ergänzen sich gut.
