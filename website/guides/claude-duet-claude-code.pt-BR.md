# O Claude Duet e as suas sessões do Claude Code
description: O que o Claude Duet, o agente da Anthropic para o trabalho, faz com as suas sessões do Claude Code, onde ele roda, quanto consome do seu uso e como ver cada sessão do seu computador, não importa quem a iniciou.

O Claude Duet é o agente proativo da Anthropic para o trabalho, fora da research preview desde 10 de dezembro de 2026. Ele acompanha seu e-mail e sua agenda, manda um resumo toda manhã, mantém uma lista de tarefas que compartilha com você e pode iniciar ou mandar mensagens para as suas sessões do Claude Code e tarefas do Cowork. Esta página reúne o que as próprias páginas da Anthropic dizem sobre o Duet e o Claude Code, e como ver, no seu computador, o que essas sessões estão fazendo.

## 1. O que é o Claude Duet

- **Um app independente,** para Mac, iOS, Android e web (https://claude.ai/duet). A Anthropic o chama de "a proactive AI agent for work" (https://claude.com/product/claude-duet).
- **Ele roda na nuvem.** O Duet tem a própria máquina virtual com o próprio navegador, então continua trabalhando quando seu notebook está fechado. Num Mac, ele também pode usar apps e ler pastas que você permitir (https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **Uma conversa contínua e uma aba Tasks:** você passa objetivos para ele como passaria para um colega de equipe, e a aba Tasks mostra no que ele está trabalhando (https://claude.com/resources/articles/claude-duet-waitlist-lifted).
- **Ele pergunta antes de ações arriscadas,** como pagamentos e exclusões, com um cartão que mostra a recomendação dele. Para o resto, você pode definir regras fixas.
- **Quem pode usar:** os planos Pro, Max, Ultra e Team, em 153 países. Ele é ativado para os planos Team em 17 de dezembro de 2026. Ainda não está disponível no EEE, no Reino Unido nem na Suíça. O Enterprise está em beta privado.

## 2. O que ele faz com o Claude Code

- **Ele pode iniciar uma sessão do Claude Code ou um projeto** pelo app, e mandar mensagens para as suas sessões, projetos e tarefas do Cowork que já existem (não pode mandar mensagens para projetos clássicos).
- **Ele pergunta antes de mandar mensagem para uma sessão,** a menos que você escolha permitir sempre. Desde a atualização de dezembro, ele pode mandar mensagens para as suas sessões do Claude Code sem um cartão de permissão a cada vez, e o Auto mode verifica cada mensagem.
- **Você escolhe o que ele vê:** Settings > General na web, Settings no celular, Settings > Connections > Other Claude apps no Mac. Você pode escolher quais projetos ele vê. Num plano Team, os proprietários decidem se o Duet pode trabalhar com os chats, projetos, sessões do Claude Code e tarefas do Cowork de cada pessoa.
- **Para uma sessão no seu computador,** ele pode primeiro pedir que você limite o chat aos seus dispositivos confiáveis.

As páginas da Anthropic não dizem se uma sessão que o Duet inicia roda no seu computador ou na nuvem, nem como o Duet encontra as suas sessões existentes. Confira no app qual tipo você recebe.

## 3. Fique de olho no seu uso

O trabalho do Duet usa os mesmos limites que o Claude e o Claude Code. O trabalho dele em segundo plano (o resumo da manhã e as verificações periódicas) conta para o seu limite semanal, mas não para o seu limite de 5 horas, e pausa quando você chega a esse limite. Cada sessão do Claude Code que ele inicia ou mantém ocupada consome o seu plano como uma que você mesmo iniciou.

## 4. O que o Duet mostra e o que não mostra

O Duet avisa na thread principal quando uma tarefa está concluída ou precisa de uma decisão, e você pode acompanhar o navegador dele e assumir o controle. Ele verifica suas contas a cada poucas horas, então pode não ver algo urgente na hora. O que ele não mostra é o que cada sessão do Claude Code está fazendo por dentro: qual comando está rodando, qual subagente travou, qual sessão está há vinte minutos esperando uma permissão.

## 5. Veja cada sessão do Claude Code do seu computador, não importa quem a iniciou

O Agent Standup mostra cada sessão do Claude Code do seu computador como uma chamada de equipe ao vivo: as que você iniciou num terminal, no VS Code ou no app desktop, e as que o Duet iniciou ou para as quais mandou mensagem, desde que rodem neste computador. Ele lê os arquivos de sessão que o Claude Code já grava, então não importa quem deu a instrução.

![Agent Standup: agentes de uma sessão trabalhando, esperando uns aos outros, concluídos](../media/hero.jpg)

- **Um quadro com todas as sessões,** ordenadas pelo que precisa de você primeiro: precisa de você, sua vez, trabalhando, esperando subagentes, ociosa.
- **"Precisa de você", com a pergunta.** Uma sessão esperando uma permissão ou uma resposta fica marcada, com o que ela pede e há quanto tempo.
- **Os subagentes** aparecem como personagens próprios ao lado do líder deles, e uma tela compartilhada mostra os comandos com a saída deles e os arquivos editados.
- **Os limites do seu plano no topo:** quanto das suas janelas de 5 horas e semanal você já usou, incluindo o trabalho do Duet, lido de arquivos que já estão no seu computador.
- **As tarefas do Cowork** no seu Mac aparecem no mesmo quadro, assim como as sessões do Codex e do Mistral Vibe.
- **Sem configuração, zero tokens.** Nada sai do seu computador.

O Agent Standup não consegue ver o que roda na nuvem: a própria máquina virtual do Duet, o trabalho dele com e-mail e navegador, ou uma sessão do Claude Code na web.

## Experimente

- **No VS Code ou no Cursor:** procure "Agent Standup" na visão de Extensões e abra a chamada pela Barra de Atividades.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`.
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

## Perguntas

**O Claude Duet é um modo de programação em par para o Claude Code?** Não. É um app separado, um agente para o trabalho que abrange seu e-mail, sua agenda e seus apps do Claude. Ele pode iniciar sessões do Claude Code e mandar mensagens para elas, mas não é uma nova forma de programar com dois agentes.

**O Agent Standup precisa de alguma coisa do Duet?** Não. Ele não se conecta ao Duet nem à sua conta do Claude. Ele lê os arquivos de sessão do Claude Code no seu computador, não importa quem iniciou a sessão.

**As sessões do Duet vão aparecer identificadas como do Duet na chamada?** Ainda não: elas aparecem como qualquer outra sessão. Vamos ver como diferenciá-las assim que pudermos ver uma delas num computador de verdade.
