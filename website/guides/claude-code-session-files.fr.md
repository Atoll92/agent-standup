# Ce que Claude Code écrit sur le disque pendant qu’il travaille
description: Où Claude Code range ses transcriptions, ses sous-agents, son état en direct et la sortie de ses commandes en arrière-plan, et comment y lire si un agent a fini, bloque ou vous attend.

Je voulais trois réponses sur mes agents de code sans changer d’onglet toute la journée : a-t-il fini, est-il bloqué, m’attend-il ? Claude Code n’offre pas d’API pour ça, mais il n’en a pas besoin : il écrit déjà tout ce qu’il fait sur le disque, au fur et à mesure. Voici mes notes après quelques mois à lire ces fichiers, pour qui veut construire dessus. Tout ce qui suit a été vérifié sur de vraies sessions, de Claude Code 2.1.59 à 2.1.310. Rien de tout cela n’est une interface documentée : attendez-vous à ce que ça bouge.

## La transcription : une ligne JSON par événement

Chaque session est un fichier :

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` est le dossier où la session a été lancée, où chaque caractère qui n’est ni une lettre ni un chiffre devient `-`. Ainsi `/Users/you/my.app` devient `-Users-you-my-app`. Si vous définissez `CLAUDE_CONFIG_DIR`, toute l’arborescence s’y déplace.

Le fichier ne fait que grandir : un objet JSON par ligne, écrit pendant que la session tourne. La plupart des lignes sont des enregistrements `user` ou `assistant` avec un `timestamp`, le `cwd` et un `message` dont le `content` est une liste de blocs : `text`, `tool_use` (le modèle appelle un outil) et `tool_result` (la réponse, portée par un enregistrement `user`). Chaque enregistrement dit aussi ce qui a lancé la session dans `entrypoint` : `cli` pour un terminal, `claude-vscode` pour le panneau VS Code, `claude-desktop` pour l’application de bureau, `sdk-cli` pour `claude -p` et les programmes construits sur l’Agent SDK.

Trois choses y méritent d’être connues.

- **Comment un tour se termine.** Les versions récentes mettent un `stop_reason` sur chaque message de l’assistant : `tool_use` quand le modèle s’apprête à appeler un outil, `end_turn` quand il vous rend la main. Ce seul champ est le signal « a-t-il fini ? » le plus net qui soit. Les versions plus anciennes (2.1.59 le fait encore) écrivent la phrase qui précède un appel d’outil sans aucun `stop_reason` : le code qui lit les transcriptions doit supporter son absence.
- **Ce que Claude Code a noté sur un appel.** L’enregistrement `user` qui porte un `tool_result` a souvent un champ `toolUseResult` à côté : la note structurée de Claude Code lui-même sur l’appel. Pour un `Edit` ou un `Write`, il contient `structuredPatch`, les morceaux de la modification. C’est plus riche que le texte que voit le modèle, et c’est ainsi qu’on peut montrer le diff réel qu’un agent a appliqué.
- **La liste de tâches.** La liste de choses à faire du modèle est l’entrée de ses appels `TodoWrite` : un tableau d’éléments avec leur contenu et leur état (en attente, en cours, terminé). Lisez la plus récente et vous avez le plan et son avancement.

Quand la conversation est compactée, un enregistrement `system` avec `subtype: "compact_boundary"` marque l’endroit, et le résumé qui suit arrive comme un enregistrement `user` marqué `isCompactSummary: true`. On dirait un message de vous, mais ce n’en est pas un. Les enregistrements marqués `isMeta` ne sont pas de vous non plus.

## Les sous-agents ont leurs propres fichiers

La transcription d’un sous-agent n’est pas dans le fichier principal. Elle se trouve dans un dossier au nom de la session, juste à côté :

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

Dans les versions récentes, le `.meta.json` indique `"finished": true` une fois le sous-agent terminé. Les sous-agents lancés par un workflow descendent d’un niveau, dans `subagents/workflows/<run>/agent-*.jsonl`, et chaque exécution garde aussi un `journal.jsonl` qui n’est pas un agent. Les enregistrements marqués `isSidechain: true` appartiennent à un sous-agent, pas au chef : ignorez-les quand vous comptez les tours du chef.

Pour savoir qui a lancé qui, associez les appels `tool_use` du chef (l’ordre qu’il a donné) au `tool_result` qu’il a reçu en retour (le compte rendu du sous-agent).

## L’état en direct : ~/.claude/sessions

La transcription vous dit ce qui s’est passé. Pour ce qui se passe en ce moment, Claude Code garde un petit fichier par processus en cours :

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

`status` vaut `busy` pendant que l’agent travaille, `idle` à l’invite, et `waiting` tant qu’un menu est ouvert. C’est votre réponse à « m’attend-il ? ». Le terminal écrit ce fichier depuis 2.1.221, et le panneau VS Code, l’application de bureau et l’Agent SDK depuis 2.1.269. Trois pièges :

- **`waiting` n’est pas toujours une question.** `waitingFor` dit pourquoi : `permission prompt` et `input needed` sont de vraies demandes, mais `dialog open` veut dire que la personne a ouvert une boîte de dialogue elle-même (`/model`, `/config`, `/resume`…). Traitez celui-là comme inactif, sinon chaque `/model` ressemblera à un agent qui demande de l’aide.
- **Le fichier survit à son processus.** Un processus tué ne fait pas le ménage derrière lui. Vérifiez que le `pid` est encore en vie avant de vous fier au fichier.
- **L’appel en attente manque souvent dans la transcription.** Tant qu’un menu est ouvert, l’appel d’outil derrière lui n’est peut-être pas encore écrit. Une approbation de plan (`ExitPlanMode`) n’est écrite qu’une fois répondue, et la première question d’une session peut mettre un moment à apparaître. Le plan lui-même est déjà sur le disque, dans `~/.claude/plans/<name>.md`.

## Les commandes en arrière-plan écrivent dans un dossier temporaire

Une commande lancée en arrière-plan écrit sa sortie en direct dans un fichier du dossier temporaire du système, pendant qu’elle tourne :

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

Sur macOS, c’est `/tmp/claude-501/…`. Suivez-le avec tail et vous pouvez regarder une suite de tests ou un build que la transcription ne résumera que plus tard.

## Quand il n’y a pas de transcription

Avec `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1`, la session écrit son fichier d’état mais pas de transcription, et affiche « Transcript saving is off ». Une session lancée avec un marqueur `CLAUDE_CODE_CHILD_SESSION` hérité n’écrit ni l’un ni l’autre. Donc « pas de transcription » ne veut pas toujours dire « pas de session ».

## Codex, pour comparer

Codex, d’OpenAI, garde un fichier « rollout » par fil, rangé par date : `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`. Son application de bureau compresse plus tard les fils que personne n’utilise (`.jsonl.zst`), et les noms des fils se trouvent dans `~/.codex/session_index.jsonl`. Le format est différent, mais l’idée est la même : un log qui ne fait que grandir, qu’on peut lire sans rien demander à l’outil.

## Si vous construisez sur ces fichiers

- **Lisez, n’écrivez jamais.** Ces fichiers appartiennent à un programme en cours d’exécution.
- **Lisez par incréments.** Retenez l’octet où vous vous êtes arrêté, lisez seulement ce qui a été ajouté depuis, et gardez une dernière ligne à moitié écrite pour le passage suivant. Reparser une transcription de 50 Mo chaque seconde est le moyen le plus rapide de faire tourner le ventilateur de votre portable.
- **Supportez les champs absents.** Le `claude` de votre terminal peut avoir des mois de plus que celui de votre éditeur, et les deux écrivent dans le même dossier.
- **Laissez de côté les dossiers temporaires.** Les tests et les scripts lancent des sessions jetables sous `/tmp`, et vous les voulez rarement dans votre vue.

| Question | Où est la réponse |
|---|---|
| A-t-il fini ? | Le dernier message de l’assistant a `stop_reason: "end_turn"`, et le fichier d’état dit `idle` |
| M’attend-il ? | Le fichier d’état dit `waiting`, et `waitingFor` n’est pas `dialog open` |
| Est-il bloqué ? | `busy`, mais rien de nouveau dans la transcription ou la sortie de la tâche depuis des minutes |
| Que fait-il ? | Le dernier bloc `tool_use`, son `toolUseResult`, et la dernière liste `TodoWrite` |
| Quels sous-agents tournent encore ? | Les `subagents/*.meta.json` sans `"finished": true` |

## Ce que j’en ai fait

Tout ceci est ce que lit [Agent Standup](https://agent-standup.com). Il montre chaque session Claude Code, Codex et Mistral Vibe de votre ordinateur comme un appel vidéo en direct : chaque agent est un personnage à l’écran, celui qui travaille partage son écran (la vraie sortie de la commande, le diff ou la suite de tests), et celui qui a besoin de vous lève la main. Il ne fait que lire les fichiers ci-dessus : il ne coûte aucun token et marche avec les sessions lancées n’importe où. Il est gratuit et sous licence MIT : https://github.com/Atoll92/agent-standup

Essayez-le sans rien installer (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`
