# DDS Build Bridge — Pre-design Research

Vấn đề: SDK thay đổi làm tài liệu dễ lỗi thời; không nên tái đọc thân hàm hoặc ghi đè tri thức nghiên cứu.
## Hướng nghiên cứu
- Registry public là nguồn khai báo kỹ thuật; Engine có thể thay đổi hành vi mà contract không đổi.
- Trích xuất dữ liệu sau build/test; chế độ watch chỉ phát hành declared, không tự gắn verified/approved.
- Phân biệt source fingerprint (tính từ byte files trong packages/engine, packages/sdk), engineHash khai báo trong SDK và catalogHash của payload.
- Cần snapshot bất biến, publish pointer nguyên tử, đối chiếu ID và SHA256 để dashboard không đọc file nửa chừng.
- Nội dung thủ công giữ nguyên. Nếu SDK mới khác baseline, Reference API/Platform/Domain được đánh dấu review trong snapshot; không tự viết lại mô tả.
## Alternatives
Đọc source bằng AI: không ổn định, lộ implementation; bỏ qua. Chỉ đọc file JSON xuất từ SDK: an toàn, có thể làm post-build. Gọi exporter SDK của repo tin cậy: cho chế độ tự động khi làm việc local.
## Open questions
Cần adapter riêng cho Visual/Authoring SDK, Platform API và Game Content Registry nếu có contract public. Cần pipeline test evidence và user approval trước Knowledge Release chính thức. Chưa tự sinh diễn giải Dịch lý, nội dung game hoặc Research.

