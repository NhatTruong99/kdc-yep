# Kiểm thử V7

- `npm run check`: 49 cảnh, 126 asset V6 tồn tại, liên tục 300 giây; 52 file khóa không thay đổi.
- `npm run lint`: kiểm tra cú pháp JS bằng Node, không phải ESLint hay TypeScript.
- `npm test`: 9 test chức năng timeline, boundary, FPS independence, pause/speed, đá, path, camera, chiều cao ba nhân vật và biên hành lang/formation.

Browser: Edge 159.0.4402.78, chạy 2026-12-29T08:17:27.709Z; 0 lỗi JavaScript, 0 HTTP lỗi trong các request bình thường.

- PASS: Explore starts paused
- PASS: Wheel advances master timeline
- PASS: Keyboard travel
- PASS: Hold-to-travel
- PASS: Auto mode / pause
- PASS: Subtitle toggle
- PASS: Audio toggle
- PASS: Playback speed and quality presets
- PASS: Fullscreen enter / exit
- PASS: All 49 scenes seek and render
- PASS: Important scene start/end captures
- PASS: Reverse seek through all scene boundaries
- PASS: 1366 / 1920 / 2560 / 3840 and mobile resize
- PASS: Tab switch / return without timeline jump
- PASS: Real WebGL world rendered
- PASS: All six gems collected
- PASS: Final screen holds
- PASS: Debug query, frame step and bounds
- PASS: file:// offline including WebGL
- PASS: Missing image fallback keeps story running

| Lượt phát | Tốc độ | Số cảnh thấy | Thời gian thực (s) | Đá |
|---|---:|---:|---:|---:|
| 1 | 1× | 49 | 303.86 | 6/6 |
| 2 | 2× | 49 | 153.45 | 6/6 |
| 3 | 2× | 49 | 152.85 | 6/6 |

Playbacks: 0 lỗi JavaScript; 0 tài nguyên lỗi. Số đo từng lượt là cửa sổ mẫu tích lũy có giới hạn, không phải benchmark độc lập. Lượt đầu chạy đồng thời một số kiểm tra giao diện nên chịu tranh chấp tài nguyên.

Lượt nghiệm thu production sau chỉnh sửa hình cuối: 49/49 cảnh, 6/6 đá, 1×, 306.07 giây thực (bao gồm buffer), 0 lỗi JavaScript. Bằng chứng: evidence/final-playback-results.json. Đã xác nhận camera F44 đi phải, F45 đi trái, F47 là portal trong world 3D.

Rà hình: contact sheet 49 scene, ảnh đầu/giữa/cuối 19 scene quan trọng và viewport 1366, 1920, 2560, 3840, 390 px. Đã sửa gallery tách khung, đoàn đứng chồng, subtitle sát controls, fall path và sân khấu. Một số screenshot đầu được giữ làm bằng chứng quá trình; contact sheet cuối được tạo lại từ code bàn giao. Không dùng screenshot để chứng nhận animation 8–12 frame khi asset chỉ có 4 frame.

Chưa kiểm chứng đầy đủ: Chrome riêng, Safari/macOS launcher trên máy thật; projector/sound card thực; nghe duyệt tiếng Việt bởi người vận hành; GPU peak VRAM và process peak memory; clip nội bộ, file voice và slide thật. Tua nhanh có ảnh fallback không dừng phim; cần thay ảnh thiếu trước sự kiện.
