# Notifications de Codex : savoir quand Codex a fini ou a besoin de vous
description: Soyez prévenu quand la CLI Codex termine un tour ou attend votre accord : tui.notifications, le programme notify (avec un script à copier), et une vue de toutes les sessions Codex.

Codex peut travailler plusieurs minutes sur une tâche. Vous passez à une autre fenêtre, et soit vous revenez vérifier trop souvent, soit vous revenez bien après qu’il s’est arrêté pour vous demander quelque chose. Codex a deux réglages pour ça, et ils couvrent des cas différents. Cette page montre les deux, avec un script à copier, et une façon de suivre toutes les sessions Codex à la fois sans rien configurer.

## 1. Les notifications intégrées au terminal

La CLI Codex peut vous prévenir elle-même, depuis le terminal où elle tourne. Dans `~/.codex/config.toml` :

```
[tui]
notifications = true
```

Trois clés les contrôlent, d’après la référence officielle de configuration (https://developers.openai.com/codex/config-reference) :

- **`tui.notifications`** : `true` pour les activer, ou une liste pour ne garder que certains événements, par exemple `["agent-turn-complete", "approval-requested"]` : la fin d’un tour, et une commande qui attend votre accord.
- **`tui.notification_method`** : `auto` (par défaut), `osc9` ou `bel`. En `auto`, Codex envoie une séquence OSC 9 quand votre terminal semble la prendre en charge, que certains terminaux affichent comme une notification de bureau, et sinon fait sonner la cloche du terminal.
- **`tui.notification_condition`** : `unfocused` (par défaut : seulement quand le terminal n’est pas au premier plan) ou `always`.

Si rien n’apparaît, votre terminal ignore probablement OSC 9, ou sa cloche est muette : essayez `notification_method = "bel"` et activez la cloche ou la « cloche visuelle » dans les réglages de votre terminal.

## 2. Votre propre programme, avec `notify`

Pour une vraie notification de bureau dans n’importe quel terminal, un son, ou un message sur votre téléphone ou dans une messagerie, Codex peut lancer un programme à vous. Dans le `~/.codex/config.toml` de l’utilisateur (Codex ignore `notify` dans le `.codex/config.toml` propre à un projet) :

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex le lance avec un argument : un objet JSON avec `type`, `thread-id`, `turn-id`, `cwd`, `input-messages` et `last-assistant-message` (https://developers.openai.com/codex/config-advanced). Aujourd’hui, `notify` ne se déclenche que sur `agent-turn-complete`, la fin d’un tour, pas quand une commande attend votre accord : utilisez `tui.notifications` ci-dessus pour ça.

Un petit script pour macOS et Linux, sans rien à installer sur un Mac (il utilise `osascript` ; sur Linux, `notify-send`) :

```
#!/usr/bin/env python3
import json, platform, subprocess, sys

event = json.loads(sys.argv[1])
if event.get("type") != "agent-turn-complete":
    sys.exit(0)
title = "Codex is done"
text = (event.get("last-assistant-message") or "Turn complete")[:180]

if platform.system() == "Darwin":
    subprocess.run(["osascript", "-e", "on run argv",
                    "-e", "display notification (item 1 of argv) with title (item 2 of argv)",
                    "-e", "end run", text, title])
else:
    subprocess.run(["notify-send", title, text])
```

Sur macOS, la notification vient de « Script Editor » la première fois : autorisez-la dans System Settings → Notifications (Réglages Système → Notifications) si elle n’apparaît pas. La page officielle propose la même idée avec `terminal-notifier`, en Python, TypeScript, Go et d’autres.

## 3. Toutes les sessions Codex à la fois, sans rien configurer

Les notifications vous parlent d’une session à la fois. Si vous faites tourner plusieurs sessions Codex, ou Codex à côté de Claude Code, Agent Standup les montre toutes ensemble comme une réunion d’équipe en direct : qui travaille (et sur quelle commande), qui a fini son tour, et la vraie sortie de ce que chaque agent a lancé.

![Agent Standup affichant une session Codex : l’agent partage son écran avec le test qui échoue et la correction](../media/codex-poster.jpg)

- **Rien à configurer.** Il lit les fichiers que Codex écrit déjà dans `~/.codex/sessions` (CLI et application de bureau, sessions compressées comprises) et n’y écrit jamais. Ni hook, ni modification de `config.toml`, zéro token.
- **Un tableau de toutes les sessions**, triées selon ce qui vous attend en premier, Codex, Claude Code et Mistral Vibe confondus.
- **Dans VS Code**, des compteurs en direct dans la barre d’état pour le dossier ouvert, et un carillon doux quand l’équipe a travaillé un moment puis s’est tue.
- **Limite, en toute franchise :** une commande Codex qui attend votre accord ne s’affiche pas encore « besoin de vous » (c’est le cas pour les sessions Claude Code et Mistral Vibe). Gardez `tui.notifications` activé pour les accords.

## L’essayer

- **Dans VS Code ou Cursor :** cherchez « Agent Standup » dans la vue Extensions, puis ouvrez l’appel depuis la barre d’activité.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent ; Node 22.15+ pour lire les sessions compressées de Codex) : `npx @double_geste/agent-standup@latest --open`.
- **En application de bureau** pour macOS, Windows et Linux, depuis https://agent-standup.com

## Questions

**Ai-je besoin des deux réglages ?** `tui.notifications` suffit si vous travaillez dans un terminal qui affiche les notifications OSC 9. Ajoutez `notify` pour tout le reste : un son, votre téléphone, un canal de messagerie, ou une notification qui ne dépend pas du terminal.

**Pourquoi rien ne se passe quand le terminal est au premier plan ?** `tui.notification_condition` vaut `unfocused` par défaut. Mettez-le à `"always"` pour être prévenu même dans ce cas.

**Agent Standup envoie-t-il mes sessions quelque part ?** Non. Il les lit sur votre ordinateur et les y affiche. Voir la page de confidentialité : https://agent-standup.com/privacy/
