# 03. COGNITIVE ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **10**.
- Mã/nhãn/thao tác nguồn khác phân loại: **1**.
- Tổng tham chiếu nguồn của nhóm: **11** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| dialogue:tri | Tri | Ghi nhớ khoản thiếu, chưa nhận lời | người chơi Lab → thông tin khoản thiếu | LAB_SELECTABLE | WS-06,15 | P3 | cognitive.remember |
| dialogue:van | Vấn | Hỏi xác minh khoản tiền | người chơi Lab → NPC/sổ | LAB_SELECTABLE | WS-15,19 | P3 | cognitive.inquire(topic) |
| dialogue:origin | Ngọc bội | Hỏi lai lịch ngọc bội; có thể bị từ chối | người chơi Lab → NPC/claim | LAB_SELECTABLE | WS-15,13 | P3 | cognitive.inquire(topic) |
| dialogue:status | Hỏi thăm | Hỏi tình trạng gia đình/vấn đề | người chơi Lab → NPC | LAB_SELECTABLE | WS-15,19 | P3 | cognitive.inquire(topic) |
| dialogue:why | Truy nguyên | Hỏi nguyên nhân, câu trả lời theo hiểu biết NPC | người chơi Lab → NPC/claim | LAB_SELECTABLE | WS-15 | P3 | cognitive.inquire(topic) |
| dialogue:meet | Gặp gỡ | Hỏi về người đã gặp trong quá khứ, không sinh encounter mới | người chơi Lab → ký ức NPC | LAB_SELECTABLE | WS-15,21 | P3 | cognitive.inquire(topic=past-encounter) |
| dialogue:past | Kinh lịch | Hỏi kinh lịch, đọc từng mốc ký ức | người chơi Lab → NPC | LAB_SELECTABLE | WS-05,15 | P3 | cognitive.inquire(topic=history) |
| dialogue:next | Tiếp lời | Tiếp tục câu chuyện theo cursor | người chơi Lab → NPC/claim | LAB_SELECTABLE | WS-15 | P3 | cognitive.inquire(followUp) |
| dialogue:recall | Kể lại | Yêu cầu kể lại mốc có thể kể, không biết toàn tri | người chơi Lab → NPC/knowledge view | LAB_SELECTABLE | WS-15 | P3 | cognitive.inquire(topic=recall) |
| economy:APPRAISE | Bảo Đồ Khảo Thí | Xác lập quyền xem giá theo chứng thực, không mua bán | nhân vật đại diện ở Lab → Genesis vật phẩm | LAB_SELECTABLE | WS-05,13,18 | P3 | cognitive.appraise |
| spirit:DECODE_RULE_OR_CLARIFY | Đọc quy luật / Hóa giải nhiễu | Mô phỏng chuyển tâm tính MINH theo selector; không chứng minh biết tri thức | avatar mô phỏng → self/context | MIXED_EFFECT | WS-05,08,15 | P4 | effect adapter sau observe/verify |

## Trùng lặp / phân biệt
van/origin/status/why/meet/past/next/recall biến thể hỏi theo subject/topic/cursor. APPRAISE khác hỏi thông tin; tri là ghi nhớ không cam kết. Không coi read-model query tự động là hành động nhận thức.

## Khoảng trống cần nghiên cứu
Observe, inquire, study/read, verify evidence, inspect object, remember/recall tự chủ, search; tri thức đến qua nguồn và thời gian. Query State engine là operation nội bộ.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
