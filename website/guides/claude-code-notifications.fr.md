# Notifications de Claude Code : quand il a fini ou qu’il vous attend
description: Recevez une notification de bureau ou un son quand Claude Code termine ou a besoin de votre autorisation : le réglage intégré, des hooks pour macOS, Linux et Windows, que faire quand rien ne s’affiche, et une vue de toutes les sessions.

Claude Code s’arrête pour demander une autorisation, ou termine une longue tâche, pendant que vous êtes dans une autre fenêtre. Si rien ne vous prévient, il reste là. Claude Code a deux façons de vous prévenir : un réglage intégré qui marche dans certains terminaux sans rien configurer, et des hooks qui marchent partout. Cette page montre les deux, ce qu’il faut vérifier quand les notifications n’apparaissent pas, et comment garder un œil sur plusieurs sessions à la fois.

## 1. Le réglage intégré

Claude Code peut envoyer lui-même une notification de bureau quand il a besoin de vous et que vous semblez loin du terminal. C’est l’entrée **Local notifications** de `/config`, ou la clé `preferredNotifChannel` dans un fichier de réglages comme `~/.claude/settings.json` (https://code.claude.com/docs/en/settings-reference) :

| Valeur | Ce qu’elle fait |
|---|---|
| `auto` (par défaut) | Une notification de bureau dans iTerm2, Ghostty et Kitty ; peu ou rien dans les autres terminaux |
| `terminal_bell` | Fait sonner la cloche du terminal, dans n’importe quel terminal |
| `iterm2` / `iterm2_with_bell` | Une notification iTerm2, avec ou sans la cloche |
| `kitty` / `ghostty` | Une notification Kitty ou Ghostty |
| `notifications_disabled` | Rien |

Par exemple :

```
{ "preferredNotifChannel": "terminal_bell" }
```

À savoir (https://code.claude.com/docs/en/terminal-config) :

- **iTerm2** ne les affiche qu’après avoir activé « Notification Center Alerts » et « Send escape sequence-generated alerts » dans ses réglages.
- **Le Terminal d’Apple, le terminal intégré de VS Code, Warp et la plupart des autres** ne reçoivent aucune notification de bureau avec ce réglage. Utilisez un hook (section suivante) ou `terminal_bell`.
- **En SSH**, indiquez le canal explicitement (`iterm2`, `kitty` ou `ghostty`) sur la machine qui fait tourner Claude Code.

## 2. Les hooks : une notification dans n’importe quel terminal, sur n’importe quel système

Les hooks lancent une commande à vous sur les événements de Claude Code (https://code.claude.com/docs/en/hooks). Deux nous intéressent ici :

- **`Notification`** se déclenche quand Claude Code veut votre attention. Son type `permission_prompt` se déclenche quand une autorisation attend depuis environ six secondes ; `idle_prompt` se déclenche quand Claude a fini il y a environ une minute et que vous n’avez rien tapé depuis.
- **`Stop`** se déclenche chaque fois que l’agent principal a fini de répondre (pas quand vous l’interrompez).

Sur macOS, dans `~/.claude/settings.json`, une notification quand il a besoin de vous et une autre quand il a fini :

```
{
  "hooks": {
    "Notification": [
      { "matcher": "", "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs you\" with title \"Claude Code\"'" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code is done\" with title \"Claude Code\"'" } ] }
    ]
  }
}
```

- **Linux :** utilisez `notify-send 'Claude Code' 'Claude Code needs you'` comme commande (il faut un démon de notifications ; sur Debian ou Ubuntu, installez `libnotify-bin`).
- **Un son à la place, sur macOS :** `afplay /System/Library/Sounds/Glass.aiff`.
- **Windows :** la documentation donne une commande PowerShell qui ouvre une boîte de message : https://code.claude.com/docs/en/hooks-guide
- **Trop de notifications « fini » ?** `Stop` se déclenche après chaque réponse, même quand vous regardez. Retirez-le et gardez `Notification` : son type `idle_prompt` vous prévient quand Claude a fini depuis une minute et que vous n’êtes pas revenu.
- **Seulement les autorisations :** mettez `"matcher": "permission_prompt"` au lieu de `""`.

## Les notifications ne marchent pas ?

- **macOS, avec `osascript` :** la notification vient de Script Editor. S’il n’en a pas l’autorisation, la commande échoue sans rien dire. Autorisez-le dans System Settings → Notifications → Script Editor (Réglages Système → Notifications → Éditeur de script).
- **Le réglage intégré n’affiche rien :** vérifiez que votre application de terminal elle-même a le droit d’envoyer des notifications dans les réglages du système.
- **Dans tmux :** par défaut, les notifications n’atteignent pas le terminal extérieur. Ajoutez `set -g allow-passthrough on` à `~/.tmux.conf`, lancez `tmux source-file ~/.tmux.conf`, et redémarrez Claude Code.
- **Linux en SSH, dans un conteneur ou sur un serveur :** `notify-send` n’a pas de bureau où s’afficher. Envoyez plutôt le message ailleurs depuis le hook (un webhook de messagerie, un service de notifications sur téléphone).
- **Dans l’extension VS Code :** un point bleu sur l’onglet d’une session signifie qu’une autorisation est en attente, un point orange que Claude a fini pendant que l’onglet était caché ; la liste des sessions peut filtrer sur Needs input (https://code.claude.com/docs/en/vs-code).

## 3. Plusieurs sessions : voir d’un coup d’œil laquelle a besoin de vous

Les hooks sont parfaits pour une session. Avec trois ou quatre sessions qui tournent dans des dossiers différents, une pile de notifications identiques ne dit pas quelle session demande quoi. Agent Standup montre chaque session Claude Code de votre ordinateur comme une réunion d’équipe en direct, avec celles qui ont besoin de vous en premier.

![Agent Standup : le chef attend un sous-agent, un autre travaille, deux ont fini](../media/hero.jpg)

- **« Besoin de vous », avec la question.** Une session qui attend une autorisation ou une réponse est signalée en rouge, avec ce qu’elle demande et depuis combien de temps, dans l’appel, sur le tableau de toutes les sessions, et dans la barre d’état de VS Code.
- **Dans VS Code**, une notification quand une session de votre espace de travail commence à vous attendre, avec **Aller à la session**, une fois par attente.
- **À l’oreille :** un double ding sec quand un agent vous demande quelque chose, un carillon doux quand l’équipe a fini.
- **Dans le terminal :** le plugin gratuit `agent-standup-band` ajoute au-dessus de votre invite Claude Code une ligne qui nomme l’autre session qui vous attend.
- **Ni hook, ni configuration, zéro token.** Il ne fait que lire les fichiers que Claude Code écrit déjà dans `~/.claude`, et rien ne quitte votre ordinateur. Il montre aussi les sessions Codex et Mistral Vibe.

## L’essayer

- **Dans VS Code ou Cursor :** cherchez « Agent Standup » dans la vue Extensions, puis ouvrez l’appel depuis la barre d’activité.
- **Dans un terminal, sans rien installer** (Node 18 ou plus récent) : `npx @double_geste/agent-standup@latest --open`.
- **Dans Claude Code :** `/plugin install agent-standup-band --marketplace Atoll92/agent-standup` pour la ligne au-dessus de l’invite.
- **En application de bureau** pour macOS, Windows et Linux, depuis https://agent-standup.com

## Questions

**Pourquoi la notification arrive-t-elle quelques secondes en retard ?** C’est voulu : Claude Code attend environ six secondes sur une autorisation, et environ une minute après avoir fini, pour ne pas vous prévenir de quelque chose que vous avez déjà sous les yeux.

**Puis-je la recevoir sur mon téléphone ?** Un hook peut envoyer le message partout où une commande le peut : un webhook de messagerie ou un service de notifications push. Le Remote Control de Claude Code a aussi des notifications push sur mobile : https://code.claude.com/docs/en/remote-control

**Agent Standup remplace-t-il les hooks ?** Non, ils vont ensemble. Les hooks vous préviennent d’un événement ; Agent Standup montre ce que font toutes vos sessions, et ce que chacune demande, au même endroit.
