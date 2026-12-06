# Hvad Claude Code skriver til disken, mens det arbejder
description: Hvor Claude Code gemmer sine transskripter, underagenter, live status og output fra baggrundskommandoer, og hvordan du ud fra dem kan se, om en agent er færdig, sidder fast eller venter på dig.

Jeg ville have tre svar om mine kodeagenter uden at skifte faneblad hele dagen: er den færdig, sidder den fast, venter den på mig? Claude Code har ikke noget API til det, men det behøver heller ikke ét: det skriver allerede alt, hvad det gør, til disken undervejs. Det her er mine noter efter at have læst de filer i et par måneder, til alle, der vil bygge videre på dem. Alt nedenfor er afprøvet på rigtige sessioner, fra Claude Code 2.1.59 til 2.1.310. Intet af det er en dokumenteret grænseflade, så regn med, at det ændrer sig.

## Transskriptet: én JSON-linje pr. hændelse

Hver session er en fil:

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` er den mappe, sessionen blev startet i, hvor hvert tegn, der ikke er et bogstav eller et ciffer, er gjort til `-`. Så `/Users/you/my.app` bliver til `-Users-you-my-app`. Hvis du sætter `CLAUDE_CONFIG_DIR`, flytter hele træet derhen.

Filen bliver kun tilføjet til: ét JSON-objekt pr. linje, skrevet mens sessionen kører. De fleste linjer er `user`- eller `assistant`-poster med et `timestamp`, `cwd` og en `message`, hvis `content` er en liste af blokke: `text`, `tool_use` (modellen kalder et værktøj) og `tool_result` (svaret, båret af en `user`-post). Hver post siger også i `entrypoint`, hvad der startede sessionen: `cli` for en terminal, `claude-vscode` for VS Code-panelet, `claude-desktop` for desktop-appen, `sdk-cli` for `claude -p` og programmer bygget på Agent SDK.

Tre ting deri er værd at kende.

- **Hvordan en tur slutter.** Nyere versioner sætter en `stop_reason` på hver assistant-besked: `tool_use`, når modellen er ved at kalde et værktøj, `end_turn`, når den giver samtalen tilbage til dig. Det ene felt er det reneste "er den færdig?"-signal, der findes. Ældre versioner (det gør 2.1.59 stadig) skriver sætningen før et værktøjskald helt uden `stop_reason`, så kode, der læser transskripter, skal kunne klare, at den mangler.
- **Hvad Claude Code noterede om et kald.** `user`-posten, der bærer et `tool_result`, har ofte et `toolUseResult`-felt ved siden af: Claude Codes egen strukturerede note om kaldet. For en `Edit` eller en `Write` indeholder det `structuredPatch`, ændringens hunks. Det er rigere end den tekst, modellen ser, og det er sådan, du kan vise den faktiske diff, en agent har anvendt.
- **Opgavelisten.** Modellens todo-liste er inputtet til dens `TodoWrite`-kald: et array af punkter med deres indhold og status (pending, in progress, completed). Læs den seneste, og du har planen, og hvor langt den er nået.

Når samtalen bliver komprimeret, markerer en `system`-post med `subtype: "compact_boundary"` stedet, og resuméet bagefter kommer som en `user`-post markeret med `isCompactSummary: true`. Den ligner en besked fra dig, men er det ikke. Poster markeret med `isMeta` er heller ikke dine.

## Underagenter får deres egne filer

En underagents transskript ligger ikke i hovedfilen. Det ligger i en mappe opkaldt efter sessionen, lige ved siden af:

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

I nyere versioner står der `"finished": true` i `.meta.json`, når underagenten er færdig. Underagenter startet af et workflow ligger et niveau dybere, i `subagents/workflows/<run>/agent-*.jsonl`, og hver kørsel har også en `journal.jsonl`, som ikke er en agent. Poster markeret med `isSidechain: true` hører til en underagent, ikke til lederen: spring dem over, når du tæller lederens ture.

For at vide, hvem der startede hvem, så par lederens `tool_use`-kald (den ordre, den gav) med det `tool_result`, den fik tilbage (underagentens rapport).

## Den live status: ~/.claude/sessions

Transskriptet fortæller dig, hvad der skete. For det, der sker lige nu, har Claude Code én lille fil pr. kørende proces:

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

`status` er `busy`, mens agenten arbejder, `idle` ved prompten og `waiting`, mens en menu er åben. Det er dit svar på "venter den på mig?". Terminalen har skrevet denne fil siden 2.1.221, og VS Code-panelet, desktop-appen og Agent SDK siden 2.1.269. Tre faldgruber:

- **`waiting` er ikke altid et spørgsmål.** `waitingFor` siger hvorfor: `permission prompt` og `input needed` er rigtige forespørgsler, men `dialog open` betyder, at personen selv har åbnet en dialog (`/model`, `/config`, `/resume`…). Behandl den som idle, ellers vil hver `/model` ligne en agent, der beder om hjælp.
- **Filen overlever sin proces.** En proces, der blev slået ihjel, rydder ikke op efter sig. Tjek, at `pid` stadig lever, før du stoler på filen.
- **Det ventende kald mangler ofte i transskriptet.** Mens en menu er åben, er værktøjskaldet bag den måske ikke skrevet endnu. En godkendelse af en plan (`ExitPlanMode`) skrives først, når den er besvaret, og en sessions første spørgsmål kan tage et stykke tid om at dukke op. Selve planen ligger allerede på disken, i `~/.claude/plans/<name>.md`.

## Baggrundskommandoer streamer til en midlertidig mappe

En kommando, der er startet i baggrunden, skriver sit output live til en fil under systemets midlertidige mappe, mens den kører:

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

På macOS er det `/tmp/claude-501/…`. Følg den med tail, så kan du se en testkørsel eller et build, som transskriptet først opsummerer senere.

## Når der ikke er noget transskript

Med `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1` sat skriver sessionen sin statusfil, men intet transskript, og siger "Transcript saving is off". En session startet med en nedarvet `CLAUDE_CODE_CHILD_SESSION`-markør skriver ingen af dem. Så "intet transskript" betyder ikke altid "ingen session".

## Codex, til sammenligning

OpenAIs Codex har én "rollout"-fil pr. tråd, sorteret efter dato: `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`. Dens desktop-app komprimerer senere tråde, som ingen bruger (`.jsonl.zst`), og trådenes navne ligger i `~/.codex/session_index.jsonl`. Det er et andet format, men samme idé: en log, der kun tilføjes til, og som du kan læse uden at spørge værktøjet om noget.

## Hvis du bygger på disse filer

- **Læs, skriv aldrig.** Disse filer tilhører et kørende program.
- **Læs trinvist.** Husk den byte-offset, du stoppede ved, læs kun det, der er kommet til siden, og gem en halvt skrevet sidste linje til næste gennemløb. At parse et transskript på 50 MB igen hvert sekund er den hurtigste måde at få din laptops blæser til at køre op.
- **Tål manglende felter.** Den `claude`, der ligger i din terminal, kan være måneder ældre end den i din editor, og begge skriver til den samme mappe.
- **Udelad midlertidige mapper.** Tests og scripts starter engangssessioner under `/tmp`, og dem vil du sjældent have med i din visning.

| Spørgsmål | Hvor svaret er |
|---|---|
| Er den færdig? | Den sidste assistant-besked har `stop_reason: "end_turn"`, og statusfilen siger `idle` |
| Venter den på mig? | Statusfilen siger `waiting`, og `waitingFor` er ikke `dialog open` |
| Sidder den fast? | `busy`, men intet nyt i transskriptet eller opgavens output i flere minutter |
| Hvad laver den? | Den sidste `tool_use`-blok, dens `toolUseResult` og den seneste `TodoWrite`-liste |
| Hvilke underagenter kører stadig? | `subagents/*.meta.json` uden `"finished": true` |

## Hvad jeg byggede med det

Alt dette er, hvad [Agent Standup](https://agent-standup.com) læser. Det viser hver Claude Code-, Codex- og Mistral Vibe-session på din computer som et live videoopkald: hver agent er en figur på kamera, den, der arbejder, deler sin skærm (det rigtige kommando-output, diffen eller testkørslen), og den, der har brug for dig, rækker hånden op. Det læser kun filerne ovenfor, så det koster nul tokens og virker med sessioner startet hvor som helst. Det er gratis og under MIT-licens: https://github.com/Atoll92/agent-standup

Prøv det uden at installere noget (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`
