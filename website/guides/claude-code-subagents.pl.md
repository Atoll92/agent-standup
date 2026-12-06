# Monitor sub-agentów Claude Code
description: Zobacz na żywo, który sub-agent Claude Code pracuje, utknął, czeka na innego albo przepala tokeny, na podstawie plików sesji, które Claude Code i tak zapisuje. Darmowy, lokalny, zero tokenów.

Gdy sesja Claude Code przekazuje pracę sub-agentom, terminal pokazuje jedną linijkę na agenta i niewiele więcej. Trudno stwierdzić, który sub-agent jeszcze pracuje, który czeka na innego, który utknął na długim poleceniu, a która sesja stoi na prompcie i czeka na ciebie. Agent Standup odpowiada na te pytania, czytając pliki, które Claude Code już zapisuje, i pokazuje każdego agenta każdej sesji jako rozmowę na żywo.

## Co widzisz

- **Kto pracuje, czeka, a kto utknął.** Każdy agent ma jeden status: pracuje (i nad czym), czeka na innego agenta (na którego), potrzebuje cię (otwarta prośba o zgodę lub pytanie) albo gotowe. Kafelek jest oznaczany, gdy polecenie trwa ponad minutę albo gdy pracujący agent milczy od trzech minut.
- **Całe drzewo sub-agentów.** Ty, lider, jego sub-agenci i ich sub-agenci, z poleceniem, które każdy dostał, i raportem, który odesłał.
- **Tokeny każdego agenta.** Wejście, wyjście, zapisy i odczyty z cache, liczone raz na wiadomość, tak jak zapisuje je Claude Code, więc drogi sub-agent od razu się wyróżnia.
- **Prawdziwa praca.** Gdy agent pracuje, jego ekran jest udostępniany w rozmowie: polecenie i jego prawdziwy wynik, plik, który czyta, albo dokładny diff, który nakłada.
- **Wszystkie sesje naraz.** Tablica wszystkich twoich sesji Claude Code, posortowanych według tego, co najpierw cię potrzebuje.
- **Powtórka.** Otwórz dowolną wcześniejszą sesję, przewijaj ją, zobacz oś czasu, kto kiedy pracował, i dostań podsumowanie uruchomionych poleceń i zmienionych plików.

## Jak to działa i ile kosztuje

Claude Code na bieżąco zapisuje każdą sesję na dysku, w `~/.claude/projects/<folder>/<session>.jsonl`, a każdego sub-agenta we własnym pliku obok. Agent Standup czyta te pliki i tylko je czyta: nigdy tam nie zapisuje, nie potrzebuje hooków ani konfiguracji i nie wywołuje Claude, żeby pokazać rozmowę. Kosztuje zero tokenów i nic nie opuszcza twojego komputera. Jedyne opcjonalne funkcje, które wywołują model, to tłumaczenie rozmowy na francuski, hiszpański lub brazylijski portugalski oraz tryb żartów, oba przez twoje własne logowanie do Claude.

## Wypróbuj

- **W VS Code lub Cursor:** wyszukaj „Agent Standup” w widoku Extensions, a potem otwórz rozmowę z paska aktywności.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`. Otwiera rozmowę w przeglądarce, z wbudowanym demo, jeśli nie masz jeszcze żadnej sesji.
- **W Claude Code:** plugin dodaje `/agent-standup:open` i `/agent-standup:status`.
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

Czyta też sesje Codex i Mistral Vibe, więc sesje wszystkich trzech narzędzi pojawiają się obok siebie.

## Pytania

**Czy spowalnia Claude Code albo zużywa mój limit?** Nie. Działa obok Claude Code i tylko czyta jego pliki logów, jak `tail -f` z twarzą.

**Czy działa z sesjami uruchomionymi w terminalu?** Tak. Czyta każdą sesję w `~/.claude/projects` (lub `CLAUDE_CONFIG_DIR`), niezależnie od tego, gdzie została uruchomiona.

**Czy to open source?** Tak, na licencji MIT: https://github.com/Atoll92/agent-standup
