# Claude Duet y tus sesiones de Claude Code
description: Qué hace Claude Duet, el agente de Anthropic para el trabajo, con tus sesiones de Claude Code, dónde se ejecuta, cuánto uso consume y cómo ver cada sesión de tu ordenador, la haya iniciado quien la haya iniciado.

Claude Duet es el agente proactivo de Anthropic para el trabajo, fuera de la research preview desde el 10 de diciembre de 2026. Vigila tu correo y tu calendario, te envía un resumen cada mañana, lleva una lista de tareas que comparte contigo y puede iniciar tus sesiones de Claude Code y tus tareas de Cowork o enviarles mensajes. Esta página reúne lo que dicen las propias páginas de Anthropic sobre Duet y Claude Code, y cómo ver, en tu ordenador, lo que hacen esas sesiones.

## 1. Qué es Claude Duet

- **Una app independiente,** para Mac, iOS, Android y la web (https://claude.ai/duet). Anthropic lo llama "a proactive AI agent for work" (https://claude.com/product/claude-duet).
- **Se ejecuta en la nube.** Duet tiene su propia máquina virtual con su propio navegador, así que sigue trabajando cuando tu portátil está cerrado. En un Mac, también puede usar apps y leer carpetas que tú permitas (https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **Una conversación continua y una pestaña Tasks:** le das objetivos como se los darías a un compañero de equipo, y la pestaña Tasks muestra en qué está trabajando (https://claude.com/resources/articles/claude-duet-waitlist-lifted).
- **Pregunta antes de las acciones arriesgadas,** como pagos y borrados, con una tarjeta que muestra su recomendación. Para el resto puedes fijar reglas permanentes.
- **Quién puede usarlo:** los planes Pro, Max, Ultra y Team, en 153 países. Se activa para los planes Team el 17 de diciembre de 2026. Todavía no está disponible en el EEE, el Reino Unido ni Suiza. Enterprise está en beta privada.

## 2. Qué hace con Claude Code

- **Puede iniciar una sesión de Claude Code o un proyecto** desde la app, y enviar mensajes a tus sesiones, proyectos y tareas de Cowork existentes (no puede enviar mensajes a los proyectos clásicos).
- **Pregunta antes de enviar un mensaje a una sesión,** salvo que elijas permitirlo siempre. Desde la actualización de diciembre puede enviar mensajes a tus sesiones de Claude Code sin una tarjeta de permiso cada vez, y Auto mode revisa cada mensaje.
- **Tú eliges lo que ve:** Settings > General en la web, Settings en el móvil, Settings > Connections > Other Claude apps en el Mac. Puedes elegir qué proyectos ve. En un plan Team, los propietarios deciden si Duet puede trabajar con los chats, proyectos, sesiones de Claude Code y tareas de Cowork de cada persona.
- **Para una sesión en tu ordenador,** puede que primero te pida limitar el chat a tus dispositivos de confianza.

Las páginas de Anthropic no dicen si una sesión que inicia Duet se ejecuta en tu ordenador o en la nube, ni cómo encuentra Duet tus sesiones existentes. Comprueba en la app qué tipo te toca.

## 3. Vigila tu uso

El trabajo de Duet usa los mismos límites que Claude y Claude Code. Su trabajo en segundo plano (el resumen de la mañana y las revisiones periódicas) cuenta para tu límite semanal pero no para tu límite de 5 horas, y se pausa cuando llegas a ese límite. Cada sesión de Claude Code que inicia o mantiene ocupada consume tu plan igual que una que hubieras iniciado tú.

## 4. Lo que Duet te muestra y lo que no

Duet te avisa en su hilo principal cuando una tarea está hecha o necesita una decisión, y puedes ver su navegador y tomar el control. Revisa tus cuentas cada pocas horas, así que puede no ver algo urgente enseguida. Lo que no muestra es lo que hace cada sesión de Claude Code por dentro: qué comando se ejecuta, qué subagente está atascado, qué sesión lleva veinte minutos esperando un permiso.

## 5. Ve cada sesión de Claude Code de tu ordenador, la haya iniciado quien la haya iniciado

Agent Standup muestra cada sesión de Claude Code de tu ordenador como una llamada de equipo en directo: las que iniciaste en una terminal, en VS Code o en la app de escritorio, y las que Duet inició o a las que escribió, siempre que se ejecuten en este ordenador. Lee los archivos de sesión que Claude Code ya escribe, así que da igual quién diera la instrucción.

![Agent Standup: los agentes de una sesión trabajando, esperándose unos a otros, terminados](../media/hero.jpg)

- **Un tablero con todas las sesiones,** ordenadas según lo que te necesita primero: te necesita, tu turno, trabajando, esperando a subagentes, inactiva.
- **"Te necesita", con la pregunta.** Una sesión que espera un permiso o una respuesta se marca, con lo que pide y desde cuándo.
- **Los subagentes** aparecen como personajes propios junto a su líder, y una pantalla compartida muestra los comandos con su salida y los archivos editados.
- **Los límites de tu plan arriba:** cuánto has usado de tus ventanas de 5 horas y semanal, incluido el trabajo de Duet, leído de archivos que ya están en tu ordenador.
- **Las tareas de Cowork** de tu Mac aparecen en el mismo tablero, igual que las sesiones de Codex y Mistral Vibe.
- **Sin configuración, cero tokens.** Nada sale de tu ordenador.

Agent Standup no puede ver lo que se ejecuta en la nube: la propia máquina virtual de Duet, su trabajo con el correo y el navegador, o una sesión de Claude Code en la web.

## Pruébalo

- **En VS Code o Cursor:** busca "Agent Standup" en la vista de Extensiones y abre la llamada desde la Barra de actividad.
- **En una terminal, sin instalar nada** (Node 18 o posterior): `npx @double_geste/agent-standup@latest --open`.
- **Como app de escritorio** para macOS, Windows y Linux, desde https://agent-standup.com

## Preguntas

**¿Es Claude Duet un modo de programación en pareja para Claude Code?** No. Es una app aparte, un agente para el trabajo que abarca tu correo, tu calendario y tus apps de Claude. Puede iniciar sesiones de Claude Code y enviarles mensajes, pero no es una nueva forma de programar con dos agentes.

**¿Necesita Agent Standup algo de Duet?** No. No se conecta a Duet ni a tu cuenta de Claude. Lee los archivos de sesión de Claude Code de tu ordenador, la haya iniciado quien la haya iniciado.

**¿Aparecerán las sesiones de Duet marcadas como suyas en la llamada?** Todavía no: se muestran como cualquier otra sesión. Veremos cómo distinguirlas en cuanto podamos ver una de ellas en un ordenador real.
