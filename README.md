# Web Script

Tổng hợp userscript cá nhân cho trình duyệt desktop (Facebook & YouTube) — làm cho vui, bảo trì theo tâm trạng.

![Userscript](https://img.shields.io/badge/type-userscript-blue)
![Tampermonkey](https://img.shields.io/badge/Tampermonkey-supported-green)
![Violentmonkey](https://img.shields.io/badge/Violentmonkey-supported-green)
![Maintenance](https://img.shields.io/badge/maintenance-best%20effort-yellow)

## Danh sách script

Cài [Tampermonkey](https://www.tampermonkey.net/) hoặc [Violentmonkey](https://violentmonkey.github.io/), rồi bấm **Cài đặt** ở bảng dưới.

| Nền tảng | Script | Phiên bản | Tài liệu | Cài đặt |
|---|---|---|---|---|
| **Facebook** | Facebook Advanced | `1.2.10` | [README](facebook-script/README.md) | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/facebook-script/facebook-advanced.user.js) |
| **YouTube** | YouTube Premium | `3.5.0` | [README](youtube-script/README.md) | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-premium.user.js) |
| **YouTube** | Ad Skip + SponsorBlock | `2.3.0` | [README](youtube-script/README.md) | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-adskip-sponsorblock.user.js) |
| **YouTube** | Trình tải video | `2.0.1` | [README](youtube-script/README.md) | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-downloader.user.js) |
| **YouTube** | Dọn dẹp giao diện | `2.4.0` | [README](youtube-script/README.md) | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-ui-cleaner.user.js) |

## Cấu trúc thư mục

- [`facebook-script/`](facebook-script/) — mã nguồn tách module trong `src/`, build bằng `node facebook-script/build.mjs`
- [`youtube-script/`](youtube-script/) — 4 userscript độc lập

## Lưu ý

- Chỉ nhắm tới trình duyệt **desktop**.
- Gặp lỗi do Facebook / YouTube đổi DOM, mở [Issue](https://github.com/Sang-gg/web-script/issues) kèm tên + phiên bản script.
- Tác giả: **Pan** — [@Sang-gg](https://github.com/Sang-gg)
