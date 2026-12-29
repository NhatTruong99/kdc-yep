# Thay tư liệu

Sửa duy nhất `config/media.js`; dùng đường dẫn tương đối để chạy `file://`. Các file media thật chưa được cung cấp. Không thay thành tích/số liệu bằng dữ liệu tự tạo.

| Slot | Cách sử dụng | Dự phòng |
|---|---|---|
| `opening.video` | MP4 H.264 1920×1080, dùng đúng 0–10 s, phát hình theo master | Bộ ảnh gốc F01 |
| `companyTrip.images` | Mảng `{id,src}`; ngang hoặc dọc đều contain, có thể đổi số lượng | 3 ảnh V6 |
| `kickoff.slides` | Mảng `{src}` chia trong 12 s của F33 | Chart minh họa V6, không số liệu mới |
| `classroom.images` | Mảng `{src}` hiện trong khu vực nội dung bảng, giữ CÔNG DÂN SỐ | UI lesson gốc |
| `logos.kdi/kdc/stem` | PNG/SVG local, hiển thị cùng bounds ở F06 và F48 | Chữ thương hiệu gốc |
| `voice` | `{id:'F19-0',src:'media/voice/F19-0.wav'}` | Speech vi-VN local hoặc phụ đề |
| `replacements` | Map đường dẫn cũ → file mới, dùng khi thay nền/ảnh ở một vị trí cố định | File V6 |
| `subtitles` | Map scene ID → lời đã duyệt; chỉ override runtime, không ghi đè timeline khóa | Lời V6 |

Ví dụ ảnh dọc: `{id:'trip-04',src:'media/trip/portrait.webp'}`. Card giữ tỷ lệ và chừa viền khi ảnh không 16:9. Với 3 ảnh, mốc zoom V6 được giữ; nhiều ảnh chia trên cửa sổ thời gian hiện có, không kéo dài timeline. Nên giữ 3 ảnh chính để mỗi ảnh có đủ thời gian đọc.

Video recap được mute để không chồng lớp lời/SFX. Muốn thêm tiếng gốc, cần duyệt nội dung và tích hợp vào bus âm thanh. `opening.poster` và `kickoff.data` hiện chỉ dành dự kiến, chưa được renderer dùng; hãy dùng `replacements` và `slides` đang hoạt động.

Ảnh lỗi: retry một lần rồi dùng fallback nhỏ, không dừng phim. Fallback là phương án vận hành; phải rà lại trước sự kiện. Nếu thay media khi trình duyệt đang mở, tải lại trang. Khóa kịch bản được giữ, mọi chỉnh sửa lời cần được người phụ trách nội dung duyệt.
