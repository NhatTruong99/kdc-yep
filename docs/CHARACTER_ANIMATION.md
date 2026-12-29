# Nhân vật và animation

KDI: nam, polo xanh đậm. KDC: nữ, tóc đen dài, polo cam. STEM Town: nam tóc đen, polo đen, không kính. Asset gốc được giữ nguyên.

`config/characters.js` ghi kích thước và visible bounds lấy từ alpha > 90/255, loại vùng trong suốt và phần bóng mờ. CharacterController crop theo bounds, scale theo chiều cao hiển thị, neo ở chân, giữ tỷ lệ ngang/dọc. `characterBaseHeight=220`; F09 dùng cùng 240 px, F16 cùng 244 px. Nhân vật nhỏ hơn trong phòng, lớp, sân khấu theo phối cảnh. Tư thế nhảy/ngồi không bị ép bằng chiều cao đứng.

Spritesheet `art/walk.png`: 4 hàng × 4 pha; hàng 0 KDI, 1 KDC, 2 STEM Town, 3 học sinh. Bounds từng ô được đo riêng. Chọn pha theo quãng đường / chiều dài sải, dừng khi vận tốc bằng 0. Không nhân bản frame để báo đủ 8–12 frame.

Trạng thái có dùng: idle/talk (thở nhẹ), walk/run (4 pha), anticipation/highFive/land (pose sẵn + quỹ đạo), fall, wave (pose), receiveAward/raiseCertificate (pose + chuyển động). State được sample theo thời gian tuyệt đối. `wave`, `highFive`, `raiseCertificate` chưa phải clip nhiều frame đầy đủ. Chớp mắt, tóc, xoay người liên tục, rig tay/chân và handoff bằng thật: chờ sprite/rig.

Ảnh đứng và wave chính không bị flip để bảo toàn chữ áo. Walk dùng sprite nghiêng không có chữ đọc được. Bus giữ bố cục ghép ghế/người/kính gốc; không cắt nhân vật đứng để giả ngồi.

Đường đoàn học sinh nằm trong khoảng hành lang world x=808–1182, nối các landing và hai nhánh cầu thang, có delay và formation riêng. Bounds/path/anchor bật trong developer để rà clip. Chưa có va chạm vật lý tổng quát; dùng đường đi có kiểm soát cho kịch bản cố định.
