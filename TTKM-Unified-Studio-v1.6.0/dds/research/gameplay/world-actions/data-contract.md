# Hợp đồng khai báo Action Node — v0.1.0 (research)

## Quyền và nguồn dữ liệu
Ba lớp không được trộn: Definition là thiết kế phiên bản hóa (Game Platform); Request là lời yêu cầu có actor được xác thực (AI/Player/policy chỉ đề xuất); Receipt là bằng chứng thực thi bất biến (World Runtime). Proposal tách riêng, không phải command. Các dữ liệu History ở Definition chỉ là chính sách ghi; Event ID, causal origin, kết quả và state changes thực tế chỉ xuất hiện trong Receipt/World Event Log. Node Editor sửa bản nháp Definition, Node Viewer chỉ đọc projection và trace runtime. Hub cài module, duyệt quyền và quản lý phiên bản, không ghi World State thay actor.

Quy ước: **R** = required; **O** = optional; **C** = bắt buộc có điều kiện. Tất cả schema sử dụng JSON Schema Draft 2020-12; trường lạ bị từ chối. ID và versionedRef phải khớp namespace/registry; ruleRef là tham chiếu khai báo, không phải đoạn code tùy ý. Các ngưỡng trình bày là baseline thiết kế cần duyệt; không phải định luật Thôi Bối đã chuẩn hóa.

## 1. Action Definition
| Trường | R/O/C | Kiểu và hợp lệ | Nguồn / quyền sửa |
|---|---|---|---|
| format, schemaVersion | R | const định dạng/phiên bản | DDS contract owner |
| identity.id, name, category, description, version, status | R | ID ổn định dạng namespace; tên 1–150 ký tự; 12 category; version dạng semver; DRAFT/REVIEW/APPROVED/DEPRECATED | Author; publish bởi reviewer |
| identity.sourceRefs | O | array string tham chiếu tài liệu/ID gốc | Author; giữ provenance |
| execution.form, facets | R | enum ATOMIC/COMPOSITE/CONTINUOUS; array INTERACTION/COGNITIVE không trùng (có thể rỗng) | Author |
| execution.actor | R | types character/organization, authority enum, policyRef | Author + permission owner; runtime kiểm actor thực |
| execution.target | R | types[], minCount/maxCount integer không âm; phạm vi entity; cardinality tương thích | Author; target binding từ request |
| execution.location | R | policy SELF/COLOCATED/REACHABLE_CHANNEL/VALID_PATH/ANY_AUTHORIZED + ruleRef | Author, World Spatial |
| execution.duration | R | unit worldTick; FIXED ticks 0–1,000,000 hoặc RULE ruleRef (giá trị minh họa) | Author, World Clock xác định thời gian thực |
| execution.priority | R | integer 0–100; scheduler phân xử theo policy, không cấp quyền | Author, scheduler |
| execution.interruptibility | R | NON_INTERRUPTIBLE_ATOMIC/BEFORE_COMMIT/AT_MILESTONE/ANY_SAFE_POINT + policyRef | Author, runtime kiểm điểm an toàn |
| execution.slotKeys | R | mảng slot ID duy nhất, ít nhất một | Author; Runtime reserve theo actor/resource |
| execution.argumentsSchemaRef, handlerRef | R | versionedRef | Author chỉ dùng handler đã được SDK/module/runtime đăng ký |
| execution.childGraphRef | C | versionedRef nếu COMPOSITE | Author; graph compiler |
| execution.milestoneRuleRef | C | versionedRef nếu CONTINUOUS | Author; runtime scheduler |
| preconditions[] | R | danh sách guard; mỗi guard id, group, class, predicateRef, parameters, unknownPolicy, waivable, recheckAt; exception C | Author; authority/life/safety cốt lõi do Kernel bổ sung, không waivable |
| resources[] | R | danh sách có thể rỗng; mỗi entry id, kind, ownerRole, resourceRef, unit, quantity, reserveAt, chargeAt, releaseRuleRef | Author khai báo; stock ledger xác nhận; thời gian ở duration |
| outcomes | R | đủ success, partialSuccess, failure, interrupted, cancelled; mỗi mục enabled, description, resultRuleRef, allowedEffectIds, settlementPolicyRef | Author; runtime chọn đúng outcome từ rule, không từ AI |
| consequences[] | R | mỗi effect id, domain (7 nhóm), ruleRef, trigger, writeOwner, factTopic; danh sách có thể rỗng | Author + domain owner (không cho ghi đường dẫn state tự do) |
| ai | R | decisionMode, instructionRef, contextRequirements, decisionConstraints, outputSchemaRef, confirmation và fallback | Author + quyền người chơi; AI chỉ đọc |
| history | R | record đủ 8 trường chứng cứ, retentionPolicyRef, redactionPolicyRef | Audit/data owner |

