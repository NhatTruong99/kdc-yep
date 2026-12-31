---
name: yep-asset-pipeline
description: Nhập hoặc thay tư liệu YEP gồm artwork, sprite sheet, font, recap, slide, logo, texture, model GLB và nguồn Blender. Dùng khi cần kiểm đường dẫn, manifest, quyền sử dụng hoặc khả năng đóng gói offline của tài nguyên.
---

# Tư liệu và pipeline

## Tư liệu trình chiếu

- Đọc `docs/MEDIA_REPLACEMENT.md` và `docs/ASSET_GAPS.md`. Đặt tư liệu được cung cấp vào thư mục phù hợp và nối slot qua `config/media.js`. Giữ đường dẫn tương đối từ `index.html`. Dùng fallback đã có cho slot thiếu. Xác minh nội dung chính thức trước khi thay lời hoặc số liệu nội bộ.
- Recap MP4 chạy hình trong cửa sổ mở đầu, tắt tiếng và giữ khung cuối khi mở tường ảnh. Kiểm tra tỷ lệ, mốc cắt và seek, kể cả với `file://`. Với slide và logo, xem kích thước thật trong cảnh. Với font, giữ file license đi kèm và kiểm tra dấu tiếng Việt sau khi font tải.

## Sprite và asset 3D

- `scripts/import-v7.py` cần Python và Pillow hỗ trợ WebP. Dùng `python scripts/import-v7.py --phase1 <thu-muc-clip>` hoặc `--phase2 <thu-muc-clip>` cho cập nhật từng đợt trên manifest hiện có. Khi nhập cả bộ, truyền thư mục nguồn làm đối số vị trí. Chạy không đối số sẽ dùng đường dẫn art pack mặc định của máy tác giả và ghi lại runtime art cùng manifest. Kiểm tra đầu vào, vùng alpha, kích cỡ, anchor, frame count và thời lượng trước khi ghi. Duyệt diff của `assets/v7/` và `config/sprites-v7.js` sau khi import.
- Đọc `assets/driving-3d/config/asset-manifest.json`, `assets/driving-3d/docs/ASSET_LIST.md` và `docs/ASSET_INTEGRATION.md` khi thay model. So đơn vị, hướng trục, pivot, tên node mà code tra cứu, UV, vật liệu và đường dẫn texture. Giữ nguồn Blender trong `assets/driving-3d/source/`. `scripts/skid.py` là pipeline Blender riêng cho khung skid trong `assets/v7/skid/`. Chỉ chạy pipeline liên quan đến tư liệu đang đổi.
- Dùng `npm run test:models` khi sửa GLB. Lệnh này kiểm số tam giác, thuộc tính mesh, node, texture và ghi `assets/driving-3d/docs/validation.json`. Với sprite, dùng `node tests/sprites-v7-browser.cjs` và xem khung thực tế.
- Kiểm tra danh sách copy trong `scripts/build.cjs` và danh sách đóng gói trong `scripts/package.py` nếu thêm loại hoặc thư mục asset. Kiểm tra tài nguyên ở bản dựng với mạng ngoài loopback bị chặn. Tách file dùng lúc trình chiếu khỏi file nguồn và tài liệu nguồn. Ghi nguồn và quyền sử dụng của tư liệu mới khi bàn giao nếu thông tin được cung cấp.
