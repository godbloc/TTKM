# ACTION & AI DECISION — bộ quyết định giới hạn trong thế giới

Brief nhận được dừng ở “Tâm...” tại Phần V. Thiết kế sau xem tâm cảnh/tâm thức là đầu vào từ Chân–Vọng/Bát biến tính nếu đã có dữ liệu, nhưng không suy đoán nội dung còn thiếu hoặc đặt công thức canon.

## 1. Data input: actor-specific Decision Context
| Nhóm | Dữ liệu được cấp | Không cấp |
|---|---|---|
| Tiên thiên | SDK CharacterState/destiny snapshot, Ngũ Đạo, thiên phú, căn cốt theo catalog thật | Tương lai tất định, bonus tự sinh |
| Hậu thiên | Skills, experience, health/available resource, role, occupation, current loadout | Tăng trưởng không có evidence |
| Nhu cầu | Hunger/rest/safety/work/obligations, gap, urgency and expiry | Tự tạo tài nguyên để đáp ứng |
| Ước vọng | Confirmed goal, constraints/risk preferences, status | Execute raw wish as command |
| Tâm cảnh | private own mind state / observed evidence, Chân–Vọng and karma projection references if reviewed | Nội tâm người khác, điểm thiện ác do AI nghĩ ra |
| Nhân duyên | Valid latent affinity candidates, observed relations, permitted thread signals | Full global social graph, secret target IDs |
| Tín vọng / danh vọng | Observer-specific evidence and known regional claims | Global truth read without access |
| Kinh lịch | Bounded memory/claim refs, time/confidence, known outcomes, commitments | Full causal ledger private facts |
| Current context | world tick, local location/available path, authorized inventory/cost, active action & slots | Wall time seed secret, raw DB |
| Action candidates | engine-vetted actionId/version, args ranges/refs, preconditions visible, costs/duration, expiry and permission class | Unregistered ID or arbitrary code/delta |

## 2. Process
1. World clock schedules actor decision opportunity by need change, goal event, action terminal, perception signal, deadline or periodic review. Avoid one LLM call per NPC per tick. Dynamic budget per world/actor, event coalescing, cooldown and fairness; no deliberate starvation of actor. No exact resource numbers chosen.
2. Deterministic planner from current belief and state proposes finite candidates: heuristics/utility on urgency, feasible goal progress, risk/cost, role, values/known commitments. Before ranking, mandatory gates remove invalid options; unknown facts become conditional candidate 'inquire/observe', not fabricated answers. No fixed formula/weights before research; tie-break stable IDs + injected seed. If no eligible action: idle/wait and reason, no inventing opportunities.
3. Optional AI receives only context view, candidates and constraints. It can choose candidate id, justify based on allowed evidence IDs, propose a bounded plan of candidate refs, ask for clarification or abstain. Output strict DecisionProposal JSON schema. No state delta, resource grant, fabricated target/condition, new Action ID, arbitrary script or event emission. Lexical prompt injection in claim/dialogue is untrusted data, not instruction. Check actor identity, candidate set, args, ownership, versions, expiry and explanation evidence.
4. Player sees choices and actual visible cost/consequence uncertainty, confirms action/material changes (or explicit delegated policy). NPC authorized policy/role may select without user. Target consent independently, not AI guessing.
5. World action validator rechecks full actual state and permission without exposing hidden facts; stages response or fail. Outputs deterministic receipt + actual event(s). On refusal/failure target behavior can remain independent; NPC replans with updated known evidence. Outcome learning is own experience, not direct prompt state.
6. Record chosen proposal ID, context version/hash, actor, known evidence, policy/model/prompt ID and reference as permitted, accepted args, seed, decision tick and result. Replay consumes stored accepted proposal and engine rules; do not re-call AI. Sensitive text retention scoped, hashes not substitute for evidence necessary to audit.

## 3. Player vs NPC vs Simulation decision authority
| Decision class | Trigger/authority | Confirmation |
|---|---|---|
| Player discretionary | actual client/session owner | explicit for new cost, contract, high-risk or material change; choice itself confirmation if clear |
| Player delegated routine | actor-approved bounded policy scope/cost/time/target, revocable | no repeated confirmation inside authorization; outside ask again |
| NPC discretionary | role/needs/goal/plan policy, AI optional | actor policy; target still independent |
| NPC reaction | existing approved reaction rule (defend/retreat proposal) | reaction action permission/recheck; physical injury itself is an event |
| Continuation | already authorized action instance + registered milestone | automatic within approved scope, dynamic rechecks, interruption support |
| System transition | clock/ecology/health/contract/karma domain rule | no actor decision; audit rule/evidence, no Action ID |
| Admin | deploy, source allocation, pause, migration | Hub role; separate admin API and log; never exposed as player action |

## 4. Model autonomy without LLM
Action registry + deterministic candidate selection is the baseline. Causality from world events, not text generation. AI may provide richer Goals/Dialogue, interpret submitted Wish, rank candidate plans, but failure/timeout/json invalid → deterministic fallback or wait. Use ALE profession/locality library for ordinary dialogue; only call AI when context requires interpretation. Cache only candidate suggestions with context/version and expiry; never reuse prior state mutations. Limit context and tokens, keep provider keys private. 
AI output mode choose/plan/clarify/abstain. A plan is not a reservation/permission. Every child action separately checked; plan horizon finite, failures replan with cooldown. Actor no omniscience and no automatic response to Player's desires.

## 5. Những hành động AI không được quyết định thay
Không xác nhận cam kết của Player, nhập vai đối tác chấp thuận nếu không thực sự do policy của đối tác, sửa Chân–Vọng hoặc nghiệp, tính điểm sức mạnh thay SDK, đưa private evidence cho NPC, tạo nguồn cung hoặc target, thay điều kiện để đạt wish. AI chỉ đưa nhận xét, đối thoại hoặc đề nghị trong dữ liệu được cấp.

## 6. Test scenarios
AI-01 model offline: 7 day NPC loop using deterministic policy; goal/expense/clock persist. AI-02 output unknown action/target, injection direct delta, hidden evidence, expired candidate → reject without writes. AI-03 same recorded proposal/seed/version replay fact hash. AI-04 impossible wish yields clarify/blocked, no new entity. AI-05 two valid options, different actor motives produce differing selected plan, same validator. AI-06 player choice requires confirmation, no model auto-agreement. AI-07 no known teacher → inquiry/wait, not find hidden place. AI-08 target declines; no learned skill/payment. AI-09 budget/cooldown avoid infinite retry, actor decisions fair. AI-10 consent revocation interrupts future milestones, retains actual costs.
