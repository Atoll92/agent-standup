# Claude Code ghi những gì xuống đĩa khi làm việc
description: Claude Code lưu transcript, sub-agent, trạng thái trực tiếp và đầu ra của lệnh chạy nền ở đâu, và cách dựa vào chúng để biết một agent đã xong, bị kẹt hay đang chờ bạn.

Tôi muốn có ba câu trả lời về các agent lập trình của mình mà không phải chuyển tab cả ngày: nó xong chưa, nó có bị kẹt không, nó có đang chờ tôi không? Claude Code không có API cho việc đó, nhưng cũng chẳng cần: nó vốn đã ghi mọi việc nó làm xuống đĩa, ngay trong lúc làm. Đây là ghi chép của tôi sau vài tháng đọc những tệp đó, dành cho ai muốn xây dựng gì đó dựa trên chúng. Mọi điều dưới đây đều đã được kiểm tra trên các phiên thật, từ Claude Code 2.1.59 đến 2.1.310. Không phần nào là giao diện có tài liệu chính thức, nên hãy chuẩn bị tinh thần là nó sẽ thay đổi.

## Transcript: mỗi sự kiện một dòng JSON

Mỗi phiên là một tệp:

```
~/.claude/projects/<folder>/<session-id>.jsonl
```

`<folder>` là thư mục nơi phiên được khởi chạy, trong đó mọi ký tự không phải chữ cái hay chữ số đều được đổi thành `-`. Vậy `/Users/you/my.app` trở thành `-Users-you-my-app`. Nếu bạn đặt `CLAUDE_CONFIG_DIR`, cả cây thư mục chuyển sang đó.

Tệp này chỉ ghi nối thêm: mỗi dòng một đối tượng JSON, được ghi trong lúc phiên chạy. Phần lớn các dòng là bản ghi `user` hoặc `assistant` có `timestamp`, `cwd` và một `message` mà `content` là danh sách các khối: `text`, `tool_use` (mô hình gọi một công cụ) và `tool_result` (câu trả lời, nằm trong một bản ghi `user`). Mỗi bản ghi cũng cho biết thứ gì đã khởi chạy phiên trong `entrypoint`: `cli` cho terminal, `claude-vscode` cho bảng điều khiển VS Code, `claude-desktop` cho ứng dụng desktop, `sdk-cli` cho `claude -p` và các chương trình xây trên Agent SDK.

Có ba điều trong đó đáng biết.

- **Một lượt kết thúc thế nào.** Các phiên bản gần đây gắn `stop_reason` vào mỗi tin nhắn của assistant: `tool_use` khi mô hình sắp gọi một công cụ, `end_turn` khi nó trả lại cuộc hội thoại cho bạn. Chỉ một trường đó là tín hiệu "xong chưa?" rõ ràng nhất có được. Các phiên bản cũ hơn (2.1.59 vẫn vậy) ghi câu nói trước một lời gọi công cụ mà không có `stop_reason` nào, nên code đọc transcript phải xử lý được khi trường này vắng mặt.
- **Claude Code ghi chú gì về một lời gọi.** Bản ghi `user` mang một `tool_result` thường có thêm trường `toolUseResult` bên cạnh: ghi chú có cấu trúc của chính Claude Code về lời gọi đó. Với `Edit` hoặc `Write`, nó chứa `structuredPatch`, các hunk của thay đổi. Nó đầy đủ hơn phần văn bản mà mô hình thấy, và nhờ nó bạn có thể hiển thị đúng phần diff mà một agent đã áp dụng.
- **Danh sách việc cần làm.** Danh sách to-do của mô hình là đầu vào của các lời gọi `TodoWrite`: một mảng các mục kèm nội dung và trạng thái (pending, in progress, completed). Đọc danh sách mới nhất là bạn có kế hoạch và biết nó đã đi được bao xa.

Khi cuộc hội thoại được nén lại, một bản ghi `system` với `subtype: "compact_boundary"` đánh dấu chỗ đó, và bản tóm tắt theo sau là một bản ghi `user` được gắn cờ `isCompactSummary: true`. Trông nó như tin nhắn của bạn, nhưng không phải. Các bản ghi gắn cờ `isMeta` cũng không phải của bạn.

## Sub-agent có tệp riêng

Transcript của một sub-agent không nằm trong tệp chính. Nó nằm trong một thư mục mang tên phiên, ngay bên cạnh:

```
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.jsonl
~/.claude/projects/<folder>/<session-id>/subagents/agent-<id>.meta.json
```

Ở các phiên bản gần đây, `.meta.json` ghi `"finished": true` khi sub-agent đã xong. Các sub-agent do một workflow khởi chạy nằm sâu thêm một cấp, trong `subagents/workflows/<run>/agent-*.jsonl`, và mỗi lần chạy còn giữ một `journal.jsonl` không phải là agent. Các bản ghi gắn cờ `isSidechain: true` thuộc về một sub-agent, không phải trưởng nhóm: hãy bỏ qua chúng khi đếm các lượt của trưởng nhóm.

Để biết ai khởi chạy ai, hãy ghép các lời gọi `tool_use` của trưởng nhóm (yêu cầu nó giao) với `tool_result` nó nhận lại (báo cáo của sub-agent).

## Trạng thái trực tiếp: ~/.claude/sessions

Transcript cho bạn biết chuyện gì đã xảy ra. Còn chuyện gì đang xảy ra ngay lúc này, Claude Code giữ một tệp nhỏ cho mỗi tiến trình đang chạy:

```
~/.claude/sessions/<pid>.json
```