### Guard, resource, effect và outcome
- Guard group: LIFE, CAPABILITY, LOCATION, TARGET, RESOURCE, KNOWLEDGE, RELATIONSHIP, AFFINITY, TIME, CONFLICT, AUTHORITY, CUSTOM. Class: REQUIRED, PROHIBITED, PROBABILITY_FACTOR, EXCEPTION. Unknown policy BLOCK/PENDING/NEUTRAL_FACTOR; neutral chỉ dùng với factor. Predicate parameters phải qua schema của rule đã đăng ký. Ngoại lệ cần bằng chứng, phạm vi, thẩm quyền và thời hạn; không miễn guard core.
- Resources: ITEM/CURRENCY/HP/MP/SP/CAPACITY/OTHER_REGISTERED; ownerRole ACTOR/TARGET/AUTHORIZED_PARTY; quantity fixed hoặc rule, không âm; reserveAt START/MILESTONE/NONE; chargeAt START/MILESTONE/SUCCESS/AUTHORIZED_OUTCOME. Giá trị thực tế tính và xác nhận ở ledger, không lấy từ AI.
- Outcome enabled xác định tổ hợp có hợp lệ; cho phép kết quả từng phần hoặc gián đoạn chỉ nếu rule settlement hỗ trợ. Không tự hoàn trả phần đã tiêu thụ. allowedEffectIds phải tồn tại đúng trong consequences.
- Consequence domain: CHARACTER_STATE/WORLD_STATE/RELATIONSHIP/REPUTATION/KARMA/KNOWLEDGE/RESOURCES; SAME_TRANSACTION hoặc AFTER_COMMITTED_FACT. Domain writer chỉ nhận fact hợp lệ, giữ dedup ID, không phát sinh vòng lặp không giới hạn.

## 2. Action Request
| Trường | R/O/C | Kiểu / nguồn / quyền |
|---|---|---|
| format, schemaVersion | R | const DDS |
| commandId, idempotencyKey | R | ID request và retry, ingress cấp hoặc xác thực chống trùng |
| definitionRef | R | ID + version; đối chiếu catalog đã deploy |
| worldId, actor, targets | R | world ID, actor entity ref và expectedVersion, danh sách target refs; chỉ quyền actor đã xác thực được binding |
| args | R | object, đối chiếu argumentsSchemaRef; không phải state delta |
| knowledgeViewRef | R | Runtime perception snapshot, không phải World toàn tri |
| proposedAtTick, expiresAtTick | R | integer 0..max safe integer, tick do server xác nhận, không lùi thời gian |
| origin | R | enum Player/NPC AI/NPC rule/delegation theo schema; ingress xác thực source |
| causalEventRefs | R | array event ID từ sổ fact đã xác nhận, có thể rỗng khi root hợp lệ |
| candidateRef, confirmationRef, delegationRef, expectedRuleHash | O/C | bắt buộc theo origin/policy; tham chiếu server-side, không tin client string |

## 3. Action Receipt
| Trường | R/O/C | Kiểu / nguồn / quyền |
|---|---|---|
| format, schemaVersion, worldId, commandId, definitionRef, actor, targets | R | Runtime copy bindings đã xác thực; immutable |
| actionInstanceId, startedTick, endedTick, outcome | C | ghi khi thực sự chạy/terminal; reject trước thực thi không phải failure outcome |
| status, reasonCode, recordedTick, guardTraceRef | R | enums theo schema; lý do machine-readable; tick Runtime; trace quyết định |
| permissionRef, reservationRefs, decisionRef, seed | O/C | Runtime cấp, bắt buộc theo quyền/cost/SDK call; seed uint32 khi cần RNG |
| eventIds, causalOrigin, stateChanges, sdkInvocationRefs | R | array refs tới event, fact origin, delta có before/after version, SDK evidence; rỗng khi không phát sinh |
| catalogHash, ruleHash, receiptHash | R | digest SHA-256 do Runtime tạo và xác thực |

World audit được xem qua Node Viewer với redaction; người chơi chỉ nhìn projection hợp quyền. Receipt không chứa token/secret, lời độc thoại hoặc dữ liệu cá nhân không cần thiết. Không sửa lịch sử bằng cách ghi đè; correction là fact mới tham chiếu fact cũ.

## 4. Decision Proposal
| Trường | R/O/C | Kiểu / nguồn / quyền |
|---|---|---|
| format, schemaVersion, proposalId, actorRef, contextRef, contextHash | R | snapshot và candidate context được server cấp, AI echo binding |
| mode, candidateRefs | R | one selected candidate, wait hoặc clarify đúng schema |
| evidenceRefs, reason, expiresTick | R | chỉ bằng chứng trong context; tóm tắt lý do; hết hạn phải tái kiểm |
| clarification | C | yêu cầu rõ thêm khi mode clarify |
AI không được gửi stateChanges/effects, tài nguyên mới, mục tiêu ngoài candidate đã cấp hoặc authority tự tuyên bố.

## 5. Kiểm tra ngoài JSON Schema trước publish và lúc chạy
1. Kiểm tra ID duy nhất, version immutability, target min <= max, actor/target đúng loại và cùng world, tick order, mọi ref tồn tại/version hợp lệ.
2. Rule/handler, argumentsSchemaRef phải có contract tương thích với phiên bản SDK/module; schema tham số guard, quantity, trigger, result phải valid. Không dùng tên ví dụ làm API thật.
3. Guard core không được bỏ/waive; validate vòng lặp composite, budget depth, continuous milestone; validate duration/priority bounds theo world profile.
4. Effect IDs unique, allowedEffectIds subset, domain writer authority, trigger/settlement tương thích. Hành động không có phép ghi trực tiếp.
5. Permission token bind actor, action, args, target, world, expiry và revision; idempotency, optimistic concurrency, reservation/ledger consistency và consent của target. Recheck tại commit/milestone.
6. Receipt hash/canonical serialization, event sequence, causality DAG, stateChanges và domain ledger audit phải được kiểm tra bằng runtime test về sau. JSON Schema không kiểm được các quan hệ xuyên bản ghi hay invariants này.

Các exemplar chỉ minh họa request cầu học; success = yêu cầu được chuyển hợp lệ, không cấp công pháp. Tất cả ID của definition mới, rule/policy/handler/trace trong examples không phải API đã triển khai.
