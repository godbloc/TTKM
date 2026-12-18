# TTKM 1.5.0 Publisher and Scenario Lab — technical verification
Test environment: disposable Linux bundles, Node v24.24, synthetic projects/characters; user disk untouched.

PASS:
- Package builder reads current SDK contract. ZIP parsing, CRC/SHA-256, incompatible SDK rejection, real unsafe path rejection, immutable same-release rejection. Install, activate, disable, rollback, registry persistence.
- Live: Hub + SDK + Platform ready, editor/viewer version-pinned assets and query forwarding. Import independent Node Editor 1.1.0 package, activation without process restart (same Platform PID), exact export, prior version pinned assets and fallback; live deployed world stepped after UI replacement, restart retained module and World state.
- Scenario Lab: deterministic in-memory report digest repeated, causal ledger, different injected events, bounds, unchanged deployment and no input graph mutation. Worker uses actual World/SDK logic.
- DDS bridge published after module activation, registry declaration shows active release; no app source included.
- Admin backup/restore regression, binding, backup repository, portable packet tests, lock recovery after forced shutdown.
- Direct old 1.4.1 V1 archive creation and restore on 1.5.0 with equivalent fingerprint; old/new World catalog identical; only engine/packages/platform/server.cjs differs (transport adapter).
- Browser asset endpoints and JS syntax checked. Attempted Playwright Chromium run blocked by missing browser binary in this environment; visual and interactive browser QA pending. Optional browser script included. Windows host validation pending.
Limitations: frontend packages trusted, API declaration not enforcement; no arbitrary backend module or component dependency solver, no signed packages, no per-module data migration. Module repository transferred separately from gameplay archives. Scenario Lab uses initial graph state and bounded worker, not live state replay or large-scale entity simulation. User designs for NPC, nghiệp lực, vọng–chân, economy require separate research/verification.
