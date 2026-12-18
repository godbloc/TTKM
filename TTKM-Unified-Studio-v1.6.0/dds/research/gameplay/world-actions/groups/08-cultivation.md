# 08. CULTIVATION ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **2**.
- Mã/nhãn/thao tác nguồn khác phân loại: **2**.
- Tổng tham chiếu nguồn của nhóm: **4** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| equipment:REFINE | Luyện khí binh khí | Luyện vật đang sử dụng, có điều kiện MP và cap Lab | nhân vật đại diện Lab → self/binh khí | LAB_SELECTABLE | WS-05,18 | P2/P4 | cultivation.refine |
| equipment.step:TRAIN | Luyện công | Một chu kỳ luyện công binh khí, tích kết quả Lab | nhân vật Lab → self/binh khí | LAB_SELECTABLE | WS-03,05 | P2 | cultivation.practice |
| asset:UNSEAL | Khai phong | Tạo Identity từ Phong Vật đã có trong kho CHAR/NPC; legacy dùng random/Date.now | quản trị kho/chủ vật đại diện → sealed lot/item | DOMAIN_OP | WS-05,18 | P2/P4 | cultivation.unseal, pin seed/context |
| karma:Truyền thừa | Truyền thừa | Loại phiên tính Đạo duyên, không truyền skill thật | người tham dự phiên → quan hệ cặp | INTERACTION_LABEL | WS-05,10,22 | P4/P6 | teach/learn actions + verified outcome |

## Trùng lặp / phân biệt
TRAIN/REFINE thực sự có lựa chọn Lab nhưng không áp thời lượng/cap của World. Truyền thừa trong Karma Lab là nhãn, không phải quyền sở hữu skill. SDK pure functions không là action IDs.

## Khoảng trống cần nghiên cứu
Practice, meditate/rest, attempt breakthrough, request-teaching, teach/learn (mutual permission), study manual, attempt koan, invoke/stop technique. Sử dụng SDK đúng version; 28 forms/96 skills là ability refs, không nhân bản action.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
