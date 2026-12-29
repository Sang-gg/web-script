# YouTube Script

Bốn userscript nhỏ làm YouTube dùng đỡ khổ hơn: giao diện kiểu Premium, bỏ qua quảng cáo + SponsorBlock, nút mở trang tải video, và tùy chỉnh giao diện / dọn dẹp nội dung.

> **Trạng thái dự án: làm cho vui, bảo trì theo tâm trạng.**
> Script chạy tốt tại thời điểm viết. YouTube đổi giao diện là có thể hỏng, và tôi sửa khi rảnh. Gặp lỗi cứ mở Issue, không hứa sửa nhanh.

![Userscript](https://img.shields.io/badge/type-userscript-blue)
![Tampermonkey](https://img.shields.io/badge/Tampermonkey-supported-green)
![Violentmonkey](https://img.shields.io/badge/Violentmonkey-supported-green)
![Maintenance](https://img.shields.io/badge/maintenance-best%20effort-yellow)



---

## Cài đặt

1. Cài trình quản lý userscript: [Tampermonkey](https://www.tampermonkey.net/) hoặc [Violentmonkey](https://violentmonkey.github.io/).
2. Bấm **Cài đặt** ở bảng rồi chọn **Install**.

| Script | Phiên bản | Làm được gì | Cài đặt |
|---|---|---|---|
| **YouTube Premium** | `3.5.0` | Đổi giao diện sang kiểu Premium (chỉ phía trình duyệt), mini player, PiP, tăng âm lượng, chỉnh tốc độ | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-premium.user.js) |
| **YouTube: Ad Skip + SponsorBlock** | `2.3.0` | Bỏ qua quảng cáo, xoá popup anti-adblock, SponsorBlock (vạch màu, toast hoàn tác, menu cấu hình) | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-adskip-sponsorblock.user.js) |
| **YouTube: Trình tải video** | `2.0.1` | Thêm nút trên video và Shorts, bấm vào sẽ mở `app.ytsave.to` ở tab mới và tự điền link | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-downloader.user.js) |
| **YouTube: Tùy chỉnh giao diện & Dọn dẹp** | `2.4.0` | Dọn dẹp YouTube theo bộ lọc tùy chọn với bảng bật/tắt riêng từng mục (chỉ DOM/CSS, mở từ menu userscript) | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-ui-cleaner.user.js) |

Bốn script độc lập nhau, cài cái nào cũng được.

3. Tải lại trang YouTube.

**Chỉ nhắm tới trình duyệt desktop.** Tôi không làm hay kiểm thử cho điện thoại, nên trên mobile không đảm bảo chạy.

---

## Chi tiết từng script

### YouTube Premium

- Logo và badge Premium, đổi tiêu đề trang theo kiểu Premium
- Tăng âm lượng vượt mức mặc định
- Mini player
- Picture-in-Picture: phím tắt `Q` hoặc nút trên trình phát
- Chỉnh tốc độ phát: phím tắt `[` / `]` (điều chỉnh), `\` (đặt lại) hoặc nút trên trình phát

Đây là **lớp giao diện và vài tính năng chạy phía trình duyệt**, không phải tài khoản YouTube Premium thật. Những thứ Premium làm ở phía server, như tải offline hay phát nền trên mobile, script này không có.

### YouTube: Ad Skip + SponsorBlock

- Bỏ qua quảng cáo video, lọc dữ liệu quảng cáo từ payload `/youtubei/v1/player`
- Xoá cảnh báo anti-adblock
- Theo dõi và bỏ qua quảng cáo trong Shorts
- Tự skip đoạn tài trợ, intro, outro... dựa trên dữ liệu cộng đồng [SponsorBlock](https://sponsor.ajay.app) (truy vấn bằng hash prefix để giữ riêng tư, kèm vạch màu trên thanh tua, toast hoàn tác và menu bật/tắt trong trình quản lý userscript)

Đây là script dễ hỏng nhất vì phụ thuộc cấu trúc nội bộ của YouTube.

### YouTube: Trình tải video

- Gắn nút tải trực tiếp vào thanh điều khiển của trình phát (`/watch`) và nút nổi trên Shorts (`/shorts/*`)
- Mở [app.ytsave.to](https://app.ytsave.to) kèm `#url=...` ở tab mới để trang tự điền và lấy link tải

Việc tải do dịch vụ bên thứ ba đó làm. Script không tự tải hay lưu video, và nếu trang kia đổi hoặc sập thì nút này hết tác dụng.

### YouTube: Tùy chỉnh giao diện & Dọn dẹp

Chỉ thao tác DOM/CSS theo 4 nhóm bộ lọc, bấm **Dọn dẹp giao diện YouTube** trong menu trình quản lý userscript để mở bảng bật/tắt từng mục (lưu bằng `GM_getValue`/`GM_setValue`):

- **Quảng cáo & nội dung tài trợ**: ẩn badge/slot quảng cáo, promoted sparkles, masthead, companion ad, thẻ feed và kệ Shorts có nhãn tài trợ
- **Mua sắm, hội viên & ủng hộ**: ẩn kệ hàng hóa/sản phẩm, nút `Tham gia kênh này`, nút/kệ `Buy` / `Mua` / `Cửa hàng` / `Super Thanks` / `Thanks`
- **Trình phát video**: ẩn lớp phủ quảng cáo (`.ytp-ad-*`), thẻ kết thúc (`.ytp-ce-*`), watermark, icon info cards, overlay tạm dừng và lưới gợi ý fullscreen
- **Giao diện, nút bấm & thanh điều hướng**: ẩn nút `Thao tác khác`, `Chuyển đến trang cộng đồng`, `Lưu vào danh sách phát`, `Tạo đoạn video`, `Khuấy động (Hype)` (kèm tùy chọn ẩn điểm/nhãn), `Đặt câu hỏi` (Ask AI), `Tải xuống`, `#flexible-item-buttons`, mục `Khác` & liên kết cuối thanh bên, popup mealbar, khảo sát (`Poll`), side rail và kệ feed

---

## Câu hỏi thường gặp

**Script không chạy?**
Kiểm tra: tiện ích đã bật, script ở trạng thái *enabled*, đã tải lại YouTube, không trùng chức năng với tiện ích khác (ví dụ adblock có sẵn).

**Hỏng sau khi YouTube cập nhật?**
Khả năng cao là đúng vậy. Mở [Issue](https://github.com/Sang-gg/web-script/issues) ghi rõ tên + phiên bản script, trình duyệt, trình quản lý userscript và cách tái hiện lỗi. Tôi xem khi có thời gian.

**Có nặng máy không?**
Không chạy vòng lặp `setInterval` ngầm: các script hoạt động theo sự kiện của trình phát (`timeupdate`, `MutationObserver`, `yt-navigate-finish`) nên gần như không tốn CPU khi không xem video hoặc để tab ở nền.

---

## Lưu ý

- Chia sẻ cho mục đích **học tập và dùng cá nhân**.
- Chặn quảng cáo hoặc tải nội dung có thể vi phạm [Điều khoản dịch vụ của YouTube](https://www.youtube.com/t/terms) và có thể ảnh hưởng tài khoản của bạn. Tự chịu trách nhiệm khi dùng.
- Hãy ủng hộ các nhà sáng tạo nội dung bạn thích.
- Dự án không liên kết với, không được tài trợ hay xác nhận bởi YouTube/Google.

---

## Tác giả

**Pan** — [@Sang-gg](https://github.com/Sang-gg)