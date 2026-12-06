# Fremviser til Codex-sessioner
description: Følg og genafspil dine OpenAI Codex-sessioner (desktop-app og CLI) som et live opkald: prompts, kommandoer med deres output, filændringer. Gratis, lokalt, nul tokens.

Codex, både desktop-appen og kommandolinjeværktøjet `codex`, gemmer hver tråd på din computer, men de optegnelser er lange JSON-filer, der er svære at læse. Agent Standup læser dem og afspiller hver Codex-session som et live opkald: hvad du skrev, hvad agenten siger, hver kommando med dens rigtige output og de filer, den ændrer. Dine Codex-sessioner vises ved siden af dine Claude Code- og Mistral Vibe-sessioner.

## Hvad du kan se

- **Hvad du skrev, og hvad agenten siger**, mens sessionen foregår.
- **Hver kommando med dens rigtige output**, og om den fejlede.
- **Filer oprettet eller ændret**, websøgninger, MCP-kald og de spørgsmål, Codex stiller dig.
- **Dens resuméer af ræsonnementet**, vist som agentens indre tanker.
- **Antal tokens** og afslutningen af hver tur.
- **Codex-underagenter** i deres leders opkald, hver med sit eget navn, sine kommandoer, resultater, tokental og endelige rapport. En underagents egne underagenter deltager også.
- **En tavle med alle sessioner**, Codex, Claude Code og Mistral Vibe sammen, med dem, der har brug for dig, først.
- **Genafspilning** af enhver tidligere Codex-session, med et resumé.

## Sådan virker det

Codex skriver én "rollout"-fil pr. tråd i `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl` (eller under `$CODEX_HOME`) og trådenes navne i `session_index.jsonl`. Agent Standup læser de filer og intet andet i Codex-mappen. Det skriver aldrig der og kalder ingen model for at vise dem: nul tokens, og intet forlader din maskine.

En kommando vises i opkaldet, når den er færdig, for det er først der, Codex skriver den ned. De korte automatiske gennemgange, Codex kører før nogle kommandoer, vises ikke som sessioner. En underagents tråd er ikke en session for sig: den deltager i opkaldet for den tråd, der startede den, og holder den session øverst på listen, mens den arbejder.

## Prøv det

- **I VS Code, Cursor eller Windsurf:** søg efter "Agent Standup" i Extensions-visningen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

For at udelade Codex skal du bruge indstillingen `agentStandup.codex` i VS Code eller `--codex off` på kommandolinjen. For at læse Codex-sessioner fra en anden mappe: `--codex /path/to/codex-home`.

## Spørgsmål

**Virker det med Codex' desktop-app?** Ja. Desktop-appen og kommandolinjen skriver de samme filer.

**Bruger det af min OpenAI-kvote?** Nej. Det læser kun filer, der allerede ligger på din disk.

**Er det open source?** Ja, under MIT-licens: https://github.com/Atoll92/agent-standup . Ikke tilknyttet OpenAI.
