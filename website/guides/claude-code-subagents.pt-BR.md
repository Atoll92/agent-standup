# Monitor de subagentes do Claude Code
description: Veja ao vivo qual subagente do Claude Code está trabalhando, travado, esperando outro ou queimando tokens, a partir dos arquivos de sessão que o Claude Code já grava. Grátis, local, zero tokens.

Quando uma sessão do Claude Code passa trabalho para subagentes, o terminal mostra uma linha por agente e quase nada além disso. Não é fácil saber qual subagente ainda está trabalhando, qual está esperando outro, qual está preso num comando longo ou qual sessão está parada num prompt esperando você. O Agent Standup responde a essas perguntas lendo os arquivos que o Claude Code já grava, e mostra cada agente de cada sessão como uma chamada ao vivo.

## O que você vê

- **Quem está trabalhando, esperando ou travado.** Cada agente tem um status: trabalhando (e no quê), esperando outro agente (qual), precisa de você (uma permissão ou uma pergunta está aberta) ou concluído. Um bloco é sinalizado quando um comando roda há mais de um minuto, ou quando um agente que está trabalhando fica em silêncio por três minutos.
- **A árvore inteira de subagentes.** Você, o agente principal, os subagentes dele e os subagentes deles, com a ordem que cada um recebeu e o relatório que devolveu.
- **Tokens por agente.** Entrada, saída, gravações e leituras de cache, contados uma vez por mensagem, do jeito que o Claude Code os registra, para que o subagente caro se destaque.
- **O trabalho real.** Quando um agente trabalha, a tela dele é compartilhada na chamada: o comando e a saída real, o arquivo que ele lê ou o diff exato que ele aplica.
- **Todas as sessões de uma vez.** Um quadro com todas as suas sessões do Claude Code, ordenadas pelo que precisa de você primeiro.
- **Replay.** Abra qualquer sessão anterior, percorra-a, veja uma linha do tempo de quem trabalhou quando e receba um resumo dos comandos executados e dos arquivos alterados.

## Como funciona e quanto custa

O Claude Code grava cada sessão no disco enquanto ela acontece, em `~/.claude/projects/<folder>/<session>.jsonl`, e cada subagente num arquivo próprio ao lado. O Agent Standup lê esses arquivos, e só lê: nunca grava ali, não precisa de hooks nem de configuração e não faz nenhuma chamada ao Claude para mostrar a chamada. Custa zero tokens e nada sai do seu computador. Os únicos recursos opcionais que chamam um modelo são a tradução da chamada para francês, espanhol ou português do Brasil e o modo piadas, ambos pelo seu próprio login do Claude.

## Experimente

- **No VS Code ou no Cursor:** procure "Agent Standup" na visão de Extensões e abra a chamada pela Barra de Atividades.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`. Ele abre a chamada no seu navegador, com uma demo integrada se você ainda não tiver nenhuma sessão.
- **Dentro do Claude Code:** o plugin adiciona `/agent-standup:open` e `/agent-standup:status`.
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

Ele também lê sessões do Codex e do Mistral Vibe, então as sessões das três ferramentas aparecem lado a lado.

## Perguntas

**Ele deixa o Claude Code mais lento ou gasta minha cota?** Não. Ele roda ao lado do Claude Code e só lê os arquivos de log dele, como um `tail -f` com rosto.

**Funciona com sessões iniciadas num terminal?** Sim. Ele lê todas as sessões em `~/.claude/projects` (ou `CLAUDE_CONFIG_DIR`), onde quer que tenham sido iniciadas.

**É open source?** Sim, sob licença MIT: https://github.com/Atoll92/agent-standup
