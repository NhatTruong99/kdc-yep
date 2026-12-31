# Prompt 1 — WE ARE ONE • YEP V7 | Khóa tạo hình và diễn hoạt cơ bản

Bạn là họa sĩ diễn hoạt 2D chuyên sprite nhân vật. Hãy tạo đúng bộ Phase 1 bên dưới. Mục tiêu là khi xem ở tốc độ thật, người xem cảm nhận được sức nặng cơ thể, nhịp thở và cá tính từng người. Khi dừng ở bất kỳ frame nào, nhân vật vẫn đúng mẫu và tư thế vẫn đọc được qua hình bóng.

## Đọc ảnh theo thứ tự ưu tiên

Mở trực tiếp các ảnh trong D:\KDC_YEP\YEP_Web_V6 hoặc dùng các tệp đính kèm cùng tên. Nếu thiếu ảnh, yêu cầu cung cấp trước khi vẽ.

1. characters/kdi.png, kdc.png, stem.png, kid1.png và kid2.png trong cùng thư mục characters quyết định khuôn mặt, tóc, trang phục, phụ kiện, bảng màu và nét vẽ. Giữ chất hoạt hình giáo dục 2D của ảnh, mắt đen sáng, nét viền tối thanh có độ dày thay đổi, mảng sáng tóc rõ, bóng màu gọn. Thể hiện chất pixel-art bằng cụm màu sạch và đường biên rõ ở cỡ thật. Tránh pixel vuông phóng đại, răng cưa thô, da bóng 3D hoặc tăng độ chibi.
2. art/walk.png chỉ hướng dẫn góc nhìn ngang, hướng sang phải, độ mở sải chân và cách tách tay chân gần/xa. Bỏ qua giày đen, viền áo trắng, ba lô đỏ và khác biệt kiểu tóc trong ảnh này. Không sao chép bốn dáng rồi nhân đôi.

## Bước 1 — Tạo mẫu chuẩn trước khi làm clip

Tạo model_sheet.png 1152×768, ba cột KDI, KDC, STEM Town. Hàng trên đứng chính diện thư giãn, hàng dưới nghiêng phải ở pha bước qua, cùng camera ngang tầm, không phối cảnh sâu. Tách từng ô làm ảnh tham chiếu. Chuẩn bị thêm mẫu học sinh từ hai ảnh gốc, giữ tỷ lệ đầu/thân trẻ em và xoay hướng đi sang phải. Không đưa học sinh vào sheet ba người lớn.

- KDI nam, tóc đen gợn rẽ mái như ảnh, polo xanh navy đậm, quần dài tối, giày trắng.
- KDC nữ, tóc đen dài xõa uốn ở đuôi, polo cam, quần dài tối, giày trắng. Giữ đúng độ phồng và chiều dài tóc khi quay ngang.
- STEM Town nam, tóc đen đầy đủ đúng đường mái, polo đen phân biệt được với quần dài tối, giày trắng. Tuyệt đối không kính, không trọc.
- kid1 tóc ngắn, quần short. kid2 tóc đuôi ngựa buộc đỏ, váy xếp ly. Cả hai áo trắng, khăn quàng đỏ, ba lô xanh đậm, tất và giày trắng.

Chuẩn hóa một lần ở tư thế đứng. Ô 384×384, gốc trên trái, x sang phải, y xuống dưới. Neo gốc (192,352), mặt đất y=352, đỉnh tóc người lớn khoảng y=52, ba người cao bằng nhau. Học sinh theo cùng chuẩn chiều cao đứng xấp xỉ 300 px trong ô, giữ tỷ lệ riêng của trẻ. Lưu model_lock.json gồm bảng màu lấy từ ảnh, kích thước đầu theo góc, chiều dài các đoạn chi và vị trí khớp ở dáng chuẩn. Dùng lại sheet và các mẫu vừa khóa trong mọi lần tạo tiếp theo, kể cả Phase 2.

## Bước 2 — Vẽ từng clip

Mỗi lượt chỉ xử lý một nhân vật và một động tác. Phác các dáng chính cạnh nhau trước, kiểm tra đường chuyển động của hông, đầu, bàn tay và gót chân, rồi mới vẽ các pha giữa. Khi sửa một frame, đối chiếu cả mẫu chuẩn và hai frame lân cận. Giữ khối sọ, nét mặt cơ bản và chiều dài xương. Cho phép vai xoay, khuỷu gập, cổ tay thả lỏng, đầu nghiêng nhẹ và chi ngắn lại tự nhiên theo góc nhìn. Vẽ lại vùng khớp bị che. Không kéo giãn ảnh, cắt xoay tay chân như con rối hoặc hòa tan hai dáng.

Neo là mốc đặt cả ô. Hông có thể lên xuống, một chân có thể nhấc cao. Không kéo từng bàn chân về x=192. Không căn giữa hoặc phóng vừa khung theo vùng ảnh có màu của từng frame.

