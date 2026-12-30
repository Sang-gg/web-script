# Facebook Advanced

Userscript cá nhân làm Facebook desktop dùng đỡ khổ hơn: lọc quảng cáo (cả bảng tin lẫn cột phải), gợi ý, Reels, Stories, bài AI, từ khóa/regex; khuếch đại âm lượng (hỗ trợ `MediaSourceHandle`), PiP, tự chọn "Tất cả bình luận", làm sạch liên kết — kèm giao diện phong cách **Blue Archive** (Tactical Night) và nút icon Halo trên thanh topbar.

> **Trạng thái dự án: làm cho vui, bảo trì theo tâm trạng.**
> Script chạy tốt tại thời điểm viết. Facebook đổi DOM/CSS hoặc kỹ thuật ẩn nhãn quảng cáo là có thể hỏng, và tôi sửa khi rảnh. Gặp lỗi cứ mở Issue, không hứa sửa nhanh.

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
| **Facebook Advanced** | `1.3.4` | Lọc bảng tin & cột phải, đổi logo Facebook & favicon, thu gọn thanh trái kiểu YouTube, ẩn/hiện thanh phải, khuếch đại âm lượng, PiP, tự mở tất cả bình luận, làm sạch liên kết, giao diện Blue Archive (Tối), song ngữ VI/EN | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/facebook-script/facebook-advanced.user.js) |

3. Tải lại trang Facebook (`facebook.com` hoặc `web.facebook.com`).


**Chỉ nhắm tới trình duyệt desktop.** Tôi không làm hay kiểm thử cho điện thoại, nên trên mobile không đảm bảo chạy.

---

## Mở bảng cài đặt & Phím tắt

- Bấm **nút icon Halo** ở góc trên bên phải thanh topbar (cạnh Menu / Messenger / Thông báo / Tài khoản), kèm badge đỏ hồng kiểu MomoTalk hiện số mục đã ẩn trong phiên (`Esc` để đóng).
- Nhấn giữ **logo Facebook** ~0.5 giây.
- Menu tiện ích: **Facebook Advanced**.
- Phím tắt video: **`Q`** bật/tắt PiP; **`,`** / **`.`** tua lùi/tiến từng khung hình khi video đang tạm dừng; **giữ chuột** >300ms ở vùng trống trên Reels để tua 2x.

---

## Chi tiết tính năng

### ◈ Bảng tin
- **Ẩn bài viết Được tài trợ**: giải mã cả nhãn `aria-label`, `aria-labelledby` trỏ ra ngoài bài, chuỗi `<svg><use xlink:href="#...">` (tới 20 tầng), link `/ads/about/`, và khối **`Được tài trợ`** ở cột phải (`[role="complementary"]`, lọc ký tự ẩn `\u200b`).
- **Ẩn bài viết Gợi ý cho bạn**, **Những người bạn có thể biết**, **hàng Reels trên Bảng tin**, **thanh Tin (Stories)**, **bài viết gắn nhãn AI**.
- **Tự động mở "Xem thêm"** trên bài viết dài.
- **Lọc theo từ khóa / regex**: mỗi dòng 1 mục, dòng bắt đầu bằng `#` là ghi chú, hỗ trợ `re:/pattern/i`.
- **Mở rộng Bảng tin Trang chủ**: chọn `800–1400 px` hoặc `Toàn màn hình`, tự gấp gọn cột phải nếu sau khi ẩn quảng cáo không còn nội dung hiển thị.

### ▸ Video & Âm thanh
- **Khuếch đại âm lượng vượt 100%** (`1.0x–4.0x`): dùng Web Audio + limiter chống méo, hỗ trợ `srcObject` / `MediaSourceHandle` / `MediaSource` / `ManagedMediaSource` / `Blob` / `MediaStream`. *(Mặc định tắt để tránh đụng script tăng âm riêng nếu bạn còn bật.)*
- **Cố định tốc độ phát** (`0.5x–3.0x`).
- **Giữ chuột trên Reels để tua 2x**.
- **Picture-in-Picture (`Q`)**: chặn Facebook tự tạm dừng video khi cuộn đi hoặc chuyển tab.
- **Tự dừng video khi cuộn qua**, **luôn hiện thanh điều khiển video**, **tua từng khung hình (`,` / `.`)**.

### ◇ Riêng tư & Bình luận
- **Tự chọn "Tất cả bình luận"** thay cho "Phù hợp nhất" / "Bình luận hàng đầu". *(Mặc định tắt.)*
- **Tự mở phản hồi thu gọn** ("Xem thêm phản hồi").
- **Làm sạch liên kết theo dõi** (`fbclid`, `utm_*`, `mibextid`, `__cft__`, `__tn__`...).
- **Mở thẳng liên kết ngoài**: bỏ qua trang trung gian `l.facebook.com/l.php` (chỉ cho phép `http:` / `https:`).
- **Chế độ chụp màn hình**: làm mờ avatar, tên người, tên nhóm, tên thẻ Tin và lời nhắc soạn bài chứa tên bạn (loại trừ icon game/shortcut).
- **Chặn "Đã xem" Story**: chặn request `storiesUpdateSeenState` qua `fetch`, `XMLHttpRequest` và `navigator.sendBeacon` kèm phản hồi giả `200 OK` (mặc định tắt; nên tải lại trang sau khi bật).

