# Visionneuse de sessions Mistral Vibe
description: Suivez et rejouez vos sessions Mistral Vibe et leurs sous-agents comme un appel en direct, dans les deux formats de log de Vibe. Gratuit, local, zéro token.

Mistral Vibe, l’agent de code de Mistral (la commande `vibe`), garde un log complet de chaque session, mais sous une forme faite pour le programme, pas pour vous. Agent Standup lit ces logs et montre chaque session Vibe comme un appel en direct : ce que vous avez tapé, ce que dit l’agent, chaque appel d’outil avec sa vraie sortie, sa liste de tâches, et ses sous-agents qui rejoignent l’appel sous les noms que le chef leur a donnés. Vos sessions Vibe apparaissent à côté de vos sessions Claude Code et Codex.

## Ce que vous voyez

- **Chaque appel d’outil avec sa vraie sortie**, et s’il a échoué.
- **Les fichiers créés ou modifiés** et la liste de tâches de l’agent.
- **Ses sous-agents**, chacun rejoignant l’appel avec l’ordre reçu et la réponse qu’il a renvoyée.
- **Quand Vibe a besoin de vous :** une session qui attend votre accord ou votre réponse s’affiche « besoin de vous », parce que Vibe l’enregistre.
- **Son raisonnement**, affiché comme les pensées de l’agent, et le total des tokens.
- **Un tableau de toutes les sessions**, Vibe, Claude Code et Codex ensemble.
- **Rejouer** n’importe quelle session Vibe passée.

## Les deux formats de Vibe

Vibe garde ses sessions dans `~/.vibe/logs/session` (ou sous `$VIBE_HOME`), en deux formats, et Agent Standup lit les deux :

- **Le moteur actuel** (par défaut depuis Vibe 2.26) écrit des instantanés et un journal pour chaque session, avec l’heure de chaque événement : l’appel est exact. Un sous-agent n’y laisse pas d’historique propre : vous voyez ce que le chef lui a demandé et ce qu’il a répondu.
- **Le moteur précédent** (`vibe --legacy-harness`, et les versions plus anciennes) écrit un message par ligne, sans heure, et enregistre à la fin de chaque étape. Là, vous voyez aussi chacune des commandes d’un sous-agent.

Agent Standup n’écrit jamais dans le dossier de Vibe et n’appelle aucun modèle pour afficher les sessions : zéro token, et rien ne quitte votre machine. Vérifié sur de vraies sessions de Vibe 2.26.1.

## L’essayer

- **Dans VS Code, Cursor ou Windsurf :** cherchez « Agent Standup » dans la vue Extensions.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`
- **En application de bureau** pour macOS, Windows et Linux, depuis https://agent-standup.com

Pour laisser Vibe de côté, utilisez le réglage `agentStandup.vibe` dans VS Code, ou `--vibe off` en ligne de commande. Si Vibe enregistre ses logs ailleurs (`session_logging.save_dir`), indiquez ce dossier à Agent Standup avec `--vibe /path/to/vibe-home`.

## Questions

**Est-ce que ça consomme mon quota Mistral ?** Non. Il ne fait que lire des fichiers déjà présents sur votre disque.

**Est-ce open source ?** Oui, sous licence MIT : https://github.com/Atoll92/agent-standup . Sans lien avec Mistral AI.
