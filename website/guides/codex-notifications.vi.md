# Thông báo của Codex: biết khi Codex xong việc hoặc cần bạn
description: Nhận thông báo khi Codex CLI xong một lượt hoặc chờ bạn phê duyệt: tui.notifications, chương trình notify (kèm một script để sao chép), và một chế độ xem mọi phiên Codex.

Codex có thể làm một tác vụ suốt nhiều phút. Bạn chuyển sang cửa sổ khác, rồi hoặc là quay lại kiểm tra quá thường xuyên, hoặc là quay lại rất lâu sau khi nó đã dừng để hỏi bạn điều gì đó. Codex có hai thiết lập cho việc này, và chúng dùng cho những trường hợp khác nhau. Trang này trình bày cả hai, kèm một script bạn có thể sao chép, và một cách xem mọi phiên Codex cùng lúc mà không cần thiết lập gì.

## 1. Thông báo có sẵn trong terminal

Codex CLI có thể tự thông báo cho bạn, từ terminal nơi nó chạy. Trong `~/.codex/config.toml`:

```
[tui]
notifications = true
```

Có ba khóa điều khiển việc này, theo tài liệu tham khảo cấu hình chính thức (https://developers.openai.com/codex/config-reference):

- **`tui.notifications`**: `true` để bật, hoặc một danh sách để chỉ giữ một số sự kiện, ví dụ `["agent-turn-complete", "approval-requested"]`: lúc kết thúc một lượt, và lúc một lệnh chờ bạn phê duyệt.
- **`tui.notification_method`**: `auto` (mặc định), `osc9` hoặc `bel`. Ở chế độ `auto`, Codex gửi một chuỗi OSC 9 khi terminal của bạn có vẻ hỗ trợ, mà một số terminal hiển thị thành thông báo desktop, còn không thì rung chuông terminal.
- **`tui.notification_condition`**: `unfocused` (mặc định: chỉ khi terminal không ở phía trước) hoặc `always`.

Nếu không thấy gì, có lẽ terminal của bạn bỏ qua OSC 9, hoặc để chuông ở chế độ im lặng: hãy thử `notification_method = "bel"` và bật chuông hoặc "visual bell" trong cài đặt terminal.

## 2. Chương trình của riêng bạn, với `notify`

Để có thông báo desktop thật trong mọi terminal, một âm thanh, hay một tin nhắn tới điện thoại hoặc ứng dụng chat, Codex có thể chạy một chương trình của bạn. Trong `~/.codex/config.toml` ở cấp người dùng (Codex bỏ qua `notify` trong `.codex/config.toml` riêng của một dự án):

```
notify = ["python3", "/Users/you/.codex/notify.py"]
```

Codex chạy nó với một đối số: một đối tượng JSON gồm `type`, `thread-id`, `turn-id`, `cwd`, `input-messages` và `last-assistant-message` (https://developers.openai.com/codex/config-advanced). Hiện tại `notify` chỉ được kích hoạt với `agent-turn-complete`, tức lúc kết thúc một lượt, chứ không phải khi một lệnh chờ bạn phê duyệt: hãy dùng `tui.notifications` ở trên cho việc đó.

Một script nhỏ cho macOS và Linux, không cần cài gì trên Mac (nó dùng `osascript`; trên Linux thì `notify-send`):

```
#!/usr/bin/env python3
import json, platform, subprocess, sys

event = json.loads(sys.argv[1])
if event.get("type") != "agent-turn-complete":
    sys.exit(0)
title = "Codex is done"
text = (event.get("last-assistant-message") or "Turn complete")[:180]

if platform.system() == "Darwin":
    subprocess.run(["osascript", "-e", "on run argv",
                    "-e", "display notification (item 1 of argv) with title (item 2 of argv)",
                    "-e", "end run", text, title])
else:
    subprocess.run(["notify-send", title, text])
```

Trên macOS, lần đầu thông báo đến từ "Script Editor": hãy cho phép nó trong System Settings → Notifications nếu thông báo không hiện. Trang chính thức có cùng ý tưởng với `terminal-notifier`, bằng Python, TypeScript, Go và nhiều ngôn ngữ khác.

## 3. Mọi phiên Codex cùng lúc, không cần thiết lập

Thông báo chỉ cho bạn biết về từng phiên một. Nếu bạn chạy nhiều phiên Codex, hoặc Codex cạnh Claude Code, Agent Standup hiển thị tất cả cùng nhau thành một cuộc gọi nhóm trực tiếp: ai đang làm việc (và đang chạy lệnh gì), lượt của ai đã xong, và đầu ra thật của những gì mỗi agent đã chạy.

![Agent Standup hiển thị một phiên Codex: agent chia sẻ màn hình với test đang lỗi và bản sửa](../media/codex-poster.jpg)

- **Không cần cấu hình gì.** Nó đọc các tệp mà Codex vốn đã ghi trong `~/.codex/sessions` (CLI và ứng dụng desktop, kể cả các phiên đã nén) và không bao giờ ghi vào đó. Không hook, không sửa `config.toml`, không tốn token nào.
- **Bảng tổng hợp mọi phiên**, phiên nào đang chờ bạn thì xếp lên trước, gồm cả Codex, Claude Code và Mistral Vibe.
- **Trong VS Code**, số đếm trực tiếp trên thanh trạng thái cho thư mục bạn đang mở, và một tiếng chuông nhẹ khi cả nhóm đã làm việc một lúc rồi im lặng.
- **Nói thật về giới hạn:** một lệnh Codex đang chờ bạn phê duyệt chưa hiện thành "cần bạn" (với phiên Claude Code và Mistral Vibe thì có). Hãy giữ `tui.notifications` bật cho các yêu cầu phê duyệt.

## Dùng thử

- **Trong VS Code hoặc Cursor:** tìm "Agent Standup" trong mục Extensions, rồi mở cuộc gọi từ Activity Bar.
- **Trong terminal, không cần cài gì** (Node 18 trở lên; Node 22.15+ để đọc các phiên đã nén của Codex): `npx @double_geste/agent-standup@latest --open`.
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

## Câu hỏi thường gặp

**Tôi có cần cả hai thiết lập không?** `tui.notifications` là đủ nếu bạn làm việc trong một terminal hiển thị được thông báo OSC 9. Thêm `notify` cho mọi thứ khác: một âm thanh, điện thoại của bạn, một kênh chat, hoặc một thông báo không phụ thuộc vào terminal.

**Sao không có gì xảy ra khi terminal đang ở phía trước?** `tui.notification_condition` mặc định là `unfocused`. Đặt nó thành `"always"` để được thông báo cả khi đó.

**Agent Standup có gửi các phiên của tôi đi đâu không?** Không. Nó đọc chúng trên máy tính của bạn và hiển thị ngay tại đó. Xem trang quyền riêng tư: https://agent-standup.com/privacy/
