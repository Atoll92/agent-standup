# Claude Code 에이전트 모니터링 도구 비교
description: Claude Code agent view, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage 등: 어떤 도구가 세션을 지켜보고, 어떤 도구가 직접 실행하고, 어떤 도구가 비용을 추적하는지, 그리고 내게 맞는 건 무엇인지.

Claude Code 세션을 둘 이상 돌리기 시작하면, 어느 세션이 작업 중이고 어느 세션이 막혀 있으며 어느 세션이 20분째 당신의 답을 기다리고 있는지 알기가 어려워집니다. 이제 도움이 되는 도구가 많지만, 하는 일은 서로 아주 다릅니다. 대부분은 에이전트를 **직접 실행하고 조작**합니다(tmux, git worktree, 컨테이너 안에서). 몇몇은 당신이 직접 시작한 세션을 **지켜보기만** 합니다. 또 다른 도구는 상태가 아니라 **사용량과 비용**을 추적합니다. 이 페이지는 2026년 12월 기준으로, 각 프로젝트의 공식 문서를 바탕으로 도구들이 실제로 하는 일에 따라 분류합니다.

밝혀 둡니다: 이 페이지는 아래 도구 중 하나인 Agent Standup을 만든 사람들이 썼습니다. 우리 도구를 포함해 모든 도구를 각자의 문서가 설명하는 대로 소개하려고 노력했습니다.

## 한눈에 보기

| 도구 | 하는 일 | 에이전트를 시작하나? | 에이전트 | 형태 | 가격 |
|---|---|---|---|---|---|
| Claude Code agent view | 백그라운드 세션의 내장 목록: 입력 필요, 작업 중, 완료, 실패 | 예 | Claude Code | 터미널 | 기본 포함 |
| Agent Standup | 모든 세션을 실시간 영상 통화로: 누가 작업 중인지, 누가 누구를 기다리는지, 누가 당신을 필요로 하는지 | 아니요, 지켜보기만 | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, 터미널, 데스크톱 앱 | 무료, MIT |
| Claude Squad | 여러 에이전트를 각각 tmux와 자체 worktree에서 실행 | 예 | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | 터미널 (tmux) | 무료, AGPL-3.0 |
| CCManager | 여러 worktree에 걸친 세션 관리자, busy / waiting / idle 상태 표시 | 예 | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor 등 | 터미널 | 무료, MIT |
| Agent Deck | working / waiting / done 상태와 비용 보기를 갖춘 tmux 기반 세션 | 예 | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | 터미널과 웹 | 무료, MIT |
| Conductor | 격리된 워크스페이스에서 병렬 에이전트를 돌리는 Mac 앱, diff 리뷰 포함 | 예 | Claude Code, Codex, Cursor, OpenCode 등 | macOS 앱 | 무료 등급과 유료 요금제 |
| Nimbalyst (구 Crystal) | 세션 칸반이 있는 워크스페이스: 진행 중, 대기 중, 완료 | 예 | Claude Code, Codex | 데스크톱과 iOS | 개인은 무료 |
| Vibe Kanban | 에이전트가 실행하는 작업의 칸반, diff와 미리보기 포함 | 예 | Claude Code, Codex, Gemini, Copilot, Amp 등 | 로컬 웹 앱 | 무료, Apache-2.0 |
| opcode (구 Claudia) | Claude Code용 데스크톱 GUI: 프로젝트, 세션, 사용량 | 예 | Claude Code | 데스크톱 앱 | 무료, AGPL-3.0 |
| CloudCLI (Claude Code UI) | 세션을 찾아 주고 그 세션과 대화하게 해 주는 웹 UI | 예 | Claude Code, Codex, Cursor CLI, OpenCode | 웹, 휴대폰 지원 | 셀프 호스팅 무료, 클라우드 유료 |
| Happy | CLI를 감싸는 모바일 클라이언트, 푸시 알림 포함 | 예 | Claude Code, Codex 등 | iOS, Android, 웹 | 무료, MIT |
| ccusage | 로컬 파일 기반 사용량·비용 보고서, 실시간 5시간 블록 | 아니요, 지켜보기만 | Claude Code, Codex 외 다수 | 터미널 | 무료, MIT |
| Claude Code Usage Monitor | 요금제 한도 대비 토큰, 비용, 소모 속도를 실시간으로 | 아니요, 지켜보기만 | Claude Code | 터미널 | 무료, MIT |

