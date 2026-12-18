# 09. COMBAT ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **4**.
- Mã/nhãn/thao tác nguồn khác phân loại: **9**.
- Tổng tham chiếu nguồn của nhóm: **13** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| equipment:EQUIP | Sử dụng binh khí | Đặt một item active, kiểm tải trọng | nhân vật Lab → item đã sở hữu | LAB_SELECTABLE | WS-05,18 | P2 | combat.equip |
| equipment:UNEQUIP | Tháo binh khí | Cất active weapon về kho, tắt duy trì | nhân vật Lab → active item | LAB_SELECTABLE | WS-05,18 | P2 | combat.unequip |
| equipment.step:PHYSICAL | Ngoại công | Tấn công đối thủ mô phỏng, tiêu SP, hit và durability | nhân vật Lab → enemy Lab | LAB_SELECTABLE | WS-05,18,02 | P2 | combat.attack(mode=physical) |
| equipment.step:INTERNAL | Nội công | Tấn công nội khí, tiêu MP, SDK sát thương | nhân vật Lab → enemy Lab | LAB_SELECTABLE | WS-05,18,02 | P2 | combat.attack(mode=internal) |
| equipment.step:HURT | Chịu đòn | Tiêm đòn từ đối thủ mô phỏng; actor bị hit, không tự động chọn bị thương | người chạy Lab → nhân vật bị hại | EVENT_STIMULUS | WS-05,02 | P2 | damage event, không Action |
| equipment:STEP | Chạy bước chiến đấu | Wrapper nhận event mode, không phải hành động gameplay ngoài đời sống | người chạy Lab → simulation | LAB_CONTROL | WS-03 | P2 | execute wrapper |
| equipment:RESET_BATTLE | Khởi tạo lại trận | Reset HP/MP/SP mẫu | người chạy Lab → simulation | LAB_CONTROL | WS-03 | P2 | test control |
| spirit:KILL_TARGET | Hạ gục mục tiêu (Kill) | Selector tâm tính sau hạ gục; SDK không xác minh mục tiêu hoặc trận | avatar mô phỏng → self/context | OUTCOME_EFFECT | WS-05,07,08 | P4 | combat result, không Action hạ gục chắc chắn |
| spirit:BREAK_GUARD | Phá vỡ thế thủ / Điểm yếu | Selector mô phỏng chuyển SÁT; phá thành công là outcome | avatar mô phỏng → self/context | OUTCOME_EFFECT | WS-05,08 | P4 | combat attempt khác break result |
| spirit:ACTIVATE_SAT_YI | Kích hoạt Sát Ý | Selector có ý nghĩa hành động kích hoạt, nhưng chỉ tạo ứng viên tâm tính | avatar mô phỏng → self | MIXED_EFFECT | WS-05,08 | P4 | candidate combat.activate-state, guard SDK |
| spirit:ENDURE_PRESSURE | Chịu đòn / Giữ thế thủ | Gộp trạng thái chịu áp lực với hành động thủ | avatar mô phỏng → self/context | MIXED_EFFECT | WS-05,08 | P4 | phân biệt defend và received-hit |
| spirit:OUTBURST_UNDER_SURROUND | Bộc phát khi bị dồn ép | Selector phản ứng Nộ, điều kiện dồn ép phải được xác nhận | avatar mô phỏng → self/context | MIXED_EFFECT | WS-05,08 | P4 | reaction/effect, không tự kích hoạt khi actor chưa đủ điều kiện |
| spirit:SETTLE_GRUDGE_TARGET | Truy kích mục tiêu ân oán | Selector tâm tính, chưa giải quyết đường đi/target/consent | avatar mô phỏng → self/context | MIXED_EFFECT | WS-06,07,10 | P4 | motive+plan chase/attack; không bảo đảm trả thù thành công |

## Trùng lặp / phân biệt
PHYSICAL/INTERNAL cùng attack với mode/skillRef; HURT, KILL_TARGET, BREAK_GUARD là kích thích/kết quả hoặc selector; ENDURE_PRESSURE gộp defend/hurt; RESET_BATTLE/STEP là Lab tools.

## Khoảng trống cần nghiên cứu
Attack, defend, evade, retreat, surrender, use-skill, activate/cancel stance; outcome hit/miss/damage/death do engine. Không thêm Action chắc chắn giết/đoạt thắng lợi; skills registry tham số hóa.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
