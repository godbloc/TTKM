# Unified Studio 1.4.1 — OS Lock Recovery verification
Environment: Linux, Node 24.24, disposable bundle copies and synthetic data only. No changes to actual Windows installation.
- session-lock.cjs: malformed, empty, reused PID / foreign marker, abandoned recovery directories, same-process exclusion, cross-process exclusion, forced child exit; retained SQLite lease is reusable.
- lock-smoke.py: existing Engine/Platform roots and saved character; legacy root/profile/bundle/world/registry/DDS markers; duplicate Hub refused; kill Hub, immediate start, root and profile preserved; normal stop.
- storage-binding.cjs, portable-data.cjs, backup-repository.cjs: binding/validation, archive integrity/format, exact lease exclusions and repository.
- admin-smoke.py: apply and reload different roots, invalid apply, backup and verified import/download, bad archive rejected, missing root recovery, restore into a new installation, character/asset/project/world tick/state/ledger/plugins survive; restart persists paths.
- Core Engine/SDK/Platform/World source unchanged. DDS registry documents rebuilt.
Limits: Windows not executed; Node >=22.13 required; local drives only; older versions and independent writers must be stopped. An active owner, occupied port, permission failure or actual data corruption is a legitimate error, not a stale marker.
