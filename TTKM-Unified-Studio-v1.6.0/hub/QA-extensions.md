# QA — Unified Studio 1.1 extension pilot

Linux / Node.js v24.24.0. On disposable registry/bundle.

- Engine plugin test: 11 grouped tests passed (install/idempotence/version immutability; compatibility/unsafe keys; dependencies; public declaration; deterministic pure calculation; input/version/context/hash; causal event; disable guard; invalid operators/recursion; tamper; stale hash).
- Extension smoke test: live Hub + SDK/Platform + DDS health; extension and native hashes match; manager HTML HTTP 200; pure function execution and event dispatch; mutation Origin guard; disable triggers DDS rebuild; live selection without runtime restart; active DDS leaf accurate and stale extension hash rejected; restoring selection reselects prior release; graceful stop all services.
- Six native Phase 3/4/4.1 tests run again and passed (see baseline QA). The original full Hub smoke test also passed on v1.1, including source-change snapshot, runtime restart and restore.
- Native SDK catalog hash remains add5bf124557eca23b0b3e5ac4c1912ad3a1f0843376311fcd99185476f43940 (30 functions, 16 types).

Repeat: from engine run `node plugins/test.cjs`. From disposable bundle root with ports free, run `python hub/tests/extensions-smoke.py`. Both tests use separate registry/copy; the live smoke test expects the two supplied demo packages enabled and should not be run on a development bundle with active user data.
Not tested: Windows launchers, browser rendering or UX interaction, long-lived load/concurrency, executable third-party plugins, world-state commits, graph editor extension nodes, Phase 5.1 migration. HTTP/API and JS syntax verified, not visual certification.
