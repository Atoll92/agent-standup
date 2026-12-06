# Uruchamiaj kilka sesji Claude Code równolegle
description: Jak uruchomić kilka sesji Claude Code naraz tak, żeby sobie nie wchodziły w drogę (worktree, sesje w tle, agent teams), i jak zobaczyć, która z nich cię potrzebuje.

Jedna sesja Claude Code jest szybka. Trzy czy cztery naraz są szybsze, dopóki dwie nie zaczną edytować tego samego pliku, jedna nie przeczeka dwudziestu minut na zgodę, czego nie zauważysz, a twój limit nie skończy się przed obiadem. Ta strona zbiera to, co Claude Code oferuje do uruchamiania sesji obok siebie, według jego oficjalnej dokumentacji, i jak nad nimi wszystkimi panować.

## 1. Daj każdej sesji własną kopię kodu: worktree

Dwie sesje w tym samym folderze edytują te same pliki, a Claude Code nie ma blokady, która by temu zapobiegła. Udokumentowana odpowiedź to jeden worktree gita na sesję: osobny checkout tego samego repozytorium, na własnej gałęzi (https://code.claude.com/docs/en/worktrees).

```
claude --worktree feature-auth
```

- **`--worktree <name>`** (lub `-w`) tworzy `.claude/worktrees/<name>/` w katalogu głównym repozytorium, na nowej gałęzi `worktree-<name>`, i tam uruchamia sesję. Bez nazwy Claude Code sam ją wymyśla. Repozytorium musi mieć co najmniej jeden commit.
- **Pull request do przejrzenia:** `claude --worktree "#1234"` (zostaw cudzysłowy).
- **Twojego `.env` i innych nieśledzonych plików** nie ma w nowym worktree. Wypisz je w pliku `.worktreeinclude` w katalogu głównym (ta sama składnia co `.gitignore`), a zostaną skopiowane.
- **Sprzątanie:** gdy wychodzisz z sesji, której worktree nie ma zmian, zostaje usunięty razem z gałęzią; jeśli są zmiany, Claude Code pyta, czy je zachować.
- **Ręcznie** też działa klasyczny sposób: `git worktree add ../project-feature-a -b feature-a`, potem `cd ../project-feature-a && claude`.

## 2. Uruchamianie sesji i przełączanie się między nimi

- **Agent view** (`claude agents`, wersja research preview od Claude Code 2.1.139) wyświetla twoje sesje pogrupowane na Needs input, Working i Completed. `claude --bg "your prompt"` uruchamia sesję w tle; `/bg` wewnątrz sesji przenosi ją do tła; Enter na wierszu ponownie się do niej podłącza (https://code.claude.com/docs/en/agent-view).
- **Aplikacja desktopowa:** **+ New** na pasku bocznym (Cmd+N lub Ctrl+N), Ctrl+Tab do przełączania i widok dzielony, żeby widzieć dwie obok siebie (https://code.claude.com/docs/en/desktop).
- **VS Code:** „Open in New Tab” z palety poleceń, jedna karta na sesję. Niebieska kropka na karcie oznacza czekającą prośbę o zgodę, pomarańczowa, że Claude skończył, gdy karta była ukryta (https://code.claude.com/docs/en/vs-code).
- **W terminalach:** jedna karta terminala lub panel tmux na sesję, każdy we własnym worktree.

## 3. Równolegle w jednej sesji: sub-agenci i agent teams

Nie zawsze potrzebujesz osobnych sesji. Sesja może przekazać pracę **sub-agentom**, którzy działają równolegle i raportują do niej. **Agent teams** idą dalej: członkowie zespołu z własnym kontekstem, którzy wysyłają sobie wiadomości, koordynowani przez sesję-lidera. Są eksperymentalne i domyślnie wyłączone (ustaw `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`); członkowie zespołu pojawiają się w tym samym terminalu albo w podzielonych panelach w tmux lub iTerm2 (https://code.claude.com/docs/en/agent-teams). Członkowie zespołu nie dostają osobnych worktree: dokumentacja radzi, żeby każdy odpowiadał za inne pliki.

## 4. Pilnuj zużycia

Każda sesja liczy się do tego samego planu. Strona o agent view mówi to wprost: dziesięciu agentów działających równolegle zużywa limit mniej więcej dziesięć razy szybciej niż jeden (https://code.claude.com/docs/en/agent-view). Zacznij od dwóch, trzech sesji, pilnuj swoich limitów 5-godzinnego i tygodniowego i do rutynowej pracy używaj mniejszego modelu.

## 5. Odnajdź sesję

- `claude --continue` ponownie otwiera najnowszą sesję w bieżącym folderze; `claude --resume` otwiera wybór sesji, gdzie **Ctrl+A** pokazuje wszystkie projekty, a **Ctrl+W** wszystkie worktree repozytorium (https://code.claude.com/docs/en/sessions).
- Nadawaj sesjom nazwy przy uruchamianiu, `claude -n auth-refactor`, albo później przez `/rename`: wybór sesji robi się dużo czytelniejszy.
- Nie wznawiaj tej samej sesji w dwóch terminalach naraz: obie piszą do jednej transkrypcji. Zamiast tego użyj `--fork-session`, żeby zrobić kopię.

## 6. Zobacz wszystkie sesje naraz i tę, która cię potrzebuje

Tę część Claude Code zostawia tobie: wiedzieć w każdej chwili, co robi każda sesja i która czeka. Agent Standup pokazuje każdą sesję Claude Code na twoim komputerze, gdziekolwiek ją uruchomiono (terminale, worktree, VS Code, aplikacja desktopowa), jako spotkanie zespołu na żywo.

![Agent Standup: agenci jednej sesji pracują, czekają na siebie nawzajem, skończyli](../media/hero.jpg)

- **Tablica wszystkich sesji,** posortowanych według tego, co najpierw cię potrzebuje: potrzebuje cię, twoja kolej, pracuje, czeka na sub-agentów, bezczynna.
- **„Potrzebuje cię”, razem z pytaniem.** Sesja czekająca na zgodę lub odpowiedź jest oznaczona, z tym, o co prosi, i od jak dawna; w rozmowie czerwona linijka podaje nazwę innej sesji, która na ciebie czeka.
- **Limity twojego planu na górze:** ile z okna 5-godzinnego i tygodniowego już zużyłeś, odczytane z plików, które już są na twoim komputerze.
- **W VS Code** liczniki na żywo na pasku stanu i powiadomienie, gdy sesja zaczyna na ciebie czekać. **W terminalu** plugin `agent-standup-band` pokazuje nad promptem linijkę z nazwą sesji, która czeka.
- **Także sesje Codex i Mistral Vibe,** na tej samej tablicy.
- **Bez konfiguracji, zero tokenów.** Czyta tylko pliki sesji, które Claude Code już zapisuje w `~/.claude/projects`; nic nie opuszcza twojego komputera.

## Wypróbuj

- **W VS Code lub Cursor:** wyszukaj „Agent Standup” w widoku Extensions, a potem otwórz rozmowę z paska aktywności.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`.
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

## Pytania

**Ile sesji uruchamiać naraz?** Dokumentacja nie podaje liczby. Prawdziwym limitem są limity twojego planu i twoja własna uwaga: każda sesja, która zatrzyma się, żeby o coś zapytać, czeka, aż spojrzysz.

**Czy worktree izolują wszystko?** Nie. Współdzielą folder `.git` repozytorium, więc gałęzie i commity są wspólne, a wszystko poza repozytorium (baza danych, port, działający serwer deweloperski) pozostaje jednym i tym samym dla wszystkich sesji.

**Czy z agent view jest inaczej?** Agent view uruchamia i wyświetla sesje; Agent Standup pokazuje, co dzieje się w ich środku: kto pracuje nad jakim poleceniem, kto na kogo czeka i prawdziwy wynik na udostępnionym ekranie. Dobrze działają razem.
