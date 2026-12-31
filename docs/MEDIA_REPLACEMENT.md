# Thay tư liệu

Sửa duy nhất `config/media.js`; dùng đường dẫn tương đối để chạy `file://`. Các file media thật chưa được cung cấp. Không thay thành tích/số liệu bằng dữ liệu tự tạo.

| Slot | Cách sử dụng | Dự phòng |
|---|---|---|
| `opening.video` | MP4 H.264 1920×1080, phát hình 0–10 s rồi giữ khung cuối trong tường ảnh | `media/moment.webp` |
| `companyTrip.images` | Mảng `{id,src}`; ngang hoặc dọc đều contain, có thể đổi số lượng | 3 ảnh V6 |
| `kickoff.slides` | Mảng `{src}` chia trong 12 s của F33 | Chart minh họa V6, không số liệu mới |
| `classroom.images` | Mảng `{src}` hiện trong khu vực nội dung bảng, giữ CÔNG DÂN SỐ | UI lesson gốc |
| `logos.kdi/kdc/stem` | PNG/SVG local, hiển thị cùng bounds ở F06 và F48 | Chữ thương hiệu gốc |
| `replacements` | Map đường dẫn cũ → file mới, dùng khi thay nền/ảnh ở một vị trí cố định | File V6 |
| `subtitles` | Map scene ID → lời đã duyệt; chỉ override runtime, không ghi đè timeline khóa | Lời V6 |

Ví dụ ảnh dọc `{id:'trip-04',src:'media/trip/portrait.webp'}`. Card giữ tỷ lệ và chừa viền khi ảnh khác 16:9. Với ba ảnh, các điểm dừng tương ứng với hai lần xem cận trên đường. Nhiều ảnh được chia trong cùng cửa sổ thời gian.

Video recap luôn ở chế độ tắt tiếng. Nhạc nền, hiệu ứng và ambience lấy từ cấu hình âm thanh của bản trình chiếu. [Hệ thống âm thanh](AUDIO_SYSTEM.md)

Ảnh lỗi: retry một lần rồi dùng fallback nhỏ, không dừng phim. Fallback là phương án vận hành; phải rà lại trước sự kiện. Nếu thay media khi trình duyệt đang mở, tải lại trang. Khóa kịch bản được giữ, mọi chỉnh sửa lời cần được người phụ trách nội dung duyệt.
