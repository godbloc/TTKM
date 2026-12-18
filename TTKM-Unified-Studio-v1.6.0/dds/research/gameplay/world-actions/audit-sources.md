# Nguồn kiểm kê và quy tắc đếm

Đối chiếu package Unified Studio 1.6.0 (Engine 7.0.0-alpha.2.2, SDK 2.0.0-alpha.3) và Phase4.1 project source; SDK catalog hash add5bf124557eca23b0b3e5ac4c1912ad3a1f0843376311fcd99185476f43940. Bốn file nguồn dialogue, karma, spirit và features.md trùng SHA-256 với project Phase4.1. Tài liệu DDS GD-01..10, GD-CASE-001, WS-01..22, Master Knowledge Base và các DOCX/HTML cung cấp lore/ý tưởng; không tìm được một World Action Registry chuẩn bao phủ toàn bộ. Không truy cập ProgramData của máy người dùng, module ngoài bundle hay chat chưa được nhập. Không thể xác định tổng Action toàn dự án.

## Quy tắc đếm
- Đếm ID gốc phân namespace, không gộp các nguồn thành Action ID mới. Một ref chỉ có một nhóm chính (phân loại đề xuất), có thể có cross-domain effects. Không đếm số lần chuỗi xuất hiện, request actionId timestamp_UUID là idempotency token.
- LAB_SELECTABLE = lựa chọn được mô hình hóa và handler có thực trong Lab, tính theo mã nguồn, không phải Action canonical; vẫn gồm biến thể trùng nghĩa. DOMAIN_OP/VARIANT = opcode/kind quản trị hoặc legacy chưa actor authority World; giữ riêng. MIXED/OUTCOME_EFFECT = selector SDK thuần; INTERACTION_LABEL = karma labels; LAB_CONTROL/ADMIN/SYSTEM/EVENT loại khỏi số Action.
- Action đề xuất ở WS và trong gap list không được đưa vào counts. SDK function IDs, 96 skill IDs, 28 forms và 60 response/tượng không phải 184 action độc lập; use-skill nhận skillRef, formRef. Không đếm effect/passive/triggers, NPC lore hay các Node Kinds.

## Bảng bằng chứng
| Namespace | Nguồn / vùng khai báo | Số mã gốc | SHA-256 |
|---|---|---:|---|
| dialogue | engine/data/dialogue/intents.json — root keys | 24 | 1f3c54eb25fd908436411b49bee728ebf0d59d2989ff45d203b554b3caf096cf |
| karma | engine/data/karma/rules.json — actions | 8 | b652993771b16576aaeb4d389505bd48706fd7b3911b006edfd8366f848c60c4 |
| spirit | engine/packages/engine/algorithms/spirit-shift-module.js — ACTION_COEFFICIENTS[].actionId + đối chiếu SDK enum | 10 | e33cb1d74c136beaefd37c01809179a28727eb5890b5cc7fd5b272da82845283 |
| asset | engine/app/core/assets/population.cjs — operation/case literals, đối chiếu app/features.md | 8 | 941fdf2ac5d1d1e78696f4153fd23430938e45691d53213bfd62a5b5cb2bef42 |
| economy | engine/app/core/assets/economy.cjs — operation/case literals, đối chiếu app/features.md | 6 | 608b9d9f7169021f9615556f1caba1997666849ce13993fa010ee1aff09f9225 |
| equipment | engine/app/core/equipment.cjs — operation/case literals, đối chiếu app/features.md | 13 | a3f91ccfe2aef15e1741c83117b020b3bf0a24638b8a485cc50218feeae9c10a |
| equipment.step | engine/app/core/equipment.cjs — tick(s,action) selectors | 5 | a3f91ccfe2aef15e1741c83117b020b3bf0a24638b8a485cc50218feeae9c10a |
| equipment.transfer | engine/app/core/equipment.cjs — transfer kind | 3 | a3f91ccfe2aef15e1741c83117b020b3bf0a24638b8a485cc50218feeae9c10a |
| dialogue.navigation | engine/app/features.md — documented navigation/clock controls | 5 | 3df763971a206cb0b1dd413be2596e0c51b2f15749edf1574310ded7db90106b |
| world.client | engine/../world-runtime/server.cjs — POST /api/client/join | 1 | b7d9a6185b654d38d4317f7036791f49d98d7fb3ebe857123915a0174863dac8 |

## Bộ danh mục ability/response (không cộng vào Action)
- SDK ttkm.skill.registry v1: 96 skill IDs; see ability-index.md.
- ttkm.huyen.forms v1 nhận hồ sơ fixture tạo bằng ttkm.character.create (không lưu), trả 28 mục.
- ttkm.journey.responses v1: 60 mục, trạng thái LEGACY_REFERENCE_ONLY, không là Action.
- ttkm.spirit.action v1: enum 10 giá trị trùng bảng ACTION_COEFFICIENTS; candidate-state only. SDK functions khác ttkm.koan.resolve, ttkm.cultivation.sudden, ttkm.huyen.claim/cancel, ttkm.skill.transition, ttkm.combat.resolveElementalHit tính/validate ứng viên; không phải Action được commit. ttkm.cultivation.recover chỉ phục hồi simulator; không map trực tiếp live.

## Khác biệt phiên bản Thất Duyên
Legacy karma rules có colors Bạch, Tình, Ân, Lợi, Thân, Tín, Đạo, Mệnh, Hắc (7 thành phần giữa hai màu biên). Research WS-10 định danh Ân, Oán, Tình, Thù, Thân, Lợi, Đạo. Hai bộ không đồng nhất; chưa có mapping Oán/Thù ↔ Tín/Mệnh. Giữ nguyên tính toán Lab, phải review migration/basis trước khi đưa vào World. Không cộng hoặc đổi điểm tự động.
