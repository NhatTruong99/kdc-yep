# Chất lượng tài nguyên V7.1

- `npm run test:models` chạy Khronos glTF Validator cho 12 GLB và đối chiếu thuộc tính, tên node, đường dẫn texture. Chi tiết từng GLB nằm trong [validation.json](../assets/driving-3d/docs/validation.json).
- Bài offline xác nhận cả 12 GLB đi qua renderer. Inventory mở và giải mã ảnh trong timeline và manifest runtime, kể cả decal dự trữ. 13 ảnh WebP và 5 JSON tham chiếu phát triển được kiểm riêng từ thư mục nguồn. [Kết quả kiểm thử](evidence/v7.1/release/functional.json)
- Dải đường kể cả đoạn ổ gà có chiều dài 8 m. Các đoạn dùng cùng hàm chuyển tọa độ ở đường nối. Mép dọc có phần chồng tối thiểu khoảng 2 cm giữa lề và đất theo số liệu kit.
- Khoang lái ở F11A/F14/F41 dùng model 3D. Cảnh sát và hai xe F43 là sprite gắn với điểm chiếu của world. Cuối hầm sử dụng tinh thể có hình khối, hai cánh cửa tách node và nhân vật quay lưng từ ảnh gốc.
- 33 bản đồ PBR nguồn kích thước 2048². High dùng đến 1024, Ultra dùng 2048 cho vật liệu chi tiết và 1024 cho nhóm phụ. 12 tệp Blender đã được mở kiểm tra ở Phiên 2. [Bằng chứng Blender](../assets/driving-3d/docs/blender-check.json)
