---
name: yep-performance
description: Đo và cải thiện hiệu năng trình chiếu YEP khi có tụt FPS, giật chuyển cảnh, tải asset chậm, draw call cao, texture nặng hoặc bộ nhớ tăng ở Canvas và WebGL2.
---

# Hiệu năng trình chiếu

1. Chọn đoạn tái hiện, chẳng hạn F45 lúc chạy trong hầm, và ghi thời gian trình chiếu, backend, preset, kích thước khung, DPR, tốc độ, trình duyệt và GPU. Dùng `?debug=true` để xem FPS, thời gian khung, draw call, image cache, asset chờ và backend. Đo tải nguội riêng với phát lại đã có cache.
2. Phân biệt chậm do decode, upload hoặc compile ở đầu cảnh với chi phí render khi phát ổn định. `PerformanceManager` trong `src/core.js` lấy mẫu khoảng cách giữa frame và thời gian xử lý. `preview.js` quản lý prefetch, buffer và adaptive quality. `src/driving-3d/DrivingQuality.js` đặt preset 3D. Chỉ số image cache theo dõi ảnh ở runtime, còn số texture của renderer là bộ đếm, vì vậy cần phép đo riêng nếu báo mức VRAM.
3. Đọc trace quanh đúng điểm giật. Kiểm tra allocation và garbage collection, tạo lại geometry hoặc material, upload texture, shader warm-up, resize và readback Canvas/WebGL khi snapshot hoặc fade. Kiểm tra tài nguyên có được tái sử dụng và dispose đúng vòng đời. Nếu vấn đề chỉ xảy ra khi đổi cảnh hoặc tua, kiểm tra luồng `AssetManager`, `DrivingAssetManager` và điều kiện chuyển world.
4. Chỉnh nguyên nhân đã xác định rồi đo lại cùng thông số. Xem khung cùng cảnh để đối chiếu bóng, chất liệu, độ đọc chữ và chi tiết hình. Giữ preset cố định trong phép so sánh khi có thể. Nếu dùng preset động, ghi lại các lần đổi preset.
5. Xem `docs/PERFORMANCE_REPORT.md` cho bối cảnh phép đo cũ. Dùng `tests/release-performance.cjs` qua `npm run test:full` khi cần đo bản dựng đủ 1×. `scripts/profile.cjs` là phép so V6/V7 với hai URL riêng. Xem script trước khi dùng. Báo cảnh, thiết bị, thời gian tải hoặc buffer, FPS trung bình và p95 thời gian khung nếu thu được. Ghi rõ chạy headless hay trên máy trình chiếu.
