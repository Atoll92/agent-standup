# Codex-notifikationer: vid, når Codex er færdig eller har brug for dig
description: Få besked, når Codex CLI afslutter en tur eller venter på din godkendelse: tui.notifications, notify-programmet (med et script, du kan kopiere) og en visning af alle Codex-sessioner.

Codex kan arbejde i flere minutter på én opgave. Du skifter til et andet vindue, og så tjekker du enten for tit, eller du kommer tilbage længe efter, at den stoppede for at spørge dig om noget. Codex har to indstillinger til det, og de dækker forskellige tilfælde. Denne side viser begge, med et script, du kan kopiere, og en måde at holde øje med alle Codex-sessioner på én gang uden at sætte noget op.

## 1. De indbyggede terminalnotifikationer

Codex CLI kan selv give dig besked fra den terminal, den kører i. I `~/.codex/config.toml`:

```
[tui]
notifications = true
```

Tre nøgler styrer det, ifølge den officielle konfigurationsreference (https://developers.openai.com/codex/config-reference):

- **`tui.notifications`**: `true` for at slå dem til, eller en liste for kun at beholde nogle hændelser, for eksempel `["agent-turn-complete", "approval-requested"]`: afslutningen af en tur og en kommando, der venter på din godkendelse.
- **`tui.notification_method`**: `auto` (standard), `osc9` eller `bel`. Med `auto` sender Codex en OSC 9-sekvens, når din terminal ser ud til at understøtte den, hvilket nogle terminaler viser som en skrivebordsnotifikation, og ellers ringer den med terminalens klokke.
- **`tui.notification_condition`**: `unfocused` (standard: kun når terminalen ikke er forrest) eller `always`.

Hvis intet dukker op, ignorerer din terminal sandsynligvis OSC 9, eller klokken er slået fra: prøv `notification_method = "bel"`, og slå klokken eller "visuel klokke" til i din terminals indstillinger.

## 2. Dit eget program, med `notify`

Til en rigtig skrivebordsnotifikation i enhver terminal, en lyd eller en besked til din telefon eller en chat kan Codex køre et program, du selv vælger. I `~/.codex/config.toml` på brugerniveau (Codex ignorerer `notify` i et projekts egen `.codex/config.toml`):

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex kører det med ét argument: et JSON-objekt med `type`, `thread-id`, `turn-id`, `cwd`, `input-messages` og `last-assistant-message` (https://developers.openai.com/codex/config-advanced). I dag udløses `notify` kun ved `agent-turn-complete`, afslutningen af en tur, ikke når en kommando venter på din godkendelse: brug `tui.notifications` ovenfor til det.

Et lille script til macOS og Linux, uden noget at installere på en Mac (det bruger `osascript`; på Linux `notify-send`):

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

På macOS kommer notifikationen fra "Script Editor" første gang: tillad den i System Settings → Notifications, hvis den ikke dukker op. Den officielle side har samme idé med `terminal-notifier`, i Python, TypeScript, Go og flere.

## 3. Alle Codex-sessioner på én gang, uden opsætning

Notifikationer fortæller dig om én session ad gangen. Hvis du kører flere Codex-sessioner, eller Codex ved siden af Claude Code, viser Agent Standup dem alle sammen som et live teammøde: hvem der arbejder (og med hvilken kommando), hvis tur er slut, og det rigtige output af det, hver agent kørte.

![Agent Standup viser en Codex-session: agenten deler sin skærm med den fejlende test og rettelsen](../media/codex-poster.jpg)

- **Intet at konfigurere.** Det læser de filer, Codex allerede skriver i `~/.codex/sessions` (CLI og desktop-app, komprimerede sessioner inklusive), og skriver aldrig der. Ingen hooks, ingen ændring i `config.toml`, nul tokens.
- **En tavle med alle sessioner**, sorteret efter, hvad der venter på dig først, på tværs af Codex, Claude Code og Mistral Vibe.
- **I VS Code** live tal i statuslinjen for den mappe, du har åben, og en blød klokkelyd, når holdet har arbejdet et stykke tid og er blevet stille.
- **Ærlig begrænsning:** en Codex-kommando, der venter på din godkendelse, vises endnu ikke som "har brug for dig" (det gør den for Claude Code- og Mistral Vibe-sessioner). Behold `tui.notifications` slået til for godkendelser.

## Prøv det

- **I VS Code eller Cursor:** søg efter "Agent Standup" i Extensions-visningen, og åbn derefter opkaldet fra aktivitetslinjen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere; Node 22.15+ for at læse Codex' komprimerede sessioner): `npx @double_geste/agent-standup@latest --open`.
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

## Spørgsmål

**Har jeg brug for begge indstillinger?** `tui.notifications` er nok, hvis du arbejder i en terminal, der viser OSC 9-notifikationer. Tilføj `notify` til alt andet: en lyd, din telefon, en chatkanal eller en notifikation, der ikke afhænger af terminalen.

**Hvorfor sker der intet, når terminalen er forrest?** `tui.notification_condition` står som standard til `unfocused`. Sæt den til `"always"` for også at få besked da.

**Sender Agent Standup mine sessioner nogen steder hen?** Nej. Det læser dem på din computer og viser dem der. Se privatlivssiden: https://agent-standup.com/privacy/
