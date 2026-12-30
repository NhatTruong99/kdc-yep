# Kiến trúc V7.1 Cinematic 3D

`timeline.json` là nguồn kịch bản khóa, được nhúng trong `data.js`. `TimelineManager` quản lý đồng hồ, cảnh, tua, tốc độ và trạng thái đá. `preview.js` điều khiển tải trước, HUD, tương tác, âm thanh và vòng `requestAnimationFrame`.

`engine.js` chọn nhánh vẽ theo cảnh. `DrivingRenderer` giữ một WebGL2 context và chọn giữa Cinematic 3D và bộ dựng đường V7. `DrivingSceneManager` dựng và tái sử dụng năm world. `DrivingAssetManager` nạp GLB và vật liệu dùng chung. `DrivingWorld` cập nhật camera, xe, ánh sáng, môi trường, đá và cửa theo thời gian tuyệt đối.

WebGL2 vẽ vào `#driving-background`. `engine.js` vẽ ảnh, nhân vật và phụ đề vào `#screen`. `TransitionManager` lấy ảnh phẳng để làm fade tại những mốc cắt khác world. F44–F47 đi liền mạch trong một world. `YEPApp.snapshot()` đọc lại WebGL để ghép ảnh khi cần. `?capture=1` cung cấp hàm `YEPApp.capture(t)` để lập trình xuất PNG/JPEG theo mốc cố định.

`sound.js` tạo môi trường, động cơ và hiệu ứng bằng Web Audio. Voice dùng file cục bộ trong `config/media.js` nếu được cấu hình, hoặc voice tiếng Việt cài sẵn trong hệ điều hành khi trình duyệt báo `localService`. Thao tác bắt đầu kích hoạt AudioContext.

`npm run build` dựng bundle `vendor/road-webgl.js` chứa Three.js và các bộ nạp, sau đó tạo `dist/` từ danh sách runtime. `scripts/server.cjs` phục vụ thư mục qua loopback, không có npm dependency lúc chạy. Bộ nguồn Blender, script bake và công cụ test thuộc ZIP nguồn.
