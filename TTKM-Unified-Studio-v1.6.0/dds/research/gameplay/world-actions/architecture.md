# CHARACTER ACTION SYSTEM — kiến trúc và bản chất

**LIVING WORLD GRAPH · THIÊN DUYÊN DIỄN HÓA / TTKM** — Research v0.1.0. Không mã thực thi, không đổi Engine/SDK. World Action là hợp đồng gameplay; actor có quyền chủ động ra quyết định hoặc ủy quyền hợp lệ. Hệ thống có thể thực thi hành động thay mặt actor theo policy đã duyệt, nhưng không lẫn system transition vào Action Registry.

## 1. Bản chất
| Khái niệm | Định nghĩa vận hành | Ví dụ | Owner |
|---|---|---|---|
| Intention / Wish | Mục tiêu mong muốn, chưa có quyền ghi state | Muốn cầu học kiếm pháp | Goal/Wish, actor |
| Action Definition | Hợp đồng versioned mô tả hành vi có chủ thể, args, guards, cost, duration, outcomes | social.request-teaching (đề xuất) | World Building + registry |
| Action Instance / Command | Một yêu cầu cụ thể của actor chọn Definition, bind target/time/args/evidence | Xin một vị sư truyền môn công pháp đã biết | actor proposal → World ingress |
| Event | Bản ghi có định danh, tick, actor/subjects, cause, outcome được xác thực | teaching.request-delivered | World ledger |
| State Transition | Hệ thống thực hiện thay đổi state theo rule đã validate; có thể có hoặc không có Action gốc | thời hạn hết, nhân vật chết do health rule | World state/domain owner |
| Consequence | Hệ quả vật lý/xã hội/nhận thức phát sinh từ Fact hoặc rule | mất thuốc, tạo lời hẹn, người nhận biết tin | domain consumers |
| Karma Transformation | Chuyển hướng/biến đổi contribution nghiệp từ evidence & insight theo rule; không tự ý do actor chọn trực tiếp | lĩnh hội làm đổi projection nghiệp | Karma/Mind rules |
| Skill / Capability | Tài nguyên/năng lực điều kiện để Action thực thi | CAN_01 (skill registry) | SDK/catalog + development |
| Narrative / Dialogue | Biểu hiện bằng ngôn ngữ của intention/action/fact/claim | lời xin học; lời từ chối | ALE/AI proposal |

Một hành động có thể không làm thay đổi tài sản hoặc HP, ví dụ hỏi chuyện hoặc phản tư. Nó vẫn được ghi nếu có actor quyết định hợp lệ, thời điểm, input, và kết quả (đã hỏi, bị từ chối, nhận được claim). Việc hệ thống tự làm rõ knowledge cache không phải Action actor.

### Cách quyết định AI hay Engine
- NPC: Planner deterministic tạo candidate→AI tùy chọn xếp hạng/diễn giải; engine validate, không AI tự ghi. AI không bắt buộc.
- Player: xác nhận hành động và điều khoản gây nghĩa vụ/chi phí mới; Input tự động UI chỉ là proposal. Có thể ủy quyền policy bounded (ví dụ tự nghỉ khi đủ an toàn) với phạm vi, chi phí, thời hạn và quyền thu hồi; không dùng AI tự xác nhận giao ước, tặng tài sản, reveal bí mật của Player.
- Simulation: schedule, time, check guards, resolve effects, elapsed progress, cancellation cleanup, birth/death, price projection, karma signal/diffusion; không yêu cầu AI quyết định. Một hành động liên tục đã được cho phép có thể hoàn thành tự động khi milestones đủ điều kiện, không hỏi lại ở mỗi tick; thay mục tiêu/chi phí/scope vượt ủy quyền → cần quyết định mới.
- Autopilot cho NPC thực hiện eligible action nếu policy cho phép, nhưng state biến đổi chỉ do checked command/transaction. Auto-regrowth/aging/rumor delivery không là actor action.

## 2. Phân loại đa trục (không đếm trùng)
Một Action chỉ có một CATEGORY chính trong 12 nhóm. Primary execution form = ATOMIC / COMPOSITE / CONTINUOUS (exactly one); facets = INTERACTION / COGNITIVE (0..n). WORLD_TRANSITION và CAUSAL_EFFECT là registry khác, không là primary Action form. Composite có thể chứa continuous steps, không biến cùng action thành 2 ID.
| Loại | Ví dụ (đề xuất) | Quy tắc chống trùng |
|---|---|---|
| Atomic | Ăn một đơn vị lương thực | Transaction duy nhất, có duration theo rule; cost và effect commit cùng nhau |
| Composite | Đi đến y quán, xin thuốc, mua và mang về | Plan con dùng Action IDs đã đăng ký, parent không ghi lại effect con; không ôm cả chuỗi trong một atomic transaction |
| Continuous | Luyện công trong một khoảng thời gian | Start/reserve, progress checkpoints, complete/interrupt; không tái tính thời gian đã tiêu |
| Interaction | Mua/bán, xin học, thỏa thuận | Có two-party roles, target capacity/consent, yêu cầu target phản hồi độc lập |
| Cognitive | Hỏi, quan sát, chiêm nghiệm | Có observer view/time/evidence; tạo claim/observation, không sửa fact |
| World transition | Mùa đổi, chết do luật HP, contract expiry | Rule/event Time→system effect, không actor command |
| Causal effect | Giảm trust sau breach, nghiệp cộng hưởng | Evidence, version, projection and idempotency; không cho actor chọn “tăng trust” |

