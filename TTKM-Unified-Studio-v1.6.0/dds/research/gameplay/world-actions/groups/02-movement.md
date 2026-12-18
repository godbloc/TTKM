# 02. MOVEMENT ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **0**.
- Mã/nhãn/thao tác nguồn khác phân loại: **5**.
- Tổng tham chiếu nguồn của nhóm: **5** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| spirit:STEALTH_AND_EXPLOIT_GAP | Ẩn mình / Khai thác kẽ hở | Selector tâm tính, ghép lén lút và lợi dụng cơ hội, không tính travel | avatar mô phỏng → self/context | MIXED_EFFECT | WS-05,06,08 | P4 | tách stealth, observe, exploit; chưa Action |
| dialogue.navigation:go:an | Chuyển sang A Ninh | Đổi interlocutor, không có displacement/time | người chạy Lab → A Ninh | LAB_CONTROL | WS-21 | P5 | không tính di chuyển |
| dialogue.navigation:go:shop | Chuyển sang chủ quầy | Đổi interlocutor, không có displacement/time | người chạy Lab → chủ quầy | LAB_CONTROL | WS-21 | P5 | không tính di chuyển |
| dialogue.navigation:go:lan | Chuyển sang Thuần Tường | Đổi interlocutor, không có displacement/time | người chạy Lab → Thuần Tường | LAB_CONTROL | WS-21 | P5 | không tính di chuyển |
| dialogue.navigation:go:guest | Chuyển sang khách | Đổi interlocutor, không có displacement/time | người chạy Lab → khách | LAB_CONTROL | WS-21 | P5 | không tính di chuyển |

## Trùng lặp / phân biệt
go:* chỉ đổi interlocutor; MOVE trong Assets là chuyển stock, không phải di chuyển nhân vật; stealth selector không là route.

## Khoảng trống cần nghiên cứu
Travel/MoveTo, Wait, CancelTrip, Explore/Survey, Hide, FollowRoute, go through gate. Dùng topology, position, arrival tick, speed, access; không teleport.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
