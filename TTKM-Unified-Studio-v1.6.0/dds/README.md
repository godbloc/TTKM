# TTKM DDS 2.1 — Knowledge Studio + Build Bridge
Baseline kỹ thuật: Architecture 2.0 Phase 4.1, Catalog SDK 2.0.0-alpha.3. Đây là gói **tài liệu khai báo** và trình đọc/phân tích HTML riêng; không có mã nguồn Engine, SDK, Platform hoặc thuật toán runtime. Tài liệu DDS mới ở trạng thái review; các spec gameplay ở draft/research.

## Mở trình đọc
1. Giải nén toàn bộ ZIP.
2. Cách không cần server: mở index.html bằng Chrome hoặc Edge, bấm **Mở thư mục**, chọn thư mục TTKM-DDS-v2.1 (chứa registry.json). Trình đọc chỉ truy cập file bạn chọn; chọn lại thư mục để nạp cập nhật.
3. Cách server localhost: chạy Start-Viewer.bat nếu có Node.js, hoặc từ thư mục gói chạy node viewer/serve.cjs 6992. Truy cập http://127.0.0.1:6992. Nếu trình duyệt mở trước server, tải lại trang. Port khác có thể truyền trực tiếp. Dừng Ctrl+C.
Không cần Internet, cài npm, API AI hoặc chạy Engine. Chỉ viewer/, bridge/, index.html và launcher chứa mã công cụ đọc/build; kho declaration không chứa implementation Engine/SDK.

## Cách sử dụng
- Sidebar: bố cục các Registry phân cấp; chọn nhóm để xem hồ sơ.
- Tìm kiếm: ID, tiêu đề, mô tả, kind; nút **Nội dung** đọc tất cả tài liệu một lần để lập chỉ mục (chỉ khi yêu cầu).
- Chọn tài liệu: Markdown có headings/table/list; JSON có view chuyên biệt cho function ports, type schema, lifecycle. Tab Raw xem đầy đủ dữ liệu. Pane Phân tích hiển thị nguồn, version, các reference, backlinks và transitive impact.
- Kiểm tra kho: kiểm tra file tồn tại, ID, tham chiếu, JSON parse, hash SHA256 nếu Web Crypto có sẵn, một số gate lifecycle. Không xác nhận schema nghiệp vụ đầy đủ, correctness hoặc runtime Engine.
- Xuất AI context: tài liệu hoặc nhóm đang chọn/lọc, có tùy chọn dependency kỹ thuật xuyên cấp và tham chiếu related. Tải Markdown để thêm vào Sources thủ công. Không gọi AI bên ngoài.
- Trình đọc chỉ đọc, không sửa nội dung gốc/ghi lên ổ. Sửa file trong editor chuyên dụng, cập nhật entry revision/sha256 và nạp lại. Không truyền dữ liệu ra ngoài máy.

## Cấu trúc
registry.json là root; mỗi module/category có registry.json. manifest.json khai báo baseline và số lượng tài liệu. Feature ID nối Research → Specification → Verification → Reference; records trong features/. SDK functions/type schemas nằm ở reference/sdk/, tách file theo category. Các refs nội bộ bằng ID và JSON Schema refs tương đối.
Đọc standards/lifecycle.md, standards/registry.md và decisions/direction.md trước khi phát triển. specifications/ và verification/ có template; chưa có spec gameplay được duyệt hoặc test runtime mới. canon/source-index.json tham chiếu nguồn gốc đã có trong Project, không sao chép nội dung kinh hoặc HTML thực thi.
Các bản Reference tách từ Catalog gốc chỉ là tài liệu, **không thay thế Catalog runtime**. Tên function/version, constraints, context và semantics nguyên bản; chỉ đổi đường dẫn $ref. Manifest release giữ hash nguồn. Phase 5/5.1 không nằm trong baseline này.

## Version 2.1 — DDS Build Bridge
Read bridge/README.md for integration and operational constraints. Original DDS template remains unchanged by Bridge. Use Start-Viewer.bat to see the active live snapshot, change report and status. New snapshot content is fetched automatically after the atomic pointer changes. Initial snapshot generated from the actual Phase 4.1 SDK exporter is included. To update it, run Build-Docs.bat or Watch-Docs.bat with your trusted extracted engine root; for a public Catalog file use Watch-Catalog.bat. To run from CLI, use node bridge/build.cjs --engine <path> or --catalog <path>, optionally --watch.


## Unified Studio 1.1 — Extension Catalog
Build Bridge 1.1 lấy riêng public extension catalog từ SDK plugin manager (khi dùng --engine với bundle hỗ trợ extension). Các declaration được sinh vào reference/extensions trong snapshot, tách package, function, rule và metadata. Catalog hash native không đổi; pointer có extensionCatalogHash độc lập. Research/spec/verification của extension nằm trong base registry. Không sao chép biểu thức/điều kiện thực thi. Khi dùng --catalog chỉ nhập catalog native, không xuất extension contract.


## Unified Studio 1.2 — World Event Engine
World Graph runtime điều phối sự kiện, queue, clock, state transaction và trace. Build Bridge 1.2 sinh World Node Catalog và registry reference/world theo contract hiện hành; Hub đối chiếu worldCatalogHash. Không đưa state, ledger, event payload hay byte source code vào DDS. Pre-design research, spec và evidence nằm trong base registry; formal approval/stabilization chưa hoàn tất.
