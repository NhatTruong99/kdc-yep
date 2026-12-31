# Báo cáo kiểm thử V7.1

## Ảnh nguồn Phase 1 và Phase 2 Interactions v2

- 20 atlas WebP giữ nguyên alpha và RGB tại mọi pixel có alpha. Cả 20 GIF xem thử khớp thời lượng trong `clip.json`.
- Ảnh ghép dùng để duyệt F06–F07 và F42 trùng từng pixel với ảnh ghép lại từ hai PNG nhân vật. Điểm chạm ở F06–F07/03 và F42/02–03 nằm trên phần có alpha của cả hai lớp.
- Phase 1 có 45 frame trong 11 clip. Phase 2 có 31 frame trong 9 clip. [Đối chiếu với prompt](CHARACTER_ANIMATION.md)
- Bản build qua 16 unit test và kiểm tra cú pháp 47 tệp JavaScript. Edge chạy 98 lượt tua ranh giới trên mỗi giao thức HTTP và `file://` với 0 lỗi trình duyệt trong hai lượt chính. Bài kiểm xác nhận thứ tự frame, mốc tia sáng, các khung hình sau khi tua lại và fallback khi thiếu atlas đập tay hoặc mask tòa nhà. Báo cáo và 26 ảnh chụp được ghi vào `test-results/v7-art/`.

## Lượt kiểm thử 2.5D với atlas trước Interactions v2

Bài kiểm trên Edge dùng bản build `dist` qua HTTP loopback và `file://`. Mỗi lượt tua đến đầu cảnh theo thứ tự thuận và điểm trước khi hết cảnh theo thứ tự ngược. Năm cặp kiểm tra lặp gồm F06↔F08, F10↔F16, F18↔F27, F32↔F34 và F40↔F48. Mỗi cặp đối chiếu khung ở cả hai đầu sau khi quay lại cùng timestamp.

| Kiểm tra | Kết quả bản build cuối |
|---|---|
| Check, lint, test, build | PASS. 52 tệp khóa, 49 cảnh, 300 giây, 46 tệp JavaScript qua kiểm tra cú pháp và 13/13 unit test. |
| Edge 159.0.4402.78 | 98 lượt tua ranh giới trên mỗi giao thức. 66/66 tệp V7 được yêu cầu theo cảnh. 0 lỗi console, 0 phản hồi HTTP lỗi và 0 tài nguyên thiếu trong hai lượt chính. |
| Lặp lại cùng mốc | 20/20 lần trong dung sai. 11 lần trùng từng pixel và sai lệch trung bình lớn nhất là 0,1981 trên thang 255. |
| Cache ảnh đã giải mã | Tối đa 239,94 MiB sau mỗi lần nạp trước và trim. Các cảnh phòng chỉ nạp nền cũ khi lớp mới bị lỗi. |
| WebGL | F11A, F14, F41, F43 và F44–F47 dùng Cinematic 3D qua HTTP. F11A qua `file://` dùng WebGL dự phòng. |
| Fallback | Qua hai phép thử chủ động làm lỗi atlas high-five và mask tòa nhà. Trình phát dùng sprite hoặc nền gốc tương ứng. |
| Tương tác | Qua 22 kiểm tra trong bộ test trình duyệt hiện có, gồm Auto/Explore, cuộn, bàn phím, giữ nút, tua, tốc độ, chất lượng, toàn màn hình, phụ đề và âm thanh. Kiểm thêm thao tác kéo bằng chạm trên Edge. |
| Phát liên tục 2× qua HTTP | Qua đủ 49 cảnh theo thứ tự, tự dừng ở 300 s, thu đủ sáu viên đá. Âm thanh ở trạng thái bật và trình duyệt ghi 0 lỗi. Cache ảnh khi kết thúc là 234,69 MiB. |

[Kết quả HTTP và file, kèm hash 20 PNG](evidence/v7-art/results.json) · [Kết quả tương tác](evidence/v7-art/interaction.json) · [Kết quả phát liên tục 2×](evidence/v7-art/playback.json)

20 ảnh được chụp ở 1920×1080 và rà trực quan. Các lượt rà ảnh dẫn đến sửa mất nền khi mở trực tiếp F08, vị trí bục ở F32, chart so với màn chiếu, mép tủ che KDC, học sinh giơ tay bị chồng ở F38 và thứ tự xe so với bồn cây ở F29/F35. Ở F35, chỉ STEM vẫy trong xe khi KDI và KDC đã ở ngoài. Các bản sửa nguồn ảnh còn xử lý vật liệu bám dưới tán hoa và vết sáng ở các mép mask.

[Ảnh 1–5](evidence/v7-art/review-1.jpg) · [Ảnh 6–10](evidence/v7-art/review-2.jpg) · [Ảnh 11–15](evidence/v7-art/review-3.jpg) · [Ảnh 16–20](evidence/v7-art/review-4.jpg) · [Các mốc bổ sung](evidence/v7-art/review-extra.jpg)

