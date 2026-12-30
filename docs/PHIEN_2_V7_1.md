# WE ARE ONE · V7.1 · Phiên 2

Nhánh `upgrade/yep-v7.1-cinematic-3d`. Mở `dist/start.bat` để chạy qua HTTP cục bộ. Khi mở trực tiếp `index.html` bằng `file://`, trình phát dùng V7 dự phòng. Chọn cảnh bằng `?scene=F14&pause=1` hoặc tua theo giây bằng `?t=264.9&pause=1`.

## Kiểm tra hình ảnh

| Cảnh | Mốc kiểm tra | Bằng chứng |
|---|---|---|
| F11 → F11A → F12 và F13 → F14 → F15 | Qua cổng ở 58,84 và 78 giây. Quay về cửa sổ phải, giữ ảnh gốc `media/facade-original.png` | [Cabin và Đảo Kim Cương](evidence/v7.2/coach.jpg) |
| F40 → F41 → F42 → F43 → F44 | Dừng 232,68–235,9 giây. Mưa vẫn chuyển động. Góc ngoài với hai xe trước cửa hầm | [Phố mưa và lối vào hầm](evidence/v7.2/rain.jpg) |
| F44 → F45 → F46 | Tránh ổ gà, né trái qua đá và ống nước, đi giữa quạt và đường vỡ. Đủ sáu lần thu đá | [Vật cản và đá](evidence/v7.2/tunnel.jpg) |
| F47 → F48 | STEM Town xuất hiện bên hai bạn. Sáu chuyến bay từ 279,5 giây, cách 0,55 giây, mỗi chuyến 1,1 giây. Hai cánh trượt mở 285–286,5 giây | [Cửa cuối và đoàn tụ](evidence/v7.2/portal.jpg) |

Xe và camera dùng chung đường Catmull–Rom theo mét, tiếp tuyến nằm ngang và trục đứng cố định. Hướng nhìn phụ thuộc vận tốc. Góc nghiêng lấy từ độ cong phía trước và chuyển làn. Chuyển động tắt dần tính theo thời gian tuyệt đối để hỗ trợ tua ngược. F44–F47 dùng một thế giới liên tục. Cảnh sát, hai xe ở F43 và các lớp nhân vật quay lưng F47 giữ nguyên hình gốc. F43 dùng hình 2D nhìn ngang, neo theo tọa độ 3D của hai làn và có bóng tiếp xúc. Bàn tay ở góc nhìn người lái là hình học 3D gắn vào cụm lái.

## Tài nguyên Blender

Đã chạy thử script cũ trên bản sao và dựng lại bằng Blender 5.3.1 ở chế độ nền. Phiên bản này tự tạo node vật liệu và world. Đã bỏ hai lệnh `use_nodes` bị cảnh báo sắp ngừng hỗ trợ. Dữ liệu nguồn nằm tại `assets/driving-3d/source`. Danh sách build chỉ lấy các thư mục models, textures, decals và environments của bộ 3D.

| GLB | Thay đổi chính |
|---|---|
| nature-kit, road-kit, urban-kit | Dừa cong có đốt, cụm lá alpha test, cây xa LOD1, bồn hoa, dải địa hình, mặt đường khoét lòng ổ gà, vạch qua đường, cửa hàng và metro |
| coach-cabin, motorbike-cockpit | Bo cạnh, vô lăng liền vòng, tay cầm, cụm đồng hồ, điều hướng, gương và màn hình tốc độ theo vận tốc |
| resort-gate, diamond-gate, tunnel-entrance | Bo cạnh trụ, vòm và bảng chữ. Gắn biển theo vị trí của từng cổng |
| tunnel-kit, obstacle-kit | Máng cáp, biển báo, dầm, quạt và mô-đun xen kẽ. Lòng ổ gà và nước thấp hơn mặt đường. Hạt nước, tia lửa và vết ẩm do Three.js dựng |
| gems, portal-door | Mặt tinh thể và viền cạnh, vòng nhiều lớp, sáu socket, hai node cánh trượt độc lập |

[Thống kê tam giác](../assets/driving-3d/docs/ASSET_LIST.md) · [Kết quả mở lại nguồn](../assets/driving-3d/docs/blender-check.json) · [Khronos glTF Validator](../assets/driving-3d/docs/validation.json)

Đã bake lại 33 ảnh JPG kích thước 2048² thuộc 11 nhóm asphalt, wet, concrete, wall, paint, steel, plastic, glass, bark, leaf và line. Có thêm mặt nạ lá, HDR day/rain, ảnh nền và decal. Base Color dùng sRGB, normal và ORM dùng dữ liệu tuyến tính. Kênh R, G, B lần lượt dùng cho AO, roughness, metallic. Bản GLB giữ UV và tên vật liệu. Ảnh được chia sẻ ở runtime theo `materials.json`, vì vậy validator có ghi chú thông tin UNUSED_OBJECT cho thuộc tính chưa gắn ảnh bên trong GLB.

### Dựng lại từ thư mục gốc

Các lệnh sau ghi lại bộ tài nguyên phát triển. Nếu có chỉnh tay trong Blender, lưu riêng trước khi chạy lại bộ sinh.

```powershell
$env:PYTHONUTF8 = '1'
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
$source = 'assets/driving-3d/source/scripts'
python -m venv _integration/phase2-env
$python = '_integration/phase2-env/Scripts/python.exe'
& $python -m pip install numpy==2.6.0 scipy==1.18.1 Pillow==13.0.0
& $python "$source/bake.py"
& $blender -b --factory-startup --python-exit-code 1 -P "$source/build.py"
& $blender -b --factory-startup --python-exit-code 1 -P "$source/link.py"
& $python "$source/manifest.py"
npm run test:models
npm run build
```

