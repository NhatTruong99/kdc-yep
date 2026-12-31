# Bàn giao WE ARE ONE — YEP V7.1

## Nâng cấp hoạt hình và lớp ảnh 2.5D

Bản chạy nằm trong [dist](../dist/). Mở `dist/index.html` trực tiếp hoặc dùng `npm run preview` để trình chiếu qua HTTP cục bộ. HTTP dùng tuyến WebGL Cinematic hiện có. `file://` dùng đường hiển thị WebGL dự phòng của trình phát ở các cảnh được hỗ trợ.

- Bộ xuất đăng ký 34 clip animation và 27 lớp ảnh, gồm Phase 1 đã cập nhật, Phase 2 Interactions v2 và phần nội dung F40/F48. Sprite dùng đồng hồ timeline, hai nhân vật cảnh đôi dùng chung frame và tọa độ ghép. [Tài nguyên và lệnh nhập lại](ASSET_GAPS.md) · [Hoạt hình](CHARACTER_ANIMATION.md)
- Đã giữ 52 tệp khóa nội dung, 49 cảnh, 300 giây và tuyến WebGL Cinematic. Các mốc ảnh, kiểm thử tua, cache và fallback của đợt này được ghi ở đầu báo cáo kiểm thử. [Kiểm thử](TEST_REPORT.md)

Ảnh PNG 1920×1080 của bản cập nhật nằm trong `test-results/v7-art/` của workspace. Bảng ảnh của đợt 2.5D trước đó được lưu cùng tài liệu. [Hồ sơ hình ảnh trước Interactions v2](evidence/v7-art/)

## Hồ sơ Cinematic 3D trước đợt tích hợp 2.5D

Các số liệu, MP4 và ZIP dưới đây thuộc bản bàn giao Cinematic 3D trước đó. Bản 2.5D được bàn giao dưới dạng nguồn và thư mục `dist`.

## 01. Phiên bản và phạm vi

Phiên 3, Priority 6–7. Workspace `D:\KDC_YEP\YEP_Web_V6`, nhánh `upgrade/yep-v7.1-cinematic-3d`, phiên bản `7.1.0`. [Build](evidence/v7.1/release/build-info.json)

## 02. Những gì đã triển khai

Kiểm thử offline trên `dist`, chụp khung ghép, so sánh tua theo pixel, đo toàn hành trình 1×, xuất năm video H.264 và tách hai gói ZIP. [Kiến trúc](ARCHITECTURE_V7_1.md) · [Nhật ký thay đổi](CHANGELOG_V7_1.md)

## 03. Tệp đã sửa

- Trình phát `engine.js`, `preview.js`, `src/driving-3d/DrivingRenderer.js`, `src/driving-3d/DrivingSceneManager.js`, cùng bundle `vendor/road-webgl.js`.
- Công cụ `package.json`, `scripts/build.cjs`, `scripts/server.cjs`, `scripts/syntax.cjs`, `scripts/package.py`, `start.bat`, `start.command`, `.gitignore` và `tests/driving.test.cjs`.
- Tài liệu được cập nhật gồm audit, camera, ánh sáng, kiểm thử, hiệu năng và bàn giao.

## 04. Tệp mới

`tests/release.cjs`, `tests/release-browser.cjs`, `tests/release-performance.cjs`, `tests/preview-sheet.py`, tài liệu kiến trúc, tài nguyên, changelog, giới hạn và hướng dẫn chạy. Hồ sơ chạy nằm ở `docs/evidence/v7.1/release/`. Ảnh và video nằm ở `previews/v7.1/`.

## 05. GLB sử dụng và nâng cấp

Gồm `coach-cabin`, `motorbike-cockpit`, `road-kit`, `nature-kit`, `urban-kit`, `resort-gate`, `diamond-gate`, `tunnel-entrance`, `tunnel-kit`, `obstacle-kit`, `gems` và `portal-door`. Đây là bộ nâng cấp từ Phiên 2 với khoang lái, cổng, mặt đường có lòng ổ gà, tán cây, vòm, vật cản và hai cánh cửa tách node. Phiên 3 kiểm 12 GLB trên trình phát và validator. [Danh mục tài nguyên](ASSET_INTEGRATION.md)

## 06. Texture, HDR, decal và 2D

Giữ bộ 33 ảnh PBR 2048² đã bake từ Phiên 2, mask tán lá, HDR và ảnh nền day/rain, biển cổng và bộ decal. Ảnh, lớp nhân vật và ảnh mặt tiền của kịch bản được nạp cục bộ. [Chất lượng tài nguyên](ASSET_QUALITY_REPORT.md)

## 07. Camera và motion

Kiểm các mốc qua cổng 58,84 và 78 s, dừng phố mưa 232,68–235,90 s, né vật cản trong hầm, sáu lần thu đá và cửa mở 285–286,50 s trước khi camera qua. F44–F47 dùng chung thế giới và quỹ đạo. [Camera](CAMERA_SYSTEM.md)

