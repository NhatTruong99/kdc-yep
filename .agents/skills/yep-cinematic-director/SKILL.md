---
name: yep-cinematic-director
description: Chỉnh nhịp phim trình chiếu YEP, khung hình, camera, chuyển cảnh, hiệu ứng hoặc khả năng đọc phụ đề và tiêu đề. Dùng cho yêu cầu đạo diễn theo cảnh hoặc chỉnh timing của bản trình chiếu.
---

# Nhịp phim và khung hình

- Chốt scene ID, mốc trước và sau, đối tượng cần nổi bật và thời gian khán giả cần để đọc hoặc nhận ra hành động. Lấy mẫu bản hiện tại bằng `?scene=F02&pause=1` hoặc `?t=...` với mốc trình chiếu. Xem clip ngắn khi đánh giá chuyển động, nhịp dừng hoặc hướng nhìn.
- Đọc `docs/EDITORIAL_CUT.md` và `config/edit.js` khi retime. Giữ anchor tăng trên cả hai trục, giữ đầu cuối 0–300 và kiểm tra `toSource(toShow(t))` tại các điểm cắt. `opening` có mốc dàn dựng mở đầu và `captionWindow` xác định khoảng đọc. Khi rút gọn một động tác, xem phần thời gian được chuyển đi đâu, rồi đối chiếu chuyển động, phụ đề, video recap và cue âm thanh.
- Tìm bố cục và điều kiện vẽ ở `engine.js`. Dùng `src/visual.js` cho chuyển cảnh và các thành phần dùng chung. `preview.js` xác định cảnh liên tục và thời lượng fade, nên kiểm tra cả trạng thái liền mạch trước khi chỉnh fade. `config/experience.js` chứa cấu hình camera và hiệu ứng. Với camera bám spline hoặc góc nhìn cabin, dùng thêm skill `yep-driving-3d`.
- Kiểm tra chủ thể rõ, hướng nhìn liên tục, easing vào và ra hợp lý, parallax phù hợp và chữ đủ tương phản trên nền sáng lẫn tối. Kiểm tra phụ đề ở khung 16:9 với font cục bộ và dấu tiếng Việt. Với logo hay tiêu đề cuối, xem cả khi reveal đang chạy và khi chữ đứng yên. Đánh giá riêng khả năng đọc từ xa khi có màn LED thật.
- So hình trước, tại và sau điểm cắt. Dùng `?capture=1` với `YEPApp.capture(t)` khi cần lặp lại khung tại cùng mốc. Phát qua đoạn đã chỉnh để kiểm tra nhịp và cue. Chạy `npm test` nếu có đổi mapping. Ghi rõ mốc theo đồng hồ nào và điều đã quan sát được.
