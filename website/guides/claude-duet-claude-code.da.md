# Claude Duet og dine Claude Code-sessioner
description: Hvad Claude Duet, Anthropics agent til arbejde, gør med dine Claude Code-sessioner, hvor den kører, hvad den koster i forbrug, og hvordan du ser hver session på din computer, uanset hvem der startede den.

Claude Duet er Anthropics proaktive agent til arbejde og har været ude af research preview siden den 10. december 2026. Den holder øje med din e-mail og din kalender, sender dig et overblik hver morgen, fører en to do-liste, som den deler med dig, og kan starte eller skrive til dine Claude Code-sessioner og Cowork-opgaver. Denne side samler, hvad Anthropics egne sider siger om Duet og Claude Code, og hvordan du på din computer ser, hvad de sessioner laver.

## 1. Hvad Claude Duet er

- **En selvstændig app,** til Mac, iOS, Android og på nettet (https://claude.ai/duet). Anthropic kalder den "a proactive AI agent for work" (https://claude.com/product/claude-duet).
- **Den kører i skyen.** Duet har sin egen virtuelle maskine med sin egen browser, så den arbejder videre, når din bærbare er lukket. På en Mac kan den også bruge apps og læse mapper, du giver adgang til (https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **Én løbende samtale og en Tasks-fane:** du giver den mål, som du ville give en kollega, og Tasks-fanen viser, hvad den arbejder på (https://claude.com/resources/articles/claude-duet-waitlist-lifted).
- **Den spørger før risikable handlinger** som betalinger og sletninger, med et kort, der viser dens anbefaling. Til resten kan du sætte faste regler.
- **Hvem kan bruge den:** Pro-, Max-, Ultra- og Team-planer, i 153 lande. Den bliver slået til for Team-planer den 17. december 2026. Den er endnu ikke tilgængelig i EØS, Storbritannien eller Schweiz. Enterprise er i privat beta.

## 2. Hvad den gør med Claude Code

- **Den kan starte en Claude Code-session eller et projekt** fra appen og skrive til dine eksisterende sessioner, projekter og Cowork-opgaver (den kan ikke skrive til klassiske projekter).
- **Den spørger, før den skriver til en session,** medmindre du vælger altid at tillade det. Siden december-opdateringen kan den skrive til dine Claude Code-sessioner uden et tilladelseskort hver gang, og Auto mode tjekker hver besked.
- **Du vælger, hvad den ser:** Settings > General på nettet, Settings på telefonen, Settings > Connections > Other Claude apps på Mac'en. Du kan vælge, hvilke projekter den ser. På en Team-plan bestemmer ejerne, om Duet må arbejde med hver persons chats, projekter, Claude Code-sessioner og Cowork-opgaver.
- **For en session på din computer** beder den dig måske først om at begrænse chatten til dine betroede enheder.

Anthropics sider siger ikke, om en session, Duet starter, kører på din computer eller i skyen, eller hvordan Duet finder dine eksisterende sessioner. Tjek i appen, hvilken slags du får.

## 3. Hold øje med dit forbrug

Duets arbejde bruger de samme grænser som Claude og Claude Code. Dens baggrundsarbejde (morgenoverblikket og de løbende tjek) tæller med i din ugegrænse, men ikke i din 5-timersgrænse, og det sættes på pause, når du når den grænse. Hver Claude Code-session, den starter eller holder i gang, bruger af din plan ligesom en, du selv har startet.

## 4. Hvad Duet viser dig, og hvad den ikke viser

Duet fortæller dig i sin hovedtråd, når en opgave er færdig eller kræver en beslutning, og du kan følge med i dens browser og tage over. Den tjekker dine konti med få timers mellemrum, så den ser måske ikke noget presserende med det samme. Det, den ikke viser, er, hvad hver Claude Code-session laver indeni: hvilken kommando der kører, hvilken underagent der sidder fast, hvilken session der har ventet på en tilladelse i tyve minutter.

## 5. Se hver Claude Code-session på din computer, uanset hvem der startede den

Agent Standup viser hver Claude Code-session på din computer som et live teammøde: dem, du startede i en terminal, i VS Code eller i desktop-appen, og dem, Duet startede eller skrev til, så længe de kører på denne computer. Den læser de sessionsfiler, Claude Code allerede skriver, så det er lige meget, hvem der gav instruksen.

![Agent Standup: agenter i en session, der arbejder, venter på hinanden, er færdige](../media/hero.jpg)

- **En tavle med alle sessioner,** sorteret efter, hvad der har brug for dig først: har brug for dig, din tur, arbejder, venter på underagenter, inaktiv.
- **"Har brug for dig", med spørgsmålet.** En session, der venter på en tilladelse eller et spørgsmål, markeres, med hvad den spørger om og hvor længe.
- **Underagenter** vises som deres egne figurer ved siden af deres leder, og en delt skærm viser kommandoerne med deres output og de redigerede filer.
- **Din plans grænser øverst:** hvor meget af dine 5-timers- og ugevinduer du har brugt, Duets arbejde medregnet, læst fra filer, der allerede ligger på din computer.
- **Cowork-opgaver** på din Mac vises på den samme tavle, og det gør Codex- og Mistral Vibe-sessioner også.
- **Ingen opsætning, nul tokens.** Intet forlader din computer.

Agent Standup kan ikke se, hvad der kører i skyen: Duets egen virtuelle maskine, dens arbejde med e-mail og i browseren eller en Claude Code-session på nettet.

## Prøv det

- **I VS Code eller Cursor:** søg efter "Agent Standup" i Extensions-visningen, og åbn derefter opkaldet fra aktivitetslinjen.
- **I en terminal, uden at installere noget** (Node 18 eller nyere): `npx @double_geste/agent-standup@latest --open`.
- **Som desktop-app** til macOS, Windows og Linux, fra https://agent-standup.com

## Spørgsmål

**Er Claude Duet en pair programming-tilstand til Claude Code?** Nej. Det er en separat app, en agent til arbejde på tværs af din e-mail, din kalender og dine Claude-apps. Den kan starte og skrive til Claude Code-sessioner, men det er ikke en ny måde at kode med to agenter på.

**Har Agent Standup brug for noget fra Duet?** Nej. Det forbinder sig hverken til Duet eller til din Claude-konto. Det læser Claude Code-sessionsfilerne på din computer, uanset hvem der startede sessionen.

**Bliver Duets sessioner mærket som Duets i opkaldet?** Ikke endnu: de vises som enhver anden session. Vi ser på at skelne dem fra hinanden, så snart vi kan se en af dem på en rigtig computer.
