# Powiadomienia Codex: wiedz, kiedy Codex skończył albo cię potrzebuje
description: Dostań powiadomienie, gdy Codex CLI kończy turę albo czeka na twoją zgodę: tui.notifications, program notify (ze skryptem do skopiowania) i widok wszystkich sesji Codex.

Codex potrafi pracować nad jednym zadaniem przez kilka minut. Przełączasz się do innego okna i albo zaglądasz za często, albo wracasz długo po tym, jak zatrzymał się, żeby o coś zapytać. Codex ma na to dwa ustawienia i obejmują one różne przypadki. Ta strona pokazuje oba, ze skryptem do skopiowania, i sposób, żeby obserwować wszystkie sesje Codex naraz bez żadnej konfiguracji.

## 1. Wbudowane powiadomienia terminala

Codex CLI może sam cię powiadomić, z terminala, w którym działa. W `~/.codex/config.toml`:

```
[tui]
notifications = true
```

Sterują tym trzy klucze, według oficjalnej dokumentacji konfiguracji (https://developers.openai.com/codex/config-reference):

- **`tui.notifications`**: `true`, żeby je włączyć, albo lista, żeby zostawić tylko niektóre zdarzenia, na przykład `["agent-turn-complete", "approval-requested"]`: koniec tury i polecenie czekające na twoją zgodę.
- **`tui.notification_method`**: `auto` (domyślnie), `osc9` lub `bel`. W trybie `auto` Codex wysyła sekwencję OSC 9, gdy twój terminal wydaje się ją obsługiwać (niektóre terminale pokazują ją jako powiadomienie na pulpicie), a w przeciwnym razie używa dzwonka terminala.
- **`tui.notification_condition`**: `unfocused` (domyślnie: tylko gdy terminal nie jest na pierwszym planie) lub `always`.

Jeśli nic się nie pojawia, twój terminal prawdopodobnie ignoruje OSC 9 albo ma wyciszony dzwonek: spróbuj `notification_method = "bel"` i włącz w terminalu dzwonek lub „dzwonek wizualny”.

## 2. Twój własny program, przez `notify`

Żeby mieć prawdziwe powiadomienie na pulpicie w każdym terminalu, dźwięk albo wiadomość na telefon lub czat, Codex może uruchomić twój program. W `~/.codex/config.toml` na poziomie użytkownika (Codex ignoruje `notify` we własnym `.codex/config.toml` projektu):

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex uruchamia go z jednym argumentem: obiektem JSON z `type`, `thread-id`, `turn-id`, `cwd`, `input-messages` i `last-assistant-message` (https://developers.openai.com/codex/config-advanced). Na dziś `notify` uruchamia się tylko przy `agent-turn-complete`, czyli na koniec tury, a nie wtedy, gdy polecenie czeka na twoją zgodę: do tego użyj `tui.notifications` opisanego wyżej.

Mały skrypt dla macOS i Linuksa, bez instalowania czegokolwiek na Macu (używa `osascript`; na Linuksie `notify-send`):

```
#!/usr/bin/env python3
import json, platform, subprocess, sys

event = json.loads(sys.argv[1])
if event.get("type") != "agent-turn-complete":
    sys.exit(0)
title = "Codex is done"
text = (event.get("last-assistant-message") or "Turn complete")[:180]

if platform.system() == "Darwin":
    subprocess.run(["osascript", "-e", "on run argv",
                    "-e", "display notification (item 1 of argv) with title (item 2 of argv)",
                    "-e", "end run", text, title])
else:
    subprocess.run(["notify-send", title, text])
```

Na macOS za pierwszym razem powiadomienie pochodzi od „Script Editor” (Edytor skryptów): jeśli się nie pojawia, zezwól na nie w Ustawienia systemowe → Powiadomienia. Oficjalna strona pokazuje ten sam pomysł z `terminal-notifier`, w Pythonie, TypeScripcie, Go i innych językach.

## 3. Wszystkie sesje Codex naraz, bez konfiguracji

Powiadomienia mówią o jednej sesji naraz. Jeśli uruchamiasz kilka sesji Codex albo Codex obok Claude Code, Agent Standup pokazuje je wszystkie razem jako spotkanie zespołu na żywo: kto pracuje (i nad jakim poleceniem), czyja tura się skończyła i prawdziwy wynik tego, co uruchomił każdy agent.

![Agent Standup pokazuje sesję Codex: agent udostępnia ekran z nieprzechodzącym testem i poprawką](../media/codex-poster.jpg)

- **Nic do konfigurowania.** Czyta pliki, które Codex już zapisuje w `~/.codex/sessions` (CLI i aplikacja desktopowa, łącznie ze skompresowanymi sesjami), i nigdy tam nie zapisuje. Bez hooków, bez zmian w `config.toml`, zero tokenów.
- **Tablica wszystkich sesji**, posortowanych według tego, co najpierw czeka na ciebie, z Codex, Claude Code i Mistral Vibe.
- **W VS Code** liczniki na żywo na pasku stanu dla otwartego folderu i łagodny dzwonek, gdy zespół przez jakiś czas pracował i ucichł.
- **Uczciwie o ograniczeniu:** polecenie Codex czekające na twoją zgodę nie jest jeszcze pokazywane jako „potrzebuje cię” (w sesjach Claude Code i Mistral Vibe jest). Do zgód zostaw włączone `tui.notifications`.

## Wypróbuj

- **W VS Code lub Cursor:** wyszukaj „Agent Standup” w widoku Extensions, a potem otwórz rozmowę z paska aktywności.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy; Node 22.15+, żeby czytać skompresowane sesje Codex): `npx @double_geste/agent-standup@latest --open`.
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

## Pytania

**Czy potrzebuję obu ustawień?** `tui.notifications` wystarczy, jeśli pracujesz w terminalu, który pokazuje powiadomienia OSC 9. Dodaj `notify` do wszystkiego innego: dźwięku, telefonu, kanału czatu albo powiadomienia, które nie zależy od terminala.

**Dlaczego nic się nie dzieje, gdy terminal jest na pierwszym planie?** `tui.notification_condition` ma domyślnie wartość `unfocused`. Ustaw `"always"`, żeby dostawać powiadomienia także wtedy.

**Czy Agent Standup gdzieś wysyła moje sesje?** Nie. Czyta je na twoim komputerze i tam je pokazuje. Zobacz stronę o prywatności: https://agent-standup.com/privacy/
