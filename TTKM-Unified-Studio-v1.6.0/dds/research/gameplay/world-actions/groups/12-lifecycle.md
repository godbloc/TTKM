# 12. LIFECYCLE ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **0**.
- Mã/nhãn/thao tác nguồn khác phân loại: **3**.
- Tổng tham chiếu nguồn của nhóm: **3** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| equipment.transfer:inheritance | Truyền thừa tài sản | Kiểu chuyển giao item legacy, không xác thực thủ tục di sản | quản trị → item, người nhận | DOMAIN_VARIANT | WS-18, lifecycle bổ sung | P7 | estate distribution transition sau quyền/hợp đồng |
| world.client:join | Nhập thế | API player khởi tạo nhân vật mới, actor trước genesis là account/session | phiên người chơi → nhân vật mới | SYSTEM_ENTRY | WS-04,02 | P1 | genesis entry không Character Action của người chưa tồn tại |
| dialogue.navigation:day | Sang ngày | Tick kịch bản, xử lý việc NPC tự bán và hết hạn | người chạy Lab → clock | LAB_CONTROL | WS-03 | P0 | world transition |

## Trùng lặp / phân biệt
join là ingress/genesis, inheritance là transfer kind, day là clock transition. Sinh, lão, chết không phải quyết định chủ động tự phổ biến; các thao tác độc lập phải giữ quyền.

## Khoảng trống cần nghiên cứu
Actor-controlled make-will, designate-heir, propose guardianship/assume role, accept/refuse inheritance (sau khi policy có thật). Birth/death/estate distribution là lifecycle transitions; chưa định nghĩa quyền/thừa kế canon.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