## 08. Ánh sáng và chuyển cảnh

Duyệt khung ghép WebGL và 2D ở các điểm cắt. Giữ fade tại các điểm cắt khác world, pan cửa sổ ở hai tuyến xe khách và quầng sáng nối F47 sang F48. [Ánh sáng](LIGHTING_SYSTEM.md) · [Bảng ảnh 1](../previews/v7.1/review-01.jpg) · [Bảng ảnh 2](../previews/v7.1/review-02.jpg) · [Bảng ảnh 3](../previews/v7.1/review-03.jpg) · [Bảng ảnh 4](../previews/v7.1/review-04.jpg)

## 09. Lỗi phát hiện và đã sửa

Ảnh trình duyệt cũ chỉ chứa lớp Canvas 2D ở các cảnh WebGL. Bộ release xuất ảnh ghép. Hai sprite xe F47 đổi pixel ở mép khi quay lại 280 s. `engine.js` thu nhỏ hai sprite một lần trong Canvas 2D phần mềm rồi tái sử dụng raster. Bài kiểm kê tách ảnh tham chiếu của nguồn khỏi danh sách tài nguyên HTTP của `dist`. Build hiện tạo thư mục sạch để tránh sót file từ lần trước. Máy chủ bổ sung `.ktx2`, HEAD và byte range. Launcher báo yêu cầu Node.js để vào đúng luồng trình chiếu 3D.

## 10. Vấn đề tồn tại

Giới hạn đo VRAM, voice tiếng Việt, launcher macOS, loa và máy chiếu tại sự kiện được liệt kê trong [Vấn đề đã biết](KNOWN_ISSUES.md).

## 11. Tính toàn vẹn của 49 cảnh và 300 giây

49 cảnh duy nhất, có F11A, bắt đầu tại 0 và kết thúc tại 300 giây. Biên thời gian liền nhau theo timeline gốc. `timeline.json`, `data.js`, SRT và 49 layout trùng 52 hash khóa. Các cue thoại được đối chiếu trong khoảng thời gian của cảnh. [Nhật ký kiểm khóa](evidence/v7.1/release/check.txt)

## 12. Kiểm thử trình duyệt và hình học

Các bài test bao gồm mốc 2D/3D, tua thuận/ngược, dừng lúc thu đá và mở cửa, thứ tự đá, khoảng hở cổng/vật cản, mép địa hình và khe cửa. Trạng thái phải trùng chính xác ở cùng timestamp. Phép so khung giữ kiểm pixel nghiêm ngặt cho 3D và dung sai raster riêng cho Canvas 2D. Kiểm hình học kết hợp quỹ đạo, kích thước kit và ảnh thực. [Nhật ký test](TEST_REPORT.md)

## 13. Kết quả hiệu năng 1×

Lượt phát 1× đạt 300 giây timeline trong 309,58 giây thực. FPS trung bình 54,47, trung vị 59,88 và 1% low 7,40. Frame time cao nhất 1.150 ms. Bảng đầy đủ có draw calls, tam giác, textures, VRAM ước tính, JS heap, long tasks và thời gian shader compile. [Báo cáo hiệu năng](PERFORMANCE_REPORT.md)

## 14. Môi trường kiểm thử

Windows build 26300, Node.js 24.22.1, Edge 159 headless, WebGL2, ANGLE Direct3D11 trên Intel UHD tích hợp. Khung chụp và video 1920×1080, đo 1× ở viewport 1920×1080 với preset Auto. Kết quả GPU lấy từ trình duyệt, gồm tên renderer trong hồ sơ từng lượt.

## 15. Build, đóng gói và xác minh độc lập

`dist` phục vụ hoàn toàn qua HTTP loopback. Đóng gói kiểm CRC và danh sách entry. Presentation được giải nén sang thư mục tạm riêng để so byte và chạy bài smoke 2D, WebGL2, tín hiệu Web Audio và chặn Internet. [Xác minh ZIP giải nén](evidence/v7.1/release/extracted-smoke.json)

## 16. Hướng dẫn vận hành

Giải nén Presentation ZIP rồi bấm `start.bat` ở Windows hoặc chạy `sh start.command` ở macOS. Trình phát dùng Node.js và WebGL2. Cài dependency chỉ khi phát triển hoặc chạy kiểm thử, theo [Hướng dẫn chạy](RUN_GUIDE.md).

## 17. Đường dẫn preview và ZIP

