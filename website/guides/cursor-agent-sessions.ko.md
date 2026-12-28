# Cursor Agent CLI 세션 뷰어
description: Cursor Agent CLI 세션과 서브에이전트를 실시간 통화처럼 따라가고 다시 보세요. 도구 호출, 당신을 기다리는 질문, 각 턴의 끝까지. 무료, 로컬, 토큰 사용 0.

터미널에서 동작하는 Cursor의 코딩 에이전트인 Cursor Agent CLI(`agent` 또는 `cursor-agent` 명령)는 모든 채팅의 기록을 디스크에 남깁니다. Agent Standup은 이 기록을 읽어 각 Cursor 세션을 실시간 통화로 보여 줍니다. 당신이 입력한 내용, 에이전트가 하는 말, 에이전트가 하는 각 도구 호출, 그리고 메인 에이전트가 맡긴 작업을 가지고 통화에 참가하는 서브에이전트까지. Cursor 세션은 Claude Code, Codex, Mistral Vibe, Antigravity 세션과 나란히 표시됩니다.

## 볼 수 있는 것

- **각 도구 호출:** 실행하는 명령, 읽고 편집하는 파일, 검색, 그리고 당신에게 하는 질문.
- **서브에이전트:** 메인 에이전트가 시작하는 각 Task는 받은 지시를 가지고 자기만의 캐릭터로 통화에 참가합니다. 서브에이전트가 포그라운드에서 일하는 동안 메인 에이전트는 그것을 기다리는 상태로 표시됩니다.
- **Cursor가 당신을 필요로 할 때:** 당신에게 묻는 질문에서 멈춘 세션은 "응답 필요"로 표시됩니다. 답하거나 질문을 닫으면 더 이상 그렇게 표시되지 않습니다.
- **각 턴의 끝**. 그래서 끝난 세션은 끝난 것으로 표시됩니다.
- **Cursor가 채팅에 붙인 제목**과 실행 중인 폴더.
- **모든 세션의 보드**: Cursor, Claude Code, Codex, Mistral Vibe, Antigravity를 함께.
- 지난 Cursor 세션의 **다시 보기**.

표시되지 않는 것: 각 도구 호출의 출력(Cursor가 기록에 쓰지 않습니다), 이미지, 토큰 합계.

## Cursor가 세션을 보관하는 곳

모두 `~/.cursor`(또는 `$CURSOR_DATA_DIR`) 아래에 있습니다:

- **기록**: 채팅마다 하나씩 `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`에 있고, 서브에이전트 자신의 기록은 그 옆의 `subagents/` 폴더에 있습니다.
- **각 채팅의 제목과 폴더**: `chats/<hash>/<id>/meta.json`에 있습니다.

Agent Standup은 이 파일들을 읽기만 하며, 긴 기록은 새로 고칠 때마다 전부 다시 읽지 않고 조금씩 읽습니다. Cursor 폴더에 절대 쓰지 않으며, 세션을 보여 주려고 모델을 호출하지도 않습니다. 토큰 사용은 0이고, 아무것도 컴퓨터 밖으로 나가지 않습니다.

대상은 Cursor Agent CLI와, 같은 기록을 쓰는 Agents Window의 채팅입니다. Cursor 편집기의 채팅은 다른 방식으로 보관되므로 읽지 않습니다.

## 사용해 보기

- **VS Code, Cursor, Windsurf에서:** 확장 보기에서 "Agent Standup"을 검색하세요.
- **터미널에서, 아무것도 설치하지 않고**(Node 18 이상): `npx @double_geste/agent-standup@latest --open`
- **데스크톱 앱으로**(macOS, Windows, Linux): https://agent-standup.com 에서.

Cursor 세션을 제외하려면 VS Code에서는 설정 `agentStandup.cursor`를, 명령줄에서는 `--cursor off`를 사용하세요. Cursor가 파일을 다른 곳에 보관한다면 `--cursor /path/to/cursor-home`으로 Agent Standup에 그 폴더를 알려 주세요.

## 자주 묻는 질문

**Cursor 요청 횟수를 쓰나요?** 아니요. 이미 디스크에 있는 파일을 읽기만 합니다.

**Cursor 안의 Agent Standup 확장과 같은 건가요?** 아니요, 서로 다른 것입니다. 확장은 VS Code에서처럼 Open VSX에서 Cursor에 설치하며, 컴퓨터의 모든 세션을 보여 줍니다. Cursor Agent CLI 세션을 읽는 것은 별도의 기능이며, 앱이 어디서 실행되든 기본으로 켜져 있습니다.

**오픈 소스인가요?** 네, MIT 라이선스입니다: https://github.com/Atoll92/agent-standup . Anysphere나 Cursor와는 관련이 없습니다.
