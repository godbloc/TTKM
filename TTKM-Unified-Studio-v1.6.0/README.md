# TTKM Unified Studio 1.6.0 — World Runtime Service / Game Platform / SDK / DDS

Bộ phát triển tích hợp localhost cho THÔI BỐI TÂM KINH. Dựa trên Architecture 2.0 Phase 4.1 (Engine 7.0.0-alpha.2.2, SDK 2.0.0-alpha.3) và DDS 2.1, nâng Build Bridge lên 1.2. Hub là Admin Dashboard quản lý process, Project Data và Backup/Restore; v1.2 thêm World Event Engine bên cạnh Extension API và adapter, không thay các thuật toán Engine gốc hay catalog SDK native. Phase 5/5.1 không thuộc bundle này.


## Mới trong 1.6.0 — World Runtime application server

- Hub khởi động World trước SDK và Platform. World có process, health và kho dữ liệu riêng: mặc định **%ProgramData%\TTKM-World\world.sqlite** trên Windows; kho Linux tương ứng XDG. Không nằm trong ZIP hay thư mục Platform. Hub hiện đường dẫn và sinh link Client từ config.
- **Game Platform** thiết kế World Graph (luật, lịch, event) và World Building (địa phương, nhân vật, công trình, đối tượng, tài sản, tổ chức, tài nguyên). Commit chỉ ghi vào project design; Deploy mới kích hoạt dữ liệu trong World; export có revision, không ghi đè entity đang sống.
- **World Runtime** gọi Engine/SDK native, lập lịch, ghi Tick, Queue, Entity, graph Ledger, Domain Event và session/player vào SQLite. Stop Platform không dừng World. Hub có Start/Stop World; đóng toàn bộ Hub lưu commit rồi tự tiếp tục world đang có desired-running khi mở lại. Không bù thời gian offline.
- **Player Client** tại cổng World: chọn world/địa điểm, đặt tên, ngày sinh, giới tính, tạo nhân vật bằng SDK và nhập thế; danh phận từ location definition. Hồ sơ và sự kiện nhập thế lưu trực tiếp tại World, không phải Engine draft. Mỗi trình duyệt có một phiên local; giữ trình duyệt/phiên cũ để truy cập nhân vật. Chưa hỗ trợ tài khoản/multiplayer công khai.

### Quy trình demo từng bước (không dùng dữ liệu chính)
1. Start-TTKM.bat → Hub → World Runtime Sẵn sàng.
2. Game Platform → World Node Editor → chọn project → nạp demo → compile → lưu draft → Deploy. Graph đã deploy là bất biến, tránh dùng ID World đang sống; nếu đã tồn tại hãy chọn world khác hoặc dùng bản cũ.
3. World Building → chọn project và World đã deploy → Nạp mẫu → kiểm tra JSON → Commit → Deploy. Có 6 mẫu entity minh họa (địa điểm Lưu Ly, quán, NPC, lương, rương, kiếm). Lần deploy cùng revision là no-op. Đây không phải dữ liệu gameplay chính thức.
4. World Node Viewer → Run/Start (chọn interval); quan sát Tick và ledger. Hub → Player Client → nhập tên và thông tin → chọn Lưu Ly → Tạo & Nhập thế. Route character.enter-world trong demo chạy ở tick kế tiếp, thấy trace trong Viewer. Entity mới và domain event xem trong World Building.
5. Hub → Stop Platform; Client tiếp tục nhìn thấy clock. Start Platform để chỉnh thiết kế và xem lại. Tắt/khởi động lại Hub, nhân vật và đồng hồ được giữ. Nhấn Pause trong Viewer nếu muốn dừng simulation qua restart.

### Chuyển data cũ & backup
- Không tự di chuyển world JSON cũ. World Building có danh sách Legacy và nút Import runtime; import explicit (cùng project, cùng catalog, chưa có ID) lưu state/tick/ledger/queue vào SQLite mới, để nguyên file JSON. Không cần chạy server cũ song song.
- Backup V2 đóng writers, checkpoint SQLite và nén World store cùng Engine/Platform/plugin. Restore tạo bộ root mới trong kho backup, lưu binding. V1 vẫn đọc được nhưng không chứa World SQLite: giữ World đang có, nhập legacy nếu cần. Sao lưu cả Publisher module registry riêng như trước.
- Không chạy bản cũ và mới đồng thời trên cùng dữ liệu. World schema v1; không thay thuật toán Engine/SDK. Địa điểm, danh phận mẫu chưa phải NPC tự mô phỏng nghiệp lực/Chân–Vọng. Graph vẫn chủ yếu scalar; chưa có cơ chế migration live, public authentication, load test hay Windows test thực tế.
- Xem DDS research/specification/verification world-runtime-service để AI nắm đúng contract.

