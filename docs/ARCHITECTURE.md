# Kiến trúc V7

Giữ HTML/JS và dữ liệu V6 để hỗ trợ cả `file://` lẫn HTTP offline. Không cần React, không migration kịch bản. Three.js được bundle IIFE cục bộ bằng esbuild; không tải CDN.

| File | Trách nhiệm thực tế |
|---|---|
| `preview.js` | Gắn UI, một requestAnimationFrame, điều phối buffer / media / audio / mode |
| `src/core.js` | TimelineManager, CameraManager, MotionPath, AssetManager, PerformanceManager |
| `src/visual.js` | CharacterController, trạng thái animation, navigation trong tòa nhà, ánh sáng 2D, transition |
| `engine.js` | Scene renderer V6 được nâng cấp; không sở hữu vòng lặp |
| `src/road-webgl.js` | World 3D và perspective camera, instancing, vật phẩm, portal |
| `vendor/road-webgl.js` | Bundle offline được commit/bàn giao, không cần npm khi trình chiếu |
| `road.js` | Canvas fallback nếu WebGL không có hoặc context bị mất |
| `sound.js` | Audio channels, SFX procedural, speech local, voice file |
| `config/` | Experience, media, alpha bounds, story lock |

Timeline giây là nguồn duy nhất. Camera 2D/3D, animation, đá và hầu hết hiệu ứng lấy trạng thái từ thời gian tuyệt đối để tua ngược được. Transition crossfade ngắn dùng snapshot của frame trước khi phát liên tục; khi nhảy xa, bỏ transition để khôi phục cảnh ngay.

Explore làm mượt target bằng damping phụ thuộc delta time. Auto tiến thời gian với delta, playback speed và clamp 100 ms khi frame treo. Khi tab ẩn, pause và hủy âm thanh; quay lại tiếp tục thời điểm cũ. Buffer ảnh giữ frame gần nhất và tạm giữ timeline, không lộ frame thiếu ảnh.

Asset cache bảo vệ scene hiện tại và hai scene tiếp; 240 MiB là budget mềm, cho phép working set lớn hơn để không xóa tài nguyên đang dùng. WebGL tái sử dụng geometry/material và InstancedMesh; dispose khi rời trang. Chưa có texture atlas cho bộ PNG gốc.

Không đổi `timeline.json`, `data.js`, `layouts/*.json`, `YEP_V6.srt`. `npm run check` so hash để phát hiện thay đổi ngoài ý muốn. `check.cjs --sync` là công cụ V6 cũ, không chạy nó để thay nội dung khi chưa duyệt lại kịch bản.

API sử dụng được đối chiếu với [tài liệu Three.js](https://threejs.org/docs/) và [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots). Kết quả render phụ thuộc OS/GPU; các số đo trong báo cáo chỉ thuộc máy kiểm thử này.
