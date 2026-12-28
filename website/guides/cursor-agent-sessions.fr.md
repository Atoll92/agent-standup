# Visionneuse de sessions Cursor Agent CLI
description: Suivez et rejouez vos sessions Cursor Agent CLI et leurs sous-agents comme un appel en direct : appels d’outils, questions qui vous attendent, la fin de chaque tour. Gratuit, local, zéro token.

Le Cursor Agent CLI, l’agent de code de Cursor dans le terminal (la commande `agent` ou `cursor-agent`), écrit sur votre disque une transcription de chaque conversation. Agent Standup lit ces transcriptions et montre chaque session Cursor comme un appel en direct : ce que vous avez tapé, ce que dit l’agent, chaque appel d’outil qu’il fait, et ses sous-agents qui rejoignent l’appel sous la tâche que le chef leur a confiée. Vos sessions Cursor apparaissent à côté de vos sessions Claude Code, Codex, Mistral Vibe et Antigravity.

## Ce que vous voyez

- **Chaque appel d’outil :** les commandes qu’il lance, les fichiers qu’il lit et modifie, ses recherches et ses questions pour vous.
- **Ses sous-agents :** chaque Task que le chef lance rejoint l’appel comme un personnage à part, avec l’ordre reçu. Tant qu’un sous-agent travaille au premier plan, le chef apparaît en train de l’attendre.
- **Quand Cursor a besoin de vous :** une session qui s’arrête sur une question pour vous s’affiche « besoin de vous ». Dès que vous répondez, ou que vous écartez la question, ce n’est plus le cas.
- **La fin de chaque tour**, pour qu’une session terminée s’affiche terminée.
- **Le titre que Cursor a donné à la conversation** et le dossier où elle tourne.
- **Un tableau de toutes les sessions**, Cursor, Claude Code, Codex, Mistral Vibe et Antigravity ensemble.
- **Rejouer** n’importe quelle session Cursor passée.

Non affichés : la sortie de chaque appel d’outil, que Cursor n’écrit pas dans la transcription, les images et le total des tokens.

## Où Cursor garde ses sessions

Tout est sous `~/.cursor` (ou `$CURSOR_DATA_DIR`) :

- **Les transcriptions**, une par conversation, dans `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`, avec les transcriptions propres des sous-agents dans un dossier `subagents/` à côté.
- **Le titre et le dossier de chaque conversation**, dans `chats/<hash>/<id>/meta.json`.

Agent Standup ne fait que lire ces fichiers, et lit une longue transcription morceau par morceau au lieu de tout relire à chaque rafraîchissement. Il n’écrit jamais dans le dossier de Cursor et n’appelle aucun modèle pour afficher les sessions : zéro token, et rien ne quitte votre machine.

C’est le Cursor Agent CLI, plus les conversations de l’Agents Window qui utilisent les mêmes transcriptions. Les conversations de l’éditeur de Cursor sont gardées autrement et ne sont pas lues.

## L’essayer

- **Dans VS Code, Cursor ou Windsurf :** cherchez « Agent Standup » dans la vue Extensions.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`
- **En application de bureau** pour macOS, Windows et Linux, depuis https://agent-standup.com

Pour laisser de côté les sessions Cursor, utilisez le réglage `agentStandup.cursor` dans VS Code, ou `--cursor off` en ligne de commande. Si Cursor garde ses fichiers ailleurs, indiquez ce dossier à Agent Standup avec `--cursor /path/to/cursor-home`.

## Questions

**Est-ce que ça consomme mes requêtes Cursor ?** Non. Il ne fait que lire des fichiers déjà présents sur votre disque.

**Est-ce la même chose que l’extension Agent Standup dans Cursor ?** Non, ce sont deux choses différentes. L’extension s’installe dans Cursor comme dans VS Code, depuis Open VSX, et montre toutes les sessions de votre ordinateur. La lecture des sessions Cursor Agent CLI est une fonction à part, activée par défaut partout où l’application tourne.

**Est-ce open source ?** Oui, sous licence MIT : https://github.com/Atoll92/agent-standup . Sans lien avec Anysphere ni Cursor.