### ◐ Giao diện
- **Đổi logo Facebook**: 6 mẫu logo tròn SVG (vector sắc nét, nhúng sẵn không cần mạng ngoài) cùng tùy chọn mặc định, áp dụng đồng thời cho logo góc trái (Trang chủ & Reels) và favicon tab trình duyệt.
- **Chủ đề đen AMOLED** (`#000000` cho dark mode Facebook).
- **Ẩn chấm xanh hoạt động** (khớp DOM `span`/`div[data-visualcompletion="ignore"]` thực tế).
- **Ẩn chấm số đỏ trên tab**, **tắt hiệu ứng chuyển cảnh**, **ẩn lối tắt Meta AI / quảng cáo** (ẩn cả `<li>` ở thanh điều hướng).
- **Thu gọn thanh trái kiểu YouTube**: thêm nút `≡` bên trái logo Facebook để thu/mở thanh Lối tắt thành dải icon `68px` (nhớ trạng thái và tự hiện tooltip khi rê chuột; tự ẩn trên trang phụ không có thanh Lối tắt).
- **Ẩn thanh bên phải**: công tắc trong mục **Giao diện** để ẩn cột bên phải (`#right_rail_container`) ở Trang chủ và khi mở bài viết, giữ nguyên khung bình luận Reels/Ảnh.
- **CSS tùy chỉnh riêng** áp dụng trực tiếp lên trang.
- Panel Shadow DOM dùng giao diện **Night (Tối)**.

### ≡ Hệ thống
- **Thống kê phiên hiện tại**: số quảng cáo, gợi ý, PYMK, dải Reels, bài AI và từ khóa đã ẩn.
- **Ngôn ngữ giao diện (`Auto` / `Tiếng Việt` / `English`)**: tự động theo ngôn ngữ Facebook hoặc trình duyệt, có thể đổi thủ công trong mục **Thống kê**.
- **Xuất / Nhập cấu hình (`.json`)**, **Quét lại bảng tin**, **Đặt lại mặc định**, **Log debug `[FB-Adv]`** trong Console.

---

## Cấu trúc mã nguồn & Build

Mã nguồn được tách trong `src/` (không dùng dependency ngoài) và ghép lại thành [facebook-advanced.user.js](facebook-advanced.user.js) để cài trên Tampermonkey:

```bash
node build.mjs
```

- `00-meta.js` (header `==UserScript==`) · `01b-logos.js` (6 logo tròn SVG) · `01-core.js` (cấu hình, tiện ích, SVG) · `02-page-css.js` (CSS động & favicon) · `03-feed-filter.js` (lọc bảng tin & cột phải) · `04-media.js` (âm thanh, video, PiP) · `05-comments-links.js` (bình luận & liên kết) · `06-ui-css.js` (CSS giao diện) · `07-ui.js` (panel, topbar, nút `≡`) · `08-boot.js` (phím tắt, observer, khởi động).

---

## Câu hỏi thường gặp

**Script không chạy hoặc nút Halo không hiện?**
Kiểm tra tiện ích đã bật, script ở trạng thái *enabled*, đúng phiên bản mới nhất trên Tampermonkey và đã tải lại Facebook. Nếu màn hình quá hẹp không hiện nút Messenger trên topbar, vẫn mở bảng được bằng cách nhấn giữ logo Facebook hoặc menu Tampermonkey.

**Vẫn còn lọt quảng cáo sau khi Facebook cập nhật?**
Khả năng cao Facebook vừa đổi cách ẩn nhãn `"Được tài trợ"` hoặc cấu trúc cột phải. Mở [Issue](https://github.com/Sang-gg/web-script/issues) ghi rõ phiên bản script, trình duyệt, trình quản lý userscript và vị trí bị lọt (bảng tin giữa hay cột phải). Tôi xem khi có thời gian.

---

## Lưu ý

- Đây là userscript chạy **phía trình duyệt** (DOM/CSS + Web Audio), không sửa máy chủ hay vượt qua giới hạn tài khoản của Facebook.
- Chia sẻ cho mục đích **học tập và dùng cá nhân**.
- Việc chặn quảng cáo hoặc chỉnh giao diện có thể vi phạm Điều khoản dịch vụ của Meta/Facebook. Tự chịu trách nhiệm khi dùng.
- Dự án không liên kết với, không được tài trợ hay xác nhận bởi Meta/Facebook hoặc Nexon/Blue Archive.

---

## Tác giả

**Pan** — [@Sang-gg](https://github.com/Sang-gg)
