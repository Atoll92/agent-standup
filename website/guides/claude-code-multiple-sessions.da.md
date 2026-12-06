# Kør flere Claude Code-sessioner parallelt
description: Sådan kører du flere Claude Code-sessioner på én gang, uden at de træder hinanden over tæerne (worktrees, baggrundssessioner, agent-teams), og sådan ser du, hvilken der har brug for dig.

Én Claude Code-session er hurtig. Tre eller fire på én gang er hurtigere, indtil to af dem redigerer den samme fil, én har ventet på en tilladelse i tyve minutter, uden at du har opdaget det, og din forbrugsgrænse er brugt op inden frokost. Denne side samler, hvad Claude Code ifølge sin officielle dokumentation tilbyder til at køre sessioner side om side, og hvordan du holder styr på dem alle.

## 1. Giv hver session sin egen kopi af koden: worktrees

To sessioner i den samme mappe redigerer de samme filer, og Claude Code har ingen lås, der forhindrer det. Det dokumenterede svar er én git worktree pr. session: et separat checkout af det samme repository, på sin egen branch (https://code.claude.com/docs/en/worktrees).

```
claude --worktree feature-auth
```

- **`--worktree <name>`** (eller `-w`) opretter `.claude/worktrees/<name>/` i roden af repositoryet, på en ny branch `worktree-<name>`, og starter sessionen der. Uden et navn finder Claude Code selv på et. Repositoryet skal have mindst ét commit.
- **En pull request til review:** `claude --worktree "#1234"` (behold anførselstegnene).
- **Din `.env` og andre filer, der ikke er under versionsstyring,** er ikke med i en ny worktree. List dem i en `.worktreeinclude`-fil i roden (samme syntaks som `.gitignore`), så bliver de kopieret ind.
- **Oprydning:** når du forlader en session, hvis worktree ikke har nogen ændringer, fjernes den sammen med sin branch; er der ændringer, spørger Claude Code, om de skal beholdes.
- **I hånden** virker den klassiske måde også: `git worktree add ../project-feature-a -b feature-a`, derefter `cd ../project-feature-a && claude`.

## 2. Start sessioner og skift mellem dem

- **Agent view** (`claude agents`, en research preview siden Claude Code 2.1.139) viser dine sessioner grupperet efter Needs input, Working og Completed. `claude --bg "your prompt"` starter en session i baggrunden; `/bg` inde i en session sender den derhen; Enter på en række kobler dig på den igen (https://code.claude.com/docs/en/agent-view).
- **Desktop-appen:** **+ New** i sidebjælken (Cmd+N eller Ctrl+N), Ctrl+Tab for at skifte og en delt visning for at se to side om side (https://code.claude.com/docs/en/desktop).
- **VS Code:** "Open in New Tab" fra kommandopaletten, ét faneblad pr. session. En blå prik på et faneblad betyder, at en tilladelse venter, en orange, at Claude blev færdig, mens fanebladet var skjult (https://code.claude.com/docs/en/vs-code).
- **I terminaler:** ét terminalfaneblad eller én tmux-rude pr. session, hver i sin egen worktree.

## 3. Parallelt inde i én session: underagenter og agent-teams

Du behøver ikke altid separate sessioner. En session kan give arbejde videre til **underagenter**, der kører parallelt og rapporterer tilbage til den. **Agent-teams** går videre: holdkammerater med deres egen kontekst, der sender beskeder til hinanden, koordineret af en ledende session. De er eksperimentelle og slået fra som standard (sæt `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`); holdkammerater vises i den samme terminal eller i delte ruder inde i tmux eller iTerm2 (https://code.claude.com/docs/en/agent-teams). Holdkammerater lægges ikke i separate worktrees: dokumentationen råder til at give hver af dem forskellige filer at stå for.

## 4. Hold øje med dit forbrug

Hver session tæller mod den samme plan. Siden om agent view siger det ligeud: at køre ti agenter parallelt bruger din kvote omtrent ti gange så hurtigt som at køre én (https://code.claude.com/docs/en/agent-view). Start med to eller tre sessioner, hold øje med dine 5-timers- og ugegrænser, og brug en mindre model til rutinearbejde.

## 5. Find en session igen

- `claude --continue` genåbner den seneste session i den aktuelle mappe; `claude --resume` åbner en vælger, hvor **Ctrl+A** viser alle projekter og **Ctrl+W** alle repositoryets worktrees (https://code.claude.com/docs/en/sessions).
- Navngiv sessioner, når du starter dem, `claude -n auth-refactor`, eller senere med `/rename`: vælgeren bliver meget lettere at læse.
- Genoptag ikke den samme session i to terminaler på én gang: begge skriver til ét transskript. Brug `--fork-session` til at lave en kopi i stedet.

## 6. Se alle sessioner på én gang, og hvilken der har brug for dig

Det er den del, Claude Code overlader til dig: at vide, til enhver tid, hvad hver session laver, og hvilken der venter. Agent Standup viser hver Claude Code-session på din computer, uanset hvor den blev startet (terminaler, worktrees, VS Code, desktop-appen), som et live teammøde.

![Agent Standup: agenter i en session, der arbejder, venter på hinanden, er færdige](../media/hero.jpg)

- **En tavle med alle sessioner,** sorteret efter, hvad der har brug for dig først: har brug for dig, din tur, arbejder, venter på underagenter, inaktiv.
- **"Har brug for dig", med spørgsmålet.** En session, der venter på en tilladelse eller et spørgsmål, markeres, med hvad den spørger om og hvor længe; i opkaldet nævner en rød linje en anden session, der venter på dig.
- **Din plans grænser øverst:** hvor meget af dine 5-timers- og ugevinduer du har brugt, læst fra filer, der allerede ligger på din computer.
- **I VS Code** live tal i statuslinjen og en notifikation, når en session begynder at vente på dig. **I terminalen** viser pluginnet `agent-standup-band` en linje over din prompt, der nævner den session, der venter.
- **Også Codex- og Mistral Vibe-sessioner,** på den samme tavle.
- **Ingen opsætning, nul tokens.** Det læser kun de sessionsfiler, Claude Code allerede skriver i `~/.claude/projects`; intet forlader din computer.

## Prøv det

- **I VS Code eller Cursor:** søg efter "Agent Standup" i Extensions-visningen, og åbn derefter opkaldet fra aktivitetslinjen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`.
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

## Spørgsmål

**Hvor mange sessioner skal jeg køre på én gang?** Dokumentationen giver intet tal. Din plans grænser og din egen opmærksomhed er det reelle loft: hver session, der stopper for at spørge dig om noget, venter, indtil du kigger.

**Isolerer worktrees alt?** Nej. De deler repositoryets `.git`-mappe, så branches og commits er fælles, og alt uden for repositoryet (en database, en port, en kørende dev-server) er stadig én og samme ting for alle sessioner.

**Er det anderledes med agent view?** Agent view starter og viser sessioner; Agent Standup viser, hvad der foregår inde i dem: hvem der arbejder med hvilken kommando, hvem der venter på hvem, og det rigtige output på en delt skærm. De fungerer godt sammen.