Chạy lại bằng `npm run check`, `npm run lint`, `npm test`, `npm run build` và `node tests/sprites-v7-browser.cjs`. Kết quả và ảnh gốc được ghi vào `test-results/v7-art/` theo mặc định. Có thể chọn thư mục khác bằng biến `YEP_V7_EVIDENCE`.

## Hồ sơ kiểm thử Cinematic 3D trước đợt tích hợp 2.5D

Các báo cáo release ghi `builtAt` từ `dist/BUILD.json`. Môi trường Windows build 26300, Edge 159 headless, Node.js 24.22.1, WebGL2 trên Intel UHD/ANGLE D3D11. Playwright chặn request khác origin loopback, tắt service worker, ghi lỗi console, request thất bại và phản hồi HTTP lỗi.

Lượt cuối kiểm 193 tài nguyên runtime và 18 file tham chiếu phía nguồn. Trong 193 tài nguyên runtime có 182 file được trình phát yêu cầu khi duyệt cảnh. Cả 24 phép tua trùng PNG, kể cả mốc dừng cuối hành trình. Ba lượt phát lại từ F48 về F01 đều chạy được. SHA-256 khớp với JSON cho 62 PNG và 5 MP4 đã bàn giao.

| Phép thử | Dữ liệu kiểm tra |
|---|---|
| Check, lint và unit | 52 tệp khóa, 49 cảnh, 300 giây, 13 bài test. [Check](evidence/v7.1/release/check.txt) · [Lint](evidence/v7.1/release/lint.txt) · [Unit](evidence/v7.1/release/test.txt) |
| Validator | 12 GLB cùng các thuộc tính và tên node. [Nhật ký](evidence/v7.1/release/test-models.txt) |
| Cảnh và assets | 62 PNG 1920×1080, 49 điểm giữa cảnh, kiểm inventory gồm art, GLB, HDR, decal, PBR; kiểm cả ảnh tham chiếu và JSON dành cho phát triển. Mỗi ảnh có timestamp, cảnh và SHA-256 trong [JSON](evidence/v7.1/release/functional.json). |
| Tua và tạm dừng | 3 vòng trên 8 cặp mốc, xác nhận 3 lần phát lại từ cuối. Kiểm cả hai phía mỗi lần thu đá, dừng trong lúc thu đá và mở cửa, kiểm liên tục qua 261/270/279 s. |
| Hình học | Kiểm độ dài tile, lề/terrain, bề rộng các khoảng né, camera trong vòm, hở cổng và cửa F47. Kết hợp duyệt các [bảng ảnh](../previews/v7.1/). |
| MIME và launcher | HEAD và byte range cho 10 phần mở rộng. Kiểm shell syntax và đường dẫn gọi Node ở Windows/Git Bash. [Launcher](evidence/v7.1/release/launchers.txt) |
| Luồng 1× | Từ 0 đến 300 giây trên cùng trang, đủ 49 cảnh, âm thanh có tín hiệu Web Audio. [Số liệu và lỗi](evidence/v7.1/release/full-playback.json) |
| Video | FFprobe kiểm H.264, một video track, 1920×1080, 30 FPS, số frame và thời lượng từng clip. Ba frame của mỗi clip được render lại để đối chiếu độc lập. [Video](evidence/v7.1/release/video.json) |
| ZIP trình chiếu | Tạo thư mục giải nén sạch, so byte với `dist`, chạy 7 mốc 2D/3D và đo tín hiệu Web Audio sau thao tác bật. Kiểm trạng thái suspend khi dừng và nút mute. [Smoke](evidence/v7.1/release/extracted-smoke.json) |

Quan sát trực quan cho thấy hai vòm cổng và bảng chữ đọc được trước khi vượt qua. F41 giữ cảnh sát phía trước lúc dừng và tiếp tục sau khi đường thông. F43 chuyển từ hai xe sang góc nhìn đi vào hầm. F44–F46 giữ đường và vách qua các mốc thu đá. F47 hiện lần lượt các viên đá, hai cánh mở, khung trắng vàng rồi sang cảnh hợp đoàn F48. Các mốc chính xác ngay lúc cắt giữ hình cảnh trước theo alpha của fade.

Regression F47 được khoanh vùng vào hai sprite xe. [Khung tham chiếu trước sửa](evidence/v7.1/release/before-fix-F47-reference.png) · [Khung tua trước sửa](evidence/v7.1/release/before-fix-F47-seek.png) · [Ảnh sai khác trước sửa](evidence/v7.1/release/before-fix-F47-difference.png)

Khi tua về cùng mốc, cảnh, đồng hồ, camera, đá, trạng thái cửa và trạng thái phát phải khớp chính xác. Khung 3D phải trùng PNG. Với Canvas 2D, Chromium có thể lọc mép sprite khác nhau giữa các lần chụp. Sai số màu trung bình được giới hạn ở 0,35 trên thang 255, chênh lớn nhất ở 64 và số pixel chênh trên 8 ở 1,5% ảnh. Báo cáo ghi riêng lần khớp pixel và lần nằm trong dung sai.
