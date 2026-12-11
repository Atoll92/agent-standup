# Claude Duet und deine Claude-Code-Sitzungen
description: Was Claude Duet, Anthropics Agent für die Arbeit, mit deinen Claude-Code-Sitzungen macht, wo es läuft, was es an Nutzung kostet und wie du jede Sitzung auf deinem Rechner siehst, egal wer sie gestartet hat.

Claude Duet ist Anthropics proaktiver Agent für die Arbeit und seit dem 10. Dezember 2026 keine Research Preview mehr. Es behält deine E-Mails und deinen Kalender im Blick, schickt dir jeden Morgen ein Briefing, führt eine To-do-Liste, die es mit dir teilt, und kann deine Claude-Code-Sitzungen und Cowork-Aufgaben starten oder ihnen Nachrichten schicken. Diese Seite fasst zusammen, was Anthropics eigene Seiten über Duet und Claude Code sagen, und wie du auf deinem Rechner siehst, was diese Sitzungen tun.

## 1. Was Claude Duet ist

- **Eine eigenständige App,** für Mac, iOS, Android und im Web (https://claude.ai/duet). Anthropic nennt es „a proactive AI agent for work“ (https://claude.com/product/claude-duet).
- **Es läuft in der Cloud.** Duet hat eine eigene virtuelle Maschine mit eigenem Browser und arbeitet deshalb weiter, wenn dein Laptop zugeklappt ist. Auf einem Mac kann es außerdem Apps benutzen und Ordner lesen, die du freigibst (https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **Ein fortlaufendes Gespräch und ein Tab „Tasks“:** Du gibst ihm Ziele wie einem Teammitglied, und der Tab „Tasks“ zeigt, woran es gerade arbeitet (https://claude.com/resources/articles/claude-duet-waitlist-lifted).
- **Es fragt vor riskanten Aktionen** wie Zahlungen und Löschungen nach, mit einer Karte, die seine Empfehlung zeigt. Für den Rest kannst du feste Regeln festlegen.
- **Wer es nutzen kann:** die Pläne Pro, Max, Ultra und Team, in 153 Ländern. Für Team-Pläne wird es am 17. Dezember 2026 eingeschaltet. Im EWR, im Vereinigten Königreich und in der Schweiz ist es noch nicht verfügbar. Enterprise ist in einer privaten Beta.

## 2. Was es mit Claude Code macht

- **Es kann eine Claude-Code-Sitzung oder ein Projekt** aus der App heraus starten und deinen bestehenden Sitzungen, Projekten und Cowork-Aufgaben Nachrichten schicken (klassischen Projekten nicht).
- **Es fragt, bevor es einer Sitzung eine Nachricht schickt,** außer du erlaubst es dauerhaft. Seit dem Dezember-Update kann es deinen Claude-Code-Sitzungen Nachrichten schicken, ohne jedes Mal eine Berechtigungskarte zu zeigen, und der Auto mode prüft jede Nachricht.
- **Du bestimmst, was es sieht:** Settings > General im Web, Settings auf dem Handy, Settings > Connections > Other Claude apps auf dem Mac. Du kannst auswählen, welche Projekte es sieht. In einem Team-Plan entscheiden die Owner, ob Duet mit den Chats, Projekten, Claude-Code-Sitzungen und Cowork-Aufgaben jeder Person arbeiten darf.
- **Bei einer Sitzung auf deinem Rechner** bittet es dich womöglich zuerst, den Chat auf deine vertrauenswürdigen Geräte zu beschränken.

Anthropics Seiten sagen nicht, ob eine Sitzung, die Duet startet, auf deinem Rechner oder in der Cloud läuft, und auch nicht, wie Duet deine bestehenden Sitzungen findet. Sieh in der App nach, welche Art du bekommst.

## 3. Behalte deine Nutzung im Blick

Die Arbeit von Duet zählt auf dieselben Limits wie Claude und Claude Code. Seine Hintergrundarbeit (das Morgen-Briefing und die regelmäßigen Checks) zählt auf dein Wochenlimit, aber nicht auf dein 5-Stunden-Limit, und pausiert, wenn du dieses Limit erreichst. Jede Claude-Code-Sitzung, die es startet oder beschäftigt hält, verbraucht deinen Plan wie eine, die du selbst gestartet hast.

## 4. Was Duet dir zeigt und was nicht

Duet sagt dir in seinem Hauptthread, wenn eine Aufgabe erledigt ist oder eine Entscheidung braucht, und du kannst seinem Browser zusehen und übernehmen. Es prüft deine Konten alle paar Stunden und sieht etwas Dringendes also womöglich nicht sofort. Was es nicht zeigt, ist, was in jeder Claude-Code-Sitzung passiert: welcher Befehl läuft, welcher Subagent feststeckt, welche Sitzung seit zwanzig Minuten auf eine Berechtigung wartet.

## 5. Sieh jede Claude-Code-Sitzung auf deinem Rechner, egal wer sie gestartet hat

Agent Standup zeigt jede Claude-Code-Sitzung auf deinem Rechner als Live-Teamcall: die, die du in einem Terminal, in VS Code oder in der Desktop-App gestartet hast, und die, die Duet gestartet oder angeschrieben hat, solange sie auf diesem Rechner laufen. Es liest die Sitzungsdateien, die Claude Code ohnehin schreibt, deshalb spielt es keine Rolle, wer die Anweisung gegeben hat.

![Agent Standup: Agenten einer Sitzung arbeiten, warten aufeinander, sind fertig](../media/hero.jpg)

- **Ein Board mit allen Sitzungen,** sortiert danach, was dich zuerst braucht: braucht dich, du bist dran, arbeitet, wartet auf Subagenten, untätig.
- **„Braucht dich“, mit der Frage.** Eine Sitzung, die auf eine Berechtigung oder eine Frage wartet, wird markiert, mit dem, was sie fragt, und seit wann.
- **Subagenten** erscheinen als eigene Figuren neben ihrem Lead, und ein geteilter Bildschirm zeigt die Befehle mit ihrer Ausgabe und die bearbeiteten Dateien.
- **Deine Planlimits oben:** wie viel du von deinem 5-Stunden- und deinem Wochenfenster verbraucht hast, die Arbeit von Duet eingeschlossen, gelesen aus Dateien, die schon auf deinem Rechner liegen.
- **Cowork-Aufgaben** auf deinem Mac erscheinen auf demselben Board, ebenso Codex- und Mistral-Vibe-Sitzungen.
- **Keine Einrichtung, null Tokens.** Nichts verlässt deinen Rechner.

Agent Standup sieht nicht, was in der Cloud läuft: die eigene virtuelle Maschine von Duet, seine Arbeit mit E-Mails und im Browser oder eine Claude-Code-Sitzung im Web.

## Ausprobieren

- **In VS Code oder Cursor:** Such in der Erweiterungsansicht nach „Agent Standup“ und öffne dann den Call über die Aktivitätsleiste.
- **Im Terminal, ohne etwas zu installieren** (Node 18 oder neuer): `npx @double_geste/agent-standup@latest --open`.
- **Als Desktop-App** für macOS, Windows und Linux, unter https://agent-standup.com

## Fragen

**Ist Claude Duet ein Pair-Programming-Modus für Claude Code?** Nein. Es ist eine eigene App, ein Agent für die Arbeit über deine E-Mails, deinen Kalender und deine Claude-Apps hinweg. Es kann Claude-Code-Sitzungen starten und ihnen Nachrichten schicken, ist aber keine neue Art, mit zwei Agenten zu programmieren.

**Braucht Agent Standup etwas von Duet?** Nein. Es verbindet sich weder mit Duet noch mit deinem Claude-Konto. Es liest die Claude-Code-Sitzungsdateien auf deinem Rechner, egal wer die Sitzung gestartet hat.

**Werden die Sitzungen von Duet im Call als Duet-Sitzungen gekennzeichnet?** Noch nicht: Sie erscheinen wie jede andere Sitzung. Wir sehen uns an, wie wir sie unterscheiden können, sobald wir eine davon auf einem echten Rechner sehen.
