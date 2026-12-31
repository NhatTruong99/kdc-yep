---
name: yep-character-animation
description: Sửa animation sprite và tương tác nhân vật trong YEP, gồm idle, đi, chạy, vẫy tay, tiếp đất, high-five và đỡ bạn. Dùng khi sai điểm neo, trượt chân, lệch tay, giật frame, sai lớp hoặc mất nhận diện KDI, KDC và STEM Town.
---

# Chuyển động nhân vật

1. Đọc `docs/CHARACTER_ANIMATION.md` cho cảnh cần sửa. Xác định ảnh tĩnh hoặc clip được chọn ở `engine.js`, bounds tĩnh ở `config/characters.js`, metadata clip ở `config/sprites-v7.js` và cách vẽ ở `src/visual.js`. Dùng `assets/v7/` để đối chiếu frame.
2. `CharacterController` dùng anchor và bounds để dựng sprite theo chân. `AnimationStateMachine` chọn frame của idle hoặc tương tác theo `durationsMs`, `loop` và các tuỳ chọn thứ tự hoặc pha của clip. Với đi và chạy, đối chiếu frame với quãng đường và `cycleDistancePx` sau khi quy đổi theo tỷ lệ. Kiểm tra sai lệch giữa chuyển động của chân và quãng đường trước khi chỉnh tốc độ clip.
3. Với F06–F08 và F42, kiểm tra clip của cả hai người, điểm tiếp xúc chung, tỷ lệ, thời gian giữ dáng và lớp trước sau. So hai phía chính xác của mốc đổi frame. Với F35, kiểm tra nhân vật nằm sau lớp kính khi vẫy. Giữ nhận diện, hướng mặt, phần trong suốt và điểm chân khi chuyển giữa ảnh tĩnh và animation.
4. Khi lỗi nằm ở frame hoặc metadata nguồn, dùng `scripts/import-v7.py` với bộ art tương ứng. Dùng skill `yep-asset-pipeline` cho tham số import. Khi lỗi nằm ở thời điểm chọn clip, sửa logic vẽ hoặc mốc tương ứng. Kiểm tra quy đổi thời gian qua `config/edit.js` nếu mốc trong docs và mốc trên trình phát khác nhau.
5. Dùng `node tests/sprites-v7-browser.cjs` cho hồi quy sprite. Trình test tự mở server và dùng Edge. Xem khung chụp và phát lại đoạn liên quan để kiểm tra tiếp đất, tiếp xúc, trượt chân và ổn định khi tua. Đặt `YEP_V7_EVIDENCE` khi cần lưu bằng chứng ở thư mục riêng.
