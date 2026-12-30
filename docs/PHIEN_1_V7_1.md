# WE ARE ONE · V7.1 Cinematic 3D · Nghiệm thu Phiên 1

Nhánh `upgrade/yep-v7.1-cinematic-3d`. `npm run check` xác nhận 52 tệp khóa vẫn đúng byte, đủ 49 cảnh, kết thúc ở 300 giây. Đối chiếu SHA-256 tại máy cũng xác nhận bản sao `_integration/yep-v7-driving-3d/` giống đủ 376 tệp trong Downloads, gồm 12 cặp GLB và Blender. Thư mục bản sao là tư liệu tích hợp cục bộ. `assets/driving-3d/` giữ bản tài nguyên dùng để phát triển và build.

## Hai cảnh mẫu

- **F11A** dùng cabin, đường, cây, cổng GLB và HDR ban ngày. Camera qua mặt phẳng cổng ở 58,84 giây, bắt đầu quay phải ở 58,98 giây. Đã nâng mép trần, chỉnh gương và tư thế camera để đọc đủ ba dòng ở 58,50 giây. Cú quét nối vào nữ KDC và ảnh Company Trip gốc trong F12.
- **F44** dùng GLB đường hầm, tay lái, vật cản và đá. Camera đi sang phải qua ổ gà ngập nước, cọc tiêu và rào bên trái. Đoàn kết `#329AFF` ở 255,9 giây, Sáng tạo `#FF8427` ở 260,4 giây. Chùm đèn mở ngay tại từng mốc. `GemController` nhận trạng thái `player.gems`. F44–F47 dùng chung đường, camera và scene. F47 giữ lớp nhóm nhân vật và xe của dự án.

## Bằng chứng

Edge 159 trên Windows, WebGL2 qua ANGLE và Intel UHD Graphics. Playwright xác nhận một WebGL canvas khi chuyển giữa Cinematic 3D và legacy. Đã kiểm tra các mốc lấy đá ngay trước và tại thời điểm thu, vị trí camera ở ranh giới 261, 270 và 279 giây, và so từng pixel của cùng một frame khi tua ngược. Lượt Cinematic 3D qua HTTP cục bộ có 0 lỗi console, 0 request lỗi và 0 request ngoài máy chủ.

Thử phát 1× có bật âm thanh qua F11 → F11A → F12 và F43 → F44 → F45. Thử chặn riêng `resort-gate.glb` thì F11A chuyển sang V7 với lý do trong bảng debug. F44 vẫn nạp Cinematic 3D. Vùng ổ gà dùng mesh viền và mặt nước của bộ asset trên bề mặt đường.

| Cảnh | Mốc chụp (giây) | Bằng chứng |
| --- | --- | --- |
| F11A | 56,80 · 58,50 · 58,84 · 59,50 | [Bảng ảnh](evidence/v7.1/F11A-review.jpg) |
| F12 | 60,05 | [Nữ KDC và ảnh chuyến đi](evidence/v7.1/F12-review.jpg) |
| F44 | 254,00 · 255,90 · 258,00 · 260,40 | [Bảng ảnh](evidence/v7.1/F44-review.jpg) |

`npm run check`, `npm run lint`, `npm test` (9 test), `npm run bundle`, `npm run build`, `npm run test:driving` và bộ kiểm thử trình duyệt 49 cảnh đều đạt. Ảnh PNG gốc, backend và thông số camera/đèn theo từng mốc nằm trong `docs/evidence/v7.1/`. [Số liệu Playwright](evidence/v7.1/results.json).

## Tệp bàn giao

| Nhóm | Tệp |
| --- | --- |
| Mô hình và cấu hình | `assets/driving-3d/{models,textures,environments,decals,art,config}` |
| Nạp và render | `src/driving-3d/DrivingAssetManager.js`, `DrivingWorld.js`, `DrivingSceneManager.js`, `DrivingQuality.js`, `DrivingRenderer.js` |
| Môi trường và đường | `RoadSpline.js`, `RoadBuilder.js`, `EnvironmentManager.js`, `VegetationManager.js`, `DrivingLighting.js`, `WeatherEffects.js` trong `src/driving-3d/` |
| Chuyển động và vật thể | `DrivingCamera.js`, `VehicleController.js`, `CabinController.js`, `ObstacleManager.js`, `GemController.js`, `PortalController.js` trong `src/driving-3d/` |
| Player hiện có | `engine.js`, `preview.js`, `src/core.js`, `src/visual.js`, `src/road-webgl.js` |
| Build và kiểm thử | `package*.json`, `scripts/{build,server,syntax}.cjs`, `vendor/road-webgl.js`, `tests/{browser,driving-browser}.cjs` |

## Chuyển sang Phiên 2

Mở `dist/start.bat` hoặc chạy `npm run preview`. `?renderer=3d` chọn mặc định, `?renderer=legacy` dùng V7 để so sánh. Direct `file://` dùng V7 WebGL để trình chiếu offline khi thiếu máy chủ. Một bundle esbuild giữ Three.js 0.182.0 cho cả hai renderer. Preset đổi độ phân giải render ngay. Kích thước texture được chọn lúc nạp bộ tài nguyên.

F14, F41 và F43 tiếp tục theo renderer V7. F45–F47 có phần nối thế giới, quỹ đạo và trạng thái vật phẩm để tiếp tục tinh chỉnh từng cảnh trong Phiên 2. Nâng cấp Blender sâu, nghiệm thu trên máy chiếu và đóng gói bản cuối thực hiện ở phiên sau. Khi đến bước đóng gói source, bổ sung thư mục `assets/` vào danh sách đầu vào của `scripts/package.py`.
