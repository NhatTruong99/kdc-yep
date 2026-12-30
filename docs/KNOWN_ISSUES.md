# Giới hạn đã biết

- Máy kiểm thử dùng Edge headless trên Windows và Intel UHD tích hợp. Trình chiếu bằng GPU rời, máy chiếu, loa sự kiện và launcher trên macOS chưa được chạy trong phiên này.
- `config/media.js` đang để trống voice chính thức. Âm thanh trình chiếu có hiệu ứng và ambience. Voice phụ thuộc giọng tiếng Việt offline cài trên máy. Tình trạng trên máy kiểm thử nằm trong `full-playback.json` và `extracted-smoke.json`.
- Hai xe F43 dùng sprite góc ngang. Ánh sáng F47 chủ động sáng trắng trước khi sang F48. Chuyển cảnh 2D/3D ở đầu các clip có thể thấy cảnh trước trong tối đa 0,32 giây do fade của trình phát.
- Số VRAM là ước tính bộ đệm và texture/geometry quan sát được trong renderer. Số đo không bao gồm toàn bộ bộ nhớ trình duyệt, overhead driver và bộ nhớ chia sẻ của iGPU. Bộ kit PBR phản xạ qua HDR và vệt phản quang, chưa có lượt render phản chiếu gương phẳng.
- Trình chiếu 3D yêu cầu HTTP cục bộ và WebGL2. Khi 3D thiếu tài nguyên hoặc bị mất context, trình phát có nhánh V7 dự phòng. Test gói bàn giao chạy trên HTTP loopback.
