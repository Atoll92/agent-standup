# Claude Code 알림: 작업이 끝났을 때나 당신을 기다릴 때 알려 받기
description: Claude Code가 작업을 마치거나 권한을 요청할 때 데스크톱 알림이나 소리로 알려 받는 방법: 기본 설정, macOS·Linux·Windows용 hooks, 아무것도 뜨지 않을 때의 해결책, 그리고 모든 세션을 한눈에 보는 방법.

당신이 다른 창에 있는 동안 Claude Code가 멈춰서 권한을 요청하거나 긴 작업을 끝냅니다. 아무도 알려 주지 않으면 그대로 기다리고만 있습니다. Claude Code가 알려 주는 방법은 두 가지입니다. 일부 터미널에서 설정 없이 작동하는 기본 설정, 그리고 어디서나 작동하는 hooks입니다. 이 페이지에서는 두 가지 모두와, 알림이 뜨지 않을 때 확인할 점, 그리고 여러 세션을 한꺼번에 지켜보는 방법을 소개합니다.

## 1. 기본 설정

Claude Code는 당신이 필요하고 당신이 터미널을 떠나 있는 것 같을 때 직접 데스크톱 알림을 보낼 수 있습니다. `/config`의 **Local notifications** 항목, 또는 `~/.claude/settings.json` 같은 설정 파일의 `preferredNotifChannel` 키입니다(https://code.claude.com/docs/en/settings-reference):

| 값 | 하는 일 |
|---|---|
| `auto`(기본값) | iTerm2, Ghostty, Kitty에서는 데스크톱 알림. 다른 터미널에서는 거의 또는 전혀 없음 |
| `terminal_bell` | 어떤 터미널에서든 터미널 벨을 울림 |
| `iterm2` / `iterm2_with_bell` | iTerm2 알림, 벨 포함 또는 미포함 |
| `kitty` / `ghostty` | Kitty 또는 Ghostty 알림 |
| `notifications_disabled` | 아무것도 하지 않음 |

예를 들면:

```
{ "preferredNotifChannel": "terminal_bell" }
```

알아 둘 점(https://code.claude.com/docs/en/terminal-config):

- **iTerm2**는 설정에서 "Notification Center Alerts"와 "Send escape sequence-generated alerts"를 켜야만 알림을 표시합니다.
- **Apple 터미널, VS Code 통합 터미널, Warp 및 대부분의 다른 터미널**은 이 설정으로 데스크톱 알림을 받지 못합니다. hook(다음 섹션)이나 `terminal_bell`을 사용하세요.
- **SSH로 접속한 경우**에는 Claude Code를 실행하는 컴퓨터에서 채널(`iterm2`, `kitty`, `ghostty`)을 명시적으로 설정하세요.

## 2. Hooks: 어떤 터미널, 어떤 시스템에서든 알림

Hooks는 Claude Code의 이벤트에 맞춰 당신의 명령을 실행합니다(https://code.claude.com/docs/en/hooks). 여기서 중요한 것은 두 가지입니다:

- **`Notification`**은 Claude Code가 당신의 주의를 원할 때 실행됩니다. `permission_prompt` 유형은 권한 요청이 약 6초 동안 대기했을 때, `idle_prompt` 유형은 Claude가 약 1분 전에 끝났는데 당신이 그 뒤로 아무것도 입력하지 않았을 때 실행됩니다.
- **`Stop`**은 메인 에이전트가 응답을 마칠 때마다 실행됩니다(당신이 중단했을 때는 실행되지 않습니다).

macOS에서 `~/.claude/settings.json`에 넣는 예입니다. 당신이 필요할 때 알림 하나, 끝났을 때 또 하나:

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

- **Linux:** 명령으로 `notify-send 'Claude Code' 'Claude Code needs you'`를 사용하세요(알림 데몬이 필요합니다. Debian이나 Ubuntu에서는 `libnotify-bin`을 설치하세요).
- **macOS에서 알림 대신 소리로:** `afplay /System/Library/Sounds/Glass.aiff`.
- **Windows:** 문서에 메시지 상자를 여는 PowerShell 명령이 있습니다: https://code.claude.com/docs/en/hooks-guide
- **"끝났음" 알림이 너무 많다면?** `Stop`은 당신이 보고 있을 때도 매 답변 뒤에 실행됩니다. 이것을 빼고 `Notification`만 남기세요. 그 `idle_prompt` 유형이, Claude가 끝난 지 1분이 지났는데 당신이 돌아오지 않았을 때 알려 줍니다.
- **권한 요청만 받으려면:** `""` 대신 `"matcher": "permission_prompt"`를 넣으세요.

## 알림이 오지 않나요?

- **macOS에서 `osascript`를 쓰는 경우:** 알림은 스크립트 편집기에서 옵니다. 권한이 없으면 명령이 아무 말 없이 실패합니다. System Settings → Notifications → Script Editor(시스템 설정 → 알림 → 스크립트 편집기)에서 허용하세요.
- **기본 설정으로 아무것도 뜨지 않는 경우:** 시스템 설정에서 터미널 앱 자체에 알림 전송이 허용되어 있는지 확인하세요.
- **tmux 안에서:** 기본적으로 알림은 바깥 터미널까지 전달되지 않습니다. `~/.tmux.conf`에 `set -g allow-passthrough on`을 추가하고, `tmux source-file ~/.tmux.conf`를 실행한 뒤 Claude Code를 다시 시작하세요.
- **SSH로 접속한 Linux, 컨테이너, 서버:** `notify-send`가 알림을 띄울 데스크톱이 없습니다. 대신 hook에서 메시지를 다른 곳(채팅 webhook, 휴대폰 알림 서비스)으로 보내세요.
- **VS Code 확장에서:** 세션 탭의 파란 점은 권한 요청이 대기 중이라는 뜻이고, 주황 점은 탭이 가려져 있는 동안 Claude가 작업을 마쳤다는 뜻입니다. 세션 목록은 Needs input으로 필터링할 수 있습니다(https://code.claude.com/docs/en/vs-code).

## 3. 여러 세션: 어느 세션이 당신을 필요로 하는지 한눈에

Hooks는 세션 하나에는 완벽합니다. 서로 다른 폴더에서 서너 개가 돌아가면, 똑같은 알림이 쌓여도 어느 세션이 무엇을 묻는지 알 수 없습니다. Agent Standup은 컴퓨터의 모든 Claude Code 세션을 실시간 팀 통화로 보여 주며, 당신을 필요로 하는 세션을 맨 앞에 둡니다.

![Agent Standup: 메인 에이전트는 서브에이전트를 기다리고, 다른 하나는 작업 중이며, 둘은 완료](../media/hero.jpg)

- **질문과 함께 보이는 "응답 필요".** 권한이나 질문을 기다리는 세션은 빨간색으로 표시되고, 무엇을 묻는지와 얼마나 기다렸는지가 통화, 모든 세션의 보드, VS Code 상태 표시줄에 나타납니다.
- **VS Code에서는** 워크스페이스의 세션이 당신을 기다리기 시작하면 **세션으로 이동**(Go to session) 버튼이 있는 알림이 대기마다 한 번씩 뜹니다.
- **소리로:** 에이전트가 무언가를 물으면 날카로운 이중 "딩", 팀이 작업을 마치면 부드러운 차임.
- **터미널에서:** 무료 `agent-standup-band` 플러그인이 Claude Code 프롬프트 위에 당신을 기다리는 다른 세션의 이름을 한 줄로 보여 줍니다.
- **hooks도, 설정도 없고, 토큰 사용 0.** Claude Code가 이미 `~/.claude`에 기록하는 파일을 읽기만 하며, 아무것도 컴퓨터 밖으로 나가지 않습니다. Codex와 Mistral Vibe 세션도 보여 줍니다.

## 사용해 보기

- **VS Code 또는 Cursor에서:** 확장 보기에서 "Agent Standup"을 검색한 뒤, 작업 막대(Activity Bar)에서 통화를 엽니다.
- **터미널에서, 아무것도 설치하지 않고**(Node 18 이상): `npx @double_geste/agent-standup@latest --open`.
- **Claude Code 안에서:** 프롬프트 위의 한 줄을 원하면 `/plugin install agent-standup-band --marketplace Atoll92/agent-standup`.
- **데스크톱 앱으로**(macOS, Windows, Linux): https://agent-standup.com 에서.

## 자주 묻는 질문

**알림이 왜 몇 초 늦게 오나요?** 일부러 그렇습니다. Claude Code는 권한 요청에는 약 6초, 작업을 마친 뒤에는 약 1분을 기다립니다. 이미 보고 있는 것에 대해 알림을 받지 않도록 하기 위해서입니다.

**휴대폰으로 받을 수 있나요?** hook은 명령으로 보낼 수 있는 곳이라면 어디로든 메시지를 보낼 수 있습니다. 채팅 webhook이나 푸시 알림 서비스 등입니다. Claude Code의 Remote Control에도 모바일 푸시 알림이 있습니다: https://code.claude.com/docs/en/remote-control

**Agent Standup이 hooks를 대신하나요?** 아니요, 함께 씁니다. Hooks는 이벤트 하나를 알려 주고, Agent Standup은 모든 세션이 무엇을 하고 있는지, 각 세션이 무엇을 묻는지를 한곳에서 보여 줍니다.
