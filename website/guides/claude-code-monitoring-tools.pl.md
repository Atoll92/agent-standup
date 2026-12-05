# Narzędzia do monitorowania agentów Claude Code – porównanie
description: agent view w Claude Code, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage…: które obserwują, które uruchamiają, które liczą koszty.

Gdy masz więcej niż jedną sesję Claude Code, najtrudniej jest wiedzieć, która pracuje, która utknęła, a która od dwudziestu minut czeka na twoją odpowiedź. Pomaga w tym dziś wiele narzędzi, ale robią bardzo różne rzeczy. Większość z nich **uruchamia i steruje** twoimi agentami (w tmux, worktree gita lub kontenerach). Kilka tylko **obserwuje** sesje, które uruchomiłeś sam. Inne śledzą **zużycie i koszt**, a nie stan. Ta strona porządkuje je według tego, co faktycznie robią, według stanu na grudzień 2026, na podstawie dokumentacji każdego projektu.

Zastrzeżenie: tę stronę piszą twórcy Agent Standup, jednego z narzędzi poniżej. Staraliśmy się opisać każde narzędzie, także nasze, tak jak opisuje je jego własna dokumentacja.

## W skrócie

| Narzędzie | Co robi | Uruchamia agentów? | Agenci | Forma | Cena |
|---|---|---|---|---|---|
| agent view w Claude Code | Wbudowana lista sesji w tle: czeka na odpowiedź, pracuje, ukończona, nieudana | Tak | Claude Code | Terminal | W cenie |
| Agent Standup | Każda sesja jako rozmowa wideo na żywo: kto pracuje, kto na kogo czeka, kto cię potrzebuje | Nie, tylko obserwuje | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, terminal, aplikacja desktopowa | Darmowy, MIT |
| Claude Squad | Uruchamia kilku agentów, każdego w tmux i we własnym worktree | Tak | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | Terminal (tmux) | Darmowy, AGPL-3.0 |
| CCManager | Menedżer sesji w wielu worktree, ze stanami zajęta / czeka / bezczynna | Tak | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor i inne | Terminal | Darmowy, MIT |
| Agent Deck | Sesje oparte na tmux ze stanami pracuje / czeka / gotowe i widokiem kosztów | Tak | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | Terminal i web | Darmowy, MIT |
| Conductor | Aplikacja na Maca do równoległych agentów w odizolowanych przestrzeniach, z przeglądem diffów | Tak | Claude Code, Codex, Cursor, OpenCode i inne | Aplikacja na macOS | Plan darmowy i plany płatne |
| Nimbalyst (dawniej Crystal) | Przestrzeń robocza z kanbanem sesji: aktywne, czekające, ukończone | Tak | Claude Code, Codex | Desktop i iOS | Darmowy dla osób prywatnych |
| Vibe Kanban | Kanban zadań wykonywanych przez agentów, z diffami i podglądami | Tak | Claude Code, Codex, Gemini, Copilot, Amp i inne | Lokalna aplikacja webowa | Darmowy, Apache-2.0 |
| opcode (dawniej Claudia) | Graficzny interfejs desktopowy do Claude Code: projekty, sesje, zużycie | Tak | Claude Code | Aplikacja desktopowa | Darmowy, AGPL-3.0 |
| CloudCLI (Claude Code UI) | Interfejs webowy, który znajduje twoje sesje i pozwala z nimi czatować | Tak | Claude Code, Codex, Cursor CLI, OpenCode | Web, działa na telefonie | Darmowy self-hosted, płatna chmura |
| Happy | Klient mobilny opakowujący CLI, z powiadomieniami push | Tak | Claude Code, Codex i inne | iOS, Android, web | Darmowy, MIT |
| ccusage | Raporty zużycia i kosztów z lokalnych plików, 5-godzinne bloki na żywo | Nie, tylko obserwuje | Claude Code, Codex i wiele innych | Terminal | Darmowy, MIT |
| Claude Code Usage Monitor | Tokeny, koszt i tempo zużycia na żywo względem limitu twojego planu | Nie, tylko obserwuje | Claude Code | Terminal | Darmowy, MIT |

## Wbudowane w Claude Code

