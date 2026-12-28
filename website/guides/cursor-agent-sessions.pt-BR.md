# Visualizador de sessões do Cursor Agent CLI
description: Acompanhe e reveja suas sessões e subagentes do Cursor Agent CLI como uma chamada ao vivo: chamadas de ferramenta, perguntas esperando por você, o fim de cada turno. Grátis, local, zero tokens.

O Cursor Agent CLI, o agente de programação do Cursor no terminal (o comando `agent` ou `cursor-agent`), grava no seu disco uma transcrição de cada chat. O Agent Standup lê essas transcrições e mostra cada sessão do Cursor como uma chamada ao vivo: o que você digitou, o que o agente diz, cada chamada de ferramenta que ele faz e os subagentes entrando na chamada com a tarefa que o agente principal deu a eles. Suas sessões do Cursor aparecem ao lado das do Claude Code, do Codex, do Mistral Vibe e do Antigravity.

## O que você vê

- **Cada chamada de ferramenta:** os comandos que ele roda, os arquivos que ele lê e edita, as buscas dele e as perguntas dele para você.
- **Os subagentes dele:** cada Task que o agente principal inicia entra na chamada como um personagem próprio, com a ordem que recebeu. Enquanto um subagente trabalha em primeiro plano, o agente principal aparece esperando por ele.
- **Quando o Cursor precisa de você:** uma sessão que para numa pergunta para você aparece como "precisa de você". Assim que você responde, ou dispensa a pergunta, ela deixa de aparecer assim.
- **O fim de cada turno**, para que uma sessão concluída apareça como concluída.
- **O título que o Cursor deu ao chat** e a pasta em que ele roda.
- **Um quadro com todas as sessões**, Cursor, Claude Code, Codex, Mistral Vibe e Antigravity juntos.
- **Replay** de qualquer sessão anterior do Cursor.

Não aparece: a saída de cada chamada de ferramenta, que o Cursor não grava na transcrição, imagens e os totais de tokens.

## Onde o Cursor guarda as sessões

Tudo fica em `~/.cursor` (ou `$CURSOR_DATA_DIR`):

- **As transcrições**, uma por chat, em `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`, com as transcrições próprias dos subagentes numa pasta `subagents/` ao lado.
- **O título e a pasta de cada chat**, em `chats/<hash>/<id>/meta.json`.

O Agent Standup só lê esses arquivos, e lê uma transcrição longa aos poucos em vez de ler tudo de novo a cada atualização. Ele nunca grava na pasta do Cursor e não faz nenhuma chamada a modelo para mostrar as sessões: zero tokens, e nada sai do seu computador.

Isso vale para o Cursor Agent CLI, mais os chats da Agents Window que usam as mesmas transcrições. Os chats do editor do Cursor são guardados de outro jeito e não são lidos.

## Experimente

- **No VS Code, no Cursor ou no Windsurf:** procure "Agent Standup" na visão de Extensões.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

Para deixar as sessões do Cursor de fora, use a configuração `agentStandup.cursor` no VS Code, ou `--cursor off` na linha de comando. Se o Cursor guarda os arquivos em outro lugar, aponte o Agent Standup para essa pasta com `--cursor /path/to/cursor-home`.

## Perguntas

**Ele gasta minhas requisições do Cursor?** Não. Ele só lê arquivos que já estão no seu disco.

**É a mesma coisa que a extensão Agent Standup dentro do Cursor?** Não, são duas coisas diferentes. A extensão é instalada no Cursor como no VS Code, pelo Open VSX, e mostra todas as sessões do seu computador. Ler as sessões do Cursor Agent CLI é um recurso à parte, ativado por padrão onde quer que o app rode.

**É open source?** Sim, sob licença MIT: https://github.com/Atoll92/agent-standup . Sem afiliação com a Anysphere nem com o Cursor.
