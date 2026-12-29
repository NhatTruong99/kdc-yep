# Asset còn thiếu / chất lượng chưa đạt mục tiêu cuối

| Ưu tiên | Asset / hạn chế | Đề xuất kích thước, định dạng, frame | Vị trí dự kiến / scene |
|---|---|---|---|
| P0 nội dung | Recap chính thức, voice được duyệt, số liệu kinh doanh chưa có | MP4 H.264 1080p 10 s; WAV 48 kHz; slide 1920×1080 | `media/opening/`, `media/voice/`, `media/kickoff/`; F01, thoại, F33 |
| P1 | Walk/run chỉ 4 pha, còn chân trượt nhẹ và phong cách khác sprite đứng | PNG RGBA 320×320/ô, walk 8–12, run 8–12; 3 hàng nhân vật + học sinh | `art/walk.png` hoặc atlas mới; F09, F17–F29, F31 |
| P1 | High-five, landing, clap, wave, talk, turn chưa có chuỗi frame thực đầy đủ | PNG atlas 384×384/ô; idle 4–6, high-five 8–12, land 3–5, clap 6–8, wave 6–10 | `characters/animations/`; F05–F09, phòng ban, sân khấu, F40, F48 |
| P1 | Bus/cockpit/window là composite: người ngồi, tóc, mắt, tay lái chưa rig độc lập | PNG RGBA 2304×1296 tách cabin/window/wheel/arms/face; 6–10 frame ngồi | `art/`; F10–F15 |
| P1 | Nền 2D đa phần không tách sky/far/mid/foreground; chưa đủ parallax thực ở mọi cảnh | 3–5 layer WebP/PNG 3840×2160, bù phần bị che | `background/layers/`; HQ, cầu, trường, hội trường |
| P1 | Nhóm tạm biệt và crowd dùng ảnh ghép, chưa có clip riêng từng học sinh | PNG RGBA 320×320/ô, wave 6–10, clap 6–8 | `characters/students/`; F31–F40 |
| P2 | Một số nền 2304×1296 đã upscale từ V4; không phải chi tiết 4K thật | Tranh/ảnh gốc 3840×2160 trở lên, không upscale để báo đạt | `background/`; toàn hành trình |
| P2 | WebGL procedural dùng mô hình đơn giản, chưa đạt art direction REPLACED | GLB low-poly có quyền sử dụng hoặc mesh/texture nguyên bản 2K | `media/models/`; F11A, F14, F41, F44–F47 |
| P2 | SFX procedural chưa có keyboard/crowd/trẻ em/xe riêng chất lượng thu âm | WAV mono/stereo 48 kHz, loop sạch; không nhạc | `media/audio/`; văn phòng, sân khấu, trường, đường |

Không tạo thêm nhân vật chính, không đổi áo/tóc/kính để lấp asset thiếu. Không có asset trò chơi/phim tham chiếu được tải hoặc sao chép. Placeholder V6 vẫn được giữ ở các slot chưa có tư liệu thật.
