# Les outils pour surveiller les agents Claude Code, comparés
description: agent view de Claude Code, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage… : lesquels observent, lancent, suivent le coût.

Dès que vous avez plus d’une session Claude Code, le difficile est de savoir laquelle travaille, laquelle est bloquée et laquelle attend votre réponse depuis vingt minutes. Beaucoup d’outils aident aujourd’hui, mais ils font des choses très différentes. La plupart **lancent et pilotent** vos agents (dans tmux, des worktrees git ou des conteneurs). Quelques-uns se contentent d’**observer** les sessions que vous avez lancées vous-même. D’autres suivent **l’usage et le coût**, pas l’état. Cette page les classe selon ce qu’ils font vraiment, en décembre 2026, d’après la documentation de chaque projet.

Transparence : cette page est écrite par les auteurs d’Agent Standup, l’un des outils ci-dessous. Nous avons essayé de décrire chaque outil, le nôtre compris, comme le fait sa propre documentation.

## En un coup d’œil

| Outil | Ce qu’il fait | Lance des agents ? | Agents | Forme | Prix |
|---|---|---|---|---|---|
| agent view de Claude Code | Liste intégrée des sessions en arrière-plan : attend une réponse, en cours, terminée, échouée | Oui | Claude Code | Terminal | Inclus |
| Agent Standup | Chaque session en appel vidéo en direct : qui travaille, qui attend qui, qui a besoin de vous | Non, observe seulement | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, terminal, application de bureau | Gratuit, MIT |
| Claude Squad | Fait tourner plusieurs agents, chacun dans tmux et son propre worktree | Oui | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | Terminal (tmux) | Gratuit, AGPL-3.0 |
| CCManager | Gestionnaire de sessions sur plusieurs worktrees, avec les états occupé / en attente / inactif | Oui | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor, et d’autres | Terminal | Gratuit, MIT |
| Agent Deck | Sessions sur tmux avec les états en cours / en attente / terminé et une vue des coûts | Oui | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | Terminal et web | Gratuit, MIT |
| Conductor | Application Mac pour des agents en parallèle dans des espaces isolés, avec relecture des diffs | Oui | Claude Code, Codex, Cursor, OpenCode, et d’autres | Application macOS | Offre gratuite et offres payantes |
| Nimbalyst (anciennement Crystal) | Espace de travail avec un kanban des sessions : actives, en attente, terminées | Oui | Claude Code, Codex | Bureau et iOS | Gratuit pour les particuliers |
| Vibe Kanban | Kanban de tâches que les agents exécutent, avec diffs et aperçus | Oui | Claude Code, Codex, Gemini, Copilot, Amp, et d’autres | Application web locale | Gratuit, Apache-2.0 |
| opcode (anciennement Claudia) | Interface de bureau pour Claude Code : projets, sessions, usage | Oui | Claude Code | Application de bureau | Gratuit, AGPL-3.0 |
| CloudCLI (Claude Code UI) | Interface web qui trouve vos sessions et vous permet de discuter avec elles | Oui | Claude Code, Codex, Cursor CLI, OpenCode | Web, adaptée au téléphone | Gratuit auto-hébergé, cloud payant |
| Happy | Client mobile qui enveloppe les CLI, avec notifications push | Oui | Claude Code, Codex, et d’autres | iOS, Android, web | Gratuit, MIT |
| ccusage | Rapports d’usage et de coût à partir des fichiers locaux, blocs de 5 heures en direct | Non, observe seulement | Claude Code, Codex, et bien d’autres | Terminal | Gratuit, MIT |
| Claude Code Usage Monitor | Tokens, coût et rythme de consommation en direct, face à la limite de votre forfait | Non, observe seulement | Claude Code | Terminal | Gratuit, MIT |

## Intégré à Claude Code