## Hiệu năng và trình phát

WebGL2 nằm dưới Canvas 2D trong suốt. Chỉ ghép hai lớp khi cần chụp hoặc giữ hình cho chuyển cảnh. Dùng `YEPApp.snapshot()` để lấy canvas đầy đủ. Đọc riêng `#screen` trong cảnh 3D chỉ cho lớp 2D. Màu nhân vật, UI và phụ đề đi thẳng vào Canvas 2D. HDR qua PMREM và ACES áp dụng cho thế giới 3D. Tán lá chuyển động theo thời gian và vị trí từng cây. Đường gộp theo từng đoạn, cây dùng instancing và LOD. Bộ nạp dùng chung promise, biên dịch shader trước khi đưa cảnh vào phát, lưu nguồn PBR dạng nén và thay ảnh bằng ImageBitmap bất đồng bộ. Tài nguyên GPU được giải phóng khi rời trang.

| Mức | Khung hình | Cạnh texture tối đa | Bóng ngoài trời | Khoảng LOD gần | FXAA |
|---|---|---|---|---|---|
| Low | 1280 × 720 | 512 | Tắt | 24 m | Tắt |
| Medium | 1600 × 900 | 768 | 512 | 36 m | Tắt |
| High | 1920 × 1080 | 1024 | 1024 | 52 m | Bật |
| Ultra | 2560 × 1440 | 2048 | 2048 | 72 m | Bật |

Ultra giới hạn các vật liệu phụ ở 1024. Auto hạ mức khi nhiều khung vượt 32 ms và chỉ tăng khi duy trì dưới 19 ms đủ lâu, còn hơn bốn giây trước khi rời cảnh. Có khoảng chờ 1,25 giây giữa hai lần đổi. Quầng sáng dùng sprite cộng màu tại nguồn sáng. Phản chiếu mặt ướt dùng môi trường HDR, đèn và vệt phản quang, không có lượt render gương phẳng riêng.

## Kết quả kiểm thử

- `npm run check`, `npm run lint`, `npm test` và `npm run build` đạt. Có 12 bài kiểm thử, trong đó ba bài mới kiểm tra spline, vận tốc và khoảng hở. Kịch bản giữ 49 cảnh, 300 giây và 52 tệp khóa.
- `npm run test:models` kiểm tra đủ 12 GLB, 0 lỗi, 0 cảnh báo. Bản dist có 12 GLB và 0 tệp Blender.
- [Kiểm thử trình duyệt](evidence/v7.2/browser-results.json) bao gồm 49 cảnh, tua ngược, Explore, CC, toàn màn hình, thay đổi kích thước và dự phòng khi thiếu ảnh.
- [Kiểm thử WebGL](evidence/v7.2/results.json) bao gồm 47 mốc 3D và 10 mốc lân cận, so từng pixel khi tua ngược, kiểm tra chuyển preset, một WebGL context và tình huống chặn resort-gate.glb. PNG đầy đủ được tạo cục bộ trong `docs/evidence/v7.2`. Các bảng ảnh JPG giữ trong dự án.
- Để đo lại, chạy `npm run preview`, đặt YEP_URL theo địa chỉ máy chủ rồi chạy `npm run test:driving` và `npm run test:cuts` ở terminal khác.

## Đo chuyển cảnh trên bản dist

[Nhật ký 12 đoạn phát](evidence/v7.2/playback.json) ghi lại Edge 159 headless, Intel UHD Graphics qua ANGLE D3D11, cửa sổ 1366 × 768 và Auto. Mỗi đoạn phát 1× khoảng 2,75 giây sau khi chuẩn bị cảnh. Mức chất lượng trong bảng là mức cuối đoạn. Các đoạn không phát sinh lỗi WebGL.

| Bắt đầu (giây) | Chuyển cảnh | Mức cuối | FPS trung bình | P95 thời gian khung (ms) |
|---|---|---|---:|---:|
| 55,7 | F11 → F11A | High | 42,9 | 33,5 |
| 58,4 | F11A → F12 | High | 39,7 | 49,8 |
| 74,4 | F13 → F14 | High | 40,4 | 33,4 |
| 77,7 | F14 → F15 | High | 40,5 | 49,9 |
| 230,4 | F40 → F41 | Medium | 31,8 | 66,8 |
| 236 | F41 → F42 | Medium | 45,0 | 33,4 |
| 245,5 | F42 → F43 | Medium | 55,8 | 16,9 |
| 250 | F43 → F44 | High | 49,2 | 33,3 |
| 259,9 | F44 → F45 | High | 37,7 | 33,5 |
| 268,7 | F45 → F46 | Medium | 39,1 | 33,5 |
| 277,7 | F46 → F47 | Medium | 56,3 | 16,9 |
| 285,9 | F47 → F48 | Medium | 51,6 | 16,9 |

Vẫn có khung chậm riêng lẻ, rõ nhất ở F40 → F41 với chỉ số 1% low 3,2 FPS. Phép đo ngắn có thể bị ảnh hưởng bởi một lần biên dịch shader, tải ảnh hoặc đổi preset. Chưa có số đo VRAM trực tiếp hay kết quả phát đủ 300 giây trên máy chiếu.

## Phiên 3

Chạy liên tục đủ 300 giây trên máy chiếu với âm thanh thực tế, đo VRAM và độ trễ khi đổi cảnh, kiểm tra lại khả năng đọc chữ và mức sáng. Duyệt chuyển động hai xe F43 với đội mỹ thuật nếu có thêm góc nhìn từ sau. Xuất video preview, kiểm tra ZIP nguồn có cả thư mục assets, tạo ZIP trình chiếu riêng từ dist và hoàn thiện tài liệu bàn giao.
