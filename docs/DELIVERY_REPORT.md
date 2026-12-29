# Báo cáo bàn giao V7

Đã triển khai tại `D:/KDC_YEP/YEP_Web_V6`, branch `upgrade/yep-v7`. Mở `start.bat`, hoặc bản build `dist/index.html`. Chọn tự chạy hoặc khám phá bằng cuộn/kéo/giữ nút. Dự án tham chiếu chỉ được dùng để hiểu cách thao tác.

| Hạng mục | Trạng thái | File đã sửa | Kết quả kiểm tra | Hạn chế còn lại |
|---|---|---|---|---|
| Kịch bản / timeline | Hoàn thành và đã kiểm thử | `config/story-lock.json`, `scripts/verify.cjs` | 49 cảnh, F11A, 300 giây; hash 52 file nguyên vẹn | Thay lời sau này cần duyệt riêng |
| Explore / auto | Hoàn thành và đã kiểm thử | `preview.js`, `src/core.js`, `index.html`, CSS | Cuộn, kéo, phím, hold, chặng; tự phát đủ hành trình | Âm thanh cần click bắt đầu |
| Player / trình chiếu | Hoàn thành và đã kiểm thử | `preview.js`, CSS | Pause/resume/restart/seek/speed/CC/fullscreen/resize/tab | Wake Lock phụ thuộc browser/OS |
| Developer | Hoàn thành và đã kiểm thử | `preview.js`, `src/visual.js` | Frame step, bounds/path, scene query, layer, FPS/cache/profile | Canvas không có draw-call counter GPU |
| Độ cao / nhận diện | Hoàn thành và đã kiểm thử | `config/characters.js`, `src/visual.js` | 3 bounds đứng cùng chiều cao, neo chân; áo/tóc/kính giữ nguyên | Pose khác nhau vẫn có biến thiên chiều cao tự nhiên |
| Sprite animation | Hoàn thành một phần | `src/visual.js`, `engine.js` | Walk 4 pha theo quãng đường, các pose/secondary motion dùng thực | Chưa đủ 8–12 pha, blink/rig tóc/tay đầy đủ |
| Mở đầu / gallery / rơi | Hoàn thành một phần | `engine.js` | Không tách khung/ảnh; card contain; quỹ đạo rơi và nối HQ | Recap thật chưa có; match cut còn phụ thuộc asset |
| Xe khách | Hoàn thành một phần | `engine.js` | Chạy trái, bánh quay, tiếp xúc đường; ngồi theo composite gốc | Cửa xe / người ngồi / vô lăng chưa rig riêng |
| Road/cổng/hầm 3D | Hoàn thành và đã kiểm thử | `src/road-webgl.js`, bundle, `road.js` | WebGL world/camera, cổng 3 dòng, hầm, né phải/trái, 6 đá, cửa cuối | Model procedural đơn giản; có fallback Canvas |
| Cửa sổ KDC | Hoàn thành một phần | `engine.js`, media config | Một nữ áo cam bên trái, ảnh đúng tỷ lệ, zoom và quay về trước | Mắt/tóc là composite; chưa có animation độc lập |
| Tòa nhà / tám phòng | Hoàn thành và đã kiểm thử | `src/visual.js`, `engine.js` | Một world 4 tầng; đúng thứ tự 8 phòng; camera fit; hoạt động riêng | Nội thất gốc chưa tách layer đầy đủ |
| Đoàn STEM + 2 học sinh | Hoàn thành và đã kiểm thử | `BuildingNavigation`, `MotionPath` | World path trong hành lang, formation tách, 9 test bao gồm bounds | Không có collision/navigation tổng quát cho script mới |
| Kick-off / 12 người | Hoàn thành một phần | `engine.js`, lighting | Đủ 4 KDI + 4 KDC + 4 STEM; đi lên lệch nhịp, nhận/giơ bằng, đi xuống | Chưa có handoff/clap clip nhiều frame |
| Xe về / trường / lớp | Hoàn thành và đã kiểm thử | `engine.js`, giữ layer V6 | STEM xe khách; hai xe máy riêng; CÔNG DÂN SỐ; tạm biệt | Thao tác tay/chân chi tiết còn dùng pose |
| Ánh sáng / mưa | Hoàn thành một phần | `src/visual.js`, WebGL world | World lights/shadow/fog; strip hầm, stage beam, mưa nhiều lớp | Chưa có normal/light map cho toàn bộ 2D |
| Parallax toàn dự án | Hoàn thành một phần | `engine.js`, WebGL world | Gallery depth, 3D và cửa sổ có chuyển động theo lớp | Nền gốc phần lớn vẫn phẳng; cần asset tách |
| Âm thanh | Đã triển khai, chưa kiểm chứng đầy đủ | `sound.js`, config | Toggle/pause/seek, cleanup và cue không gây lỗi; không nhạc | Chưa duyệt nghe qua thiết bị sự kiện; cần voice chính thức |
| Media manifest | Đã triển khai, chưa kiểm chứng đầy đủ | `config/media.js`, asset/engine/audio | Slot ảnh/video/slides/logo/voice, fallback ảnh đã thử | Chưa có media thật để kiểm tra encoding/duration thực |
| Offline / production | Hoàn thành và đã kiểm thử | `scripts/`, launcher, `dist/` | Build thành công, file:// và HTTP, không CDN | macOS launcher chưa thử trên Mac |
| Kiểm thử / hiệu năng | Hoàn thành và đã kiểm thử | `tests/`, docs/evidence | 9 unit tests, browser suite, replay, trước/sau có số đo | Projector, peak VRAM/process memory chưa kiểm chứng |

Xem `TEST_REPORT.md` và JSON trong `evidence/` để biết thời điểm, số lần chạy và kết quả cụ thể. `ASSET_GAPS.md` là danh sách công việc còn lại để nâng chất lượng nghệ thuật; không đánh dấu toàn bộ prompt hoàn thành khi còn thiếu các asset này.

Gói bàn giao nằm ở thư mục `D:/KDC_YEP`: `YEP_Web_V7-source.zip` và `YEP_Web_V7-presentation.zip`. Source ZIP gồm code, asset, tài liệu, JSON kết quả, contact sheet và bốn ảnh minh họa; toàn bộ ảnh chụp đầy đủ vẫn nằm tại workspace `docs/evidence/` để tránh làm gói source quá lớn. Chạy lại `python scripts/package.py` sau `npm run build` để đóng gói.
