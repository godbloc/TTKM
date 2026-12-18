# TTKM Architecture 2.0 — Phase 3: SDK Function Registry

**SDK 2.0.0-alpha.3 · Registry contract 1.0.0 · Engine 7.0.0-alpha.2.2 (legacy 6.7.37)**

## 1. Phân tầng

~~~text
GAME PLATFORM (Node Editor / Graph Compiler / Game Runtime)
    | đọc descriptor, type schema, tạo node & wire, lập lịch DAG
    | gọi function ID + version + catalogHash + named inputs + context
SDK (@ttkm/sdk) — registry / schema / validation / execution / Lab / HTTP API
    | ánh xạ input có tên -> đối số Engine, trích xuất output
ENGINE (@ttkm/engine) — 30 public functions / công thức / VM độc lập
~~~

Engine giữ nguyên toàn bộ mã nguồn, hash và dữ liệu. Registry là tầng SDK; không đặt Node Editor hoặc graph scheduler vào Engine/SDK. 30 hàm public Engine đều được khai báo. Các API phụ thuộc DB, ghi nhân vật, forge, inventory, quest, assets và addon chưa đưa vào registry thực thi. Candidate-state là dữ liệu ứng viên; Platform hoặc authoritative backend phải kiểm tra và lưu chính thức theo quy trình riêng.

## 2. Mở Registry

Giải nén vào thư mục mới. Node.js >=22.13.0; không cần npm install. Stop SDK/Engine cũ trước nếu dùng cùng DB; backup dữ liệu. Windows double-click Start-SDK.bat. Linux/macOS dùng node start-sdk.cjs. Cấu hình hiện hữu tại %ProgramData%/TTKM-SDK/settings.json (schema 2) được giữ nguyên. Start rồi Open Function Registry. SDK game port mặc định 6970, nhưng app dùng cổng thực tế đã lưu, không dùng cổng Configuration Manager.

Ví dụ: http://127.0.0.1:6970/html/registry/.
- Duyệt, lọc, tìm 30 function.
- Xem ID/version/schema/ports, tạo state mẫu, Validate & Execute.
- Export Node Catalog; không phải Node Editor.
- Node Editor offline có thể import TTKM-node-catalog.json cùng thư mục tài liệu. Tạo lại bằng node architecture/phase3/export-catalog.cjs.

## 3. HTTP & local API

API v1 dùng envelope {ok:true,data} hoặc {ok:false,error,code,path} (code/path cho lỗi registry). Bảy route mới:

| Method | Path | Mục đích |
|---|---|---|
| GET | /api/v1/registry | Metadata, version và catalogHash |
| GET | /api/v1/functions | Danh sách; ?category=combat, hoặc ?id=ttkm.character.create |
| GET | /api/v1/schemas | Shared $defs |
| GET | /api/v1/node-catalog | Catalog đầy đủ để sinh node, gồm $defs, nodes, catalogHash |
| POST | /api/v1/validate | Kiểm tra cấu trúc, không gọi Engine |
| POST | /api/v1/execute | Thực thi một function |
| POST | /api/v1/execute-batch | {calls:[request,...]} — tối đa 8 lời gọi độc lập |

CORS giữ nguyên. Nếu Platform chạy cổng 6980 (ví dụ), thêm origin đúng như http://127.0.0.1:6980 vào conf/web.json allowedOrigins rồi restart SDK. Không bật wildcard, không expose server lên Internet. CORS không phải authentication. Body HTTP giới hạn 65536 byte như Phase 2.2; graph lớn hãy chia thành các lời gọi, chọn output cần thiết. HTTP execution vẫn chạy trên server loopback hiện tại. Local Node import không mở HTTP/DB, dùng cùng hợp đồng:

~~~js
const sdk = require('./packages/sdk');
const registry = sdk.registry();
const q = {
  functionId: 'ttkm.combat.resolveElementalDamage',
  functionVersion: 1,
  catalogHash: registry.catalogHash,
  context: { now: '0620-01-01T00:00:00.000Z', seed: 17 },
  inputs: { P: 100, A: 20, R: 10 },
  select: ['damage', 'reflect', 'absorbed']
};
console.log(sdk.validate(q));
console.log(sdk.execute(q).outputs);
~~~

Browser: nạp /html/sdk/ttkm.js; await TTKM.registry(), await TTKM['node-catalog'](), await TTKM.execute(q). Cấu hình baseURL bằng TTKM.create({baseURL:'http://127.0.0.1:6970/api/v1/'}) khi Platform khác origin. Node package không chạy trong browser; browser dùng HTTP. SDK 1.x wrapper cũ vẫn hoạt động với API version 6.7.37.

