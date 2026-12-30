# Báo cáo kiểm thử V7.1 · Phiên 3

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
