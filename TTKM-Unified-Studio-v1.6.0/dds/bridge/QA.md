# Build Bridge 1.0 / DDS 2.1 validation — 2026-12-17
- PASS: official Phase 4.1 exporter invoked in extracted trusted repo. Exported Catalog is byte-identical to the previous DDS 1.0 baseline.
- PASS: first snapshot, 30 functions and 16 type schemas; same source/catalog/base input -> unchanged, no redundant new snapshot.
- PASS (synthetic catalog changes in temporary copy): descriptor edit increments only affected document revision; new function/category added; manual Research bytes retained; historical manual references marked review when SDK catalog differs; malformed catalog, invalid schema ref and removed function with dangling doc ID all blocked, previous snapshot retained.
- PASS: watched changing Catalog automatically published new valid snapshot.
- PASS: source fingerprint changes with unchanged Catalog in disposable source copy flagged sourceDrift.
- PASS: Viewer logic simulated with DOM and data fetch; snapshot pin, lazy loading, auto polling refresh while preserving selected document, release diff display, full audit of 96 document hashes; failed build status retains previous snapshot.
- PASS: Node JS syntax checks. Actual browser/Windows UI not run; Chromium binary unavailable. No Engine/SDK algorithm runtime regression suite rerun. Synthetic changes are not actual SDK features.
- Bridge validation is structural; no complete JSON Schema semantic runtime verification, no automatic design approval.
