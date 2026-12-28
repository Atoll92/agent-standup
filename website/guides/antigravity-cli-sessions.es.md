# Visor de sesiones de la Antigravity CLI
description: Sigue y repite tus sesiones de la Antigravity CLI (agy) y sus subagentes como una llamada en directo: los comandos con su salida, la respuesta mientras se escribe, las solicitudes de permiso. Gratis, local, cero tokens.

La Antigravity CLI, el agente de programación de Google en la terminal (el comando `agy`), guarda en tu disco un registro completo de cada conversación, repartido entre transcripciones y dos bases de datos SQLite. Agent Standup los lee y muestra cada sesión de Antigravity como una llamada en directo: lo que escribiste, lo que dice el agente, cada comando con su salida real, los archivos que cambia y sus subagentes uniéndose a la llamada con el rol que les dio agy. Tus sesiones de Antigravity aparecen junto a las de Claude Code, Codex y Mistral Vibe.

## Qué puedes ver

- **Cada comando y cada llamada a herramientas con su salida real** y su código de salida, y si falló.
- **La respuesta mientras se escribe:** cuando agy escribe una respuesta larga, esta llena la pantalla compartida como una página, línea a línea, y la voz puede leerla desde sus primeros párrafos completos. Antes de eso, la burbuja del líder muestra su razonamiento, una frase cada vez.
- **Archivos que leyó, creó o modificó**, y su lista de tareas.
- **Sus subagentes**, cada uno uniéndose a la llamada con la orden que recibió y el mensaje que devolvió.
- **Cuando agy te necesita:** una sesión con una solicitud de permiso abierta aparece como "te necesita", porque agy deja escrita la solicitud. Una sesión cuyo turno ha terminado mientras un comando sigue en segundo plano, o un subagente sigue trabajando, aparece como en espera.
- **Su modelo y sus tokens**, y su razonamiento como los pensamientos del agente.
- **Un tablero con todas las sesiones**, Antigravity, Claude Code, Codex y Mistral Vibe juntas.
- **Repetición** de cualquier sesión pasada de Antigravity.

## Dónde guarda agy sus sesiones

Todo está en `~/.gemini/antigravity-cli`:

- **Las transcripciones**, una por conversación, en `brain/<id>/.system_generated/logs/`. Agent Standup lee `transcript_full.jsonl`: el `transcript.jsonl` más corto que hay al lado recorta cada campo largo a sus dos extremos, así que una respuesta o una salida de comando larga pierde su parte central.
- **Los subagentes**, en `brain/<id>/.system_generated/subagents/`, cada uno una conversación propia.
- **Dos bases de datos SQLite:** `conversation_summaries.db` para el título, la carpeta y el estado de ejecución de cada conversación, y `conversations/<id>.db` para una solicitud de permiso abierta y una respuesta que aún se está escribiendo.

Agent Standup solo lee esos archivos. Las bases de datos se abren en solo lectura, con el propio `node:sqlite` de Node (Node 22.13 o posterior, que tienen VS Code y la app de escritorio), de una forma que no deja ningún archivo atrás. Con un Node más antiguo, cada sesión se sigue mostrando a partir de su transcripción, sin la solicitud abierta ni la respuesta que se está escribiendo. Nunca escribe en la carpeta de agy y no llama a ningún modelo para mostrar las sesiones: cero tokens, y nada sale de tu máquina.

Aún no se muestran: el IDE de Antigravity, que guarda sus conversaciones de otra manera, y la salida en directo de un comando que se dejó ejecutándose en segundo plano.

## Pruébalo

- **En VS Code, Cursor o Windsurf:** busca "Agent Standup" en la vista de Extensiones.
- **En una terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

Para dejar fuera Antigravity, usa el ajuste `agentStandup.antigravity` en VS Code, o `--antigravity off` en la línea de comandos. Si agy guarda sus archivos en otro sitio, indica a Agent Standup esa carpeta con `--antigravity /path/to/antigravity-cli`.

## Preguntas

**¿Gasta mi cuota de Gemini?** No. Solo lee archivos que ya están en tu disco.

**¿Puede mi sesión de Claude Code pedirle una segunda opinión a Antigravity?** Sí: `agent-standup ask "QUESTION" --with agy` ejecuta agy en solo lectura sobre tu pregunta, y su respuesta se une a la llamada como subagente de la sesión que preguntó.

**¿Es de código abierto?** Sí, con licencia MIT: https://github.com/Atoll92/agent-standup . Sin relación con Google.
