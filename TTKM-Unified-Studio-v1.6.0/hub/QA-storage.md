# Storage binding QA — Unified Studio 1.2.1
Linux Node.js v24.24.0; disposable stores, no user's real disk data. Windows paths and BAT interaction not run on Windows.
 
- 7 grouped storage-binding unit checks passed: default isolated; existing split SQLite and Platform project detection; profile persistence; missing/wrong root refusal; missing saved domain; unknown hash; exclusive profile and root lock; old profile preserved on invalid save.
- Read-only legacy core.sqlite compatibility inspection passed with one representative stored character. Full legacy migration not newly tested; original Engine owns that migration.
- Live storage smoke passed: open actual persisted character and existing Platform project; create another character over SDK and persist to selected root; no isolated stores created; stop/restart another fresh extracted bundle using same profile reads both characters; missing external root refused with nonzero launch and no empty data store; locks removed on normal stop.
- Original v1.2 full Hub smoke test passed in isolated mode, including live services/catalogs, automatic docs rebuild, source-change detection, runtime restart and graceful shutdown.
- No algorithms, SDK catalog, extension execution, or World runtime code changed. No legacy concurrent writer protection beyond explicit stop instruction and cooperating Unified locks. No automatic merge, backup restoration or migration done by Hub. Existing mode may result in native Engine migration/write; always back up first.
 
Tests: node hub/tests/storage-binding.cjs. Run python hub/tests/storage-smoke.py on a disposable extracted bundle with free ports. Isolated Hub smoke uses a fresh TTKM_STORAGE_CONFIG profile.
