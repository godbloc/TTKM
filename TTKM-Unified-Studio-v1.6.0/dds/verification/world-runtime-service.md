# World Runtime Service — verification record (1.6.0)

Local Linux / Node.js 24.24.0, disposable copy and test profiles, independent temporary World root. Technical review only, no gameplay approval.
- Store test: additive transactional design import, rejection of instance migration and missing location, native SDK character creation, owner isolation, persistent external event dedup/conflict, legacy snapshot import without modifying source, restart.
- Live HTTP test: World/SDK/Platform/DDS independent services, Client and Building pages served, design commit/deploy/retry, native character entry and graph ledger, same-origin/internal-secret access and owner session isolation. World advances when Platform stops; Platform restarts; Hub detects forced World child exit and starts it without deleting locks; independent clean World stop/start; World clock and character persist on Hub restart; pause works; no runtime JSON written into Platform.
- Admin test: original Engine and Platform roots linked, invalid binding preserved, backup V2, integrity checking, corrupt archive refused, restore on new bundle path, restored engine/player/world clock/state/ledger/plugin registry, persisted new World root, old roots and backup archive unchanged.
- V1 archive compatibility: actual archive created by prior 1.4.1 code restored with reviewed normalized Platform fingerprint; World catalog unchanged. Portable-data integrity/path tests passed.
- Publisher unit: install/activate/rollback/disable, package and API validation, deterministic scenario lab.
- No Windows execution, public multiplayer, throughput benchmark or multi-host failover verification. No claim of production readiness.
