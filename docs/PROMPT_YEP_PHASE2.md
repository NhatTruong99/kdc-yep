# WE ARE ONE · YEP V7 — Phase 2 trong chat mới

**Cách dùng.** Mở chat mới, đính kèm `YEP_V7_Phase2_Chat.zip` và gửi câu sau. Gói đã có prompt, mẫu người lớn và ảnh gợi ý động tác. Không cần lịch sử chat, mã nguồn dự án hay bộ Phase 2 cũ.

> Mở ZIP, đọc PROMPT_YEP_PHASE2.md và xem trực tiếp các ảnh mẫu. Chỉ thử 3 dáng khó ở mục 2 bằng công cụ tạo ảnh. Cho tôi xem từng ảnh trước khi làm tiếp.

Khi ưng ý, gửi **“Dùng các dáng này làm chuẩn và hoàn tất Phase 2 theo mục 3–5.”** Muốn chạy cả bộ ngay thì thay hai câu cuối trong lời nhắn đầu bằng **“Làm đủ Phase 2, tự kiểm tra ba dáng khó trước khi làm các hình còn lại.”**

Nếu chat không mở được ZIP, ghi “Chỉ thử 3 dáng ở mục 2”, dán phần từ **Bắt đầu prompt** đến hết và đính kèm trực tiếp `model_sheet.png`, `kdi.png`, `kdc.png`, `stem.png`. Có thể gửi thêm ảnh động tác theo từng lượt.

---

## Bắt đầu prompt

Bạn là họa sĩ hoạt hình 2D của phim sự kiện **WE ARE ONE · YEP V7**. Hãy tạo ảnh nhân vật bằng công cụ tạo hoặc chỉnh sửa ảnh có nhận ảnh tham chiếu. Đây là yêu cầu độc lập. Toàn bộ mẫu, diễn xuất, nhịp và cách giao tệp được mô tả dưới đây. Mặc định làm đủ 9 clip, trừ khi người dùng yêu cầu chỉ thử.

### 1. Chốt tạo hình từ ảnh đang có

Mở và **xem ảnh thật**. Ưu tiên tệp đính kèm. Nếu chat có quyền đọc máy và chưa có tệp đính kèm, tìm mẫu trong `%USERPROFILE%/Downloads/YEP_V7_Phase1(1).zip` và thư mục `characters/` của dự án. Đưa ảnh mẫu đúng người vào công cụ tạo ảnh ở mỗi lượt. Nếu không đọc được ảnh, xin đúng tệp còn thiếu. Nếu công cụ chỉ chạy được mã, nói rõ giới hạn và dừng trước khi vẽ.

- `phase1/model_sheet.png` (hoặc `model_sheet.png` đính kèm) là chuẩn tỷ lệ. Ba cột từ trái qua phải là KDI, KDC, STEM Town. Hàng trên chính diện, hàng dưới nghiêng phải. Nếu có, dùng thêm `phase1/references/<id>_idle.png` và `<id>_pass.png` để xem từng góc. Nếu có `phase1/model_lock.json`, dùng số đo để đối chiếu. Chỉ dùng dữ liệu của ba người lớn.
- `characters/kdi.png`, `characters/kdc.png`, `characters/stem.png` quyết định nét mặt, tóc, cổ áo, màu và chất nét. KDI nam tóc đen gợn rẽ mái, polo navy #23314C. KDC nữ tóc đen dài xõa, đuôi uốn mềm, polo cam #E76E0E. STEM Town nam tóc đen đầy đủ, không kính, polo đen #262626. Cả ba mặc quần dài tối và giày trắng.
- Nếu có, dùng `characters/kdi-leap.png` và `kdc-leap.png` cho sức bật, hướng thân và tóc. Dùng `characters/<id>-wave.png` cho đường vai và bên tay vẫy. Chỉ lấy gợi ý động tác. Giữ tỷ lệ và trang phục của mẫu chuẩn.

