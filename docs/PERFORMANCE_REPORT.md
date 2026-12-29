# Báo cáo hiệu năng trung thực

Môi trường: Windows, Edge headless; số đo không thay thế máy trình chiếu thật. Không cam kết 60 FPS trên mọi máy.

Baseline V6: `evidence/baseline.json` chỉ đo nhịp rAF khi pause (16.50 ms) và JS heap ~1.94 MB. Nó không đo decode/GPU texture và không được dùng để khẳng định V7 nhanh hơn.

Các đoạn render đo cùng cách, rAF đang phát; mỗi bản 180 frame/cảnh, không chạy lại đồng thời bài test khác.

| Bản / cảnh | FPS TB | 1% low FPS | Frame TB ms | P95 ms | P99 ms | Render CPU TB ms |
|---|---:|---:|---:|---:|---:|---:|
| V6 / F19 | 60.00 | 59.00 | 16.67 | 16.80 | 16.90 | 1.33 |
| V6 / F11A | 59.01 | 23.98 | 16.95 | 16.80 | 33.30 | 1.76 |
| V6 / F45 | 60.01 | 59.17 | 16.66 | 16.80 | 16.90 | 1.24 |
| V6 / F48 | 60.00 | 59.00 | 16.67 | 16.80 | 16.80 | 0.15 |
| V7 / F19 | 59.01 | 23.95 | 16.95 | 16.90 | 33.40 | 0.94 |
| V7 / F11A | 55.65 | 8.59 | 17.97 | 17.00 | 116.40 | 2.43 |
| V7 / F45 | 60.00 | 57.47 | 16.67 | 16.80 | 17.00 | 1.42 |
| V7 / F48 | 60.00 | 58.82 | 16.67 | 16.90 | 17.00 | 0.32 |

Lượt production cuối, 1× toàn bộ hành trình: FPS TB 58.44, 1% low 16.32, P95 16.80 ms, P99 16.90 ms. Cache ảnh đang giữ 236.3 MiB. Đây là RAM ước tính từ width×height×4, không phải phép đo peak RSS/VRAM. 1% low lấy trung bình 1% frame chậm nhất; giá trị cùng tên trong ba lượt thử sớm là 1000/P99 (ước lượng cũ), không dùng để so sánh.

Các tối ưu có code: scene loading thay cho decode toàn bộ, cache budget mềm, prefetch 2 cảnh, no redraw khi pause, throttle HUD, instancing, dùng chung geometry/material, preset resolution. Dữ liệu WebGL draw calls/triangles và camera hiện trong developer; nút xuất JSON ghi FPS, frame time, long tasks và JS heap nếu browser hỗ trợ.

Chưa kiểm chứng: peak process memory, GPU texture memory thực, 4K native trên màn chiếu, before/after peak VRAM. Các background gốc 2304×1296 không có chi tiết 4K thật. WebGL render buffer 1280×720 được composite vào Canvas; đây là giới hạn chất lượng cần cân đối với hiệu năng.

Đo tại sự kiện: mở `?debug=true`, bật High rồi Ultra, chạy đủ 5 phút ba lần, xuất JSON mỗi lần, ghi CPU/GPU và độ phân giải; dùng Edge/Chrome Performance + Memory để đo long task, heap, GPU; kiểm tra âm thanh, nhiệt độ máy và nguồn điện. Chọn Medium/Low nếu frame time thường xuyên vượt 33.3 ms.
