# Værktøjer til at overvåge Claude Code-agenter, sammenlignet
description: Claude Code agent view, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage og flere: hvilke der holder øje med dine sessioner, hvilke der kører dem, hvilke der følger omkostningerne, og hvilket der passer.

Så snart du kører mere end én Claude Code-session, er det svære at vide, hvilken der arbejder, hvilken der sidder fast, og hvilken der har ventet på dit svar i tyve minutter. Mange værktøjer hjælper efterhånden, men de gør meget forskellige ting. De fleste **starter og styrer** dine agenter (i tmux, git worktrees eller containere). Nogle få **holder kun øje med** sessioner, du selv har startet. Andre følger **forbrug og omkostninger**, ikke status. Denne side sorterer dem efter, hvad de faktisk gør, pr. december 2026, ud fra hvert projekts egen dokumentation.

Oplysning: denne side er skrevet af folkene bag Agent Standup, som er et af værktøjerne nedenfor. Vi har forsøgt at beskrive hvert værktøj, også vores eget, sådan som dets egen dokumentation gør.

## Overblik

| Værktøj | Hvad det gør | Starter agenter? | Agenter | Form | Pris |
|---|---|---|---|---|---|
| Claude Code agent view | Indbygget liste over baggrundssessioner: kræver input, arbejder, fuldført, fejlet | Ja | Claude Code | Terminal | Inkluderet |
| Agent Standup | Hver session som et live videoopkald: hvem der arbejder, hvem der venter på hvem, hvem der har brug for dig | Nej, holder kun øje | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, terminal, desktop-app | Gratis, MIT |
| Claude Squad | Kører flere agenter, hver i tmux og sin egen worktree | Ja | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | Terminal (tmux) | Gratis, AGPL-3.0 |
| CCManager | Sessionsmanager på tværs af worktrees, med tilstandene busy / waiting / idle | Ja | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor, flere | Terminal | Gratis, MIT |
| Agent Deck | tmux-baserede sessioner med tilstandene working / waiting / done og en omkostningsvisning | Ja | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | Terminal og web | Gratis, MIT |
| Conductor | Mac-app til parallelle agenter i isolerede workspaces, med diff-review | Ja | Claude Code, Codex, Cursor, OpenCode, flere | macOS-app | Gratis niveau og betalte planer |
| Nimbalyst (tidligere Crystal) | Workspace med en kanban over sessioner: aktiv, venter, fuldført | Ja | Claude Code, Codex | Desktop og iOS | Gratis for privatpersoner |
| Vibe Kanban | Kanban med opgaver, som agenter kører, med diffs og forhåndsvisninger | Ja | Claude Code, Codex, Gemini, Copilot, Amp, flere | Lokal web-app | Gratis, Apache-2.0 |
| opcode (tidligere Claudia) | Desktop-GUI til Claude Code: projekter, sessioner, forbrug | Ja | Claude Code | Desktop-app | Gratis, AGPL-3.0 |
| CloudCLI (Claude Code UI) | Web-UI, der finder dine sessioner og lader dig chatte med dem | Ja | Claude Code, Codex, Cursor CLI, OpenCode | Web, mobilvenlig | Gratis selvhostet, betalt cloud |
| Happy | Mobilklient, der pakker CLI'erne ind, med push-notifikationer | Ja | Claude Code, Codex, flere | iOS, Android, web | Gratis, MIT |
| ccusage | Forbrugs- og omkostningsrapporter fra lokale filer, live 5-timersblokke | Nej, holder kun øje | Claude Code, Codex, mange flere | Terminal | Gratis, MIT |
| Claude Code Usage Monitor | Live tokens, omkostninger og forbrugshastighed holdt op mod din plans grænse | Nej, holder kun øje | Claude Code | Terminal | Gratis, MIT |

## Indbygget i Claude Code

