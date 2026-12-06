# O que o Claude Code grava no disco enquanto trabalha
description: Onde o Claude Code guarda as transcrições, os subagentes, o status ao vivo e a saída em segundo plano, e como saber por eles se um agente terminou, travou ou está esperando você.

Eu queria três respostas sobre meus agentes de programação sem ficar trocando de aba o dia inteiro: terminou? travou? está me esperando? O Claude Code não oferece uma API para isso, mas nem precisa: ele já grava no disco tudo o que faz, enquanto faz. Estas são minhas anotações de alguns meses lendo esses arquivos, para quem quiser construir algo em cima deles. Tudo abaixo foi verificado em sessões reais, do Claude Code 2.1.59 ao 2.1.310. Nada disso é uma interface documentada, então espere mudanças.

## A transcrição: uma linha JSON por evento

Cada sessão é um arquivo:

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` é o diretório onde a sessão foi iniciada, com cada caractere que não é letra nem dígito trocado por `-`. Então `/Users/you/my.app` vira `-Users-you-my-app`. Se você definir `CLAUDE_CONFIG_DIR`, a árvore inteira vai para lá.

O arquivo só recebe acréscimos: um objeto JSON por linha, gravado enquanto a sessão roda. A maioria das linhas são registros `user` ou `assistant` com um `timestamp`, o `cwd` e uma `message` cujo `content` é uma lista de blocos: `text`, `tool_use` (o modelo chama uma ferramenta) e `tool_result` (a resposta, trazida por um registro `user`). Cada registro também diz o que iniciou a sessão em `entrypoint`: `cli` para um terminal, `claude-vscode` para o painel do VS Code, `claude-desktop` para o app desktop, `sdk-cli` para `claude -p` e programas construídos com o Agent SDK.

Três coisas ali valem a pena conhecer.

- **Como um turno termina.** Versões recentes colocam um `stop_reason` em cada mensagem do assistente: `tool_use` quando o modelo está prestes a chamar uma ferramenta, `end_turn` quando ele devolve a conversa para você. Esse único campo é o sinal mais limpo de "terminou?" que existe. Versões mais antigas (a 2.1.59 ainda faz isso) gravam a frase antes de uma chamada de ferramenta sem nenhum `stop_reason`, então o código que lê transcrições precisa lidar com a ausência dele.
- **O que o Claude Code anotou sobre uma chamada.** O registro `user` que traz um `tool_result` muitas vezes tem um campo `toolUseResult` ao lado: a anotação estruturada do próprio Claude Code sobre a chamada. Para um `Edit` ou um `Write` ele contém `structuredPatch`, os trechos da alteração. É mais rico que o texto que o modelo vê, e é assim que você consegue mostrar o diff real que um agente aplicou.
- **A lista de tarefas.** A lista de tarefas do modelo é a entrada das chamadas `TodoWrite` dele: um array de itens com o conteúdo e o status (pendente, em andamento, concluído). Leia a mais recente e você tem o plano e o quanto já avançou.

Quando a conversa é compactada, um registro `system` com `subtype: "compact_boundary"` marca o ponto, e o resumo que vem em seguida chega como um registro `user` marcado com `isCompactSummary: true`. Parece uma mensagem sua, mas não é. Registros marcados com `isMeta` também não são seus.

## Os subagentes têm arquivos próprios

A transcrição de um subagente não fica no arquivo principal. Ela fica numa pasta com o nome da sessão, ao lado dele:

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

Em versões recentes, o `.meta.json` diz `"finished": true` quando o subagente termina. Subagentes iniciados por um workflow ficam um nível abaixo, em `subagents/workflows/<run>/agent-*.jsonl`, e cada execução também mantém um `journal.jsonl` que não é um agente. Registros marcados com `isSidechain: true` pertencem a um subagente, não ao agente principal: ignore-os quando contar os turnos do principal.

Para saber quem iniciou quem, relacione as chamadas `tool_use` do agente principal (a ordem que ele deu) com o `tool_result` que ele recebeu de volta (o relatório do subagente).

## O status ao vivo: ~/.claude/sessions

A transcrição diz o que aconteceu. Para o que está acontecendo agora, o Claude Code mantém um pequeno arquivo por processo em execução:

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

`status` é `busy` enquanto o agente trabalha, `idle` no prompt e `waiting` enquanto um menu está aberto. Essa é a sua resposta para "está me esperando?". O terminal grava esse arquivo desde a 2.1.221, e o painel do VS Code, o app desktop e o Agent SDK desde a 2.1.269. Três armadilhas:

- **`waiting` nem sempre é uma pergunta.** `waitingFor` diz o motivo: `permission prompt` e `input needed` são pedidos reais, mas `dialog open` significa que a própria pessoa abriu um diálogo (`/model`, `/config`, `/resume`…). Trate esse caso como ocioso, senão cada `/model` vai parecer um agente pedindo ajuda.
- **O arquivo sobrevive ao processo.** Um processo que foi morto não limpa o que deixou. Verifique se o `pid` ainda está vivo antes de confiar no arquivo.
- **A chamada pendente muitas vezes falta na transcrição.** Enquanto um menu está aberto, a chamada de ferramenta por trás dele pode ainda não ter sido gravada. Uma aprovação de plano (`ExitPlanMode`) só é gravada depois de respondida, e a primeira pergunta de uma sessão pode demorar a aparecer. O plano em si já está no disco, em `~/.claude/plans/<name>.md`.

## Comandos em segundo plano vão para uma pasta temporária

Um comando iniciado em segundo plano grava a saída ao vivo num arquivo dentro da pasta temporária do sistema, enquanto roda:

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

No macOS isso fica em `/tmp/claude-501/…`. Acompanhe o arquivo com tail e você pode assistir a uma execução de testes ou a um build que a transcrição só vai resumir depois.

## Quando não há transcrição

Com `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1` definido, a sessão grava o arquivo de status mas nenhuma transcrição, e diz "Transcript saving is off". Uma sessão iniciada com um marcador `CLAUDE_CODE_CHILD_SESSION` herdado não grava nenhum dos dois. Então "sem transcrição" nem sempre significa "sem sessão".

## O Codex, para comparar

O Codex, da OpenAI, guarda um arquivo "rollout" por thread, organizado por data: `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`. O app desktop dele depois comprime as threads que ninguém usa (`.jsonl.zst`), e os nomes das threads ficam em `~/.codex/session_index.jsonl`. É outro formato, mas a mesma ideia: um log que só recebe acréscimos e que você pode ler sem perguntar nada à ferramenta.

## Se você for construir em cima desses arquivos

- **Leia, nunca grave.** Esses arquivos pertencem a um programa em execução.
- **Leia de forma incremental.** Guarde o offset em bytes onde você parou, leia só o que foi acrescentado desde então e deixe uma última linha gravada pela metade para a próxima passada. Reanalisar uma transcrição de 50 MB a cada segundo é o jeito mais rápido de fazer a ventoinha do notebook disparar.
- **Tolere campos ausentes.** O `claude` do seu terminal pode ser meses mais antigo que o do seu editor, e os dois gravam na mesma pasta.
- **Deixe de fora as pastas temporárias.** Testes e scripts iniciam sessões descartáveis em `/tmp`, e raramente você quer vê-las.

| Pergunta | Onde está a resposta |
|---|---|
| Terminou? | A última mensagem do assistente tem `stop_reason: "end_turn"`, e o arquivo de status diz `idle` |
| Está me esperando? | O arquivo de status diz `waiting`, e `waitingFor` não é `dialog open` |
| Travou? | `busy`, mas nada novo na transcrição nem na saída da tarefa há minutos |
| O que está fazendo? | O último bloco `tool_use`, o `toolUseResult` dele e a lista `TodoWrite` mais recente |
| Quais subagentes ainda estão rodando? | `subagents/*.meta.json` sem `"finished": true` |

## O que eu construí com isso

Tudo isso é o que o [Agent Standup](https://agent-standup.com) lê. Ele mostra cada sessão do Claude Code, do Codex e do Mistral Vibe do seu computador como uma chamada de vídeo ao vivo: cada agente é um personagem na câmera, o que está trabalhando compartilha a tela (a saída real do comando, o diff ou a execução de testes) e o que precisa de você levanta a mão. Ele só lê os arquivos acima, então custa zero tokens e funciona com sessões iniciadas em qualquer lugar. É grátis e sob licença MIT: https://github.com/Atoll92/agent-standup

Experimente sem instalar nada (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`
