---
name: yep-qa-release
description: Chọn kiểm thử hồi quy, xác minh trình duyệt, build, xuất preview và đóng gói bản trình chiếu offline của WE ARE ONE YEP. Dùng cho nghiệm thu từng subsystem hoặc trước buổi chiếu.
---

# Kiểm thử và bàn giao

Chạy từ thư mục gốc với Node.js 20+. Cài dependency bằng `npm ci` nếu thiếu. Xem `package.json` và script thực thi để xác nhận điều kiện và tác dụng ghi tệp.

| Lệnh | Khi dùng và điều kiện |
|---|---|
| `npm run check` | Đối chiếu 49 cảnh, 300 giây, asset, dữ liệu nhúng và story lock. Chạy chế độ mặc định. `node check.cjs --sync` và `scripts/lock.cjs` có tác dụng ghi dữ liệu khóa. |
| `npm run lint` | Kiểm cú pháp JavaScript bằng Node. |
| `npm test` | Unit test core, ánh xạ thời gian, mô phỏng đường và xe. |
| `npm run dev` / `npm run preview` | Mở server cho source hoặc `dist/`. Preview cần build trước. |
| `npm run test:browser` | Edge trên server đang chạy. Kiểm playback, thao tác và hiển thị. `node tests/browser.cjs --full` phát ba lượt ở 1×, 2× và 2×. |
| `npm run bundle` | Sinh `vendor/road-webgl.js` trước browser test nếu đã đổi source 3D hoặc JSON được bundle. |
| `npm run test:models` | Kiểm GLB theo manifest và ghi report vào `assets/driving-3d/docs/validation.json`. |
| `npm run test:driving` / `npm run test:cuts` | Edge, server đang chạy và WebGL2 cho nhánh 3D. Dùng lần lượt cho khung hình, tua, fallback và playback qua điểm cắt. |
| `node tests/sprites-v7-browser.cjs` | Hồi quy sprite trên source. Tự mở server, dùng Edge, ghi vào `test-results/v7-art/` theo mặc định. |
| `npm run build` | Chạy check và bundle rồi thay thế `dist/`. |
| `npm run test:release` | Cần `dist/BUILD.json` hoặc bản dựng chỉ định. Tự khởi động server loopback và ghi report, khung preview. `node tests/release.cjs smoke` dùng cho kiểm nhanh. |
| `npm run test:full` | Cần bản dựng. Tự mở server, phát đủ 300 giây ở 1× và đo hiệu năng. Dành hơn 5 phút cho lượt chạy. |
| `npm run export:previews` | Cần bản dựng và FFmpeg/FFprobe. Tự mở server, ghi clip và report. Chạy riêng khỏi phép đo hiệu năng. |

## Môi trường và đầu ra

- Server mặc định bind loopback cổng 4173. Nếu bận, lấy địa chỉ in ra và đặt `YEP_URL` thành URL gốc của server cho browser, driving và cuts. Có thể chọn cổng bằng `PORT`. Ba bài test này dùng Edge cài đặt sẵn và hỗ trợ `YEP_EVIDENCE` cho đường dẫn báo cáo. Test sprite dùng riêng `YEP_V7_EVIDENCE`.
- Nhóm release mặc định lấy bản dựng ở `dist/`, dùng Edge và ghi ra `docs/evidence/v7.1/release/` cùng `previews/v7.1/`. Đổi khi cần bằng `YEP_ROOT`, `YEP_BROWSER`, `YEP_EVIDENCE` và `YEP_PREVIEWS`. `FFMPEG` và `FFPROBE` có thể trỏ tới executable. Xem `docs/RUN_GUIDE.md` và `tests/release-browser.cjs` cho cách chạy release hiện tại.
- Kiểm tra bằng chứng sẵn có trước khi chạy lệnh có thể ghi đè. Chọn thư mục output riêng với biến tương ứng khi cần giữ baseline. Với thay đổi chỉ ở hướng dẫn, kiểm đường dẫn, tên lệnh và frontmatter là đủ cho phạm vi đó.

## Nghiệm thu

- Với runtime, kiểm tra ranh giới cảnh, tua tiến/lùi tới cùng mốc, bắt đầu/dừng/phát lại, tự chạy và khám phá. Với UI, thử đổi kích thước, fullscreen, đổi tab, CC và âm lượng. Với 3D, xác nhận backend thực tế, sáu mốc nhặt đá, cửa hầm và fallback. Với asset, quan sát console và lỗi tải, gồm bản chạy khi mạng ngoài loopback bị chặn.
- Với thay đổi hình ảnh, xem khung trước/tại/sau điểm cắt và phát đoạn liên quan. Với bản sự kiện, thử launcher local và mở `index.html` qua `file://` từ chính bản dựng.
- Khi bàn giao ZIP, dùng `python scripts/package.py --only presentation --verify` để tạo ZIP và chạy smoke trong thư mục giải nén tạm. `python scripts/package.py --only source` tạo ZIP nguồn theo danh sách trong script. Hai ZIP nằm cạnh thư mục repo. Danh sách source hiện chưa gồm `AGENTS.md` và `.agents/skills/`, nên chúng được chia sẻ qua repo Git với cấu hình đóng gói hiện hành.
- Ghi lệnh đã chạy, kết quả, renderer, đường dẫn bằng chứng và phần còn thiếu. Phân biệt mô phỏng headless với chạy máy chiếu và kiểm âm trực tiếp. Khi test lỗi, giữ bằng chứng và lần theo nguyên nhân trước khi thay assertion.
