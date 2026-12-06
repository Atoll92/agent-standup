# Notificações do Claude Code: quando ele termina ou está esperando você
description: Receba uma notificação no desktop ou um som quando o Claude Code termina ou precisa da sua permissão: a configuração integrada, hooks para macOS, Linux e Windows, soluções quando nada aparece e uma visão de todas as sessões.

O Claude Code para e pede uma permissão, ou termina uma tarefa longa, enquanto você está em outra janela. Se nada avisar você, ele fica lá parado. O Claude Code tem duas formas de notificar: uma configuração integrada que funciona em alguns terminais sem nenhuma preparação, e hooks que funcionam em qualquer lugar. Esta página mostra as duas, o que verificar quando as notificações não aparecem e como ficar de olho em várias sessões ao mesmo tempo.

## 1. A configuração integrada

O Claude Code pode enviar ele mesmo uma notificação no desktop quando precisa de você e você parece estar longe do terminal. É a opção **Local notifications** em `/config`, ou a chave `preferredNotifChannel` num arquivo de configuração como `~/.claude/settings.json` (https://code.claude.com/docs/en/settings-reference):

| Valor | O que faz |
|---|---|
| `auto` (padrão) | Uma notificação no desktop no iTerm2, no Ghostty e no Kitty; pouco ou nada nos outros terminais |
| `terminal_bell` | Toca o sino do terminal, em qualquer terminal |
| `iterm2` / `iterm2_with_bell` | Uma notificação do iTerm2, com ou sem o sino |
| `kitty` / `ghostty` | Uma notificação do Kitty ou do Ghostty |
| `notifications_disabled` | Nada |

Por exemplo:

```
{ "preferredNotifChannel": "terminal_bell" }
```

O que saber (https://code.claude.com/docs/en/terminal-config):

- **O iTerm2** só as mostra depois que você ativa "Notification Center Alerts" e "Send escape sequence-generated alerts" nas configurações dele.
- **O Terminal da Apple, o terminal integrado do VS Code, o Warp e a maioria dos outros** não recebem notificação no desktop por essa configuração. Use um hook (próxima seção) ou `terminal_bell`.
- **Via SSH**, defina o canal explicitamente (`iterm2`, `kitty` ou `ghostty`) na máquina que roda o Claude Code.

## 2. Hooks: uma notificação em qualquer terminal, em qualquer sistema

Hooks executam um comando seu nos eventos do Claude Code (https://code.claude.com/docs/en/hooks). Dois importam aqui:

- **`Notification`** dispara quando o Claude Code quer sua atenção. O tipo `permission_prompt` dispara quando uma permissão está esperando há cerca de seis segundos; `idle_prompt` dispara quando o Claude terminou há cerca de um minuto e você não digitou nada desde então.
- **`Stop`** dispara cada vez que o agente principal termina de responder (não quando você o interrompe).

No macOS, em `~/.claude/settings.json`, uma notificação quando ele precisa de você e outra quando termina:

```
{
  "hooks": {
    "Notification": [
      { "matcher": "", "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs you\" with title \"Claude Code\"'" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code is done\" with title \"Claude Code\"'" } ] }
    ]
  }
}
```

- **Linux:** use `notify-send 'Claude Code' 'Claude Code needs you'` como comando (ele precisa de um daemon de notificações; no Debian ou no Ubuntu, instale `libnotify-bin`).
- **Um som em vez disso, no macOS:** `afplay /System/Library/Sounds/Glass.aiff`.
- **Windows:** a documentação traz um comando do PowerShell que abre uma caixa de mensagem: https://code.claude.com/docs/en/hooks-guide
- **Notificações de "terminou" demais?** `Stop` dispara depois de cada resposta, mesmo quando você está olhando. Tire esse e mantenha `Notification`: o tipo `idle_prompt` avisa quando o Claude terminou há um minuto e você não voltou.
- **Só permissões:** coloque `"matcher": "permission_prompt"` no lugar de `""`.

## As notificações não funcionam?

- **No macOS, com `osascript`:** a notificação vem do Editor de Scripts (Script Editor). Se ele não tiver permissão, o comando falha em silêncio. Libere em Ajustes do Sistema → Notificações → Editor de Scripts.
- **A configuração integrada não mostra nada:** verifique se o próprio app do terminal tem permissão para enviar notificações nos ajustes do sistema.
- **Dentro do tmux:** por padrão, as notificações não chegam ao terminal externo. Adicione `set -g allow-passthrough on` ao `~/.tmux.conf`, rode `tmux source-file ~/.tmux.conf` e reinicie o Claude Code.
- **Linux via SSH, num contêiner ou num servidor:** o `notify-send` não tem desktop onde aparecer. Envie a mensagem para outro lugar a partir do hook (um webhook de chat, um serviço de notificações para o celular).
- **Na extensão do VS Code:** um ponto azul na aba de uma sessão significa que há uma permissão pendente, um ponto laranja que o Claude terminou enquanto a aba estava oculta; a lista de sessões pode filtrar por Needs input (https://code.claude.com/docs/en/vs-code).

## 3. Várias sessões: veja num relance qual precisa de você

Hooks são perfeitos para uma sessão. Com três ou quatro rodando em pastas diferentes, uma pilha de notificações idênticas não diz qual sessão pede o quê. O Agent Standup mostra cada sessão do Claude Code do seu computador como uma chamada de equipe ao vivo, com as que precisam de você primeiro.

![Agent Standup: o agente principal espera um subagente, outro trabalha, dois terminaram](../media/hero.jpg)

- **"Precisa de você", com a pergunta.** Uma sessão esperando uma permissão ou uma resposta fica marcada em vermelho, com o que ela pede e há quanto tempo, na chamada, no quadro de todas as sessões e na barra de status do VS Code.
- **No VS Code**, uma notificação quando uma sessão do seu workspace começa a esperar por você, com **Go to session**, uma vez por espera.
- **Pelo som:** um duplo ding agudo quando um agente pergunta algo a você, um sino suave quando a equipe termina.
- **No terminal:** o plugin gratuito `agent-standup-band` adiciona uma linha acima do prompt do Claude Code com o nome da outra sessão que está esperando você.
- **Sem hooks, sem configuração, zero tokens.** Ele só lê os arquivos que o Claude Code já grava em `~/.claude`, e nada sai do seu computador. Ele também mostra sessões do Codex e do Mistral Vibe.

## Experimente

- **No VS Code ou no Cursor:** procure "Agent Standup" na visão de Extensões e abra a chamada pela Barra de Atividades.
- **Num terminal, sem instalar nada** (Node 18 ou mais recente): `npx @double_geste/agent-standup@latest --open`.
- **Dentro do Claude Code:** `/plugin install agent-standup-band --marketplace Atoll92/agent-standup` para a linha acima do prompt.
- **Como app desktop** para macOS, Windows e Linux, em https://agent-standup.com

## Perguntas

**Por que a notificação chega alguns segundos atrasada?** De propósito: o Claude Code espera cerca de seis segundos numa permissão, e cerca de um minuto depois de terminar, para que você não seja notificado de algo que já está vendo.

**Posso receber no celular?** Um hook pode enviar a mensagem para qualquer lugar que um comando alcance: um webhook de chat ou um serviço de notificações push. O Remote Control do Claude Code também tem notificações push no celular: https://code.claude.com/docs/en/remote-control

**O Agent Standup substitui os hooks?** Não, eles funcionam juntos. Os hooks avisam sobre um evento; o Agent Standup mostra o que todas as suas sessões estão fazendo, e o que cada uma pede, num só lugar.
