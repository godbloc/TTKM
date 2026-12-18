# TTKM Game Platform — Phase 4.1
## Game Content Node Templates 1.0 + Project Media Library

Phiên bản Platform 1.0.0-alpha.4.1. Engine và SDK Phase 4 không đổi byte, giữ original Engine hash / SDK Catalog hash. Chức năng tạo dữ liệu game nằm ở Platform, không thêm thuật toán hay ghi DB vào Engine.

### Khởi động
Giải nén bản mới vào thư mục khác. Dừng Platform cũ rồi chạy Start-Platform.bat (Node >=22.13). Port mặc định 6980 hoặc port đã lưu. Project/graph cũ được đọc từ %ProgramData%/TTKM-Platform mà không thay đổi định dạng graph version 1. Có 4 native nodes và 30 SDK functions cũ + 9 game content nodes mới. Các graph mới cần bản 4.1 để đọc game template ID/version.

### Sử dụng thư viện
- Nhấn **Templates** ở toolbar. Chọn một trong sáu workflow có sẵn, tạo graph mới hoặc chèn vào graph đang mở.
- Có thể chọn “Lưu graph hiện tại thành template” để tạo template riêng trong project (tối đa 100). Tên và ID riêng, không ghi đè template trước.
- Node Library có nhóm Game · Character, Items & Weapons, Inventory và Media. Click hoặc kéo node vào canvas.
- Chỉnh thông số trong Inspector, bấm Áp dụng. Character Input của SDK có form tên, ngày sinh, giới tính, giờ sinh.
- Nhấn **Media** để tải file vào thư viện của project. Trong Inspector tại Avatar/Icon/Media, chọn asset hoặc tải file mới. Link Media node dùng để tạo danh sách link có role.
- Nhấn Kiểm tra / Chạy graph. Lưu graph rồi mở Preview. Preview hiển thị character card, avatar, item, stack và inventory, các media liên kết; Export Game Data JSON xuất kết quả graph để dùng tiếp.

### Thư viện workflow
| Template | Graph |
|---|---|
| Hồ sơ nhân vật | SDK Create Character → Character Profile → Output |
| Tạo vũ khí | Create Weapon → Item Output |
| Tạo vật phẩm | Create Item → Item Output |
| Tạo túi đồ | Create Inventory + Create Item → Add Item → Output |
| Nhân vật + media | SDK Character Create + Media Reference + Link Media → Character Profile |
| Nhân vật + vũ khí + Inventory | Profile, weapon, item, add stacks → Character Record |
Template media yêu cầu chọn một ảnh trước khi chạy; các mẫu còn lại có thông số demo để thử. Các mẫu JSON tại architecture/phase4.1/examples. Chèn mẫu remap toàn bộ node ID và tên cổng graph khi trùng.

### Game Data Node Registry (Platform-owned)

| Stable template ID (v1) | Input / Output |
|---|---|
| game.media.asset | MediaRef → MediaRef |
| game.media.link | MediaList + MediaRef + role + label → MediaList |
| game.character.profile | SDK CharacterState + displayName + biography + avatar + media → GameCharacter, ownerId |
| game.item.weapon | id/name/attack/durability/damageType/slot/rarity/value/icon/media → GameItem |
| game.item.create | id/name/category/rarity/stackLimit/value/icon/media → GameItem |
| game.inventory.create | ownerId/capacity/icon/media → GameInventory |
| game.inventory.add | GameInventory + GameItem + quantity → GameInventory |
| game.inventory.remove | GameInventory + itemId + quantity → GameInventory |
| game.character.record | GameCharacter + GameInventory → GameCharacterRecord |

Typed schema dùng các $ref GameMediaRef, GameMediaLink, GameMediaList, GameWeaponStats, GameItem, GameInventorySlot, GameInventory, GameCharacter, GameCharacterRecord. Chúng được khai báo trong Platform web/game-nodes.js, không thay đổi SDK registry. Mỗi node game có kind=game, templateId, templateVersion=1, inputs literal/wire. Exact typeId khi nối. SDK node vẫn bind SDK functionId/version/catalogHash cũ. Runtime validate input/output của native game nodes.

Character state vẫn là kết quả SDK; profile/record chỉ bao ngoài state chứ không sửa thuật toán. Vũ khí attack/durability do người thiết kế nhập, không tự đưa vào hệ thống sát thương Engine. Inventory chứa snapshot item definition và quantity, max 256 ô, gộp stack theo item ID và định nghĩa, weapon stack=1. Khi hết chỗ hoặc thiếu số lượng, từ chối toàn bộ thao tác; không mutate input. Character Record chỉ ghép inventory đúng owner ID. Chưa triển khai trang bị thực chiến, crafting, database nhân vật/item authoritative, lưu tiến độ game, hay asset pack export.

### Project Media
Asset không nhúng base64 vào graph. Node lưu MediaRef:
~~~json
{
  "format": "TTKM.media.ref",
  "projectId": "ttkm-demo",
  "assetId": "<SHA256 của file>",
  "name": "avatar.png",
  "mime": "image/png"
}
~~~
Trong ProgramData/TTKM-Platform/projects/<project-id>/media/ có file byte gốc tên SHA256.<ext> và metadata SHA256.json. Dedup cùng project theo SHA256. Tối đa 16 MiB/file, 500 file và 512 MiB/project. Các loại PNG/JPEG/WebP/GIF, WAV/MP3/OGG, MP4/WebM. Header signature check + giới hạn dung lượng, không nhận SVG/HTML/script, không phải công cụ decode/antivirus hay kiểm tra mọi codec. Chỉ dùng media tin cậy. Audio/video dùng browser với codec hỗ trợ. Role avatar/icon/sprite cần hình ảnh; sound cần audio; video cần video.
Media API lưu và phục vụ file nội bộ same-origin/loopback, có Range. Không nhập đường dẫn tuyệt đối hay URL ngoài. Server kiểm tra reference có thật và cùng project khi save/run. Chỉ có API upload/list/content; không có delete để tránh phá link. Graph JSON export hoặc game data JSON chỉ chứa asset reference; **không tự đóng gói file**. Muốn chuyển project/máy, backup cả thư mục project (media + graphs + templates), giữ project ID. Import graph sang project khác phải chọn lại asset hoặc copy kho đúng ID. Local package chạy pure schema validation, server mới kiểm tra file media có thật.

### API mới
- GET /api/platform/templates?project=<id> : descriptor của 9 node và template built-in + project.
- POST /api/platform/template/save : {project,id,name,description,graph}
- GET /api/platform/media/list?project=<id>
- POST /api/platform/media/upload?project=<id>&name=<filename> : raw binary, Origin same-origin
- GET /api/platform/media/content?project=<id>&id=<sha256>
- POST /api/platform/run : truyền thêm project khi graph có MediaRef; saved runtime endpoint đã có project.

Mọi config, graph, media và template dùng storage Platform riêng. Không cần SDK/Engine Web server nếu dùng Platform standalone.

### Kiểm thử
node architecture/phase4.1/test-content.cjs
node architecture/phase4.1/test-media-http.cjs
node architecture/phase4/test-platform.cjs
node architecture/phase4/test-http.cjs

Đã chạy các tests Node.js và HTTP trên Linux, test media PNG nhỏ sử dụng fixture nhân tạo, không đụng dữ liệu thật. Kiểm tra cả JS syntax và HTML ID. Chưa kiểm thử Windows, tương tác kéo-thả bằng browser thực hoặc codec playback từng định dạng. 
