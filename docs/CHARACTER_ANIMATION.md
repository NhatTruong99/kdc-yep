# Nhân vật và animation V7.1

KDI mặc polo xanh đậm, KDC mặc polo cam, STEM Town mặc polo đen. Các sprite dùng neo tác giả và một hệ số tỉ lệ cố định trong mỗi clip. Chiều cao hiển thị chuẩn của cả ba là 240 px ở F09, 244 px ở F16 và 310 px ở F48.

| Nhóm | Cách chọn frame |
|---|---|
| Idle Phase 1 | 3 frame cho người lớn, giữ 820 / 690 / 90 ms. Hai học sinh có 2 frame, giữ 800 / 700 ms. Độ lệch pha lấy từ `clip.json`. |
| Walk/run Phase 1 | Walk người lớn và STEM run có 6 frame mỗi clip, walk học sinh có 4. Quãng đường mỗi vòng lấy từ `cycleDistancePx`, quy đổi theo tỷ lệ sprite trên màn hình. Neo dọc giữ nguyên qua hai pha bay của STEM. |
| F04–F09 | Cảnh cận và đoạn lơ lửng dùng atlas `assets/v7/portrait/pair-hd.png`. Điểm mắt được căn theo ảnh thật trong `config/edit.js`. Cặp nhân vật vỗ tay ở 39,76 s tại điểm `(297, 55)`, hạ xuống từ 39,88 s, chạm sân ở 40,43 s và đứng chính diện từ 40,63 s. F08 và F09 dùng chung vị trí, tỷ lệ và đồng hồ idle. |
| F42 | Hai nhân vật dùng chung lịch 420 / 300 / 330 / 500 ms từ mốc 241,20 s trên timeline nguồn, sau đó giữ tư thế cuối. Tay chạm tại frame 02 và 03. |
| Wave | 3 frame theo thứ tự 01 → 02 → 03 → 02, vòng lặp 540 ms tại F17, F34, F35, F40 và F48. F35 đặt STEM sau lớp kính của xe. |
| Sprites v2 | Nhân viên, STEM lab, diễn giả, nhận giải, khán giả, KDC giảng và học sinh giơ tay dùng `durationsMs` và `loop` theo manifest. |
| F40 và F48 | KDI và KDC bắt đầu clip vẫy ở 229,40 s tại F40, trong khi học sinh tiếp tục vòng 800 ms. Hàng đồng đội F48 dùng vòng 800 ms và neo `(642, 243)`. |

Ở F06–F08 và F42, KDI được vẽ trước tại `(0, 0)`, rồi KDC tại `(210, 0)` trên khung tham chiếu 594×384. Tỉ lệ áp dụng cho cả ô 384×384 và các tọa độ ghép. Hai clip của cặp giữ hướng mặt từ ảnh gốc.

Phase 1 có 11 clip và 45 frame so với 62 frame trong prompt. Bộ giao thiếu một nhịp idle ở mỗi nhân vật, hai nhịp walk ở mỗi nhân vật và hai nhịp STEM run. Hai clip idle học sinh có hai dáng mở mắt. Phase 2 có đủ 9 clip và 31 frame. Các PNG ghép duyệt của F06–F07 và F42 khớp từng pixel với hai lớp nhân vật nguồn. Ba điểm chạm có alpha trên cả hai lớp tại tọa độ ghi trong `contacts.json`.

Tại tòa nhà, tuyến của đoàn vẫn dùng `BuildingNavigation` trong hành lang x=808–1182. Mask cột và cầu thang được vẽ sau đoàn. Ở hội trường, bục đi trước khán giả, phía sau ba người quay lưng và thanh chắn gần máy quay. Trong lớp học, ba dáng của học sinh ở giữa dùng chung một sprite sheet và được căn theo mặt bàn. Khi cửa hầm F47 mở, ba nhân vật đứng trước cửa và mờ dần theo luồng sáng.

Mỗi frame được tính từ thời gian trên timeline hoặc quãng đường suy ra từ thời gian. Bộ nạp dùng manifest JavaScript cục bộ, nạp trước hai cảnh và dùng ảnh gốc khi atlas hoặc lớp phụ bị thiếu. [Render](../engine.js) · [Bộ phát](../src/visual.js) · [Manifest](../config/sprites-v7.js)
