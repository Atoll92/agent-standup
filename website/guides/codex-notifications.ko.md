# Codex 알림: Codex가 끝났을 때나 당신이 필요할 때 알기
description: Codex CLI가 턴을 마치거나 당신의 승인을 기다릴 때 알림 받기: tui.notifications, notify 프로그램(복사해 쓸 스크립트 포함), 그리고 모든 Codex 세션을 한눈에 보는 방법.

Codex는 작업 하나에 몇 분씩 매달릴 수 있습니다. 다른 창으로 넘어가면, 너무 자주 확인하러 돌아오거나, Codex가 무언가를 물으려고 멈춘 지 한참 지나서야 돌아오게 됩니다. Codex에는 이를 위한 설정이 두 가지 있고, 각각 다른 경우를 다룹니다. 이 페이지에서는 복사해 쓸 수 있는 스크립트와 함께 두 가지를 모두 소개하고, 아무것도 설정하지 않고 모든 Codex 세션을 한꺼번에 지켜보는 방법도 알려 드립니다.

## 1. 기본 터미널 알림

Codex CLI는 실행 중인 터미널에서 직접 알림을 보낼 수 있습니다. `~/.codex/config.toml`에:

```
[tui]
notifications = true
```

공식 설정 레퍼런스(https://developers.openai.com/codex/config-reference)에 따르면 이를 제어하는 키는 세 가지입니다:

- **`tui.notifications`**: `true`로 켜거나, 일부 이벤트만 받으려면 목록으로 지정합니다. 예를 들어 `["agent-turn-complete", "approval-requested"]`는 턴의 끝과, 당신의 승인을 기다리는 명령입니다.
- **`tui.notification_method`**: `auto`(기본값), `osc9`, `bel`. `auto`에서는 터미널이 지원하는 것 같으면 Codex가 OSC 9 시퀀스를 보내고(일부 터미널은 이를 데스크톱 알림으로 표시합니다), 그렇지 않으면 터미널 벨을 울립니다.
- **`tui.notification_condition`**: `unfocused`(기본값: 터미널이 앞에 있지 않을 때만) 또는 `always`.

아무것도 뜨지 않는다면, 아마 터미널이 OSC 9를 무시하거나 벨이 무음으로 되어 있을 것입니다. `notification_method = "bel"`을 시도하고, 터미널의 벨 또는 "시각적 벨" 설정을 켜세요.

## 2. `notify`로 내 프로그램 실행하기

어떤 터미널에서든 진짜 데스크톱 알림을 띄우거나, 소리를 내거나, 휴대폰이나 채팅으로 메시지를 보내고 싶다면 Codex가 당신의 프로그램을 실행하게 할 수 있습니다. 사용자 수준의 `~/.codex/config.toml`에 넣으세요(프로젝트 자체의 `.codex/config.toml`에 있는 `notify`는 Codex가 무시합니다):

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex는 이 프로그램을 인수 하나와 함께 실행합니다. `type`, `thread-id`, `turn-id`, `cwd`, `input-messages`, `last-assistant-message`를 가진 JSON 객체입니다(https://developers.openai.com/codex/config-advanced). 현재 `notify`는 턴의 끝인 `agent-turn-complete`에서만 실행되고, 명령이 당신의 승인을 기다릴 때는 실행되지 않습니다. 그 경우에는 위의 `tui.notifications`를 사용하세요.

macOS와 Linux용 작은 스크립트입니다. Mac에서는 설치할 것이 없습니다(`osascript`를 사용하고, Linux에서는 `notify-send`를 사용합니다):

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

macOS에서는 처음에 알림이 "Script Editor"(스크립트 편집기)에서 옵니다. 알림이 보이지 않으면 System Settings → Notifications(시스템 설정 → 알림)에서 허용하세요. 공식 페이지에는 같은 방식으로 `terminal-notifier`를 쓰는 예가 Python, TypeScript, Go 등으로 나와 있습니다.

## 3. 모든 Codex 세션을 한 번에, 설정 없이

알림은 한 번에 세션 하나만 알려 줍니다. Codex 세션을 여러 개 돌리거나 Codex와 Claude Code를 함께 쓴다면, Agent Standup이 이 모두를 실시간 팀 통화로 한데 보여 줍니다. 누가 작업 중인지(어떤 명령을 실행 중인지), 누구의 턴이 끝났는지, 그리고 각 에이전트가 실행한 것의 실제 출력까지.

![Codex 세션을 보여 주는 Agent Standup: 에이전트가 실패한 테스트와 수정 사항을 화면 공유하고 있음](../media/codex-poster.jpg)

- **설정할 것이 없습니다.** Codex가 이미 `~/.codex/sessions`에 기록하는 파일(CLI와 데스크톱 앱, 압축된 세션 포함)을 읽기만 하며, 그곳에 절대 쓰지 않습니다. hooks도, `config.toml` 수정도 필요 없고, 토큰 사용은 0입니다.
- **모든 세션의 보드**. Codex, Claude Code, Mistral Vibe를 아울러, 당신을 기다리는 것부터 정렬됩니다.
- **VS Code에서는** 열려 있는 폴더의 실시간 개수가 상태 표시줄에 표시되고, 팀이 한동안 작업하다 조용해지면 부드러운 차임이 울립니다.
- **솔직한 한계:** 당신의 승인을 기다리는 Codex 명령은 아직 "응답 필요"로 표시되지 않습니다(Claude Code와 Mistral Vibe 세션에서는 표시됩니다). 승인을 위해서는 `tui.notifications`를 켜 두세요.

## 사용해 보기

- **VS Code 또는 Cursor에서:** 확장 보기에서 "Agent Standup"을 검색한 뒤, 작업 막대(Activity Bar)에서 통화를 엽니다.
- **터미널에서, 아무것도 설치하지 않고**(Node 18 이상, Codex의 압축된 세션을 읽으려면 Node 22.15 이상): `npx @double_geste/agent-standup@latest --open`.
- **데스크톱 앱으로**(macOS, Windows, Linux): https://agent-standup.com 에서.

## 자주 묻는 질문

**두 설정이 모두 필요한가요?** OSC 9 알림을 표시하는 터미널에서 작업한다면 `tui.notifications`만으로 충분합니다. 소리, 휴대폰, 채팅 채널, 터미널에 의존하지 않는 알림 등 그 밖의 것을 원하면 `notify`를 추가하세요.

**터미널이 앞에 있을 때는 왜 아무 일도 일어나지 않나요?** `tui.notification_condition`의 기본값이 `unfocused`이기 때문입니다. 그때도 알림을 받으려면 `"always"`로 설정하세요.

**Agent Standup이 내 세션을 어딘가로 보내나요?** 아니요. 당신의 컴퓨터에서 읽고, 그곳에서 보여 줍니다. 개인정보 처리 방침 페이지를 참고하세요: https://agent-standup.com/privacy/