**Agent view** (widok agentów, `claude agents`, w wersji research preview: https://code.claude.com/docs/en/agent-view) wyświetla sesje w tle, które uruchamiasz przez `claude --bg` lub `/bg`, pogrupowane na: czeka na odpowiedź, pracuje, ukończona i nieudana. Możesz podejrzeć wynik sesji, w karcie terminala pokazuje liczbę sesji czekających na odpowiedź i ma `--json` dla pasków stanu. Obejmuje sesje Claude Code uruchomione przez niego.

**Remote Control** (https://code.claude.com/docs/en/remote-control) pozwala kontynuować lokalną sesję z claude.ai lub z aplikacji mobilnej Claude, w płatnych planach.

**Hooki** mogą wysłać ci powiadomienie na pulpicie lub dźwięk, gdy sesja się kończy albo prosi o uprawnienie: zobacz nasz przewodnik po [powiadomieniach Claude Code](https://agent-standup.com/claude-code-notifications/).

## Narzędzia, które tylko obserwują

Czytają pliki, które twoi agenci już zapisują, i nigdy nie uruchamiają, nie zatrzymują ani nie wydają poleceń agentowi. Działają z sesjami uruchomionymi gdziekolwiek: w terminalu, w VS Code, w aplikacji desktopowej.

- **Agent Standup** (https://agent-standup.com) pokazuje każdą sesję na komputerze jako spotkanie zespołu na żywo z rysowanymi postaciami: lider i każdy sub-agent, kto pracuje, kto czeka na innego agenta, a kto cię potrzebuje. Udostępniony ekran pokazuje prawdziwe polecenia, ich wynik i zmiany w plikach; w VS Code liczniki na pasku stanu robią się czerwone, gdy sesja czeka na twoją odpowiedź. Obejmuje Claude Code, Codex, Mistral Vibe, Antigravity CLI i Cowork obok siebie, domyślnie niczego nie wysyła i nie zużywa tokenów. Nie uruchamia agentów ani nimi nie steruje i nie służy do śledzenia kosztów.
- **ccusage** (https://github.com/ccusage/ccusage) raportuje zużycie tokenów i koszt na dzień, tydzień, miesiąc i sesję z lokalnych plików, z widokiem na żywo bieżącego 5-godzinnego bloku i linią stanu. Wysyła jeden anonimowy ping dziennie, który możesz wyłączyć.
- **Claude Code Usage Monitor** (https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) pokazuje na żywo w terminalu tokeny, koszt i tempo zużycia oraz przewiduje, kiedy dojdziesz do 5-godzinnego limitu.
- **CCSeva** (https://github.com/Iamshankhadeep/ccseva) umieszcza zużycie tokenów Claude Code na pasku menu macOS.

## Narzędzia, które uruchamiają agentów za ciebie

Same uruchamiają każdego agenta, zwykle we własnym worktree gita, żeby równoległe sesje nie edytowały tych samych plików, i pokazują ich stan, bo to one nimi zarządzają. Sesja uruchomiona poza nimi się nie pojawia albo pojawia się tylko częściowo.

- **Claude Squad** (https://github.com/smtg-ai/claude-squad): interfejs terminalowy nad tmux, jeden worktree na agenta, z podglądem i diffem każdego.
- **CCManager** (https://github.com/kbwo/ccmanager): terminalowy menedżer sesji, który oznacza każdą sesję jako zajętą, czekającą lub bezczynną i może uruchomić polecenie (na przykład powiadomienie na pulpicie), gdy zmienia się stan.
- **Agent Deck** (https://github.com/asheshgoplani/agent-deck): oparty na tmux, ze stanami pracuje, czeka i gotowe, panelem kosztów i widokiem webowym.
- **Conductor** (https://conductor.build): zamknięta aplikacja na Maca, która uruchamia agentów w odizolowanych przestrzeniach i pozwala przeglądać i scalać ich diffy.
- **Nimbalyst** (https://nimbalyst.com), następca Crystal: desktopowa przestrzeń robocza z kanbanem sesji i aplikacją na iOS.
- **Vibe Kanban** (https://github.com/BloopAI/vibe-kanban): zadania na tablicy, każde wykonywane przez agenta we własnej przestrzeni. Firma, która za nim stała, zamknęła się w kwietniu 2026; projekt trwa dalej jako open source utrzymywany przez społeczność.
- **opcode** (https://github.com/winfunc/opcode), dawniej Claudia: aplikacja desktopowa do przeglądania projektów i sesji Claude Code, uruchamiania własnych agentów i sprawdzania zużycia.
- **CloudCLI** (https://github.com/siteboon/claudecodeui): interfejs webowy, wygodny także na telefonie, który wykrywa twoje sesje i pozwala z nimi czatować, przeglądać pliki i otworzyć powłokę.
- **Happy** (https://github.com/slopus/happy): uruchamiasz sesje przez `happy claude` i śledzisz je z telefonu, z szyfrowaniem end-to-end i powiadomieniami push.

## Które wybrać

- **Chcesz, żeby Claude Code zarządzał pracą w tle za ciebie:** zacznij od wbudowanego agent view.
- **Chcesz równoległych agentów w osobnych worktree, skonfigurowanych za ciebie:** Claude Squad lub CCManager w terminalu, Conductor lub Nimbalyst jako aplikacja.
- **Już uruchamiasz sesje po swojemu i chcesz widzieć je wszystkie, na żywo, niezależnie od narzędzia:** Agent Standup.
- **Chcesz wiedzieć, ile to kosztuje i kiedy dojdziesz do limitu:** ccusage lub Claude Code Usage Monitor.
- **Nie ma cię przy biurku:** Remote Control lub Happy.

Obserwatory i menedżery dobrze się łączą: Agent Standup czyta sesje uruchomione przez menedżera jak każde inne, bo to zwykłe sesje Claude Code lub Codex na tym samym komputerze.

## Wypróbuj Agent Standup

- **W VS Code lub Cursor:** wyszukaj „Agent Standup” w widoku Extensions, a potem otwórz rozmowę z paska aktywności.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`. Otwiera się w przeglądarce, z demo, jeśli nie masz jeszcze żadnej sesji.
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://github.com/Atoll92/agent-standup/releases/latest

## Pytania

**Czy jest panel dla wszystkich moich sesji Claude Code?** Agent view w Claude Code wyświetla sesje w tle, które sam uruchomił. Żeby widzieć każdą sesję na komputerze, także te uruchomione w terminalu lub w VS Code, a obok nich sesje Codex czy Mistral Vibe, użyj obserwatora takiego jak Agent Standup.

**Skąd mam wiedzieć, że sesja Claude Code na mnie czeka?** Hook Notification daje ci powiadomienie na pulpicie, agent view grupuje sesje czekające na odpowiedź, a Agent Standup woła cię na rozmowę, z licznikiem na pasku stanu VS Code, który robi się czerwony. Nasz [przewodnik po powiadomieniach](https://agent-standup.com/claude-code-notifications/) zawiera hook do skopiowania.

**Czy te narzędzia zużywają tokeny?** Obserwatory powyżej czytają lokalne pliki i nie zużywają żadnych. Menedżery same uruchamiają agentów, więc zużycie samych agentów liczy się jak zwykle.
