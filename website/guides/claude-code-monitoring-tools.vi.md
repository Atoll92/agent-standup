# So sánh các công cụ theo dõi agent Claude Code
description: Claude Code agent view, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage và nhiều công cụ khác: công cụ nào theo dõi phiên của bạn, công cụ nào chạy chúng, công cụ nào theo dõi chi phí, và công cụ nào hợp với bạn.

Khi bạn chạy từ hai phiên Claude Code trở lên, cái khó là biết phiên nào đang làm việc, phiên nào bị kẹt, và phiên nào đã chờ câu trả lời của bạn suốt hai mươi phút. Giờ đã có rất nhiều công cụ hỗ trợ, nhưng chúng làm những việc rất khác nhau. Phần lớn **khởi chạy và điều khiển** agent của bạn (trong tmux, git worktree hoặc container). Một số ít chỉ **theo dõi** các phiên do chính bạn khởi chạy. Số khác theo dõi **mức sử dụng và chi phí**, chứ không phải trạng thái. Trang này phân loại chúng theo những gì chúng thực sự làm, tính đến tháng 12 năm 2026, dựa trên tài liệu của từng dự án.

Lưu ý: trang này do đội ngũ làm ra Agent Standup viết, và Agent Standup là một trong các công cụ dưới đây. Chúng tôi đã cố gắng mô tả mọi công cụ, kể cả của mình, đúng như tài liệu của chính công cụ đó.

## Tổng quan nhanh

| Công cụ | Chức năng | Khởi chạy agent? | Agent | Hình thức | Giá |
|---|---|---|---|---|---|
| Claude Code agent view | Danh sách có sẵn các phiên chạy nền: cần nhập liệu, đang làm, đã xong, thất bại | Có | Claude Code | Terminal | Đi kèm |
| Agent Standup | Mỗi phiên là một cuộc gọi video trực tiếp: ai đang làm, ai đang chờ ai, ai cần bạn | Không, chỉ theo dõi | Claude Code, Codex, Mistral Vibe, Antigravity CLI, Cowork | VS Code, terminal, ứng dụng desktop | Miễn phí, MIT |
| Claude Squad | Chạy nhiều agent, mỗi agent trong tmux và worktree riêng | Có | Claude Code, Codex, Gemini, Aider, OpenCode, Amp | Terminal (tmux) | Miễn phí, AGPL-3.0 |
| CCManager | Trình quản lý phiên trên nhiều worktree, với các trạng thái busy / waiting / idle | Có | Claude Code, Codex, Gemini CLI, Copilot CLI, Cursor, và nữa | Terminal | Miễn phí, MIT |
| Agent Deck | Phiên dựa trên tmux với các trạng thái working / waiting / done và chế độ xem chi phí | Có | Claude Code, Codex, Gemini, Antigravity CLI, OpenCode | Terminal và web | Miễn phí, MIT |
| Conductor | Ứng dụng Mac cho các agent song song trong workspace tách biệt, có review diff | Có | Claude Code, Codex, Cursor, OpenCode, và nữa | Ứng dụng macOS | Gói miễn phí và gói trả phí |
| Nimbalyst (trước đây là Crystal) | Workspace với bảng kanban các phiên: đang chạy, đang chờ, đã xong | Có | Claude Code, Codex | Desktop và iOS | Miễn phí cho cá nhân |
| Vibe Kanban | Bảng kanban các tác vụ do agent chạy, kèm diff và bản xem trước | Có | Claude Code, Codex, Gemini, Copilot, Amp, và nữa | Ứng dụng web cục bộ | Miễn phí, Apache-2.0 |
| opcode (trước đây là Claudia) | Giao diện desktop cho Claude Code: dự án, phiên, mức sử dụng | Có | Claude Code | Ứng dụng desktop | Miễn phí, AGPL-3.0 |
| CloudCLI (Claude Code UI) | Giao diện web tìm các phiên của bạn và cho bạn trò chuyện với chúng | Có | Claude Code, Codex, Cursor CLI, OpenCode | Web, dùng tốt trên điện thoại | Miễn phí nếu tự host, cloud trả phí |
| Happy | Ứng dụng di động bọc các CLI, có thông báo đẩy | Có | Claude Code, Codex, và nữa | iOS, Android, web | Miễn phí, MIT |
| ccusage | Báo cáo mức sử dụng và chi phí từ tệp cục bộ, các khung 5 giờ theo thời gian thực | Không, chỉ theo dõi | Claude Code, Codex, và nhiều nữa | Terminal | Miễn phí, MIT |
| Claude Code Usage Monitor | Token, chi phí và tốc độ tiêu thụ theo thời gian thực so với giới hạn gói của bạn | Không, chỉ theo dõi | Claude Code | Terminal | Miễn phí, MIT |

