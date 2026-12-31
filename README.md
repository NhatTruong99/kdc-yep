# WE ARE ONE · YEP V7.1 Cinematic 3D

Hành trình KDI · KDC Education · STEM Town, giữ nguyên 49 phân cảnh V6 và timeline 300 giây.

## Mở trải nghiệm

- Windows: nhấp đúp **start.bat** để mở máy chủ cục bộ và chạy Cinematic 3D bằng Edge/Chrome. Máy cần có Node.js.
- Mở **index.html** trực tiếp để dùng trình xem V7 offline qua `file://`.
- macOS: `chmod +x start.command` một lần, sau đó mở `start.command`; launcher macOS chưa được chạy thử trên máy Mac thật.
- Chọn **Bắt đầu tự chạy** để phát đủ hành trình, hoặc **Tự khám phá** để cuộn/kéo/giữ nút đi qua từng khoảnh khắc.

Nhấp **Bắt đầu tự chạy** để phát ở 1× và kích hoạt nhạc nền offline, hiệu ứng, âm thanh môi trường. Phụ đề và hội thoại hiển thị trực tiếp trong cảnh.

## Thao tác

| Thao tác | Chức năng |
|---|---|
| Cuộn, kéo trên màn hình, ← → / ↑ ↓ / A D | Tiến/lùi mượt, chuyển sang Khám phá |
| Giữ nút Đi lại / Đi tiếp | Lùi/tiến liên tục |
| Chọn chặng ở thanh dưới | Đi tới mốc, giữ trạng thái phát/dừng |
| Space / nút giữa | Phát hoặc dừng |
| F / biểu tượng toàn màn hình | Fullscreen |
| M / biểu tượng âm thanh | Mute/unmute |
| C / CC | Phụ đề |
| Shift + ← → | Chuyển scene |
| Home / End | Đầu / cuối hành trình |
| ☷ | Scene, speed, quality, restart, presentation |

Chế độ tự chạy ẩn controls sau 2.6 giây; rê chuột để hiện lại. Không có gameplay bắt buộc. Không tự lặp khi kết thúc. Khi đổi tab, phim tạm dừng và tiếp tục lúc quay lại, không nhảy mất đoạn. Wake Lock được dùng nếu trình duyệt cho phép.

Query: `?debug=true`, `?scene=F19&pause=1`, `?t=99&pause=1`, `?mode=presentation`, `?autoplay=1`. Autoplay bằng query không tự bật audio. Debug có frame step, FPS, camera, cache, bounds/path, layer và xuất số đo.

Cinematic 3D mặc định trên máy chủ cục bộ. Dùng `?renderer=3d&scene=F11A&pause=1` và `?renderer=legacy&scene=F11A&pause=1` để so sánh cùng mốc. `?debug=true` hiển thị renderer đang vẽ.

## Phát triển / production

Yêu cầu Node.js 20+ cho các lệnh bên dưới. Việc trình chiếu bản dựng không cần cài dependency.

```sh
npm ci
npm run dev
npm run check
npm run lint
npm test
npm run test:browser
npm run test:driving
npm run build
npm run preview
```

`dev`/`preview` mặc định localhost:4173, tự chọn cổng kế nếu bận. `dist/` là bản trình chiếu độc lập. Copy toàn bộ `dist` sang máy sự kiện và mở `dist/start.bat` để dùng Cinematic 3D offline. `npm run lint` kiểm tra cú pháp JavaScript bằng Node.

Khi deploy trên Vercel, đặt Root Directory ở gốc repo. `vercel.json` cài cả devDependencies để có esbuild, chạy `npm run build` và xuất bản `dist/`.

Browser tests dùng Playwright với Edge đã cài trên Windows; chạy `node tests/browser.cjs --full` để kiểm tra ba lần phát (1×, 2×, 2×). Test phát dài tạo kết quả trong docs/evidence. Xem báo cáo để biết chính xác những gì đã được kiểm chứng.

## Cấu hình và tư liệu

- `config/media.js` cấu hình recap MP4, ảnh, slide, logo và phụ đề thay thế. [Hướng dẫn thay tư liệu](docs/MEDIA_REPLACEMENT.md)
- `config/edit.js` ghi các mốc timing của bản trình chiếu. Các mốc này được dùng cho hình, phụ đề, điều khiển timeline và âm thanh.
- `config/experience.js`: chiều cao chuẩn, chapter, camera, effect, âm lượng và quality.
- `config/characters.js`: visible bounds từng sprite/ô. Không thay nhận diện ba nhân vật.
- `timeline.json`, `data.js`, `layouts/*.json`, `YEP_V6.srt`: dữ liệu V6 được khóa SHA-256. `npm run check` phát hiện thay đổi ngoài ý muốn.
- `layers.html`: công cụ layout tĩnh V6, dành cho phát triển; không thay kịch bản khi chưa được duyệt.

Clip recap và slide số liệu nội bộ vẫn dùng hình và biểu đồ minh họa trong dự án. [Danh sách tư liệu](docs/ASSET_GAPS.md)

## Trình chiếu màn hình lớn

Ưu tiên Edge/Chrome, màn 16:9, cắm nguồn, bật chế độ không làm phiền của hệ điều hành. Chạy thử đủ 5 phút trên đúng máy và thiết bị âm thanh. Bật fullscreen bằng nút; nếu vô tình thoát, nhấn F để vào lại. Bắt đầu High; giảm Medium/Low nếu máy chậm. Ultra tăng kích thước Canvas nhưng nền V6 chưa có chi tiết 4K thật.

Trước sự kiện cần thay asset theo danh sách thiếu, duyệt tiếng Việt và kiểm tra offline. Không xem bản placeholder là tư liệu nội bộ đã duyệt.

## Tài liệu

[Audit V7.1](docs/AUDIT_V7_1.md) · [Nghiệm thu và bàn giao Phiên 1](docs/PHIEN_1_V7_1.md) · [Blender, cảnh lái và kiểm thử Phiên 2](docs/PHIEN_2_V7_1.md)

[Audit](docs/AUDIT_V6.md) · [Kiến trúc](docs/ARCHITECTURE.md) · [Timeline](docs/SCENE_TIMELINE.md) · [Nhân vật](docs/CHARACTER_ANIMATION.md) · [Camera](docs/CAMERA_SYSTEM.md) · [Ánh sáng](docs/LIGHTING_SYSTEM.md) · [Âm thanh](docs/AUDIO_SYSTEM.md) · [Kiểm thử](docs/TEST_REPORT.md) · [Hiệu năng](docs/PERFORMANCE_REPORT.md) · [Changelog](docs/CHANGELOG_V7.md)

Bản V6 gốc: commit `ffabdf4`, ZIP `D:/KDC_YEP/YEP_Web_V6-original-ffabdf4.zip`. Source V7 đang ở branch `upgrade/yep-v7`.