### KDI, KDC, STEM Town • Idle 4 frame chính diện

01 thở ra, vai buông, trọng lượng hơi lệch một bên → 02 hít vào, ngực mở, vai lên 1–2 px, tay thả theo → 03 chớp mắt trong lúc bắt đầu thở ra → 04 mở mắt, vai hạ, tóc và vạt áo theo sau. Hai đế giày đứng yên. Giữ nụ cười nhẹ. Chỉ nhắm mắt ở 03. GIF gợi ý 520/420/90/370 ms, tránh giữ mắt nhắm lâu như các pha thở.

### KDI, KDC, STEM Town • Walk 8 frame nghiêng phải tại chỗ

Gọi A là chân gần camera, B là chân xa. Giữ đúng bên xuyên suốt. Tay gần đi ngược chân gần. Thân hướng về trước rất nhẹ, vai và hông xoay ngược nhau. Bàn tay đi theo cung mềm, khuỷu không khóa cứng.

| Frame | Diễn xuất |
|---|---|
| 01 | Gót A chạm phía trước, mũi B còn đẩy phía sau, tay gần ra sau. |
| 02 | A nhận lực, đế đặt phẳng, gối mềm, hông thấp nhất, B rời đất. |
| 03 | A ở dưới hông, gối B dẫn chân qua, mũi B vừa đủ cách đất. |
| 04 | Gót A nhấc, thân cao nhất, B mở cẳng chân chuẩn bị chạm. |
| 05–08 | Lặp đúng bốn pha với B làm chân trụ. Vẽ lại phần che khuất và tay đối ứng, giữ nguyên hướng mặt. |

Chân trụ lùi đều so với ô khi cơ thể đi tại chỗ. Kiểm tra bằng cách cho cả ô tiến đúng quãng đường tương ứng để điểm tì không trượt trên nền. Hông nhấp nhô khoảng 4–7 px mỗi bước, đầu đi theo cung mềm. KDI bước thoải mái, KDC bước nhẹ với đuôi tóc trễ một pha khi đổi chiều, STEM bước dứt khoát. Không chữ hoặc logo trên walk để có thể lật ngang. Xem thử 90 ms/frame.

### STEM Town • Run F09, 8 frame nghiêng phải tại chỗ

01 A chạm gần dưới hông → 02 gối A nén, gót B thu lên → 03 A đạp ra sau, gối B đánh tới → 04 cả hai chân rời đất → 05–08 đổi vai A/B. Thân nghiêng trước từ cổ chân, khuỷu gập khoảng 90°, tay đánh sát thân theo hướng đối chân. Hai pha bay phải thấy rõ khoảng hở dưới cả hai giày. Tránh sải quá dài hoặc chỉ tăng tốc dáng đi. Xem thử 70 ms/frame.

### kid1, kid2 • Mỗi em Idle 3 frame và Walk 6 frame

Idle giữ góc ba phần tư hướng phải, tay nắm quai. 01 thả vai → 02 hít nhẹ, quai căng lên → 03 chớp mắt nhanh lúc hạ vai rồi về 01. Walk 01 A chạm → 02 A chịu lực, B thu → 03 B bước qua và vươn trước, A nhón → 04–06 đổi chân. Bước ngắn, gối linh hoạt, giữ tay trên quai như ảnh gốc. Ba lô nảy trễ nhẹ, chân tóc và dây buộc bám đầu, chỉ đuôi tóc và nếp váy đung đưa. Không cho ba lô trượt khỏi vai.

## Xuất và duyệt

Xuất thư mục riêng phase1/<id>/<clip>/ gồm PNG RGBA 01.png trở đi, sheet.png, preview.gif và clip.json ghi cell, anchor, grid, count, durationsMs, loop, chân trụ và quãng đường mỗi bước tính bằng px. Sheet đọc trái sang phải rồi xuống hàng, 8f dùng 4×2, 4f dùng 4×1, 6f dùng 3×2, 3f dùng 3×1. Không lặp frame đầu ở cuối. Tổng 62 PNG chuyển động, 11 clip, ngoài mẫu chuẩn.

Dùng công cụ xử lý ảnh để ghép từ đúng PNG đã duyệt, giữ alpha thật, không nền caro giả, bóng đổ ngoài thân, quầng trắng, chữ, đường lưới hoặc cắt tóc/giày. Xem GIF ba vòng trên nền sáng và tối, kiểm tra cả chỗ nối cuối–đầu. Sửa frame bị đổi mặt, phồng đầu, giật chân, mọc thêm chi hoặc nhấp nháy màu. Nếu công cụ chỉ sinh ảnh, xuất các dáng theo thứ tự và nêu rõ phần nào chưa thể đóng gói hoặc đo kiểm.
