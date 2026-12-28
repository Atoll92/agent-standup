# Fremviser til Cursor Agent CLI-sessioner
description: Følg og genafspil dine Cursor Agent CLI-sessioner og deres underagenter som et live opkald: værktøjskald, spørgsmål der venter på dig, slutningen af hver tur. Gratis, lokalt, nul tokens.

Cursor Agent CLI, Cursors kodeagent i terminalen (kommandoen `agent` eller `cursor-agent`), skriver en transskription af hver chat på din disk. Agent Standup læser de transskriptioner og viser hver Cursor-session som et live opkald: hvad du skrev, hvad agenten siger, hvert værktøjskald den laver, og dens underagenter, der deltager i opkaldet under den opgave, lederen gav dem. Dine Cursor-sessioner vises ved siden af dine Claude Code-, Codex-, Mistral Vibe- og Antigravity-sessioner.

## Hvad du kan se

- **Hvert værktøjskald:** de kommandoer, den kører, de filer, den læser og redigerer, dens søgninger og dens spørgsmål til dig.
- **Dens underagenter:** hver Task, lederen starter, deltager i opkaldet som sin egen figur, med den ordre, den fik. Mens en underagent arbejder i forgrunden, vises lederen som ventende på den.
- **Når Cursor har brug for dig:** en session, der stopper ved et spørgsmål til dig, vises som "har brug for dig". Så snart du svarer eller afviser spørgsmålet, gør den ikke længere.
- **Slutningen af hver tur**, så en session, der er færdig, vises som færdig.
- **Den titel, Cursor gav chatten**, og den mappe, den kører i.
- **En tavle med alle sessioner**, Cursor, Claude Code, Codex, Mistral Vibe og Antigravity sammen.
- **Genafspilning** af enhver tidligere Cursor-session.

Vises ikke: outputtet af hvert værktøjskald, som Cursor ikke skriver i transskriptionen, billeder og tokentotaler.

## Hvor Cursor gemmer sine sessioner

Alt ligger under `~/.cursor` (eller `$CURSOR_DATA_DIR`):

- **Transskriptionerne**, én pr. chat, i `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`, med underagenternes egne transskriptioner i en `subagents/`-mappe ved siden af.
- **Hver chats titel og mappe**, i `chats/<hash>/<id>/meta.json`.

Agent Standup læser kun de filer og læser en lang transskription lidt ad gangen i stedet for det hele igen ved hver opdatering. Den skriver aldrig i Cursors mappe og kalder ingen model for at vise sessionerne: nul tokens, og intet forlader din maskine.

Det gælder Cursor Agent CLI plus de chats i Agents Window, der bruger de samme transskriptioner. Chats i Cursors editor gemmes på en anden måde og læses ikke.

## Prøv det

- **I VS Code, Cursor eller Windsurf:** søg efter "Agent Standup" i Extensions-visningen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

For at udelade Cursor-sessioner skal du bruge indstillingen `agentStandup.cursor` i VS Code eller `--cursor off` på kommandolinjen. Hvis Cursor gemmer sine filer et andet sted, så peg Agent Standup på den mappe med `--cursor /path/to/cursor-home`.

## Spørgsmål

**Bruger det af mine Cursor-forespørgsler?** Nej. Det læser kun filer, der allerede ligger på din disk.

**Er det det samme som Agent Standup-udvidelsen i Cursor?** Nej, det er to forskellige ting. Udvidelsen installeres i Cursor som i VS Code, fra Open VSX, og viser alle sessioner på din computer. At læse Cursor Agent CLI-sessioner er en separat funktion, slået til som standard, uanset hvor appen kører.

**Er det open source?** Ja, under MIT-licens: https://github.com/Atoll92/agent-standup . Ikke tilknyttet Anysphere eller Cursor.
