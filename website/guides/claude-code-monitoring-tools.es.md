# Herramientas para supervisar agentes de Claude Code, comparadas
description: agent view de Claude Code, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage…: cuáles observan, cuáles ejecutan, cuáles miden el coste.

En cuanto tienes más de una sesión de Claude Code, lo difícil es saber cuál está trabajando, cuál está atascada y cuál lleva veinte minutos esperando tu respuesta. Hoy hay muchas herramientas que ayudan, pero hacen cosas muy distintas. La mayoría **inician y controlan** tus agentes (en tmux, worktrees de git o contenedores). Unas pocas solo **observan** las sesiones que iniciaste tú. Otras miden el **uso y el coste**, no el estado. Esta página las ordena según lo que hacen de verdad, a diciembre de 2026, a partir de la documentación de cada proyecto.

Aviso: esta página la escriben los creadores de Agent Standup, que es una de las herramientas de abajo. Hemos intentado describir cada herramienta, incluida la nuestra, tal como lo hace su propia documentación.

## De un vistazo

| Herramienta | Qué hace | ¿Inicia agentes? | Agentes | Formato | Precio |
|---|---|---|---|---|---|
| agent view de Claude Code | Lista integrada de sesiones en segundo plano: necesita respuesta, trabajando, completada, fallida | Sí | Claude Code | Terminal | Incluido |
| Agent Standup | Cada sesión como una videollamada en directo: quién trabaja, quién espera a quién, quién te necesita | No, solo observa | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, terminal, app de escritorio | Gratis, MIT |
| Claude Squad | Ejecuta varios agentes, cada uno en tmux y en su propio worktree | Sí | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | Terminal (tmux) | Gratis, AGPL-3.0 |
| CCManager | Gestor de sesiones entre worktrees, con estados ocupado / esperando / inactivo | Sí | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor y más | Terminal | Gratis, MIT |
| Agent Deck | Sesiones sobre tmux con estados trabajando / esperando / terminado y una vista de costes | Sí | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | Terminal y web | Gratis, MIT |
| Conductor | App para Mac de agentes en paralelo en espacios aislados, con revisión de diffs | Sí | Claude Code, Codex, Cursor, OpenCode y más | App de macOS | Plan gratuito y planes de pago |
| Nimbalyst (antes Crystal) | Espacio de trabajo con un kanban de sesiones: activas, esperando, completadas | Sí | Claude Code, Codex | Escritorio e iOS | Gratis para particulares |
| Vibe Kanban | Kanban de tareas que ejecutan los agentes, con diffs y vistas previas | Sí | Claude Code, Codex, Gemini, Copilot, Amp y más | App web local | Gratis, Apache-2.0 |
| opcode (antes Claudia) | Interfaz de escritorio para Claude Code: proyectos, sesiones, uso | Sí | Claude Code | App de escritorio | Gratis, AGPL-3.0 |
| CloudCLI (Claude Code UI) | Interfaz web que encuentra tus sesiones y te deja chatear con ellas | Sí | Claude Code, Codex, Cursor CLI, OpenCode | Web, apta para móvil | Gratis autoalojado, nube de pago |
| Happy | Cliente móvil que envuelve las CLI, con notificaciones push | Sí | Claude Code, Codex y más | iOS, Android, web | Gratis, MIT |
| ccusage | Informes de uso y coste a partir de archivos locales, bloques de 5 horas en directo | No, solo observa | Claude Code, Codex y muchos más | Terminal | Gratis, MIT |
| Claude Code Usage Monitor | Tokens, coste y ritmo de consumo en directo frente al límite de tu plan | No, solo observa | Claude Code | Terminal | Gratis, MIT |

## Integrado en Claude Code

