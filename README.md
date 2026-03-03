# Auto Scroll for Reels & Shorts Extension

Extension trình duyệt tự động cuộn sang video tiếp theo khi xem Facebook Reels và YouTube Shorts.

## Cài đặt

1. Mở Chrome/Edge và truy cập `chrome://extensions/` hoặc `edge://extensions/`
2. Bật "Developer mode" (góc trên bên phải)
3. Click "Load unpacked"
4. Chọn thư mục chứa extension này
5. Extension sẽ xuất hiện trong danh sách

## Sử dụng

1. Truy cập Facebook Reels (facebook.com/reel/...) hoặc YouTube Shorts (youtube.com/shorts/...)
2. Extension sẽ tự động hoạt động
3. Khi video kết thúc, tự động cuộn sang video tiếp theo
4. Click vào icon extension để bật/tắt tính năng
5. Nhấn **Ctrl+Shift+A** (hoặc **Cmd+Shift+A** trên Mac) để bật/tắt nhanh
6. Click nút "⚙️ Cài đặt" trong popup để tùy chỉnh thời gian chờ

## Tính năng

- ✅ Tự động phát hiện khi video Reels/Shorts kết thúc
- ✅ Tự động cuộn sang video tiếp theo
- ✅ Hỗ trợ Facebook Reels và YouTube Shorts
- ✅ Tùy chỉnh phương thức cuộn riêng cho từng platform (Keyboard/Scroll/Click)
- ✅ Toggle bật/tắt dễ dàng qua popup
- ✅ Tùy chỉnh thời gian chờ trước khi cuộn (0-5000ms)
- ✅ Phím tắt Ctrl+Shift+A (hoặc Cmd+Shift+A trên Mac) để bật/tắt nhanh
- ✅ Trang cài đặt chi tiết
- ✅ Lưu trạng thái bật/tắt

## Cấu trúc file

```
auto-scroll-reels-fb/
├── manifest.json       # Cấu hình extension
├── background.js       # Service worker xử lý keyboard shortcut
├── content.js          # Script chính xử lý auto-scroll
├── popup.html          # Giao diện popup
├── popup.js            # Logic popup
├── settings.html       # Trang cài đặt
├── settings.js         # Logic trang cài đặt
└── icons/              # Icon extension
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

