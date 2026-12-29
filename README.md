# We Are One · YEP V6

Giải nén toàn bộ rồi mở index.html bằng Chrome hoặc Edge trên máy tính. Bản dựng tự phát trong 5 phút. Không cần cài gói, kết nối mạng hoặc máy chủ. Nên dùng chế độ toàn màn hình trên màn chiếu 16:9.

- Nhấn phím cách hoặc nhấp vào khung phim để dừng và phát tiếp. Hai phím mũi tên trái, phải chuyển cảnh. F bật hoặc tắt toàn màn hình.
- Kéo thanh thời gian để dừng ở một thời điểm. Chọn cảnh trong danh sách để giữ trạng thái phát hoặc dừng. Các nút xem nhanh luôn phát từ đầu đoạn tương ứng.
- CC điều khiển dòng phụ đề dưới hình. Bong bóng hội thoại thuộc hình ảnh và luôn hiện khi đến lượt nói.
- Mở index.html?t=50&pause=1 qua máy chủ tĩnh để dừng ở giây 50.

## Các mốc cần duyệt

| Mốc | Cảnh | Nội dung |
| --- | --- | --- |
| 00:50 | F10 | Xe khách đỗ sát lề, ba người ngồi hướng về đầu xe. |
| 00:54 | F11 | Xe qua cầu, chạy sang trái. |
| 00:56.4 | F11A | Tiến tới cổng Emerald Hồ Tràm và xoay sang cửa sổ phải. |
| 01:00 | F12–F15 | Xem ảnh biển, quay về kính lái, nhìn thấy KDI Holdings bên cửa sổ. |
| 01:36 | F18 | Toàn cảnh mặt cắt bốn tầng theo bố cục F27 cũ. |
| 01:39 | F19–F26 | Máy quay tiến gần từng phòng cùng STEM Town và hai học sinh. Mỗi phòng có hai lượt thoại minh họa. |
| 02:28 | F27 | Đoàn tập trung lại ở sảnh. |
| 03:46 | F40 | Học sinh vẫy tay, thầy cô đáp lời trước khi đi xe máy. |

## Chỉnh sửa

- Bản dựng dùng HTML, JavaScript và Canvas 2D. Tọa độ được quy về 1920 × 1080. Canvas xuất 2304 × 1296. Đổi width và height của canvas trong index.html để giảm tải cho máy yếu.
- timeline.json chứa 49 mục shots. Mỗi mục có bản riêng trong layouts. data.js chứa cùng dữ liệu dưới dạng globalThis.YEP để trình duyệt đọc được khi mở ngoại tuyến. Sau khi sửa JSON, cập nhật data.js bằng cách đặt toàn bộ JSON sau dấu bằng. Không cần thay data.js nếu chỉ thay ảnh cùng tên.
- Với cảnh có layers, có thể thử kéo vị trí, ẩn hiện lớp và xuất JSON trong layers.html. Tọa độ tính từ góc trên trái. Mục này hiển thị bố cục tĩnh, chuyển động thực xem ở index.html.
- Với cảnh có renderer, danh sách assets dẫn đến tài nguyên sử dụng. Tọa độ, lớp che, nội suy và chuyển động nằm trong engine.js. Sửa các hàm coach, front, side, portal cho F10–F15, building, room, tour cho F18–F27 và farewell cho F40. Các ảnh art/bus.webp và art/side.png đã ghép người với ghế và khung cửa để giữ chính xác phần bị che. art/bye.webp là một nhóm nhân vật. Những ảnh này di chuyển theo nhóm.
- Thay ảnh chuyến đi tại background/resort.webp, background/beach.webp và background/trip.webp, ưu tiên ảnh 16:9. YEP_V6.srt chứa lời thoại dự kiến. F01 dùng ảnh minh họa, F33 dùng đồ thị mẫu. Chưa có phim nội bộ, bản thu âm hay số liệu được duyệt. Các cảnh ngoài phạm vi chỉnh sửa vẫn có đoạn giữ ảnh tĩnh hoặc chuyển động đơn giản.
- Ảnh nền đã được xuất WebP 2304 × 1296. Một phần được vẽ lại, một phần tăng nét từ bản V4. Độ chi tiết thực phụ thuộc tư liệu gốc và mức phóng to.

## Âm thanh và chuyển động V6

Chọn Bật tiếng một lần. Web Audio tạo tiếng gió, máy xe, mưa, bước chân, vỗ tay, chuyển cảnh và âm báo nhận vật phẩm. Trình phát dùng Web Speech khi trình duyệt có giọng vi-VN. Nếu máy không cung cấp giọng tiếng Việt, chỉ có hiệu ứng và chữ. Giọng hệ thống có thể cần Internet. Kiểm tra trước tại máy chiếu. Không có nhạc nền.

## Bàn giao cho Codex

- Mở toàn bộ thư mục. Không cần npm để chạy. Dùng node check.cjs để kiểm tra dữ liệu. Nếu sửa timeline.json, chạy node check.cjs --sync để ghi lại data.js và layouts. Đối chiếu và sửa riêng SRT nếu thay lời.
- preview.js điều phối thời gian theo giây. Hàm createFilm trong engine.js nhận context, ảnh, danh sách cảnh rồi trả về hàm vẽ tại thời điểm t. Cảnh F11A bắt đầu ở 56.4 giây. F12 dùng art/side.png, lớp ảnh và bờ biển chuyển động riêng phía sau kính.
- road.js dựng hình học 3D theo mét, chiếu phối cảnh lên Canvas 2D. Điều chỉnh khoảng cách camera bằng distance, độ cong bằng bend và vị trí ngang bằng shift. Mặt đường, vạch, cổng, hàng cây và kết cấu hầm là hình học lập trình. Khoang lái, xe, cảnh xa và vật cản là ảnh 2D. Ánh sáng mô phỏng bằng lớp màu và gradient động. Không cần WebGL hoặc tải mô hình ngoài.
- art/walk.png gồm 4 hàng KDI, KDC, STEM Town, học sinh. Mỗi hàng bốn pha. walk() chọn tư thế dựa trên thời gian. Các cử chỉ riêng như vẫy tay, nhận bằng vẫn dùng hình có sẵn. tour() lấy mốc từng phòng từ shots, building() điều khiển mức phóng 2.43 lần. Nếu đổi thời lượng hãy kiểm tra cả mốc tuyệt đối trong engine.js và sound.js.
- sound.js quản lý âm thanh theo giây. Để thu âm chính thức hãy thay phần speechSynthesis bằng bản thu đã duyệt. Kiểm tra tua ngược, phát lại và tắt tiếng.
- Điểm duyệt đề xuất theo giây 57, 61, 70, 81, 101, 113, 145, 151, 205, 228, 234, 255, 267, 276, 286, 292. Kiểm tra hiệu năng ở độ phân giải thực của máy chiếu.
