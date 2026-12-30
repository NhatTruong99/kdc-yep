# Tích hợp tài nguyên

| GLB | Vai trò |
|---|---|
| `coach-cabin.glb` | Khoang lái, tay, vô lăng, gương và đồng hồ xe khách |
| `motorbike-cockpit.glb` | Tay lái và đồng hồ xe máy |
| `road-kit.glb` | Đường khô/ướt, đoạn khoét, dải đất, lề, đèn và lan can |
| `nature-kit.glb` | Cây, tán lá có alpha test, LOD và bụi |
| `urban-kit.glb` | Công trình và metro |
| `resort-gate.glb` | Cổng F11A |
| `diamond-gate.glb` | Cổng F14 |
| `tunnel-entrance.glb` | Mặt cổng F43 |
| `tunnel-kit.glb` | Vách, vòm, cáp, ống và đèn hầm |
| `obstacle-kit.glb` | Ổ gà, cọc, đá, quạt, ống, cáp và chỗ đường vỡ |
| `gems.glb` | Sáu tinh thể với màu theo kịch bản |
| `portal-door.glb` | Vòng, sáu ổ đá và hai cánh cửa F47 |

Đường dẫn tương đối lấy từ URL tài liệu và `assets/driving-3d/`. Build chép nguyên `models/`, `textures/`, `decals/` và `environments/`. Cấu hình vật liệu, camera và khối cảnh được đóng vào bundle. `media/facade-original.png`, lớp nhân vật và phụ đề nằm trong runtime cùng các ảnh từ timeline. 13 WebP tham chiếu trong `assets/driving-3d/art/` thuộc gói nguồn.

Ảnh `*-base.jpg` dùng sRGB. Normal và ORM giữ dữ liệu tuyến tính. ORM đọc AO từ R, roughness từ G và metallic từ B. Mask lá là PNG. HDR day/rain đi qua PMREM. Nền trời JPG và decal PNG/SVG được nạp cục bộ. Danh sách toàn bộ file và số tam giác có trong [manifest](../assets/driving-3d/config/asset-manifest.json) và [bảng asset](../assets/driving-3d/docs/ASSET_LIST.md).

12 `.blend`, font nguồn kèm giấy phép và script Blender/Python nằm ở `assets/driving-3d/source/`. Quy trình dựng lại đã ghi trong [Phiên 2](PHIEN_2_V7_1.md#dựng-lại-từ-thư-mục-gốc).
