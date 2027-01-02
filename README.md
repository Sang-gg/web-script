# Web Script

Mấy userscript cá nhân tôi viết để dùng Facebook và YouTube trên trình duyệt desktop đỡ phiền hơn. Dự án làm cho vui, rảnh thì sửa; nếu Facebook hay YouTube đổi DOM/CSS làm hỏng script thì bạn mở Issue, tôi không hứa sửa nhanh.

## Cài đặt

1. Cài [Tampermonkey](https://www.tampermonkey.net/) hoặc [Violentmonkey](https://violentmonkey.github.io/).
2. Bấm **Cài đặt** ở bảng dưới rồi chọn Install.
3. Tải lại trang Facebook (`facebook.com` hoặc `web.facebook.com`) hay YouTube (`youtube.com`).

| Nền tảng | Script | Phiên bản | Tóm tắt | Cài đặt |
| --- | --- | --- | --- | --- |
| Facebook | [Facebook Advanced](#facebook-advanced) | `1.3.6` | Lọc bảng tin và cột phải, đổi logo và favicon, thu gọn thanh trái, ẩn thanh phải, khuếch đại âm lượng, PiP, nút tải Video/Reels qua `fsave.net`, tự chọn tất cả bình luận, làm sạch link, song ngữ VI/EN | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/facebook-script/facebook-advanced.user.js) |
| YouTube | [YouTube Premium](#youtube-premium) | `3.5.0` | Giao diện kiểu Premium ở phía trình duyệt, mini player, PiP, tăng âm lượng, chỉnh tốc độ | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-premium.user.js) |
| YouTube | [Ad Skip + SponsorBlock](#ad-skip--sponsorblock) | `2.3.0` | Bỏ qua quảng cáo, xoá popup anti-adblock, tích hợp SponsorBlock | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-adskip-sponsorblock.user.js) |
| YouTube | [Trình tải video](#trình-tải-video) | `2.0.1` | Thêm nút trên video và Shorts để mở `app.ytsave.to` kèm link sẵn | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-downloader.user.js) |
| YouTube | [Tùy chỉnh giao diện & Dọn dẹp](#tùy-chỉnh-giao-diện--dọn-dẹp) | `2.4.0` | Ẩn các thành phần YouTube qua bảng bật/tắt riêng từng mục | [Cài đặt](https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-ui-cleaner.user.js) |

Các script chạy độc lập nhau, thích cái nào thì cài cái đó. Tôi chỉ viết và test trên trình duyệt desktop, không đảm bảo chạy trên điện thoại.

## Facebook Advanced

Panel cài đặt dùng giao diện tối kiểu Blue Archive, hiển thị trong Shadow DOM. Có 3 cách mở: bấm nút bánh răng ở góc trên bên phải thanh topbar (cạnh Menu, Messenger, Thông báo, Tài khoản; có badge đếm số mục đã ẩn trong phiên, bấm `Esc` để đóng), nhấn giữ logo Facebook khoảng 0.5 giây, hoặc chọn "Facebook Advanced" trong menu Tampermonkey/Violentmonkey.

Phím tắt khi xem video: `Q` để bật/tắt PiP, `,` và `.` để tua lùi/tiến từng khung hình lúc tạm dừng, giữ chuột hơn 300ms ở vùng trống trên Reels để tua 2x.

### Bảng tin

- Ẩn bài "Được tài trợ" bằng cách dò `aria-label`, `aria-labelledby` trỏ ra ngoài bài, chuỗi `<svg><use xlink:href="#...">` (tới 20 tầng), link `/ads/about/`, và khối quảng cáo ở cột phải (`[role="complementary"]`, lọc ký tự ẩn `\u200b`).
- Ẩn bài "Gợi ý cho bạn", "Những người bạn có thể biết" (PYMK), hàng Reels, thanh Tin (Stories) và bài gắn nhãn AI.
- Tự bấm "Xem thêm" với bài viết dài.
- Lọc theo từ khóa hoặc regex (mỗi dòng một mục, dòng bắt đầu bằng `#` là ghi chú, hỗ trợ `re:/pattern/i`).
- Mở rộng độ rộng bảng tin Trang chủ từ `800–1400 px` hoặc toàn màn hình; tự thu gọn cột phải nếu sau khi lọc quảng cáo không còn gì hiển thị.

### Video và âm thanh

- Khuếch đại âm lượng `1.0x–4.0x` bằng Web Audio kèm limiter chống méo, hỗ trợ `srcObject`, `MediaSourceHandle`, `MediaSource`, `ManagedMediaSource`, `Blob` và `MediaStream`. Mặc định tắt để khỏi đụng nếu bạn còn bật script tăng âm riêng.
- Cố định tốc độ phát (`0.5x–3.0x`), giữ chuột trên Reels để tua 2x, tự dừng video khi cuộn qua, luôn hiện thanh điều khiển video, tua từng khung hình.
- PiP (`Q`) chặn Facebook tự tạm dừng video khi cuộn đi hoặc chuyển tab.
- Nút tải Video và Reels ở 2 vị trí (thanh Like/Bình luận/Chia sẻ dưới bài video Bảng tin và cột nút dọc bên phải Reels): đọc `videoFBID` từ React fiber hoặc link `/reel/` / `/videos/` rồi mở `fsave.net/vi#url=...` (hoặc `/en#url=...`) để tự điền và gửi form (phụ thuộc trang bên thứ ba, có thể yêu cầu captcha).

### Riêng tư và bình luận

- Tự chuyển bộ lọc sang "Tất cả bình luận" thay cho "Phù hợp nhất" hoặc "Bình luận hàng đầu" (mặc định tắt), tự mở các phản hồi bị thu gọn.
- Xoá tham số theo dõi khỏi link (`fbclid`, `utm_*`, `mibextid`, `__cft__`, `__tn__`...).
- Mở thẳng link ngoài, bỏ qua trang trung gian `l.facebook.com/l.php` (chỉ nhận `http:` và `https:`).
- Chế độ chụp màn hình làm mờ avatar, tên người, tên nhóm, tên thẻ Tin và lời nhắc soạn bài chứa tên bạn (trừ icon game/shortcut).
- Chặn "Đã xem" Story bằng cách chặn request `storiesUpdateSeenState` qua `fetch`, `XMLHttpRequest` và `navigator.sendBeacon` rồi trả phản hồi giả `200 OK` (best-effort: có thể trượt khi Meta đổi mutation/`doc_id`; mặc định tắt, nên tải lại trang sau khi bật hoặc tắt).

### Giao diện

- Đổi logo Facebook góc trái (Trang chủ và Reels) cùng favicon tab trình duyệt sang 1 trong 6 mẫu SVG tròn nhúng sẵn, không tải từ ngoài, hoặc giữ mặc định.
- Nền đen AMOLED (`#000000`) cho chế độ tối của Facebook, ẩn chấm xanh hoạt động (`span`/`div[data-visualcompletion="ignore"]`), ẩn chấm số đỏ trên tab, tắt hiệu ứng chuyển cảnh, ẩn lối tắt Meta AI / quảng cáo (ẩn cả `<li>` ở thanh điều hướng).
- Thêm nút `≡` bên trái logo Facebook để thu thanh Lối tắt thành dải icon `68px` (nhớ trạng thái, hiện tooltip khi rê chuột, tự ẩn trên trang phụ không có thanh Lối tắt).
- Công tắc ẩn cột bên phải (`#right_rail_container`) ở Trang chủ và khi mở bài viết, giữ nguyên khung bình luận ở Reels và Ảnh.
- Ô nhập CSS tùy chỉnh áp dụng thẳng lên trang.

### Hệ thống

- Thống kê trong phiên: số quảng cáo, gợi ý, PYMK, dải Reels, bài AI và bài khớp từ khóa đã ẩn.
- Đổi ngôn ngữ giao diện (`Auto`, `Tiếng Việt`, `English`); mặc định tự nhận theo Facebook hoặc trình duyệt.
- Xuất/nhập cấu hình `.json`, quét lại bảng tin, đặt lại mặc định và bật log debug `[FB-Adv]` trong Console.

### Mã nguồn và build

Mã nguồn nằm ở [`facebook-script/src/`](facebook-script/src/), không dùng thư viện ngoài, ghép thành [`facebook-script/facebook-advanced.user.js`](facebook-script/facebook-advanced.user.js) bằng lệnh:

```bash
node facebook-script/build.mjs
```

Thứ tự ghép: `00-meta.js` (header `==UserScript==`), `01b-logos.js` (6 logo tròn SVG), `01-core.js` (cấu hình, tiện ích, SVG), `02-page-css.js` (CSS động và favicon), `03-feed-filter.js` (lọc bảng tin và cột phải), `04-media.js` (âm thanh, video, PiP), `05-comments-links.js` (bình luận và liên kết), `06-ui-css.js` (CSS giao diện), `07-ui.js` (panel, topbar, nút `≡`), `08-boot.js` (phím tắt, observer, khởi động).

## YouTube Script

Bốn file độc lập trong [`youtube-script/`](youtube-script/).

### YouTube Premium

Đổi logo, badge và tiêu đề trang kiểu Premium; thêm mini player, tăng âm lượng vượt mức mặc định, PiP (phím `Q` hoặc nút trên trình phát) và chỉnh tốc độ phát (`[` / `]` để tăng giảm, `\` để đặt lại). Đây chỉ là lớp giao diện và vài tính năng ở phía trình duyệt, không có tính năng phía server như tải offline hay phát nền trên điện thoại.

### Ad Skip + SponsorBlock

Bỏ qua quảng cáo video, lọc dữ liệu quảng cáo từ payload `/youtubei/v1/player`, xoá cảnh báo anti-adblock và theo dõi bỏ qua quảng cáo trong Shorts. Phần SponsorBlock gọi API của [SponsorBlock](https://sponsor.ajay.app) bằng 4 ký tự đầu của mã băm SHA-256 video ID (fallback sang `videoID` nếu không băm được), có vạch màu trên thanh tua, toast hoàn tác và menu bật/tắt trong trình quản lý userscript. Trong 4 file YouTube thì file này dễ hỏng nhất vì đụng vào cấu trúc nội bộ của YouTube.

### Trình tải video

Thêm nút tải vào thanh điều khiển trình phát (`/watch`) và nút nổi trên Shorts (`/shorts/*`). Bấm vào sẽ mở [app.ytsave.to](https://app.ytsave.to) ở tab mới kèm `#url=...` để trang đó tự điền link. Script không tự tải hay lưu video; nếu trang kia đổi hoặc sập thì nút này không dùng được nữa.

### Tùy chỉnh giao diện & Dọn dẹp

Chỉ chỉnh DOM/CSS. Bấm "Dọn dẹp giao diện YouTube" trong menu Tampermonkey/Violentmonkey để mở bảng bật/tắt từng mục (lưu bằng `GM_getValue`/`GM_setValue`), chia thành 4 nhóm:

- Quảng cáo và nội dung tài trợ: badge/slot quảng cáo, promoted sparkles, masthead, companion ad, thẻ feed và kệ Shorts có nhãn tài trợ.
- Mua sắm, hội viên và ủng hộ: kệ hàng hóa/sản phẩm, nút `Tham gia kênh này`, nút/kệ `Buy`, `Mua`, `Cửa hàng`, `Super Thanks`, `Thanks`.
- Trình phát video: lớp phủ quảng cáo (`.ytp-ad-*`), thẻ kết thúc (`.ytp-ce-*`), watermark, icon info cards, overlay tạm dừng và lưới gợi ý fullscreen.
- Giao diện, nút bấm và thanh điều hướng: nút `Thao tác khác`, `Chuyển đến trang cộng đồng`, `Lưu vào danh sách phát`, `Tạo đoạn video`, `Khuấy động (Hype)` (có tùy chọn ẩn điểm/nhãn), `Đặt câu hỏi` (Ask AI), `Tải xuống`, `#flexible-item-buttons`, mục `Khác` và liên kết cuối thanh bên, popup mealbar, khảo sát (`Poll`), side rail và kệ feed.

## Câu hỏi thường gặp

**Script không chạy hoặc không thấy nút bật/tắt?**
Kiểm tra xem tiện ích và script đã bật chưa, đã cập nhật bản mới nhất và tải lại trang chưa, có đụng tiện ích cùng chức năng (như adblock khác) không. Trên Facebook, nếu cửa sổ hẹp không hiện nút Messenger trên topbar thì vẫn mở panel bằng cách nhấn giữ logo Facebook hoặc từ menu Tampermonkey.

**Hỏng hoặc lọt quảng cáo sau khi Facebook / YouTube cập nhật?**
Khả năng cao là họ vừa đổi DOM/CSS hoặc cách ẩn nhãn quảng cáo. Mở [Issue](https://github.com/Sang-gg/web-script/issues) kèm tên, phiên bản script, trình duyệt, trình quản lý userscript và cách tái hiện (với Facebook thì ghi rõ bị lọt ở bảng tin giữa hay cột phải).

**Có chạy vòng lặp ngầm nặng máy không?**
Bốn script YouTube không dùng `setInterval` mà bắt sự kiện của trình phát (`timeupdate`, `MutationObserver`, `yt-navigate-finish`).

## Lưu ý

Các script chỉ chạy phía trình duyệt (DOM/CSS và Web Audio), không sửa máy chủ hay vượt qua giới hạn tài khoản. Việc chặn quảng cáo, chỉnh giao diện hoặc tải nội dung có thể vi phạm Điều khoản dịch vụ của [Meta/Facebook](https://www.facebook.com/policies) và [YouTube](https://www.youtube.com/t/terms); bạn tự cân nhắc trước khi dùng.

## Tác giả

**Pan** ([@Sang-gg](https://github.com/Sang-gg))

