# Thay đổi trong V7.1 Cinematic 3D

## Phiên 1 và 2

- Tích hợp 12 GLB vào trình phát hiện có. Năm thế giới phụ trách đường ven biển, Đảo Kim Cương, phố mưa, lối vào hầm và hành trình trong hầm.
- Dựng lại khoang lái, vòm cổng, các đoạn đường, cây, vật cản, đá và cửa trượt. Bake 33 ảnh PBR 2048². Bổ sung bóng, HDR, phản quang, ảnh phụ đề và nhân vật giữ theo lớp gốc.
- Tách nền WebGL2 khỏi lớp Canvas 2D. Chia đoạn đường, giữ cache vật liệu dùng chung, tải trước và làm nóng shader. Điều chỉnh kích thước render và texture theo preset.

## Phiên 3

- Thu nhỏ hai sprite xe ở F47 một lần trong Canvas 2D phần mềm rồi tái sử dụng raster. Kiểm thử hồi quy so pixel tại cùng timestamp sau tua thuận, tua ngược và tải lại ảnh từ cache. Bài test ghi riêng dung sai raster của các cảnh Canvas 2D.
- Thêm chế độ xuất khung cố định, dùng đúng renderer và phép ghép hai lớp của trình chiếu. Chuyển cảnh được tính theo mốc cắt và khung ngay trước mốc.
- Thêm bài test offline, inventory, MIME, ảnh, video, số đo 300 giây và chạy lại từ ZIP giải nén. Thêm bài kiểm tra khoảng hở và các đường nối.
- Làm sạch `dist` khi build. Hai launcher mở HTTP cục bộ qua Node.js. Máy chủ hỗ trợ `.ktx2`, HEAD và HTTP byte range cho media.
- Tách ZIP nguồn và ZIP trình chiếu. Chương trình đóng gói kiểm CRC, kiểm danh sách và so SHA-256 sau giải nén.

[Lịch sử Phiên 1](PHIEN_1_V7_1.md) · [Lịch sử Phiên 2](PHIEN_2_V7_1.md)
