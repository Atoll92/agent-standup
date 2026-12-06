# Moniteur des sous-agents de Claude Code
description: Voyez quel sous-agent de Claude Code travaille, bloque, en attend un autre ou brûle des tokens, en direct, à partir des fichiers de session que Claude Code écrit déjà. Gratuit, local, zéro token.

Quand une session Claude Code confie du travail à des sous-agents, le terminal affiche une ligne par agent et guère plus. Difficile de savoir quel sous-agent travaille encore, lequel en attend un autre, lequel est coincé sur une longue commande, ou quelle session attend votre réponse. Agent Standup répond à ces questions en lisant les fichiers que Claude Code écrit déjà, et montre chaque agent de chaque session comme un appel en direct.

## Ce que vous voyez

- **Qui travaille, qui attend, qui bloque.** Chaque agent a un seul état : au travail (et sur quoi), en attente d’un autre agent (lequel), besoin de vous (une autorisation ou une question est ouverte), ou terminé. Une vignette est signalée quand une commande tourne depuis plus d’une minute, ou quand un agent au travail ne donne plus signe de vie depuis trois minutes.
- **Tout l’arbre des sous-agents.** Vous, le chef, ses sous-agents et leurs propres sous-agents, avec l’ordre donné à chacun et le compte rendu qu’il a renvoyé.
- **Les tokens par agent.** Entrée, sortie, écritures et lectures de cache, comptés une fois par message comme Claude Code les enregistre : le sous-agent qui coûte cher saute aux yeux.
- **Le vrai travail.** Quand un agent travaille, son écran est partagé dans l’appel : la commande et sa vraie sortie, le fichier qu’il lit, ou le diff exact qu’il applique.
- **Toutes les sessions à la fois.** Un tableau de toutes vos sessions Claude Code, triées selon ce qui a besoin de vous en premier.
- **Rejouer.** Ouvrez n’importe quelle session passée, parcourez-la, voyez sur une frise qui a travaillé quand, et obtenez un récapitulatif des commandes lancées et des fichiers modifiés.

## Comment ça marche, et ce que ça coûte

Claude Code écrit chaque session sur le disque au fil de l’eau, dans `~/.claude/projects/<folder>/<session>.jsonl`, et chaque sous-agent dans un fichier à part juste à côté. Agent Standup lit ces fichiers, et ne fait que les lire : il n’y écrit jamais, ne demande ni hook ni configuration, et n’appelle pas Claude pour afficher l’appel. Il ne coûte aucun token et rien ne quitte votre machine. Les seules options qui appellent un modèle sont la traduction de l’appel en français, en espagnol ou en portugais du Brésil et le mode blagues, toutes deux via votre propre connexion Claude.

## L’essayer

- **Dans VS Code ou Cursor :** cherchez « Agent Standup » dans la vue Extensions, puis ouvrez l’appel depuis la barre d’activité.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`. Il ouvre l’appel dans votre navigateur, avec une démo intégrée si vous n’avez encore aucune session.
- **Dans Claude Code :** le plugin ajoute `/agent-standup:open` et `/agent-standup:status`.
- **En application de bureau** pour macOS, Windows et Linux, depuis https://agent-standup.com

Il lit aussi les sessions Codex et Mistral Vibe : les sessions des trois outils apparaissent côte à côte.

## Questions

**Est-ce que ça ralentit Claude Code ou consomme mon quota ?** Non. Il tourne à côté de Claude Code et se contente de lire ses fichiers de log, comme un `tail -f` avec un visage.

**Est-ce que ça marche avec les sessions lancées dans un terminal ?** Oui. Il lit chaque session de `~/.claude/projects` (ou `CLAUDE_CONFIG_DIR`), où qu’elle ait été lancée.

**Est-ce open source ?** Oui, sous licence MIT : https://github.com/Atoll92/agent-standup
