---
name: yep-audio-sync
description: Sửa hoặc kiểm tra nhạc nền, SFX, ambience, gain và đồng bộ âm thanh của YEP khi phát, dừng, tua, đổi tốc độ, chuyển tab hoặc replay.
---

# Đồng bộ âm thanh

- Đọc `sound.js`, `preview.js`, `config/experience.js`, `config/edit.js` và `docs/AUDIO_SYSTEM.md`. Runtime hiện dùng một phần tử Audio phát MP3 cục bộ và Web Audio cho ambience, động cơ và hiệu ứng. Gain đặt trong cấu hình trải nghiệm. Nguồn và mốc của bản nhạc ở `assets/audio/music/README.md`. Phụ đề và hội thoại hiển thị bằng Canvas. Recap video từ `config/media.js` luôn mute. Giữ các hành vi này khi sửa đồng bộ theo yêu cầu thông thường.
- `preview.js` gọi `sound.sync` bằng đồng hồ trình chiếu và cờ seek. Điều kiện play tính cả trạng thái buffer và visibility. Đối chiếu `syncMusic` khi drift, `playbackRate`, seek lúc metadata chưa sẵn hoặc play được gọi lại. Phát âm thanh qua thao tác bật tiếng hoặc bắt đầu từ người dùng. Kiểm tra query autoplay vẫn tuân theo hành vi đó.
- Cue lấy trực tiếp từ đồng hồ trình chiếu hoặc dùng `YEPEdit.toShow` khi mốc gốc ở đồng hồ hoạt hình, như mốc nhặt đá. Dùng `toSource` cho tham số ambience cần bám cảnh gốc. Khi sửa điểm kích hoạt, kiểm tra khoảng thời gian vừa đi qua, trạng thái seek, reset hiệu ứng và tránh cue phát hai lần. Điều chỉnh gain theo từng kênh và kiểm đỉnh tổng tại các đoạn chồng nhạc, ambience và impact.
- Kiểm tra khởi động bằng click, mute/unmute, pause/resume, đổi tốc độ, tua qua cue theo hai chiều, tab ẩn rồi hiện, dừng ở 300 giây và replay về đầu. Đo độ lệch giữa `music.currentTime` và `YEPApp.player.time` tại các mốc đã ổn định. Với bản release, kiểm tra file MP3, chế độ offline và smoke test trong `tests/release.cjs`. Báo riêng kết quả kiểm tra tín hiệu và phần đã nghe trực tiếp.
