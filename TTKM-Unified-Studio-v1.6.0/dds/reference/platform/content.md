# Game Content Nodes
 (Platform-owned)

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
