# 04. SOCIAL ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **4**.
- Mã/nhãn/thao tác nguồn khác phân loại: **0**.
- Tổng tham chiếu nguồn của nhóm: **4** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| dialogue:ung | Ứng | Cam kết lời hứa trong Lab; chưa có contract World chung | người chơi Lab → A Ninh | LAB_SELECTABLE | WS-22,13 | P6 | social.offer-promise; actual assent riêng |
| dialogue:uy | Ủy | Đề nghị xin ghi sổ, chưa duyệt | người chơi Lab → NPC/chủ quầy | LAB_SELECTABLE | WS-22,13 | P5/P6 | social.request |
| dialogue:xa | Xả | Từ chối giúp, không tạo cam kết | người chơi Lab → NPC | LAB_SELECTABLE | WS-19,22 | P5/P6 | social.respond(decision=decline) |
| dialogue:ask | Hỏi ý | Xin phép giới thiệu; có thể bị từ chối | người chơi Lab → A Ninh | LAB_SELECTABLE | WS-12,15,21 | P5 | social.request-consent |

## Trùng lặp / phân biệt
ung, uy, ask đều là đề nghị/đồng thuận khác loại; xa là trả lời từ chối. Ứng không tự hoàn thành cam kết. Dịch/credit thuộc giao ước và kinh tế.

## Khoảng trống cần nghiên cứu
Speak/Ask/Offer/Respond/RequestConsent/Negotiate/Apologize/RequestTeaching. Dialogue string không là action; structured communicative act + typed response.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
