# Visor de sesiones de Mistral Vibe
description: Sigue y repite tus sesiones de Mistral Vibe y sus subagentes como una llamada en directo, en los dos formatos de log de Vibe. Gratis, local, cero tokens.

Mistral Vibe, el agente de programación de Mistral (el comando `vibe`), guarda un log completo de cada sesión, pero en un formato pensado para el programa, no para ti. Agent Standup lee esos logs y muestra cada sesión de Vibe como una llamada en directo: lo que escribiste, lo que dice el agente, cada llamada a herramientas con su salida real, su lista de tareas y sus subagentes uniéndose a la llamada con los nombres que les dio el líder. Tus sesiones de Vibe aparecen junto a las de Claude Code y Codex.

## Qué puedes ver

- **Cada llamada a herramientas con su salida real**, y si falló.
- **Archivos creados o modificados** y la lista de tareas del agente.
- **Sus subagentes**, cada uno uniéndose a la llamada con la orden que recibió y la respuesta que devolvió.
- **Cuando Vibe te necesita:** una sesión que espera tu aprobación o tu respuesta aparece como "te necesita", porque Vibe lo registra.
- **Su razonamiento**, mostrado como los pensamientos del agente, y los totales de tokens.
- **Un tablero con todas las sesiones**, Vibe, Claude Code y Codex juntas.
- **Repetición** de cualquier sesión pasada de Vibe.

## Los dos formatos de Vibe

Vibe guarda sus sesiones en `~/.vibe/logs/session` (o bajo `$VIBE_HOME`), en dos formatos, y Agent Standup lee ambos:

- **El motor actual** (el predeterminado desde Vibe 2.26) escribe instantáneas y un diario por sesión, con la hora de cada evento, así que la llamada es exacta. Un subagente no deja ahí un historial propio: ves lo que le pidió el líder y lo que respondió.
- **El motor anterior** (`vibe --legacy-harness`, y versiones más antiguas) escribe un mensaje por línea sin horas, y guarda al final de cada paso. Aquí también ves cada uno de los comandos propios de un subagente.

Agent Standup nunca escribe en la carpeta de Vibe y no llama a ningún modelo para mostrar las sesiones: cero tokens, y nada sale de tu máquina. Comprobado con sesiones reales de Vibe 2.26.1.

## Pruébalo

- **En VS Code, Cursor o Windsurf:** busca "Agent Standup" en la vista de Extensiones.
- **En una terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

Para dejar fuera Vibe, usa el ajuste `agentStandup.vibe` en VS Code, o `--vibe off` en la línea de comandos. Si Vibe guarda sus logs en otro sitio (`session_logging.save_dir`), indica a Agent Standup esa carpeta con `--vibe /path/to/vibe-home`.

## Preguntas

**¿Gasta mi cuota de Mistral?** No. Solo lee archivos que ya están en tu disco.

**¿Es de código abierto?** Sí, con licencia MIT: https://github.com/Atoll92/agent-standup . Sin relación con Mistral AI.
