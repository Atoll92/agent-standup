# Notificaciones de Claude Code: cuando termina o te está esperando
description: Recibe una notificación de escritorio o un sonido cuando Claude Code termina o necesita tu permiso: el ajuste integrado, hooks para macOS, Linux y Windows, soluciones cuando no aparece nada y una vista de todas las sesiones.

Claude Code se detiene para pedir un permiso, o termina una tarea larga, mientras tú estás en otra ventana. Si nada te avisa, se queda ahí parado. Claude Code tiene dos formas de avisarte: un ajuste integrado que funciona en algunas terminales sin configurar nada, y hooks que funcionan en todas partes. Esta página muestra las dos, qué revisar cuando las notificaciones no aparecen y cómo vigilar varias sesiones a la vez.

## 1. El ajuste integrado

Claude Code puede enviar él mismo una notificación de escritorio cuando te necesita y parece que no estás en la terminal. Es la opción **Local notifications** de `/config`, o la clave `preferredNotifChannel` en un archivo de ajustes como `~/.claude/settings.json` (https://code.claude.com/docs/en/settings-reference):

| Valor | Qué hace |
|---|---|
| `auto` (predeterminado) | Una notificación de escritorio en iTerm2, Ghostty y Kitty; poco o nada en otras terminales |
| `terminal_bell` | Hace sonar la campana de la terminal, en cualquier terminal |
| `iterm2` / `iterm2_with_bell` | Una notificación de iTerm2, con o sin la campana |
| `kitty` / `ghostty` | Una notificación de Kitty o Ghostty |
| `notifications_disabled` | Nada |

Por ejemplo:

```
{ "preferredNotifChannel": "terminal_bell" }
```

Lo que conviene saber (https://code.claude.com/docs/en/terminal-config):

- **iTerm2** solo las muestra después de activar "Notification Center Alerts" y "Send escape sequence-generated alerts" en sus ajustes.
- **La Terminal de Apple, la terminal integrada de VS Code, Warp y la mayoría de las demás** no reciben ninguna notificación de escritorio con este ajuste. Usa un hook (siguiente sección) o `terminal_bell`.
- **Por SSH**, indica el canal explícitamente (`iterm2`, `kitty` o `ghostty`) en la máquina que ejecuta Claude Code.

## 2. Hooks: una notificación en cualquier terminal y cualquier sistema

Los hooks ejecutan un comando tuyo en los eventos de Claude Code (https://code.claude.com/docs/en/hooks). Aquí importan dos:

- **`Notification`** se dispara cuando Claude Code quiere tu atención. Su tipo `permission_prompt` se dispara cuando un permiso lleva unos seis segundos esperando; `idle_prompt` se dispara cuando Claude terminó hace un minuto más o menos y no has escrito nada desde entonces.
- **`Stop`** se dispara cada vez que el agente principal termina de responder (no cuando lo interrumpes).

En macOS, en `~/.claude/settings.json`, una notificación cuando te necesita y otra cuando termina:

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

- **Linux:** usa `notify-send 'Claude Code' 'Claude Code needs you'` como comando (necesita un demonio de notificaciones; en Debian o Ubuntu, instala `libnotify-bin`).
- **Un sonido en su lugar, en macOS:** `afplay /System/Library/Sounds/Glass.aiff`.
- **Windows:** la documentación da un comando de PowerShell que abre un cuadro de mensaje: https://code.claude.com/docs/en/hooks-guide
- **¿Demasiadas notificaciones de "terminado"?** `Stop` se dispara después de cada respuesta, incluso cuando estás mirando. Quítalo y quédate con `Notification`: su tipo `idle_prompt` te avisa cuando Claude lleva un minuto terminado y no has vuelto.
- **Solo permisos:** pon `"matcher": "permission_prompt"` en lugar de `""`.

## ¿No funcionan las notificaciones?

- **macOS, con `osascript`:** la notificación viene de Script Editor. Si no tiene permiso, el comando falla sin decir nada. Permítelo en System Settings → Notifications → Script Editor (Ajustes del Sistema → Notificaciones → Editor de Scripts).
- **El ajuste integrado no muestra nada:** comprueba que tu app de terminal tiene permiso para enviar notificaciones en los ajustes del sistema.
- **Dentro de tmux:** por defecto, las notificaciones no llegan a la terminal exterior. Añade `set -g allow-passthrough on` a `~/.tmux.conf`, ejecuta `tmux source-file ~/.tmux.conf` y reinicia Claude Code.
- **Linux por SSH, en un contenedor o en un servidor:** `notify-send` no tiene escritorio donde mostrarse. Envía el mensaje a otro sitio desde el hook (un webhook de chat, un servicio de notificaciones al móvil).
- **En la extensión de VS Code:** un punto azul en la pestaña de una sesión indica que hay un permiso pendiente, y un punto naranja que Claude terminó mientras la pestaña estaba oculta; la lista de sesiones puede filtrar por Needs input (https://code.claude.com/docs/en/vs-code).

## 3. Varias sesiones: ver de un vistazo cuál te necesita

Los hooks son perfectos para una sesión. Con tres o cuatro en marcha en carpetas distintas, un montón de notificaciones idénticas no dice qué sesión pide qué. Agent Standup muestra cada sesión de Claude Code de tu ordenador como una llamada de equipo en directo, con las que te necesitan primero.

![Agent Standup: el líder espera a un subagente, otro trabaja, dos han terminado](../media/hero.jpg)

- **"Te necesita", con la pregunta.** Una sesión que espera un permiso o una respuesta se marca en rojo, con lo que pide y desde cuándo, en la llamada, en el tablero de todas las sesiones y en la barra de estado de VS Code.
- **En VS Code**, una notificación cuando una sesión de tu espacio de trabajo empieza a esperarte, con **Ir a la sesión**, una vez por espera.
- **De oído:** un doble ding agudo cuando un agente te pregunta algo, y un carillón suave cuando el equipo termina.
- **En la terminal:** el plugin gratuito `agent-standup-band` añade encima de tu prompt de Claude Code una línea que nombra la otra sesión que te espera.
- **Sin hooks, sin configuración, cero tokens.** Solo lee los archivos que Claude Code ya escribe en `~/.claude`, y nada sale de tu ordenador. También muestra las sesiones de Codex y Mistral Vibe.

## Pruébalo

- **En VS Code o Cursor:** busca "Agent Standup" en la vista de Extensiones y abre la llamada desde la Barra de actividad.
- **En una terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`.
- **Dentro de Claude Code:** `/plugin install agent-standup-band --marketplace Atoll92/agent-standup` para la línea encima del prompt.
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

## Preguntas

**¿Por qué la notificación llega unos segundos tarde?** Es a propósito: Claude Code espera unos seis segundos ante un permiso, y alrededor de un minuto después de terminar, para no avisarte de algo que ya estás mirando.

**¿Puedo recibirla en el móvil?** Un hook puede enviar el mensaje a cualquier sitio al que llegue un comando: un webhook de chat o un servicio de notificaciones push. Remote Control de Claude Code también tiene notificaciones push en el móvil: https://code.claude.com/docs/en/remote-control

**¿Agent Standup sustituye a los hooks?** No, funcionan juntos. Los hooks te avisan de un evento; Agent Standup muestra lo que hacen todas tus sesiones, y lo que pide cada una, en un solo lugar.
