# Ferramentas para monitorar agentes do Claude Code, comparadas
description: agent view do Claude Code, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage…: quais observam, quais executam, quais medem o custo.

Assim que você roda mais de uma sessão do Claude Code, o difícil é saber qual está trabalhando, qual está travada e qual está esperando sua resposta há vinte minutos. Muitas ferramentas ajudam hoje, mas fazem coisas bem diferentes. A maioria **inicia e controla** seus agentes (no tmux, em worktrees do git ou em contêineres). Algumas só **observam** as sessões que você mesmo iniciou. Outras acompanham **uso e custo**, não o status. Esta página as organiza pelo que realmente fazem, em dezembro de 2026, com base na documentação de cada projeto.

Aviso: esta página é escrita pelos criadores do Agent Standup, que é uma das ferramentas abaixo. Tentamos descrever cada ferramenta, incluindo a nossa, como a própria documentação dela faz.

## Num relance

| Ferramenta | O que faz | Inicia agentes? | Agentes | Formato | Preço |
|---|---|---|---|---|---|
| agent view do Claude Code | Lista integrada de sessões em segundo plano: precisa de resposta, trabalhando, concluída, com falha | Sim | Claude Code | Terminal | Incluído |
| Agent Standup | Cada sessão como uma chamada de vídeo ao vivo: quem trabalha, quem espera quem, quem precisa de você | Não, só observa | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, terminal, app desktop | Grátis, MIT |
| Claude Squad | Roda vários agentes, cada um no tmux e no seu próprio worktree | Sim | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | Terminal (tmux) | Grátis, AGPL-3.0 |
| CCManager | Gerenciador de sessões entre worktrees, com os estados ocupado / esperando / ocioso | Sim | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor e outros | Terminal | Grátis, MIT |
| Agent Deck | Sessões baseadas em tmux com os estados trabalhando / esperando / concluído e uma visão de custos | Sim | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | Terminal e web | Grátis, MIT |
| Conductor | App para Mac de agentes em paralelo em espaços isolados, com revisão de diffs | Sim | Claude Code, Codex, Cursor, OpenCode e outros | App macOS | Plano gratuito e planos pagos |
| Nimbalyst (antigo Crystal) | Espaço de trabalho com um kanban de sessões: ativas, esperando, concluídas | Sim | Claude Code, Codex | Desktop e iOS | Grátis para uso individual |
| Vibe Kanban | Kanban de tarefas que os agentes executam, com diffs e prévias | Sim | Claude Code, Codex, Gemini, Copilot, Amp e outros | App web local | Grátis, Apache-2.0 |
| opcode (antigo Claudia) | Interface desktop para o Claude Code: projetos, sessões, uso | Sim | Claude Code | App desktop | Grátis, AGPL-3.0 |
| CloudCLI (Claude Code UI) | Interface web que encontra suas sessões e deixa você conversar com elas | Sim | Claude Code, Codex, Cursor CLI, OpenCode | Web, funciona no celular | Grátis auto-hospedado, nuvem paga |
| Happy | Cliente mobile que envolve as CLIs, com notificações push | Sim | Claude Code, Codex e outros | iOS, Android, web | Grátis, MIT |
| ccusage | Relatórios de uso e custo a partir de arquivos locais, blocos de 5 horas ao vivo | Não, só observa | Claude Code, Codex e muitos outros | Terminal | Grátis, MIT |
| Claude Code Usage Monitor | Tokens, custo e ritmo de consumo ao vivo em relação ao limite do seu plano | Não, só observa | Claude Code | Terminal | Grátis, MIT |

## Integrado ao Claude Code