- [Ảnh 1920×1080 và video](../previews/v7.1/), gồm ảnh riêng F11A, F14, F41, F43, F44, F45, F46, F47 và toàn bộ mốc trong `frames/`.
- Video [F11A](../previews/v7.1/F11A.mp4) 3,6 s, [F14](../previews/v7.1/F14.mp4) 5 s, [F41](../previews/v7.1/F41.mp4) 7 s, [F43](../previews/v7.1/F43.mp4) 6 s và [F44–F47](../previews/v7.1/F44-F47.mp4) 36 s. Định dạng 1080p30 H.264, không có audio track.
- `D:\KDC_YEP\YEP_Web_V7_1_Source.zip` chứa nguồn, 12 `.blend`, script tạo asset, runtime gốc, test, tài liệu và bộ preview tuyển chọn. Thư mục `frames/` lưu đủ 62 PNG trong workspace.
- `D:\KDC_YEP\YEP_Web_V7_1_Presentation.zip` chứa bản trình chiếu độc lập. [Kích thước và SHA-256 của hai ZIP trong workspace](evidence/v7.1/release/packages.json)

## 18. Tiêu chí nghiệm thu cuối

| Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|
| Check, lint, unit test, validator và build | PASS | 13 unit test, 44 tệp JavaScript qua cú pháp và 12 GLB được validator kiểm. [Hồ sơ](evidence/v7.1/release/) |
| 49 cảnh, 300 giây, F11A, phụ đề và thoại | PASS | 52 tệp khóa trùng hash, biên cảnh liền nhau. [Check](evidence/v7.1/release/check.txt) |
| Tài nguyên 3D, HDR, texture, decal và 2D | PASS | 12 GLB qua renderer, 193 tài nguyên runtime được kiểm, 18 file tham chiếu nguồn được xác minh. [Inventory](evidence/v7.1/release/functional.json) |
| Offline, HTTP, CORS và console | PASS | 0 request ngoài loopback, 0 lỗi HTTP, 0 lỗi console hoặc tải tài nguyên. [Kiểm thử trình duyệt](evidence/v7.1/release/functional.json) |
| Ảnh 1920×1080 và so chuyển cảnh | PASS | 62 mốc, 8 ảnh riêng và 4 bảng đã duyệt trực quan. [Preview](../previews/v7.1/) |
| Tua, tạm dừng và phát lại | PASS | 24/24 phép tua khớp PNG ở lượt cuối, 3 lần phát lại và 2 lần dừng đúng đoạn. [Kết quả](evidence/v7.1/release/functional.json) |
| Khoảng hở cổng, đường, địa hình, camera, vật cản và cửa | PASS | Kiểm quỹ đạo thiết kế, kích thước kit và duyệt ảnh tại các mốc. [Nhật ký unit](evidence/v7.1/release/test.txt) |
| Thu 6/6 đá và thứ tự trước khi cửa mở | PASS | Kiểm hai phía của sáu thời điểm thu, thứ tự bay vào ổ và khoảng hở cửa trước khi qua. [Kết quả](evidence/v7.1/release/functional.json) |
| Phát đủ 300 giây liên tục ở 1× | PASS | Đủ 49 cảnh trên một lần phát, tự dừng cuối, có tín hiệu Web Audio. [Lượt 1×](evidence/v7.1/release/full-playback.json) |
| Độ mượt và bộ nhớ trên máy sự kiện | PARTIAL | Đã đo iGPU ở viewport 1080p, ghi nhận 1.150 ms ở khung lâu nhất. VRAM là ước tính. [Hiệu năng](PERFORMANCE_REPORT.md) |
| Năm MP4 H.264 1920×1080, 30 FPS, không âm thanh | PASS | 108, 150, 210, 180 và 1.080 khung. FFprobe và so hash mẫu render lại. [Video](evidence/v7.1/release/video.json) |
| Launcher, MIME, build offline | PASS | Hai launcher gọi server Node đúng thư mục, kiểm HEAD và byte range. [Launcher](evidence/v7.1/release/launchers.txt) · [MIME](evidence/v7.1/release/functional.json) |
| Source ZIP và Presentation ZIP tách biệt | PASS | Danh mục ZIP, số tệp và CRC qua kiểm tra. Source chứa 12 `.blend`. [Gói bàn giao](evidence/v7.1/release/packages.json) |
| Presentation chạy từ thư mục giải nén sạch | PASS | So file với build, sau đó chạy 2D, WebGL2 và Web Audio trên loopback, chặn Internet. [Smoke test](evidence/v7.1/release/extracted-smoke.json) |
| Giọng thu chính thức, máy chiếu, loa sự kiện và macOS | NOT VERIFIED | Môi trường kiểm thử có giọng tiếng Việt cục bộ. Chưa có file voice chính thức hoặc thiết bị đích trong phiên. [Giới hạn](KNOWN_ISSUES.md) |
| Tài liệu bàn giao tiếng Việt | PASS | Đủ 12 tài liệu yêu cầu, gồm kiểm thử, hiệu năng, giới hạn và chạy lại. [Hướng dẫn](RUN_GUIDE.md) |