## 1. Cài đặt và chạy (Windows)

1. Giải nén toàn bộ thư mục TTKM-Unified-Studio-v1.6.0 vào vị trí có quyền ghi (ví dụ D:\TTKM\Unified-Studio). Không chạy BAT trong ZIP.
2. Cần Node.js >= 22.13.0, khuyến nghị Node.js LTS phù hợp; kiểm tra `node -v`. Không cần npm install, server ngoài, Internet lúc chạy hoặc quyền Administrator. Python chỉ dùng cho bài smoke test tùy chọn.
3. Đóng phiên Engine/Platform/DDS cũ đang chiếm các cổng mặc định. Nhấp **Start-TTKM.bat**. Giữ cửa sổ console mở. Hub sẽ mở browser; nếu không, truy cập http://127.0.0.1:6990/.
4. Chờ từng phân hệ báo Sẵn sàng. Nhấn các liên kết ngay trên Hub để mở Engine Studio, SDK Registry, **Plugin / Addon Studio**, World Node Editor, Runtime Node Viewer, Node Editor hoặc Knowledge Studio. Không cần chạy các BAT nằm trong engine/ hoặc dds/ riêng nữa.
5. Khi hoàn tất: nhấn **Dừng hệ thống** trên Hub hoặc chạy Stop-TTKM.bat, chờ console báo kết thúc. Không tắt bằng Task Manager khi đang build/lưu.

| Phân hệ | URL mặc định |
|---|---|
| World Runtime / Player Client | http://127.0.0.1:6991/client.html |
| World Building Editor | http://127.0.0.1:6980/world-building.html |
| Unified Hub | http://127.0.0.1:6990/ |
| Engine/SDK Workspace | http://127.0.0.1:6970/ |
| Public SDK registry | http://127.0.0.1:6970/html/registry/ |
| Plugin / Addon Studio | http://127.0.0.1:6970/html/extensions/ |
| World Node Editor | http://127.0.0.1:6980/world-editor.html |
| Runtime Node Viewer | http://127.0.0.1:6980/world-viewer.html |
| Game Platform / Node Editor | http://127.0.0.1:6980/ |
| DDS Knowledge Studio | http://127.0.0.1:6992/ |

Tất cả URL và cổng lấy từ bundle.config.json; nếu đổi cấu hình, dừng bundle trước rồi khởi động lại. Cổng phải khác nhau, >=1024. Hub từ chối khởi động nếu có cổng bị chiếm. Các server chỉ bind loopback; không thiết kế để mở port ra LAN/Internet. Trên Linux/macOS có Node tương thích có thể chạy `node hub/start.cjs --no-browser`, dừng bằng `node hub/stop.cjs`.

## 2. Cấu trúc bundle

```text
TTKM-Unified-Studio-v1.5.0/
  Start-TTKM.bat             Khởi động toàn hệ thống
  Stop-TTKM.bat              Dừng phiên đúng của bundle
  Build-Docs.bat             Build riêng khi Hub đã dừng
  bundle.config.json         Cấu hình ports, tự đồng bộ
  bundle.manifest.json       Nguồn gốc package
  engine/                   Bản Engine + SDK + Game Platform nguyên bản
    packages/engine/
    packages/sdk/
    packages/platform/
    architecture/
    app/
  dds/                      Kho tri thức DDS 2.1 + Viewer
    registry.json           Mục lục gốc; các registry phân cấp
    canon/ research/ specifications/ verification/
    reference/ features/ decisions/ standards/ releases/
    bridge/                Export/validate/generate/publish
    bridge-data/
      current.json         Con trỏ tới snapshot hiện hành
      snapshots/           Snapshot khai báo theo release ID
      status.json          Kết quả build mới nhất
  hub/                      Supervisor, HTML dashboard, kiểm thử
  workspace-data/           Tự tạo lúc chạy; dữ liệu riêng của bundle
    engine/                 Kho dữ liệu Engine
    platform/               Dữ liệu dự án/graph/content/media
    logs/                   Nhật ký
    run/                    Session lock và settings chạy
```

Engine chạy bản seed của nó và lưu các domain khi ghi theo cơ chế lazy persistence nguyên bản. Mặc định bundle không tự nhập kho TTKM ở ProgramData. Dùng Admin Dashboard > Project Data > Browse > Apply & Reload; Engine ghi và có thể migration tự nhiên trên kho được chọn. Dùng Backup / Restore để nén hai data root và registry plugin sang một packet .ttkm.gz có SHA-256; không sao chép DB đang mở. Đọc DATA-BINDING.md. Sao lưu dds/ nếu có chỉnh research/spec hoặc cần lưu lịch sử snapshot. Không copy runtime lock sang phiên khác. Cất riêng bundle code và dữ liệu có giá trị.

