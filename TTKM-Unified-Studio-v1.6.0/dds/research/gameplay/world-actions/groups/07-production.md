# 07. PRODUCTION ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **1**.
- Mã/nhãn/thao tác nguồn khác phân loại: **5**.
- Tổng tham chiếu nguồn của nhóm: **6** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| equipment:FORGE | Rèn Chất | Tăng chất/độ bền ở Builder Lab, chưa recipe và chi phí World | nhân vật đại diện Lab → binh khí active | LAB_SELECTABLE | WS-05,18 | P2 | production.craft-or-repair; cần recipe |
| asset:PRODUCE | Sản xuất stock | Tăng số lượng vào SYSTEM theo MaxSupply, chưa nguyên liệu/nghề | quản trị kho → Genesis stock | DOMAIN_OP | WS-17,18 | P2 | không actor craft nếu chưa recipe/cost |
| asset:DESTROY | Tiêu hủy stack | Giảm stock/counter | quản trị kho → lot | DOMAIN_OP | WS-18 | P2 | authorized disposal; actor permission chưa có |
| asset:IDENTITY_DESTROY | Tiêu hủy Identity | Xóa instance và giảm counter | quản trị kho → item | DOMAIN_OP | WS-18 | P2 | disposal(mode=identity), lý do/log |
| equipment:CREATE | Tạo binh khí Lab | Sinh item trong phiên mẫu | quản trị Lab → item | ADMIN_OR_SYSTEM | WS-18 | P2 | không craft live |
| equipment:ASSET | Tạo tài sản Lab | Thêm đối tượng tên và UUID thủ công | quản trị Lab → asset | ADMIN_OR_SYSTEM | WS-01,18 | P2 | không spawn live |

## Trùng lặp / phân biệt
FORGE Lab tăng chỉ số chất lượng nhưng thiếu recipe, PRODUCE quản trị không phải lao động. DESTROY/IDENTITY_DESTROY là storage op.

## Khoảng trống cần nghiên cứu
Gather/Harvest, start-work, craft/repair, cultivate crop, transport/shipment as composite, finish job do schedule. Authorize recipe input/output, units và elapsed time.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
