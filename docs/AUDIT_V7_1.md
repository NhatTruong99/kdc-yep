# Audit V7.1 Cinematic 3D · Phiên 1

## Đối chiếu Phiên 3

- Kịch bản khóa vẫn khớp 52 tệp từ `ffabdf4`. Lệnh kiểm giữ số lượng 49 cảnh và 300 giây, gồm F11A. Phiên 3 thêm bài kiểm hình học và kiểm tra byte ZIP sau giải nén.
- Bài test cũ chụp `#screen` nên phần nền WebGL có thể trống trong ảnh 3D. Bộ release chụp ảnh ghép từ hai canvas và kiểm kích thước PNG 1920×1080.
- Khi mở rộng phép so pixel, hai xe F47 xuất hiện khác biệt ở mép sau tua, trong khi camera, vị trí xe và trạng thái đá giống nhau. Bản sửa thu nhỏ hai sprite một lần trong Canvas 2D phần mềm, sau đó tái sử dụng cùng raster. [Báo cáo nghiệm thu](DELIVERY_REPORT.md)
- `dist/` được tạo lại từ danh sách cho phép. Media được phục vụ từ loopback. Báo cáo QA phân biệt GLB thật sự được renderer dùng, tài nguyên mở trong inventory, lượt phát 1× và encode preview.

## Mốc gốc

- Nhánh `upgrade/yep-v7` có working tree sạch trước khi chuyển sang `upgrade/yep-v7.1-cinematic-3d`.
- `npm run check` xác nhận 52 tệp khóa đúng byte, 49 cảnh gồm F11A và thời lượng 300 giây. Các lớp nhân vật, ảnh Company Trip, phụ đề và âm thanh tiếp tục lấy từ trình chiếu hiện tại.
- Node.js 24.22.1, npm 11.19.1, Three.js 0.182.0, esbuild 0.27.7 và Playwright 1.66.1 đã có sẵn. Có Edge và Blender 5.3.1 tại đường dẫn chỉ định. Dung lượng trống lúc audit khoảng 29,8 GiB trên C: và 181,9 GiB trên D:.

## Luồng render hiện tại

`preview.js` giữ vòng `requestAnimationFrame`, điều khiển `TimelineManager`, nạp ảnh và đồng bộ âm thanh trong `sound.js`. `engine.js` vẽ phim lên Canvas 2D, gọi bản đồ đường WebGL qua `road.js`, rồi ghép lớp gốc. `src/visual.js` xử lý nhân vật, ánh sáng 2D và chuyển cảnh. `TimelineManager.gems` cho trạng thái sưu tập theo thời gian tuyệt đối.

Build dùng esbuild cho vendor, chép runtime vào `dist/`, rồi chạy qua máy chủ Node trong `start.bat`. Kiểm tra hiện có bao gồm khóa câu chuyện, kiểm tra cú pháp, unit test timeline và bài trình duyệt cho giao diện, xem offline và tua cảnh.

## Đối chiếu bộ asset

- Bản sao `_integration/yep-v7-driving-3d/` có 376 tệp, 139.378.929 byte. Ghép đủ 12 cặp GLB và `.blend` theo tên. Báo cáo của bộ asset ghi nhận 12 GLB qua validator. Bộ xem dùng Three.js 0.170.0, có vòng phát riêng và lấy timeline riêng.
- GLB dùng mét, Y hướng lên và hướng tiến −Z. Road kit và tunnel kit dùng các đoạn 8 m. Texture PBR rời, RGBE HDR ban ngày và các decal chữ có sẵn. Mép ổ gà và mặt nước là hình học riêng do bộ asset cung cấp.
- Bản demo đưa cả luồng nạp và phần ghép hình vào `show/`. Dự án sẽ tích hợp trực tiếp qua `preview.js` và `engine.js`, đồng thời dùng chung renderer cho đường 3D và WebGL V7.
- F11A cần căn đúng mặt phẳng cổng ở 58,84 giây và quét phải từ 58,98 giây vào cửa sổ F12. F44 cần né phải và lấy đá ở 255,9 và 260,4 giây. Camera dùng chung đường hầm qua các mốc 261, 270, 279 giây. Các mốc và màu đá lấy từ runtime và SVG gốc.
