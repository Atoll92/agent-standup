# 여러 Claude Code 세션을 병렬로 실행하기
description: 여러 Claude Code 세션을 서로 부딪히지 않게 동시에 실행하는 방법(worktree, 백그라운드 세션, 에이전트 팀)과 어느 세션이 당신을 필요로 하는지 확인하는 방법.

Claude Code 세션 하나도 빠릅니다. 서너 개를 동시에 돌리면 더 빠르죠. 다만 그중 둘이 같은 파일을 수정하고, 하나는 20분째 권한을 기다리는데 당신은 눈치채지 못하고, 점심때쯤 사용량 한도가 바닥나기 전까지의 이야기입니다. 이 페이지는 세션을 나란히 실행하기 위해 Claude Code가 제공하는 기능을 공식 문서에서 모아 정리하고, 그 모두를 놓치지 않고 파악하는 방법을 소개합니다.

## 1. 세션마다 코드 사본을 따로 주기: worktree

같은 폴더의 두 세션은 같은 파일을 수정하며, Claude Code에는 이를 막는 잠금이 없습니다. 문서가 제시하는 답은 세션마다 git worktree를 하나씩 쓰는 것입니다. 같은 저장소를 별도의 브랜치에서 따로 체크아웃한 것입니다(https://code.claude.com/docs/en/worktrees).

```
claude --worktree feature-auth
```

- **`--worktree <name>`**(또는 `-w`)은 저장소 루트에 `.claude/worktrees/<name>/`을 만들고, 새 브랜치 `worktree-<name>`에서 세션을 시작합니다. 이름을 주지 않으면 Claude Code가 이름을 지어 줍니다. 저장소에는 커밋이 하나 이상 있어야 합니다.
- **풀 리퀘스트를 리뷰하려면:** `claude --worktree "#1234"`(따옴표는 그대로 두세요).
- **`.env`와 그 밖의 추적되지 않는 파일**은 새 worktree에 들어 있지 않습니다. 루트의 `.worktreeinclude` 파일(`.gitignore`와 같은 문법)에 적어 두면 복사됩니다.
- **정리:** worktree에 변경 사항이 없는 세션을 나가면 worktree가 브랜치와 함께 삭제됩니다. 변경 사항이 있으면 Claude Code가 유지할지 묻습니다.
- **직접 하는** 전통적인 방법도 됩니다: `git worktree add ../project-feature-a -b feature-a`, 그다음 `cd ../project-feature-a && claude`.

## 2. 세션 시작하고 전환하기

- **Agent view**(`claude agents`, Claude Code 2.1.139부터 리서치 프리뷰)는 세션을 Needs input, Working, Completed로 묶어 보여 줍니다. `claude --bg "your prompt"`는 세션을 백그라운드에서 시작하고, 세션 안에서 `/bg`를 쓰면 그 세션을 백그라운드로 보냅니다. 행에서 Enter를 누르면 다시 그 세션에 연결됩니다(https://code.claude.com/docs/en/agent-view).
- **데스크톱 앱:** 사이드바의 **+ New**(Cmd+N 또는 Ctrl+N), 전환은 Ctrl+Tab, 두 세션을 나란히 보려면 분할 보기(https://code.claude.com/docs/en/desktop).
- **VS Code:** 명령 팔레트에서 "Open in New Tab"으로 세션마다 탭 하나. 탭의 파란 점은 권한 요청이 기다리고 있다는 뜻이고, 주황 점은 탭이 가려져 있는 동안 Claude가 작업을 마쳤다는 뜻입니다(https://code.claude.com/docs/en/vs-code).
- **터미널에서는:** 세션마다 터미널 탭이나 tmux 창 하나씩, 각자 자기 worktree에서.

## 3. 세션 하나 안에서 병렬로: 서브에이전트와 에이전트 팀

항상 세션을 따로 둘 필요는 없습니다. 세션은 **서브에이전트**에게 작업을 맡길 수 있고, 서브에이전트는 병렬로 실행된 뒤 세션에 보고합니다. **에이전트 팀**은 한 걸음 더 나아갑니다. 각자 자기 컨텍스트를 가지고 서로 메시지를 주고받는 팀원들을 리드 세션이 조율합니다. 실험적 기능이며 기본적으로 꺼져 있습니다(`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`을 설정하세요). 팀원은 같은 터미널 안에, 또는 tmux나 iTerm2의 분할 창에 표시됩니다(https://code.claude.com/docs/en/agent-teams). 팀원은 별도의 worktree에 놓이지 않습니다. 문서는 팀원마다 서로 다른 파일을 맡기라고 권합니다.

## 4. 사용량 살피기

모든 세션은 같은 요금제의 사용량으로 집계됩니다. agent view 페이지에 분명히 적혀 있습니다. 에이전트 10개를 병렬로 돌리면 하나를 돌릴 때보다 대략 10배 빠르게 사용량 한도를 씁니다(https://code.claude.com/docs/en/agent-view). 세션 두세 개로 시작하고, 5시간 한도와 주간 한도를 지켜보며, 일상적인 작업에는 더 작은 모델을 쓰세요.

## 5. 세션 다시 찾기

- `claude --continue`는 현재 폴더의 가장 최근 세션을 다시 엽니다. `claude --resume`은 선택 화면을 여는데, 거기서 **Ctrl+A**를 누르면 모든 프로젝트가, **Ctrl+W**를 누르면 저장소의 모든 worktree가 보입니다(https://code.claude.com/docs/en/sessions).
- 세션을 시작할 때 `claude -n auth-refactor`로, 또는 나중에 `/rename`으로 이름을 붙이세요. 선택 화면이 훨씬 읽기 쉬워집니다.
- 같은 세션을 두 터미널에서 동시에 재개하지 마세요. 둘 다 하나의 트랜스크립트에 기록합니다. 대신 `--fork-session`으로 사본을 만드세요.

## 6. 모든 세션을 한 번에 보고, 어느 세션이 당신을 필요로 하는지 알기

이 부분은 Claude Code가 당신에게 맡겨 둔 몫입니다. 언제든 각 세션이 무엇을 하고 있고 어느 세션이 기다리고 있는지 아는 것. Agent Standup은 컴퓨터의 모든 Claude Code 세션을 어디서 시작했든(터미널, worktree, VS Code, 데스크톱 앱) 실시간 팀 통화로 보여 줍니다.

![Agent Standup: 한 세션의 에이전트들이 작업 중이고, 서로를 기다리고, 완료됨](../media/hero.jpg)

- **모든 세션의 보드**. 당신이 필요한 것부터 정렬됩니다: 응답 필요, 내 차례, 작업 중, 서브에이전트 대기 중, 유휴.
- **질문과 함께 보이는 "응답 필요".** 권한이나 질문을 기다리는 세션에는 표시가 붙고, 무엇을 묻는지와 얼마나 기다렸는지가 나옵니다. 통화에서는 당신을 기다리는 다른 세션의 이름이 빨간 줄로 표시됩니다.
- **화면 위쪽의 요금제 한도:** 5시간 창과 주간 창을 얼마나 썼는지, 이미 컴퓨터에 있는 파일에서 읽어 옵니다.
- **VS Code에서는** 상태 표시줄에 실시간 개수가 나오고, 세션이 당신을 기다리기 시작하면 알림이 뜹니다. **터미널에서는** `agent-standup-band` 플러그인이 기다리는 세션의 이름을 프롬프트 위에 한 줄로 보여 줍니다.
- **Codex와 Mistral Vibe 세션도** 같은 보드에.
- **설정 없음, 토큰 사용 0.** Claude Code가 이미 `~/.claude/projects`에 기록하는 세션 파일을 읽기만 하며, 아무것도 컴퓨터 밖으로 나가지 않습니다.

## 사용해 보기

- **VS Code 또는 Cursor에서:** 확장 보기에서 "Agent Standup"을 검색한 뒤, 작업 막대(Activity Bar)에서 통화를 엽니다.
- **터미널에서, 아무것도 설치하지 않고**(Node 18 이상): `npx @double_geste/agent-standup@latest --open`.
- **데스크톱 앱으로**(macOS, Windows, Linux): https://agent-standup.com 에서.

## 자주 묻는 질문

**세션을 동시에 몇 개나 돌려야 하나요?** 문서에는 숫자가 없습니다. 진짜 상한은 요금제의 한도와 당신의 주의력입니다. 무언가를 물으려고 멈춘 세션은 당신이 볼 때까지 기다립니다.

**worktree가 모든 것을 격리하나요?** 아니요. worktree는 저장소의 `.git` 폴더를 공유하므로 브랜치와 커밋도 공유됩니다. 그리고 저장소 바깥의 것(데이터베이스, 포트, 실행 중인 개발 서버)은 모든 세션에 여전히 하나뿐입니다.

**agent view와는 무엇이 다른가요?** Agent view는 세션을 시작하고 목록으로 보여 줍니다. Agent Standup은 세션 안에서 무슨 일이 일어나는지 보여 줍니다. 누가 어떤 명령으로 작업 중인지, 누가 누구를 기다리는지, 그리고 공유 화면에 비치는 실제 출력까지. 둘은 함께 쓰기 좋습니다.
