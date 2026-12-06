# Visionneuse de sessions Codex
description: Suivez et rejouez vos sessions OpenAI Codex (application de bureau et CLI) comme un appel en direct : prompts, commandes avec leur sortie, modifications de fichiers. Gratuit, local, zéro token.

Codex, l’application de bureau comme la ligne de commande `codex`, enregistre chaque fil de discussion sur votre ordinateur, mais ces enregistrements sont de longs fichiers JSON difficiles à lire. Agent Standup les lit et joue chaque session Codex comme un appel en direct : ce que vous avez tapé, ce que dit l’agent, chaque commande avec sa vraie sortie, et les fichiers qu’il modifie. Vos sessions Codex apparaissent à côté de vos sessions Claude Code et Mistral Vibe.

## Ce que vous voyez

- **Ce que vous avez tapé et ce que dit l’agent**, au fil de la session.
- **Chaque commande avec sa vraie sortie**, et si elle a échoué.
- **Les fichiers créés ou modifiés**, les recherches web, les appels MCP et les questions que Codex vous pose.
- **Ses résumés de raisonnement**, affichés comme les pensées de l’agent.
- **Le nombre de tokens** et la fin de chaque tour.
- **Les sous-agents de Codex** dans l’appel de leur chef, chacun avec son nom, ses commandes, ses résultats, ses tokens et son compte rendu final. Les sous-agents d’un sous-agent rejoignent aussi l’appel.
- **Un tableau de toutes les sessions**, Codex, Claude Code et Mistral Vibe ensemble, celles qui ont besoin de vous en premier.
- **Rejouer** n’importe quelle session Codex passée, avec un récapitulatif.

## Comment ça marche

Codex écrit un fichier « rollout » par fil dans `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl` (ou sous `$CODEX_HOME`), et les noms des fils dans `session_index.jsonl`. Agent Standup lit ces fichiers et rien d’autre dans le dossier de Codex. Il n’y écrit jamais et n’appelle aucun modèle pour les afficher : zéro token, et rien ne quitte votre machine.

Une commande apparaît dans l’appel une fois terminée, car c’est à ce moment que Codex l’écrit. Les courtes relectures automatiques que Codex fait avant certaines commandes ne sont pas affichées comme des sessions. Le fil d’un sous-agent n’est pas une session à part : il rejoint l’appel du fil qui l’a lancé, et garde cette session en haut de la liste tant qu’il travaille.

## L’essayer

- **Dans VS Code, Cursor ou Windsurf :** cherchez « Agent Standup » dans la vue Extensions.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`
- **En application de bureau** pour macOS, Windows et Linux, depuis https://agent-standup.com

Pour laisser Codex de côté, utilisez le réglage `agentStandup.codex` dans VS Code, ou `--codex off` en ligne de commande. Pour lire les sessions Codex d’un autre dossier : `--codex /path/to/codex-home`.

## Questions

**Est-ce que ça marche avec l’application de bureau Codex ?** Oui. L’application de bureau et la ligne de commande écrivent les mêmes fichiers.

**Est-ce que ça consomme mon quota OpenAI ?** Non. Il ne fait que lire des fichiers déjà présents sur votre disque.

**Est-ce open source ?** Oui, sous licence MIT : https://github.com/Atoll92/agent-standup . Sans lien avec OpenAI.
