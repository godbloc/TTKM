# TTA-2.0 Phase 1 — Inventory and baseline
Source: SDK 1.0.2 / Engine 6.7.37. No production code changed. This is an additive migration preparation release, not a pure Engine release.

- inventory.json / inventory.csv: static file inventory, proposed ownership, literal require dependencies, heuristic side-effect flags and SHA256. Scope app/core, app/public (direct files), html. Dynamic dependencies and transitive purity require manual review.
- baseline.json (optional fixture archive from Phase 2.2): original outputs for 18 calculate inputs (2 genders × 3 levels × 3 cultivation layers), four catalogs, public export names, legacy loader file list and engine hash. Contains full output, not only checksums.
- baseline.hash.json: Phase 2.2 canonical SHA-256 of original result per input/catalog.
- baseline.cjs: run `node architecture/phase1/baseline.cjs` to compare current behavior. Capture refuses to overwrite existing baseline.
- audit.py: optional Python 3 inventory regeneration.

## Migration boundaries
Engine: pure calculations, explicit seed/time/context, no database or UI. Existing VM loader and filesystem hashing remain until Phase 2. createCharacter uses random UUID and time; split identity allocation. destinyPreview defaults to current time; make time explicit. equipment imports database; extract formulas. forge has in-memory draft maps; move state to Platform. karma imports population; extract required cell utility. Preserve existing rank rules and all original content without reinterpretation.
SDK: API, schemas, data providers, labs, registry. Existing database module is mixed; separate master-data access from player persistence. Existing SDK launcher and port remain unchanged.
Platform: project data, Node Editor, graph compiler, world/quest/character editors, runtime and build. No dedicated Node Editor found by filename in this inventory; inspect embedded editors before migration. UI ownership is provisional.

## Phase 2 acceptance
Extract pure functions incrementally, compare against baseline and existing tests; preserve hash compatibility explicitly, never silently change sealed character semantics. Add deterministic tests for seeded functions, no input mutation and dependency boundaries. No player data migration in Phase 1.

## Tests
Node 22.16.0: baseline capture and replay, game-sdk.cjs, character-engine.cjs passed. Full suite and Windows UI not tested.