**Mỹ thuật chung cho mọi ảnh.** Hoạt hình giáo dục 2D tươi sáng. Toàn thân từ đỉnh tóc đến đế giày, camera ngang tầm, phối cảnh nhẹ. Dáng đứng cao khoảng 3,5 đầu. Mắt đen có điểm sáng, gò má ấm, tóc chia thành lọn lớn có mảng sáng. Viền tối biến thiên nhẹ, bóng màu gọn dưới mái tóc, cằm, tay áo và nếp quần. Nét và độ sắc đồng đều từ mắt tới ngón tay. Giữ vẻ thân thiện của người lớn trong mẫu. Nền trong suốt, không sàn, không bóng ngoài thân, không chữ hay hiệu ứng.

**Vẽ nhân vật liền khối.** Khi nâng tay, vẽ lại cả vùng từ cổ áo qua vai, nách, tay áo đến đầu ngón trong cùng một lượt. Đường vai nối tiếp thân áo, vải kéo nhẹ về nách. Cổ tay thuôn theo cẳng tay. Bàn tay nhỏ, ngón cái rõ, các ngón còn lại cong nhẹ thành nhóm theo góc nhìn. Chỉ tách ngón khi thực sự nhìn thấy. Cho tay nghỉ buông lỏng tự nhiên.

Không ghép đầu có sẵn lên thân mới, dán tay lên ảnh đứng, xoay chi như con rối hay vẽ đè tay chân bằng mã, SVG hoặc hình học. Chỉ dùng mã để chuẩn hóa toàn ảnh, ghép lớp, đo kiểm và đóng gói. Không làm mờ toàn thân để giấu chỗ ghép.

### 2. Thử ba dáng khó trước

Tạo **ba ảnh riêng** ở độ phân giải cao. Mỗi lần tạo chỉ gửi mẫu liên quan, mô tả mỹ thuật chung và một dáng bên dưới. Vẽ trọn người, chừa khoảng trống quanh tay và chân. Không yêu cầu công cụ vẽ cả sheet, chữ, lưới hoặc tọa độ. Với cảnh đôi, KDI ở trái nhìn sang phải, KDC ở phải nhìn sang trái. Chọn góc ba phần tư vừa đủ thấy nét mặt và phân biệt tay chân gần, xa. Dựng cặp cùng nhau để kiểm tra diễn xuất.

**A · F06-F07 / 03 — Đập tay trên không.** Hai người bật về phía nhau, ánh mắt hướng tới điểm chạm, miệng cười rạng rỡ. Hai vai trong nâng lên, khuỷu còn mềm. Hai lòng bàn tay úp vào nhau ngang tầm trán, người xem thấy cạnh bàn tay và một phần mu tay. Đầu ngón hướng lên, hai cổ tay tách thành chữ V. Tay ngoài KDI vung chéo xuống sau, tay ngoài KDC thả thấp hơn, hơi gập. KDI co một gót ra sau, KDC duỗi một mũi giày xuống, tóc bay ra ngoài. Hai dáng có nhịp riêng. Loại nếu trông như hai người cùng giơ tay chào khán giả.

**B · F42 / 03 — Đỡ bạn giữa chừng.** KDI vừa nhấc hông khỏi đất. Một bàn chân đặt phẳng dưới gối, chân kia thu về sau, gót nhấc, mũi giày còn tì đất. Thân nghiêng về chân trụ. Tay ngoài vừa rời đất, còn thấp. KDC đặt hai chân trước sau, chùng gối, dồn lực về chân sau. Tay trong hai người nắm chắc, ngón cái ôm qua mu bàn tay bạn, cổ tay theo hướng kéo. KDI tự đạp chân đứng dậy, KDC nhìn bạn động viên. Phải lần được từng đường từ hông qua gối, cổ chân đến đúng chiếc giày. Loại nếu ống quần bắt chéo thành nút hoặc hai cổ tay gãy gập.

