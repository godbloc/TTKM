# 01. SURVIVAL ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **3**.
- Mã/nhãn/thao tác nguồn khác phân loại: **2**.
- Tổng tham chiếu nguồn của nhóm: **5** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| equipment:CARRY | Mang vật phẩm | Thêm vật vào danh sách mang, kiểm tải trọng | nhân vật qua phiên Lab → item đã sở hữu | LAB_SELECTABLE | WS-04,18 | P0/P2 | inventory.carry |
| equipment:STORE | Cất vật phẩm | Cất khỏi loadout; nếu active thì tháo | nhân vật qua phiên Lab → item | LAB_SELECTABLE | WS-04,18 | P0/P2 | inventory.store |
| equipment.step:RECOVER | Hồi phục nội lực/thể lực | Hồi MP/SP trong mô phỏng trang bị | nhân vật Lab → self | LAB_SELECTABLE | WS-03,05,18 | P2 | survival.rest; không dùng hồi tĩnh vô hạn |
| asset:CONSUME | Dùng vật phẩm tiêu hao | Trừ stock tiêu dụng, trả kết quả hồi Lab chưa ghi HP/MP/SP | quản trị kho, ứng viên Character → lot và self | DOMAIN_OP | WS-02,18,05 | P2 | survival.consume; cần adapter actor |
| asset:DROP | Bỏ vật phẩm | Chuyển stack sang kho DROP có TTL, chưa có map thật | quản trị kho/ứng viên chủ sở hữu → lot/vị trí | DOMAIN_OP | WS-01,18 | P2 | inventory.drop |

## Trùng lặp / phân biệt
CARRY/STORE có thể dùng chung primitive loadout nhưng khác mục tiêu; RECOVER Lab chỉ MP/SP, không đồng nghĩa ngủ hoặc hồi tu vi. CONSUME chỉ là backend quản trị.

## Khoảng trống cần nghiên cứu
Ăn/uống, ngủ, nghỉ, điều trị, tìm nơi trú, chăm sóc, sử dụng vật phẩm có quyền và nguồn. Đề xuất test consume/rest trước. Inventory là facet xuyên nhóm, không tạo nhóm thứ 13 theo yêu cầu.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
