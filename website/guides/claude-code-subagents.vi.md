# Công cụ theo dõi sub-agent của Claude Code
description: Xem sub-agent nào của Claude Code đang làm việc, bị kẹt, đang chờ một agent khác hay đang đốt token, theo thời gian thực, từ chính các tệp phiên mà Claude Code vốn đã ghi. Miễn phí, chạy cục bộ, không tốn token nào.

Khi một phiên Claude Code giao việc cho các sub-agent, terminal chỉ hiện mỗi agent một dòng và gần như không có gì khác. Bạn khó biết sub-agent nào vẫn đang làm, sub-agent nào đang chờ một agent khác, sub-agent nào bị kẹt ở một lệnh chạy lâu, hay phiên nào đang dừng ở một câu hỏi chờ bạn. Agent Standup trả lời những câu hỏi đó bằng cách đọc các tệp mà Claude Code vốn đã ghi, và hiển thị mọi agent của mọi phiên thành một cuộc gọi trực tiếp.

## Bạn sẽ thấy gì

- **Ai đang làm việc, đang chờ hay bị kẹt.** Mỗi agent có một trạng thái: đang làm (và làm gì), đang chờ một agent khác (agent nào), cần bạn (đang có một yêu cầu cấp quyền hoặc một câu hỏi), hoặc đã xong. Một ô được đánh dấu khi một lệnh đã chạy quá một phút, hoặc khi một agent đang làm việc bỗng im lặng suốt ba phút.
- **Toàn bộ cây sub-agent.** Bạn, trưởng nhóm, các sub-agent của nó và sub-agent của chúng, kèm yêu cầu mà mỗi agent được giao và bản báo cáo nó gửi lại.
- **Token của từng agent.** Đầu vào, đầu ra, ghi cache và đọc cache, mỗi tin nhắn được tính một lần đúng như Claude Code ghi lại, nên sub-agent tốn kém sẽ lộ ra ngay.
- **Công việc thật.** Khi một agent làm việc, màn hình của nó được chia sẻ trong cuộc gọi: lệnh và đầu ra thật của lệnh, tệp nó đang đọc, hoặc chính xác phần diff nó áp dụng.
- **Mọi phiên cùng lúc.** Một bảng tổng hợp tất cả các phiên Claude Code của bạn, phiên nào cần bạn thì xếp lên trước.
- **Xem lại.** Mở bất kỳ phiên nào trước đây, tua qua nó, xem dòng thời gian ai làm việc lúc nào, và nhận bản tóm tắt các lệnh đã chạy và các tệp đã thay đổi.

## Cách hoạt động và chi phí

Claude Code ghi mọi phiên xuống đĩa trong lúc chạy, vào `~/.claude/projects/<folder>/<session>.jsonl`, và mỗi sub-agent vào một tệp riêng ngay bên cạnh. Agent Standup đọc các tệp đó, và chỉ đọc thôi: nó không bao giờ ghi vào đó, không cần hook hay thiết lập gì, và không gọi Claude để hiển thị cuộc gọi. Nó không tốn token nào và không gì rời khỏi máy của bạn. Các tính năng tùy chọn duy nhất có gọi mô hình là dịch cuộc gọi sang tiếng Pháp, Tây Ban Nha hoặc Bồ Đào Nha (Brazil) và chế độ đùa, cả hai đều qua chính tài khoản Claude của bạn.

## Dùng thử

- **Trong VS Code hoặc Cursor:** tìm "Agent Standup" trong mục Extensions, rồi mở cuộc gọi từ Activity Bar.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`. Cuộc gọi mở trong trình duyệt của bạn, kèm bản demo có sẵn nếu bạn chưa có phiên nào.
- **Ngay trong Claude Code:** plugin thêm hai lệnh `/agent-standup:open` và `/agent-standup:status`.
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

Nó cũng đọc các phiên Codex và Mistral Vibe, nên phiên của cả ba công cụ hiện ra cạnh nhau.

## Câu hỏi thường gặp

**Nó có làm Claude Code chậm đi hay tốn hạn mức của tôi không?** Không. Nó chạy bên cạnh Claude Code và chỉ đọc các tệp log, giống `tail -f` nhưng có gương mặt.

**Nó có hoạt động với phiên khởi chạy trong terminal không?** Có. Nó đọc mọi phiên trong `~/.claude/projects` (hoặc `CLAUDE_CONFIG_DIR`), dù phiên được khởi chạy ở đâu.

**Nó có phải mã nguồn mở không?** Có, theo giấy phép MIT: https://github.com/Atoll92/agent-standup
