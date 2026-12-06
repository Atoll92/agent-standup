# Trình xem phiên Codex
description: Theo dõi và xem lại các phiên OpenAI Codex của bạn (ứng dụng desktop và CLI) dưới dạng một cuộc gọi trực tiếp: prompt, lệnh kèm đầu ra, các thay đổi trong tệp. Miễn phí, chạy cục bộ, không tốn token nào.

Codex, cả ứng dụng desktop lẫn dòng lệnh `codex`, ghi lại mọi luồng hội thoại trên máy tính của bạn, nhưng đó là những tệp JSON dài và khó đọc. Agent Standup đọc chúng và phát mỗi phiên Codex thành một cuộc gọi trực tiếp: những gì bạn gõ, những gì agent nói, từng lệnh kèm đầu ra thật, và các tệp nó thay đổi. Các phiên Codex của bạn hiện ra cạnh các phiên Claude Code và Mistral Vibe.

## Bạn sẽ thấy gì

- **Những gì bạn gõ và những gì agent nói**, ngay khi phiên diễn ra.
- **Mọi lệnh kèm đầu ra thật**, và lệnh đó có thất bại hay không.
- **Các tệp được tạo hoặc thay đổi**, các lượt tìm kiếm web, lời gọi MCP và những câu hỏi Codex đặt cho bạn.
- **Phần tóm tắt suy luận của nó**, hiện thành những suy nghĩ thầm của agent.
- **Số token** và thời điểm kết thúc mỗi lượt.
- **Sub-agent của Codex** trong cuộc gọi của trưởng nhóm, mỗi sub-agent có tên, lệnh, kết quả, số token và báo cáo cuối cùng của riêng nó. Sub-agent của một sub-agent cũng tham gia.
- **Bảng tổng hợp mọi phiên**, Codex, Claude Code và Mistral Vibe cùng nhau, phiên nào cần bạn thì xếp lên trước.
- **Xem lại** bất kỳ phiên Codex nào trước đây, kèm bản tóm tắt.

## Cách hoạt động

Codex ghi mỗi luồng hội thoại vào một tệp "rollout" tại `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl` (hoặc dưới `$CODEX_HOME`), và tên các luồng trong `session_index.jsonl`. Agent Standup đọc các tệp đó và không đọc gì khác trong thư mục Codex. Nó không bao giờ ghi vào đó và không gọi mô hình nào để hiển thị chúng: không tốn token nào, và không gì rời khỏi máy của bạn.

Một lệnh chỉ xuất hiện trong cuộc gọi khi nó đã chạy xong, vì đó là lúc Codex ghi nó lại. Những lượt review tự động ngắn mà Codex chạy trước một số lệnh không được hiển thị thành phiên. Luồng của một sub-agent không phải là một phiên riêng: nó tham gia cuộc gọi của luồng đã khởi chạy nó, và giữ phiên đó ở đầu danh sách trong lúc nó làm việc.

## Dùng thử

- **Trong VS Code, Cursor hoặc Windsurf:** tìm "Agent Standup" trong mục Extensions.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

Để bỏ Codex ra, dùng thiết lập `agentStandup.codex` trong VS Code, hoặc `--codex off` trên dòng lệnh. Để đọc phiên Codex từ một thư mục khác: `--codex /path/to/codex-home`.

## Câu hỏi thường gặp

**Nó có hoạt động với ứng dụng desktop của Codex không?** Có. Ứng dụng desktop và dòng lệnh ghi cùng những tệp đó.

**Nó có tốn hạn mức OpenAI của tôi không?** Không. Nó chỉ đọc các tệp đã có sẵn trên đĩa của bạn.

**Nó có phải mã nguồn mở không?** Có, theo giấy phép MIT: https://github.com/Atoll92/agent-standup . Không liên kết với OpenAI.