**Agent view** (`claude agents`, en research preview: https://code.claude.com/docs/en/agent-view) viser de baggrundssessioner, du sender af sted med `claude --bg` eller `/bg`, grupperet som kræver input, arbejder, fuldført og fejlet. Du kan kigge ind i en sessions output, den viser antallet af sessioner, der venter på input, i terminalfanen, og den har `--json` til statuslinjer. Den dækker Claude Code-sessioner, der er startet gennem den.

**Remote Control** (https://code.claude.com/docs/en/remote-control) lader dig fortsætte en lokal session fra claude.ai eller Claudes mobilapp, på betalte planer.

**Hooks** kan sende dig en skrivebordsnotifikation eller en lyd, når en session er færdig eller beder om en tilladelse: se vores guide til [Claude Code-notifikationer](https://agent-standup.com/claude-code-notifications/).

## Værktøjer, der kun holder øje

De læser de filer, dine agenter allerede skriver, og starter, stopper eller prompter aldrig en agent. De virker med sessioner startet hvor som helst: en terminal, VS Code, desktop-appen.

- **Agent Standup** (https://agent-standup.com) viser hver session på computeren som et live teammøde med tegnede figurer: lederen og hver underagent, hvem der arbejder, hvem der venter på en anden agent, og hvem der har brug for dig. En delt skærm viser de rigtige kommandoer, output og filændringer; i VS Code bliver tal i statuslinjen røde, når en session venter på dit svar. Det dækker Claude Code, Codex, Mistral Vibe, Antigravity CLI og Cowork side om side, sender intet som standard og koster ingen tokens. Det kører eller styrer ikke agenter, og det er ikke et værktøj til at følge omkostninger.
- **ccusage** (https://github.com/ccusage/ccusage) rapporterer tokenforbrug og omkostninger pr. dag, uge, måned og session ud fra lokale filer, med en live visning af den aktuelle 5-timersblok og en statuslinje. Det sender ét anonymt ping om dagen, som du kan slå fra.
- **Claude Code Usage Monitor** (https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) viser tokens, omkostninger og forbrugshastighed live i terminalen og forudsiger, hvornår du rammer 5-timersgrænsen.
- **CCSeva** (https://github.com/Iamshankhadeep/ccseva) viser Claude Codes tokenforbrug i macOS' menulinje.

## Værktøjer, der kører dine agenter for dig

De starter selv hver agent, som regel i sin egen git worktree, så parallelle sessioner ikke redigerer de samme filer, og viser deres tilstand, fordi de selv ejer dem. En session, du starter uden for dem, vises ikke eller kun delvist.

- **Claude Squad** (https://github.com/smtg-ai/claude-squad): en terminal-UI oven på tmux, én worktree pr. agent, med forhåndsvisning og diff af hver.
- **CCManager** (https://github.com/kbwo/ccmanager): en sessionsmanager til terminalen, der markerer hver session som busy, waiting eller idle og kan køre en kommando (fx en skrivebordsadvarsel), når en tilstand skifter.
- **Agent Deck** (https://github.com/asheshgoplani/agent-deck): tmux-baseret, med tilstandene working, waiting og done, et omkostnings-dashboard og en webvisning.
- **Conductor** (https://conductor.build): en Mac-app med lukket kildekode, der kører agenter i isolerede workspaces og lader dig gennemgå og merge deres diffs.
- **Nimbalyst** (https://nimbalyst.com), efterfølgeren til Crystal: et desktop-workspace med en kanban over sessioner og en iOS-app.
- **Vibe Kanban** (https://github.com/BloopAI/vibe-kanban): opgaver på en tavle, hver kørt af en agent i sit eget workspace. Firmaet bag lukkede i april 2026; projektet fortsætter som open source vedligeholdt af fællesskabet.
- **opcode** (https://github.com/winfunc/opcode), tidligere Claudia: en desktop-app til at gennemse Claude Code-projekter og -sessioner, køre egne agenter og se forbruget.
- **CloudCLI** (https://github.com/siteboon/claudecodeui): en web-UI, der kan bruges fra en telefon, som finder dine sessioner og lader dig chatte med dem, gennemse filer og åbne en shell.
- **Happy** (https://github.com/slopus/happy): start sessioner med `happy claude` og følg dem fra din telefon, end-to-end-krypteret, med push-notifikationer.

## Hvilket passer

- **Du vil have Claude Code til at styre baggrundsarbejde for dig:** start med den indbyggede agent view.
- **Du vil have parallelle agenter i separate worktrees, sat op for dig:** Claude Squad eller CCManager i terminalen, Conductor eller Nimbalyst som app.
- **Du kører allerede sessioner på din egen måde og vil se dem alle, live, på tværs af værktøjer:** Agent Standup.
- **Du vil vide, hvad det koster, og hvornår du rammer din grænse:** ccusage eller Claude Code Usage Monitor.
- **Du er væk fra skrivebordet:** Remote Control eller Happy.

Værktøjer, der holder øje, og værktøjer, der styrer, passer fint sammen: Agent Standup læser de sessioner, en manager starter, som alle andre, for det er helt almindelige Claude Code- eller Codex-sessioner på samme computer.

## Prøv Agent Standup

- **I VS Code eller Cursor:** søg efter "Agent Standup" i Extensions-visningen, og åbn derefter opkaldet fra aktivitetslinjen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`. Det åbner i din browser, med en demo, hvis du ikke har nogen session endnu.
- **Som desktop-app** til macOS, Windows og Linux, fra https://github.com/Atoll92/agent-standup/releases/latest

## Spørgsmål

**Findes der et dashboard over alle mine Claude Code-sessioner?** Claude Codes agent view viser de baggrundssessioner, den har startet. Vil du se hver session på computeren, også dem der er startet i en terminal eller i VS Code, og Codex- eller Mistral Vibe-sessioner ved siden af, så brug et værktøj, der holder øje, som Agent Standup.

**Hvordan ved jeg, at en Claude Code-session venter på mig?** En Notification-hook giver dig en skrivebordsadvarsel, agent view grupperer sessioner, der kræver input, og Agent Standup kalder dig ind, med et tal i VS Codes statuslinje, der bliver rødt. Vores [guide til notifikationer](https://agent-standup.com/claude-code-notifications/) har hooken, du kan kopiere.

**Koster disse værktøjer tokens?** Værktøjerne ovenfor, der kun holder øje, læser lokale filer og bruger ingen. Managere kører selv agenterne, så agenternes eget forbrug tæller som normalt.
