# Extension API 1.0.0 — pilot contract

Status: implemented technical prototype; pending owner review for production/gameplay.

## Layers

- Engine interpreter: typed, bounded scalar expressions; no arbitrary scripts, IO, DB, time/random generation, or automatic hook into native Engine.
- SDK extension manager: separate package and active registry, immutable versions by interface, SHA-256 active content pin, dependency validation, catalog and call execution.
- Addon event dispatcher: selects active rules with matching input topic; validates event payload, produces causal proposals only. No persistence or automatic redispatch.
- Bridge: exports active public descriptors into DDS snapshot; never exports expression bodies or rule condition expressions.
- Existing SDK node-catalog and native 30 functions remain separate. Game Platform does not yet expose extension nodes.

## Package interface

TTKM.ExtensionPackage: manifest, functions, rules. Manifest requires namespaced id (ext.*), semver numeric version, kind (plugin/addon), title, description, extensionApi, exact engineVersion, exact sdkVersion, dependencies (exact id/version).
Plugin: functions only. Addon: rules only. A function declares local id, title, description, inputs, outputs and expressions. A rule declares local id, title, description, topic, emits, inputs, outputs, condition and output expressions. Runtime package contains declarative expressions; public docs do not.
Ports: number with min/max, boolean, string with maxLength. No loose objects or arbitrary code in v1. Operators: arithmetic, comparison, equality, boolean, clamp, conditional, dependency function calls. Type/arity/schema checks, maximum expression depth 16 and execution budget 10,000.
Install validates package shape, versions and schema; activation checks graph/dependencies, expression types, recursion, topic schema consistency. Install does not execute. Active selection written atomically with exclusive local lock. Disable refuses when other active packages depend on it. Version conflict requires new version, no overwrite through API. A damaged active package fails closed.

## Public APIs (SDK)

| Method | Route | Purpose |
|---|---|---|
| GET | /api/v1/extensions/catalog | Active public contract and catalogHash |
| GET | /api/v1/extensions/inventory | Installed package versions and selection |
| POST | /api/v1/extensions/install | Install JSON declaration, inactive |
| POST | /api/v1/extensions/enable | Activate id + exact version |
| POST | /api/v1/extensions/disable | Disable id |
| POST | /api/v1/extensions/execute | Evaluate pure function |
| POST | /api/v1/extensions/dispatch | Evaluate event proposals |

Mutation endpoints require matching local Origin and Host. No remote access. Local file editing bypasses manager intentionally; do not edit installed versions directly.
Execute requires catalogHash, functionId, packageVersion, inputs, context (explicit UTC now, uint32 seed). Dispatch requires catalogHash, topic, eventId, inputs, context. v1 validates context and includes it in proposal identity; no RNG/clock operator yet.
Dispatch returns ordered proposals with id, causeEventId, sourceInputHash, ruleId, topic, payload, stateWrites false. Same event ID, canonical payload/context and catalog produces same proposal ID; changed payload produces a distinct ID, and the host must reject inconsistent reuse of an event ID; repeated calls do not deduplicate in persistent storage because dispatch is pure. Consumer owns deduplication/commit.
Limits: 48 active packages, 24 declarations per package, 12 dependencies; bounded scalar values, 64 KiB HTTP/package inputs. No automatic dependency installation. No untrusted executable JS addons. Exact version compatibility, not ranges. No in-place downgrade or migration of world data.

## Lifecycle

Research → specification → implement → test → review → stable. Changes to public descriptors or package content generate extension catalog hash and DDS snapshot; native catalog remains unchanged. Manual spec/test evidence remains separate. Game rules are not approved by auto-build.
