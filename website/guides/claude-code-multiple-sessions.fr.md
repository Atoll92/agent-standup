# Faire tourner plusieurs sessions Claude Code en parallèle
description: Comment faire tourner plusieurs sessions Claude Code à la fois sans qu’elles se marchent dessus (worktrees, sessions en arrière-plan, équipes d’agents), et comment voir laquelle a besoin de vous.

Une session Claude Code, c’est rapide. Trois ou quatre à la fois, c’est plus rapide, jusqu’à ce que deux d’entre elles modifient le même fichier, que l’une attende une autorisation depuis vingt minutes sans que vous l’ayez remarqué, et que votre limite d’usage soit épuisée avant midi. Cette page rassemble ce que Claude Code propose pour faire tourner des sessions côte à côte, d’après sa documentation officielle, et comment les suivre toutes.

## 1. Donner à chaque session sa propre copie du code : les worktrees

Deux sessions dans le même dossier modifient les mêmes fichiers, et Claude Code n’a aucun verrou pour l’empêcher. La réponse documentée est un worktree git par session : une copie de travail séparée du même dépôt, sur sa propre branche (https://code.claude.com/docs/en/worktrees).

```
claude --worktree feature-auth
```

- **`--worktree <name>`** (ou `-w`) crée `.claude/worktrees/<name>/` à la racine du dépôt, sur une nouvelle branche `worktree-<name>`, et y lance la session. Sans nom, Claude Code en invente un. Le dépôt doit avoir au moins un commit.
- **Une pull request à relire :** `claude --worktree "#1234"` (gardez les guillemets).
- **Votre `.env` et les autres fichiers non suivis** ne sont pas dans un nouveau worktree. Listez-les dans un fichier `.worktreeinclude` à la racine (même syntaxe que `.gitignore`) et ils y sont copiés.
- **Le ménage :** quand vous quittez une session dont le worktree n’a aucune modification, il est supprimé avec sa branche ; s’il y a des modifications, Claude Code demande s’il faut les garder.
- **À la main**, la méthode classique marche aussi : `git worktree add ../project-feature-a -b feature-a`, puis `cd ../project-feature-a && claude`.

## 2. Lancer des sessions et passer de l’une à l’autre

- **L’agent view** (`claude agents`, en aperçu de recherche depuis Claude Code 2.1.139) liste vos sessions regroupées en Needs input, Working et Completed. `claude --bg "your prompt"` lance une session en arrière-plan ; `/bg` dans une session l’y envoie ; Entrée sur une ligne s’y rattache (https://code.claude.com/docs/en/agent-view).
- **L’application de bureau :** **+ New** dans la barre latérale (Cmd+N ou Ctrl+N), Ctrl+Tab pour passer de l’une à l’autre, et une vue scindée pour en voir deux côte à côte (https://code.claude.com/docs/en/desktop).
- **VS Code :** « Open in New Tab » depuis la palette de commandes, un onglet par session. Un point bleu sur un onglet signifie qu’une autorisation attend, un point orange que Claude a fini pendant que l’onglet était caché (https://code.claude.com/docs/en/vs-code).
- **Dans des terminaux :** un onglet de terminal ou un panneau tmux par session, chacun dans son propre worktree.

## 3. Du parallèle dans une seule session : sous-agents et équipes d’agents

Vous n’avez pas toujours besoin de sessions séparées. Une session peut confier du travail à des **sous-agents**, qui tournent en parallèle et lui rendent compte. Les **équipes d’agents** (agent teams) vont plus loin : des coéquipiers avec leur propre contexte qui s’envoient des messages, coordonnés par une session chef. Elles sont expérimentales et désactivées par défaut (définissez `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`) ; les coéquipiers s’affichent dans le même terminal, ou dans des panneaux séparés dans tmux ou iTerm2 (https://code.claude.com/docs/en/agent-teams). Les coéquipiers ne sont pas placés dans des worktrees séparés : la documentation conseille de confier à chacun des fichiers différents.

## 4. Surveiller votre usage

Chaque session compte sur le même forfait. La page de l’agent view le dit clairement : faire tourner dix agents en parallèle consomme votre quota environ dix fois plus vite qu’un seul (https://code.claude.com/docs/en/agent-view). Commencez avec deux ou trois sessions, gardez un œil sur vos limites de 5 heures et hebdomadaire, et prenez un modèle plus petit pour le travail courant.

## 5. Retrouver une session

- `claude --continue` rouvre la dernière session du dossier courant ; `claude --resume` ouvre un sélecteur, où **Ctrl+A** montre tous les projets et **Ctrl+W** tous les worktrees du dépôt (https://code.claude.com/docs/en/sessions).
- Nommez les sessions en les lançant, `claude -n auth-refactor`, ou plus tard avec `/rename` : le sélecteur devient bien plus lisible.
- Ne reprenez pas la même session dans deux terminaux à la fois : les deux écrivent dans une seule transcription. Utilisez plutôt `--fork-session` pour en faire une copie.

## 6. Voir toutes les sessions à la fois, et celle qui a besoin de vous

C’est la partie que Claude Code vous laisse : savoir, à tout moment, ce que fait chaque session et laquelle attend. Agent Standup montre chaque session Claude Code de votre ordinateur, où qu’elle ait été lancée (terminaux, worktrees, VS Code, l’application de bureau), comme une réunion d’équipe en direct.

![Agent Standup : les agents d’une session travaillent, s’attendent les uns les autres, ont fini](../media/hero.jpg)

- **Un tableau de toutes les sessions,** triées selon ce qui a besoin de vous en premier : besoin de vous, à vous de jouer, au travail, en attente de sous-agents, inactive.
- **« Besoin de vous », avec la question.** Une session qui attend une autorisation ou une réponse est signalée, avec ce qu’elle demande et depuis combien de temps ; dans l’appel, une ligne rouge nomme une autre session qui vous attend.
- **Les limites de votre forfait en haut :** la part de vos fenêtres de 5 heures et hebdomadaire déjà utilisée, lue dans des fichiers déjà présents sur votre ordinateur.
- **Dans VS Code,** des compteurs en direct dans la barre d’état et une notification quand une session commence à vous attendre. **Dans le terminal,** le plugin `agent-standup-band` affiche au-dessus de votre invite une ligne qui nomme la session qui attend.
- **Les sessions Codex et Mistral Vibe aussi,** sur le même tableau.
- **Aucune configuration, zéro token.** Il ne fait que lire les fichiers de session que Claude Code écrit déjà dans `~/.claude/projects` ; rien ne quitte votre ordinateur.

## L’essayer

- **Dans VS Code ou Cursor :** cherchez « Agent Standup » dans la vue Extensions, puis ouvrez l’appel depuis la barre d’activité.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`.
- **En application de bureau** pour macOS, Windows et Linux, depuis https://agent-standup.com

## Questions

**Combien de sessions faire tourner à la fois ?** La documentation ne donne aucun chiffre. Les limites de votre forfait et votre propre attention sont le vrai plafond : chaque session qui s’arrête pour vous demander quelque chose attend que vous regardiez.

**Les worktrees isolent-ils tout ?** Non. Ils partagent le dossier `.git` du dépôt, donc les branches et les commits sont partagés, et tout ce qui est hors du dépôt (une base de données, un port, un serveur de dev lancé) reste une seule et même chose pour toutes les sessions.

**Est-ce différent avec l’agent view ?** L’agent view lance et liste les sessions ; Agent Standup montre ce qu’elles font à l’intérieur : qui travaille sur quelle commande, qui attend qui, et la vraie sortie sur un écran partagé. Les deux vont bien ensemble.
