# Hệ thống ánh sáng V7.1

Các world dùng `DirectionalLight`, `HemisphereLight` và HDR day/rain đã lọc qua PMREM. PBR dùng ACES Filmic và xuất sRGB. Mức bóng động ngoài trời là 512, 1024 hoặc 2048 theo preset, tắt ở Low. FXAA chạy trên lớp 3D ở High và Ultra trước khi ghép Canvas 2D.

Phố mưa có đèn và vệt phản sáng, fog đổi dần khi F43 vào hầm. Đèn xe trong hầm mở góc theo số đá, hai chùm dần nhập lại. Đèn trần, đèn dọc vách, hiệu ứng nước và tia lửa dùng thời gian tuyệt đối. F47 dùng HDR mưa ở nền, pha fog vàng, đèn portal, halo và lớp sáng Canvas 2D khi ra cửa.

Phụ đề và nhân vật gốc được ghép sau tone mapping. `LightingManager` giữ quầng sáng, lớp tối viền và các cue 2D hiện có. Có thể xem độ đọc của bảng cổng và tương phản hầm trong [bảng ảnh](../previews/v7.1/review-01.jpg) và [các khung mở cửa](../previews/v7.1/review-04.jpg).
