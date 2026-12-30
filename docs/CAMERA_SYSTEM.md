# Hệ thống camera V7.1

`RoadSpline` lấy mẫu Catmull–Rom theo quãng đường tính bằng mét và dựng hệ trục ngang từ tiếp tuyến. `VehicleController` tính quãng đường, làn, góc nghiêng và nhấp nhô theo thời gian tuyệt đối. `DrivingCamera` dùng near 0,048 m, far 230 m, FOV cơ sở 62°. Mắt xe khách cao 2,15 m và xe máy cao 1,45 m trước khi cộng chuyển động.

| Cảnh | Điều khiển camera và chuyển động |
|---|---|
| F11A | Tiến qua mặt cổng tại 58,84 s. Quét phải 58,98–60,22 s, nối sang cửa sổ F12. |
| F14 | Quay về phía trước từ cuối F13. Qua cổng tại 78 s. Quét sang cửa sổ 78,58–80,45 s. |
| F41 | Giảm tốc, đứng yên tại 232,68–235,90 s, sau đó tăng tốc khi cảnh sát tránh sang bên. |
| F43 | Camera ngoài hơi cao và lệch trái rồi hạ dần. Hai xe được chiếu trên hai làn riêng. |
| F44–F46 | Camera né phải, né trái rồi về giữa. Giữ vị trí liên tục qua 261, 270 và 279 s. |
| F47 | Giảm tốc, nhìn lên cửa và theo các viên đá về ổ. Cửa mở từ 285 đến 286,50 s, camera đi qua sau đó. |

Các kiểm tra hình học lấy mẫu mỗi 10 ms trên đường cổng và hầm. Bài test vật cản dùng kích thước node trong manifest. Mắt camera, bề rộng dự trù và khe cửa được kiểm theo quỹ đạo đã có. [Bài test](../tests/driving.test.cjs)

Camera 2D dùng không gian 1920×1080. Camera tòa nhà nội suy keyframe toàn cảnh, phòng và sảnh. Giới hạn điểm ngắm theo nền để giữ các phòng trong vùng vẽ.
