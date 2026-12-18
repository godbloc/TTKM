# Platform HTTP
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


## Phase 4.1

- GET /api/platform/templates?project=<id> : descriptor của 9 node và template built-in + project.
- POST /api/platform/template/save : {project,id,name,description,graph}
- GET /api/platform/media/list?project=<id>
- POST /api/platform/media/upload?project=<id>&name=<filename> : raw binary, Origin same-origin
- GET /api/platform/media/content?project=<id>&id=<sha256>
- POST /api/platform/run : truyền thêm project khi graph có MediaRef; saved runtime endpoint đã có project.

Mọi config, graph, media và template dùng storage Platform riêng. Không cần SDK/Engine Web server nếu dùng Platform standalone.
