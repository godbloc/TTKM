# TTKM Game Platform 1.0 — Architecture Phase 4

Phiên bản: **1.0.0-alpha.4** (bản đầu tiên của Game Platform). SDK 2.0.0-alpha.3 / Registry contract 1.0.0. Engine duy trì chính xác 7.0.0-alpha.2.2 (legacy data identity 6.7.37). Không đổi công thức, hash hay dữ liệu của Phase 3.

## 1. Chạy chương trình
- Cần Node.js >= 22.13.0, không cần npm install, không cần Internet.
- Giải nén vào thư mục mới, nhấn **Start-Platform.bat**. Hoặc chạy `node start-platform.cjs` trong thư mục root.
- Trình duyệt mở http://127.0.0.1:6980/ ; nếu không tự mở, vào URL in trên console.
- Nếu cổng 6980 bận: `node start-platform.cjs --port 6981`. Cổng mới được lưu. Cũng có Settings trong Platform (lưu rồi restart).
- Tắt bằng Ctrl+C ở cửa sổ server.
- Bản standalone Game Platform **không** có legacy Engine/SDK server, không cần ProgramData TTKM cũ. Bản architecture đầy đủ vẫn có Start-SDK.bat và start.bat như trước. Hai gói là lựa chọn thay thế, không cần chạy cả hai cùng lúc.

## 2. Tách tầng đúng chức năng

~~~text
Game Platform — packages/platform
  Node Editor / Project Store / Graph Compiler / Graph Runtime / Preview
                     |
                     v
SDK — packages/sdk
  Function Registry / Type Schema / Validate / Execute
                     |
                     v
Engine — packages/engine
  30 hàm toán học và thuật toán TTKM
~~~

Platform dùng local SDK package: đọc Catalog thật tại runtime và gọi SDK.execute; không gọi thẳng engine, không tạo server SDK phụ, không mở database Engine. Platform chạy độc lập trên loopback, cổng mặc định 6980. Mọi công thức tính toán vẫn ở Engine.

## 3. Node Editor
Hai graph mẫu trong project **TTKM Demo** được tạo khi kho project trống:
- Sát thương ngũ hành: Input/Constant → resolveElementalDamage → 3 Graph Output.
- Khởi tạo nhân vật: CharacterInput → create → snapshot → Get Field (HP) → Graph Output.

Mở graph từ Project Explorer. Tạo project và graph mới ở toolbar; có nhiều tab editor hoạt động trong các project. Kéo thả function từ Node Library (hoặc click để thêm), kéo tiêu đề node để di chuyển, kéo nền để pan và cuộn chuột để zoom. Nút Fit đưa toàn graph vào viewport. Nối bằng cách click output rồi input cùng typeId, hoặc kéo từ output tới input; click đường nối rồi Delete, hoặc dùng Inspector để ngắt/xóa. Node hỗ trợ Undo/Redo; Ctrl+S để lưu (trừ khi đang nhập trong trường chỉnh sửa). Inspector có nút Áp dụng cho literal, tên, default, contextId. Nếu cổng chưa kết nối mà có mặc định, validator dùng default SDK hoặc literal; wire ưu tiên giá trị truyền vào. Khi chạy, node đã chạy và lỗi được đánh dấu; Trace cho xem output từng node.

Node Library tự sinh 30 function từ Registry. 4 node do Platform sở hữu:
| Node | Mục đích |
| --- | --- |
| Graph Input | Tham số đầu vào, có default tùy chọn |
| Constant | Literal JSON có kiểu |
| Get Field | Trích field trực tiếp được khai báo trong schema object |
| Graph Output | Kết quả named trả cho game |

Type ID khớp chính xác giữa hai cổng (không auto cast). Type nominal có cùng ID nhưng schema cụ thể vẫn phải kiểm tra khi có giá trị thực. Get Field chỉ hỗ trợ trường trực tiếp khai báo; không cho chạy mã tùy ý. Input chỉ có một nguồn. Output có thể fan-out.

## 4. Graph contract 1.0
Định dạng `TTKM.platform.graph`, graphVersion 1, id/name, catalogHash, context, nodes/edges. SDK nodes lưu functionId và functionVersion, inputs literal và tọa độ. Platform nodes lưu kind, typeId và cấu hình; wires lưu node/port theo hai đầu. Hai mẫu JSON trong architecture/phase4/examples/ có thể import qua toolbar. Import tạo bản sao với ID mới; không ghi đè và không tự migrate catalog không khớp. Save giữ revision hash để chặn ghi đè khi file đã được thay đổi.