## 3. Chu trình sửa Engine/SDK → cập nhật DDS

1. Đọc research và specification trước khi sửa logic. Làm việc trong `engine/packages/engine/` hoặc `engine/packages/sdk/`; cập nhật descriptor, contract version/schema, version hàm và test phù hợp. Không chỉnh file reference sinh tự động như là cách cập nhật API.
2. Khi Hub đang chạy và chế độ tự đồng bộ BẬT, Hub fingerprint nội dung hai thư mục chính và plugins/ mỗi giây; chờ thay đổi ổn định ít nhất 1.8 giây.
3. Hub gọi `node dds/bridge/build.cjs --engine <engine-root>` bằng đường dẫn nội bộ. Bridge xuất Catalog qua exporter Phase 3 gốc, kiểm tra ID, hash/schema reference, tạo các khai báo/public contract phân tách theo registry.
4. Bridge chuẩn bị snapshot rồi cập nhật con trỏ current.json khi hợp lệ. Snapshot cũ được giữ; nếu build lỗi, snapshot thành công trước đó vẫn hiện hành. Nếu input giống hệt thì no-op. Hub báo trạng thái, hash, versions và log. DDS Knowledge Studio qua localhost tự nạp snapshot mới.
5. Runtime hiện hành không hot-reload. Sau khi lưu graph/công việc và chạy test, dùng **Khởi động lại Runtime** trên Hub để nạp Engine/SDK và Platform mới. Đối chiếu Catalog hash; match không chứng minh tính đúng đắn của thuật toán hay tính tương thích toàn bộ dữ liệu. Nếu code thay đổi mà public descriptors không đổi, catalog có thể vẫn khớp, nhưng sourceDrift báo cần review.
6. Chỉ sau khi kiểm thử và review mới cập nhật verification/reference chính thức; Build Bridge không tự duyệt thiết kế, không tự viết research, không tự chạy toàn bộ test. Không coi snapshot kỹ thuật là gameplay đã ổn định.

### Sửa tài liệu nghiệp vụ không sửa code

Research/spec/decision/verification giữ nguyên vai trò tài liệu biên soạn thủ công. Xem dds/standards/lifecycle.md và dds/standards/registry.md. Sửa file nguồn DDS và cập nhật revision, sha256, ID/tham chiếu theo registry; sau đó dùng nút **Build tài liệu** để publish manual base cùng contract. Watch của Hub dành cho packages/engine, packages/sdk và plugins/; thay đổi tài liệu thủ công cần chủ động build. Trình đọc không sửa các file. Không chỉnh bridge-data/snapshots trực tiếp. Dùng chức năng xuất AI context trong DDS để đưa nhóm tài liệu và dependency cần thiết cho AI; đưa vào ChatGPT Sources vẫn là thao tác thủ công, bundle không dùng tài khoản/API bên ngoài.

### Build thủ công

- Khi Hub chạy: bấm Build tài liệu. Nếu đang build, chờ hoàn tất.
- Khi dừng: dùng Build-Docs.bat hoặc `node dds/bridge/build.cjs --engine engine` ở thư mục bundle. Không mở Hub trong lúc build ngoài đang chạy.
- Có thể tắt chế độ tự đồng bộ tại Hub trong thời gian refactor. Để lưu cấu hình mặc định cho lần chạy kế tiếp dừng Hub rồi sửa autoBuildDocs trong bundle.config.json.

## 4. Quản lý trạng thái và lỗi

- **Sẵn sàng** đối với runtime nghĩa là health API trả dữ liệu đúng định dạng; không phải đã kiểm thử hết tính năng.
- **Catalog không khớp / mã nguồn đã đổi:** kiểm tra build và restart Runtime sau khi lưu việc đang làm.
- **Build lỗi:** đọc log Bridge; sửa SDK/registry; bấm Build tài liệu lại. Nếu format/contract không tương thích với Bridge 1.0, cần adapter mới, không tự đoán cấu trúc.
- **Cổng bị chiếm:** đóng đúng phiên cũ hoặc sửa bundle.config.json khi đã dừng.
- **Lock còn lại (1.3.1):** Start-TTKM tự kiểm PID, hostname và cổng của phiên cũ trước khi thu hồi khóa sót cục bộ. Nếu còn tiến trình/không xác định được chủ khóa, giữ nguyên khóa và báo lỗi. Chạy Check-Locks.bat để xem PID, bundle, host, cổng. Không xóa storage.json hay database. Xem DATA-BINDING.md.
- **Mở browser không tự động:** nhập URL Hub trên Edge/Chrome. Chỉ dùng file:// cho chế độ đọc DDS độc lập không đồng bộ tự động.
- Logs ở workspace-data/logs. Làm việc cục bộ, tránh chứa dữ liệu nhạy cảm khi gửi log ra ngoài.

