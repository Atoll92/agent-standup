# Trình xem phiên Cursor Agent CLI
description: Theo dõi và xem lại các phiên Cursor Agent CLI cùng các sub-agent của bạn dưới dạng một cuộc gọi trực tiếp: các lời gọi công cụ, những câu hỏi đang chờ bạn, điểm kết thúc của mỗi lượt. Miễn phí, chạy cục bộ, không tốn token nào.

Cursor Agent CLI, agent lập trình của Cursor trong terminal (lệnh `agent` hoặc `cursor-agent`), ghi bản ghi của mọi cuộc trò chuyện lên đĩa của bạn. Agent Standup đọc các bản ghi đó và hiển thị mỗi phiên Cursor thành một cuộc gọi trực tiếp: những gì bạn gõ, những gì agent nói, từng lời gọi công cụ nó thực hiện, và các sub-agent tham gia cuộc gọi với nhiệm vụ mà trưởng nhóm giao cho chúng. Các phiên Cursor của bạn hiện ra cạnh các phiên Claude Code, Codex, Mistral Vibe và Antigravity.

## Bạn sẽ thấy gì

- **Từng lời gọi công cụ:** các lệnh nó chạy, các tệp nó đọc và chỉnh sửa, các lần tìm kiếm và những câu hỏi nó dành cho bạn.
- **Các sub-agent của nó:** mỗi Task mà trưởng nhóm khởi chạy tham gia cuộc gọi như một nhân vật riêng, kèm yêu cầu được giao. Trong lúc một sub-agent làm việc ở tiền cảnh, trưởng nhóm hiện là đang chờ nó.
- **Khi Cursor cần bạn:** một phiên dừng lại ở một câu hỏi dành cho bạn sẽ hiện "cần bạn". Khi bạn trả lời, hoặc bỏ qua câu hỏi, nó không còn hiện như vậy nữa.
- **Điểm kết thúc của mỗi lượt**, nên một phiên đã xong sẽ hiện là đã xong.
- **Tiêu đề mà Cursor đặt cho cuộc trò chuyện** và thư mục nơi nó chạy.
- **Bảng tổng hợp mọi phiên**, Cursor, Claude Code, Codex, Mistral Vibe và Antigravity cùng nhau.
- **Xem lại** bất kỳ phiên Cursor nào trước đây.

Không hiển thị: đầu ra của từng lời gọi công cụ, vì Cursor không ghi nó vào bản ghi, hình ảnh, và tổng số token.

## Cursor lưu các phiên ở đâu

Mọi thứ nằm dưới `~/.cursor` (hoặc `$CURSOR_DATA_DIR`):

- **Các bản ghi**, mỗi cuộc trò chuyện một bản, trong `projects/<folder>/agent-transcripts/<id>/<id>.jsonl`, còn bản ghi riêng của các sub-agent nằm trong thư mục `subagents/` bên cạnh.
- **Tiêu đề và thư mục của mỗi cuộc trò chuyện**, trong `chats/<hash>/<id>/meta.json`.

Agent Standup chỉ đọc các tệp đó, và đọc một bản ghi dài từng phần một thay vì đọc lại toàn bộ mỗi lần làm mới. Nó không bao giờ ghi vào thư mục của Cursor và không gọi mô hình nào để hiển thị các phiên: không tốn token nào, và không gì rời khỏi máy của bạn.

Đây là Cursor Agent CLI, cùng với các cuộc trò chuyện trong Agents Window dùng chung các bản ghi đó. Các cuộc trò chuyện trong trình soạn thảo của Cursor được lưu theo cách khác và không được đọc.

## Dùng thử

- **Trong VS Code, Cursor hoặc Windsurf:** tìm "Agent Standup" trong mục Extensions.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

Để bỏ các phiên Cursor ra, dùng thiết lập `agentStandup.cursor` trong VS Code, hoặc `--cursor off` trên dòng lệnh. Nếu Cursor lưu tệp ở chỗ khác, hãy trỏ Agent Standup tới thư mục đó bằng `--cursor /path/to/cursor-home`.

## Câu hỏi thường gặp

**Nó có tốn lượt yêu cầu Cursor của tôi không?** Không. Nó chỉ đọc các tệp đã có sẵn trên đĩa của bạn.

**Nó có giống tiện ích mở rộng Agent Standup bên trong Cursor không?** Không, đó là hai thứ khác nhau. Tiện ích mở rộng được cài vào Cursor giống như trong VS Code, từ Open VSX, và hiển thị mọi phiên trên máy tính của bạn. Việc đọc các phiên Cursor Agent CLI là một tính năng riêng, bật sẵn ở bất cứ đâu ứng dụng chạy.

**Nó có phải mã nguồn mở không?** Có, theo giấy phép MIT: https://github.com/Atoll92/agent-standup . Không liên kết với Anysphere hay Cursor.
