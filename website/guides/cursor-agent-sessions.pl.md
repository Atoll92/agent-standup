# Przeglądarka sesji Cursor Agent CLI
description: Śledź i odtwarzaj swoje sesje i sub-agentów Cursor Agent CLI jako rozmowę na żywo: wywołania narzędzi, pytania czekające na ciebie, koniec każdej tury. Darmowy, lokalny, zero tokenów.

Cursor Agent CLI, agent programistyczny Cursora w terminalu (polecenie `agent` lub `cursor-agent`), zapisuje na twoim dysku transkrypt każdego czatu. Agent Standup czyta te transkrypty i pokazuje każdą sesję Cursora jako rozmowę na żywo: co wpisałeś, co mówi agent, każde wywołanie narzędzia, które wykonuje, i jego sub-agentów, którzy dołączają do rozmowy z zadaniem powierzonym im przez lidera. Twoje sesje Cursora pojawiają się obok sesji Claude Code, Codex, Mistral Vibe i Antigravity.

## Co widzisz

- **Każde wywołanie narzędzia:** polecenia, które uruchamia, pliki, które czyta i edytuje, jego wyszukiwania i pytania do ciebie.
- **Jego sub-agentów:** każdy Task uruchomiony przez lidera dołącza do rozmowy jako osobna postać, z poleceniem, które dostał. Gdy sub-agent pracuje na pierwszym planie, lider jest pokazany jako czekający na niego.
- **Kiedy Cursor cię potrzebuje:** sesja, która zatrzymuje się na pytaniu do ciebie, jest pokazana jako „potrzebuje cię”. Gdy odpowiesz albo odrzucisz pytanie, przestaje tak być.
- **Koniec każdej tury**, więc zakończona sesja jest pokazana jako zakończona.
- **Tytuł, który Cursor nadał czatowi**, i folder, w którym działa.
- **Tablica wszystkich sesji**, Cursor, Claude Code, Codex, Mistral Vibe i Antigravity razem.
- **Powtórka** dowolnej wcześniejszej sesji Cursora.

Nie widać: wyniku każdego wywołania narzędzia, którego Cursor nie zapisuje w transkrypcie, obrazów i sum tokenów.

## Gdzie Cursor trzyma swoje sesje

Wszystko jest w `~/.cursor` (lub `$CURSOR_DATA_DIR`):

- **Transkrypty**, jeden na czat, w `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`, a własne transkrypty sub-agentów w folderze `subagents/` obok.
- **Tytuł i folder każdego czatu**, w `chats/<hash>/<id>/meta.json`.

Agent Standup tylko czyta te pliki, a długi transkrypt czyta po kawałku, zamiast czytać całość od nowa przy każdym odświeżeniu. Nigdy nie zapisuje w folderze Cursora i nie wywołuje żadnego modelu, żeby pokazać sesje: zero tokenów i nic nie opuszcza twojego komputera.

Chodzi o Cursor Agent CLI oraz czaty w Agents Window, które używają tych samych transkryptów. Czaty w edytorze Cursora są przechowywane inaczej i nie są czytane.

## Wypróbuj

- **W VS Code, Cursor lub Windsurf:** wyszukaj „Agent Standup” w widoku Extensions.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

Żeby pominąć sesje Cursora, użyj ustawienia `agentStandup.cursor` w VS Code albo `--cursor off` w wierszu poleceń. Jeśli Cursor trzyma pliki gdzie indziej, wskaż Agent Standup ten folder przez `--cursor /path/to/cursor-home`.

## Pytania

**Czy zużywa moje zapytania w Cursorze?** Nie. Czyta tylko pliki, które już są na twoim dysku.

**Czy to to samo co rozszerzenie Agent Standup w Cursorze?** Nie, to dwie różne rzeczy. Rozszerzenie instaluje się w Cursorze tak jak w VS Code, z Open VSX, i pokazuje każdą sesję na twoim komputerze. Czytanie sesji Cursor Agent CLI to osobna funkcja, domyślnie włączona wszędzie, gdzie działa aplikacja.

**Czy to open source?** Tak, na licencji MIT: https://github.com/Atoll92/agent-standup . Niezwiązany z Anysphere ani z Cursorem.