## Có sẵn trong Claude Code

**Agent view** (`claude agents`, bản research preview: https://code.claude.com/docs/en/agent-view) liệt kê các phiên chạy nền bạn gửi đi bằng `claude --bg` hoặc `/bg`, nhóm theo cần nhập liệu, đang làm, đã xong và thất bại. Bạn có thể xem nhanh đầu ra của một phiên, nó hiện số phiên đang chờ nhập liệu trên tab terminal, và có `--json` cho thanh trạng thái. Nó bao quát các phiên Claude Code được khởi chạy qua nó.

**Remote Control** (https://code.claude.com/docs/en/remote-control) cho phép bạn tiếp tục một phiên cục bộ từ claude.ai hoặc ứng dụng Claude trên điện thoại, với các gói trả phí.

**Hooks** có thể gửi cho bạn thông báo trên desktop hoặc một âm thanh khi một phiên xong việc hoặc xin quyền: xem hướng dẫn của chúng tôi về [thông báo Claude Code](https://agent-standup.com/claude-code-notifications/).

## Công cụ chỉ theo dõi

Các công cụ này đọc những tệp mà agent của bạn vốn đã ghi, và không bao giờ khởi chạy, dừng hay gửi prompt cho agent. Chúng hoạt động với phiên được khởi chạy ở bất cứ đâu: terminal, VS Code, ứng dụng desktop.

- **Agent Standup** (https://agent-standup.com) hiển thị mọi phiên trên máy tính thành một cuộc gọi nhóm trực tiếp với các nhân vật vẽ tay: trưởng nhóm và từng sub-agent, ai đang làm việc, ai đang chờ một agent khác, và ai cần bạn. Một màn hình chia sẻ hiện các lệnh thật, đầu ra và những thay đổi trong tệp; trong VS Code, các con số trên thanh trạng thái chuyển sang màu đỏ khi một phiên chờ câu trả lời của bạn. Nó bao quát Claude Code, Codex, Mistral Vibe, Antigravity CLI và Cowork cạnh nhau, mặc định không gửi gì đi và không tốn token nào. Nó không chạy hay điều khiển agent, và không phải công cụ theo dõi chi phí.
- **ccusage** (https://github.com/ccusage/ccusage) báo cáo lượng token đã dùng và chi phí theo ngày, tuần, tháng và phiên từ các tệp cục bộ, với chế độ xem trực tiếp khung 5 giờ hiện tại và một dòng trạng thái. Nó gửi một ping ẩn danh mỗi ngày, bạn có thể tắt.
- **Claude Code Usage Monitor** (https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) hiển thị token, chi phí và tốc độ tiêu thụ theo thời gian thực trong terminal, và dự đoán khi nào bạn chạm giới hạn 5 giờ.
- **CCSeva** (https://github.com/Iamshankhadeep/ccseva) đưa mức dùng token của Claude Code lên thanh menu macOS.

## Công cụ chạy agent thay bạn

Các công cụ này tự khởi chạy từng agent, thường trong git worktree riêng để các phiên song song không sửa cùng một tệp, và hiển thị trạng thái của chúng vì chính công cụ quản lý chúng. Một phiên bạn khởi chạy bên ngoài sẽ không xuất hiện, hoặc chỉ xuất hiện một phần.

- **Claude Squad** (https://github.com/smtg-ai/claude-squad): giao diện terminal trên tmux, mỗi agent một worktree, có bản xem trước và diff cho từng agent.
- **CCManager** (https://github.com/kbwo/ccmanager): trình quản lý phiên trong terminal, đánh dấu mỗi phiên là busy, waiting hoặc idle, và có thể chạy một lệnh (ví dụ một cảnh báo trên desktop) khi trạng thái thay đổi.
- **Agent Deck** (https://github.com/asheshgoplani/agent-deck): dựa trên tmux, với các trạng thái working, waiting và done, một dashboard chi phí và chế độ xem web.
- **Conductor** (https://conductor.build): ứng dụng Mac mã nguồn đóng, chạy agent trong các workspace tách biệt và cho bạn review rồi merge diff của chúng.
- **Nimbalyst** (https://nimbalyst.com), người kế nhiệm Crystal: workspace desktop với bảng kanban các phiên và một ứng dụng iOS.
- **Vibe Kanban** (https://github.com/BloopAI/vibe-kanban): các tác vụ trên một bảng, mỗi tác vụ do một agent chạy trong workspace riêng. Công ty đứng sau đã đóng cửa vào tháng 4 năm 2026; dự án tiếp tục dưới dạng mã nguồn mở do cộng đồng duy trì.
- **opcode** (https://github.com/winfunc/opcode), trước đây là Claudia: ứng dụng desktop để duyệt các dự án và phiên Claude Code, chạy agent tùy chỉnh và xem mức sử dụng.
- **CloudCLI** (https://github.com/siteboon/claudecodeui): giao diện web, dùng được trên điện thoại, tự tìm các phiên của bạn và cho bạn trò chuyện với chúng, duyệt tệp và mở shell.
- **Happy** (https://github.com/slopus/happy): khởi chạy phiên bằng `happy claude` và theo dõi chúng từ điện thoại, mã hóa đầu cuối, có thông báo đẩy.

## Công cụ nào hợp với bạn

- **Bạn muốn Claude Code quản lý công việc chạy nền cho bạn:** hãy bắt đầu với agent view có sẵn.
- **Bạn muốn các agent song song trong worktree riêng, được thiết lập sẵn:** Claude Squad hoặc CCManager trong terminal, Conductor hoặc Nimbalyst nếu muốn dùng ứng dụng.
- **Bạn đã chạy phiên theo cách riêng và muốn thấy tất cả, theo thời gian thực, trên nhiều công cụ:** Agent Standup.
- **Bạn muốn biết tốn bao nhiêu và khi nào chạm giới hạn:** ccusage hoặc Claude Code Usage Monitor.
- **Bạn không ngồi ở bàn làm việc:** Remote Control hoặc Happy.

Công cụ theo dõi và công cụ quản lý dùng chung rất hợp: Agent Standup đọc các phiên mà một công cụ quản lý khởi chạy như mọi phiên khác, vì chúng là những phiên Claude Code hoặc Codex bình thường trên cùng một máy tính.

## Dùng thử Agent Standup

- **Trong VS Code hoặc Cursor:** tìm "Agent Standup" trong mục Extensions, rồi mở cuộc gọi từ Activity Bar.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`. Nó mở trong trình duyệt của bạn, kèm bản demo nếu bạn chưa có phiên nào.
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://github.com/Atoll92/agent-standup/releases/latest

## Câu hỏi thường gặp

**Có dashboard nào cho tất cả các phiên Claude Code của tôi không?** Agent view của Claude Code liệt kê các phiên chạy nền mà nó khởi chạy. Để thấy mọi phiên trên máy tính, kể cả phiên khởi chạy trong terminal hay VS Code, cùng các phiên Codex hoặc Mistral Vibe bên cạnh, hãy dùng một công cụ theo dõi như Agent Standup.

**Làm sao biết một phiên Claude Code đang chờ tôi?** Một Notification hook gửi cho bạn cảnh báo trên desktop, agent view nhóm các phiên cần nhập liệu, còn Agent Standup gọi bạn vào, với một con số trên thanh trạng thái VS Code chuyển sang màu đỏ. [Hướng dẫn về thông báo](https://agent-standup.com/claude-code-notifications/) của chúng tôi có sẵn hook để bạn sao chép.

**Các công cụ này có tốn token không?** Các công cụ theo dõi ở trên đọc tệp cục bộ và không tốn token nào. Công cụ quản lý tự chạy agent, nên mức sử dụng của chính các agent vẫn được tính như bình thường.
