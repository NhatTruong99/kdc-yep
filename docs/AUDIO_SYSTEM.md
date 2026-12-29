# Âm thanh

Không nhạc nền. Không truy cập API/âm thanh ngoài mạng.

Web Audio có master và 6 bus: voice, ambience, vehicle, footsteps, UI, effects. Gain cấu hình trong `config/experience.js`; environmental audio crossfade bằng setTargetAtTime, giảm ambience khi có thoại. Wind/noise/engine hoạt động liên tục theo scene; SFX hit, land, cửa, bước, chuông, applause, rush, đá và click được tổng hợp từ oscillator/noise. Panning stereo cho crowd/vật phẩm. Engine pitch thay đổi nhẹ theo hành trình. Đây là sound design procedural, chưa thay thế chất lượng bộ thu âm riêng cho từng vật thể.

Pause/mute/seek/đổi cảnh hủy nguồn one-shot đang schedule; file voice và speech cũng dừng. Nguồn tự disconnect khi kết thúc. Seek không replay hàng loạt cue đã đi qua. Tốc độ phát được truyền sang file voice/giọng và lịch footsteps. Không đảm bảo time-stretch chất lượng phòng thu.

Thoại mặc định dùng giọng `vi-VN` có `localService=true`. Nếu máy không có, vẫn giữ phụ đề và SFX; không dùng giọng mạng để giả offline. Muốn bảo đảm tiếng Việt, điền voice file đã duyệt trong `config/media.js`:

```js
voice: [{ id: 'F19-0', src: 'media/voice/F19-0.wav' }]
```

ID là scene + thứ tự line từ 0. Thời lượng theo start/end conversation hoặc voiceStart/voiceEnd của timeline. Audio file được pause/seek theo master. File voice dùng HTMLAudio volume tổng hợp master×voice; chưa đi qua node ducking/panner của Web Audio. Không có bản thu chính thức trong bộ source này.
