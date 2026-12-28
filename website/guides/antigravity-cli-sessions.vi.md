# Trình xem phiên Antigravity CLI
description: Theo dõi và xem lại các phiên Antigravity CLI (agy) cùng các sub-agent của bạn dưới dạng một cuộc gọi trực tiếp: các lệnh kèm đầu ra, câu trả lời ngay khi đang được viết, các yêu cầu cấp quyền. Miễn phí, chạy cục bộ, không tốn token nào.

Antigravity CLI, agent lập trình của Google trong terminal (lệnh `agy`), lưu trên đĩa của bạn một bản ghi đầy đủ của mọi cuộc hội thoại, chia ra giữa các transcript và hai cơ sở dữ liệu SQLite. Agent Standup đọc chúng và hiển thị mỗi phiên Antigravity thành một cuộc gọi trực tiếp: những gì bạn gõ, những gì agent nói, mọi lệnh kèm đầu ra thật, các tệp nó thay đổi, và các sub-agent tham gia cuộc gọi với vai trò mà agy giao cho chúng. Các phiên Antigravity của bạn hiện ra cạnh các phiên Claude Code, Codex và Mistral Vibe.

## Bạn sẽ thấy gì

- **Mọi lệnh và lời gọi công cụ kèm đầu ra thật** và mã thoát, và lệnh đó có thất bại hay không.
- **Câu trả lời ngay khi đang được viết:** khi agy viết một câu trả lời dài, nó lấp đầy màn hình chia sẻ như một trang giấy, từng dòng một, và giọng nói có thể đọc nó ngay từ những đoạn hoàn chỉnh đầu tiên. Trước đó, bong bóng của trưởng nhóm hiện suy luận của nó, từng câu một.
- **Các tệp nó đã đọc, tạo hoặc thay đổi**, và danh sách việc cần làm của nó.
- **Các sub-agent của nó**, mỗi sub-agent tham gia cuộc gọi kèm yêu cầu được giao và tin nhắn nó gửi lại.
- **Khi agy cần bạn:** một phiên đang mở yêu cầu cấp quyền sẽ hiện "cần bạn", vì agy có ghi lại yêu cầu đó. Một phiên đã hết lượt trong khi một lệnh vẫn chạy nền, hoặc một sub-agent vẫn đang làm việc, sẽ hiện là đang chờ.
- **Mô hình và số token của nó**, và suy luận của nó dưới dạng những suy nghĩ thầm của agent.
- **Bảng tổng hợp mọi phiên**, Antigravity, Claude Code, Codex và Mistral Vibe cùng nhau.
- **Xem lại** bất kỳ phiên Antigravity nào trước đây.

## agy lưu các phiên ở đâu

Mọi thứ nằm trong `~/.gemini/antigravity-cli`:

- **Các transcript**, mỗi cuộc hội thoại một tệp, trong `brain/<id>/.system_generated/logs/`. Agent Standup đọc `transcript_full.jsonl`: tệp `transcript.jsonl` ngắn hơn bên cạnh cắt mỗi trường dài chỉ còn hai đầu, nên một câu trả lời hay đầu ra lệnh dài sẽ mất phần giữa.
- **Các sub-agent**, trong `brain/<id>/.system_generated/subagents/`, mỗi sub-agent là một cuộc hội thoại riêng.
- **Hai cơ sở dữ liệu SQLite:** `conversation_summaries.db` cho tiêu đề, thư mục và trạng thái chạy của mỗi cuộc hội thoại, và `conversations/<id>.db` cho một yêu cầu cấp quyền đang mở và một câu trả lời vẫn đang được viết.

Agent Standup chỉ đọc các tệp đó. Các cơ sở dữ liệu được mở ở chế độ chỉ đọc, bằng `node:sqlite` có sẵn của Node (Node 22.13 trở lên, mà VS Code và ứng dụng desktop đều có), theo cách không để lại tệp nào. Trên Node cũ hơn, mọi phiên vẫn được hiển thị từ transcript của nó, chỉ thiếu yêu cầu đang mở và câu trả lời đang được viết. Nó không bao giờ ghi vào thư mục của agy và không gọi mô hình nào để hiển thị các phiên: không tốn token nào, và không gì rời khỏi máy của bạn.

Chưa hiển thị: Antigravity IDE, vốn lưu các cuộc hội thoại theo cách khác, và đầu ra trực tiếp của một lệnh được để chạy nền.

## Dùng thử

- **Trong VS Code, Cursor hoặc Windsurf:** tìm "Agent Standup" trong mục Extensions.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

Để bỏ Antigravity ra, dùng thiết lập `agentStandup.antigravity` trong VS Code, hoặc `--antigravity off` trên dòng lệnh. Nếu agy lưu tệp ở chỗ khác, hãy trỏ Agent Standup tới thư mục đó bằng `--antigravity /path/to/antigravity-cli`.

## Câu hỏi thường gặp

**Nó có tốn hạn mức Gemini của tôi không?** Không. Nó chỉ đọc các tệp đã có sẵn trên đĩa của bạn.

**Phiên Claude Code của tôi có thể xin Antigravity một ý kiến thứ hai không?** Có: `agent-standup ask "QUESTION" --with agy` chạy agy ở chế độ chỉ đọc trên câu hỏi của bạn, và câu trả lời của nó tham gia cuộc gọi như một sub-agent của phiên đã hỏi.

**Nó có phải mã nguồn mở không?** Có, theo giấy phép MIT: https://github.com/Atoll92/agent-standup . Không liên kết với Google.
