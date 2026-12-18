# Lock recovery 1.3.1
Node.js 24.24, Linux, disposable local data.
- Unit: v1.3.0 profile stale recovery and archive; live/foreign/unknown/unverified owners refused; legacy root requires matching reclaimed profile; token-safe release and interrupted recovery guard; all passed.
- Live smoke: old v1.3.0 bundle/profile/two external data root lock records recovered; old profile byte-identical; SDK character count preserved; duplicate startup refused; forced supervisor kill and reconnect; children eventually closed ports; next start recovered current lock records and read same character; normal stop removed active locks, stale evidence retained.
- Original storage-binding and portable-data suites passed. Engine/SDK/Platform/World files compared byte-identical to 1.3.0. DDS Bridge regenerated.
- No Windows host execution, no real user disk changed. Local filesystem only. Cannot guarantee safety with independent legacy writers or foreign/shared data roots. PID reuse blocks rather than auto-removing. Malformed lock or abandoned recovery guard needs human verification.
- Run: node hub/tests/session-lock.cjs, node hub/tests/storage-binding.cjs, node hub/tests/portable-data.cjs; python hub/tests/lock-smoke.py on a disposable copy with free ports.
