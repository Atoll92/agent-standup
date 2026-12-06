# Fremviser til Mistral Vibe-sessioner
description: Følg og genafspil dine Mistral Vibe-sessioner og underagenter som et live opkald, i begge Vibes logformater. Gratis, lokalt, nul tokens.

Mistral Vibe, Mistrals kodeagent (kommandoen `vibe`), fører en komplet log over hver session, men i en form, der er lavet til programmet, ikke til dig. Agent Standup læser de logs og viser hver Vibe-session som et live opkald: hvad du skrev, hvad agenten siger, hvert værktøjskald med dets rigtige output, dens todo-liste og dens underagenter, der deltager i opkaldet under de navne, lederen gav dem. Dine Vibe-sessioner vises ved siden af dine Claude Code- og Codex-sessioner.

## Hvad du kan se

- **Hvert værktøjskald med dets rigtige output**, og om det fejlede.
- **Filer oprettet eller ændret** og agentens todo-liste.
- **Dens underagenter**, der hver deltager i opkaldet med den ordre, den fik, og det svar, den sendte tilbage.
- **Når Vibe har brug for dig:** en session, der venter på din godkendelse eller dit svar, vises som "har brug for dig", fordi Vibe registrerer det.
- **Dens ræsonnement**, vist som agentens indre tanker, og tokentotaler.
- **En tavle med alle sessioner**, Vibe, Claude Code og Codex sammen.
- **Genafspilning** af enhver tidligere Vibe-session.

## Begge Vibes formater

Vibe gemmer sine sessioner i `~/.vibe/logs/session` (eller under `$VIBE_HOME`), i to formater, og Agent Standup læser begge:

- **Den nuværende motor** (standard siden Vibe 2.26) skriver snapshots og en journal for hver session, med tidspunktet for hver hændelse, så opkaldet er præcist. En underagent efterlader ingen historik for sig selv der: du ser, hvad lederen bad den om, og hvad den svarede.
- **Den tidligere motor** (`vibe --legacy-harness` og ældre versioner) skriver én besked pr. linje uden tidspunkter og gemmer ved slutningen af hvert trin. Her ser du også hver af en underagents egne kommandoer.

Agent Standup skriver aldrig i Vibes mappe og kalder ingen model for at vise sessionerne: nul tokens, og intet forlader din maskine. Afprøvet mod rigtige sessioner fra Vibe 2.26.1.

## Prøv det

- **I VS Code, Cursor eller Windsurf:** søg efter "Agent Standup" i Extensions-visningen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

For at udelade Vibe skal du bruge indstillingen `agentStandup.vibe` i VS Code eller `--vibe off` på kommandolinjen. Hvis Vibe gemmer sine logs et andet sted (`session_logging.save_dir`), så peg Agent Standup på den hjemmemappe med `--vibe /path/to/vibe-home`.

## Spørgsmål

**Bruger det af min Mistral-kvote?** Nej. Det læser kun filer, der allerede ligger på din disk.

**Er det open source?** Ja, under MIT-licens: https://github.com/Atoll92/agent-standup . Ikke tilknyttet Mistral AI.