## 5. Nâng cấp có kiểm soát

Bundle này cố định Phase 4.1 theo nguồn Project hiện có. Không thay nguyên thư mục engine bằng bản bất kỳ rồi giả định mọi thứ tương thích: supervisor dùng API Phase 4.1, SDK exporter Phase 3, và bridge contract 1.0.0. Nâng cấp Phase 5/5.1 cần kiểm tra exporter, endpoints, catalog hash, registry Visual/Authoring, tương thích dữ liệu và test trước khi chuyển dữ liệu. Cài bản mới vào thư mục riêng, giữ bản sao và migration có kiểm chứng.

## 6. Kiểm tra

Xem hub/QA.md về kiểm thử nền 1.0 và hub/QA-extensions.md về kiểm thử mới của 1.1, giới hạn, và cách chạy smoke test trên bản sao thử nghiệm. Engine/SDK giữ nguyên bộ test gốc. Không bao giờ chạy smoke test trên bundle có dữ liệu đang sử dụng.

## 7. Plugin / Addon Studio (mới v1.1)

Từ Hub mở card Engine / SDK → Plugin / Addon Studio. Có thể chọn file JSON và cài package, bật/tắt, chọn function hoặc event để kiểm thử, xem hoặc tải public catalog. Hai package minh họa market + shortage bật sẵn; đây không phải gameplay đã duyệt. Module chỉ tính toán và đề xuất dữ liệu, không ghi vào world/character database. Đọc engine/plugins/README.md để tự phát triển plugin. 

Engine interpreter tại packages/engine/extensions.cjs, SDK quản lý tại packages/sdk/extensions.cjs, plugin storage tại engine/plugins/. Extension Catalog có hash riêng, không làm thay đổi hash 30 hàm SDK native. Hub tự build DDS khi package/selection thay đổi, hiển thị độ khớp của Extension Catalog. DDS có các registry mới theo package cùng contract của function / rule, không xuất expression/when triển khai. Nếu chỉ bật/tắt package dữ liệu, runtime đọc selection đã xác minh tại invocation, không cần restart. Sửa mã interpreter/SDK vẫn cần restart runtime sau kiểm thử.
 
**Cập nhật v1.2:** World Graph mode hỗ trợ extension nodes và Addon Dispatch theo tick; legacy pure SDK Graph không thay đổi. Không có nạp module JavaScript tùy ý, không có migration state, và chưa có gọi SDK native từ trong DSL. TBHX giữ nguyên. Plugin configuration cần sao lưu engine/plugins/ cùng workspace-data riêng.

## 8. World Event Engine (mới v1.2)

World Event Engine 1.0.0-alpha.1 là lớp điều phối của World Runtime mới: logical tick, scheduler, hàng đợi sự kiện, graph định tuyến theo topic, node SDK/Plugin/Addon, guard điều kiện, state transaction và causal ledger. World Node Editor là nơi thiết kế/deploy, Runtime Node Viewer chỉ quan sát graph đã pin và trace thật. Native SDK graphs do người dùng tạo được sử dụng qua node Authored SDK Graph. Khi graph hoặc catalog đổi, phải review/rebind draft và deploy ID mới; không ghi đè thế giới đang chạy.

Chạy **Start-TTKM.bat** → World Node Editor → Nạp demo → Kiểm tra graph → Lưu draft → Deploy → Step 1 tick hai lần → Mở Node Viewer. Đọc engine/packages/world/README.md để hiểu cách tạo node, schedule, event, state, commit và rollback. Demo dùng dữ liệu minh họa không phải nghiệp luật/kinh tế chính thức. Từ 1.6.0: chỉ design nằm tại Platform, runtime nằm trong kho World SQLite riêng.

Giới hạn pilot 1.6.0: scalar graph state/event; runtime snapshot và trace mỗi tick 16 MiB, ledger SQLite độc lập; một host. Runner đang chạy tự tiếp tục sau restart (không bù thời gian offline). Legacy SDK preview vẫn là công cụ thuần; không tự động nhập DB cũ. Kiểm thử kỹ thuật tại hub/QA-world.md.

## 9. Admin Dashboard / Project Data (v1.4.1)

