# Notificaciones de Codex: sabe cuándo Codex termina o te necesita
description: Recibe un aviso cuando la CLI de Codex termina un turno o espera tu aprobación: tui.notifications, el programa notify (con un script para copiar) y una vista de todas las sesiones de Codex.

Codex puede pasarse minutos trabajando en una tarea. Te vas a otra ventana y, o vuelves a mirar demasiado a menudo, o vuelves mucho después de que se detuviera a preguntarte algo. Codex tiene dos ajustes para esto, y cubren casos distintos. Esta página muestra los dos, con un script que puedes copiar, y una forma de ver todas las sesiones de Codex a la vez sin configurar nada.

## 1. Las notificaciones integradas de la terminal

La CLI de Codex puede avisarte ella misma, desde la terminal en la que se ejecuta. En `~/.codex/config.toml`:

```
[tui]
notifications = true
```

Tres claves las controlan, según la referencia oficial de configuración (https://developers.openai.com/codex/config-reference):

- **`tui.notifications`**: `true` para activarlas, o una lista para quedarte solo con algunos eventos, por ejemplo `["agent-turn-complete", "approval-requested"]`: el final de un turno y un comando que espera tu aprobación.
- **`tui.notification_method`**: `auto` (el predeterminado), `osc9` o `bel`. En `auto`, Codex envía una secuencia OSC 9 cuando parece que tu terminal la admite, que algunas terminales muestran como notificación de escritorio, y si no, hace sonar la campana de la terminal.
- **`tui.notification_condition`**: `unfocused` (el predeterminado: solo cuando la terminal no está en primer plano) o `always`.

Si no aparece nada, probablemente tu terminal ignora OSC 9 o tiene la campana silenciada: prueba `notification_method = "bel"` y activa la campana o la "campana visual" en los ajustes de tu terminal.

## 2. Tu propio programa, con `notify`

Para una notificación de escritorio de verdad en cualquier terminal, un sonido o un mensaje a tu móvil o a un chat, Codex puede ejecutar un programa tuyo. En el `~/.codex/config.toml` del usuario (Codex ignora `notify` en el `.codex/config.toml` propio de un proyecto):

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex lo ejecuta con un argumento: un objeto JSON con `type`, `thread-id`, `turn-id`, `cwd`, `input-messages` y `last-assistant-message` (https://developers.openai.com/codex/config-advanced). Hoy `notify` solo se dispara con `agent-turn-complete`, el final de un turno, no cuando un comando espera tu aprobación: para eso usa `tui.notifications`, más arriba.

Un pequeño script para macOS y Linux, sin nada que instalar en un Mac (usa `osascript`; en Linux, `notify-send`):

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

En macOS, la primera vez la notificación viene de "Script Editor": permítela en System Settings → Notifications (Ajustes del Sistema → Notificaciones) si no aparece. La página oficial tiene la misma idea con `terminal-notifier`, en Python, TypeScript, Go y más.

## 3. Todas las sesiones de Codex a la vez, sin configurar nada

Las notificaciones te hablan de una sesión cada vez. Si tienes varias sesiones de Codex, o Codex junto a Claude Code, Agent Standup las muestra todas juntas como una llamada de equipo en directo: quién trabaja (y en qué comando), quién ha terminado su turno y la salida real de lo que ejecutó cada agente.

![Agent Standup mostrando una sesión de Codex: el agente comparte su pantalla con el test que falla y la corrección](../media/codex-poster.jpg)

- **Nada que configurar.** Lee los archivos que Codex ya escribe en `~/.codex/sessions` (CLI y app de escritorio, sesiones comprimidas incluidas) y nunca escribe ahí. Sin hooks, sin cambios en `config.toml`, cero tokens.
- **Un tablero con todas las sesiones**, ordenadas según lo que te espera primero, entre Codex, Claude Code y Mistral Vibe.
- **En VS Code**, contadores en directo en la barra de estado para la carpeta que tienes abierta, y un carillón suave cuando el equipo ha trabajado un rato y se ha quedado en silencio.
- **Un límite, con franqueza:** un comando de Codex que espera tu aprobación todavía no aparece como "te necesita" (sí lo hace en las sesiones de Claude Code y Mistral Vibe). Deja `tui.notifications` activado para las aprobaciones.

## Pruébalo

- **En VS Code o Cursor:** busca "Agent Standup" en la vista de Extensiones y abre la llamada desde la Barra de actividad.
- **En una terminal, sin instalar nada** (Node 18 o posterior; Node 22.15+ para leer las sesiones comprimidas de Codex): `npx @double_geste/agent-standup@latest --open`.
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

## Preguntas

**¿Necesito los dos ajustes?** `tui.notifications` basta si trabajas en una terminal que muestra notificaciones OSC 9. Añade `notify` para todo lo demás: un sonido, tu móvil, un canal de chat o una notificación que no dependa de la terminal.

**¿Por qué no pasa nada cuando la terminal está en primer plano?** `tui.notification_condition` es `unfocused` por defecto. Ponlo en `"always"` para recibir el aviso incluso entonces.

**¿Agent Standup envía mis sesiones a algún sitio?** No. Las lee en tu ordenador y las muestra ahí. Consulta la página de privacidad: https://agent-standup.com/privacy/
