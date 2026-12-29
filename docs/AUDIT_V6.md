# Audit V6 → V7

Nguồn: commit `ffabdf4`. Bảo toàn tại branch `upgrade/yep-v7` và `D:/KDC_YEP/YEP_Web_V6-original-ffabdf4.zip`. Đã đọc HTML, toàn bộ JS, JSON timeline, 49 layout, SRT, README, thư mục asset; xem trực tiếp spritesheet, xe, cửa sổ, tòa nhà và ảnh chụp trình duyệt.

| Mức | Vị trí / vấn đề | Nguyên nhân và ảnh hưởng | Xử lý V7 / trạng thái |
|---|---|---|---|
| P0 | `preview.js: boot` — một ảnh lỗi dừng toàn bộ | `Promise.all` reject khi `Image.onerror` | AssetManager retry, fallback và cache; đã thử chặn ảnh KDI, hành trình vẫn chạy |
| P0 | Không khóa kịch bản | Chỉ kiểm tra tổng thời lượng, chưa phát hiện đổi nội dung | Hash 52 file gốc; 49 scene / 300 giây, kiểm tra liên tục |
| P1 | `road.js: road3D` | Chiếu phối cảnh Canvas, chưa có WebGL/world camera | Three.js: đường, cây, cổng, hầm, vật cản, đá, cửa cuối; Canvas giữ làm fallback |
| P1 | `engine.js` F02–F03 | Chuyển động dựa trên z riêng khiến ảnh và khung tách nhau; ảnh nền con nhận biến đổi của nền toàn màn hình | Gallery renderer nhóm card + ảnh, giữ tỷ lệ; đã rà contact sheet |
| P1 | `engine.js: walk`, `tour` | Nhịp bước chỉ dựa thời gian, cùng tọa độ khi dừng, tạo path mỗi frame | MotionPath theo thời gian tuyệt đối, chu kỳ theo quãng đường, khoảng cách đoàn, path tính một lần |
| P1 | `building` | Camera hardcode, nội suy nhiều room ảnh hưởng cùng lúc | Camera fit theo bounds phòng, keyframe dùng chung world với navigation |
| P1 | `actor`, các layer nhân vật | Dùng chiều cao toàn file và nhiều tỷ lệ khác nhau | Bounds alpha, neo chân; chung 240 px ở F09, 244 px ở F16; còn pose ghép cần asset riêng |
| P1 | F08 | Nhân vật rơi ra khỏi hình trước cảnh tiếp đất | Chuyển động gia tốc, nền tòa nhà nối sang HQ, bóng tiếp xúc |
| P1 | Âm thanh khi tua / chuyển cảnh | SFX đã schedule không bị hủy; speech có thể kéo sang scene khác | Quản lý AudioNode theo nhóm, cancel khi seek/chuyển cảnh/pause; giới hạn giọng local vi-VN |
| P1 | F31–F32 | Đồng nghiệp di chuyển đồng thời, ba nhân vật tiền cảnh quá lớn | Lên sân khấu lệch nhịp; nhận bằng, giơ bằng và rời sân khấu; đầu/ghế tiền cảnh nhỏ hơn |
| P2 | `preview.js: boot` | Decode cả 126 ảnh trước khi bắt đầu, không eviction | Scene cache và prefetch hai cảnh; budget 240 MiB (soft limit cho working set) |
| P2 | Canvas cố định 2304 × 1296 | Tải render cao cho màn nhỏ; DOM cập nhật liên tục | Preset, giới hạn resolution; HUD 90 ms, debug 400 ms; không redraw khi pause ổn định |
| P2 | Không có profile / build / tests | Không có bằng chứng nghiệm thu | Unit tests, browser tests, ảnh 49 cảnh, playback tests, offline build |
| P3 | Chỉ player truyền thống | Chưa có thao tác hành trình như reference | Cuộn / kéo / giữ nút / phím, thanh chặng; tự chạy dùng cùng timeline |

Những giới hạn asset không được che giấu: spritesheet mới có bốn pha; bus/cabin/window/nhóm tạm biệt là ảnh ghép; chưa có rig tay, tóc, chớp mắt; nền 2D đa phần còn phẳng. Xem `ASSET_GAPS.md`.
