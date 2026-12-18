# TTKM Architecture 2.0 — Phase 3

Bản phân phối SDK cho HTML, giữ nguyên Engine, API v1, dữ liệu seed, các công cụ và kiểm thử nguồn. Không dùng công thức mô phỏng của SDK preview cũ. Engine hash: `076ba2ae9cc328908ee9c3a8fe60f3f0140e89a4088613d72733bcebad93713f`.

## Chạy
Node.js >=22.13.0. Windows: Start-SDK.bat; Linux/macOS: `node start-sdk.cjs`. Configuration Manager mở ở cổng localhost động; port game mặc định 6970, giữ giá trị đã lưu. Chọn Existing TTKM Data để mở dữ liệu cũ, hoặc Isolated SDK Data để dùng kho riêng. Dừng server cũ và sao lưu trước khi sử dụng database hiện hữu. Nhấn Start rồi Open SDK Studio. Không cần npm install. Không mở HTML bằng file://. Dừng bằng Stop hoặc Ctrl+C.

## Tích hợp
Đặt game trong html/<game>/index.html. Dùng:
```html
<script src="../sdk/ttkm.js"></script>
<script src="../sdk/game-sdk.js"></script>
<script>
(async()=>{
 const sdk=TTKMGameSDK.create();
 await sdk.connect();
 const stats=await sdk.api.calculate({birthDate:'2000-01-01',gender:'nam',level:24,layer:10});
 const skills=await sdk.catalog('skills');
 console.log(stats.growth.stats,skills);
})();
</script>
```
SDK gốc TTKM vẫn giữ nguyên. Wrapper bổ sung connect (kiểm tra version), catalog (phân trang), previewCharacter(input,options), trial(left,right,options), saveLocal(key,value), loadLocal(key). SaveLocal chỉ lưu dữ liệu trình duyệt có version/hash, không phải hồ sơ nhân vật chính thức. Không tương thích trực tiếp dispatch/query/save cũ.

## API public
GET info, pages, assets, skills, cultivation, tuong, koan, npcs. Catalog có q, offset, limit 1–100. POST calculate, character, trial, score, matrix, roll, judge. Envelope {ok,data} hoặc {ok:false,error}. SDK gốc trả data. Character và trial là preview, không ghi nhân vật. Trial nhận hai descriptor input/options, seed uint32, maxRounds 1–30. Matrix 4x4, 19 Cục; roll và judge dùng seed chuỗi. Xem /api/v1/info cho payload mẫu thực tế. Body tối đa 65536 byte. Server bind loopback; CORS mặc định cho https://ttkm.xnest.info và local origin cùng port. Không coi CORS là authentication; không public toàn bộ server lên Internet.

## Phân tầng
HTML game -> SDK client -> /api/v1 -> core/web-api.cjs -> engine.cjs (VM legacy) / character-engine / assets -> dữ liệu. Các module karma, incarnation, equipment, forge, effects, awakening, dialogue, narrative, atlas, addons, database là nghiệp vụ server; chưa được công bố toàn bộ trong API v1. Không gọi API quản trị để giả lập gameplay production. Tượng, Công pháp, Công án và Võ học có catalog riêng; không xác nhận tính nguyên bản lịch sử của kinh văn.

## Kiểm thử thực tế
Node 22.16.0: `node app/tests/web-api.cjs` PASS 15 endpoints, 85 assets, 96 skills, 60 tượng, 60 công pháp, 30 công án, 0 NPC approved trên kho test mới, 95 Cục, CORS, giới hạn đầu vào, preview không ghi draft, HTML link/script checks. `node app/tests/game-sdk.cjs` PASS wrapper mock, pagination, local save. Chưa chạy toàn bộ suite, chưa kiểm tra trình duyệt đồ họa, chưa có authoritative gameplay session/inventory/save/multiplayer. Studio mới là lab tích hợp, không phải game RPG hoàn chỉnh. Game Kỳ Cục gốc giữ nguyên.

## SDK 1.0.2
Run Start-SDK.bat. Configuration opens on a dynamic loopback port; click Start. Settings and data are stored in ProgramData/TTKM-SDK (Linux: XDG_DATA_HOME). Save then Restart to apply port. Old sdk-runtime is not migrated. Do not run app/server.cjs directly. Windows ProgramData requires write permission.

## Phase 2.2
Xem architecture/phase2.2/README.md. Engine canonical source packages/engine/algorithms. Hash baseline compact. Data và API v1 không đổi.


## Phase 3 — SDK Function Registry
SDK package @ttkm/sdk 2.0.0-alpha.3, Node contract 1.0.0. Engine package 7.0.0-alpha.2.2 không đổi. Sau Start, nhấn Open Function Registry hoặc truy cập /html/registry/ trên cổng game SDK đã cấu hình. Tải catalog JSON, tra cứu cổng và thử execute. Tài liệu tích hợp: architecture/phase3/README.md; mẫu catalog/graph và test cùng thư mục. Các route legacy/API v1 vẫn giữ nguyên; registry không lưu nhân vật.

## Phase 4 — Game Platform 1.0
Chạy Start-Platform.bat (port 6980 mặc định, cấu hình và project riêng trong ProgramData/TTKM-Platform). Platform đọc trực tiếp SDK Function Registry, không đổi Engine hoặc SDK. Xem PLATFORM-README.md để biết cách sử dụng Node Editor, graph runtime, project storage và giới hạn.
