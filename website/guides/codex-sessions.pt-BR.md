# Visualizador de sessões do Codex
description: Acompanhe e reveja suas sessões do OpenAI Codex (app desktop e CLI) como uma chamada ao vivo: prompts, comandos com a saída, alterações de arquivos. Grátis, local, zero tokens.

O Codex, tanto o app desktop quanto a linha de comando `codex`, registra cada thread no seu computador, mas esses registros são arquivos JSON longos e difíceis de ler. O Agent Standup os lê e reproduz cada sessão do Codex como uma chamada ao vivo: o que você digitou, o que o agente diz, cada comando com a saída real e os arquivos que ele altera. Suas sessões do Codex aparecem ao lado das do Claude Code e do Mistral Vibe.

## O que você vê

- **O que você digitou e o que o agente diz**, enquanto a sessão acontece.
- **Cada comando com a saída real**, e se ele falhou.
- **Arquivos criados ou alterados**, buscas na web, chamadas MCP e as perguntas que o Codex faz a você.
- **Os resumos do raciocínio dele**, mostrados como os pensamentos do agente.
- **Contagem de tokens** e o fim de cada turno.
- **Os subagentes do Codex** na chamada do agente principal, cada um com o próprio nome, comandos, resultados, contagem de tokens e relatório final. Os subagentes de um subagente também entram.
- **Um quadro com todas as sessões**, Codex, Claude Code e Mistral Vibe juntos, com as que precisam de você primeiro.
- **Replay** de qualquer sessão anterior do Codex, com um resumo.

## Como funciona

O Codex grava um arquivo "rollout" por thread em `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl` (ou em `$CODEX_HOME`), e os nomes das threads em `session_index.jsonl`. O Agent Standup lê esses arquivos e nada mais na pasta do Codex. Ele nunca grava ali e não faz nenhuma chamada a modelo para mostrá-los: zero tokens, e nada sai do seu computador.

Um comando aparece na chamada quando termina, porque é nesse momento que o Codex o registra. As revisões automáticas curtas que o Codex faz antes de alguns comandos não aparecem como sessões. A thread de um subagente não é uma sessão própria: ela entra na chamada da thread que a iniciou e mantém essa sessão no topo da lista enquanto trabalha.

## Experimente

- **No VS Code, no Cursor ou no Windsurf:** procure "Agent Standup" na visão de Extensões.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

Para deixar o Codex de fora, use a configuração `agentStandup.codex` no VS Code, ou `--codex off` na linha de comando. Para ler sessões do Codex de outra pasta: `--codex /path/to/codex-home`.

## Perguntas

**Funciona com o app desktop do Codex?** Sim. O app desktop e a linha de comando gravam os mesmos arquivos.

**Ele gasta minha cota da OpenAI?** Não. Ele só lê arquivos que já estão no seu disco.

**É open source?** Sim, sob licença MIT: https://github.com/Atoll92/agent-standup . Sem afiliação com a OpenAI.
