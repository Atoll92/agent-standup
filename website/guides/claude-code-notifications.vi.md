# Thông báo của Claude Code: khi nó xong việc hoặc đang chờ bạn
description: Nhận thông báo trên desktop hoặc một âm thanh khi Claude Code xong việc hoặc cần bạn cấp quyền: thiết lập có sẵn, hook cho macOS, Linux và Windows, cách khắc phục khi không thấy gì, và một chế độ xem mọi phiên.

Claude Code dừng lại để xin quyền, hoặc làm xong một tác vụ dài, trong lúc bạn đang ở cửa sổ khác. Nếu không có gì báo cho bạn, nó cứ nằm đó chờ. Claude Code có hai cách thông báo cho bạn: một thiết lập có sẵn chạy được trong một số terminal mà không cần cấu hình, và hook chạy được ở mọi nơi. Trang này trình bày cả hai, những gì cần kiểm tra khi thông báo không hiện, và cách để mắt tới nhiều phiên cùng lúc.

## 1. Thiết lập có sẵn

Claude Code có thể tự gửi thông báo trên desktop khi nó cần bạn và có vẻ bạn không ở terminal. Đó là mục **Local notifications** trong `/config`, hoặc khóa `preferredNotifChannel` trong một tệp settings như `~/.claude/settings.json` (https://code.claude.com/docs/en/settings-reference):

| Giá trị | Tác dụng |
|---|---|
| `auto` (mặc định) | Thông báo desktop trong iTerm2, Ghostty và Kitty; ở các terminal khác thì gần như không có gì |
| `terminal_bell` | Rung chuông terminal, trong mọi terminal |
| `iterm2` / `iterm2_with_bell` | Thông báo của iTerm2, có hoặc không có chuông |
| `kitty` / `ghostty` | Thông báo của Kitty hoặc Ghostty |
| `notifications_disabled` | Không có gì |

Ví dụ:

```
{ "preferredNotifChannel": "terminal_bell" }
```

Những điều cần biết (https://code.claude.com/docs/en/terminal-config):

- **iTerm2** chỉ hiện thông báo sau khi bạn bật "Notification Center Alerts" và "Send escape sequence-generated alerts" trong phần cài đặt của nó.
- **Terminal của Apple, terminal tích hợp của VS Code, Warp và hầu hết các terminal khác** không nhận được thông báo desktop nào từ thiết lập này. Hãy dùng hook (phần tiếp theo) hoặc `terminal_bell`.
- **Qua SSH**, hãy đặt kênh một cách tường minh (`iterm2`, `kitty` hoặc `ghostty`) trên máy chạy Claude Code.

## 2. Hook: thông báo trong mọi terminal, trên mọi hệ điều hành

Hook chạy một lệnh của bạn khi Claude Code phát sinh sự kiện (https://code.claude.com/docs/en/hooks). Có hai sự kiện quan trọng ở đây:

- **`Notification`** được kích hoạt khi Claude Code muốn bạn chú ý. Loại `permission_prompt` được kích hoạt khi một yêu cầu cấp quyền đã chờ khoảng sáu giây; `idle_prompt` được kích hoạt khi Claude đã xong khoảng một phút mà bạn chưa gõ gì.
- **`Stop`** được kích hoạt mỗi lần agent chính trả lời xong (không phải khi bạn ngắt nó).

Trên macOS, trong `~/.claude/settings.json`, một thông báo khi nó cần bạn và một thông báo khác khi nó xong:

```
{
  "hooks": {
    "Notification": [
      { "matcher": "", "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs you\" with title \"Claude Code\"'" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command", "command": "osascript -e 'display notification \"Claude Code is done\" with title \"Claude Code\"'" } ] }
    ]
  }
}
```

- **Linux:** dùng `notify-send 'Claude Code' 'Claude Code needs you'` làm lệnh (cần một notification daemon; trên Debian hoặc Ubuntu, cài `libnotify-bin`).
- **Thay bằng âm thanh, trên macOS:** `afplay /System/Library/Sounds/Glass.aiff`.
- **Windows:** tài liệu có một lệnh PowerShell mở hộp thoại thông báo: https://code.claude.com/docs/en/hooks-guide
- **Quá nhiều thông báo "xong"?** `Stop` được kích hoạt sau mỗi câu trả lời, kể cả khi bạn đang xem. Hãy bỏ nó và giữ `Notification`: loại `idle_prompt` của nó báo cho bạn khi Claude đã xong được một phút mà bạn chưa quay lại.
- **Chỉ các yêu cầu cấp quyền:** đặt `"matcher": "permission_prompt"` thay cho `""`.

## Thông báo không hoạt động?

- **macOS, với `osascript`:** thông báo đến từ Script Editor. Nếu nó chưa được cấp quyền, lệnh thất bại mà không báo gì. Hãy cho phép nó trong System Settings → Notifications → Script Editor.
- **Thiết lập có sẵn không hiện gì:** kiểm tra xem chính ứng dụng terminal của bạn đã được phép gửi thông báo trong cài đặt hệ thống chưa.
- **Bên trong tmux:** mặc định thông báo không tới được terminal bên ngoài. Thêm `set -g allow-passthrough on` vào `~/.tmux.conf`, chạy `tmux source-file ~/.tmux.conf`, và khởi động lại Claude Code.
- **Linux qua SSH, trong container hoặc trên server:** `notify-send` không có desktop nào để hiện lên. Thay vào đó, hãy gửi tin nhắn từ hook tới nơi khác (một webhook chat, một dịch vụ thông báo trên điện thoại).
- **Trong extension VS Code:** chấm xanh dương trên tab của một phiên nghĩa là đang có yêu cầu cấp quyền chờ xử lý, chấm cam nghĩa là Claude đã xong trong lúc tab bị ẩn; danh sách phiên có thể lọc theo Needs input (https://code.claude.com/docs/en/vs-code).

## 3. Nhiều phiên: liếc qua là biết phiên nào cần bạn

Hook rất hợp cho một phiên. Khi có ba bốn phiên chạy trong các thư mục khác nhau, một đống thông báo giống hệt nhau không cho biết phiên nào hỏi gì. Agent Standup hiển thị mọi phiên Claude Code trên máy tính của bạn thành một cuộc gọi nhóm trực tiếp, phiên nào cần bạn thì xếp lên trước.

![Agent Standup: trưởng nhóm chờ một sub-agent, một agent khác đang làm, hai agent đã xong](../media/hero.jpg)

- **"Cần bạn", kèm câu hỏi.** Một phiên đang chờ cấp quyền hoặc chờ câu trả lời được đánh dấu đỏ, kèm nội dung nó hỏi và đã chờ bao lâu, trong cuộc gọi, trên bảng tổng hợp mọi phiên, và trên thanh trạng thái VS Code.
- **Trong VS Code**, một thông báo khi một phiên trong workspace của bạn bắt đầu chờ bạn, kèm nút **Go to session**, mỗi lần chờ một thông báo.
- **Bằng tai:** hai tiếng ding sắc khi một agent hỏi bạn điều gì, một tiếng chuông nhẹ khi cả nhóm đã xong.
- **Trong terminal:** plugin miễn phí `agent-standup-band` thêm một dòng phía trên ô nhập lệnh Claude Code, nêu tên phiên khác đang chờ bạn.
- **Không hook, không thiết lập, không tốn token nào.** Nó chỉ đọc các tệp mà Claude Code vốn đã ghi trong `~/.claude`, và không gì rời khỏi máy tính của bạn. Nó cũng hiển thị các phiên Codex và Mistral Vibe.

## Dùng thử

- **Trong VS Code hoặc Cursor:** tìm "Agent Standup" trong mục Extensions, rồi mở cuộc gọi từ Activity Bar.
- **Trong terminal, không cần cài gì** (Node 18 trở lên): `npx @double_geste/agent-standup@latest --open`.
- **Ngay trong Claude Code:** `/plugin install agent-standup-band --marketplace Atoll92/agent-standup` để có dòng phía trên ô nhập lệnh.
- **Dưới dạng ứng dụng desktop** cho macOS, Windows và Linux, tại https://agent-standup.com

## Câu hỏi thường gặp

**Sao thông báo đến trễ vài giây?** Có chủ ý: Claude Code chờ khoảng sáu giây với yêu cầu cấp quyền, và khoảng một phút sau khi xong việc, để bạn không bị thông báo về thứ mình đang nhìn.

**Tôi có nhận được trên điện thoại không?** Hook có thể gửi tin nhắn tới bất cứ đâu mà một lệnh gửi được: một webhook chat hoặc một dịch vụ thông báo đẩy. Remote Control của Claude Code cũng có thông báo đẩy trên điện thoại: https://code.claude.com/docs/en/remote-control

**Agent Standup có thay thế hook không?** Không, chúng bổ trợ cho nhau. Hook báo cho bạn về một sự kiện; Agent Standup cho thấy tất cả các phiên của bạn đang làm gì, và mỗi phiên hỏi gì, ở cùng một chỗ.
