# Visualizador de sessões da Antigravity CLI
description: Acompanhe e reveja suas sessões e subagentes da Antigravity CLI (agy) como uma chamada ao vivo: os comandos com a saída, a resposta enquanto é escrita, os pedidos de permissão. Grátis, local, zero tokens.

A Antigravity CLI, o agente de programação do Google no terminal (o comando `agy`), guarda no seu disco um registro completo de cada conversa, dividido entre transcrições e dois bancos de dados SQLite. O Agent Standup lê esses arquivos e mostra cada sessão do Antigravity como uma chamada ao vivo: o que você digitou, o que o agente diz, cada comando com a saída real, os arquivos que ele altera e os subagentes entrando na chamada com o papel que o agy deu a eles. Suas sessões do Antigravity aparecem ao lado das do Claude Code, do Codex e do Mistral Vibe.

## O que você vê

- **Cada comando e cada chamada de ferramenta com a saída real** e o código de saída, e se falhou.
- **A resposta enquanto é escrita:** quando o agy escreve uma resposta longa, ela preenche a tela compartilhada como uma página, linha por linha, e a voz pode lê-la a partir dos primeiros parágrafos completos. Antes disso, o balão do agente principal mostra o raciocínio dele, uma frase por vez.
- **Arquivos que ele leu, criou ou alterou**, e a lista de tarefas dele.
- **Os subagentes dele**, cada um entrando na chamada com a ordem que recebeu e a mensagem que devolveu.
- **Quando o agy precisa de você:** uma sessão com um pedido de permissão aberto aparece como "precisa de você", porque o agy registra o pedido. Uma sessão cuja vez já terminou enquanto um comando ainda roda em segundo plano, ou um subagente ainda trabalha, aparece como esperando.
- **O modelo e os tokens dele**, e o raciocínio dele como os pensamentos do agente.
- **Um quadro com todas as sessões**, Antigravity, Claude Code, Codex e Mistral Vibe juntos.
- **Replay** de qualquer sessão anterior do Antigravity.

## Onde o agy guarda as sessões

Tudo fica em `~/.gemini/antigravity-cli`:

- **As transcrições**, uma por conversa, em `brain/<id>/.system_generated/logs/`. O Agent Standup lê `transcript_full.jsonl`: o `transcript.jsonl` mais curto ao lado corta cada campo longo nas duas pontas, então uma resposta ou saída de comando longa perde o meio.
- **Os subagentes**, em `brain/<id>/.system_generated/subagents/`, cada um uma conversa própria.
- **Dois bancos de dados SQLite:** `conversation_summaries.db` para o título, a pasta e o estado de execução de cada conversa, e `conversations/<id>.db` para um pedido de permissão aberto e uma resposta ainda sendo escrita.

O Agent Standup só lê esses arquivos. Os bancos são abertos em modo somente leitura, com o próprio `node:sqlite` do Node (Node 22.13 ou mais recente, que o VS Code e o app desktop têm), de um jeito que não deixa nenhum arquivo para trás. Num Node mais antigo, cada sessão continua aparecendo a partir da transcrição, sem o pedido aberto nem a resposta sendo escrita. Ele nunca grava na pasta do agy e não faz nenhuma chamada a modelo para mostrar as sessões: zero tokens, e nada sai do seu computador.

Ainda não aparecem: a IDE do Antigravity, que guarda as conversas de outro jeito, e a saída ao vivo de um comando deixado rodando em segundo plano.

## Experimente

- **No VS Code, no Cursor ou no Windsurf:** procure "Agent Standup" na visão de Extensões.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

Para deixar o Antigravity de fora, use a configuração `agentStandup.antigravity` no VS Code, ou `--antigravity off` na linha de comando. Se o agy guarda os arquivos em outro lugar, aponte o Agent Standup para essa pasta com `--antigravity /path/to/antigravity-cli`.

## Perguntas

**Ele gasta minha cota do Gemini?** Não. Ele só lê arquivos que já estão no seu disco.

**Minha sessão do Claude Code pode pedir uma segunda opinião ao Antigravity?** Sim: `agent-standup ask "QUESTION" --with agy` roda o agy em modo somente leitura sobre a sua pergunta, e a resposta dele entra na chamada como subagente da sessão que perguntou.

**É open source?** Sim, sob licença MIT: https://github.com/Atoll92/agent-standup . Sem afiliação com o Google.
