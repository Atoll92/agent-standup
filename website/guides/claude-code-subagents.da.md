# Overvågning af Claude Code-underagenter
description: Se live, hvilken Claude Code-underagent der arbejder, sidder fast, venter på en anden eller brænder tokens af, ud fra de sessionsfiler, Claude Code allerede skriver. Gratis, lokalt, nul tokens.

Når en Claude Code-session giver arbejde videre til underagenter, viser terminalen én linje pr. agent og ikke meget andet. Du kan ikke let se, hvilken underagent der stadig arbejder, hvilken der venter på en anden, hvilken der sidder fast i en lang kommando, eller hvilken session der står og venter på dig med en prompt. Agent Standup svarer på de spørgsmål ved at læse de filer, Claude Code allerede skriver, og viser hver agent i hver session som et live opkald.

## Hvad du kan se

- **Hvem der arbejder, venter eller sidder fast.** Hver agent har én status: arbejder (og med hvad), venter på en anden agent (hvilken), har brug for dig (en tilladelse eller et spørgsmål står åbent) eller færdig. En flise markeres, når en kommando har kørt i over et minut, eller når en arbejdende agent har været stille i tre minutter.
- **Hele træet af underagenter.** Dig, lederen, dens underagenter og deres underagenter, med den ordre, hver af dem fik, og den rapport, den sendte tilbage.
- **Tokens pr. agent.** Input, output, cache-skrivninger og cache-læsninger, talt én gang pr. besked, sådan som Claude Code registrerer dem, så den dyre underagent springer i øjnene.
- **Det rigtige arbejde.** Når en agent arbejder, deles dens skærm i opkaldet: kommandoen og dens faktiske output, filen den læser, eller den præcise diff den anvender.
- **Alle sessioner på én gang.** En tavle med alle dine Claude Code-sessioner, sorteret efter, hvad der har brug for dig først.
- **Genafspilning.** Åbn en hvilken som helst tidligere session, spol igennem den, se en tidslinje over, hvem der arbejdede hvornår, og få et resumé af de kørte kommandoer og ændrede filer.

## Sådan virker det, og hvad det koster

Claude Code skriver hver session til disken undervejs, i `~/.claude/projects/<folder>/<session>.jsonl`, og hver underagent i sin egen fil ved siden af. Agent Standup læser de filer, og læser dem kun: det skriver aldrig der, kræver ingen hooks og ingen opsætning og kalder ikke Claude for at vise opkaldet. Det koster nul tokens, og intet forlader din maskine. De eneste valgfrie funktioner, der kalder en model, er oversættelsen af opkaldet til fransk, spansk eller brasiliansk portugisisk og vittighedstilstanden, begge gennem dit eget Claude-login.

## Prøv det

- **I VS Code eller Cursor:** søg efter "Agent Standup" i Extensions-visningen, og åbn derefter opkaldet fra aktivitetslinjen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`. Det åbner opkaldet i din browser, med en indbygget demo, hvis du ikke har nogen session endnu.
- **Inde i Claude Code:** pluginnet tilføjer `/agent-standup:open` og `/agent-standup:status`.
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

Det læser også Codex- og Mistral Vibe-sessioner, så sessioner fra alle tre værktøjer vises side om side.

## Spørgsmål

**Gør det Claude Code langsommere eller bruger det af min kvote?** Nej. Det kører ved siden af Claude Code og læser kun dets logfiler, ligesom `tail -f` med et ansigt.

**Virker det med sessioner startet i en terminal?** Ja. Det læser hver session i `~/.claude/projects` (eller `CLAUDE_CONFIG_DIR`), uanset hvor den blev startet.

**Er det open source?** Ja, under MIT-licens: https://github.com/Atoll92/agent-standup
