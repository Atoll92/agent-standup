# Visor de sesiones de Cursor Agent CLI
description: Sigue y repite tus sesiones de Cursor Agent CLI y sus subagentes como una llamada en directo: llamadas a herramientas, preguntas que te esperan, el final de cada turno. Gratis, local, cero tokens.

Cursor Agent CLI, el agente de programación de Cursor en la terminal (el comando `agent` o `cursor-agent`), escribe en tu disco una transcripción de cada chat. Agent Standup lee esas transcripciones y muestra cada sesión de Cursor como una llamada en directo: lo que escribiste, lo que dice el agente, cada llamada a herramientas que hace y sus subagentes uniéndose a la llamada bajo la tarea que les dio el líder. Tus sesiones de Cursor aparecen junto a las de Claude Code, Codex, Mistral Vibe y Antigravity.

## Qué puedes ver

- **Cada llamada a herramientas:** los comandos que ejecuta, los archivos que lee y edita, sus búsquedas y sus preguntas para ti.
- **Sus subagentes:** cada Task que lanza el líder se une a la llamada como un personaje propio, con la orden que recibió. Mientras un subagente trabaja en primer plano, el líder aparece esperándolo.
- **Cuando Cursor te necesita:** una sesión que se detiene en una pregunta para ti aparece como "te necesita". En cuanto respondes, o descartas la pregunta, deja de aparecer así.
- **El final de cada turno**, para que una sesión terminada aparezca como terminada.
- **El título que Cursor le dio al chat** y la carpeta en la que se ejecuta.
- **Un tablero con todas las sesiones**, Cursor, Claude Code, Codex, Mistral Vibe y Antigravity juntas.
- **Repetición** de cualquier sesión pasada de Cursor.

No se muestra: la salida de cada llamada a herramientas, que Cursor no escribe en la transcripción, las imágenes y los totales de tokens.

## Dónde guarda Cursor sus sesiones

Todo está bajo `~/.cursor` (o `$CURSOR_DATA_DIR`):

- **Las transcripciones**, una por chat, en `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`, con las transcripciones propias de los subagentes en una carpeta `subagents/` al lado.
- **El título y la carpeta de cada chat**, en `chats/<hash>/<id>/meta.json`.

Agent Standup solo lee esos archivos, y lee una transcripción larga poco a poco en lugar de volver a leerla entera en cada actualización. Nunca escribe en la carpeta de Cursor y no llama a ningún modelo para mostrar las sesiones: cero tokens, y nada sale de tu máquina.

Esto es Cursor Agent CLI, más los chats de Agents Window que usan las mismas transcripciones. Los chats del editor de Cursor se guardan de otra forma y no se leen.

## Pruébalo

- **En VS Code, Cursor o Windsurf:** busca "Agent Standup" en la vista de Extensiones.
- **En una terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

Para dejar fuera las sesiones de Cursor, usa el ajuste `agentStandup.cursor` en VS Code, o `--cursor off` en la línea de comandos. Si Cursor guarda sus archivos en otro sitio, indica a Agent Standup esa carpeta con `--cursor /path/to/cursor-home`.

## Preguntas

**¿Gasta mis solicitudes de Cursor?** No. Solo lee archivos que ya están en tu disco.

**¿Es lo mismo que la extensión Agent Standup dentro de Cursor?** No, son dos cosas distintas. La extensión se instala en Cursor igual que en VS Code, desde Open VSX, y muestra todas las sesiones de tu ordenador. Leer las sesiones de Cursor Agent CLI es una función aparte, activada por defecto dondequiera que se ejecute la app.

**¿Es de código abierto?** Sí, con licencia MIT: https://github.com/Atoll92/agent-standup . Sin relación con Anysphere ni con Cursor.
