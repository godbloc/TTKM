> Historical Phase 2 design. Phase 2.2 replaces the bundled copies with canonical algorithm files and hash fixtures; see ../phase2.2/README.md.

# Phase 2 — Engine extraction (incremental)

Engine package `packages/engine` is independently importable with Node 22.13+. No HTTP, SQLite, external npm packages or application paths are needed. `index.cjs` exposes an allowlisted JSON execution interface. Example:

```js
const E = require('./packages/engine');
const result = E.execute('calculate', [{birthDate:'2000-01-01',gender:'nam',level:24,layer:12}], {now:'2026-12-16T00:00:00.000Z',seed:1});
```

`createCharacter` also requires an explicit `id`. Each call initializes a separate VM context; clock and RNG are injected. The trial API retains its original explicit trial seed; context seed controls legacy implicit RNG, not the trial's own seed. Host callbacks are not part of the JSON contract. This is not a sandbox for untrusted code.

`app/core/engine.cjs` is the compatibility adapter, retaining original hash calculation and historical hashes; it loads the extracted runtime with original clock/RNG/UUID defaults. Existing UI and browser legacy files remain in place. The bundle is a generated snapshot of 34 scripts; parity is checked by the phase2 test. Destiny and incarnation configs are packaged copies. Do not edit generated bundle independently. `build-bundle.cjs` regenerates script/config snapshots from legacy source; a changed algorithm requires a new reviewed baseline and manifest hash, not silent baseline replacement.

This is a transitional extraction, not a complete purity certification. Legacy profile code still contains unused browser persistence helpers inside the bundle. Database-coupled equipment, forge, assets, effects, addons and character services remain in app/core. No SDK registry or Platform migration is performed. Existing launcher/settings unchanged. VM initialization per call is not optimized for real-time game loops. Only selected regression tests were executed; Windows and full HTTP suite not verified.

Run `node architecture/phase1/baseline.cjs` and `node architecture/phase2/test.cjs` from root. Existing `Start-SDK.bat` still starts SDK manager.
