# Antigravity CLI 세션 뷰어
description: Antigravity CLI(agy) 세션과 서브에이전트를 실시간 통화처럼 따라가고 다시 보세요. 명령과 그 출력, 작성 중인 답변, 권한 요청까지. 무료, 로컬, 토큰 사용 0.

Google의 터미널 코딩 에이전트인 Antigravity CLI(`agy` 명령)는 모든 대화의 전체 기록을 디스크에 남기며, 이 기록은 트랜스크립트와 두 개의 SQLite 데이터베이스에 나뉘어 있습니다. Agent Standup은 이를 읽어 각 Antigravity 세션을 실시간 통화로 보여 줍니다. 당신이 입력한 내용, 에이전트가 하는 말, 실제 출력이 포함된 모든 명령, 에이전트가 바꾸는 파일, 그리고 agy가 맡긴 역할로 통화에 참가하는 서브에이전트까지. Antigravity 세션은 Claude Code, Codex, Mistral Vibe 세션과 나란히 표시됩니다.

## 볼 수 있는 것

- **모든 명령과 도구 호출, 그리고 그 실제 출력**과 종료 코드, 실패했는지 여부.
- **작성 중인 답변:** agy가 긴 답변을 쓰는 동안 답변이 한 줄씩 페이지처럼 공유 화면을 채우고, 음성은 처음 완성된 문단부터 읽어 줄 수 있습니다. 그 전에는 메인 에이전트의 말풍선이 추론 과정을 한 문장씩 보여 줍니다.
- **읽거나, 만들거나, 변경한 파일**과 할 일 목록.
- **서브에이전트**. 각자 받은 지시와 돌려보낸 메시지를 가지고 통화에 참가합니다.
- **agy가 당신을 필요로 할 때:** 권한 요청이 열려 있는 세션은 "응답 필요"로 표시됩니다. agy가 그 요청을 기록해 두기 때문입니다. 차례는 끝났지만 명령이 아직 백그라운드에서 실행 중이거나 서브에이전트가 아직 일하고 있는 세션은 대기 중으로 표시됩니다.
- **모델과 토큰**, 그리고 에이전트의 속마음으로 표시되는 추론 과정.
- **모든 세션의 보드**: Antigravity, Claude Code, Codex, Mistral Vibe를 함께.
- 지난 Antigravity 세션의 **다시 보기**.

## agy가 세션을 보관하는 곳

모든 것이 `~/.gemini/antigravity-cli`에 있습니다:

- **트랜스크립트**: 대화마다 하나씩, `brain/<id>/.system_generated/logs/`에 있습니다. Agent Standup은 `transcript_full.jsonl`을 읽습니다. 옆에 있는 더 짧은 `transcript.jsonl`은 긴 필드를 모두 양 끝만 남기고 잘라 내므로, 긴 답변이나 명령 출력의 가운데가 사라지기 때문입니다.
- **서브에이전트**: `brain/<id>/.system_generated/subagents/`에 있으며, 각각이 독립된 대화입니다.
- **두 개의 SQLite 데이터베이스:** 각 대화의 제목, 폴더, 실행 상태는 `conversation_summaries.db`에, 열려 있는 권한 요청과 아직 작성 중인 답변은 `conversations/<id>.db`에 있습니다.

Agent Standup은 이 파일들을 읽기만 합니다. 데이터베이스는 Node 자체의 `node:sqlite`(Node 22.13 이상, VS Code와 데스크톱 앱에 들어 있음)로 읽기 전용으로 열리며, 아무 파일도 남기지 않는 방식으로 열립니다. 더 오래된 Node에서는 열려 있는 요청과 작성 중인 답변 없이, 모든 세션이 트랜스크립트를 바탕으로 그대로 표시됩니다. agy 폴더에 절대 쓰지 않으며, 세션을 보여 주려고 모델을 호출하지도 않습니다. 토큰 사용은 0이고, 아무것도 컴퓨터 밖으로 나가지 않습니다.

아직 표시되지 않는 것: 대화를 다른 방식으로 보관하는 Antigravity IDE, 그리고 백그라운드에서 계속 실행되도록 둔 명령의 실시간 출력.

## 사용해 보기

- **VS Code, Cursor, Windsurf에서:** 확장 보기에서 "Agent Standup"을 검색하세요.
- **터미널에서, 아무것도 설치하지 않고**(Node 18 이상): `npx @double_geste/agent-standup@latest --open`
- **데스크톱 앱으로**(macOS, Windows, Linux): https://agent-standup.com 에서.

Antigravity를 제외하려면 VS Code에서는 설정 `agentStandup.antigravity`를, 명령줄에서는 `--antigravity off`를 사용하세요. agy가 파일을 다른 곳에 보관한다면 `--antigravity /path/to/antigravity-cli`로 Agent Standup에 그 폴더를 알려 주세요.

## 자주 묻는 질문

**Gemini 사용량 한도를 쓰나요?** 아니요. 이미 디스크에 있는 파일을 읽기만 합니다.

**제 Claude Code 세션이 Antigravity에게 두 번째 의견을 물을 수 있나요?** 네: `agent-standup ask "QUESTION" --with agy`는 당신의 질문에 대해 agy를 읽기 전용으로 실행하고, 그 답변은 질문한 세션의 서브에이전트로 통화에 참가합니다.

**오픈 소스인가요?** 네, MIT 라이선스입니다: https://github.com/Atoll92/agent-standup . Google과는 관련이 없습니다.