```
{"pid": 89509, "sessionId": "182766f1-…", "cwd": "/Users/you/project",
 "version": "2.1.310", "kind": "interactive", "entrypoint": "claude-vscode",
 "status": "waiting", "waitingFor": "permission prompt",
 "statusUpdatedAt": 1793062190430}
```

`status` là `busy` khi agent đang làm, `idle` khi ở dấu nhắc, và `waiting` khi có một menu đang mở. Đó là câu trả lời cho "nó có đang chờ tôi không?". Terminal ghi tệp này từ 2.1.221, còn bảng điều khiển VS Code, ứng dụng desktop và Agent SDK thì từ 2.1.269. Ba cái bẫy:

- **`waiting` không phải lúc nào cũng là một câu hỏi.** `waitingFor` cho biết lý do: `permission prompt` và `input needed` là yêu cầu thật, nhưng `dialog open` nghĩa là chính người dùng đã mở một hộp thoại (`/model`, `/config`, `/resume`…). Hãy coi trường hợp đó là idle, nếu không thì mỗi lần `/model` trông như một agent đang cầu cứu.
- **Tệp sống lâu hơn tiến trình của nó.** Một tiến trình bị kill không tự dọn dẹp. Hãy kiểm tra `pid` còn sống trước khi tin vào tệp.
- **Lời gọi đang chờ thường không có trong transcript.** Khi một menu đang mở, lời gọi công cụ đứng sau nó có thể chưa được ghi. Một yêu cầu duyệt kế hoạch (`ExitPlanMode`) chỉ được ghi sau khi đã được trả lời, và câu hỏi đầu tiên của một phiên có thể mất một lúc mới hiện ra. Bản thân kế hoạch thì đã nằm trên đĩa, trong `~/.claude/plans/<name>.md`.

## Lệnh chạy nền ghi liên tục vào thư mục tạm

Một lệnh được khởi chạy ở chế độ nền ghi đầu ra trực tiếp vào một tệp trong thư mục tạm của hệ thống, ngay trong lúc chạy:

```
<tmp>/claude-<uid>/<folder>/<session-id>/tasks/<id>.output
```

Trên macOS đó là `/tmp/claude-501/…`. Theo dõi đuôi tệp đó là bạn xem được một lượt chạy test hay một bản build mà transcript chỉ tóm tắt về sau.

## Khi không có transcript

Khi đặt `CLAUDE_CODE_SKIP_PROMPT_HISTORY=1`, phiên ghi tệp trạng thái nhưng không ghi transcript, và báo "Transcript saving is off". Một phiên khởi chạy với dấu hiệu `CLAUDE_CODE_CHILD_SESSION` được kế thừa thì không ghi cả hai. Vậy "không có transcript" không phải lúc nào cũng nghĩa là "không có phiên".

## Codex, để so sánh

Codex của OpenAI giữ mỗi luồng hội thoại một tệp "rollout", sắp theo ngày: `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`. Ứng dụng desktop của nó về sau sẽ nén những luồng không ai dùng (`.jsonl.zst`), và tên các luồng nằm trong `~/.codex/session_index.jsonl`. Định dạng khác, nhưng cùng một ý tưởng: một log chỉ ghi nối thêm mà bạn đọc được mà không cần hỏi công cụ gì cả.

## Nếu bạn xây dựng trên những tệp này

- **Chỉ đọc, không bao giờ ghi.** Những tệp này thuộc về một chương trình đang chạy.
- **Đọc tăng dần.** Nhớ vị trí byte nơi bạn dừng lại, chỉ đọc phần mới được thêm vào, và giữ dòng cuối đang ghi dở cho lần đọc sau. Phân tích lại một transcript 50 MB mỗi giây là cách nhanh nhất để quạt laptop của bạn quay vù vù.
- **Chấp nhận trường bị thiếu.** `claude` trong terminal của bạn có thể cũ hơn bản trong trình soạn thảo cả mấy tháng, và cả hai đều ghi vào cùng một thư mục.
- **Bỏ qua các thư mục tạm.** Test và script khởi chạy các phiên dùng xong rồi bỏ dưới `/tmp`, và bạn hiếm khi muốn thấy chúng.

| Câu hỏi | Câu trả lời nằm ở đâu |
|---|---|
| Nó xong chưa? | Tin nhắn assistant cuối cùng có `stop_reason: "end_turn"`, và tệp trạng thái ghi `idle` |
| Nó có đang chờ tôi không? | Tệp trạng thái ghi `waiting`, và `waitingFor` không phải `dialog open` |
| Nó có bị kẹt không? | `busy`, nhưng không có gì mới trong transcript hay đầu ra của tác vụ suốt nhiều phút |
| Nó đang làm gì? | Khối `tool_use` cuối cùng, `toolUseResult` của nó, và danh sách `TodoWrite` mới nhất |
| Sub-agent nào vẫn đang chạy? | `subagents/*.meta.json` không có `"finished": true` |

## Tôi đã làm gì với nó

Tất cả những điều trên là những gì [Agent Standup](https://agent-standup.com) đọc. Nó hiển thị mọi phiên Claude Code, Codex và Mistral Vibe trên máy tính của bạn thành một cuộc gọi video trực tiếp: mỗi agent là một nhân vật trên camera, agent đang làm việc chia sẻ màn hình (đầu ra thật của lệnh, phần diff hay lượt chạy test), và agent cần bạn thì giơ tay. Nó chỉ đọc các tệp kể trên, nên không tốn token nào và hoạt động với phiên được khởi chạy ở bất cứ đâu. Nó miễn phí và theo giấy phép MIT: https://github.com/Atoll92/agent-standup

Dùng thử không cần cài gì (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`
