# Przeglądarka sesji Codex
description: Śledź i odtwarzaj swoje sesje OpenAI Codex (aplikacja desktopowa i CLI) jako rozmowę na żywo: prompty, polecenia z wynikami, zmiany w plikach. Darmowy, lokalny, zero tokenów.

Codex, zarówno aplikacja desktopowa, jak i wiersz poleceń `codex`, zapisuje każdy wątek na twoim komputerze, ale te zapisy to długie pliki JSON, które trudno czytać. Agent Standup je czyta i odgrywa każdą sesję Codex jako rozmowę na żywo: co wpisałeś, co mówi agent, każde polecenie z prawdziwym wynikiem i pliki, które zmienia. Twoje sesje Codex pojawiają się obok sesji Claude Code i Mistral Vibe.

## Co widzisz

- **Co wpisałeś i co mówi agent**, na bieżąco, w trakcie sesji.
- **Każde polecenie z prawdziwym wynikiem**, i czy się nie powiodło.
- **Utworzone lub zmienione pliki**, wyszukiwania w sieci, wywołania MCP i pytania, które zadaje ci Codex.
- **Podsumowania jego rozumowania**, pokazane jako wewnętrzne myśli agenta.
- **Liczby tokenów** i koniec każdej tury.
- **Sub-agenci Codex** w rozmowie swojego lidera, każdy z własną nazwą, poleceniami, wynikami, liczbą tokenów i raportem końcowym. Dołączają też sub-agenci sub-agenta.
- **Tablica wszystkich sesji**, Codex, Claude Code i Mistral Vibe razem, z tymi, które cię potrzebują, na górze.
- **Powtórka** dowolnej wcześniejszej sesji Codex, z podsumowaniem.

## Jak to działa

Codex zapisuje jeden plik „rollout” na wątek w `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl` (lub w `$CODEX_HOME`), a nazwy wątków w `session_index.jsonl`. Agent Standup czyta te pliki i nic więcej w folderze Codex. Nigdy tam nie zapisuje i nie wywołuje żadnego modelu, żeby je pokazać: zero tokenów i nic nie opuszcza twojego komputera.

Polecenie pojawia się w rozmowie, gdy się zakończy, bo dopiero wtedy Codex je zapisuje. Krótkie automatyczne przeglądy, które Codex robi przed niektórymi poleceniami, nie są pokazywane jako sesje. Wątek sub-agenta nie jest osobną sesją: dołącza do rozmowy wątku, który go uruchomił, i trzyma tę sesję na górze listy, dopóki pracuje.

## Wypróbuj

- **W VS Code, Cursor lub Windsurf:** wyszukaj „Agent Standup” w widoku Extensions.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

Żeby pominąć Codex, użyj ustawienia `agentStandup.codex` w VS Code albo `--codex off` w wierszu poleceń. Żeby czytać sesje Codex z innego folderu: `--codex /path/to/codex-home`.

## Pytania

**Czy działa z aplikacją desktopową Codex?** Tak. Aplikacja desktopowa i wiersz poleceń zapisują te same pliki.

**Czy zużywa mój limit w OpenAI?** Nie. Czyta tylko pliki, które już są na twoim dysku.

**Czy to open source?** Tak, na licencji MIT: https://github.com/Atoll92/agent-standup . Niezwiązany z OpenAI.
