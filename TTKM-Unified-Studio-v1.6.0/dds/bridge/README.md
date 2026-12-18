# TTKM DDS Build Bridge 1.0
Node.js >= 22.13; no npm dependency, no external AI calls. This tool extracts only public declaration data, not Engine/SDK implementations. Use the tool with a trusted extracted repo; the --engine mode executes that repo's official SDK catalog exporter. --catalog only parses JSON.

## Two integration paths
### Direct Engine/SDK build hook (recommended)
After compiling/building and passing software validation, invoke from your build script:
```bat
node "C:\TTKM-DDS-v2.1\bridge\build.cjs" --engine "C:\TTKM-Architecture-2.0-Phase4.1"
```
The adapter calls the existing architecture/phase3/export-catalog.cjs. If a future release changes exporter paths or contractVersion, export a supported public Catalog and use --catalog, or implement a versioned adapter. The bridge checks the hash from the official Catalog. A nonzero exit indicates no new snapshot was published (check status.json); do not treat it as successful documentation build.

### SDK public Catalog pipeline
```bat
node "C:\TTKM-DDS-v2.1\bridge\build.cjs" --catalog "C:\TTKM\architecture\phase3\TTKM-node-catalog.json"
```
This is useful if Engine/SDK builds on another machine. Catalog alone cannot detect implementation changes that leave the declared hash unchanged. Copy only the catalog output over, preferably through atomic file replacement.

## Development watch
- With extracted trusted Engine/SDK source, run Watch-Docs.bat. Paste the absolute root folder (no surrounding quotes) or drag the folder onto the BAT. Watches packages/engine and packages/sdk (excludes node_modules, .git, coverage, dist, build), waits for stable source stats and invokes export. It does not watch all application/game assets or automatically execute tests.
- With exported JSON, run Watch-Catalog.bat. Paste absolute catalog file path or drag the JSON onto BAT. Watches content digest, debounces partial writes. 
- For one-off use, run Build-Docs.bat with extracted trusted repo path.
- Open Start-Viewer.bat separately. Keep both consoles running while working.
- The watch retries on the next source/catalog change, not endlessly after a failed identical input. Exit Ctrl+C. Manual base document changes require running Build-Docs again (after updating their declared hashes and revisions).

## Data flow
1. Official exporter creates Catalog in temporary location; Bridge validates format, version, catalog hash, ID/port declarations, and local schema refs.
2. Split each function/type into its own file. Unchanged content hash preserves revision; changed content increments revision relative to previous active snapshot; added/deleted IDs recorded in delta. Reusing an older release preserves its immutable revisions/report from original publication.
3. Build in staging, copying only registered base documents/registries. Preserve original Research/Spec/Decision/Canon bytes. If catalog differs from original baseline, emit review metadata for historical manual Reference/API/Platform/Domain. No new prose is synthesized.
4. Validate all registry paths, hashes and document references. A removed function with remaining references blocks publication; report the affected IDs, update the relevant research/specification or migration plan explicitly, then rebuild.
5. Rename complete snapshot and atomically switch current.json. Previous snapshots remain available. Dashboard pins every read to the selected releaseId, polls pointer/status every 3 seconds, and refreshes the same document if it still exists.
6. A generated release remains declared (not verified/approved); test/approval/redefinition are separate lifecycle gates.

## Storage
bridge-data/current.json — active immutable snapshot identity.
bridge-data/status.json — latest attempt, success/unchanged/failure.
bridge-data/snapshots/<releaseId>/manifest.json — exact Engine/SDK versions plus hashes.
bridge-data/snapshots/<releaseId>/releases/live-sdk.json — delta, impact, review warnings.
bridge-data/build.lock.lease.sqlite — dedicated OS-backed SQLite writer lease; its presence is not a lock. Legacy build.lock is removed after acquiring the lease. Process death releases the lock. Never delete the lease database while running. Stop old bridge versions before upgrading.
Each distinct input produces a full snapshot of registered DDS documents (not source implementation) for safe historical retrieval. This version does not automatically prune historical snapshots or perform delta distribution; backup before manually removing old inactive snapshots. Unchanged inputs skip new snapshots. The source fingerprint is a separate digest, not a replacement for SDK's declared Engine hash. Source drift with identical Catalog signals a need to retest, not proof of behavioral change.

## Scope limitations
Only TTKM.sdk.registry contract 1.0.0 (Phase 4.1 tested). No automatic extraction of Visual SDK, Authoring SDK, Game Runtime events, Platform native nodes, or OpenAPI yet; add adapters for their public declarations. SDK description and schema changes are structurally detected; Bridge cannot certify mathematical correctness, compatibility or complete feature coverage. User design approval, actual test reports, and Reference redefinition remain separate from automatic generation. Project Sources uploads remain manual via AI Context Export. HTTP viewer uses local read-only server; directory mode cannot continuously access file system changes.