Định danh theo semantic intent + execution contract, không theo text label, NPC, item ID, cấp skill hoặc vị trí. Dạng đề xuất: action namespace category.verb, stable ID + semantic version. Named/anonymous pay variant, attack physical/internal mode, inquire topic, trade buy/sell direction, transfer stack/identity refs. Phân tách khi quyền/cost/outcome/transaction contract khác thực chất (ví dụ request teaching khác teach, không chỉ label). Legacy namespace:sourceId chỉ là reference trong inventory, không tự trở thành canonical ID.

## 3. Vòng đời
PROPOSED → VALIDATED → ELIGIBLE → AUTHORIZED → RESERVED → RUNNING → {COMPLETED, PARTIAL, FAILED, INTERRUPTED, CANCELLED}.
REJECTED trước AUTHORIZED/RESERVED: no gameplay outcome, receipt reason only. EXPIRED proposal: không execute, release chưa phát sinh. ABANDONED goal không phải cancelled action nếu chưa active. Outcome registry gồm success/partial_success/failure/interrupted/cancelled; EXECUTION state terminal matched to outcome. Missing confirmation leaves proposed/eligible, not committed. Distinguish interrupted involuntary (conflict/death/target lost), cancelled voluntary/admin authorized, failed attempted but no goal achieved. 
- Atomic: reserve + validate + commit in same transaction; duration can be positive if using job and atomic final effect. No side effect before authoritative commit. 
- Continuous: reserve at start, cost per milestone, elapsed by World Clock. Revalidate dynamic guards before each milestone. Interrupt stops future milestones; consumed resources/events remain, release unused; policy explicit partial result and reason. No long DB transaction spanning ticks.
- Composite: finite DAG child actions; orchestrator event starts children sequentially/parallel only non-conflicting resources; compensation is new valid action or refund authorized policy, never undo fact. Parent reports summary/causeRefs only; cost effects owned by children or distinct overhead, no duplication. Stop/replan on failure.
- Interaction: actor requests, target accepts/rejects/counteroffers independently if required. Both parties acknowledge identical revision before any contractual effect; no implied acceptance from trust/AI. 
- Cognitive: check perception ACL and domain source before query or reflection. Unknown valid; reads do not create facts that did not happen.

## 4. Node Editor & Viewer
Node Editor authoring graph:
ActionInput (DefinitionRef + parameters) → ResolveActor/Target → KnowledgeView → Preconditions → Eligibility → Permission → Reservation → SDK/RuleCall → DeltaBuilder → InvariantCheck → AtomicCommit → ResultFacts/Outbox → consequence projections.
Composite graph: child action requests and read-only guards, no direct writes. Continuous graph: start → scheduler next milestone → revalidation/progress → terminal. Branch guard failures with reason; data ports typed, no arbitrary script/eval or direct SQL. Use native event/state.read/sdk.call/graph.call/extension.call/logic.compare/state.set/event.emit where compatible; current state.set only scalar graph, is not authority to mutate entity DB. New nodes (QueryEntity, KnowledgeView, RulePredicate, ValidatePermission, Reserve, ActionPlan, AtomicCommit) research future. Commit privileged runtime; Editor only references registered handler. Viewer read-only trace: definition/version, actor/targets, input, eligibility, permission, resource and version checks, milestone, receipt ID, fact IDs, lineage, state delta redacted by ACL; no private thoughts leakage. Typed DATA / GUARD / SUBACTION / EVENT / READS / WRITES / CAUSAL edges; data DAG no same-tick cycle; later committed events create valid feedback loops.

## 5. World Runtime and data ownership
Authoring definition (Platform): schema/rule/function refs, review, version, immutable deploy. Runtime store (ProgramData): action journal, reservations, stage progress, idempotency receipts, fact/outbox, stable world event causality; atomic multi-entity state commit is future WS-02 work. SDK pure computations, no DB; bridge publishes declaration/versions, not code. User/AI cannot patch world state. Component owner verifies staged delta: economy inventory/balance; character development SDK state; spatial location; info belief; contract obligations; relation/trust/karma own projections. World commits once; consumers dedup.
Current v1.6 limitations: scalar WorldGraph bounded routes, no generic actor action registry, no live movement/action permission, multi-entity transactions not yet generalized. Legacy Lab can change own SQLite or memory, do not execute those endpoints as live World commands; audit and adapt pure computation/transaction separately. No auto graph migration.

## 6. Candidate normalization: vertical slice, not existing count
First review action family for eat/consume, rest, travel, observe/inquire, work/produce, transfer/trade, request/respond; implement one small fixture only after P0 data schema/guard/receipt design review. Character autonomy depends on registered finite action vocabulary. A new skill, item, profession or NPC should add Definition/Capability or resource rule, not clone actions per combination.
