---
name: yep-driving-3d
description: Chỉnh hoặc sửa Cinematic 3D trong YEP bằng Three.js và WebGL2, gồm camera xe, spline, cabin, ánh sáng, mưa, chướng ngại, đá, cửa hầm và các nhánh renderer dự phòng.
---

# Cảnh lái xe 3D

- Đọc `src/driving-3d/DrivingRenderer.js` cho lựa chọn backend, vòng đời và WebGL2. `DrivingSceneManager.js` trong thư mục đó xác định năm world, mapping scene và asset kit. `engine.js` đặt cửa sổ render ở các cảnh nối F12, F13 và F15. Đối chiếu cả hai khi chỉnh điểm cắt hoặc thay phạm vi 3D.
- Đọc `assets/driving-3d/config/camera-paths.json` với `src/driving-3d/DrivingWorld.js`. `RoadSpline.js` và `RoadBuilder.js` phụ trách trục đường và mặt đường. `VehicleController.js` phụ trách quãng đường, tốc độ, thân xe và lái. `DrivingCamera.js` và `CabinController.js` phụ trách góc nhìn và cabin. Trong cùng thư mục, chọn `DrivingLighting.js`, `EnvironmentManager.js`, `VegetationManager.js` hoặc `WeatherEffects.js` khi sửa môi trường. Xem `DrivingAssetManager.js` và `DrivingQuality.js` khi đổi tài nguyên hoặc giới hạn chất lượng.
- Đặt mốc ở đồng hồ mà controller nhận. Các mốc route là thời gian hoạt hình và `preview.js` quy đổi từ thời gian trình chiếu. Giữ lấy mẫu được từ thời gian tuyệt đối khi tua. So camera và quãng đường trước, tại, sau mốc qua cổng F11A/F14, đoạn dừng trong F41 và lối vào F43. Kiểm tra mép đường, mặt đất, khe tránh vật cản, độ hở camera và cửa. F44–F47 dùng chung world. Khi chỉnh đá hoặc portal, đối chiếu `src/core.js`, `src/driving-3d/GemController.js`, `src/driving-3d/ObstacleManager.js` và `src/driving-3d/PortalController.js` để giữ sáu sự kiện và thứ tự mở cửa.
- Sau thay đổi source 3D hoặc JSON được import vào bundle, chạy `npm run bundle` để cập nhật `vendor/road-webgl.js`. So `?renderer=3d&scene=F11A&pause=1` và `?renderer=legacy&scene=F11A&pause=1` trên HTTP cục bộ, dùng `debug=true` để xác nhận backend. Kiểm tra thêm `file://` nếu chạm điều kiện tải hoặc fallback. Nhánh legacy dùng WebGL2 khi dùng được và `road.js` có đường vẽ Canvas khi WebGL không vẽ được.
- Chạy `npm test` cho quy luật khoảng cách và va chạm đã được kiểm tra trong repo. Dùng `npm run test:driving` và `npm run test:cuts` cho khung hình, tua ngược và playback qua các điểm cắt. Khi thay GLB hoặc manifest, thêm `npm run test:models`.
