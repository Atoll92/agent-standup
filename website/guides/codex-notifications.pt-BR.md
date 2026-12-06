# Notificações do Codex: saiba quando o Codex terminou ou precisa de você
description: Seja avisado quando a CLI do Codex termina um turno ou espera sua aprovação: tui.notifications, o programa notify (com um script para copiar) e uma visão de todas as sessões do Codex.

O Codex pode trabalhar por minutos numa só tarefa. Você muda para outra janela e aí, ou volta para conferir vezes demais, ou volta muito depois de ele ter parado para perguntar algo. O Codex tem duas configurações para isso, e elas cobrem casos diferentes. Esta página mostra as duas, com um script que você pode copiar, e um jeito de acompanhar todas as sessões do Codex de uma vez sem configurar nada.

## 1. As notificações integradas do terminal

A CLI do Codex pode notificar você ela mesma, a partir do terminal onde roda. Em `~/.codex/config.toml`:

```
[tui]
notifications = true
```

Três chaves controlam isso, segundo a referência oficial de configuração (https://developers.openai.com/codex/config-reference):

- **`tui.notifications`**: `true` para ativá-las, ou uma lista para manter só alguns eventos, por exemplo `["agent-turn-complete", "approval-requested"]`: o fim de um turno e um comando esperando sua aprovação.
- **`tui.notification_method`**: `auto` (o padrão), `osc9` ou `bel`. Em `auto`, o Codex envia uma sequência OSC 9 quando seu terminal parece suportá-la, que alguns terminais mostram como notificação no desktop, e senão toca o sino do terminal.
- **`tui.notification_condition`**: `unfocused` (o padrão: só quando o terminal não está em primeiro plano) ou `always`.

Se nada aparecer, seu terminal provavelmente ignora o OSC 9, ou o sino está mudo: tente `notification_method = "bel"` e ative a opção de sino ou de "sino visual" do seu terminal.

## 2. Seu próprio programa, com `notify`

Para uma notificação de verdade no desktop em qualquer terminal, um som ou uma mensagem para o seu celular ou um chat, o Codex pode executar um programa seu. No `~/.codex/config.toml` do usuário (o Codex ignora `notify` no `.codex/config.toml` de um projeto):

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

O Codex o executa com um argumento: um objeto JSON com `type`, `thread-id`, `turn-id`, `cwd`, `input-messages` e `last-assistant-message` (https://developers.openai.com/codex/config-advanced). Hoje o `notify` só dispara em `agent-turn-complete`, o fim de um turno, não quando um comando espera sua aprovação: para isso, use o `tui.notifications` acima.

Um pequeno script para macOS e Linux, sem nada para instalar num Mac (ele usa `osascript`; no Linux, `notify-send`):

```
#!/usr/bin/env python3
import json, platform, subprocess, sys

event = json.loads(sys.argv[1])
if event.get("type") != "agent-turn-complete":
    sys.exit(0)
title = "Codex is done"
text = (event.get("last-assistant-message") or "Turn complete")[:180]

if platform.system() == "Darwin":
    subprocess.run(["osascript", "-e", "on run argv",
                    "-e", "display notification (item 1 of argv) with title (item 2 of argv)",
                    "-e", "end run", text, title])
else:
    subprocess.run(["notify-send", title, text])
```

No macOS, na primeira vez a notificação vem do "Script Editor" (Editor de Scripts): libere em Ajustes do Sistema → Notificações se ela não aparecer. A página oficial traz a mesma ideia com `terminal-notifier`, em Python, TypeScript, Go e outras linguagens.

## 3. Todas as sessões do Codex de uma vez, sem configurar nada

As notificações falam de uma sessão por vez. Se você roda várias sessões do Codex, ou o Codex ao lado do Claude Code, o Agent Standup mostra todas juntas como uma chamada de equipe ao vivo: quem está trabalhando (e em qual comando), de quem o turno acabou e a saída real do que cada agente executou.

![Agent Standup mostrando uma sessão do Codex: o agente compartilha a tela com o teste que falha e a correção](../media/codex-poster.jpg)

- **Nada para configurar.** Ele lê os arquivos que o Codex já grava em `~/.codex/sessions` (CLI e app desktop, sessões comprimidas incluídas) e nunca grava ali. Sem hooks, sem mudar o `config.toml`, zero tokens.
- **Um quadro com todas as sessões**, ordenadas pelo que está esperando você primeiro, entre Codex, Claude Code e Mistral Vibe.
- **No VS Code**, contadores ao vivo na barra de status para a pasta que você tem aberta, e um sino suave quando a equipe trabalhou por um tempo e ficou em silêncio.
- **Limite honesto:** um comando do Codex esperando sua aprovação ainda não aparece como "precisa de você" (aparece para sessões do Claude Code e do Mistral Vibe). Mantenha o `tui.notifications` ativado para as aprovações.

## Experimente

- **No VS Code ou no Cursor:** procure "Agent Standup" na visão de Extensões e abra a chamada pela Barra de Atividades.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente; Node 22.15+ para ler as sessões comprimidas do Codex): `npx @double_geste/agent-standup@latest --open`.
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

## Perguntas

**Preciso das duas configurações?** O `tui.notifications` basta se você trabalha num terminal que mostra notificações OSC 9. Adicione o `notify` para todo o resto: um som, seu celular, um canal de chat ou uma notificação que não dependa do terminal.

**Por que nada acontece quando o terminal está em primeiro plano?** O `tui.notification_condition` tem `unfocused` como padrão. Defina como `"always"` para ser notificado mesmo assim.

**O Agent Standup envia minhas sessões para algum lugar?** Não. Ele as lê no seu computador e as mostra ali mesmo. Veja a página de privacidade: https://agent-standup.com/privacy/
