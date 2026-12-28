# Przeglądarka sesji Antigravity CLI
description: Śledź i odtwarzaj swoje sesje i sub-agentów Antigravity CLI (agy) jako rozmowę na żywo: polecenia z ich wynikiem, odpowiedź w trakcie pisania, prośby o zgodę. Darmowy, lokalny, zero tokenów.

Antigravity CLI, agent programistyczny Google w terminalu (polecenie `agy`), trzyma na twoim dysku pełny zapis każdej rozmowy, rozłożony na transkrypty i dwie bazy SQLite. Agent Standup je czyta i pokazuje każdą sesję Antigravity jako rozmowę na żywo: co wpisałeś, co mówi agent, każde polecenie z prawdziwym wynikiem, pliki, które zmienia, i jego sub-agentów, którzy dołączają do rozmowy w roli nadanej im przez agy. Twoje sesje Antigravity pojawiają się obok sesji Claude Code, Codex i Mistral Vibe.

## Co widzisz

- **Każde polecenie i wywołanie narzędzia z prawdziwym wynikiem** i kodem wyjścia, i czy się nie powiodło.
- **Odpowiedź w trakcie pisania:** kiedy agy pisze długą odpowiedź, wypełnia ona udostępniony ekran jak strona, linia po linii, a głos może ją czytać od pierwszych pełnych akapitów. Wcześniej dymek lidera pokazuje jego rozumowanie, zdanie po zdaniu.
- **Pliki, które przeczytał, utworzył lub zmienił**, i jego listę zadań.
- **Jego sub-agentów**, każdego dołączającego do rozmowy z poleceniem, które dostał, i wiadomością, którą odesłał.
- **Kiedy agy cię potrzebuje:** sesja z otwartą prośbą o zgodę jest pokazana jako „potrzebuje cię”, bo agy zapisuje tę prośbę. Sesja, której tura się skończyła, a polecenie wciąż działa w tle albo sub-agent wciąż pracuje, jest pokazana jako czekająca.
- **Jego model i tokeny**, i jego rozumowanie jako wewnętrzne myśli agenta.
- **Tablica wszystkich sesji**, Antigravity, Claude Code, Codex i Mistral Vibe razem.
- **Powtórka** dowolnej wcześniejszej sesji Antigravity.

## Gdzie agy trzyma swoje sesje

Wszystko jest w `~/.gemini/antigravity-cli`:

- **Transkrypty**, jeden na rozmowę, w `brain/<id>/.system_generated/logs/`. Agent Standup czyta `transcript_full.jsonl`: krótszy `transcript.jsonl` obok przycina każde długie pole do jego dwóch końców, więc długa odpowiedź lub wynik polecenia traci środek.
- **Sub-agenci**, w `brain/<id>/.system_generated/subagents/`, każdy jako osobna rozmowa.
- **Dwie bazy SQLite:** `conversation_summaries.db` z tytułem, folderem i stanem wykonania każdej rozmowy oraz `conversations/<id>.db` z otwartą prośbą o zgodę i odpowiedzią, która wciąż się pisze.

Agent Standup tylko czyta te pliki. Bazy są otwierane tylko do odczytu, przez wbudowany w Node `node:sqlite` (Node 22.13 lub nowszy, który mają VS Code i aplikacja desktopowa), w sposób, który nie zostawia po sobie żadnego pliku. Na starszym Node każda sesja nadal jest pokazana na podstawie transkryptu, bez otwartej prośby i bez odpowiedzi w trakcie pisania. Nigdy nie zapisuje w folderze agy i nie wywołuje żadnego modelu, żeby pokazać sesje: zero tokenów i nic nie opuszcza twojego komputera.

Jeszcze nie pokazywane: Antigravity IDE, które przechowuje rozmowy w inny sposób, oraz wynik na żywo polecenia pozostawionego w tle.

## Wypróbuj

- **W VS Code, Cursor lub Windsurf:** wyszukaj „Agent Standup” w widoku Extensions.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

Żeby pominąć Antigravity, użyj ustawienia `agentStandup.antigravity` w VS Code albo `--antigravity off` w wierszu poleceń. Jeśli agy trzyma pliki gdzie indziej, wskaż Agent Standup ten folder przez `--antigravity /path/to/antigravity-cli`.

## Pytania

**Czy zużywa mój limit w Gemini?** Nie. Czyta tylko pliki, które już są na twoim dysku.

**Czy moja sesja Claude Code może poprosić Antigravity o drugą opinię?** Tak: `agent-standup ask "QUESTION" --with agy` uruchamia agy tylko do odczytu na twoim pytaniu, a jego odpowiedź dołącza do rozmowy jako sub-agent sesji, która zapytała.

**Czy to open source?** Tak, na licencji MIT: https://github.com/Atoll92/agent-standup . Niezwiązany z Google.
