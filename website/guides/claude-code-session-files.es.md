# Lo que Claude Code escribe en disco mientras trabaja
description: Dónde guarda Claude Code sus transcripciones, sus subagentes, su estado en directo y la salida de sus comandos en segundo plano, y cómo saber por ellos si un agente ha terminado, está atascado o te está esperando.

Quería tres respuestas sobre mis agentes de programación sin cambiar de pestaña todo el día: ¿ha terminado?, ¿está atascado?, ¿me está esperando? Claude Code no ofrece una API para eso, pero no la necesita: ya escribe en disco todo lo que hace, sobre la marcha. Estas son mis notas tras leer esos archivos durante unos meses, para quien quiera construir sobre ellos. Todo lo que sigue se comprobó en sesiones reales, de Claude Code 2.1.59 a 2.1.310. Nada de esto es una interfaz documentada, así que cuenta con que cambie.

## La transcripción: una línea JSON por evento

Cada sesión es un archivo:

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` es el directorio donde se inició la sesión, con cada carácter que no sea una letra o un dígito convertido en `-`. Así, `/Users/you/my.app` se convierte en `-Users-you-my-app`. Si defines `CLAUDE_CONFIG_DIR`, todo el árbol se muda ahí.

El archivo solo crece: un objeto JSON por línea, escrito mientras la sesión se ejecuta. La mayoría de las líneas son registros `user` o `assistant` con un `timestamp`, el `cwd` y un `message` cuyo `content` es una lista de bloques: `text`, `tool_use` (el modelo llama a una herramienta) y `tool_result` (la respuesta, que va en un registro `user`). Cada registro también dice qué inició la sesión en `entrypoint`: `cli` para una terminal, `claude-vscode` para el panel de VS Code, `claude-desktop` para la app de escritorio, `sdk-cli` para `claude -p` y los programas construidos sobre el Agent SDK.

Hay tres cosas ahí que conviene conocer.

- **Cómo termina un turno.** Las versiones recientes ponen un `stop_reason` en cada mensaje del asistente: `tool_use` cuando el modelo está a punto de llamar a una herramienta, `end_turn` cuando te devuelve la conversación. Ese único campo es la señal más limpia que hay de "¿ha terminado?". Las versiones más antiguas (2.1.59 todavía lo hace) escriben la frase previa a una llamada a herramienta sin ningún `stop_reason`, así que el código que lee transcripciones tiene que tolerar que falte.
- **Lo que Claude Code anotó sobre una llamada.** El registro `user` que lleva un `tool_result` suele tener al lado un campo `toolUseResult`: la nota estructurada del propio Claude Code sobre la llamada. Para un `Edit` o un `Write` contiene `structuredPatch`, los fragmentos del cambio. Es más rico que el texto que ve el modelo, y es como puedes mostrar el diff real que aplicó un agente.
- **La lista de tareas.** La lista de pendientes del modelo es la entrada de sus llamadas a `TodoWrite`: un array de elementos con su contenido y su estado (pendiente, en curso, completado). Lee la más reciente y tendrás el plan y cuánto lleva hecho.

Cuando la conversación se compacta, un registro `system` con `subtype: "compact_boundary"` marca el punto, y el resumen que sigue llega como un registro `user` marcado con `isCompactSummary: true`. Parece un mensaje tuyo, pero no lo es. Los registros marcados con `isMeta` tampoco son tuyos.

## Los subagentes tienen sus propios archivos

La transcripción de un subagente no está en el archivo principal. Está en una carpeta con el nombre de la sesión, a su lado:

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

En las versiones recientes, el `.meta.json` dice `"finished": true` cuando el subagente ha terminado. Los subagentes lanzados por un workflow van un nivel más abajo, en `subagents/workflows/<run>/agent-*.jsonl`, y cada ejecución guarda además un `journal.jsonl` que no es un agente. Los registros marcados con `isSidechain: true` pertenecen a un subagente, no al líder: sáltalos cuando cuentes los turnos del líder.

Para saber quién lanzó a quién, empareja las llamadas `tool_use` del líder (la orden que dio) con el `tool_result` que recibió de vuelta (el informe del subagente).

## El estado en directo: ~/.claude/sessions

La transcripción te dice lo que pasó. Para lo que está pasando ahora mismo, Claude Code guarda un pequeño archivo por cada proceso en marcha:

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

`status` es `busy` mientras el agente trabaja, `idle` en el prompt y `waiting` mientras hay un menú abierto. Esa es tu respuesta a "¿me está esperando?". La terminal escribe este archivo desde la 2.1.221, y el panel de VS Code, la app de escritorio y el Agent SDK desde la 2.1.269. Tres trampas:

- **`waiting` no siempre es una pregunta.** `waitingFor` dice por qué: `permission prompt` e `input needed` son peticiones reales, pero `dialog open` significa que la persona abrió un diálogo ella misma (`/model`, `/config`, `/resume`…). Trátalo como inactivo, o cada `/model` parecerá un agente pidiendo ayuda.
- **El archivo sobrevive a su proceso.** Un proceso al que se mató no limpia lo que deja. Comprueba que el `pid` sigue vivo antes de fiarte del archivo.
- **La llamada pendiente a menudo falta en la transcripción.** Mientras hay un menú abierto, puede que la llamada a herramienta que hay detrás aún no esté escrita. Una aprobación de plan (`ExitPlanMode`) solo se escribe cuando se responde, y la primera pregunta de una sesión puede tardar en aparecer. El plan en sí ya está en disco, en `~/.claude/plans/<name>.md`.

## Los comandos en segundo plano escriben en una carpeta temporal

Un comando iniciado en segundo plano escribe su salida en directo en un archivo dentro de la carpeta temporal del sistema, mientras se ejecuta:

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

En macOS es `/tmp/claude-501/…`. Síguelo con tail y podrás ver una ejecución de tests o una compilación que la transcripción solo resumirá más tarde.

## Cuando no hay transcripción

Con `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1`, la sesión escribe su archivo de estado pero no la transcripción, y dice "Transcript saving is off". Una sesión iniciada con un marcador `CLAUDE_CODE_CHILD_SESSION` heredado no escribe ninguno de los dos. Así que "no hay transcripción" no siempre significa "no hay sesión".

## Codex, para comparar

Codex, de OpenAI, guarda un archivo "rollout" por hilo, ordenado por fecha: `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`. Su app de escritorio comprime más tarde los hilos que nadie usa (`.jsonl.zst`), y los nombres de los hilos están en `~/.codex/session_index.jsonl`. Es otro formato, pero la misma idea: un log que solo crece y que puedes leer sin preguntarle nada a la herramienta.

## Si construyes sobre estos archivos

- **Lee, nunca escribas.** Estos archivos pertenecen a un programa en ejecución.
- **Lee de forma incremental.** Recuerda el byte en el que te quedaste, lee solo lo añadido desde entonces y guarda una última línea a medio escribir para la siguiente pasada. Volver a parsear una transcripción de 50 MB cada segundo es la forma más rápida de poner a girar el ventilador de tu portátil.
- **Tolera los campos que faltan.** El `claude` de tu terminal puede ser meses más antiguo que el de tu editor, y los dos escriben en la misma carpeta.
- **Deja fuera las carpetas temporales.** Los tests y los scripts inician sesiones desechables bajo `/tmp`, y rara vez las quieres en tu vista.

| Pregunta | Dónde está la respuesta |
|---|---|
| ¿Ha terminado? | El último mensaje del asistente tiene `stop_reason: "end_turn"`, y el archivo de estado dice `idle` |
| ¿Me está esperando? | El archivo de estado dice `waiting`, y `waitingFor` no es `dialog open` |
| ¿Está atascado? | `busy`, pero nada nuevo en la transcripción ni en la salida de la tarea desde hace minutos |
| ¿Qué está haciendo? | El último bloque `tool_use`, su `toolUseResult` y la última lista de `TodoWrite` |
| ¿Qué subagentes siguen en marcha? | Los `subagents/*.meta.json` sin `"finished": true` |

## Lo que construí con esto

Todo esto es lo que lee [Agent Standup](https://agent-standup.com). Muestra cada sesión de Claude Code, Codex y Mistral Vibe de tu ordenador como una videollamada en directo: cada agente es un personaje en cámara, el que trabaja comparte su pantalla (la salida real del comando, el diff o la ejecución de tests) y el que te necesita levanta la mano. Solo lee los archivos de arriba, así que cuesta cero tokens y funciona con sesiones iniciadas en cualquier sitio. Es gratis y con licencia MIT: https://github.com/Atoll92/agent-standup

Pruébalo sin instalar nada (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`
