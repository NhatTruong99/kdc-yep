# Hướng dẫn chạy V7.1

Giải nén `YEP_Web_V7_1_Presentation.zip`. Trên Windows mở `start.bat`. Trên macOS mở `start.command` hoặc chạy `sh start.command` từ Terminal. Node.js cần có sẵn trên máy và trình duyệt phải hỗ trợ WebGL2. Hai launcher phục vụ cục bộ qua Node, thường tại `http://127.0.0.1:4173/?mode=presentation`. Nếu cổng bận, đọc địa chỉ được in trong cửa sổ lệnh. Từ thư mục giải nén cũng có thể chạy `node scripts/server.cjs`.

Bấm **Bắt đầu trình chiếu** để chạy 1× và bật âm thanh. Space tạm dừng, M bật/tắt tiếng, C bật/tắt phụ đề, F đổi toàn màn hình. Để duyệt một khung, mở `/?t=264.9&pause=1` trên cùng địa chỉ. Trình duyệt chạy với tất cả file ngay trong thư mục giải nén.

## Tái lập bản build và bằng chứng

Từ ZIP nguồn, chuẩn bị Node, Python 3.12+ và Edge. Lần cài dependency bằng `npm ci` cần npm cache hoặc Internet. Trình phát và bài test trên `dist` chỉ truy cập loopback. Đặt `YEP_BROWSER=chrome` để dùng Chrome đã cài.

```powershell
npm ci
npm run check
npm run lint
npm test
npm run test:models
npm run build
npm run test:release
npm run test:full
npm run export:previews
python scripts/package.py --verify
```

Chạy từng lệnh theo thứ tự và kiểm exit code. Dành ít nhất 5 phút cho `test:full` và chạy riêng khỏi encoder. `export:previews` cần `ffmpeg` và `ffprobe` trên PATH hoặc biến `FFMPEG`/`FFPROBE` trỏ tới executable. `python tests/preview-sheet.py` cần Pillow để tạo bảng ảnh. Output mặc định nằm trong `previews/v7.1/` và `docs/evidence/v7.1/release/`.

Để xác minh ZIP trình chiếu trước khi chốt tài liệu, chạy `python scripts/package.py --only presentation --verify`. Sau khi cập nhật tài liệu và bằng chứng, chạy `python scripts/package.py --only source`. Chương trình đóng gói đặt hai ZIP cạnh thư mục nguồn.
