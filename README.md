# Lẩu Game Download

Web menu tải game chạy trên GitHub Pages tại **https://khahdihdz.github.io/game/**

- Trang tĩnh thuần HTML/CSS/JS, không cần build.
- Danh sách game nằm trong `data/games.json` — mỗi game là một bài đăng có ảnh bìa, ảnh chụp màn hình, thông tin phiên bản/dung lượng và link tải (link chính + link dự phòng).
- Link bài đăng của từng game có dạng `https://khahdihdz.github.io/game/#game/<slug>`, ví dụ `#game/co-dau-giay-9`.

## Đăng game mới

1. Mở `data/games.json`, thêm một mục mới vào mảng `games` theo mẫu dưới đây.
2. Commit lên nhánh `main`. GitHub Pages tự cập nhật sau khoảng 1 phút.

```json
{
  "slug": "ten-game-khong-dau",
  "title": "Tên Game",
  "platform": "Android",
  "type": "download",
  "categories": ["Việt hóa", "Menu MOD"],
  "version": "1.0.0 · VI-MOD v1",
  "size": "250 MB",
  "sizeBytes": 262144000,
  "requirement": "Android 7.0+",
  "updatedAt": "2026-12-25",
  "featured": false,
  "cover": "https://…/anh-bia.png",
  "screenshots": ["https://…/shot-1.png"],
  "description": "Giới thiệu ngắn về game.",
  "features": ["Việt hóa toàn bộ", "Menu MOD kéo thả"],
  "downloads": [
    { "label": "Tải APK — Gofile", "host": "Gofile", "url": "https://gofile.io/d/…", "primary": true },
    { "label": "Link dự phòng — Pixeldrain", "host": "Pixeldrain", "url": "https://pixeldrain.com/u/…" }
  ],
  "fileName": "TenGame_VI-MOD-v1.apk",
  "sha256": "…",
  "detailUrl": "https://play.laublog.cv/game/ten-game",
  "installNote": "Cách cài đặt…"
}
```

Game chơi trên trình duyệt dùng `"platform": "Web"`, `"type": "play"` và link trong `downloads` là link chơi ngay.

## Bật GitHub Pages (lần đầu)

Repo `khahdihdz/game` → **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