**Agent view** (la vista de agentes, `claude agents`, en research preview: https://code.claude.com/docs/en/agent-view) lista las sesiones en segundo plano que lanzas con `claude --bg` o `/bg`, agrupadas en necesita respuesta, trabajando, completada y fallida. Puedes echar un vistazo a la salida de una sesión, muestra en la pestaña del terminal cuántas sesiones esperan respuesta y tiene `--json` para barras de estado. Cubre las sesiones de Claude Code iniciadas desde ella.

**Remote Control** (https://code.claude.com/docs/en/remote-control) te permite continuar una sesión local desde claude.ai o la app móvil de Claude, en los planes de pago.

**Los hooks** pueden enviarte una notificación de escritorio o un sonido cuando una sesión termina o pide un permiso: consulta nuestra guía de [notificaciones de Claude Code](https://agent-standup.com/claude-code-notifications/).

## Herramientas que solo observan

Leen los archivos que tus agentes ya escriben y nunca inician, detienen ni dan instrucciones a un agente. Funcionan con sesiones iniciadas en cualquier sitio: un terminal, VS Code, la app de escritorio.

- **Agent Standup** (https://agent-standup.com) muestra cada sesión del equipo como una llamada de equipo en directo con personajes dibujados: el agente principal y cada subagente, quién trabaja, quién espera a otro agente y quién te necesita. Una pantalla compartida muestra los comandos reales, su salida y los cambios en archivos; en VS Code, los contadores de la barra de estado se ponen en rojo cuando una sesión espera tu respuesta. Cubre Claude Code, Codex, Mistral Vibe, la Antigravity CLI y Cowork a la vez, no envía nada por defecto y no gasta tokens. No ejecuta ni dirige agentes, y no es una herramienta de seguimiento de costes.
- **ccusage** (https://github.com/ccusage/ccusage) informa del uso de tokens y del coste por día, semana, mes y sesión a partir de archivos locales, con una vista en directo del bloque de 5 horas actual y una línea de estado. Envía un ping anónimo al día, que puedes desactivar.
- **Claude Code Usage Monitor** (https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) muestra en directo en el terminal los tokens, el coste y el ritmo de consumo, y predice cuándo llegarás al límite de 5 horas.
- **CCSeva** (https://github.com/Iamshankhadeep/ccseva) pone el uso de tokens de Claude Code en la barra de menús de macOS.

## Herramientas que ejecutan tus agentes por ti

Inician cada agente ellas mismas, normalmente en su propio worktree de git para que las sesiones en paralelo no editen los mismos archivos, y muestran su estado porque son suyas. Una sesión que inicies fuera de ellas no aparece, o aparece solo en parte.

- **Claude Squad** (https://github.com/smtg-ai/claude-squad): una interfaz de terminal sobre tmux, un worktree por agente, con vista previa y diff de cada uno.
- **CCManager** (https://github.com/kbwo/ccmanager): un gestor de sesiones de terminal que marca cada sesión como ocupada, esperando o inactiva, y puede ejecutar un comando (una alerta de escritorio, por ejemplo) cuando cambia un estado.
- **Agent Deck** (https://github.com/asheshgoplani/agent-deck): basado en tmux, con estados trabajando, esperando y terminado, un panel de costes y una vista web.
- **Conductor** (https://conductor.build): una app para Mac de código cerrado que ejecuta agentes en espacios aislados y te deja revisar y fusionar sus diffs.
- **Nimbalyst** (https://nimbalyst.com), el sucesor de Crystal: un espacio de trabajo de escritorio con un kanban de sesiones y una app para iOS.
- **Vibe Kanban** (https://github.com/BloopAI/vibe-kanban): tareas en un tablero, cada una ejecutada por un agente en su propio espacio. La empresa que lo creó cerró en abril de 2026; el proyecto sigue como código abierto mantenido por la comunidad.
- **opcode** (https://github.com/winfunc/opcode), antes Claudia: una app de escritorio para explorar proyectos y sesiones de Claude Code, ejecutar agentes personalizados y ver el uso.
- **CloudCLI** (https://github.com/siteboon/claudecodeui): una interfaz web, usable desde el móvil, que descubre tus sesiones y te deja chatear con ellas, explorar archivos y abrir una shell.
- **Happy** (https://github.com/slopus/happy): inicia sesiones con `happy claude` y síguelas desde el móvil, con cifrado de extremo a extremo y notificaciones push.

## Cuál te conviene

- **Quieres que Claude Code gestione el trabajo en segundo plano por ti:** empieza por la agent view integrada.
- **Quieres agentes en paralelo en worktrees separados, ya configurados:** Claude Squad o CCManager en el terminal, Conductor o Nimbalyst como app.
- **Ya ejecutas tus sesiones a tu manera y quieres verlas todas, en directo, con cualquier herramienta:** Agent Standup.
- **Quieres saber cuánto cuesta y cuándo llegarás a tu límite:** ccusage o Claude Code Usage Monitor.
- **No estás en tu mesa:** Remote Control o Happy.

Observadores y gestores combinan bien: Agent Standup lee las sesiones que inicia un gestor como cualquier otra, ya que son sesiones normales de Claude Code o Codex en el mismo equipo.

## Prueba Agent Standup

- **En VS Code o Cursor:** busca "Agent Standup" en la vista de Extensiones y abre la llamada desde la Barra de actividad.
- **En un terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`. Se abre en tu navegador, con una demo si aún no tienes ninguna sesión.
- **Como app de escritorio** para macOS, Windows y Linux, desde https://github.com/Atoll92/agent-standup/releases/latest

## Preguntas

**¿Hay un panel para todas mis sesiones de Claude Code?** La agent view de Claude Code lista las sesiones en segundo plano que inició. Para ver cada sesión del equipo, incluidas las iniciadas en un terminal o en VS Code, y las sesiones de Codex o Mistral Vibe al lado, usa un observador como Agent Standup.

**¿Cómo sé cuándo una sesión de Claude Code me está esperando?** Un hook Notification te da una alerta de escritorio, la agent view agrupa las sesiones que necesitan respuesta y Agent Standup te llama, con un contador en la barra de estado de VS Code que se pone en rojo. Nuestra [guía de notificaciones](https://agent-standup.com/claude-code-notifications/) tiene el hook para copiar.

**¿Estas herramientas gastan tokens?** Los observadores de arriba leen archivos locales y no gastan ninguno. Los gestores ejecutan los agentes ellos mismos, así que el uso propio de los agentes cuenta como siempre.
