---
name: yep-architecture
description: Chẩn đoán và sửa timeline runtime, playback, seek, HUD, điều khiển, tải trước hoặc thứ tự nạp script của dự án WE ARE ONE YEP. Dùng khi cần xác định module chịu trách nhiệm hoặc refactor luồng chạy chung.
---

# Kiến trúc runtime YEP

1. Tái hiện bằng mốc `?scene=F19&pause=1` hoặc `?t=99&pause=1` trên server cục bộ. Ghi thời gian trình chiếu, scene ID và hành động dẫn tới lỗi. Với lỗi khi tua, so cùng mốc sau khi phát qua, tua tới và tua lùi.
2. Lần theo thứ tự script trong `index.html`. `data.js` cung cấp `YEP.shots`. `preview.js` áp dụng override tư liệu, tạo `presentationShots` qua `YEPEdit` rồi truyền vào `TimelineManager` trong `src/core.js`. HUD, query `t` và `YEPApp.seek` dùng thời gian trình chiếu. Khi vẽ, `preview.js` truyền cả thời gian hoạt hình qua `toSource` và thời gian trình chiếu cho `engine.js`. Đối chiếu `config/edit.js` khi có lỗi ở ranh giới hoặc sai khung phụ đề.
3. Định vị nơi sửa theo hành vi. `TimelineManager` chịu trách nhiệm về seek, playback, speed và dừng cuối. `preview.js` giữ trạng thái HUD, tương tác, buffer, prefetch, audio/media và xử lý đổi tab. `engine.js` chọn nhánh vẽ. `src/visual.js` quản lý các thành phần vẽ dùng chung. Đọc `docs/ARCHITECTURE_V7_1.md` để nắm sơ đồ hệ thống và kiểm chứng chi tiết bằng source.
4. Khi sửa luồng async, giữ kiểm tra phiên seek trong `ensureScene` để lần tải cũ không thay trạng thái của lần tua mới. Kiểm tra `go` đặt lại lịch sử chuyển cảnh. Khi sửa vòng `requestAnimationFrame`, kiểm tra thời điểm đặt lại `last`, giới hạn delta, trạng thái buffer và thay đổi visibility để tránh nhảy thời gian. Giữ chuyển động có thể lấy mẫu lại từ thời gian tuyệt đối.
5. Chạy `npm run check`, `npm run lint` và `npm test` nếu thay đồng hồ hoặc runtime. Với lỗi phím, HUD hoặc khả năng tải, chạy `npm run test:browser` trên server nguồn. So cảnh và khung ở hai phía điểm cắt, tua lùi và phát lại. Nếu đổi đường tải script hoặc asset, thử cả `file://`.
