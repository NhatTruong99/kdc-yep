# Báo cáo hiệu năng V7.1 · Phiên 3

Lượt phát ngày 30/12/2026 đi từ 0 đến 300 giây, tốc độ 1×, đủ 49 cảnh, tự dừng ở cuối. Thời gian tường 309,58 giây. Bộ đo chạy trong Edge 159 headless, viewport 1920×1080, preset Auto đổi giữa High và Medium. WebGL2 báo Intel UHD Graphics qua ANGLE Direct3D11. [Dữ liệu 1× và frame time thô](evidence/v7.1/release/full-playback.json)

| Chỉ số | Giá trị |
|---|---:|
| Số khoảng giữa hai khung `requestAnimationFrame` | 16.863 |
| FPS trung bình | 54,47 |
| FPS trung vị | 59,88 |
| FPS nhóm 1% khung chậm nhất | 7,40 |
| Frame time trung vị | 16,70 ms |
| Frame time P95 / P99 / Max | 16,90 / 49,90 / 1.150,00 ms |
| Draw calls 3D cao nhất | 231, F41 |
| Tam giác 3D cao nhất | 294.064, F11A |
| Texture WebGL resident cao nhất quan sát được | 64, F44 |
| VRAM ước tính cao nhất lấy mẫu | 248,93 MiB |
| JS heap cao nhất lấy mẫu | 66,81 MiB |
| Long tasks ≥ 50 ms trong lượt phát | 98 |
| Điều hướng đến khi ứng dụng sẵn sàng | 992 ms |
| `DOMContentLoaded` | 394,10 ms |

`compileAsync` đo từ lúc gọi đến lúc hoàn tất theo từng world, với coast 886,80 ms, diamond 5,20 ms, rain 283,90 ms, entrance 491,20 ms và tunnel 357,40 ms. Edge báo có `KHR_parallel_shader_compile`. Phép đo bao gồm thời gian chờ lập lịch và các chương trình dùng lại. Một số shader biến thể chỉ được dùng khi vẽ khung thật.

FPS đo từ khoảng cách giữa các callback rAF ở tiền cảnh. 1% low là nghịch đảo của thời gian trung bình của 1% khoảng khung dài nhất. Mẫu giữ cả khung trên 500 ms. Đồng hồ trình phát giới hạn bước cập nhật tối đa 100 ms, nên các khung dài có thể kéo dài thời gian tường. Chênh lệch 9,58 giây và 1% low 7,40 FPS ghi nhận giật ngắn trong lượt đo. Không có ngưỡng FPS hoặc thời gian khung được quy định cho máy kiểm thử này.

Draw calls và tam giác lấy từ Three.js ở lượt dựng cảnh 3D. Bộ đếm draw calls cộng lượt FXAA. Cache GPU được ước tính từ texture và kích thước mip, buffer hình học/instance và bộ đệm canvas. Mẫu heap và VRAM lấy mỗi 500 ms. Bộ nhớ thực trên thiết bị, driver và công cụ hệ thống chưa được đo. Audio analyser ghi nhận biên độ đỉnh 0,104 sau khi bấm bắt đầu.

Video preview xuất từng khung ở timeline 30 FPS. Thời gian xuất phụ thuộc render, readback, nén JPEG trung gian và FFmpeg. Các file MP4 dùng để duyệt hình ảnh.
