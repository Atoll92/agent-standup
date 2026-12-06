# Chạy song song nhiều phiên Claude Code
description: Cách chạy nhiều phiên Claude Code cùng lúc mà không giẫm chân nhau (worktree, phiên chạy nền, agent team), và cách biết phiên nào đang cần bạn.

Một phiên Claude Code đã nhanh. Ba bốn phiên cùng lúc còn nhanh hơn, cho tới khi hai phiên sửa cùng một tệp, một phiên đã chờ cấp quyền hai mươi phút mà bạn không để ý, và hạn mức sử dụng cạn sạch trước giờ ăn trưa. Trang này tổng hợp những gì Claude Code cung cấp để chạy các phiên song song, dựa trên tài liệu chính thức của nó, và cách nắm được tất cả chúng.

## 1. Cho mỗi phiên một bản code riêng: worktree

Hai phiên trong cùng một thư mục sẽ sửa cùng những tệp đó, và Claude Code không có khóa nào để ngăn việc này. Cách được tài liệu khuyên dùng là mỗi phiên một git worktree: một bản checkout riêng của cùng repository, trên nhánh riêng (https://code.claude.com/docs/en/worktrees).

```
claude --worktree feature-auth
```

- **`--worktree <name>`** (hoặc `-w`) tạo `.claude/worktrees/<name>/` ở gốc repository, trên một nhánh mới `worktree-<name>`, và khởi chạy phiên ở đó. Nếu không đặt tên, Claude Code tự nghĩ ra một tên. Repository cần có ít nhất một commit.
- **Một pull request cần review:** `claude --worktree "#1234"` (giữ nguyên dấu ngoặc kép).
- **Tệp `.env` và các tệp không được track khác** không có trong worktree mới. Liệt kê chúng trong tệp `.worktreeinclude` ở gốc (cú pháp giống `.gitignore`) và chúng sẽ được sao chép vào.
- **Dọn dẹp:** khi bạn rời một phiên mà worktree không có thay đổi nào, nó bị xóa cùng nhánh của nó; nếu có thay đổi, Claude Code hỏi bạn có muốn giữ lại không.
- **Làm thủ công**, cách truyền thống vẫn dùng được: `git worktree add ../project-feature-a -b feature-a`, rồi `cd ../project-feature-a && claude`.

## 2. Khởi chạy và chuyển giữa các phiên

- **Agent view** (`claude agents`, bản research preview từ Claude Code 2.1.139) liệt kê các phiên của bạn, nhóm theo Needs input, Working và Completed. `claude --bg "your prompt"` khởi chạy một phiên ở chế độ nền; `/bg` bên trong một phiên đưa nó ra nền; Enter trên một dòng sẽ gắn lại vào phiên đó (https://code.claude.com/docs/en/agent-view).
- **Ứng dụng desktop:** **+ New** ở thanh bên (Cmd+N hoặc Ctrl+N), Ctrl+Tab để chuyển, và chế độ chia đôi màn hình để xem hai phiên cạnh nhau (https://code.claude.com/docs/en/desktop).
- **VS Code:** "Open in New Tab" từ Command Palette, mỗi phiên một tab. Chấm xanh dương trên tab nghĩa là đang có yêu cầu cấp quyền chờ, chấm cam nghĩa là Claude đã xong trong lúc tab bị ẩn (https://code.claude.com/docs/en/vs-code).
- **Trong terminal:** mỗi phiên một tab terminal hoặc một pane tmux, mỗi phiên trong worktree riêng.

## 3. Song song ngay trong một phiên: sub-agent và agent team

Không phải lúc nào bạn cũng cần các phiên riêng. Một phiên có thể giao việc cho các **sub-agent**, chạy song song và báo cáo lại cho nó. **Agent team** còn đi xa hơn: các thành viên có ngữ cảnh riêng, nhắn tin cho nhau, được điều phối bởi một phiên trưởng nhóm. Tính năng này còn thử nghiệm và tắt theo mặc định (đặt `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`); các thành viên hiện trong cùng terminal, hoặc trong các pane chia đôi bên trong tmux hay iTerm2 (https://code.claude.com/docs/en/agent-teams). Các thành viên không được đặt vào worktree riêng: tài liệu khuyên nên giao cho mỗi thành viên phụ trách những tệp khác nhau.

## 4. Để mắt tới mức sử dụng

Mọi phiên đều tính vào cùng một gói. Trang agent view nói thẳng: chạy song song mười agent tiêu hạn mức nhanh gần gấp mười lần so với chạy một (https://code.claude.com/docs/en/agent-view). Hãy bắt đầu với hai ba phiên, để mắt tới giới hạn 5 giờ và giới hạn hàng tuần, và dùng mô hình nhỏ hơn cho việc thường ngày.

## 5. Tìm lại một phiên

- `claude --continue` mở lại phiên gần nhất của thư mục hiện tại; `claude --resume` mở một trình chọn, trong đó **Ctrl+A** hiện mọi dự án và **Ctrl+W** hiện mọi worktree của repository (https://code.claude.com/docs/en/sessions).
- Đặt tên phiên ngay khi khởi chạy, `claude -n auth-refactor`, hoặc về sau bằng `/rename`: trình chọn sẽ dễ đọc hơn nhiều.
- Đừng mở lại cùng một phiên trong hai terminal cùng lúc: cả hai sẽ ghi vào một transcript. Thay vào đó, dùng `--fork-session` để tạo một bản sao.

## 6. Xem mọi phiên cùng lúc, và phiên nào đang cần bạn

Đây là phần Claude Code để bạn tự lo: biết, vào bất kỳ lúc nào, mỗi phiên đang làm gì và phiên nào đang chờ. Agent Standup hiển thị mọi phiên Claude Code trên máy tính của bạn, dù được khởi chạy ở đâu (terminal, worktree, VS Code, ứng dụng desktop), thành một cuộc gọi nhóm trực tiếp.

![Agent Standup: các agent của một phiên đang làm việc, chờ nhau, đã xong](../media/hero.jpg)

- **Bảng tổng hợp mọi phiên,** xếp theo thứ tự cái gì cần bạn trước: cần bạn, đến lượt bạn, đang làm, chờ sub-agent, rảnh.
- **"Cần bạn", kèm câu hỏi.** Một phiên đang chờ cấp quyền hoặc chờ câu trả lời được đánh dấu, kèm nội dung nó hỏi và đã chờ bao lâu; trong cuộc gọi, một dòng đỏ nêu tên phiên khác đang chờ bạn.
- **Giới hạn gói của bạn ở trên cùng:** bạn đã dùng bao nhiêu trong khung 5 giờ và khung hàng tuần, đọc từ các tệp đã có sẵn trên máy tính của bạn.
- **Trong VS Code,** số đếm trực tiếp trên thanh trạng thái và một thông báo khi một phiên bắt đầu chờ bạn. **Trong terminal,** plugin `agent-standup-band` hiện một dòng phía trên ô nhập lệnh nêu tên phiên đang chờ.
- **Cả phiên Codex và Mistral Vibe,** trên cùng một bảng.
- **Không cần thiết lập, không tốn token nào.** Nó chỉ đọc các tệp phiên mà Claude Code vốn đã ghi trong `~/.claude/projects`; không gì rời khỏi máy tính của bạn.

## Dùng thử

- **Trong VS Code hoặc Cursor:** tìm "Agent Standup" trong mục Extensions, rồi mở cuộc gọi từ Activity Bar.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`.
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

## Câu hỏi thường gặp

**Nên chạy bao nhiêu phiên cùng lúc?** Tài liệu không đưa ra con số nào. Giới hạn của gói và sự chú ý của chính bạn mới là mức trần thật sự: mỗi phiên dừng lại để hỏi bạn sẽ chờ cho tới khi bạn nhìn tới.

**Worktree có cô lập mọi thứ không?** Không. Chúng dùng chung thư mục `.git` của repository, nên các nhánh và commit là dùng chung, và mọi thứ bên ngoài repository (một cơ sở dữ liệu, một cổng, một dev server đang chạy) vẫn là một thứ duy nhất cho tất cả các phiên.

**Với agent view thì có khác không?** Agent view khởi chạy và liệt kê các phiên; Agent Standup cho thấy bên trong chúng đang làm gì: ai đang chạy lệnh gì, ai đang chờ ai, và đầu ra thật trên một màn hình chia sẻ. Chúng dùng chung rất hợp.
