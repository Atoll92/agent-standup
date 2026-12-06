# Claude Code가 작업하면서 디스크에 기록하는 것
description: Claude Code가 트랜스크립트, 서브에이전트, 실시간 상태, 백그라운드 출력을 어디에 보관하는지, 그리고 이를 보고 에이전트가 끝났는지, 막혀 있는지, 당신을 기다리는지 구별하는 방법.

하루 종일 탭을 오가지 않고도 코딩 에이전트에 대해 세 가지 답을 알고 싶었습니다. 끝났나, 막혔나, 나를 기다리고 있나? Claude Code에는 이를 위한 API가 없지만, 필요하지도 않습니다. 자신이 하는 모든 일을 진행되는 대로 이미 디스크에 기록하고 있기 때문입니다. 이 글은 몇 달 동안 그 파일들을 읽으며 남긴 메모로, 이를 바탕으로 무언가를 만들고 싶은 분들을 위한 것입니다. 아래 내용은 모두 Claude Code 2.1.59부터 2.1.310까지의 실제 세션에서 확인했습니다. 어느 것도 문서화된 인터페이스가 아니니, 바뀔 수 있다고 생각하세요.

## 트랜스크립트: 이벤트마다 JSON 한 줄

모든 세션은 파일 하나입니다:

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>`는 세션을 시작한 디렉터리이며, 영문자와 숫자가 아닌 모든 문자는 `-`로 바뀝니다. 그래서 `/Users/you/my.app`은 `-Users-you-my-app`이 됩니다. `CLAUDE_CONFIG_DIR`을 설정하면 트리 전체가 그곳으로 옮겨 갑니다.

파일은 추가만 됩니다. 세션이 실행되는 동안 한 줄에 JSON 객체 하나씩 기록됩니다. 대부분의 줄은 `user` 또는 `assistant` 레코드로, `timestamp`, `cwd`, 그리고 `content`가 블록 목록인 `message`를 가집니다. 블록은 `text`, `tool_use`(모델이 도구를 호출), `tool_result`(그 응답으로, `user` 레코드에 담김)입니다. 각 레코드는 세션을 시작한 주체도 `entrypoint`에 기록합니다. 터미널은 `cli`, VS Code 패널은 `claude-vscode`, 데스크톱 앱은 `claude-desktop`, `claude -p`와 Agent SDK로 만든 프로그램은 `sdk-cli`입니다.

여기서 알아 둘 만한 것이 세 가지 있습니다.

- **턴이 끝나는 방식.** 최신 버전은 각 assistant 메시지에 `stop_reason`을 붙입니다. 모델이 도구를 호출하려 할 때는 `tool_use`, 대화를 당신에게 넘길 때는 `end_turn`입니다. 이 필드 하나가 "끝났나?"를 알려 주는 가장 깔끔한 신호입니다. 이전 버전(2.1.59도 아직 그렇습니다)은 도구 호출 앞의 문장을 `stop_reason` 없이 기록하므로, 트랜스크립트를 읽는 코드는 이 필드가 없는 경우도 처리해야 합니다.
- **Claude Code가 호출에 대해 남긴 메모.** `tool_result`를 담은 `user` 레코드 옆에는 흔히 `toolUseResult` 필드가 있습니다. 호출에 대한 Claude Code 자체의 구조화된 메모입니다. `Edit`나 `Write`라면 변경의 hunk인 `structuredPatch`가 들어 있습니다. 모델이 보는 텍스트보다 풍부하며, 에이전트가 실제로 적용한 diff를 보여 주려면 이것을 쓰면 됩니다.
- **작업 목록.** 모델의 할 일 목록은 `TodoWrite` 호출의 입력입니다. 내용과 상태(pending, in progress, completed)를 가진 항목의 배열입니다. 가장 최근 것을 읽으면 계획과 진행 정도를 알 수 있습니다.

대화가 압축되면 `subtype: "compact_boundary"`를 가진 `system` 레코드가 그 지점을 표시하고, 뒤따르는 요약은 `isCompactSummary: true`가 붙은 `user` 레코드로 들어옵니다. 당신이 보낸 메시지처럼 보이지만 그렇지 않습니다. `isMeta`가 붙은 레코드도 당신 것이 아닙니다.

## 서브에이전트는 자기 파일을 가집니다

서브에이전트의 트랜스크립트는 메인 파일에 없습니다. 그 옆, 세션 이름으로 된 폴더에 있습니다:

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

최신 버전에서는 서브에이전트가 끝나면 `.meta.json`에 `"finished": true`가 적힙니다. 워크플로가 실행한 서브에이전트는 한 단계 더 깊은 `subagents/workflows/<run>/agent-*.jsonl`에 있고, 각 실행에는 에이전트가 아닌 `journal.jsonl`도 있습니다. `isSidechain: true`가 붙은 레코드는 메인 에이전트가 아니라 서브에이전트의 것이니, 메인 에이전트의 턴을 셀 때는 건너뛰세요.

누가 누구를 실행했는지 알려면, 메인 에이전트의 `tool_use` 호출(내린 지시)과 돌아온 `tool_result`(서브에이전트의 보고)를 짝지으면 됩니다.

## 실시간 상태: ~/.claude/sessions

트랜스크립트는 무슨 일이 있었는지 알려 줍니다. 지금 무슨 일이 일어나는지에 대해서는, Claude Code가 실행 중인 프로세스마다 작은 파일을 하나씩 둡니다:

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

`status`는 에이전트가 작업하는 동안 `busy`, 프롬프트에서 대기 중이면 `idle`, 메뉴가 열려 있는 동안은 `waiting`입니다. 이것이 "나를 기다리고 있나?"에 대한 답입니다. 터미널은 2.1.221부터, VS Code 패널, 데스크톱 앱, Agent SDK는 2.1.269부터 이 파일을 기록합니다. 함정이 세 가지 있습니다:

- **`waiting`이 항상 질문은 아닙니다.** 이유는 `waitingFor`에 있습니다. `permission prompt`와 `input needed`는 실제 요청이지만, `dialog open`은 사용자가 직접 대화 상자(`/model`, `/config`, `/resume`…)를 열었다는 뜻입니다. 이 경우는 idle로 취급하세요. 그러지 않으면 `/model`을 열 때마다 에이전트가 도움을 요청하는 것처럼 보입니다.
- **파일은 프로세스보다 오래 남습니다.** 강제 종료된 프로세스는 뒷정리를 하지 않습니다. 파일을 믿기 전에 그 `pid`가 아직 살아 있는지 확인하세요.
- **대기 중인 호출은 트랜스크립트에 없는 경우가 많습니다.** 메뉴가 열려 있는 동안, 그 뒤의 도구 호출은 아직 기록되지 않았을 수 있습니다. 계획 승인(`ExitPlanMode`)은 답한 뒤에야 기록되고, 세션의 첫 질문은 나타나기까지 시간이 걸릴 수 있습니다. 계획 자체는 이미 디스크의 `~/.claude/plans/<name>.md`에 있습니다.

## 백그라운드 명령은 임시 폴더로 흘러갑니다

백그라운드에서 시작한 명령은 실행되는 동안 출력을 시스템 임시 폴더 아래의 파일에 실시간으로 기록합니다:

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

macOS에서는 `/tmp/claude-501/…`입니다. 이 파일을 tail 하면, 트랜스크립트가 나중에 요약만 해 줄 테스트 실행이나 빌드를 지켜볼 수 있습니다.

## 트랜스크립트가 없을 때

`CLAUDE_CODE_SKIP_PROMPT_HISTORY=1`을 설정하면 세션은 상태 파일은 기록하지만 트랜스크립트는 기록하지 않고, "Transcript saving is off"라고 표시합니다. 상속받은 `CLAUDE_CODE_CHILD_SESSION` 마커로 시작한 세션은 둘 다 기록하지 않습니다. 그러니 "트랜스크립트 없음"이 늘 "세션 없음"을 뜻하지는 않습니다.

## 비교: Codex

OpenAI의 Codex는 스레드마다 "rollout" 파일 하나를 날짜별로 정리해 둡니다: `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`. 데스크톱 앱은 아무도 쓰지 않는 스레드를 나중에 압축하고(`.jsonl.zst`), 스레드 이름은 `~/.codex/session_index.jsonl`에 있습니다. 형식은 다르지만 발상은 같습니다. 도구에 아무것도 묻지 않고 읽을 수 있는, 추가만 되는 로그입니다.

## 이 파일들로 무언가를 만든다면

- **읽기만 하고, 절대 쓰지 마세요.** 이 파일들은 실행 중인 프로그램의 것입니다.
- **증분으로 읽으세요.** 멈춘 바이트 위치를 기억해 두고, 그 뒤에 추가된 부분만 읽으며, 반쯤 쓰인 마지막 줄은 다음 차례로 넘기세요. 50 MB짜리 트랜스크립트를 매초 다시 파싱하는 것은 노트북 팬을 돌리는 가장 빠른 방법입니다.
- **없는 필드를 허용하세요.** 터미널의 `claude`는 에디터의 것보다 몇 달 오래된 버전일 수 있고, 둘 다 같은 폴더에 기록합니다.
- **임시 폴더는 제외하세요.** 테스트와 스크립트는 `/tmp` 아래에 일회용 세션을 시작하는데, 이를 화면에 보고 싶은 경우는 드뭅니다.

| 질문 | 답이 있는 곳 |
|---|---|
| 끝났나? | 마지막 assistant 메시지에 `stop_reason: "end_turn"`이 있고, 상태 파일이 `idle` |
| 나를 기다리고 있나? | 상태 파일이 `waiting`이고, `waitingFor`가 `dialog open`이 아님 |
| 막혔나? | `busy`인데 트랜스크립트에도 작업 출력에도 몇 분째 새로운 것이 없음 |
| 무엇을 하고 있나? | 마지막 `tool_use` 블록, 그 `toolUseResult`, 최신 `TodoWrite` 목록 |
| 아직 실행 중인 서브에이전트는? | `"finished": true`가 없는 `subagents/*.meta.json` |

## 이걸로 만든 것

이 모든 것이 [Agent Standup](https://agent-standup.com)이 읽는 내용입니다. Agent Standup은 컴퓨터에 있는 모든 Claude Code, Codex, Mistral Vibe 세션을 실시간 영상 통화로 보여 줍니다. 각 에이전트는 카메라에 비치는 캐릭터이고, 작업 중인 에이전트는 화면을 공유하며(실제 명령 출력, diff, 테스트 실행), 당신을 필요로 하는 에이전트는 손을 듭니다. 위의 파일들을 읽기만 하므로 토큰 사용은 0이고, 어디서 시작한 세션에서도 작동합니다. 무료이며 MIT 라이선스입니다: https://github.com/Atoll92/agent-standup

아무것도 설치하지 않고 사용해 보세요(Node 18 이상): `npx @double_geste/agent-standup@latest --open`
