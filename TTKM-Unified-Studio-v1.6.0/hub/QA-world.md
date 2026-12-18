# QA — Unified Studio 1.2 World Event Engine
Linux, Node.js v24.24.0. Executed on disposable world state and disposable extracted bundle, no real data.

## World engine unit test: 9 grouped checks pass
1. World node catalog (10 node types), native catalog hash preserved.
2. Complete graph validation, unknown edges/cycles, types, duplicate writers, undeclared targets and catalog drift.
3. Periodic schedule, Plugin/Addon, acceptance, next-tick causal child; two fresh runs exact state/trace equality.
4. Native SDK calculation, dedup external event ID, conflict and invalid payload.
5. Authored pure SDK subgraph pinned; nested graph trace and output.
6. Boolean guard and dependent skip; positive branch executes.
7. Transaction rollback discards earlier staged write and child emit, preserves state/sequence.
8. Positive child delay and causal depth bound.
9. Persisted runtime, optimistic draft revision, duplicate deployment refusal, reload and read-only event trace.

## Live integration: passed
- Hub/SDK/Platform/DDS healthy and native, Extension, World catalogs match DDS.
- Editor and Viewer HTML/CSS/JS endpoints HTTP 200; World catalog leaf available in DDS.
- Compile/save/deploy immutable draft at tick 0; mutation with no Origin denied.
- Tick 1 market transaction, next tick causal child, committed pressure/severity and real per-node trace.
- Real interval runner advances logical ticks; Pause stops it.
- Disable Addon invalidates deployed catalog; step refused with 409; restore same version and World/DDS hashes match again.
- Stop/restart Hub restores tick, state, event ledger; runner paused.

Commands: `node engine/packages/world/test.cjs` from bundle root; `python hub/tests/world-smoke.py` from disposable full bundle. Both assume included demo packages activated. Native 6 Phase 3/4/4.1 tests, Extension 11 grouped checks run again (see release verification). No visual browser UI test because Chromium binary unavailable; HTTP assets and JS syntax checked. No Windows launcher test, production scale, concurrency beyond single-host lock, migration of old runtime, gameplay balance, long-running scheduler stress.
