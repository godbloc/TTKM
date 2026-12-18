# 11. REPUTATION ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **3**.
- Mã/nhãn/thao tác nguồn khác phân loại: **0**.
- Tổng tham chiếu nguồn của nhóm: **3** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| dialogue:share | Chia sẻ | Chia sẻ dấu hiệu, chưa tiết lộ tên | người chơi Lab → Thuần Tường/claim | LAB_SELECTABLE | WS-15,13 | P3 | information.tell(scope) |
| dialogue:betray | Tiết lộ | Tiết lộ tên khi chưa được phép ở Lab; hậu quả quan hệ | người chơi Lab → Thuần Tường/claim | LAB_SELECTABLE | WS-15,13,10 | P3 | information.tell(scope), kiểm quyền và phân biệt nghĩa vụ xã hội |
| dialogue:silent | Giữ kín | Quyết định không chia sẻ; ghi nhận lựa chọn | người chơi Lab → recipient/claim | LAB_SELECTABLE | WS-15,13 | P3 | social.respond(decline-disclosure) |

## Trùng lặp / phân biệt
share/betray cùng primitive truyền tin, scope/authorization/social obligation khác; silent là từ chối chia sẻ. Không Action tự tăng trust/danh vọng.

## Khoảng trống cần nghiên cứu
TransmitClaim, publish announcement, request witness, verify/correct/contest claim, seek introduction; delivery và renown projection là system events. NPC chỉ dùng belief view.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
