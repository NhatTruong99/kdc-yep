# Bàn giao bản dựng WE ARE ONE

Bản trình chiếu có **49 cảnh, 05:00 ở 1×**. Mở `dist/start.bat` trên Windows, sau đó chọn **Bắt đầu tự chạy**. Trình chiếu qua máy chủ cục bộ để dùng các cảnh WebGL2 3D. `dist/index.html` mở trực tiếp ở chế độ offline với renderer dự phòng.

`index.html` dùng `data.js` làm dữ liệu gốc. `config/edit.js` quy đổi đồng hồ trình chiếu sang đồng hồ hoạt hình khi phát và tua. Kịch bản, lời thoại, bộ ảnh và nhận diện của dự án được dùng xuyên suốt. `npm run check` xác minh `data.js` khớp `timeline.json` và kiểm tra toàn bộ 52 tệp khóa nội dung.

## Timing chuyển động

| Động tác | Trước | Sau |
|---|---:|---:|
| F01, recap toàn màn hình | 10.00 s | 10.00 s |
| F02, lùi máy để lộ tường ảnh | 5.50 s | 0.68 s |
| F02–F04, tường ảnh đứng yên trước khi zoom | 2.50 s | 12.93 s |
| F04, zoom vào ảnh hai nhân vật | 6.60 s | 0.80 s |
| F04–F05, ảnh chuyển sang hoạt hình | 2.08 s | 0.48 s |
| F05, lùi máy để thấy toàn thân | 2.32 s | 0.76 s |
| F09, STEM Town chạy vào khung | 3.00 s | 1.30 s |
| F10, xe khách rời vị trí đón | 2.15 s | 1.15 s |
| F28–F29, nhân vật vào vị trí | 4.00–5.00 s | 1.04–1.31 s |
| F33, mở biểu đồ | 6.60 s | 0.61 s |
| F36, xe máy vào vị trí | 5.10 s | 1.25–1.50 s |
| F42, xe trượt trước nhịp đỡ bạn | 1.82 s | 1.20 s |
| Chuyển giữa các bối cảnh | 0.72 s | 0.32–0.46 s |

Các nhóm ảnh ở F02 vào cách nhau 65 ms. F19–F27 dành thêm thời gian nhìn hoạt động trong các phòng bằng cách rút gọn những đoạn đổi khung hình. Tại F11A và F14, tốc độ trung bình tới cổng giảm lần lượt **25% và 24%**. Xe tăng tốc theo đường spline, góc nhìn mở rộng nhẹ và camera giảm rung. Mốc tới hai cổng trên đồng hồ trình chiếu là 59.65 s và 78.96 s. Các sự kiện né chướng ngại, sáu viên đá và cửa hầm tiếp tục dùng mốc 252–288 s.

## Các cảnh đổi thời lượng

| Cảnh rút gọn | Trước → Sau | Cảnh có thêm thời gian | Trước → Sau |
|---|---:|---|---:|
| F12, nhìn qua cửa sổ | 8.0 → 6.8 s | F11A, đường ven biển | 3.6 → 4.8 s |
| F15, mặt tiền | 4.0 → 2.4 s | F14, cổng Đảo Kim Cương | 5.0 → 6.6 s |
| F16, xe đi dọc tòa nhà | 5.0 → 4.4 s | F17, gặp học sinh | 7.0 → 7.6 s |
| F28, lên xe đi kick-off | 5.0 → 4.5 s | F29, đến hội trường | 4.0 → 4.5 s |
| F30, dò khung sân khấu | 3.0 → 2.5 s | F31, mời đồng nghiệp lên sân khấu | 4.0 → 4.5 s |
| F33, slide báo cáo | 12.0 → 11.5 s | F32, chụp ảnh vinh danh | 6.0 → 6.5 s |
| F35, chia tay xe khách | 6.0 → 5.5 s | F36, đến cổng trường | 6.0 → 6.5 s |
| F39, trao đổi kế hoạch | 7.0 → 6.0 s | F38, học sinh trả lời | 7.0 → 8.0 s |
| F43, vào hầm | 6.0 → 5.0 s | F42, giúp bạn đứng dậy | 8.0 → 9.0 s |

## Chữ và âm thanh

