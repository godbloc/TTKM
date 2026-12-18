# Trình tự phát triển theo cổng chất lượng — Action Kernel

Không viết code trong phase research. Chỉ chốt các invariant và đặc tả dữ liệu trước; không đặt KPI số lượng Action, NPC hoặc node. Mỗi bước sau chỉ được triển khai khi bước trước có bằng chứng và được duyệt.

| Cổng | Đầu việc | Điều kiện hoàn thành | Trạng thái |
|---|---|---|---|
| A0 — Research | Kiểm kê, nguồn gốc, định nghĩa Action vs event; semantics của Chân–Vọng/Thất Duyên | Reviewer giải quyết xung đột taxonomy, từng ID có provenance; duyệt boundary | Draft hiện tại |
| A1 — Registry & Compiler | Phê duyệt Action Definition, immutable version, port/type, policy/rule/handler refs và module manifest | Validate toàn graph; không publish node không có binding thật; schema/migration tests | Planned |
| A2 — Action Kernel | Intent→candidate, guards, permission, slot/reserve, tick/interrupt, result settlement, audit | Reject đúng trước execution; guard rechecked; concurrent action không double-spend | Planned |
| A3 — World persistence & Node Viewer | Tạo command/receipt/event log, causal links, replay, snapshot, restoration | Crash recovery không nhân đôi reward; replay cùng seed/version/time cho cùng world hash; Node Viewer hiển thị source/effect | Planned |
| A4 — Character autonomy | NPC policy planner, perception, bounded AI proposal, Player confirmation/routine delegation | NPC sống được khi AI tắt; không dùng thông tin ẩn; player không có đặc quyền tạo fact | Planned |
| A5 — Domain integration | Survival → movement → production/market → social → relation/karma/Chân–Vọng | Closed-loop có nguyên nhân, nguồn tài nguyên, tri thức, tác động thực; không bridge legacy giả lập thành canon | Planned |
| A6 — Redefine | Test evidence liên kết version; cập nhật declarative reference, build bridge, dashboard | Review và pin hash; tách research khỏi implemented reference; deprecate/migrate old version | Planned |

## Ba tình huống kiểm thử đầu tiên (không phải quest viết sẵn)
### T1: Hai nhân vật cùng mua phần lương thực cuối
Một tồn kho có quantity 1. Hai actor độc lập cùng đủ tiền. Mỗi proposal có thể eligible tại view cũ; writer phân xử theo ordering xác định, chỉ một reservation/settlement thành công. Actor còn lại nhận reject stale/stock conflict và lập kế hoạch khác. Kỳ vọng: tồn kho không âm, tiền/hàng bảo toàn, nguồn gốc event có đủ hai request, không tự sinh hàng.

### T2: Nghề nghiệp kéo dài bị gián đoạn
Actor nhận công việc có nguyên liệu, năng lực và thời gian. Mỗi milestone tiêu tốn thời gian và phần tài nguyên đúng rule; bị sự kiện thực tế làm gián đoạn. Phần đã sản xuất được lưu hợp lệ; phần chưa dùng giải phóng theo settlement, không tạo sản phẩm hoàn chỉnh sai. Restore tại milestone không trừ nguyên liệu lần hai. Outcome interrupted hoặc partial theo rule đã duyệt, không chọn qua nội dung thoại.

### T3: Cầu học, hội duyên và học tập
Actor muốn kiếm công pháp nhưng không biết ai sở hữu. Thu thập thông tin hợp quyền, kiểm đường và lịch, đề nghị gặp, gửi lời cầu học. Nếu đối phương không muốn nhận đệ tử, request có thể thành công nhưng không có KnowledgeAcquired. Nếu chấp thuận, kiểm truyền thừa và tạo kế hoạch học; mỗi bước có bằng chứng và thời gian. AI không mở khóa tu vi. Quan hệ/karma chỉ biến đổi khi domain rule xác thực fact, cùng một lựa chọn có thể xuất phát từ nhiều tâm cảnh.

## Chọn vertical slice sau khi duyệt
Khởi đầu một vòng khép kín **nhu cầu → ý định → hành động → tiêu hao → sự kiện → thay đổi → nhận thức mới**. Chọn một bối cảnh nghề nghiệp hoặc gặp gỡ đã có dữ liệu. Chỉ sau khi A1–A4 được kiểm chứng mới nhân rộng sang nhóm hành động khác. Đây là phạm vi chất lượng, không phải cam kết số Action.

## Yêu cầu tích hợp module sau này
Action module cung cấp manifest, declarative contracts, SDK function refs, typed Node ports, runtime handlers đã đăng ký và migration plan; không chôn luật trong UI. Hub install/upgrade theo compatibility, trước khi kích hoạt phải validate và backup dữ liệu. World Runtime pin graph/version cho những action đang thực hiện. Node Editor export definition, Node Viewer trace execution thực; DDS Bridge xuất khai báo và evidence, không xuất source. Rollback module không tự đảo ngược lịch sử simulation; cần version/migration policy riêng.
