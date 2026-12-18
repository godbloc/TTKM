# QA — Admin Dashboard / Data Portability 1.3.0
Linux Node 24.24.0, disposable copies, no user disk touched.

- node hub/tests/storage-binding.cjs: seven grouped checks passed.
- node hub/tests/portable-data.cjs: seed-only/binary asset; compression/verify/restore; incompatible runtime refusal; wrong file checksum despite valid gzip; traversal refusal; backup-destination recursion refusal.
- python hub/tests/admin-smoke.py: launched actual services against persisted character + platform project; folder browser and session restriction; bad root preserves profile and old runtime; switching between roots confirmed via SDK API; persisted world tick and ledger; backup file verified and runtime reloaded; second bundle with original roots removed presents repair dashboard without seed fallback; truncated file refused without profile change; restored character, custom asset, project, world tick/state/ledger, plugin selection and persistent root; old sources and original archive intact.
- No Engine/SDK/Platform/World file changes. Windows BAT and actual browser visual rendering not executed (Chromium binary unavailable). Remote admin auth, crash-atomic multi-filesystem commit, and independently running legacy writers not covered. See DATA-BINDING.md.