**Agent view** (la vue des agents, `claude agents`, en research preview : https://code.claude.com/docs/en/agent-view) liste les sessions en arrière-plan que vous lancez avec `claude --bg` ou `/bg`, regroupées en : attend une réponse, en cours, terminée et échouée. Vous pouvez jeter un œil à la sortie d’une session, elle affiche dans l’onglet du terminal le nombre de sessions qui attendent une réponse, et elle a `--json` pour les barres d’état. Elle couvre les sessions Claude Code lancées par elle.

**Remote Control** (https://code.claude.com/docs/en/remote-control) vous permet de poursuivre une session locale depuis claude.ai ou l’application mobile Claude, sur les offres payantes.

**Les hooks** peuvent vous envoyer une notification de bureau ou un son quand une session se termine ou demande une permission : voyez notre guide des [notifications de Claude Code](https://agent-standup.com/claude-code-notifications/).

## Les outils qui observent seulement

Ils lisent les fichiers que vos agents écrivent déjà et ne lancent, n’arrêtent ni ne donnent jamais d’instruction à un agent. Ils fonctionnent avec les sessions lancées n’importe où : un terminal, VS Code, l’application de bureau.

- **Agent Standup** (https://agent-standup.com) montre chaque session de l’ordinateur comme une réunion d’équipe en direct avec des personnages dessinés : le chef et chaque sous-agent, qui travaille, qui attend un autre agent et qui a besoin de vous. Un écran partagé montre les vraies commandes, leur sortie et les modifications de fichiers ; dans VS Code, les compteurs de la barre d’état passent au rouge quand une session attend votre réponse. Il couvre Claude Code, Codex, Mistral Vibe, l’Antigravity CLI et Cowork côte à côte, n’envoie rien par défaut et ne coûte aucun token. Il ne lance ni ne pilote d’agents, et ce n’est pas un outil de suivi des coûts.
- **ccusage** (https://github.com/ccusage/ccusage) donne l’usage de tokens et le coût par jour, semaine, mois et session à partir des fichiers locaux, avec une vue en direct du bloc de 5 heures en cours et une ligne d’état. Il envoie un ping anonyme par jour, que vous pouvez couper.
- **Claude Code Usage Monitor** (https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) affiche en direct dans le terminal les tokens, le coût et le rythme de consommation, et prévoit quand vous atteindrez la limite de 5 heures.
- **CCSeva** (https://github.com/Iamshankhadeep/ccseva) met l’usage de tokens de Claude Code dans la barre des menus de macOS.

## Les outils qui font tourner vos agents pour vous

Ils lancent eux-mêmes chaque agent, généralement dans son propre worktree git pour que des sessions en parallèle ne modifient pas les mêmes fichiers, et montrent leur état parce qu’ils les possèdent. Une session lancée en dehors d’eux n’apparaît pas, ou seulement en partie.

- **Claude Squad** (https://github.com/smtg-ai/claude-squad) : une interface terminal au-dessus de tmux, un worktree par agent, avec un aperçu et un diff de chacun.
- **CCManager** (https://github.com/kbwo/ccmanager) : un gestionnaire de sessions en terminal qui marque chaque session occupée, en attente ou inactive, et peut lancer une commande (une alerte de bureau, par exemple) quand un état change.
- **Agent Deck** (https://github.com/asheshgoplani/agent-deck) : basé sur tmux, avec les états en cours, en attente et terminé, un tableau de bord des coûts et une vue web.
- **Conductor** (https://conductor.build) : une application Mac à code fermé qui fait tourner les agents dans des espaces isolés et vous permet de relire et fusionner leurs diffs.
- **Nimbalyst** (https://nimbalyst.com), le successeur de Crystal : un espace de travail de bureau avec un kanban des sessions et une application iOS.
- **Vibe Kanban** (https://github.com/BloopAI/vibe-kanban) : des tâches sur un tableau, chacune exécutée par un agent dans son propre espace. L’entreprise derrière a fermé en avril 2026 ; le projet continue en open source maintenu par la communauté.
- **opcode** (https://github.com/winfunc/opcode), anciennement Claudia : une application de bureau pour parcourir les projets et sessions Claude Code, lancer des agents personnalisés et voir l’usage.
- **CloudCLI** (https://github.com/siteboon/claudecodeui) : une interface web, utilisable depuis un téléphone, qui découvre vos sessions et vous permet de discuter avec elles, parcourir les fichiers et ouvrir un shell.
- **Happy** (https://github.com/slopus/happy) : lancez des sessions avec `happy claude` et suivez-les depuis votre téléphone, chiffrées de bout en bout, avec notifications push.

## Lequel choisir

- **Vous voulez que Claude Code gère le travail en arrière-plan pour vous :** commencez par l’agent view intégrée.
- **Vous voulez des agents en parallèle dans des worktrees séparés, mis en place pour vous :** Claude Squad ou CCManager dans le terminal, Conductor ou Nimbalyst en application.
- **Vous lancez déjà vos sessions à votre façon et voulez toutes les voir, en direct, quel que soit l’outil :** Agent Standup.
- **Vous voulez savoir ce que ça coûte et quand vous atteindrez votre limite :** ccusage ou Claude Code Usage Monitor.
- **Vous n’êtes pas à votre bureau :** Remote Control ou Happy.

Observateurs et gestionnaires se combinent bien : Agent Standup lit les sessions qu’un gestionnaire lance comme n’importe quelles autres, puisque ce sont des sessions Claude Code ou Codex ordinaires sur le même ordinateur.

## Essayer Agent Standup

- **Dans VS Code ou Cursor :** cherchez « Agent Standup » dans la vue Extensions, puis ouvrez l’appel depuis la barre d’activité.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`. Il s’ouvre dans votre navigateur, avec une démo si vous n’avez encore aucune session.
- **En application de bureau** pour macOS, Windows et Linux, depuis https://github.com/Atoll92/agent-standup/releases/latest

## Questions

**Existe-t-il un tableau de bord pour toutes mes sessions Claude Code ?** L’agent view de Claude Code liste les sessions en arrière-plan qu’elle a lancées. Pour voir chaque session de l’ordinateur, y compris celles lancées dans un terminal ou VS Code, et les sessions Codex ou Mistral Vibe à côté, utilisez un observateur comme Agent Standup.

**Comment savoir quand une session Claude Code m’attend ?** Un hook Notification vous envoie une alerte de bureau, l’agent view regroupe les sessions qui attendent une réponse, et Agent Standup vous appelle, avec un compteur dans la barre d’état de VS Code qui passe au rouge. Notre [guide des notifications](https://agent-standup.com/claude-code-notifications/) contient le hook à copier.

**Ces outils coûtent-ils des tokens ?** Les observateurs ci-dessus lisent des fichiers locaux et n’en utilisent aucun. Les gestionnaires font tourner les agents eux-mêmes, donc l’usage propre des agents compte comme d’habitude.
