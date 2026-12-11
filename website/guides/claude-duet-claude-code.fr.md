# Claude Duet et vos sessions Claude Code
description: Ce que Claude Duet, l’agent d’Anthropic pour le travail, fait de vos sessions Claude Code, où il tourne, ce qu’il coûte en usage, et comment voir chaque session de votre ordinateur, quel que soit celui qui l’a lancée.

Claude Duet est l’agent proactif d’Anthropic pour le travail, sorti de sa preview de recherche le 10 décembre 2026. Il surveille vos e-mails et votre agenda, vous envoie un point chaque matin, tient une liste de tâches qu’il partage avec vous, et peut lancer vos sessions Claude Code et vos tâches Cowork ou leur écrire. Cette page rassemble ce que disent les pages d’Anthropic sur Duet et Claude Code, et comment voir, sur votre ordinateur, ce que font ces sessions.

## 1. Ce qu’est Claude Duet

- **Une application à part,** sur Mac, iOS, Android et le web (https://claude.ai/duet). Anthropic la présente comme « a proactive AI agent for work » (https://claude.com/product/claude-duet).
- **Il tourne dans le cloud.** Duet a sa propre machine virtuelle avec son propre navigateur, et continue donc à travailler quand votre ordinateur est fermé. Sur Mac, il peut aussi utiliser les applications et lire les dossiers que vous autorisez (https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **Une seule conversation continue et un onglet Tasks :** vous lui confiez des objectifs comme à un collègue, et l’onglet Tasks montre ce sur quoi il travaille (https://claude.com/resources/articles/claude-duet-waitlist-lifted).
- **Il demande avant les actions risquées,** comme les paiements et les suppressions, avec une carte qui donne sa recommandation. Pour le reste, vous pouvez fixer des règles permanentes.
- **Qui peut l’utiliser :** les forfaits Pro, Max, Ultra et Team, dans 153 pays. Il s’active pour les forfaits Team le 17 décembre 2026. Il n’est pas encore disponible dans l’EEE, au Royaume-Uni ni en Suisse. Enterprise est en bêta privée.

## 2. Ce qu’il fait avec Claude Code

- **Il peut lancer une session Claude Code ou un projet** depuis l’application, et écrire à vos sessions, projets et tâches Cowork existants (pas aux projets classiques).
- **Il demande avant d’écrire à une session,** sauf si vous choisissez de toujours l’autoriser. Depuis la mise à jour de décembre, il peut écrire à vos sessions Claude Code sans carte d’autorisation à chaque fois, et le mode Auto vérifie chaque message.
- **Vous choisissez ce qu’il voit :** Settings > General sur le web, Settings sur le téléphone, Settings > Connections > Other Claude apps sur Mac. Vous pouvez choisir les projets qu’il voit. Avec un forfait Team, les propriétaires choisissent si Duet peut travailler avec les conversations, projets, sessions Claude Code et tâches Cowork de chacun.
- **Pour une session sur votre ordinateur,** il peut d’abord vous demander de limiter la conversation à vos appareils de confiance.

Les pages d’Anthropic ne disent pas si une session lancée par Duet tourne sur votre ordinateur ou dans le cloud, ni comment Duet trouve vos sessions existantes. Vérifiez dans l’application laquelle vous obtenez.

## 3. Surveillez votre usage

Le travail de Duet utilise les mêmes limites que Claude et Claude Code. Son travail de fond (le point du matin et les vérifications) compte dans votre limite hebdomadaire mais pas dans celle de 5 heures, et il s’arrête quand vous atteignez cette limite. Chaque session Claude Code qu’il lance ou fait travailler consomme votre forfait comme une session que vous auriez lancée vous-même.

## 4. Ce que Duet vous montre, et ce qu’il ne montre pas

Duet vous prévient dans sa conversation principale quand une tâche est finie ou attend une décision, et vous pouvez regarder son navigateur et reprendre la main. Il consulte vos comptes toutes les quelques heures, donc il peut ne pas voir tout de suite quelque chose d’urgent. Ce qu’il ne montre pas, c’est ce que fait chaque session Claude Code de l’intérieur : quelle commande tourne, quel sous-agent est bloqué, quelle session attend une autorisation depuis vingt minutes.

## 5. Voir chaque session Claude Code de votre ordinateur, quel que soit celui qui l’a lancée

Agent Standup montre chaque session Claude Code de votre ordinateur comme un appel vidéo d’équipe en direct : celles que vous avez lancées dans un terminal, dans VS Code ou dans l’application de bureau, et celles que Duet a lancées ou auxquelles il a écrit, tant qu’elles tournent sur cet ordinateur. Il lit les fichiers de session que Claude Code écrit déjà, donc peu importe qui a donné la consigne.

![Agent Standup : les agents d’une session qui travaillent, s’attendent les uns les autres, ont fini](../media/hero.jpg)

- **Un tableau de toutes les sessions,** triées par ce qui a besoin de vous en premier : a besoin de vous, à vous, travaille, attend ses sous-agents, inactive.
- **« A besoin de vous », avec la question.** Une session qui attend une autorisation ou une réponse est signalée, avec ce qu’elle demande et depuis combien de temps.
- **Les sous-agents** apparaissent comme des personnages à part, à côté de leur agent principal, et un écran partagé montre les commandes avec leur sortie et les fichiers modifiés.
- **Les limites de votre forfait en haut :** ce que vous avez utilisé de vos fenêtres de 5 heures et de la semaine, travail de Duet compris, lu dans des fichiers déjà présents sur votre ordinateur.
- **Les tâches Cowork** de votre Mac s’affichent sur le même tableau, tout comme les sessions Codex et Mistral Vibe.
- **Aucune configuration, zéro token.** Rien ne quitte votre ordinateur.

Agent Standup ne voit pas ce qui tourne dans le cloud : la machine virtuelle de Duet, son travail dans vos e-mails et son navigateur, ni une session Claude Code sur le web.

## Essayer

- **Dans VS Code ou Cursor :** cherchez « Agent Standup » dans la vue Extensions, puis ouvrez l’appel depuis la barre d’activité.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`.
- **En application de bureau** pour macOS, Windows et Linux, sur https://agent-standup.com

## Questions

**Claude Duet est-il un mode de programmation en binôme pour Claude Code ?** Non. C’est une application à part, un agent pour le travail qui couvre vos e-mails, votre agenda et vos applications Claude. Il peut lancer des sessions Claude Code et leur écrire, mais ce n’est pas une nouvelle façon de coder à deux agents.

**Agent Standup a-t-il besoin de quelque chose de Duet ?** Non. Il ne se connecte ni à Duet ni à votre compte Claude. Il lit les fichiers de session Claude Code de votre ordinateur, quel que soit celui qui a lancé la session.

**Les sessions de Duet seront-elles marquées comme telles dans l’appel ?** Pas encore : elles s’affichent comme n’importe quelle autre session. Nous verrons comment les distinguer dès que nous pourrons en observer une sur un vrai ordinateur.
