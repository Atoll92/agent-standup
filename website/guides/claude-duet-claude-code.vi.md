# Claude Duet và các phiên Claude Code của bạn
description: Claude Duet, agent cho công việc của Anthropic, làm gì với các phiên Claude Code của bạn, chạy ở đâu, tốn bao nhiêu mức sử dụng, và cách xem mọi phiên trên máy tính của bạn, dù ai khởi chạy.

Claude Duet là agent chủ động cho công việc của Anthropic, đã ra khỏi giai đoạn research preview từ ngày 10 tháng 12 năm 2026. Nó theo dõi email và lịch của bạn, gửi bạn một bản tóm tắt mỗi sáng, giữ một danh sách việc cần làm dùng chung với bạn, và có thể khởi chạy hoặc nhắn tin cho các phiên Claude Code và tác vụ Cowork của bạn. Trang này tổng hợp những gì chính các trang của Anthropic nói về Duet và Claude Code, và cách xem, ngay trên máy tính của bạn, các phiên đó đang làm gì.

## 1. Claude Duet là gì

- **Một ứng dụng độc lập,** trên Mac, iOS, Android và web (https://claude.ai/duet). Anthropic gọi nó là "một AI agent chủ động cho công việc" (https://claude.com/product/claude-duet).
- **Nó chạy trên đám mây.** Duet có máy ảo riêng với trình duyệt riêng, nên nó vẫn làm việc khi bạn gập laptop. Trên Mac, nó còn có thể dùng các ứng dụng và đọc các thư mục mà bạn cho phép (https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **Một cuộc trò chuyện liên tục và một tab Tasks:** bạn giao mục tiêu cho nó như giao cho một đồng nghiệp, và tab Tasks cho thấy nó đang làm gì (https://claude.com/resources/articles/claude-duet-waitlist-lifted).
- **Nó hỏi trước những hành động rủi ro** như thanh toán và xóa, bằng một thẻ hiển thị đề xuất của nó. Với những việc còn lại, bạn có thể đặt quy tắc cố định.
- **Ai dùng được:** các gói Pro, Max, Ultra và Team, tại 153 quốc gia. Với gói Team, nó được bật vào ngày 17 tháng 12 năm 2026. Nó chưa có ở EEA, Vương quốc Anh và Thụy Sĩ. Enterprise đang ở giai đoạn beta riêng.

## 2. Nó làm gì với Claude Code

- **Nó có thể khởi chạy một phiên Claude Code hoặc một dự án** từ ứng dụng, và nhắn tin cho các phiên, dự án và tác vụ Cowork hiện có của bạn (nó không nhắn tin được cho các dự án kiểu cũ).
- **Nó hỏi trước khi nhắn tin cho một phiên,** trừ khi bạn chọn luôn cho phép. Từ bản cập nhật tháng 12, nó có thể nhắn tin cho các phiên Claude Code của bạn mà không cần thẻ cấp quyền mỗi lần, và Auto mode kiểm tra từng tin nhắn.
- **Bạn chọn những gì nó được thấy:** Settings > General trên web, Settings trên điện thoại, Settings > Connections > Other Claude apps trên Mac. Bạn có thể chọn những dự án nó được thấy. Với gói Team, chủ sở hữu quyết định Duet có được làm việc với các cuộc trò chuyện, dự án, phiên Claude Code và tác vụ Cowork của từng người hay không.
- **Với một phiên trên máy tính của bạn,** trước tiên nó có thể yêu cầu bạn giới hạn cuộc trò chuyện vào các thiết bị bạn tin cậy.

Các trang của Anthropic không nói một phiên do Duet khởi chạy sẽ chạy trên máy tính của bạn hay trên đám mây, cũng không nói Duet tìm các phiên hiện có của bạn bằng cách nào. Hãy kiểm tra trong ứng dụng xem bạn nhận được loại nào.

## 3. Để mắt tới mức sử dụng

Công việc của Duet dùng chung giới hạn với Claude và Claude Code. Công việc chạy nền của nó (bản tóm tắt buổi sáng và các lần kiểm tra định kỳ) được tính vào giới hạn hàng tuần nhưng không tính vào giới hạn 5 giờ, và nó tạm dừng khi bạn chạm tới giới hạn đó. Mỗi phiên Claude Code mà nó khởi chạy hoặc giữ cho bận rộn đều dùng gói của bạn giống như một phiên do chính bạn khởi chạy.

## 4. Duet cho bạn thấy gì, và không cho thấy gì

Duet báo cho bạn trong luồng chính khi một tác vụ xong hoặc cần bạn quyết định, và bạn có thể xem trình duyệt của nó và tiếp quản. Nó kiểm tra các tài khoản của bạn vài giờ một lần, nên có thể không thấy ngay một việc gấp. Điều nó không cho thấy là bên trong mỗi phiên Claude Code đang làm gì: lệnh nào đang chạy, sub-agent nào đang bị kẹt, phiên nào đã chờ cấp quyền suốt hai mươi phút.

## 5. Xem mọi phiên Claude Code trên máy tính của bạn, dù ai khởi chạy

Agent Standup hiển thị mọi phiên Claude Code trên máy tính của bạn thành một cuộc gọi nhóm trực tiếp: những phiên bạn khởi chạy trong terminal, VS Code hay ứng dụng desktop, và những phiên Duet đã khởi chạy hoặc nhắn tin, miễn là chúng chạy trên máy tính này. Nó đọc các tệp phiên mà Claude Code vốn đã ghi, nên ai đưa ra chỉ dẫn cũng không quan trọng.

![Agent Standup: các agent của một phiên đang làm việc, chờ nhau, đã xong](../media/hero.jpg)

- **Bảng tổng hợp mọi phiên,** xếp theo thứ tự cái gì cần bạn trước: cần bạn, đến lượt bạn, đang làm, chờ sub-agent, rảnh.
- **"Cần bạn", kèm câu hỏi.** Một phiên đang chờ cấp quyền hoặc chờ câu trả lời được đánh dấu, kèm nội dung nó hỏi và đã chờ bao lâu.
- **Các sub-agent** xuất hiện thành nhân vật riêng bên cạnh agent trưởng của chúng, và một màn hình chia sẻ hiển thị các lệnh cùng đầu ra của chúng và các tệp đã sửa.
- **Giới hạn gói của bạn ở trên cùng:** bạn đã dùng bao nhiêu trong khung 5 giờ và khung hàng tuần, kể cả công việc của Duet, đọc từ các tệp đã có sẵn trên máy tính của bạn.
- **Các tác vụ Cowork** trên Mac của bạn hiện trên cùng một bảng, các phiên Codex và Mistral Vibe cũng vậy.
- **Không cần thiết lập, không tốn token nào.** Không gì rời khỏi máy tính của bạn.

Agent Standup không thấy được những gì chạy trên đám mây: máy ảo riêng của Duet, việc nó làm với email và trình duyệt, hay một phiên Claude Code trên web.

## Dùng thử

- **Trong VS Code hoặc Cursor:** tìm "Agent Standup" trong mục Extensions, rồi mở cuộc gọi từ Activity Bar.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`.
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

## Câu hỏi thường gặp

**Claude Duet có phải là chế độ lập trình cặp (pair programming) của Claude Code không?** Không. Đó là một ứng dụng riêng, một agent cho công việc trải khắp email, lịch và các ứng dụng Claude của bạn. Nó có thể khởi chạy và nhắn tin cho các phiên Claude Code, nhưng không phải là một cách mới để lập trình với hai agent.

**Agent Standup có cần gì từ Duet không?** Không. Nó không kết nối với Duet hay với tài khoản Claude của bạn. Nó đọc các tệp phiên Claude Code trên máy tính của bạn, dù ai khởi chạy phiên đó.

**Các phiên của Duet có được ghi là của Duet trong cuộc gọi không?** Chưa: chúng hiện như mọi phiên khác. Chúng tôi sẽ xem xét việc phân biệt chúng khi có thể thấy một phiên như vậy trên một máy tính thật.