## 4. Contract cho Node Editor

- Catalog có format TTKM.sdk.registry, contractVersion, sdkVersion, engineVersion, engineHash, catalogHash, $defs, nodes. SHA-256 catalogHash định danh metadata/descriptor hiện hành; khi thay đổi contract hoặc binding phải cập nhật SDK version. Pin catalogHash và functionVersion trong graph; không tự động chạy graph pin bản khác.
- Mỗi node: ID namespace ổn định ttkm.<category>.<function>, integer version, title/description/category, engineFunction, effect, domainGuard, inputs, outputs, context, inputSchema, outputSchema và transport. ID không dùng tên hiển thị.
- Port: id, direction, label, typeId, schema, required, default nếu có, output pointer. Port IDs duy nhất trong mỗi phía. Required nếu không có default hoặc optional. $ref: "#/$defs/CharacterState" tham chiếu shared schema trong catalog. Port typeId ví dụ ttkm.type.CharacterState, ttkm.type.BaseStats, json.number; typeId là nhãn nominal/conservative, schema mới là ràng buộc chi tiết. Resolve ref từ $defs. Không tự ép kiểu number/string, không nối object chung vào CharacterState. Nối cổng trùng typeId là kiểm tra sơ bộ; Platform cần validate schema lúc resolve giá trị và xử lý optional/missing port. Schema sử dụng subset JSON Schema 2020-12 (type, enum, format, pattern, minimum, maximum, min/maxLength, min/maxItems, properties, required, additionalProperties, items, $ref, default). Catalog envelope không phải một JSON Schema cho toàn bộ dữ liệu; input/output schema dùng $defs của envelope.
- Tất cả node nhận context.now (UTC ISO có milliseconds), seed (uint32); node tạo nhân vật cần context.id (do Platform cấp). Default được tài liệu hóa, context không tự lấy đồng hồ/random hệ thống. Select tùy chọn để bỏ bớt output lớn; nếu không gửi, trả toàn bộ port. Output optional có thể không tồn tại (effectiveR khi cast=false). Output contract bao gồm cả required ports chưa được select. SDK không nhận callback JS, addonHook, tên hàm tùy ý hoặc eval.
- Effect read-only hoặc candidate-state; tất cả stateWrites:false. Candidate-state cần explicit commit ở tầng ứng dụng (ngoài Registry).
- Lỗi 400 INVALID_INPUT/INVALID_CONTEXT/INVALID_REQUEST, 404 FUNCTION_NOT_FOUND, 409 VERSION_MISMATCH/CATALOG_MISMATCH, 422 ENGINE_REJECTED (điều kiện nghiệp vụ), 413 INPUT_LIMIT, 500 OUTPUT_CONTRACT. Validate chỉ kiểm tra cấu trúc và vài ràng buộc chéo, không xác nhận tính hợp lệ của nhân vật hoặc điều kiện game.
- Execute-batch prevalidate input và không có liên kết output giữa calls. Không phải graph executor hay giao dịch DB. Graph compiler/editor chịu trách nhiệm topo sort, cycle, wire, required input, context.id riêng cho mỗi nhân vật, kiểm soát budget và lỗi.
- Shared schema chặt ở cổng primitive, CharacterInput, CharacterState (hình dạng state tối thiểu), BaseStats, RuntimeStats; catalog và object Engine phức tạp dùng cấu trúc mở/nominal nhằm giữ dữ liệu legacy, không hứa kiểm tra mọi field. Engine xác thực nghiệp vụ. TrialPool tạo TrialFighter synthetic không phải CharacterState; không nối thẳng vào trial (nhận nhân vật đầy đủ). SDK giới hạn pool 30 đấu thủ và trial 30 vòng. Không triển khai graph runtime, live session, commit, multiplayer hoặc cache catalog tự động.
- example-graph.json là ví dụ thiết kế (không phải runtime format chính thức) gồm create -> snapshot qua port state, thêm combat độc lập. example-consumer.cjs đọc chính catalog, kiểm tra typeId, chạy graph theo thứ tự mẫu bằng SDK. Không phải bộ lập lịch tổng quát.

## 5. Kiểm thử

node architecture/phase3/test-registry.cjs, node architecture/phase3/example-consumer.cjs, node architecture/phase2/test.cjs, node architecture/phase1/baseline.cjs, node app/tests/web-api.cjs. Windows có Run-Tests.bat.
Dữ liệu cũ, port, config được giữ nguyên. Engine/API baseline không bị thay đổi. Kiểm thử sử dụng dữ liệu mẫu và môi trường tạm, không đụng tới ProgramData thật. Chưa kiểm tra Windows hoặc trình duyệt đồ họa thực tế.
