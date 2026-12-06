# Co Claude Code zapisuje na dysku podczas pracy
description: Gdzie Claude Code trzyma transkrypcje, sub-agentów, bieżący stan i wyniki poleceń w tle, i jak na ich podstawie stwierdzić, czy agent skończył, utknął, czy czeka na ciebie.

Chciałem mieć trzy odpowiedzi o moich agentach programistycznych bez przełączania kart przez cały dzień: czy skończył, czy utknął, czy na mnie czeka? Claude Code nie daje do tego API, ale też go nie potrzebuje: już na bieżąco zapisuje na dysku wszystko, co robi. To moje notatki z kilku miesięcy czytania tych plików, dla każdego, kto chce na nich coś zbudować. Wszystko poniżej sprawdziłem na prawdziwych sesjach, od Claude Code 2.1.59 do 2.1.310. Nic z tego nie jest udokumentowanym interfejsem, więc licz się ze zmianami.

## Transkrypcja: jedna linia JSON na zdarzenie

Każda sesja to plik:

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` to katalog, w którym uruchomiono sesję, z każdym znakiem, który nie jest literą ani cyfrą, zamienionym na `-`. Czyli `/Users/you/my.app` staje się `-Users-you-my-app`. Jeśli ustawisz `CLAUDE_CONFIG_DIR`, całe drzewo przenosi się tam.

Plik jest tylko dopisywany: jeden obiekt JSON na linię, zapisywany w trakcie działania sesji. Większość linii to rekordy `user` lub `assistant` z `timestamp`, `cwd` i `message`, którego `content` jest listą bloków: `text`, `tool_use` (model wywołuje narzędzie) i `tool_result` (odpowiedź, niesiona przez rekord `user`). Każdy rekord mówi też w `entrypoint`, co uruchomiło sesję: `cli` dla terminala, `claude-vscode` dla panelu VS Code, `claude-desktop` dla aplikacji desktopowej, `sdk-cli` dla `claude -p` i programów zbudowanych na Agent SDK.

Trzy rzeczy w środku warto znać.

- **Jak kończy się tura.** Nowsze wersje dodają `stop_reason` do każdej wiadomości asystenta: `tool_use`, gdy model zaraz wywoła narzędzie, `end_turn`, gdy oddaje ci rozmowę. To jedno pole to najczystszy sygnał „czy skończył?”, jaki istnieje. Starsze wersje (2.1.59 nadal tak robi) zapisują zdanie przed wywołaniem narzędzia w ogóle bez `stop_reason`, więc kod czytający transkrypcje musi sobie radzić z jego brakiem.
- **Co Claude Code zanotował o wywołaniu.** Rekord `user` niosący `tool_result` często ma obok pole `toolUseResult`: własną, ustrukturyzowaną notatkę Claude Code o wywołaniu. Dla `Edit` lub `Write` zawiera `structuredPatch`, czyli fragmenty zmiany. Jest bogatsze niż tekst, który widzi model, i dzięki niemu możesz pokazać faktyczny diff, który nałożył agent.
- **Lista zadań.** Lista zadań modelu to wejście jego wywołań `TodoWrite`: tablica elementów z treścią i stanem (oczekujące, w toku, ukończone). Przeczytaj najnowszą, a masz plan i postęp.

Gdy rozmowa zostaje skompaktowana, rekord `system` z `subtype: "compact_boundary"` oznacza to miejsce, a podsumowanie, które następuje, przychodzi jako rekord `user` oznaczony `isCompactSummary: true`. Wygląda jak wiadomość od ciebie, ale nią nie jest. Rekordy oznaczone `isMeta` też nie są twoje.

## Sub-agenci mają własne pliki

Transkrypcja sub-agenta nie jest w głównym pliku. Leży w folderze nazwanym jak sesja, obok niego:

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

W nowszych wersjach `.meta.json` mówi `"finished": true`, gdy sub-agent skończy. Sub-agenci uruchomieni przez workflow są poziom niżej, w `subagents/workflows/<run>/agent-*.jsonl`, a każde uruchomienie ma też `journal.jsonl`, który nie jest agentem. Rekordy oznaczone `isSidechain: true` należą do sub-agenta, nie do lidera: pomijaj je, gdy liczysz tury lidera.

Żeby wiedzieć, kto kogo uruchomił, dopasuj wywołania `tool_use` lidera (polecenie, które wydał) do `tool_result`, który dostał z powrotem (raportu sub-agenta).

## Bieżący stan: ~/.claude/sessions

Transkrypcja mówi, co się stało. Do tego, co dzieje się teraz, Claude Code trzyma jeden mały plik na każdy działający proces:

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

`status` to `busy`, gdy agent pracuje, `idle` przy prompcie i `waiting`, gdy otwarte jest menu. To twoja odpowiedź na „czy na mnie czeka?”. Terminal zapisuje ten plik od 2.1.221, a panel VS Code, aplikacja desktopowa i Agent SDK od 2.1.269. Trzy pułapki:

- **`waiting` to nie zawsze pytanie.** `waitingFor` mówi dlaczego: `permission prompt` i `input needed` to prawdziwe prośby, ale `dialog open` znaczy, że osoba sama otworzyła okno dialogowe (`/model`, `/config`, `/resume`…). Traktuj to jako bezczynność, bo inaczej każde `/model` będzie wyglądać jak agent proszący o pomoc.
- **Plik żyje dłużej niż jego proces.** Zabity proces nie sprząta po sobie. Sprawdź, czy `pid` nadal żyje, zanim zaufasz plikowi.
- **Oczekującego wywołania często brakuje w transkrypcji.** Gdy menu jest otwarte, wywołanie narzędzia, które za nim stoi, może jeszcze nie być zapisane. Zatwierdzenie planu (`ExitPlanMode`) zapisuje się dopiero po odpowiedzi, a pierwsze pytanie sesji może pojawić się z opóźnieniem. Sam plan jest już na dysku, w `~/.claude/plans/<name>.md`.

## Polecenia w tle piszą do folderu tymczasowego

Polecenie uruchomione w tle na bieżąco zapisuje swój wynik do pliku w systemowym folderze tymczasowym:

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

Na macOS to `/tmp/claude-501/…`. Śledź go przez tail, a zobaczysz przebieg testów lub build, które transkrypcja podsumuje dopiero później.

## Gdy nie ma transkrypcji

Przy ustawionym `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1` sesja zapisuje plik stanu, ale żadnej transkrypcji, i mówi „Transcript saving is off”. Sesja uruchomiona z odziedziczonym znacznikiem `CLAUDE_CODE_CHILD_SESSION` nie zapisuje żadnego z nich. Więc „brak transkrypcji” nie zawsze znaczy „brak sesji”.

## Dla porównania: Codex

Codex od OpenAI trzyma jeden plik „rollout” na wątek, posortowany według daty: `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`. Jego aplikacja desktopowa później kompresuje nieużywane wątki (`.jsonl.zst`), a nazwy wątków są w `~/.codex/session_index.jsonl`. Inny format, ale ta sama idea: log, który jest tylko dopisywany i który możesz czytać, o nic nie pytając narzędzia.

## Jeśli budujesz na tych plikach

- **Czytaj, nigdy nie zapisuj.** Te pliki należą do działającego programu.
- **Czytaj przyrostowo.** Zapamiętaj offset w bajtach, na którym skończyłeś, czytaj tylko to, co dopisano od tamtej pory, i zostaw do następnego przebiegu ostatnią, niedopisaną linię. Ponowne parsowanie 50-megabajtowej transkrypcji co sekundę to najszybszy sposób, żeby wentylator laptopa ruszył pełną parą.
- **Toleruj brakujące pola.** `claude` w twoim terminalu może być o miesiące starszy niż ten w edytorze, a oba zapisują do tego samego folderu.
- **Pomijaj foldery tymczasowe.** Testy i skrypty uruchamiają jednorazowe sesje w `/tmp`, a rzadko chcesz je widzieć.

| Pytanie | Gdzie jest odpowiedź |
|---|---|
| Czy skończył? | Ostatnia wiadomość asystenta ma `stop_reason: "end_turn"`, a plik stanu mówi `idle` |
| Czy na mnie czeka? | Plik stanu mówi `waiting`, a `waitingFor` nie jest `dialog open` |
| Czy utknął? | `busy`, ale od kilku minut nic nowego w transkrypcji ani w wyniku zadania |
| Co robi? | Ostatni blok `tool_use`, jego `toolUseResult` i najnowsza lista `TodoWrite` |
| Którzy sub-agenci jeszcze działają? | `subagents/*.meta.json` bez `"finished": true` |

## Co z tego zbudowałem

To wszystko czyta [Agent Standup](https://agent-standup.com). Pokazuje każdą sesję Claude Code, Codex i Mistral Vibe na twoim komputerze jako rozmowę wideo na żywo: każdy agent to postać przed kamerą, ten, który pracuje, udostępnia ekran (prawdziwy wynik polecenia, diff albo przebieg testów), a ten, który cię potrzebuje, podnosi rękę. Czyta tylko pliki opisane wyżej, więc kosztuje zero tokenów i działa z sesjami uruchomionymi gdziekolwiek. Jest darmowy i na licencji MIT: https://github.com/Atoll92/agent-standup

Wypróbuj bez instalowania czegokolwiek (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`
