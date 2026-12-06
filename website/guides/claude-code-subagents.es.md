# Monitor de subagentes de Claude Code
description: Mira qué subagente de Claude Code está trabajando, atascado, esperando a otro o quemando tokens, en directo, a partir de los archivos de sesión que Claude Code ya escribe. Gratis, local, cero tokens.

Cuando una sesión de Claude Code reparte trabajo entre subagentes, la terminal muestra una línea por agente y poco más. No es fácil saber qué subagente sigue trabajando, cuál espera a otro, cuál está atascado en un comando largo o qué sesión está parada esperando tu respuesta. Agent Standup responde a esas preguntas leyendo los archivos que Claude Code ya escribe, y muestra cada agente de cada sesión como una llamada en directo.

## Qué puedes ver

- **Quién trabaja, quién espera y quién está atascado.** Cada agente tiene un solo estado: trabajando (y en qué), esperando a otro agente (a cuál), te necesita (hay un permiso o una pregunta abiertos) o terminado. Una casilla se marca cuando un comando lleva más de un minuto en marcha, o cuando un agente que trabaja lleva tres minutos sin dar señales.
- **Todo el árbol de subagentes.** Tú, el líder, sus subagentes y los subagentes de estos, con la orden que recibió cada uno y el informe que devolvió.
- **Tokens por agente.** Entrada, salida, escrituras y lecturas de caché, contados una vez por mensaje tal como los registra Claude Code, así que el subagente caro salta a la vista.
- **El trabajo real.** Cuando un agente trabaja, su pantalla se comparte en la llamada: el comando y su salida real, el archivo que lee o el diff exacto que aplica.
- **Todas las sesiones a la vez.** Un tablero con todas tus sesiones de Claude Code, ordenadas según lo que te necesita primero.
- **Repetición.** Abre cualquier sesión pasada, recórrela, mira en una línea de tiempo quién trabajó y cuándo, y obtén un resumen de los comandos ejecutados y los archivos modificados.

## Cómo funciona y cuánto cuesta

Claude Code escribe cada sesión en disco sobre la marcha, en `~/.claude/projects/<folder>/<session>.jsonl`, y cada subagente en un archivo propio al lado. Agent Standup lee esos archivos, y solo los lee: nunca escribe ahí, no necesita hooks ni configuración, y no hace ninguna llamada a Claude para mostrar la llamada. Cuesta cero tokens y nada sale de tu máquina. Las únicas funciones opcionales que llaman a un modelo son la traducción de la llamada al francés, al español o al portugués de Brasil y el modo bromas, ambas a través de tu propia sesión de Claude.

## Pruébalo

- **En VS Code o Cursor:** busca "Agent Standup" en la vista de Extensiones y abre la llamada desde la Barra de actividad.
- **En una terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`. Abre la llamada en tu navegador, con una demo integrada si aún no tienes ninguna sesión.
- **Dentro de Claude Code:** el plugin añade `/agent-standup:open` y `/agent-standup:status`.
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

También lee las sesiones de Codex y Mistral Vibe, así que las sesiones de las tres herramientas aparecen lado a lado.

## Preguntas

**¿Ralentiza Claude Code o gasta mi cuota?** No. Funciona junto a Claude Code y solo lee sus archivos de log, como un `tail -f` con cara.

**¿Funciona con sesiones iniciadas en una terminal?** Sí. Lee todas las sesiones de `~/.claude/projects` (o `CLAUDE_CONFIG_DIR`), dondequiera que se hayan iniciado.

**¿Es de código abierto?** Sí, con licencia MIT: https://github.com/Atoll92/agent-standup
