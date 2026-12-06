# Claude Code-notifikationer: når det er færdigt eller venter på dig
description: Få en skrivebordsnotifikation eller en lyd, når Claude Code er færdigt eller har brug for din tilladelse: den indbyggede indstilling, hooks til macOS, Linux og Windows, løsninger når intet vises, og en visning af alle sessioner.

Claude Code stopper for at bede om en tilladelse eller bliver færdigt med en lang opgave, mens du er i et andet vindue. Hvis intet siger det til dig, bliver det bare stående. Claude Code har to måder at give dig besked på: en indbygget indstilling, der virker i nogle terminaler uden opsætning, og hooks, der virker overalt. Denne side viser begge, hvad du skal tjekke, når notifikationerne ikke dukker op, og hvordan du holder øje med flere sessioner på én gang.

## 1. Den indbyggede indstilling

Claude Code kan selv sende en skrivebordsnotifikation, når det har brug for dig, og du ser ud til at være væk fra terminalen. Det er punktet **Local notifications** i `/config` eller nøglen `preferredNotifChannel` i en indstillingsfil som `~/.claude/settings.json` (https://code.claude.com/docs/en/settings-reference):

| Værdi | Hvad den gør |
|---|---|
| `auto` (standard) | En skrivebordsnotifikation i iTerm2, Ghostty og Kitty; lidt eller intet i andre terminaler |
| `terminal_bell` | Ringer med terminalens klokke, i enhver terminal |
| `iterm2` / `iterm2_with_bell` | En iTerm2-notifikation, med eller uden klokken |
| `kitty` / `ghostty` | En Kitty- eller Ghostty-notifikation |
| `notifications_disabled` | Intet |

For eksempel:

```
{ "preferredNotifChannel": "terminal_bell" }
```

Godt at vide (https://code.claude.com/docs/en/terminal-config):

- **iTerm2** viser dem først, når du slår "Notification Center Alerts" og "Send escape sequence-generated alerts" til i dens indstillinger.
- **Apples Terminal, VS Codes integrerede terminal, Warp og de fleste andre** får ingen skrivebordsnotifikation fra denne indstilling. Brug en hook (næste afsnit) eller `terminal_bell`.
- **Over SSH** skal du angive kanalen eksplicit (`iterm2`, `kitty` eller `ghostty`) på den maskine, der kører Claude Code.

## 2. Hooks: en notifikation i enhver terminal, på ethvert system

Hooks kører en kommando, du selv vælger, ved Claude Codes hændelser (https://code.claude.com/docs/en/hooks). To er vigtige her:

- **`Notification`** udløses, når Claude Code vil have din opmærksomhed. Dens type `permission_prompt` udløses, når en tilladelse har ventet i omkring seks sekunder; `idle_prompt` udløses, når Claude blev færdig for omkring et minut siden, og du ikke har skrevet noget siden.
- **`Stop`** udløses, hver gang hovedagenten er færdig med at svare (ikke når du afbryder den).

På macOS, i `~/.claude/settings.json`, en notifikation, når det har brug for dig, og en anden, når det er færdigt:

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

- **Linux:** brug `notify-send 'Claude Code' 'Claude Code needs you'` som kommando (det kræver en notifikationsdæmon; på Debian eller Ubuntu skal du installere `libnotify-bin`).
- **En lyd i stedet, på macOS:** `afplay /System/Library/Sounds/Glass.aiff`.
- **Windows:** dokumentationen giver en PowerShell-kommando, der åbner en meddelelsesboks: https://code.claude.com/docs/en/hooks-guide
- **For mange "færdig"-notifikationer?** `Stop` udløses efter hvert svar, også når du kigger med. Drop den, og behold `Notification`: dens type `idle_prompt` fortæller dig, når Claude har været færdig i et minut, og du ikke er kommet tilbage.
- **Kun tilladelser:** skriv `"matcher": "permission_prompt"` i stedet for `""`.

## Virker notifikationerne ikke?

- **macOS, med `osascript`:** notifikationen kommer fra Script Editor. Har den ikke tilladelse, fejler kommandoen uden at sige noget. Tillad den i System Settings → Notifications → Script Editor.
- **Den indbyggede indstilling viser intet:** tjek, at selve din terminal-app har lov til at sende notifikationer i dine systemindstillinger.
- **Inde i tmux:** notifikationer når som standard ikke frem til den ydre terminal. Tilføj `set -g allow-passthrough on` til `~/.tmux.conf`, kør `tmux source-file ~/.tmux.conf`, og genstart Claude Code.
- **Linux over SSH, i en container eller på en server:** `notify-send` har intet skrivebord at vise noget på. Send i stedet beskeden et andet sted hen fra hooken (en chat-webhook, en notifikationstjeneste til telefonen).
- **I VS Code-udvidelsen:** en blå prik på en sessions faneblad betyder, at en tilladelse afventer, en orange prik, at Claude blev færdig, mens fanebladet var skjult; sessionslisten kan filtrere på Needs input (https://code.claude.com/docs/en/vs-code).

## 3. Flere sessioner: se med ét blik, hvilken der har brug for dig

Hooks er perfekte til én session. Med tre eller fire kørende i forskellige mapper siger en bunke ens notifikationer ikke, hvilken session der spørger om hvad. Agent Standup viser hver Claude Code-session på din computer som et live teammøde, med dem, der har brug for dig, først.

![Agent Standup: lederen venter på en underagent, en anden arbejder, to er færdige](../media/hero.jpg)

- **"Har brug for dig", med spørgsmålet.** En session, der venter på en tilladelse eller et spørgsmål, markeres med rødt, med hvad den spørger om og hvor længe, i opkaldet, på tavlen med alle sessioner og i VS Codes statuslinje.
- **I VS Code** en notifikation, når en session i dit workspace begynder at vente på dig, med **Go to session**, én gang pr. ventetid.
- **Med øret:** et skarpt dobbelt ding, når en agent spørger dig om noget, en blød klokkelyd, når holdet er færdigt.
- **I terminalen:** det gratis plugin `agent-standup-band` tilføjer en linje over din Claude Code-prompt, der nævner den anden session, som venter på dig.
- **Ingen hooks, ingen opsætning, nul tokens.** Det læser kun de filer, Claude Code allerede skriver i `~/.claude`, og intet forlader din computer. Det viser også Codex- og Mistral Vibe-sessioner.

## Prøv det

- **I VS Code eller Cursor:** søg efter "Agent Standup" i Extensions-visningen, og åbn derefter opkaldet fra aktivitetslinjen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`.
- **Inde i Claude Code:** `/plugin install agent-standup-band --marketplace Atoll92/agent-standup` for linjen over prompten.
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

## Spørgsmål

**Hvorfor kommer notifikationen et par sekunder for sent?** Med vilje: Claude Code venter omkring seks sekunder på en tilladelse og omkring et minut efter at være blevet færdigt, så du ikke får besked om noget, du allerede kigger på.

**Kan jeg få den på min telefon?** En hook kan sende beskeden alle de steder hen, en kommando kan: en chat-webhook eller en push-notifikationstjeneste. Claude Codes Remote Control har også push-notifikationer til mobilen: https://code.claude.com/docs/en/remote-control

**Erstatter Agent Standup hooks?** Nej, de arbejder sammen. Hooks fortæller dig om én hændelse; Agent Standup viser ét sted, hvad alle dine sessioner laver, og hvad hver af dem spørger om.