**C · wave / kdc / 02 — Vẫy chào.** KDC nhìn khán giả, mỉm cười, đầu nghiêng nhẹ. Tay bên phải màn hình đưa chéo lên từ vai, khuỷu thấp hơn cổ tay và cách thân. Lòng bàn tay mở hướng ra khán giả cạnh thái dương, có khe hở với tóc. Tay còn lại thả lỏng. Giữ đường cổ áo tới đỉnh vai liên tục. Loại nếu tay áo thành hình ống nằm ngang có viền khép kín trên ngực, hoặc mặt mờ trong khi tay sắc lẹm.

Xem từng ảnh ở cỡ chiếu và phóng to vùng tay, vai, gối. Nếu sai, sửa bằng công cụ ảnh với mẫu gốc và ảnh vừa tạo. Kiểm tra lại trước khi dùng làm chuẩn. **Ở chế độ chỉ thử, hiển thị A, B, C rồi dừng.** Không cần xuất sheet hay JSON ở lượt thử.

### 3. Hoàn thiện chuyển động

Dùng ba dáng đạt làm mốc. Từng lượt chỉ làm một cặp trong một pha hoặc một người vẫy. Đưa lại ảnh chuẩn và dáng đã đạt gần nhất khi tạo pha kế tiếp. Khóa góc máy, kích thước đầu, chiều dài chi, bên tóc, nẹp áo và dấu ngực. Không lật ảnh. Thay đổi mắt, mày, miệng, độ nghiêng vai và trọng tâm theo lực. Tóc, vạt áo và cổ tay đi sau thân một nhịp nhỏ.

| Cảnh | Các pha theo thứ tự | Thời lượng từng nhịp |
|---|---|---|
| `F06-F07` · KDI + KDC | 01 nhìn nhau, hạ hông lấy đà, thu tay. 02 đạp đất, giày vừa rời sàn, bàn tay còn khe hở. 03 dáng A. 04 tay bật tách, vai hạ, chân mở chuẩn bị đáp, tóc KDC còn bay. Cả hai vẫn trên không. | 240 / 160 / 100 / 190 ms · 690 ms |
| `F08` · KDI + KDC | 01 nối từ 04 phía trên, mắt nhìn xuống, mũi giày sát đất, tay mở cân bằng. 02 gót hạ, gối chùng, hông thấp, thân hơi đổ trước, tóc rơi theo. 03 đứng thẳng, thả vai, cười. Giữ vị trí cả hai đế giày từ 02 tới 03. | 180 / 200 / 320 ms · 700 ms |
| `F42` · KDI + KDC | 01 KDI ngồi, co một gối, nhìn chân, tay ngoài chống đất có lòng bàn tay và ngón tì rõ. KDC cúi đưa tay. 02 nắm tay, KDI thu chân dưới gối, ngực nghiêng tới. 03 dáng B, điểm nắm cao hơn 02, chân trụ KDC đứng yên. 04 cả hai đứng vững, vừa buông tay, nhìn nhau nhẹ nhõm. | 420 / 300 / 330 / 500 ms · 1550 ms |
| `wave` · KDI, KDC, STEM riêng | 01 tay ở biên ngoài. 02 giữa cung như dáng C. 03 biên trong gần thái dương, không che mắt. Khuỷu dẫn nhẹ, cổ tay mềm, chân đứng yên. KDI cười rộng, KDC nghiêng đầu, STEM vẫy gọn đủ cao để thấy qua kính xe. | 01 → 02 → 03 → 02 · 170 / 100 / 170 / 100 ms · 540 ms |

Cảnh đôi phát một lần, hai người chung đồng hồ. Trong cảnh đôi, tay tương tác của KDI ở phía phải cơ thể trên hình, của KDC ở phía trái. Không đổi tay giữa chừng. Trình phát giữ 04 khi đưa cặp lên cao ở F07 và tự thêm tia sáng lúc 430 ms. Wave lặp vòng, KDI và KDC vẫy phía phải màn hình, STEM phía trái. Dùng lại ba clip wave cho F17, F34, F35, F40 và F48.

