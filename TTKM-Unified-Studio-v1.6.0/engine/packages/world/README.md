# TTKM World Event Engine 1.0.0-alpha.1

World Event Engine is the central orchestration layer of the **new World Runtime**. It runs time, queued events, typed node graphs, conditional nodes, Engine/SDK functions and Plugin/Addon proposals. It is separate from the authoring/editor and read-only viewer. Existing pure graph lab and legacy runtime/database operations still exist; they are not yet migrated to World Runtime.

## Run the demo

1. Unzip Unified Studio 1.2 into its own writable folder. Node.js >=22.13 required. Run Start-TTKM.bat.
2. Open Hub (http://127.0.0.1:6990), Game Platform → World Node Editor (default http://127.0.0.1:6980/world-editor.html).
3. Select TTKM Demo project. Click Nạp demo. Inspect three routes: world.market.tick, world.market.shortage.proposed, world.combat.calculate.
4. Check graph, save draft, Deploy. World ID market-world is a new paused world. If already deployed, change World ID/name, then save and deploy a new one. Never overwrite an existing runtime.
5. Step 1 tick. Scheduler generates market tick at tick 1; Plugin pressure = 1.6, Addon proposes shortage, acceptance schedules child at tick 2. State pressure/supply/demand commit. Step again; child writes shortageSeverity ≈ 0.6. Tick 5 repeats the demo schedule.
6. Open Runtime Viewer. Select world and event. Observe actual pinned graph, node colors (ok/skipped/error), input/output, subtrace for authored SDK graph, parent/child ID, queue and state diff. The viewer has no mutating controls.
7. From Editor, select world.combat.calculate in Enqueue, provide event ID and power=100, absorb=20, reflect=10. Enqueue then Step; native SDK result is committed to demo damage variable. Run starts a wall-clock timer; Pause stops it; Rate ms controls tick cadence. Each tick advances the declared simulated clock by tickMs. Close Viewer does not stop runtime. Restart Hub pauses all worlds.
8. Stop the bundle before backing up data. Replay proof in unit tests uses same graph, input and schedule on fresh state; no event-log replay UI yet.

The economy/combat values are demonstrations, not approved game balance, and do not touch legacy character database.

## Authoring node graphs

World Editor has routes (one per topic) and Node Library. Add route and define payload schema (scalar fields), select types, drag nodes, connect named output to input by clicking two ports, then inspect and edit inputs/configuration. Input literal JSON supports native SDK object inputs; world state and event payload are scalar-only in this pilot.

Define state schema and initial values, clock, deterministic schedules. For example, schedule {id, topic, everyTicks, startTick, payload}. Use Event Trigger output ports, State Read, native SDK Function, Plugin Function, Authored SDK Graph, Addon Dispatch, Compare/Condition, State Set, Emit Event and Accept Proposals. Connect boolean Compare or SDK output to optional $guard input. A skipped node skips data-dependent descendants. A failure rolls back staged state and child queue; skipped is not failure. Existing authored pure SDK graphs saved in the same project can be selected by the Authored SDK Graph node; a copy is embedded in the draft and pinned on deploy. Only pure input/constant/property/SDK/output graph nodes accepted. Media/game presentation graphs not embedded yet. Graph inputs and outputs become ports; nested trace available in Viewer.

Use a declared target topic and positive delay for emitted event. Accept Proposals must wire directly from Addon Dispatch's proposals and explicitly allow desired target topics. Connect target route's trigger fields to state changes. Addon never commits state itself.

Validate before save, deploy immutable revision. If editing an already deployed world, choose a *new world ID* and save/deploy separately; no state migration/hot-swap in this pilot. If catalog changed, validate confirms explicit rebind of draft only; review affected functions, data and tests before deployment. Current deployed world cannot advance with a stale catalog. Restore compatible selection/source or create new reviewed world. Saving a draft requires compile success. Existing runtime ledger remains readable even if catalog is no longer available.

## Storage and contracts

- Code: engine/packages/world/index.cjs (runtime + compiler), store.cjs (local persistence/runner), demo.cjs, export-catalog.cjs.
- API: Game Platform /api/world/*; node definitions from /api/world/catalog. Origin/Host guards enforced by Platform.
- Data: workspace-data/platform/projects/PROJECT/worlds/drafts/ID.json and runtime/ID.json. One world per file, atomic tick commit, trace/queue included. Do not edit runtime file manually. Local filesystem permissions are trust boundary.
- DDS: Build Bridge 1.2 exports World Node Catalog and individual node contracts to reference/world in snapshot, in addition to native and extension catalogs. Hash includes runtime implementation fingerprint; no live state, event payloads, graph implementation or source code sent to DDS. Hub dashboard compares runtime/DDS World Node Catalog. Research/spec/verification maintained in DDS, not automatically approved.
- Limits: 24 routes, 48 nodes/route, 12 schedules, max 24 scalar state fields, max 512 queued events, max 2000 ledger, max tick 1,000,000, max causal depth 16, graph max 256 KiB, world file max 16 MiB. Stop on limit; no pruning or migration. Node output >256 KiB fails; trace input/output >8 KiB recorded as size/hash. Idle ticking still increments logical clock. At most 8 active timer worlds. Wall timer not hard realtime, synchronous deterministic single application host.
- If crash leaves lock file, confirm all runner/host processes stopped before removing stale file; never remove active locks. Keep backups. No automatic retries; duplicate external event ID is idempotent for same topic and payload, conflict otherwise. Child IDs generated deterministically; state schema uses bounded scalar values.
- GET viewer is read-only interface; no authentication/role separation against users with local access. Legacy state writes are outside new World host, and are not automatically converted to world events. No DB entity partitions, world migrations, persistent replay/reset UI, cross-world transaction, production load testing, or multi-user distribution yet.

## QA
Run node packages/world/test.cjs from engine. From a disposable full bundle at free ports run python hub/tests/world-smoke.py. The tests require bundled market extensions active. See hub/QA-world.md.
