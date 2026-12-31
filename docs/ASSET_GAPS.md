# Tài nguyên 2.5D và phần còn thiếu

| Bộ ảnh | Tích hợp trong V7.1 |
|---|---|
| Phase 1 | Idle, walk và STEM run cho ba nhân vật chính và hai học sinh. |
| Phase 2 Interactions v2 | Đập tay, tiếp đất, đỡ bạn và vẫy tay. Hai nhân vật của mỗi cảnh đôi dùng chung bảng thời lượng và hệ tọa độ ghép. Cảnh chân dung F05 dùng cặp atlas Smooth. |
| Sprites v2 | Nhân viên, STEM ở phòng lab, diễn giả, nhận giải, khán giả, KDC giảng bài và học sinh giơ tay. |
| Bus và side | Nội thất, hành khách, thân xe, bánh độc lập, lưng ghế, thân, ba tư thế đầu và khung kính. |
| Nền tách lớp | Tám phòng, bục hội trường, tủ lớp học và ba bộ parallax Thông tấn xã, trường, bờ sông. |
| F40 và F48 | Học sinh tạm biệt, hai lớp người lớn và hàng đồng đội. |

Script kiểm từng PNG nhân vật với atlas tương ứng, rồi xuất WebP lossless và đối chiếu kênh alpha. Manifest giữ lưới, neo, vùng alpha, thứ tự phát, thời lượng và metadata ghép đôi. [Script import](../scripts/import-v7.py) · [Manifest](../config/sprites-v7.js)

Để nạp lại hai gói vào source, chạy lệnh sau từ thư mục dự án với Pillow hỗ trợ WebP.

```powershell
python scripts/import-v7.py --phase1 "$env:USERPROFILE/Downloads/YEP_V7_Phase1(1)/phase1" --phase2 "$env:USERPROFILE/Downloads/YEP_V7_Phase2_Interactions_v2/phase2"
```

Các chỉnh sửa trên bản sao runtime gồm vệt sáng ở cột trái và dải thừa chân mask tòa nhà, lưới và điểm rời trên tán cây Thông tấn xã, mảng xanh trên cột đá, phần tường và hàng rào dính dưới tán hoa trường, cùng viền tròn bánh xe. Cảnh cuối dùng khung máy cắt phần lát gạch phản chiếu ở đáy nguồn. Nền hội trường đã có sàn sạch, phần bục được vẽ từ lớp riêng.

## Phần còn thiếu

- Recap, bản thu thoại chính thức, logo và slide/số liệu Kick-off vẫn là các mục trống trong cấu hình media. Trình phát dùng nội dung sẵn có cho các mục đó. [Cấu hình media](../config/media.js)
- Bộ HQ, cầu và các nền ngoài phạm vi gói mới tiếp tục dùng ảnh nền gốc. Bộ tách lớp cửa sổ có ba tư thế đầu tác giả cung cấp. Mắt và tóc đổi cùng tư thế đầu.
- F31–F34 tiếp tục dùng các nhóm nhân vật theo bố cục kịch bản. Các frame khán giả là ảnh theo hàng và được chia thành ba vùng thời gian để lệch pha vỗ tay.
