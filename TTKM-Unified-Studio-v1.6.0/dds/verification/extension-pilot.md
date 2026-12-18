# Extension pilot — verification scope

Run the included Engine plugins/test.cjs on a disposable registry. Eleven grouped checks passed under Linux Node.js v24.24.0: inactive install, idempotency and immutable conflict; incompatible version and unsafe keys; dependencies and atomic activation; public declarations; deterministic calculation, bounded inputs/results and no mutation; stale hash/version/context rejection; causal events with correct dependency and threshold; dependent disable refusal; invalid operator and recursion; active package tamper rejection; disable and stale execution rejection.

This test validates the prototype selection/contract semantics, not actual gameplay balance or a complete world simulator. Integration checks are recorded separately in hub/QA-extensions.md; no Windows BAT or browser visual certification. No proof of secure isolation against a user with arbitrary filesystem/process privileges.
