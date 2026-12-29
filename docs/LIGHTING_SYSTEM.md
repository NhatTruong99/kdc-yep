# Ánh sáng

WebGL có HemisphereLight, DirectionalLight, phong materials, fog theo khoảng cách và SpotLight đi theo xe. Ban ngày có shadow map 1024 và cây đổ bóng lên đường. Tunnel tăng độ sáng ambient để đọc mặt đường, dùng strip emissive và headlight tăng theo số đá; vật cản nhận ánh sáng world. Cửa cuối dùng mặt sáng emissive phía sau hai panel.

2D giữ palette V6, không phủ cam toàn cảnh. LightingManager bổ sung window spill 08:30, stage beams chuyển động, highlight tại đập tay, dust và vignette nhẹ. Mưa có ba lớp tốc độ khác nhau. Nền đã ghép sẵn không có normal map/light map nên ánh sáng 2D chưa tương tác chính xác với mọi bề mặt. Không gọi gradient 2D là hệ thống lighting vật lý.

Không có post-process bloom toàn khung làm nhòe pixel art. Ánh sáng chuyển cảnh trắng được giới hạn alpha .22 và chỉ trong khoảng 287–289 giây. Số particle theo preset, không ảnh hưởng nội dung.
