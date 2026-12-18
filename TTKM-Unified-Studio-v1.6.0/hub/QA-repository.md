# QA — Backup Repository 1.4.0
Node 24.24 Linux, disposable data. No user disk touched.
- node hub/tests/backup-repository.cjs: default/custom persistence, list excludes partials, safe name and ID, active root refusal, one-use ticket, generated restore parent, missing root refused.
- node hub/tests/portable-data.cjs and session-lock.cjs: prior integrity and lock recovery regression checks passed.
- python hub/tests/admin-smoke.py: HTTP/API and actual server runtime integration. Named backup abc, saved repository, active data root refusal, exact downloaded bytes and consumed ticket, import verification and truncated import rejection, complete archive list; move repository and missing configured root error; restore corrupt archive rejected; successful restore by ID into generated restored directory, character, project, assets, event history/tick and plugin selection preserved, persistent restart. No source overwrite.
- HTML ID/JS syntax checked. Windows execution and actual browser visual validation pending. Local-only admin, no remote authentication. Archives not encrypted; disk usage depends on number of retained backups/working copies. No automatic cleanup.
