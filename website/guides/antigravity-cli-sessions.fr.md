# Visionneuse de sessions de l’Antigravity CLI
description: Suivez et rejouez vos sessions de l’Antigravity CLI (agy) et leurs sous-agents comme un appel en direct : les commandes avec leur sortie, la réponse pendant qu’elle s’écrit, les demandes d’autorisation. Gratuit, local, zéro token.

L’Antigravity CLI, l’agent de code de Google dans le terminal (la commande `agy`), garde sur votre disque un enregistrement complet de chaque conversation, réparti entre des transcriptions et deux bases SQLite. Agent Standup les lit et montre chaque session Antigravity comme un appel en direct : ce que vous avez tapé, ce que dit l’agent, chaque commande avec sa vraie sortie, les fichiers qu’il modifie, et ses sous-agents qui rejoignent l’appel sous le rôle qu’agy leur a donné. Vos sessions Antigravity apparaissent à côté de vos sessions Claude Code, Codex et Mistral Vibe.

## Ce que vous voyez

- **Chaque commande et chaque appel d’outil avec sa vraie sortie** et son code de sortie, et s’il a échoué.
- **La réponse pendant qu’elle s’écrit :** quand agy écrit une longue réponse, elle remplit l’écran partagé comme une page, ligne par ligne, et la voix peut la lire dès ses premiers paragraphes complets. Avant cela, la bulle du chef montre son raisonnement, une phrase à la fois.
- **Les fichiers qu’il a lus, créés ou modifiés**, et sa liste de tâches.
- **Ses sous-agents**, chacun rejoignant l’appel avec l’ordre reçu et le message qu’il a renvoyé.
- **Quand agy a besoin de vous :** une session dont la demande d’autorisation est ouverte s’affiche « besoin de vous », parce qu’agy note la demande. Une session dont le tour est fini alors qu’une commande tourne encore en arrière-plan, ou qu’un sous-agent travaille encore, s’affiche en attente.
- **Son modèle et ses tokens**, et son raisonnement comme les pensées de l’agent.
- **Un tableau de toutes les sessions**, Antigravity, Claude Code, Codex et Mistral Vibe ensemble.
- **Rejouer** n’importe quelle session Antigravity passée.

## Où agy garde ses sessions

Tout est dans `~/.gemini/antigravity-cli` :

- **Les transcriptions**, une par conversation, dans `brain/<id>/.system_generated/logs/`. Agent Standup lit `transcript_full.jsonl` : le `transcript.jsonl` plus court à côté coupe chaque champ long à ses deux bouts, si bien qu’une longue réponse ou une longue sortie de commande perd son milieu.
- **Les sous-agents**, dans `brain/<id>/.system_generated/subagents/`, chacun une conversation à part entière.
- **Deux bases SQLite :** `conversation_summaries.db` pour le titre, le dossier et l’état d’exécution de chaque conversation, et `conversations/<id>.db` pour une demande d’autorisation ouverte et une réponse encore en cours d’écriture.

Agent Standup ne fait que lire ces fichiers. Les bases sont ouvertes en lecture seule, avec le `node:sqlite` de Node lui-même (Node 22.13 ou plus récent, ce qu’ont VS Code et l’application de bureau), d’une façon qui ne laisse aucun fichier derrière elle. Sur un Node plus ancien, chaque session reste affichée à partir de sa transcription, sans la demande ouverte ni la réponse en cours d’écriture. Il n’écrit jamais dans le dossier d’agy et n’appelle aucun modèle pour afficher les sessions : zéro token, et rien ne quitte votre machine.

Pas encore affichés : l’IDE Antigravity, qui garde ses conversations autrement, et la sortie en direct d’une commande laissée en arrière-plan.

## L’essayer

- **Dans VS Code, Cursor ou Windsurf :** cherchez « Agent Standup » dans la vue Extensions.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`
- **En application de bureau** pour macOS, Windows et Linux, depuis https://agent-standup.com

Pour laisser Antigravity de côté, utilisez le réglage `agentStandup.antigravity` dans VS Code, ou `--antigravity off` en ligne de commande. Si agy garde ses fichiers ailleurs, indiquez ce dossier à Agent Standup avec `--antigravity /path/to/antigravity-cli`.

## Questions

**Est-ce que ça consomme mon quota Gemini ?** Non. Il ne fait que lire des fichiers déjà présents sur votre disque.

**Ma session Claude Code peut-elle demander un deuxième avis à Antigravity ?** Oui : `agent-standup ask "QUESTION" --with agy` lance agy en lecture seule sur votre question, et sa réponse rejoint l’appel comme sous-agent de la session qui a demandé.

**Est-ce open source ?** Oui, sous licence MIT : https://github.com/Atoll92/agent-standup . Sans lien avec Google.