Compiler: kiểm tra shape, ID, version, catalog pinning, context, typeId, input bắt buộc, duplicate edges/ports, phát hiện cycle, sắp thứ tự topo. Graph lưu được khi đang xây dựng chưa hợp lệ; run yêu cầu graph hợp lệ và tối thiểu một Graph Output. Chạy tất cả node theo DAG, kể cả node không nối tới output (có thể dùng để inspect). Không có control-flow loop, branch, custom JS hay async scheduler trong bản này. Tối đa 64 node, 256 edge, graph 1 MiB, kết quả tích lũy 8 MiB. Server xử lý JSON tối đa 2 MiB và chỉ phục vụ loopback/same-origin.

Context explicit time UTC ISO có milliseconds, seed uint32, base character ID. Mỗi node tạo nhân vật dùng contextId riêng hoặc baseID:nodeID để đảm bảo nhân vật phân biệt, không tự phát sinh thời gian/seed trong run. Mỗi lần run cùng tham số/context tương ứng kết quả tính bất biến. Candidate state là dữ liệu thử nghiệm, không tự commit vào DB.

## 5. Runtime Preview và tích hợp HTML game
Lưu graph hợp lệ rồi nhấn **Preview**. Trang Runtime Preview hiển thị tham số Graph Input, cho thử giá trị và chạy **saved graph** với Graph Output làm kết quả. Preview có request code mẫu.

HTTP (same-origin, không mở CORS):
- GET /api/platform/catalog — live SDK catalog.
- GET /api/platform/projects, /api/platform/graphs?project=..., /api/platform/graph?project=...&id=... — dữ liệu dự án.
- POST /api/platform/project/create, /api/platform/graph/save — quản lý project/graph.
- POST /api/platform/compile — {graph}, trả valid/issues/order/inputs/outputs.
- POST /api/platform/run — {graph,parameters,context?}, thực thi bản nháp, debug trace.
- POST /api/runtime/graph/run — {project,id,parameters,context?}, chạy graph đã lưu; trace không kèm mọi kết quả trong node.
- GET /api/platform/info; POST /api/platform/settings.
- Request POST từ web phải có origin khớp server loopback; CLI test dùng Origin chính xác.
- Response {ok:true,data} hoặc {ok:false,code,error,detail?}.

Local Node.js (không HTTP; server game riêng có thể dùng):
~~~js
const platform = require('./packages/platform');
const graph = require('./architecture/phase4/examples/elemental-damage.ttkm.graph.json');
const {valid, issues} = platform.compile(graph);
if (!valid) throw Error(JSON.stringify(issues));
const result = platform.run(graph, {power:150});
console.log(result.outputs.damage);
~~~
Khi tích hợp game riêng, gọi local package trong backend hoặc thiết kế reverse proxy cùng origin của game. Không mở Platform loopback ra Internet. Preview là bản chạy thử interface logic chứ chưa phải editor scene/map/assets, animation, multiplayer, game packaging hay authoritative save. Graph chỉ chứa dữ liệu tính toán; game tự quản lý hình ảnh, nhân vật thật, save game.

## 6. Storage độc lập
Windows: %ProgramData%\TTKM-Platform\settings.json và projects\<project-id>\graphs\<graph-id>.json.
Linux/macOS: $XDG_DATA_HOME/TTKM-Platform hoặc ~/.local/share/TTKM-Platform.
TTKM_PLATFORM_ROOT chỉ dùng để tùy chỉnh đường dẫn rõ ràng hoặc test. Port mặc định 6980 khác SDK mặc định 6970, không thay đổi SDK settings hoặc dữ liệu cũ.
Tự tạo kho nếu thiếu; không tạo DB Engine, không copy seed data, không xóa project. Sao lưu thư mục TTKM-Platform để giữ graph. Mở graph nhiều cửa sổ dùng revision check; Save As khi xung đột.

## 7. Kiểm thử
node architecture/phase4/test-platform.cjs
node architecture/phase4/test-http.cjs
Windows: architecture/phase4/Run-Tests.bat
Phase 3 registry, baseline Engine và API legacy cũng được chạy lại trong bản full.
Lưu ý: môi trường kiểm thử Linux không có binary Chromium cục bộ; cloud browser không truy cập được localhost server, nên chưa xác nhận trực tiếp kéo thả / hiển thị bằng browser hoặc Windows thật. Đã kiểm thử hiệu lực compiler, runtime, HTTP, persistence và syntax JavaScript.

## Phase 4.1 — Game Content Node Templates
Bổ sung 9 native game data nodes, 6 workflow template, template riêng theo project, Media Library, preview hồ sơ/item/inventory và xuất kết quả JSON. Xem TEMPLATE-README.md để biết cách dùng và giới hạn.