**Agent view** (a visão de agentes, `claude agents`, em research preview: https://code.claude.com/docs/en/agent-view) lista as sessões em segundo plano que você dispara com `claude --bg` ou `/bg`, agrupadas em precisa de resposta, trabalhando, concluída e com falha. Você pode dar uma olhada na saída de uma sessão, ela mostra na aba do terminal quantas sessões aguardam resposta e tem `--json` para barras de status. Ela cobre as sessões do Claude Code iniciadas por ela.

**Remote Control** (https://code.claude.com/docs/en/remote-control) permite continuar uma sessão local pelo claude.ai ou pelo app mobile do Claude, nos planos pagos.

**Os hooks** podem enviar uma notificação no desktop ou um som quando uma sessão termina ou pede uma permissão: veja nosso guia de [notificações do Claude Code](https://agent-standup.com/claude-code-notifications/).

## Ferramentas que só observam

Elas leem os arquivos que seus agentes já gravam e nunca iniciam, param ou dão instruções a um agente. Funcionam com sessões iniciadas em qualquer lugar: um terminal, o VS Code, o app desktop.

- **Agent Standup** (https://agent-standup.com) mostra cada sessão do computador como uma chamada de equipe ao vivo com personagens desenhados: o agente principal e cada subagente, quem está trabalhando, quem espera outro agente e quem precisa de você. Uma tela compartilhada mostra os comandos reais, a saída e as edições de arquivos; no VS Code, os contadores da barra de status ficam vermelhos quando uma sessão espera sua resposta. Ele cobre Claude Code, Codex, Mistral Vibe, a Antigravity CLI e o Cowork lado a lado, não envia nada por padrão e não gasta tokens. Ele não executa nem conduz agentes, e não é uma ferramenta de controle de custos.
- **ccusage** (https://github.com/ccusage/ccusage) mostra o uso de tokens e o custo por dia, semana, mês e sessão a partir de arquivos locais, com uma visão ao vivo do bloco de 5 horas atual e uma linha de status. Ele envia um ping anônimo por dia, que você pode desativar.
- **Claude Code Usage Monitor** (https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) mostra ao vivo no terminal os tokens, o custo e o ritmo de consumo, e prevê quando você vai atingir o limite de 5 horas.
- **CCSeva** (https://github.com/Iamshankhadeep/ccseva) coloca o uso de tokens do Claude Code na barra de menus do macOS.

## Ferramentas que rodam seus agentes por você

Elas iniciam cada agente por conta própria, geralmente no seu próprio worktree do git para que sessões em paralelo não editem os mesmos arquivos, e mostram o status deles porque são donas deles. Uma sessão que você inicia fora delas não aparece, ou aparece só em parte.

- **Claude Squad** (https://github.com/smtg-ai/claude-squad): uma interface de terminal sobre o tmux, um worktree por agente, com prévia e diff de cada um.
- **CCManager** (https://github.com/kbwo/ccmanager): um gerenciador de sessões no terminal que marca cada sessão como ocupada, esperando ou ociosa, e pode rodar um comando (um alerta no desktop, por exemplo) quando um estado muda.
- **Agent Deck** (https://github.com/asheshgoplani/agent-deck): baseado em tmux, com os estados trabalhando, esperando e concluído, um painel de custos e uma visão web.
- **Conductor** (https://conductor.build): um app para Mac de código fechado que roda agentes em espaços isolados e deixa você revisar e fazer merge dos diffs deles.
- **Nimbalyst** (https://nimbalyst.com), o sucessor do Crystal: um espaço de trabalho desktop com um kanban de sessões e um app para iOS.
- **Vibe Kanban** (https://github.com/BloopAI/vibe-kanban): tarefas num quadro, cada uma executada por um agente no seu próprio espaço. A empresa por trás dele fechou em abril de 2026; o projeto continua como código aberto mantido pela comunidade.
- **opcode** (https://github.com/winfunc/opcode), antigo Claudia: um app desktop para navegar por projetos e sessões do Claude Code, rodar agentes personalizados e ver o uso.
- **CloudCLI** (https://github.com/siteboon/claudecodeui): uma interface web, usável no celular, que descobre suas sessões e deixa você conversar com elas, navegar pelos arquivos e abrir um shell.
- **Happy** (https://github.com/slopus/happy): inicie sessões com `happy claude` e acompanhe pelo celular, com criptografia de ponta a ponta e notificações push.

## Qual combina com você

- **Você quer que o Claude Code gerencie o trabalho em segundo plano por você:** comece pela agent view integrada.
- **Você quer agentes em paralelo em worktrees separados, já configurados para você:** Claude Squad ou CCManager no terminal, Conductor ou Nimbalyst como app.
- **Você já roda suas sessões do seu jeito e quer ver todas, ao vivo, em qualquer ferramenta:** Agent Standup.
- **Você quer saber quanto custa e quando vai atingir seu limite:** ccusage ou Claude Code Usage Monitor.
- **Você está longe da sua mesa:** Remote Control ou Happy.

Observadores e gerenciadores combinam bem: o Agent Standup lê as sessões que um gerenciador inicia como qualquer outra, já que são sessões comuns do Claude Code ou do Codex no mesmo computador.

## Experimente o Agent Standup

- **No VS Code ou no Cursor:** procure "Agent Standup" na visão de Extensões e abra a chamada pela Barra de Atividades.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`. Ele abre no seu navegador, com uma demo se você ainda não tiver nenhuma sessão.
- **Como app desktop** para macOS, Windows e Linux, em https://github.com/Atoll92/agent-standup/releases/latest

## Perguntas

**Existe um painel para todas as minhas sessões do Claude Code?** A agent view do Claude Code lista as sessões em segundo plano que ela iniciou. Para ver cada sessão do computador, incluindo as iniciadas num terminal ou no VS Code, e as sessões do Codex ou do Mistral Vibe ao lado, use um observador como o Agent Standup.

**Como sei quando uma sessão do Claude Code está me esperando?** Um hook Notification dá um alerta no desktop, a agent view agrupa as sessões que precisam de resposta e o Agent Standup chama você, com um contador na barra de status do VS Code que fica vermelho. Nosso [guia de notificações](https://agent-standup.com/claude-code-notifications/) tem o hook para copiar.

**Essas ferramentas gastam tokens?** Os observadores acima leem arquivos locais e não gastam nenhum. Os gerenciadores rodam os agentes eles mesmos, então o uso dos próprios agentes conta normalmente.