## Claude Code에 내장된 기능

**Agent view**(`claude agents`, 리서치 프리뷰: https://code.claude.com/docs/en/agent-view)는 `claude --bg`나 `/bg`로 보낸 백그라운드 세션을 입력 필요, 작업 중, 완료, 실패로 묶어 보여 줍니다. 세션의 출력을 잠깐 들여다볼 수 있고, 입력을 기다리는 세션 수를 터미널 탭에 표시하며, 상태 표시줄용 `--json`도 있습니다. 이를 통해 시작한 Claude Code 세션을 다룹니다.

**Remote Control**(https://code.claude.com/docs/en/remote-control)을 쓰면 유료 요금제에서 로컬 세션을 claude.ai나 Claude 모바일 앱에서 이어갈 수 있습니다.

**Hooks**는 세션이 끝나거나 권한을 요청할 때 데스크톱 알림이나 소리를 보내 줄 수 있습니다. [Claude Code 알림](https://agent-standup.com/claude-code-notifications/) 가이드를 참고하세요.

## 지켜보기만 하는 도구

이 도구들은 에이전트가 이미 기록하고 있는 파일을 읽을 뿐, 에이전트를 시작하거나 멈추거나 프롬프트를 보내지 않습니다. 터미널, VS Code, 데스크톱 앱 등 어디서 시작한 세션이든 작동합니다.

- **Agent Standup**(https://agent-standup.com)은 컴퓨터의 모든 세션을 그려진 캐릭터가 등장하는 실시간 팀 통화로 보여 줍니다. 메인 에이전트와 각 서브에이전트, 누가 작업 중인지, 누가 다른 에이전트를 기다리는지, 누가 당신을 필요로 하는지가 보입니다. 공유 화면에는 실제 명령, 출력, 파일 수정이 나오고, VS Code에서는 세션이 당신의 답을 기다릴 때 상태 표시줄의 카운터가 빨간색으로 바뀝니다. Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork를 나란히 다루며, 기본적으로 아무것도 보내지 않고 토큰도 쓰지 않습니다. 에이전트를 실행하거나 조종하지 않으며, 비용 추적 도구도 아닙니다.
- **ccusage**(https://github.com/ccusage/ccusage)는 로컬 파일에서 일·주·월·세션별 토큰 사용량과 비용을 보고하고, 현재 5시간 블록의 실시간 보기와 상태 줄을 제공합니다. 하루에 한 번 익명 핑을 보내며, 끌 수 있습니다.
- **Claude Code Usage Monitor**(https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor)는 토큰, 비용, 소모 속도를 터미널에 실시간으로 보여 주고, 언제 5시간 한도에 닿을지 예측합니다.
- **CCSeva**(https://github.com/Iamshankhadeep/ccseva)는 Claude Code 토큰 사용량을 macOS 메뉴 막대에 표시합니다.

## 에이전트를 대신 실행해 주는 도구

이 도구들은 각 에이전트를 직접 시작합니다. 보통 병렬 세션이 같은 파일을 수정하지 않도록 각자의 git worktree에서 실행하고, 세션을 직접 관리하기 때문에 상태를 보여 줄 수 있습니다. 도구 밖에서 시작한 세션은 나타나지 않거나 일부만 나타납니다.

- **Claude Squad**(https://github.com/smtg-ai/claude-squad): tmux 위의 터미널 UI. 에이전트마다 worktree 하나, 각각의 미리보기와 diff.
- **CCManager**(https://github.com/kbwo/ccmanager): 각 세션을 busy, waiting, idle로 표시하는 터미널 세션 관리자. 상태가 바뀔 때 명령(예: 데스크톱 알림)을 실행할 수 있습니다.
- **Agent Deck**(https://github.com/asheshgoplani/agent-deck): tmux 기반, working, waiting, done 상태와 비용 대시보드, 웹 보기.
- **Conductor**(https://conductor.build): 격리된 워크스페이스에서 에이전트를 실행하고 그 diff를 리뷰하고 머지하게 해 주는 클로즈드 소스 Mac 앱.
- **Nimbalyst**(https://nimbalyst.com), Crystal의 후속작: 세션 칸반이 있는 데스크톱 워크스페이스와 iOS 앱.
- **Vibe Kanban**(https://github.com/BloopAI/vibe-kanban): 보드 위의 작업을 각각 에이전트가 자체 워크스페이스에서 실행합니다. 만든 회사는 2026년 4월에 문을 닫았고, 프로젝트는 커뮤니티가 관리하는 오픈 소스로 이어지고 있습니다.
- **opcode**(https://github.com/winfunc/opcode), 구 Claudia: Claude Code 프로젝트와 세션을 둘러보고, 커스텀 에이전트를 실행하고, 사용량을 보는 데스크톱 앱.
- **CloudCLI**(https://github.com/siteboon/claudecodeui): 휴대폰에서도 쓸 수 있는 웹 UI. 세션을 찾아 주고, 세션과 대화하고, 파일을 둘러보고, 셸을 열 수 있습니다.
- **Happy**(https://github.com/slopus/happy): `happy claude`로 세션을 시작하고 휴대폰에서 따라갑니다. 종단 간 암호화, 푸시 알림 포함.

## 어떤 도구가 맞을까

- **Claude Code가 백그라운드 작업을 대신 관리해 주길 원한다면:** 내장 agent view부터 시작하세요.
- **별도 worktree에서 병렬 에이전트를, 설정까지 알아서 해 주길 원한다면:** 터미널에서는 Claude Squad나 CCManager, 앱으로는 Conductor나 Nimbalyst.
- **이미 내 방식대로 세션을 돌리고 있고, 도구를 가리지 않고 모두 실시간으로 보고 싶다면:** Agent Standup.
- **비용이 얼마인지, 언제 한도에 닿는지 알고 싶다면:** ccusage나 Claude Code Usage Monitor.
- **자리를 비웠을 때:** Remote Control이나 Happy.

지켜보는 도구와 관리하는 도구는 함께 쓰기 좋습니다. 관리 도구가 시작한 세션도 같은 컴퓨터의 평범한 Claude Code나 Codex 세션이므로, Agent Standup은 다른 세션과 똑같이 읽습니다.

## Agent Standup 써 보기

- **VS Code나 Cursor에서:** 확장 보기에서 "Agent Standup"을 검색한 뒤, 활동 표시줄에서 통화를 여세요.
- **터미널에서, 아무것도 설치하지 않고**(Node 18 이상): `npx @double_geste/agent-standup@latest --open`. 브라우저에서 열리며, 아직 세션이 없으면 데모가 나옵니다.
- **데스크톱 앱으로** macOS, Windows, Linux용, https://github.com/Atoll92/agent-standup/releases/latest 에서 받을 수 있습니다.

## 자주 묻는 질문

**모든 Claude Code 세션을 보는 대시보드가 있나요?** Claude Code의 agent view는 자신이 시작한 백그라운드 세션을 보여 줍니다. 터미널이나 VS Code에서 시작한 세션까지 포함해 컴퓨터의 모든 세션을, 그리고 그 옆에 Codex나 Mistral Vibe 세션까지 보려면 Agent Standup 같은 지켜보는 도구를 쓰세요.

**Claude Code 세션이 나를 기다리는지 어떻게 알 수 있나요?** Notification hook은 데스크톱 알림을 보내 주고, agent view는 입력이 필요한 세션을 묶어 보여 주며, Agent Standup은 당신을 통화로 부르고 VS Code 상태 표시줄의 카운터를 빨간색으로 바꿉니다. 복사해 쓸 수 있는 hook은 [알림 가이드](https://agent-standup.com/claude-code-notifications/)에 있습니다.

**이 도구들은 토큰을 쓰나요?** 위의 지켜보는 도구들은 로컬 파일을 읽을 뿐이라 토큰을 쓰지 않습니다. 관리 도구는 에이전트를 직접 실행하므로, 에이전트 자체의 사용량은 평소대로 계산됩니다.
