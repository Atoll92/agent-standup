# Ejecuta varias sesiones de Claude Code en paralelo
description: Cómo ejecutar varias sesiones de Claude Code a la vez sin que se pisen entre ellas (worktrees, sesiones en segundo plano, equipos de agentes) y cómo ver cuál te necesita.

Una sesión de Claude Code es rápida. Tres o cuatro a la vez es más rápido, hasta que dos de ellas editan el mismo archivo, una lleva veinte minutos esperando un permiso sin que te des cuenta y tu límite de uso se agota antes de comer. Esta página reúne lo que ofrece Claude Code para ejecutar sesiones lado a lado, según su documentación oficial, y cómo seguirles la pista a todas.

## 1. Dale a cada sesión su propia copia del código: worktrees

Dos sesiones en la misma carpeta editan los mismos archivos, y Claude Code no tiene ningún bloqueo que lo impida. La respuesta documentada es un worktree de git por sesión: una copia de trabajo aparte del mismo repositorio, en su propia rama (https://code.claude.com/docs/en/worktrees).

```
claude --worktree feature-auth
```

- **`--worktree <name>`** (o `-w`) crea `.claude/worktrees/<name>/` en la raíz del repositorio, en una rama nueva `worktree-<name>`, e inicia la sesión ahí. Sin nombre, Claude Code se inventa uno. El repositorio necesita al menos un commit.
- **Una pull request para revisar:** `claude --worktree "#1234"` (mantén las comillas).
- **Tu `.env` y otros archivos sin seguimiento** no están en un worktree nuevo. Enuméralos en un archivo `.worktreeinclude` en la raíz (misma sintaxis que `.gitignore`) y se copian.
- **Limpieza:** cuando sales de una sesión cuyo worktree no tiene cambios, se elimina junto con su rama; si hay cambios, Claude Code pregunta si quieres conservarlos.
- **A mano**, la forma clásica también funciona: `git worktree add ../project-feature-a -b feature-a` y luego `cd ../project-feature-a && claude`.

## 2. Inicia sesiones y cambia entre ellas

- **Agent view** (`claude agents`, una vista previa de investigación desde Claude Code 2.1.139) lista tus sesiones agrupadas en Needs input, Working y Completed. `claude --bg "your prompt"` inicia una sesión en segundo plano; `/bg` dentro de una sesión la manda ahí; Enter sobre una fila vuelve a conectarte a ella (https://code.claude.com/docs/en/agent-view).
- **La app de escritorio:** **+ New** en la barra lateral (Cmd+N o Ctrl+N), Ctrl+Tab para cambiar y una vista dividida para ver dos lado a lado (https://code.claude.com/docs/en/desktop).
- **VS Code:** "Open in New Tab" desde la paleta de comandos, una pestaña por sesión. Un punto azul en una pestaña indica que hay un permiso esperando, y uno naranja que Claude terminó mientras la pestaña estaba oculta (https://code.claude.com/docs/en/vs-code).
- **En terminales:** una pestaña de terminal o un panel de tmux por sesión, cada uno en su propio worktree.

## 3. Paralelismo dentro de una sesión: subagentes y equipos de agentes

No siempre necesitas sesiones separadas. Una sesión puede repartir trabajo entre **subagentes**, que se ejecutan en paralelo y le informan. Los **equipos de agentes** (agent teams) van más allá: compañeros con su propio contexto que se envían mensajes, coordinados por una sesión líder. Son experimentales y están desactivados por defecto (define `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`); los compañeros aparecen en la misma terminal, o en paneles divididos dentro de tmux o iTerm2 (https://code.claude.com/docs/en/agent-teams). Los compañeros no se colocan en worktrees separados: la documentación aconseja asignar a cada uno archivos distintos.

## 4. Vigila tu uso

Cada sesión cuenta contra el mismo plan. La página de agent view lo dice claramente: ejecutar diez agentes en paralelo gasta tu cuota unas diez veces más rápido que ejecutar uno (https://code.claude.com/docs/en/agent-view). Empieza con dos o tres sesiones, vigila tus límites de 5 horas y semanal, y usa un modelo más pequeño para el trabajo rutinario.

## 5. Vuelve a encontrar una sesión

- `claude --continue` vuelve a abrir la última sesión de la carpeta actual; `claude --resume` abre un selector, donde **Ctrl+A** muestra todos los proyectos y **Ctrl+W** todos los worktrees del repositorio (https://code.claude.com/docs/en/sessions).
- Ponles nombre a las sesiones al iniciarlas, `claude -n auth-refactor`, o más tarde con `/rename`: el selector se lee mucho mejor.
- No retomes la misma sesión en dos terminales a la vez: ambas escriben en una sola transcripción. Usa `--fork-session` para hacer una copia.

## 6. Ve todas las sesiones a la vez, y cuál te necesita

Esta es la parte que Claude Code te deja a ti: saber, en cada momento, qué hace cada sesión y cuál está esperando. Agent Standup muestra cada sesión de Claude Code de tu ordenador, dondequiera que se haya iniciado (terminales, worktrees, VS Code, la app de escritorio), como una llamada de equipo en directo.

![Agent Standup: los agentes de una sesión trabajando, esperándose unos a otros, terminados](../media/hero.jpg)

- **Un tablero con todas las sesiones,** ordenadas según lo que te necesita primero: te necesita, tu turno, trabajando, esperando a subagentes, inactiva.
- **"Te necesita", con la pregunta.** Una sesión que espera un permiso o una respuesta se marca, con lo que pide y desde cuándo; en la llamada, una línea roja nombra otra sesión que te espera.
- **Los límites de tu plan arriba:** cuánto has usado de tus ventanas de 5 horas y semanal, leído de archivos que ya están en tu ordenador.
- **En VS Code,** contadores en directo en la barra de estado y una notificación cuando una sesión empieza a esperarte. **En la terminal,** el plugin `agent-standup-band` muestra encima de tu prompt una línea que nombra la sesión que espera.
- **También las sesiones de Codex y Mistral Vibe,** en el mismo tablero.
- **Sin configuración, cero tokens.** Solo lee los archivos de sesión que Claude Code ya escribe en `~/.claude/projects`; nada sale de tu ordenador.

## Pruébalo

- **En VS Code o Cursor:** busca "Agent Standup" en la vista de Extensiones y abre la llamada desde la Barra de actividad.
- **En una terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`.
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

## Preguntas

**¿Cuántas sesiones debería ejecutar a la vez?** La documentación no da ninguna cifra. Los límites de tu plan y tu propia atención son el tope real: cada sesión que se detiene a preguntarte algo espera hasta que la mires.

**¿Los worktrees lo aíslan todo?** No. Comparten la carpeta `.git` del repositorio, así que las ramas y los commits son compartidos, y todo lo que queda fuera del repositorio (una base de datos, un puerto, un servidor de desarrollo en marcha) sigue siendo uno solo para todas las sesiones.

**¿Es distinto con agent view?** Agent view inicia y lista sesiones; Agent Standup muestra lo que hacen por dentro: quién trabaja en qué comando, quién espera a quién y la salida real en una pantalla compartida. Funcionan bien juntos.