Hub là nơi duy nhất điều phối đường dẫn data khi bundle chạy. Mở http://127.0.0.1:6990/ → **Project Data** → Browse thư mục trên máy server → **Apply & Reload**. Không phải chạy Configure-Data.bat. Hub dừng hai Runtime, kiểm tra dữ liệu, lưu profile độc lập và tự nạp lại. Đường dẫn mất kết nối chỉ chặn Runtime, không chặn Admin Dashboard.

**Backup / Restore**: chọn kho lưu trữ một lần (hoặc dùng kho mặc định), nhập tên và Tạo Backup. Hub sinh file .ttkm.gz, danh sách và URL download. Chọn bản có sẵn hoặc Import tệp rồi Restore & Reload; Hub tự sinh thư mục restored và liên kết dữ liệu mới. Không nhập server file path/restore path. Chi tiết tại DATA-BINDING.md; QA tại hub/QA-repository.md. Quản trị localhost, không mở trực tiếp ra Internet.

## 10. OS Lock Recovery — v1.4.1
Không còn phụ thuộc file .lock tồn tại, PID cũ, timestamp hoặc guard recovery. SQLite lease dành riêng giữ quyền ghi bằng cơ chế khóa của hệ điều hành, tự giải phóng khi process kết thúc bất thường. File lease có thể còn trên ổ, không chặn startup; không xóa nó trong lúc chạy. Hub, child writer, data root, DDS build và registry được bảo vệ. Marker cũ đúng tên được dọn sau khi có lease; không xóa file DB, .tmp, .stage hoặc thư mục dữ liệu. Xem DATA-BINDING.md và hub/QA-os-lock.md.

**Trước khi nâng cấp:** dừng mọi bản cũ và dịch vụ standalone. Bản cũ không tham gia OS lease mới. Chỉ dùng ổ đĩa cục bộ. Giữ dữ liệu isolated và plugin tùy chỉnh bằng backup/restore hoặc chuyển dữ liệu khi đã dừng. Không reset profile.

## 11. TTKM Publisher / Game Data Event Platform (1.5.0)

Mở Hub → Module Manager. Bản 1.6.0 tự đăng ký bốn frontend: World Node Editor, World Node Viewer, Data & Event Simulation Lab và World Building Editor. Không đổi giao diện Hub cũ; thêm panel quản trị. Import gói .ttkm-module.zip từ nguồn tin cậy, chọn release và Activate, sau đó mở lại module. Disable editor/viewer quay về giao diện gốc tích hợp; Rollback quay về lựa chọn trước. Các phiên bản UI giữ độc lập với code Engine/SDK/World. Open từ Hub để mở phiên bản active; tab cũ vẫn pin file asset của phiên bản cũ (lưu draft trước khi reload). Không tự đổi runtime đang chạy.

Build module: `node publisher/build-module.cjs publisher/sources/node-editor-ux my-update.ttkm-module.zip`. Builder đọc SDK public catalog, ghim contract chính xác và tạo ZIP có manifest/SHA-256. Gói mẫu Node Editor 1.1.0 có tìm node, focus canvas và phím tắt; cài riêng, không nằm trong mặc định active. Các module frontend được tin cậy như UI Platform mặc định, không có sandbox mã JS hoặc cài mã server.

Simulation Lab: nạp demo hoặc draft, chỉnh graph/state/schedule/event, chọn seed/tick; Run A/B và đọc timeline, causal ledger, state, queue, export JSON. Worker chạy cùng World Engine trên state mới trong RAM, không gọi WorldStore hoặc ghi dữ liệu deploy. Đầu vào 1–24 tick, tối đa 16 event thêm; chỉ một worker tại một thời điểm, giới hạn 12 giây / 128 MiB heap. Đây là pilot quản trị/logic, không phải hoàn thiện gameplay NPC/kinh tế/nhân quả.

Kho publisher nằm cạnh profile storage.json, không nằm trong gameplay backup V1/V2. Export từng package hoặc sao lưu thư mục publisher cùng registry khi mọi dịch vụ đã dừng để chuyển máy. Trên bundle mới, profile existing đọc lại; dữ liệu isolated cần backup/restore hoặc bind dữ liệu cũ. Engine/SDK/World implementation giữ nguyên, chỉ bổ sung adapter static module/API simulation vào Platform server. Chuẩn hóa hash backup đối với đúng adapter đã review, với SHA khớp tuyệt đối; các thay đổi nguồn gameplay khác vẫn chặn restore nếu khác.

Đọc publisher/README.md và hub/QA-publisher.md. DDS có research, specification và live Module Registry.
