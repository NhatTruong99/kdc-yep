# WE ARE ONE · YEP

Trải nghiệm trình chiếu của KDI, KDC Education và STEM Town. Phiên bản hiện tại theo `package.json` là V7.1 Cinematic 3D. Trình phát có chế độ tự chạy và tự khám phá. Bản trình chiếu chạy từ tài nguyên cục bộ trên máy sự kiện.

## Bản đồ source

| Phần | Nơi chỉnh sửa hoặc đối chiếu |
|---|---|
| Khởi động, HUD, phím tắt, tương tác, vòng vẽ | `index.html` nạp classic script theo thứ tự. `preview.js` điều phối. `ui/experience.css` định dạng giao diện. |
| Kịch bản và đồng hồ | `timeline.json` là kịch bản nguồn. `data.js` nhúng dữ liệu cho trình phát. `src/core.js` quản lý playback. `config/edit.js` ánh xạ thời gian giữa bản dựng và hoạt hình gốc. |
| Canvas 2D, nhân vật, chuyển cảnh | `engine.js` điều phối vẽ cảnh. `src/visual.js` có bộ vẽ nhân vật, điều hướng trong nhà và chuyển cảnh. `config/experience.js` và `config/characters.js` chứa cấu hình trình chiếu và bounds. |
| Cảnh lái | `src/driving-3d/` và `assets/driving-3d/config/` chứa source 3D. `src/road-webgl.js` và `road.js` chứa các nhánh dự phòng. Esbuild sinh `vendor/road-webgl.js` từ `src/driving-3d/DrivingRenderer.js`. |
| Tư liệu, sprite và tiếng | `config/media.js` khai báo tư liệu thay thế. `scripts/import-v7.py` sinh sprite trong `assets/v7/` và manifest `config/sprites-v7.js`. `sound.js` đồng bộ nhạc và Web Audio. |
| Build và kiểm thử | `scripts/build.cjs` tạo lại `dist/` từ source. `tests/` chứa các bài kiểm thử. `docs/evidence/` lưu kết quả đã thu. |

## Quy ước khi thay đổi

- Giữ 49 cảnh, ID, thứ tự và tổng 300 giây ở 1×. Danh sách khóa chính xác nằm trong `config/story-lock.json`. `npm run check` đối chiếu cả nội dung nhúng và digest. Giữ nguyên dữ liệu khóa trong các chỉnh sửa runtime, kể cả `timeline.json`, `data.js`, các layout và `YEP_V6.srt`. Nếu yêu cầu thực sự đổi kịch bản, nêu rõ xung đột với bản khóa trước khi thay dữ liệu. Việc tạo lại digest cần thuộc phạm vi đổi kịch bản đã được xác nhận.
- Chỉnh nhịp bản chiếu qua `config/edit.js`. Ghi rõ mốc nào dùng đồng hồ trình chiếu và mốc nào dùng đồng hồ hoạt hình. Giữ tua tới, tua lùi, phát lại và dừng ở cảnh cuối nhất quán.
- Giữ thứ tự classic script và đường dẫn tương đối để `index.html` mở được qua `file://`. Kiểm tra Cinematic 3D qua HTTP cục bộ và nhánh dự phòng khi mở trực tiếp hoặc khi WebGL2 không dùng được. Tài nguyên trình chiếu phải tải được khi máy mất Internet.
- Giữ nhận diện nhân vật, thương hiệu và tiếng Việt UTF-8. Dùng config hoặc controller đang phụ trách hành vi. Sửa source rồi tái tạo bundle, manifest hoặc `dist/` khi nhiệm vụ cần các đầu ra đó. Kiểm tra Git và bảo toàn các chỉnh sửa có sẵn.
- Khi tài liệu khác implementation, ưu tiên source, config và test đang được dùng. Các prompt theo đợt trong `docs/` mô tả công việc đã giao ở từng thời điểm.

## Chạy và xác minh

Dùng Node.js 20+. `npm ci` cài dependency khi cần. `npm run dev` phục vụ source. Các lệnh đọc và kiểm tra cơ bản là `npm run check`, `npm run lint` và `npm test`. `npm run bundle` ghi lại bundle. `npm run build` chạy kiểm tra, sinh bundle và thay thư mục `dist/`. `npm run preview` phục vụ bản dựng đã có. Xem ma trận test, điều kiện chạy và các đầu ra tại skill `yep-qa-release`.

Chọn test theo phần đã sửa. Với hình ảnh và chuyển động, xem đúng cảnh và mốc tua ở trình duyệt. Khi bàn giao, ghi rõ file đã sửa, kiểm tra đã chạy, kết quả và phần cần xác minh trên thiết bị thật nếu có. Trao đổi bằng tiếng Việt trừ khi người dùng chọn ngôn ngữ khác.

## Chọn skill

| Công việc | Skill |
|---|---|
| Lệch cảnh khi tua, HUD, playback hoặc luồng tải | `yep-architecture` |
| Sửa nhịp F02–F05, bố cục, điểm cắt hoặc phụ đề khó đọc | `yep-cinematic-director` |
| Sửa trượt chân, high-five lệch tay, hướng hoặc lớp sprite | `yep-character-animation` |
| Chỉnh camera F14, đường spline, xe, đá hoặc cửa hầm | `yep-driving-3d` |
| Thay model GLB, import art hoặc thay recap và slide | `yep-asset-pipeline` |
| Nhạc lệch sau khi tua hoặc SFX sai mốc | `yep-audio-sync` |
| Rớt khung ở F45, tải texture chậm hoặc tăng bộ nhớ | `yep-performance` |
| Kiểm hồi quy, build hoặc bàn giao ZIP chạy offline | `yep-qa-release` |

Các skill của dự án nằm trong `.agents/skills/`. Kết hợp theo phạm vi, chẳng hạn dùng `yep-driving-3d` và `yep-asset-pipeline` khi thay GLB kèm thay đổi cách scene dùng model.
