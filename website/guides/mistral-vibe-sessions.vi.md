# Trình xem phiên Mistral Vibe
description: Theo dõi và xem lại các phiên Mistral Vibe cùng các sub-agent của bạn dưới dạng một cuộc gọi trực tiếp, với cả hai định dạng log của Vibe. Miễn phí, chạy cục bộ, không tốn token nào.

Mistral Vibe, agent lập trình của Mistral (lệnh `vibe`), lưu log đầy đủ của mọi phiên, nhưng ở dạng dành cho chương trình chứ không dành cho bạn. Agent Standup đọc các log đó và hiển thị mỗi phiên Vibe thành một cuộc gọi trực tiếp: những gì bạn gõ, những gì agent nói, mọi lời gọi công cụ kèm đầu ra thật, danh sách việc cần làm của nó, và các sub-agent tham gia cuộc gọi dưới cái tên mà trưởng nhóm đặt cho chúng. Các phiên Vibe của bạn hiện ra cạnh các phiên Claude Code và Codex.

## Bạn sẽ thấy gì

- **Mọi lời gọi công cụ kèm đầu ra thật**, và lời gọi đó có thất bại hay không.
- **Các tệp được tạo hoặc thay đổi** và danh sách việc cần làm của agent.
- **Các sub-agent của nó**, mỗi sub-agent tham gia cuộc gọi kèm yêu cầu được giao và câu trả lời nó gửi lại.
- **Khi Vibe cần bạn:** một phiên đang chờ bạn phê duyệt hoặc trả lời sẽ hiện "cần bạn", vì Vibe có ghi lại điều đó.
- **Suy luận của nó**, hiện thành những suy nghĩ thầm của agent, và tổng số token.
- **Bảng tổng hợp mọi phiên**, Vibe, Claude Code và Codex cùng nhau.
- **Xem lại** bất kỳ phiên Vibe nào trước đây.

## Cả hai định dạng của Vibe

Vibe lưu các phiên trong `~/.vibe/logs/session` (hoặc dưới `$VIBE_HOME`), theo hai định dạng, và Agent Standup đọc được cả hai:

- **Engine hiện tại** (mặc định từ Vibe 2.26) ghi các bản snapshot và một nhật ký cho mỗi phiên, kèm thời điểm của từng sự kiện, nên cuộc gọi chính xác. Ở đây sub-agent không để lại lịch sử riêng: bạn thấy trưởng nhóm đã giao gì cho nó và nó trả lời gì.
- **Engine cũ hơn** (`vibe --legacy-harness`, và các phiên bản cũ) ghi mỗi tin nhắn một dòng, không có thời điểm, và lưu vào cuối mỗi bước. Ở đây bạn còn thấy từng lệnh riêng của sub-agent.

Agent Standup không bao giờ ghi vào thư mục của Vibe và không gọi mô hình nào để hiển thị các phiên: không tốn token nào, và không gì rời khỏi máy của bạn. Đã kiểm tra trên các phiên thật của Vibe 2.26.1.

## Dùng thử

- **Trong VS Code, Cursor hoặc Windsurf:** tìm "Agent Standup" trong mục Extensions.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

Để bỏ Vibe ra, dùng thiết lập `agentStandup.vibe` trong VS Code, hoặc `--vibe off` trên dòng lệnh. Nếu Vibe lưu log ở chỗ khác (`session_logging.save_dir`), hãy trỏ Agent Standup tới thư mục home đó bằng `--vibe /path/to/vibe-home`.

## Câu hỏi thường gặp

**Nó có tốn hạn mức Mistral của tôi không?** Không. Nó chỉ đọc các tệp đã có sẵn trên đĩa của bạn.

**Nó có phải mã nguồn mở không?** Có, theo giấy phép MIT: https://github.com/Atoll92/agent-standup . Không liên kết với Mistral AI.
