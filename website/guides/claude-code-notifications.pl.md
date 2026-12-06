# Powiadomienia Claude Code: gdy skończy albo na ciebie czeka
description: Dostań powiadomienie na pulpicie lub dźwięk, gdy Claude Code skończy albo potrzebuje twojej zgody: wbudowane ustawienie, hooki dla macOS, Linuksa i Windows, rozwiązania, gdy nic się nie pokazuje, i widok wszystkich sesji.

Claude Code zatrzymuje się, żeby poprosić o zgodę, albo kończy długie zadanie, gdy ty jesteś w innym oknie. Jeśli nic cię nie powiadomi, po prostu czeka. Claude Code ma dwa sposoby powiadamiania: wbudowane ustawienie, które w niektórych terminalach działa bez żadnej konfiguracji, i hooki, które działają wszędzie. Ta strona pokazuje oba, co sprawdzić, gdy powiadomienia się nie pojawiają, i jak mieć oko na kilka sesji naraz.

## 1. Wbudowane ustawienie

Claude Code może sam wysłać powiadomienie na pulpicie, gdy cię potrzebuje, a ty wydajesz się być z dala od terminala. To pozycja **Local notifications** w `/config` albo klucz `preferredNotifChannel` w pliku ustawień, takim jak `~/.claude/settings.json` (https://code.claude.com/docs/en/settings-reference):

| Wartość | Co robi |
|---|---|
| `auto` (domyślnie) | Powiadomienie na pulpicie w iTerm2, Ghostty i Kitty; niewiele albo nic w innych terminalach |
| `terminal_bell` | Dzwonek terminala, w każdym terminalu |
| `iterm2` / `iterm2_with_bell` | Powiadomienie iTerm2, z dzwonkiem lub bez |
| `kitty` / `ghostty` | Powiadomienie Kitty lub Ghostty |
| `notifications_disabled` | Nic |

Na przykład:

```
{ "preferredNotifChannel": "terminal_bell" }
```

Co warto wiedzieć (https://code.claude.com/docs/en/terminal-config):

- **iTerm2** pokazuje je dopiero po włączeniu w jego ustawieniach „Notification Center Alerts” i „Send escape sequence-generated alerts”.
- **Terminal Apple, zintegrowany terminal VS Code, Warp i większość innych** nie dostają przez to ustawienie powiadomień na pulpicie. Użyj hooka (następna sekcja) lub `terminal_bell`.
- **Przez SSH** ustaw kanał jawnie (`iterm2`, `kitty` lub `ghostty`) na maszynie, na której działa Claude Code.

## 2. Hooki: powiadomienie w każdym terminalu, w każdym systemie

Hooki uruchamiają twoje polecenie przy zdarzeniach Claude Code (https://code.claude.com/docs/en/hooks). Tu liczą się dwa:

- **`Notification`** uruchamia się, gdy Claude Code chce twojej uwagi. Jego typ `permission_prompt` uruchamia się, gdy prośba o zgodę czeka około sześciu sekund; `idle_prompt` uruchamia się, gdy Claude skończył mniej więcej minutę temu, a ty od tego czasu nic nie wpisałeś.
- **`Stop`** uruchamia się za każdym razem, gdy główny agent kończy odpowiedź (nie wtedy, gdy mu przerwiesz).

Na macOS, w `~/.claude/settings.json`, powiadomienie, gdy cię potrzebuje, i drugie, gdy skończy:

```
{
  "hooks": {
    "Notification": [
      { "matcher": "", "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs you\" with title \"Claude Code\"'" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code is done\" with title \"Claude Code\"'" } ] }
    ]
  }
}
```

- **Linux:** użyj jako polecenia `notify-send 'Claude Code' 'Claude Code needs you'` (potrzebuje demona powiadomień; na Debianie lub Ubuntu zainstaluj `libnotify-bin`).
- **Zamiast tego dźwięk, na macOS:** `afplay /System/Library/Sounds/Glass.aiff`.
- **Windows:** dokumentacja podaje polecenie PowerShell, które otwiera okno komunikatu: https://code.claude.com/docs/en/hooks-guide
- **Za dużo powiadomień „gotowe”?** `Stop` uruchamia się po każdej odpowiedzi, nawet gdy patrzysz. Usuń go i zostaw `Notification`: jego typ `idle_prompt` powie ci, gdy Claude skończył minutę temu, a ty nie wróciłeś.
- **Tylko prośby o zgodę:** wpisz `"matcher": "permission_prompt"` zamiast `""`.

## Powiadomienia nie działają?

- **macOS, z `osascript`:** powiadomienie pochodzi od Script Editor (Edytor skryptów). Jeśli nie ma uprawnień, polecenie po cichu się nie udaje. Zezwól na nie w Ustawienia systemowe → Powiadomienia → Script Editor.
- **Wbudowane ustawienie nic nie pokazuje:** sprawdź w ustawieniach systemu, czy sama aplikacja terminala może wysyłać powiadomienia.
- **W tmux:** powiadomienia domyślnie nie docierają do zewnętrznego terminala. Dodaj `set -g allow-passthrough on` do `~/.tmux.conf`, uruchom `tmux source-file ~/.tmux.conf` i zrestartuj Claude Code.
- **Linux przez SSH, w kontenerze lub na serwerze:** `notify-send` nie ma pulpitu, na którym mógłby coś pokazać. Zamiast tego wysyłaj wiadomość z hooka gdzie indziej (webhook czatu, usługa powiadomień na telefon).
- **W rozszerzeniu VS Code:** niebieska kropka na karcie sesji oznacza oczekującą prośbę o zgodę, pomarańczowa, że Claude skończył, gdy karta była ukryta; listę sesji można filtrować po Needs input (https://code.claude.com/docs/en/vs-code).

## 3. Kilka sesji: od razu widać, która cię potrzebuje

Hooki są idealne dla jednej sesji. Gdy trzy czy cztery działają w różnych folderach, stos identycznych powiadomień nie mówi, która sesja o co prosi. Agent Standup pokazuje każdą sesję Claude Code na twoim komputerze jako spotkanie zespołu na żywo, z tymi, które cię potrzebują, na początku.

![Agent Standup: lider czeka na sub-agenta, inny pracuje, dwóch skończyło](../media/hero.jpg)

- **„Potrzebuje cię”, razem z pytaniem.** Sesja czekająca na zgodę lub odpowiedź jest oznaczona na czerwono, z tym, o co prosi, i od jak dawna: w rozmowie, na tablicy wszystkich sesji i na pasku stanu VS Code.
- **W VS Code** powiadomienie, gdy sesja z twojego workspace zaczyna na ciebie czekać, z **Go to session**, raz na każde oczekiwanie.
- **Na ucho:** ostre podwójne „ding”, gdy agent o coś cię pyta, łagodny dzwonek, gdy zespół skończy.
- **W terminalu:** darmowy plugin `agent-standup-band` dodaje nad promptem Claude Code linijkę z nazwą innej sesji, która na ciebie czeka.
- **Bez hooków, bez konfiguracji, zero tokenów.** Czyta tylko pliki, które Claude Code już zapisuje w `~/.claude`, i nic nie opuszcza twojego komputera. Pokazuje też sesje Codex i Mistral Vibe.

## Wypróbuj

- **W VS Code lub Cursor:** wyszukaj „Agent Standup” w widoku Extensions, a potem otwórz rozmowę z paska aktywności.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`.
- **W Claude Code:** `/plugin install agent-standup-band --marketplace Atoll92/agent-standup`, żeby mieć linijkę nad promptem.
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

## Pytania

**Dlaczego powiadomienie przychodzi z kilkusekundowym opóźnieniem?** Celowo: Claude Code czeka około sześciu sekund przy prośbie o zgodę i około minuty po zakończeniu, żebyś nie dostawał powiadomień o czymś, na co już patrzysz.

**Czy mogę dostawać je na telefon?** Hook może wysłać wiadomość wszędzie tam, gdzie sięga polecenie: na webhook czatu albo do usługi powiadomień push. Remote Control w Claude Code też ma powiadomienia push na telefon: https://code.claude.com/docs/en/remote-control

**Czy Agent Standup zastępuje hooki?** Nie, działają razem. Hooki mówią ci o jednym zdarzeniu; Agent Standup pokazuje w jednym miejscu, co robią wszystkie twoje sesje i o co każda prosi.
