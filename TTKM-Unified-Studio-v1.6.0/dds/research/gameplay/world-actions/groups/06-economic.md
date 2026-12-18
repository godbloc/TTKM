# 06. ECONOMIC ACTIONS

> Research draft · 0 World Action ID đã đăng ký/xác nhận trong registry chung tìm được; tổng thực tế toàn dự án chưa xác định. Số dưới đây là mã từ các nguồn đã kiểm tra, không phải số Action chuẩn hóa.

- Lựa chọn Lab có handler: **9**.
- Mã/nhãn/thao tác nguồn khác phân loại: **10**.
- Tổng tham chiếu nguồn của nhóm: **19** (không cộng thành tổng Action).
- Trạng thái: tất cả ở mức Lab/legacy/effect hoặc quản trị; mục đích ánh xạ là đề xuất.

| Nguồn : ID gốc | Tên tiếng Việt | Chức năng nguồn | Chủ thể → đối tượng | Trạng thái | Phụ thuộc | Ưu tiên dự kiến | Ánh xạ nghiên cứu |
|---|---|---|---|---|---|---|---|
| dialogue:hanh | Hành | Thanh toán ẩn danh tại quầy | người chơi Lab → chủ quầy, nghĩa vụ | LAB_SELECTABLE | WS-18,22 | P2/P6 | economy.pay(disclosure=anonymous) |
| dialogue:pay | Chi trả | Thanh toán có tên, cùng nhánh xử lý với hanh | người chơi Lab → chủ quầy, nghĩa vụ | LAB_SELECTABLE | WS-18,22 | P2/P6 | economy.pay(disclosure=named) |
| dialogue:dich | Dịch | Thỏa thuận đổi việc thanh toán lấy lời kể, chưa đã thanh toán | người chơi Lab → A Ninh, đề nghị | LAB_SELECTABLE | WS-15,22 | P6 | contract.offer(terms) |
| dialogue:cong | Cộng | Góp 6 lượng trong kịch bản Lab | người chơi Lab → vốn/vấn đề A Ninh | LAB_SELECTABLE | WS-18,22 | P2/P6 | economy.contribute(amount) |
| dialogue:credit | Bảo lãnh | Xin bảo lãnh; quầy có gate Tín, có thể từ chối | người chơi Lab → chủ quầy/obligation | LAB_SELECTABLE | WS-13,22 | P6 | contract.request-credit; accept thuộc đối tác |
| dialogue:repay | Trả nợ | Trả khoản bảo lãnh trong Lab | người chơi Lab → chủ quầy/debt | LAB_SELECTABLE | WS-18,22 | P6 | economy.pay(obligationRef) |
| economy:BUY | Mua | Giao dịch từ shop sang CHAR, kiểm giá, số dư, kho | nhân vật đại diện Lab → shop/lot | LAB_SELECTABLE | WS-16,18 | P2/P3 | economy.trade(direction=buy) |
| economy:SELL | Bán | Giao dịch từ CHAR sang shop, kiểm phí và số dư | nhân vật đại diện Lab → shop/lot | LAB_SELECTABLE | WS-16,18 | P2/P3 | economy.trade(direction=sell) |
| economy:SERVICE | Chi dịch vụ | Chi một mục dự toán vào ví SERVICE; chưa dịch vụ runtime | nhân vật đại diện Lab → service/counterparty | LAB_SELECTABLE | WS-18,22 | P2/P6 | economy.pay(serviceRef) |
| economy:OPEN | Mở vốn | Mở ví và cấp vốn ban đầu | quản trị Lab → ví nhân vật/tiệm | ADMIN_OR_SYSTEM | WS-02,18 | P2 | authorized issuance, không action nhân vật |
| economy:REWARD | Cấp thưởng | Phát tiền thủ công | quản trị Lab → ví nhân vật | ADMIN_OR_SYSTEM | WS-02,18 | P2 | source event, không reward từ lời kể |
| asset:MOVE | Chuyển stack | Chuyển lượng tài sản giữa kho, không di chuyển người | quản trị kho → lot và hai kho | DOMAIN_OP | WS-18 | P2 | economy.transfer(resource kind=stack) |
| asset:IDENTITY_MOVE | Chuyển Item Identity | Chuyển vật phẩm cá thể giữa kho | quản trị kho → item và hai kho | DOMAIN_OP | WS-18 | P2 | economy.transfer(resource kind=identity) |
| equipment.transfer:sale | Bán trao tay | Chuyển binh khí và số dư giữa hồ sơ legacy | quản trị/nhân vật đại diện → item/tài khoản | DOMAIN_VARIANT | WS-18,16 | P2/P3 | economy.trade, không tạo action trùng SELL |
| equipment:ADD_STOCK | Nhận kho hệ thống | Thêm item vào phiên RAM, chờ save | quản trị Lab → forge stock | LAB_CONTROL | WS-18 | P2 | admin allocation/reserve |
| equipment:CANCEL_STOCK | Hủy nhận kho | Hủy pending stock chưa save | quản trị Lab → pending item | LAB_CONTROL | WS-18 | P2 | release reservation, không action trùng |
| equipment:WALLET | Sửa ví | Gán tiền trong phiên Lab | quản trị Lab → ví | ADMIN_OR_SYSTEM | WS-18 | P2 | không mở action actor |
| spirit:FLIP_DEAL_OR_DECOY | Lật kèo / Ép giá / Nghi binh | Một selector tâm tính ghép nhiều mục tiêu kinh tế/chiến thuật | avatar mô phỏng → self/context | MIXED_EFFECT | WS-08,18,22 | P4 | tách thương lượng, breach, decoy |
| karma:Giao dịch | Giao dịch | Loại tương tác tính Lợi/Tín, không chuyển hàng/tiền | người tham dự phiên → quan hệ cặp | INTERACTION_LABEL | WS-10,18 | P3/P4 | trade committed event, không Action |

## Trùng lặp / phân biệt
pay/hanh cùng thanh toán khác disclosure; repay, service payment cùng họ pay nhưng obligation/service refs và settlement khác. BUY/SELL hai hướng cùng trade; sale legacy variant. MOVE vs IDENTITY_MOVE khác resource type. Giao dịch karma là nhãn kết quả.

## Khoảng trống cần nghiên cứu
Trade/transfer/payment, reserve stock, post demand/offer, accept terms, execute obligation, cancel offer. Reserve nội bộ không tự thành action; cần double-entry & owner ACL, no mint from actor.

Nguồn và hash xem audit-sources.md; các dependency WS là chỉ mục nghiên cứu v0.1, không xác nhận hệ thống đã triển khai.
