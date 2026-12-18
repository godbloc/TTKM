# 05. RELATIONSHIP ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **1**.
- Mã/nhãn/thao tác nguồn khác phân loại: **8**.
- Tổng tham chiếu nguồn của nhóm: **9** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| dialogue:intro | Giới thiệu | Hẹn gặp khi người được giới thiệu đồng ý | người chơi Lab → A Ninh, Thuần Tường | LAB_SELECTABLE | WS-12,21 | P5 | relationship.introduce |
| spirit:AID_AND_KEEP_WORD | Cứu trợ / Giữ chữ tín | Gộp hành động trợ giúp với kết quả giữ lời, selector tâm tính | avatar mô phỏng → self/context | MIXED_EFFECT | WS-08,13,22 | P4/P6 | tách trợ giúp thực tế và obligation proof |
| karma:Gặp gỡ | Gặp gỡ | Loại phiên gặp, trọng số màu nghiệp Lab | người tham dự phiên → quan hệ cặp | INTERACTION_LABEL | WS-09,10,21 | P4/P5 | encounter fact không Action |
| karma:Kết giao | Kết giao | Loại tương tác tính dây Lab, chưa có consent actor contract | người tham dự phiên → quan hệ cặp | INTERACTION_LABEL | WS-10,12 | P4 | action propose-contact khác link formed |
| karma:Báo ân | Báo ân | Loại tương tác tính ảnh hưởng Ân, không chỉ rõ việc thực hiện | người tham dự phiên → quan hệ cặp | INTERACTION_LABEL | WS-07,10 | P4 | motive/effect; action cụ thể phải có cost |
| karma:Giữ lời | Giữ lời | Loại tương tác cập nhật Tín; là kết quả nghĩa vụ | người tham dự phiên → quan hệ cặp | INTERACTION_LABEL | WS-13,22 | P6 | contract fulfilled fact, không Action |
| karma:Đoàn tụ | Đoàn tụ | Loại phiên hội tụ; không đảm bảo chủ động của từng bên | người tham dự phiên → quan hệ cặp | INTERACTION_LABEL | WS-09,21 | P5 | encounter result |
| karma:Chung vận mệnh | Chung vận mệnh | Nhãn ảnh hưởng dây duyên Lab | người tham dự phiên → quan hệ cặp | INTERACTION_LABEL | WS-07,10,11 | P4 | causal effect |
| equipment.transfer:gift | Tặng/trao tay | Chuyển Item ID từ kho A sang B trong legacy | quản trị/nhân vật đại diện → item và người nhận | DOMAIN_VARIANT | WS-18,12 | P2/P3 | economy.transfer(mode=gift), sự chấp thuận riêng |

## Trùng lặp / phân biệt
intro tạo lời hẹn, không bảo đảm encounter; gift là transfer mode, không tự tăng Ân. 8 karma labels không đồng nhất với 7 chiều mới.

## Khoảng trống cần nghiên cứu
ProposeContact, invite, reconcile, offer-help, accept/decline; không action trực tiếp AddAffinity/FormThread/IncreaseLove. Gặp gỡ thực tế tạo facts, relation system mới cập nhật.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