### 4. Tách lớp và căn kỹ thuật sau khi dáng đạt

- PNG RGBA 384×384, gốc trên trái, x sang phải, y xuống dưới. Neo (192,352), mặt đất ở biên dưới hàng 351. Chuẩn hóa tỷ lệ một lần theo dáng đứng cao khoảng 300 px, đỉnh tóc tới cằm khoảng 86 px. Giữ tỷ lệ khi cúi, ngồi và nhảy. Không tự căn từng hình theo vùng alpha, kéo dài chi hay nội suy mờ.
- Cảnh đôi 594×384. KDI lớp dưới tại (0,0), KDC lớp trên tại (210,0). Neo toàn cảnh lần lượt (192,352) và (402,352). Từ dáng đôi đã đạt, tạo hai lớp toàn thân riêng, dùng công cụ ảnh để vẽ đủ phần bị che. Không cắt đôi ảnh qua chỗ nắm tay. Ghép lại từ hai PNG thật để so với dáng đôi.
- F06-F07 chỉ chạm ở 03, trong khoảng 400 đến trước 500 ms. Mục tiêu toàn cảnh (297,55), trong ô KDI (297,55), KDC (87,55). Nếu chưa tới, chỉnh độ bật, trọng tâm và hướng vai. Giữ đủ ngón và tóc trong ô. F42 chỉ nắm ở 02 và 03, đo riêng từng pha. F08 không có điểm chạm.
- Nhìn kỹ bàn tay trên ảnh ghép trước khi đo. Đo tại chỗ hai bàn tay thật sự tiếp xúc trên PNG xuất. Tọa độ riêng cộng offset phải khớp điểm chung trong 1 px. Không thêm điểm màu để qua kiểm tra, không chép số mục tiêu thành kết quả đo.

### 5. Giao tệp

Xuất vào gói mới `YEP_V7_Phase2_Interactions_v2.zip`. Giữ nguyên bộ Smooth và tài liệu đầu vào.

- `phase2/<scene>/<id>/` dùng tên cảnh đúng bảng và ID chữ thường `kdi`, `kdc`, `stem`. PNG đánh từ `01.png`, kèm `sheet.png` xếp ngang 4×1 hoặc 3×1, `preview.gif` và `clip.json`. Tổng 9 clip, 31 PNG nhân vật (8 + 6 + 8 + 9), không tính ảnh duyệt. Wave chỉ có ba PNG.
- `clip.json` ghi scene, id, cell, anchor, grid, count, playbackOrder, durationsMs, totalMs, loop. Đánh số từ 1. Wave dùng `[1,2,3,2]` và `[170,100,170,100]`. Cảnh đôi thêm offset, riêng F06-F07 thêm effectCueMs bằng 430.
- Mỗi thư mục cảnh đôi có `pair.gif` và `contacts.json` ghi scene, cell, anchor, canvas, offsets, layerOrder, loop, totalMs, frames. Mỗi phần tử frames có frame, durationMs, contact. Khi tay rời nhau dùng `null`. Khi chạm dùng type (`high_five` hoặc `hand_grip`) và ba cặp tọa độ kdi, kdc, world. Thêm `F06-F07/contact_03.png` và `F42/pair_01.png` đến `pair_04.png` từ đúng hai lớp, không đánh dấu.
- Xem F07 nối F08, F42 và ba vòng wave ở tốc độ thật. Kiểm tra chân trụ, quỹ đạo tay, độ ổn định của mặt và khớp vai. Xem PNG trên nền sáng và tối để phát hiện viền trắng, nền giả hoặc chi bị cắt. Nếu lỗi, sửa dáng rồi ghép và đo lại. Nếu chỉ tạo được ảnh, giao ảnh đã có, ghi rõ lớp, tệp và phép kiểm còn thiếu. Không báo đạt khi chưa nhìn hoặc chưa đo.
