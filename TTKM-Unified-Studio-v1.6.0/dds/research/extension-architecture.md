# Pre-design Research — Engine/SDK extensions

## Existing constraints

Native Engine exposes a fixed 30-function allowlist, deterministic execution and explicit context. SDK registry maps 30 functions and has a content hash pinned by Platform. Existing TBHX addon is a combat/equipment binding system with its own persistence; it is not a generic world-event extension contract. Replacing those contracts would invalidate existing graphs and documentation.

## Alternatives

| Approach | Trade-off |
|---|---|
| Native JavaScript dynamic loading | High expressive power; arbitrary process privileges, unbounded work and hidden dependencies. Not selected for first phase. |
| Merge extension functions into native SDK catalog | Convenient node listing; changes existing catalog and graph compatibility. Not selected until migration/adapter research. |
| Separate typed declarative contract | Bounded pure calculations, explicit dependencies and versioning; limited operators, no direct core state writes. Selected for prototype. |

## Design hypothesis

Plugins expose new pure functions; addons observe typed events and propose consequences. The world simulation will decide whether to commit a proposal later under domain rules. Deterministic provenance is important to nghiệp lực / nhân quả, but no numeric law of karma or Vọng–Chân is defined here. The sample economy threshold is an architectural demonstration, not approved canon.

## Open research

World transaction ownership, event ordering across ticks, event identity/replay policy, conflict resolution, mod-specific state and migration, graph authoring adapter, permission scopes and trusted native extension isolation. Do not implement automatic world consequences before these are specified and tested.
