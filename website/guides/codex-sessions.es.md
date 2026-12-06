# Visor de sesiones de Codex
description: Sigue y repite tus sesiones de OpenAI Codex (app de escritorio y CLI) como una llamada en directo: prompts, comandos con su salida, cambios en archivos. Gratis, local, cero tokens.

Codex, tanto la app de escritorio como la línea de comandos `codex`, guarda cada hilo en tu ordenador, pero esos registros son largos archivos JSON difíciles de leer. Agent Standup los lee y reproduce cada sesión de Codex como una llamada en directo: lo que escribiste, lo que dice el agente, cada comando con su salida real y los archivos que cambia. Tus sesiones de Codex aparecen junto a las de Claude Code y Mistral Vibe.

## Qué puedes ver

- **Lo que escribiste y lo que dice el agente**, a medida que avanza la sesión.
- **Cada comando con su salida real**, y si falló.
- **Archivos creados o modificados**, búsquedas web, llamadas MCP y las preguntas que te hace Codex.
- **Sus resúmenes de razonamiento**, mostrados como los pensamientos del agente.
- **Recuento de tokens** y el final de cada turno.
- **Los subagentes de Codex** en la llamada de su líder, cada uno con su nombre, sus comandos, sus resultados, sus tokens y su informe final. Los subagentes de un subagente también se unen.
- **Un tablero con todas las sesiones**, Codex, Claude Code y Mistral Vibe juntas, con las que te necesitan primero.
- **Repetición** de cualquier sesión pasada de Codex, con un resumen.

## Cómo funciona

Codex escribe un archivo "rollout" por hilo en `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl` (o bajo `$CODEX_HOME`), y los nombres de los hilos en `session_index.jsonl`. Agent Standup lee esos archivos y nada más de la carpeta de Codex. Nunca escribe ahí y no llama a ningún modelo para mostrarlos: cero tokens, y nada sale de tu máquina.

Un comando aparece en la llamada cuando ha terminado, porque es entonces cuando Codex lo anota. Las breves revisiones automáticas que Codex hace antes de algunos comandos no se muestran como sesiones. El hilo de un subagente no es una sesión propia: se une a la llamada del hilo que lo inició y mantiene esa sesión arriba de la lista mientras trabaja.

## Pruébalo

- **En VS Code, Cursor o Windsurf:** busca "Agent Standup" en la vista de Extensiones.
- **En una terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

Para dejar fuera Codex, usa el ajuste `agentStandup.codex` en VS Code, o `--codex off` en la línea de comandos. Para leer sesiones de Codex de otra carpeta: `--codex /path/to/codex-home`.

## Preguntas

**¿Funciona con la app de escritorio de Codex?** Sí. La app de escritorio y la línea de comandos escriben los mismos archivos.

**¿Gasta mi cuota de OpenAI?** No. Solo lee archivos que ya están en tu disco.

**¿Es de código abierto?** Sí, con licencia MIT: https://github.com/Atoll92/agent-standup . Sin relación con OpenAI.