- **Be Vietnam Pro** Medium, SemiBold và ExtraBold được đóng gói theo [SIL Open Font License 1.1](../assets/fonts/be-vietnam-pro/OFL.txt). Phụ đề Canvas dùng 44 px, tối đa hai dòng. Bảng màu chính gồm trắng `#FFFFFF`, trắng dịu `#F1F5F9`, vàng champagne `#FFD166`, mint `#2DD4BF` và navy `#0F172A`. Tiêu đề tổng kết và **WE ARE ONE** dùng mask reveal, với tiêu đề cuối 118 px trên khung 1920×1080.
- **We Are One — Original Event Score** dùng bảy đoạn nhạc không lời tạo bằng Sound của OpenAI, từ piano và ambient mở đầu tới electronic–orchestral ở đoạn kết. File MP3 stereo 48 kHz dài 300 giây, crossfade 2.35–4.00 giây, đo được −19.4 LUFS tích hợp và −4.9 dBTP. [Nguồn, quyền sử dụng và mốc nhạc](../assets/audio/music/README.md)
- SFX gồm whoosh đi cùng tường ảnh, chạm nhẹ, bấm máy, cửa xe, tiếp đất, chuông, đá phát sáng, riser trước cửa hầm, impact tiêu đề và vỗ tay tổng hợp. Âm nền thay đổi theo đường ven biển, trời mưa và đường hầm. Voice, TTS và phát file lời thoại đã được gỡ khỏi trình phát. Phụ đề và hội thoại vẫn hiển thị qua điều khiển CC.

## Tệp bàn giao

| Hạng mục | Tệp |
|---|---|
| Timeline và điều khiển | `config/edit.js`, `index.html`, `preview.js`, `src/core.js` |
| Dựng hình và chữ | `engine.js`, `src/visual.js`, `ui/experience.css`, `assets/fonts/be-vietnam-pro/` |
| Camera và xe 3D | `src/driving-3d/VehicleController.js`, `src/driving-3d/DrivingCamera.js`, `assets/driving-3d/config/camera-paths.json`, `vendor/road-webgl.js` |
| Nhạc và SFX | `sound.js`, `config/experience.js`, `config/media.js`, `assets/audio/music/` |
| Đóng gói và kiểm thử | `scripts/build.cjs`, `scripts/package.py`, `scripts/server.cjs`, `scripts/syntax.cjs`, `tests/browser.cjs`, `tests/core.test.cjs`, `tests/driving-browser.cjs`, `tests/driving-playback.cjs`, `tests/release.cjs`, `tests/release-browser.cjs`, `tests/sprites-v7-browser.cjs`, `dist/` |

## Kiểm thử và giới hạn

- `npm run check`, `npm run lint` và 16 unit test đạt. Edge/WebGL2 dựng được 17 khung kiểm tra, gồm cảnh tường ảnh, qua hai cổng, phụ đề lớp học, thử thách và thông điệp cuối. Các lượt kiểm tra khung hình dùng tài nguyên cục bộ và ghi nhận 0 lỗi tải. Bản `file://` tải đủ font và phát MP3 ở 1×.
- `npm run test:browser` đạt 23 kiểm tra, gồm tua xuôi/ngược qua đủ 49 cảnh, tự khám phá, toàn màn hình và đổi kích thước. `npm run test:driving` đạt 47 khung WebGL2, kiểm tra cổng, né chướng ngại, sáu viên đá, tua ngược và renderer dự phòng.
- Lượt phát Edge 159 ở 1× qua đủ 49 cảnh và thu sáu viên đá. Trình phát dừng ở 300.00 s, với 305.15 s theo thời gian thực. Ghi nhận 0 lỗi JavaScript hoặc tải tài nguyên, trung bình 55.5 FPS và p95 17 ms mỗi khung. Một số đoạn vẫn có khung rơi trên máy kiểm thử headless.
- MP4 kiểm thử dài 10 giây phát ở chế độ mute và giữ khung tại 9.96 s khi tường ảnh mở ra. Kiểm thử smoke cũng xác nhận tín hiệu SFX và nhạc nền đi cùng đồng hồ trình chiếu khi phát và dừng.
- Đo sáu đoạn có cue chuyển động và cao trào. Sau khi tính gain nhạc và đỉnh SFX đo được, đỉnh tổng tuyến tính ước tính nằm dưới −6.2 dBFS ở các đoạn này. Sai lệch lớn nhất giữa nhạc và đồng hồ hình là 0.233 s trong lượt đo có tua. Replay đưa cả hình và nhạc về đầu.
- Dự án dùng `media/moment.webp` làm hình recap 10 giây vì chưa có clip nội bộ. Các slide nội bộ dùng biểu đồ minh họa đã có. Phần âm thanh được kiểm tra bằng giải mã, đo mức tín hiệu và kiểm thử đồng bộ. Kiểm âm bằng tai và đo độ đọc từ xa trên LED tại địa điểm tổ chức chưa được thực hiện.
