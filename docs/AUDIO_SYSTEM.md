# Âm thanh

`assets/audio/music/we-are-one.mp3` là nhạc nền dài 300 giây, với các đoạn chuyển màu phối khí được phối chồng 2.35–4.00 giây trong tệp. `sound.js` điều khiển một trình phát nhạc duy nhất theo đồng hồ trình chiếu khi bắt đầu, dừng, tua, phát lại, đổi tốc độ hoặc chuyển tab. MP3 và các tài nguyên khác được đóng gói cùng `dist/`. [Nguồn và mốc nhạc](../assets/audio/music/README.md)

Web Audio có các kênh ambience, động cơ, bước chân, UI và hiệu ứng. Mốc cue lấy theo đồng hồ trình chiếu hoặc được quy đổi từ mốc hoạt hình. Hiệu ứng gồm tiếng lướt, ảnh chạm vị trí, bấm máy, cửa xe, tiếp đất, chuông, đá phát sáng, âm thanh dâng trước cửa hầm, impact và vỗ tay tổng hợp. Âm nền mưa, đường ven biển và động cơ giảm hoặc tăng dần theo cảnh. Gain từng kênh đặt trong `config/experience.js`.

Phụ đề và hội thoại dùng bộ vẽ Canvas độc lập. Recap MP4 được phát với track tiếng ở chế độ mute. Nút âm thanh trên thanh điều khiển bật hoặc tắt nhạc nền, SFX và ambience cùng lúc.
