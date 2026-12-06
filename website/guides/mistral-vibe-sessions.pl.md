# Przeglądarka sesji Mistral Vibe
description: Śledź i odtwarzaj swoje sesje i sub-agentów Mistral Vibe jako rozmowę na żywo, w obu formatach logów Vibe. Darmowy, lokalny, zero tokenów.

Mistral Vibe, agent programistyczny Mistrala (polecenie `vibe`), prowadzi pełny log każdej sesji, ale w formie przeznaczonej dla programu, nie dla ciebie. Agent Standup czyta te logi i pokazuje każdą sesję Vibe jako rozmowę na żywo: co wpisałeś, co mówi agent, każde wywołanie narzędzia z prawdziwym wynikiem, jego listę zadań i sub-agentów, którzy dołączają do rozmowy pod nazwami nadanymi im przez lidera. Twoje sesje Vibe pojawiają się obok sesji Claude Code i Codex.

## Co widzisz

- **Każde wywołanie narzędzia z prawdziwym wynikiem**, i czy się nie powiodło.
- **Utworzone lub zmienione pliki** i listę zadań agenta.
- **Jego sub-agentów**, każdego dołączającego do rozmowy z poleceniem, które dostał, i odpowiedzią, którą odesłał.
- **Kiedy Vibe cię potrzebuje:** sesja czekająca na twoją zgodę lub odpowiedź jest pokazana jako „potrzebuje cię”, bo Vibe to zapisuje.
- **Jego rozumowanie**, pokazane jako wewnętrzne myśli agenta, i sumy tokenów.
- **Tablica wszystkich sesji**, Vibe, Claude Code i Codex razem.
- **Powtórka** dowolnej wcześniejszej sesji Vibe.

## Oba formaty Vibe

Vibe trzyma swoje sesje w `~/.vibe/logs/session` (lub w `$VIBE_HOME`), w dwóch formatach, a Agent Standup czyta oba:

- **Obecny silnik** (domyślny od Vibe 2.26) zapisuje dla każdej sesji migawki i dziennik, z czasem każdego zdarzenia, więc rozmowa jest dokładna. Sub-agent nie zostawia tam własnej historii: widzisz, o co poprosił go lider i co odpowiedział.
- **Wcześniejszy silnik** (`vibe --legacy-harness` i starsze wersje) zapisuje jedną wiadomość na linię, bez czasów, i zapisuje na koniec każdego kroku. Tu widzisz też każde polecenie samego sub-agenta.

Agent Standup nigdy nie zapisuje w folderze Vibe i nie wywołuje żadnego modelu, żeby pokazać sesje: zero tokenów i nic nie opuszcza twojego komputera. Sprawdzone na prawdziwych sesjach Vibe 2.26.1.

## Wypróbuj

- **W VS Code, Cursor lub Windsurf:** wyszukaj „Agent Standup” w widoku Extensions.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

Żeby pominąć Vibe, użyj ustawienia `agentStandup.vibe` w VS Code albo `--vibe off` w wierszu poleceń. Jeśli Vibe zapisuje logi gdzie indziej (`session_logging.save_dir`), wskaż Agent Standup ten folder domowy przez `--vibe /path/to/vibe-home`.

## Pytania

**Czy zużywa mój limit w Mistralu?** Nie. Czyta tylko pliki, które już są na twoim dysku.

**Czy to open source?** Tak, na licencji MIT: https://github.com/Atoll92/agent-standup . Niezwiązany z Mistral AI.
