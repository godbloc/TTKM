# ACTION PRECONDITION SYSTEM — gates và quyền thực thi

Tầng kiểm tra chung cho cả NPC và Player. Eligibility là khả năng thực hiện *theo state snapshot hiện tại*, không là quyền tự động commit. Permission là quyền thực thi action cụ thể ở đúng actor/target/time/terms/versions; kết quả sau thực hiện vẫn có thể thất bại.

## 1. Ba lớp kiểm tra
| Layer | Input | Output | Ai quản |
|---|---|---|---|
| Precondition Check | DefinitionRef, proposal, authorized read-set, world time, actor Belief | per guard pass/fail/unknown, fact evidence refs (redacted for actor), reason, hard/block, score inputs | deterministic predicate adapters |
| Eligibility | compulsory/prohibition results, target validity, time and available resources, approved exceptions | eligible/blocked/pending, validUntilTick, candidateRef, score factors and visible reasons | rule evaluator, read-only |
| Execution Permission | chosen eligible candidate, actor authority/lease, explicit or delegated consent, target consent if needed, expectedVersions, current guards | allowed/rejected/pending-consent, server-only permission ref scoped actionId/version/actor/target/argsHash/due/expiry | World command validator |
| Actual execution (không đồng nghĩa eligibility) | permission + versions and live guard recheck + reservations | atomic facts/state delta or rejection/failed outcome | World transaction |

Cannot issue final permission based merely on AI confidence. Eligibility is advisory; target state may change before commit (TOCTOU). Recheck required at actual start, progress and final commit as specified. No reusable broad permission; scoped, expiring, idempotent, server-derived. If state changes, revalidate or reject, never ignore.

## 2. Mười nhóm điều kiện
| Guard | Source authoritative | Rule | Failure / unknown |
|---|---|---|---|
| Actor active/alive | Lifecycle/World State | active, valid identity | Block DEAD/INACTIVE |
| Capability | SDK registry, skills, role, mastery | learned/allowed skill, stat/kit minimum, catalog version | Block CAPABILITY_MISSING |
| Location valid | topology, positions, access, channel | co-location or authorized remote, path/time | Block LOCATION_INVALID |
| Target exists | ontology, life/item/lot version | type/cardinality/status/owner, no dangling ID | Block TARGET_INVALID; no fake target |
| Resource | wallet, inventory, HP/MP/SP, reservations | available = on-hand - held; exact unit, cap, cost | Block RESOURCE_INSUFFICIENT |
| Knowledge | per-actor Belief/observed evidence | known enough to target/request; reality may differ | Pending UNKNOWN or blind-action policy if explicitly authorized |
| Relationship | directed trust/social relation and evidence | exact domain/threshold if policy; no reverse inference | Block/score depending declared rule |
| Affinity | valid candidate + cause/time/eligibility | required only for actions that explicitly require duyên; otherwise factor | blocked/expire, no forced meeting |
| Time | World Clock, window, duration, deadline | enough valid time or explicit interruptible path | TIME_WINDOW_CLOSED |
| Concurrent action | actor busy/slot, target capacity, lock/reserve | exclusive slots or compatible matrix; conflict budget | CONFLICT/BUSY |

## 3. Four guard classes
- REQUIRED: every applicable gate must pass; unknown fails closed or pending (do not expose hidden fact); cannot replace by probability. Mandatory baseline: actor permission, valid identity, life state for normal actions, type/schema, inventory/balance invariants.
- PROHIBITED: if predicate true, always blocked (zone interdiction, active lock/cooldown, invalid proof). False means no prohibition; unknown pending/fail closed. Never treat a prohibited action as a low score action.
- PROBABILITY_FACTOR: influences ranking, or deterministic seeded resolution only after mandatory gates. Trust can make request more attractive, not guarantee teacher consent. No random draw bypass.
- EXCEPTION: versioned explicit rule that can waive only allowlisted, waivable guard IDs, with reason/evidence and scope. Never bypass schema, authorization, life status ordinary action, resource nonnegative, invalid identity or transaction constraints. Example authorized remote teaching may replace co-location with certified channel; teaching consent remains required. Conflicting exception fail safely. Do not let AI add exceptions.
Boolean predicates evaluated from typed query/registered pure SDK/rule IDs, not executable text or AI. Compiler validates parameter schema, guard IDs uniqueness, referenced rules exist + pins; evaluator has read sets. Scores separate from effects. Internal check sees authoritative state, response reason may hide private data. Player unavailable state should not leak whether an unknown secret exists.

## 4. Cầu học công pháp (minh họa)
- Intention: muốn học công pháp X. Search known sources and candidate teachers via information/social/renown gates. Unknown X means ask/learn about X first, not hallucinate teacher.
- Action social.request-teaching: actor alive, target active, reachable channel/time, identity and knowledge referent valid, no incompatible action, request cost/time allowed. Teacher capability known/observed may be required for specialized teaching request; generic inquire does not require teacher truly owns.
- **Success của request = yêu cầu tới được đối tượng**, không phải nhận công pháp. Teacher independently may decline, request trial/payment, accept, be absent. Response is another authorized action or explicit policy result.
- Teaching action: exact curriculum revision actually possessed, transmission allowed (role/sect/property and agreement), learner prerequisites, teacher willingness and time, resource/room available. Reserve teaching slots/resources, schedule duration. Every milestone validate capabilities, location and ongoing willingness/conditions.
- Completion evidence forms LearningAttempt/Experience. Native SDK mapping to actual learned state only when approved. Skill learned not from dialogue; no auto skill/effect/karma.
- Interruption (teacher must leave, lack of MP/food) records elapsed, cost, progress, release unused; may resume via approved policy. Contract terms handle partial tuition and deadline. Outcomes include refused request/not eligible teaching.
Example schema files define request only. No numerical relation threshold invented; policy must be designed separately.

## 5. Gate acceptance tests
PC-01 each required false/unknown → ineligible/pending; no derived effects. PC-02 hard prohibition true overrides high score. PC-03 exception valid overrides only waivable location, not alive/authority/resource. PC-04 probability never bypass; deterministic seed if used. PC-05 two actors choose same lot, both eligible before commit, one wins reservation; loser rejected/replan. PC-06 target leaves/capability revoked after eligibility, recheck fails. PC-07 blocked actor cannot infer private info via error. PC-08 missing player consent → pending, not execute. PC-09 expired permission/replayed command with different args → reject. PC-10 teaching request delivered but refusal → no skill learned, no automatic trust/karma points.
