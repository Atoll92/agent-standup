# Rode várias sessões do Claude Code em paralelo
description: Como rodar várias sessões do Claude Code ao mesmo tempo sem que uma atrapalhe a outra (worktrees, sessões em segundo plano, agent teams), e como ver qual delas precisa de você.

Uma sessão do Claude Code é rápida. Três ou quatro ao mesmo tempo são mais rápidas, até que duas editam o mesmo arquivo, uma fica vinte minutos esperando uma permissão sem você perceber e seu limite de uso acaba antes do almoço. Esta página reúne o que o Claude Code oferece para rodar sessões lado a lado, segundo a documentação oficial, e como acompanhar todas elas.

## 1. Dê a cada sessão sua própria cópia do código: worktrees

Duas sessões na mesma pasta editam os mesmos arquivos, e o Claude Code não tem nenhuma trava para impedir isso. A resposta documentada é um worktree do git por sessão: um checkout separado do mesmo repositório, num branch próprio (https://code.claude.com/docs/en/worktrees).

```
claude --worktree feature-auth
```

- **`--worktree <name>`** (ou `-w`) cria `.claude/worktrees/<name>/` na raiz do repositório, num novo branch `worktree-<name>`, e inicia a sessão ali. Sem um nome, o Claude Code inventa um. O repositório precisa ter pelo menos um commit.
- **Um pull request para revisar:** `claude --worktree "#1234"` (mantenha as aspas).
- **Seu `.env` e outros arquivos não rastreados** não estão num worktree novo. Liste-os num arquivo `.worktreeinclude` na raiz (mesma sintaxe do `.gitignore`) e eles são copiados.
- **Limpeza:** quando você sai de uma sessão cujo worktree não tem alterações, ele é removido junto com o branch; se houver alterações, o Claude Code pergunta se você quer mantê-las.
- **À mão**, o jeito clássico também funciona: `git worktree add ../project-feature-a -b feature-a`, depois `cd ../project-feature-a && claude`.

## 2. Iniciar sessões e alternar entre elas

- **A agent view** (`claude agents`, uma prévia de pesquisa desde o Claude Code 2.1.139) lista suas sessões agrupadas em Needs input, Working e Completed. `claude --bg "your prompt"` inicia uma sessão em segundo plano; `/bg` dentro de uma sessão a manda para lá; Enter numa linha se conecta a ela de novo (https://code.claude.com/docs/en/agent-view).
- **O app desktop:** **+ New** na barra lateral (Cmd+N ou Ctrl+N), Ctrl+Tab para alternar e uma visualização dividida para ver duas lado a lado (https://code.claude.com/docs/en/desktop).
- **VS Code:** "Open in New Tab" pela Paleta de Comandos, uma aba por sessão. Um ponto azul numa aba significa que uma permissão está esperando, um laranja que o Claude terminou enquanto a aba estava oculta (https://code.claude.com/docs/en/vs-code).
- **Nos terminais:** uma aba de terminal ou um painel do tmux por sessão, cada um no seu próprio worktree.

## 3. Paralelismo dentro de uma sessão: subagentes e agent teams

Nem sempre você precisa de sessões separadas. Uma sessão pode passar trabalho para **subagentes**, que rodam em paralelo e se reportam a ela. Os **agent teams** vão além: colegas de equipe com contexto próprio que trocam mensagens entre si, coordenados por uma sessão principal. Eles são experimentais e ficam desativados por padrão (defina `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`); os colegas aparecem no mesmo terminal, ou em painéis divididos dentro do tmux ou do iTerm2 (https://code.claude.com/docs/en/agent-teams). Os colegas não ficam em worktrees separados: a documentação recomenda dar a cada um arquivos diferentes para cuidar.

## 4. Fique de olho no seu uso

Cada sessão conta para o mesmo plano. A página da agent view diz isso claramente: rodar dez agentes em paralelo consome sua cota cerca de dez vezes mais rápido do que rodar um (https://code.claude.com/docs/en/agent-view). Comece com duas ou três sessões, acompanhe seus limites de 5 horas e semanal e use um modelo menor para o trabalho de rotina.

## 5. Encontre uma sessão de novo

- `claude --continue` reabre a sessão mais recente da pasta atual; `claude --resume` abre um seletor, onde **Ctrl+A** mostra todos os projetos e **Ctrl+W** todos os worktrees do repositório (https://code.claude.com/docs/en/sessions).
- Dê nome às sessões ao iniciá-las, `claude -n auth-refactor`, ou depois com `/rename`: o seletor fica muito mais fácil de ler.
- Não retome a mesma sessão em dois terminais ao mesmo tempo: os dois gravam na mesma transcrição. Use `--fork-session` para fazer uma cópia.

## 6. Veja todas as sessões de uma vez, e qual precisa de você

Esta é a parte que o Claude Code deixa com você: saber, a qualquer momento, o que cada sessão está fazendo e qual está esperando. O Agent Standup mostra cada sessão do Claude Code do seu computador, onde quer que tenha sido iniciada (terminais, worktrees, VS Code, o app desktop), como uma chamada de equipe ao vivo.

![Agent Standup: agentes de uma sessão trabalhando, esperando uns aos outros, concluídos](../media/hero.jpg)

- **Um quadro com todas as sessões,** ordenadas pelo que precisa de você primeiro: precisa de você, sua vez, trabalhando, esperando subagentes, ociosa.
- **"Precisa de você", com a pergunta.** Uma sessão esperando uma permissão ou uma resposta fica marcada, com o que ela pede e há quanto tempo; na chamada, uma linha vermelha mostra o nome de outra sessão que está esperando você.
- **Os limites do seu plano no topo:** quanto das suas janelas de 5 horas e semanal você já usou, lido de arquivos que já estão no seu computador.
- **No VS Code,** contadores ao vivo na barra de status e uma notificação quando uma sessão começa a esperar por você. **No terminal,** o plugin `agent-standup-band` mostra uma linha acima do seu prompt com o nome da sessão que está esperando.
- **Sessões do Codex e do Mistral Vibe também,** no mesmo quadro.
- **Sem configuração, zero tokens.** Ele só lê os arquivos de sessão que o Claude Code já grava em `~/.claude/projects`; nada sai do seu computador.

## Experimente

- **No VS Code ou no Cursor:** procure "Agent Standup" na visão de Extensões e abra a chamada pela Barra de Atividades.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`.
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

## Perguntas

**Quantas sessões devo rodar ao mesmo tempo?** A documentação não dá um número. Os limites do seu plano e a sua própria atenção são o teto real: cada sessão que para para perguntar algo espera até você olhar.

**Os worktrees isolam tudo?** Não. Eles compartilham a pasta `.git` do repositório, então branches e commits são compartilhados, e tudo o que está fora do repositório (um banco de dados, uma porta, um servidor de desenvolvimento rodando) continua sendo uma coisa só para todas as sessões.

**É diferente com a agent view?** A agent view inicia e lista sessões; o Agent Standup mostra o que elas fazem por dentro: quem trabalha em qual comando, quem espera quem e a saída real numa tela compartilhada. As duas funcionam bem juntas.
