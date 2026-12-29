# Camera

2D dùng hệ world 1920×1080. `CameraManager.fit` lấy room bounds, coverage mặc định 68%, max 2.8×. `BuildingNavigation.cameraAt` tạo keyframe overview → room → room kế → sảnh, nội suy cubic. Tâm Y clamp theo nền để không lộ ngoài canvas. Đoàn và phòng đều dùng cùng hệ tọa độ.

3D dùng PerspectiveCamera FOV 62°, near .12 m, far 210 m. Mắt bus 2.15 m; xe máy 1.45 m. Vị trí world đi theo quãng đường, có look-ahead, bob ~.018 m và roll nhẹ. CatmullRomCurve3 cung cấp độ lệch đường trục, né vật cản theo quỹ đạo định sẵn: F44 đi phải, F45 đi trái, F46 qua giữa. Các vật cản tồn tại trong world, không phải PNG dán màn hình.

Cổng Company Trip có cột, dầm, độ dày, texture Canvas chữ Unicode. Đọc ba dòng trước khi camera đi qua. F47 camera giảm tốc đến cánh cửa, các viên đá bay vào vị trí, hai panel mở và camera đi xuyên qua.

Góc quay sang cửa sổ dùng wipe có quỹ đạo, giữ `art/side.png` một nữ KDC bên trái. Khoang lái/cửa sổ vẫn là composite 2D; vô lăng chưa tách để xoay riêng. Các loại camera chưa cần trong kịch bản không được tạo module rỗng.
