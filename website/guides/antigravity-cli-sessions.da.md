# Fremviser til Antigravity CLI-sessioner
description: Følg og genafspil dine Antigravity CLI-sessioner (agy) og underagenter som et live opkald: kommandoer med deres output, svaret mens det skrives, tilladelsesprompter. Gratis, lokalt, nul tokens.

Antigravity CLI, Googles kodeagent i terminalen (kommandoen `agy`), gemmer en komplet optegnelse af hver samtale på din disk, fordelt på transskripter og to SQLite-databaser. Agent Standup læser dem og viser hver Antigravity-session som et live opkald: hvad du skrev, hvad agenten siger, hver kommando med dens rigtige output, de filer, den ændrer, og dens underagenter, der deltager i opkaldet under den rolle, agy gav dem. Dine Antigravity-sessioner vises ved siden af dine Claude Code-, Codex- og Mistral Vibe-sessioner.

## Hvad du kan se

- **Hver kommando og hvert værktøjskald med dets rigtige output** og exitkode, og om det fejlede.
- **Svaret mens det skrives:** mens agy skriver et langt svar, fylder det den delte skærm som en side, linje for linje, og stemmen kan læse det op fra de første hele afsnit. Inden da viser lederens taleboble dens ræsonnement, én sætning ad gangen.
- **Filer, den har læst, oprettet eller ændret**, og dens todo-liste.
- **Dens underagenter**, der hver deltager i opkaldet med den ordre, den fik, og den besked, den sendte tilbage.
- **Når agy har brug for dig:** en session med en åben tilladelsesprompt vises som "har brug for dig", fordi agy skriver prompten ned. En session, hvis tur er slut, mens en kommando stadig kører i baggrunden eller en underagent stadig arbejder, vises som ventende.
- **Dens model og tokens**, og dens ræsonnement som agentens indre tanker.
- **En tavle med alle sessioner**, Antigravity, Claude Code, Codex og Mistral Vibe sammen.
- **Genafspilning** af enhver tidligere Antigravity-session.

## Hvor agy gemmer sine sessioner

Alt ligger i `~/.gemini/antigravity-cli`:

- **Transskripterne**, ét pr. samtale, i `brain/<id>/.system_generated/logs/`. Agent Standup læser `transcript_full.jsonl`: den kortere `transcript.jsonl` ved siden af skærer hvert langt felt ned til dets to ender, så et langt svar eller et langt kommando-output mister sin midte.
- **Underagenterne**, i `brain/<id>/.system_generated/subagents/`, hver en samtale for sig.
- **To SQLite-databaser:** `conversation_summaries.db` til hver samtales titel, mappe og kørselsstatus, og `conversations/<id>.db` til en åben tilladelsesprompt og et svar, der stadig er ved at blive skrevet.

Agent Standup læser kun de filer. Databaserne åbnes skrivebeskyttet, med Nodes egen `node:sqlite` (Node 22.13 eller nyere, som VS Code og desktop-appen har), på en måde, der ikke efterlader nogen fil. På en ældre Node vises hver session stadig ud fra sit transskript, uden den åbne prompt og uden svaret, der er ved at blive skrevet. Det skriver aldrig i agys mappe og kalder ingen model for at vise sessionerne: nul tokens, og intet forlader din maskine.

Vises endnu ikke: Antigravity IDE, som gemmer sine samtaler på en anden måde, og det live output fra en kommando, der er ladt køre i baggrunden.

## Prøv det

- **I VS Code, Cursor eller Windsurf:** søg efter "Agent Standup" i Extensions-visningen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

For at udelade Antigravity skal du bruge indstillingen `agentStandup.antigravity` i VS Code eller `--antigravity off` på kommandolinjen. Hvis agy gemmer sine filer et andet sted, så peg Agent Standup på den mappe med `--antigravity /path/to/antigravity-cli`.

## Spørgsmål

**Bruger det af min Gemini-kvote?** Nej. Det læser kun filer, der allerede ligger på din disk.

**Kan min Claude Code-session bede Antigravity om en second opinion?** Ja: `agent-standup ask "QUESTION" --with agy` kører agy skrivebeskyttet på dit spørgsmål, og dens svar deltager i opkaldet som underagent til den session, der spurgte.

**Er det open source?** Ja, under MIT-licens: https://github.com/Atoll92/agent-standup . Ikke tilknyttet Google.
