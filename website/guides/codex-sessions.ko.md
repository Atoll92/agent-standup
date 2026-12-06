# Codex 세션 뷰어
description: OpenAI Codex 세션(데스크톱 앱과 CLI)을 실시간 통화처럼 따라가고 다시 보세요. 프롬프트, 출력이 포함된 명령, 파일 변경까지. 무료, 로컬, 토큰 사용 0.

Codex는 데스크톱 앱이든 `codex` 명령줄이든 모든 스레드를 컴퓨터에 기록하지만, 그 기록은 읽기 어려운 긴 JSON 파일입니다. Agent Standup은 이 파일을 읽어 각 Codex 세션을 실시간 통화로 재생합니다. 당신이 입력한 내용, 에이전트가 하는 말, 실제 출력이 포함된 각 명령, 그리고 변경된 파일까지. Codex 세션은 Claude Code, Mistral Vibe 세션과 나란히 표시됩니다.

## 볼 수 있는 것

- **당신이 입력한 내용과 에이전트가 하는 말**을 세션이 진행되는 대로.
- **모든 명령과 그 실제 출력**, 그리고 실패했는지 여부.
- **생성되거나 변경된 파일**, 웹 검색, MCP 호출, Codex가 당신에게 묻는 질문.
- **추론 요약**을 에이전트의 속마음으로 표시.
- **토큰 수**와 각 턴의 끝.
- **Codex 서브에이전트**를 메인 에이전트의 통화에 표시. 각자 이름, 명령, 결과, 토큰 수, 최종 보고를 가집니다. 서브에이전트의 서브에이전트도 참가합니다.
- **모든 세션의 보드**: Codex, Claude Code, Mistral Vibe를 함께, 당신이 필요한 것부터.
- 지난 Codex 세션의 **다시 보기**와 요약.

## 작동 방식

Codex는 스레드마다 "rollout" 파일 하나를 `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`(또는 `$CODEX_HOME` 아래)에 기록하고, 스레드 이름은 `session_index.jsonl`에 기록합니다. Agent Standup은 Codex 폴더에서 이 파일들만 읽습니다. 그곳에 쓰지 않으며, 표시를 위해 모델을 호출하지도 않습니다. 토큰 사용은 0이고, 아무것도 컴퓨터 밖으로 나가지 않습니다.

명령은 끝난 뒤에야 통화에 나타납니다. Codex가 그때 기록하기 때문입니다. Codex가 일부 명령 전에 실행하는 짧은 자동 리뷰는 세션으로 표시되지 않습니다. 서브에이전트의 스레드는 독립된 세션이 아닙니다. 자신을 시작한 스레드의 통화에 참가하고, 작업하는 동안 그 세션을 목록 맨 위에 유지합니다.

## 사용해 보기

- **VS Code, Cursor, Windsurf에서:** 확장 보기에서 "Agent Standup"을 검색하세요.
- **터미널에서, 아무것도 설치하지 않고**(Node 18 이상): `npx @double_geste/agent-standup@latest --open`
- **데스크톱 앱으로**(macOS, Windows, Linux): https://agent-standup.com 에서.

Codex를 제외하려면 VS Code에서는 설정 `agentStandup.codex`를, 명령줄에서는 `--codex off`를 사용하세요. 다른 폴더에서 Codex 세션을 읽으려면: `--codex /path/to/codex-home`.

## 자주 묻는 질문

**Codex 데스크톱 앱에서도 작동하나요?** 네. 데스크톱 앱과 명령줄은 같은 파일을 기록합니다.

**OpenAI 사용량 한도를 쓰나요?** 아니요. 이미 디스크에 있는 파일을 읽기만 합니다.

**오픈 소스인가요?** 네, MIT 라이선스입니다: https://github.com/Atoll92/agent-standup . OpenAI와는 관련이 없습니다.
