# TTKM Phase 2.2 — Engine & SDK Storage Optimization

Engine package 7.0.0-alpha.2.2; preserved public API v1 and historical Engine 6.7.37 data identity. No balance formulas changed.

## Canonical source
- 34 original scripts moved byte-for-byte to packages/engine/algorithms. VM compiles scripts once per process and runs them in separate contexts. Browser legacy URL /ttkm/<script> is routed to those same files by the SDK server. UI-only scripts/HTML are left in app/core/legacy; use HTTP, not file://.
- Destiny/incarnation modules and three JSON configs live in packages/engine/{destiny,incarnation}; legacy CJS paths are compatibility redirects. Old conf/destiny and conf/incarnation are removed in the clean release. Any custom edits to these configs in external installations must be reviewed manually; the shipping release preserves the original rules.
- Legacy hash computed from canonical sources with historical import spelling restored for the two moved CJS modules. Original hashes, seed manifest and API output contracts retained. Do not edit the rules without consciously versioning them.

## Tests and release
- architecture/phase1/baseline.hash.json has 18 input/expected SHA-256 pairs plus 4 catalog hashes, original Engine hash, export and script lists; generated from Phase 2.1 baseline without recomputing expected outputs from the changed engine. Hash uses recursively sorted JSON object keys, preserves arrays. Full fixture distributed separately for debugging; optional unpack into this package's root. baseline.cjs verifies it if present.
- architecture/phase2/build-bundle.cjs now verifies the canonical source instead of recreating the duplicate bundle.
- Run architecture/phase2/Run-Tests.bat or node architecture/phase1/baseline.cjs and node architecture/phase2/test.cjs.
- Node >=22.13; regression environment Node 24.24.0. No dependencies to install.

## Data
Phase 2.1 ProgramData selection unchanged. All files under data/ are preserved. Config remains under ProgramData/TTKM-SDK/settings.json (schema 2). Use separate clean extraction rather than overlaying the older package; overlay would retain redundant files. Stop old Engine/SDK, backup ProgramData/TTKM and optional SDK data, then launch SDK. No automatic data copy/delete/merge. Never run two writers on the same live database.

## Limits
This is a storage/loader improvement, not a full removal of legacy VM helpers or extraction of database-coupled services. Not a Phase 3 SDK registry. No RAM savings claimed without measurement. Windows-specific UI, live user data and external custom config not verified. Legacy scripts are loaded at process startup; restart on changes.
