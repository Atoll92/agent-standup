# Visualizador de sessões do Mistral Vibe
description: Acompanhe e reveja suas sessões e subagentes do Mistral Vibe como uma chamada ao vivo, nos dois formatos de log do Vibe. Grátis, local, zero tokens.

O Mistral Vibe, o agente de programação da Mistral (o comando `vibe`), guarda um log completo de cada sessão, mas num formato feito para o programa, não para você. O Agent Standup lê esses logs e mostra cada sessão do Vibe como uma chamada ao vivo: o que você digitou, o que o agente diz, cada chamada de ferramenta com a saída real, a lista de tarefas dele e os subagentes entrando na chamada com os nomes que o agente principal deu a eles. Suas sessões do Vibe aparecem ao lado das do Claude Code e do Codex.

## O que você vê

- **Cada chamada de ferramenta com a saída real**, e se ela falhou.
- **Arquivos criados ou alterados** e a lista de tarefas do agente.
- **Os subagentes dele**, cada um entrando na chamada com a ordem que recebeu e a resposta que devolveu.
- **Quando o Vibe precisa de você:** uma sessão esperando sua aprovação ou sua resposta aparece como "precisa de você", porque o Vibe registra isso.
- **O raciocínio dele**, mostrado como os pensamentos do agente, e os totais de tokens.
- **Um quadro com todas as sessões**, Vibe, Claude Code e Codex juntos.
- **Replay** de qualquer sessão anterior do Vibe.

## Os dois formatos do Vibe

O Vibe guarda as sessões em `~/.vibe/logs/session` (ou em `$VIBE_HOME`), em dois formatos, e o Agent Standup lê os dois:

- **O motor atual** (o padrão desde o Vibe 2.26) grava snapshots e um diário para cada sessão, com a hora de cada evento, então a chamada é exata. Um subagente não deixa histórico próprio ali: você vê o que o agente principal pediu a ele e o que ele respondeu.
- **O motor anterior** (`vibe --legacy-harness`, e versões mais antigas) grava uma mensagem por linha, sem horários, e salva no fim de cada etapa. Aqui você também vê cada comando do próprio subagente.

O Agent Standup nunca grava na pasta do Vibe e não faz nenhuma chamada a modelo para mostrar as sessões: zero tokens, e nada sai do seu computador. Verificado com sessões reais do Vibe 2.26.1.

## Experimente

- **No VS Code, no Cursor ou no Windsurf:** procure "Agent Standup" na visão de Extensões.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

Para deixar o Vibe de fora, use a configuração `agentStandup.vibe` no VS Code, ou `--vibe off` na linha de comando. Se o Vibe salva os logs em outro lugar (`session_logging.save_dir`), aponte o Agent Standup para essa pasta base com `--vibe /path/to/vibe-home`.

## Perguntas

**Ele gasta minha cota da Mistral?** Não. Ele só lê arquivos que já estão no seu disco.

**É open source?** Sim, sob licença MIT: https://github.com/Atoll92/agent-standup . Sem afiliação com a Mistral AI.
