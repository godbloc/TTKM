# World Event Engine 1.0.0-alpha.1 — specification

## Runtime boundary
The World Graph is a separate event-authoring mode in TTKM Game Platform. Legacy pure SDK Graph remains compatible and is available as a reusable, pinned graph-call node. World runtime is owned by Game Platform host; all state changes in this pilot pass through World Event Engine. Legacy applications and DB write routes outside this host are not yet migrated. Viewer is read-only UI, not an authorization boundary.

## Graph declaration
Format TTKM.WorldGraph, graphVersion 1. Fields: id, name, worldCatalogHash, clock (start UTC, tickMs, seed), state (schema and initial scalar map), routes, schedules. Routes contain topic, payload scalar map and nodes. Each route has exactly one Event Trigger. Nodes have ID, kind, config, inputs, optional label/position. Inputs are literal values or references to another node's named output. Dependencies compile to deterministic topological order with lexicographic tie breaking. No same-event cycles. State reads use event-start snapshot; one writer per state key per route. No implicit mutation by SDK or plugin.

Node catalog:
- Event Trigger: typed payload fields + event envelope.
- State Read: read scalar from snapshot.
- Native SDK Call: pinned function ID/version; native schema validation.
- Authored SDK Graph: pinned snapshot of existing pure SDK graph (input/constant/property/SDK/output nodes only), executes with event context and returns Graph Outputs; nested node trace retained subject to trace cap.
- Plugin Function: pinned extension function/package version.
- Addon Dispatch: returns typed proposals from active rules; no writes.
- Compare: scalar equality/inequality or numerical order. All effect/calculation nodes may have optional boolean $guard input. False guard or skipped dependency marks node skipped; no output and no effect.
- State Set: stage one typed scalar assignment.
- Emit: stage child event for declared topic, delay >=1 ticks.
- Accept Proposals: direct connection from dispatch output; explicit topic allowlist; payload validated against target route; stage children with proposal IDs.

## Runtime transaction
World clock starts at tick 0. External event submitted with client eventId and typed payload is queued for next tick. Same ID/topic/payload deduplicates; same ID with changed payload rejected. Schedules emit deterministic events on specified positive ticks. Within a tick, due events sorted by dueTick then monotonic sequence. Each handler begins with event-start state. Explicit context now and seed derived from graph clock + event ID. Stage state changes and child events in memory. If any node fails, discard both, record rolled-back event + trace. Skipped nodes are conditional, not error. If all evaluated nodes succeed, commit staged values and queued child events, record state diff and causal IDs. Child events always delayed at least one tick, maximum depth 16. A single tick snapshot is atomically persisted; crash before rename discards that tick. Multi-tick step saves each tick; earlier successful ticks remain if later tick fails. On restart auto runner remains paused.

Log: external or generated event ID, causeEventId, origin, payload, sequence, dueTick, actual tick, revision, UTC context, status, error, stateChanges, emitted children and per-node trace. Large inputs/outputs truncated to hash+bytes. No automatic retries, global entity mutation, cross-world events or event-log compaction in pilot.

## API (local Game Platform)
| Method | Path | Contract |
|---|---|---|
| GET | /api/world/catalog | World, native and extension catalogs |
| GET | /api/world/info | World public node declaration |
| GET | /api/world/demo | Market and combat demo pinned to current catalog |
| GET | /api/world/list?project=ID | Draft/deployment summaries |
| GET | /api/world/draft?project=ID&id=ID | Saved graph + revision |
| POST | /api/world/compile | graph -> plan, revision, typed ports |
| POST | /api/world/draft/save | project, graph, expectedRevision; optimistic concurrency |
| POST | /api/world/deploy | project, id, exact draft revision -> new paused world |
| POST | /api/world/enqueue | project, id, event {eventId,topic,payload} |
| POST | /api/world/step | project, id, count 1–20, paused only |
| POST | /api/world/start | project, id, intervalMs 250–60000 |
| POST | /api/world/pause | project, id |
| GET | /api/world/runtime?project=ID&id=ID&offset=0&limit=30 | Summary, pinned graph/plan, queue and paginated ledger |
| GET | /api/world/event?project=ID&id=ID&eventId=ID | Exact stored event execution trace |
 
World Editor: visual route graph, data bindings, literal/guard editing, compile, save/deploy, manual enqueue and start/step/pause. Draft must compile to save. Editing deployed graph requires new world ID; no implicit migration or hot-swap. Viewer: same pinned graph, actual trace highlighting, World State, queue, paginated events, parent/child selection. No POST controls in Viewer. Local same-origin mutation guard uses existing Platform server.

## Pinning and limits
World Catalog includes native, extension and runtime implementation hash, contract version and node declaration. Mismatch prohibits new ticks/enqueue. Source edits to loaded runtime require Platform restart; extension selection change stops affected worlds until same selection restored or new deployment created. Existing ledger stays readable. Source hash is compatibility indicator, not a security signature. World graph <=256 KiB, 24 routes, 48 nodes per route, 12 schedules, scalar state map <=24 fields, max 512 queued, 2000 total ledger entries, depth 16, tick <=1,000,000, world file <=16 MiB, node result <=256 KiB. Stop on capacity; export/archive/migration not yet implemented.

Data resides in workspace-data/platform/projects/PROJECT/worlds/{drafts,runtime}; each world runtime is one atomic JSON file, not one combined project file. Freeze during backups. Exclusive per-file lock guards local concurrent mutation; a crash may leave lock, remove only after confirming no writer. Trusted local storage, not RBAC or secure tamperproof log. Event ordering uses deterministic sort; slow workload may delay wall-clock runner; logical clock remains independent. Initial study only; large-scale production needs partitioned journal and checkpoints.
