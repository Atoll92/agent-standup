# Mistral Vibe 세션 뷰어
description: Mistral Vibe 세션과 서브에이전트를 실시간 통화처럼 따라가고 다시 보세요. Vibe의 두 가지 로그 형식 모두 지원. 무료, 로컬, 토큰 사용 0.

Mistral의 코딩 에이전트인 Mistral Vibe(`vibe` 명령)는 모든 세션의 전체 로그를 남기지만, 그 형식은 사람이 아니라 프로그램을 위한 것입니다. Agent Standup은 이 로그를 읽어 각 Vibe 세션을 실시간 통화로 보여 줍니다. 당신이 입력한 내용, 에이전트가 하는 말, 실제 출력이 포함된 모든 도구 호출, 할 일 목록, 그리고 메인 에이전트가 붙여 준 이름으로 통화에 참가하는 서브에이전트까지. Vibe 세션은 Claude Code, Codex 세션과 나란히 표시됩니다.

## 볼 수 있는 것

- **모든 도구 호출과 그 실제 출력**, 그리고 실패했는지 여부.
- **생성되거나 변경된 파일**과 에이전트의 할 일 목록.
- **서브에이전트**. 각자 받은 지시와 돌려보낸 답을 가지고 통화에 참가합니다.
- **Vibe가 당신을 필요로 할 때:** 당신의 승인이나 답을 기다리는 세션은 "응답 필요"로 표시됩니다. Vibe가 이를 기록하기 때문입니다.
- **추론 과정**을 에이전트의 속마음으로 표시하고, 토큰 합계도 보여 줍니다.
- **모든 세션의 보드**: Vibe, Claude Code, Codex를 함께.
- 지난 Vibe 세션의 **다시 보기**.

## Vibe의 두 가지 형식

Vibe는 세션을 `~/.vibe/logs/session`(또는 `$VIBE_HOME` 아래)에 두 가지 형식으로 저장하며, Agent Standup은 둘 다 읽습니다:

- **현재 엔진**(Vibe 2.26부터 기본값)은 세션마다 스냅숏과 저널을 기록하고 모든 이벤트에 시각이 붙어 있어서, 통화가 정확합니다. 여기서는 서브에이전트가 자기 기록을 남기지 않습니다. 메인 에이전트가 무엇을 요청했고 서브에이전트가 무엇을 답했는지가 보입니다.
- **이전 엔진**(`vibe --legacy-harness` 및 이전 버전)은 시각 없이 한 줄에 메시지 하나를 기록하고, 각 단계가 끝날 때 저장합니다. 여기서는 서브에이전트 자신의 명령도 하나하나 볼 수 있습니다.

Agent Standup은 Vibe 폴더에 절대 쓰지 않으며, 세션을 보여 주려고 모델을 호출하지도 않습니다. 토큰 사용은 0이고, 아무것도 컴퓨터 밖으로 나가지 않습니다. Vibe 2.26.1의 실제 세션으로 확인했습니다.

## 사용해 보기

- **VS Code, Cursor, Windsurf에서:** 확장 보기에서 "Agent Standup"을 검색하세요.
- **터미널에서, 아무것도 설치하지 않고**(Node 18 이상): `npx @double_geste/agent-standup@latest --open`
- **데스크톱 앱으로**(macOS, Windows, Linux): https://agent-standup.com 에서.

Vibe를 제외하려면 VS Code에서는 설정 `agentStandup.vibe`를, 명령줄에서는 `--vibe off`를 사용하세요. Vibe가 로그를 다른 곳에 저장한다면(`session_logging.save_dir`), `--vibe /path/to/vibe-home`으로 Agent Standup에 그 홈 폴더를 알려 주세요.

## 자주 묻는 질문

**Mistral 사용량 한도를 쓰나요?** 아니요. 이미 디스크에 있는 파일을 읽기만 합니다.

**오픈 소스인가요?** 네, MIT 라이선스입니다: https://github.com/Atoll92/agent-standup . Mistral AI와는 관련이 없습니다.
