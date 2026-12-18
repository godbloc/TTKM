# TTKM Extension API 1.0.0

Plugin mở rộng hệ thống hàm; Addon mở rộng quy tắc xử lý sự kiện. Đây là pilot declarative extension, không phải định dạng TBHX chiến đấu truyền thống, không nạp DLL/JS tùy ý.

## Từ Hub (cách nên dùng)

Start-TTKM.bat → Engine / SDK → **Plugin / Addon Studio**. Chọn package JSON, Cài đặt (inactive), Enable. Dependency phải được cài và kích hoạt đúng phiên bản trước. Disable addon phụ thuộc trước khi disable plugin. Module mẫu đã được cài và bật để thử ngay; không thay đổi thế giới thật.

Function & Event Lab kiểm tra dữ liệu đầu vào và trả kết quả JSON. Mặc định có ví dụ ext.world.market.pressure (supply=10, demand=16 → pressure=1.6), và world.market.tick → một proposal thiếu hụt nếu pressure > 1.25. Các ngưỡng này là dữ liệu minh họa chưa được duyệt; không phải hệ thống kinh tế chính thức.

## CLI (từ thư mục engine/)

- `node plugins/cli.cjs list`
- `node plugins/cli.cjs catalog`
- `node plugins/cli.cjs install plugins/examples/market.plugin.json`
- `node plugins/cli.cjs enable ext.world.market 1.0.0`
- `node plugins/cli.cjs enable ext.world.shortage 1.0.0`
- `node plugins/cli.cjs disable ext.world.shortage`
- `node plugins/cli.cjs disable ext.world.market`
- `node plugins/cli.cjs execute <request.json>`
- `node plugins/cli.cjs dispatch <event.json>`

Use `require('@ttkm/sdk').extensions` when resolving that installed package, or `require('./packages/sdk').extensions` from engine. Native SDK registry functions continue unchanged.

## Develop one package

1. Start with DDS pre-design research/spec for its domain. Decide the interface and deterministic behavior before authoring.
2. Copy a JSON sample to a new file; assign an independent namespace ext.vendor.module, version, title/description and exact Engine/SDK versions. Specify typed input/output ports (number with min/max; boolean; string with maxLength).
3. Define pure expressions using the v1 scalar operator vocabulary. Each input expression refers to one declared input using the "input" key; operators use "op" and "args"; call uses "call", "inputs", "output", and must target a function in self/a declared dependency. Constants are scalar values.
4. Addon rules declare topic, emits, typed ports, Boolean when condition and outputs. Only propose consequences. Never treat a proposal as committed state.
5. Install, activate and test nominal/boundary/failure cases. Install checks envelope; activation checks complete typed graph. No raw JavaScript or executable packages accepted.
6. SDK catalogue changes on activation. Bridge exports the public catalog into DDS automatically when Hub is running. Update research/spec/test evidence manually, obtain review.
7. For an update, make a new package version (same id, new version); install then activate. One active version per id. The manager refuses activation if this would break active dependents. Disable dependents first and re-enable compatible versions. Rollback by selecting a compatible older installed version. Do not edit installed package files in place.

## Storage & safety

`plugins/packages/<id>/<version>.json` contains runtime declarations (including expression data). `plugins/active.json` records active IDs/versions and content hashes. Back up both (stop Hub before backup). They are source configuration, not character database. Keep copies separate from workspace-data. Lock prevents concurrent local mutations; do not remove unless verified no mutation is running. Atomic selection update; incorrect dependency/config leaves old selection unchanged.
An active package with wrong hash or malformed content fails closed. Restore original version files; if needed, disable dependency group in a controlled offline recovery. Registry does not protect against an owner who can edit all local files. It is not a sandbox for untrusted executable code because executable packages are not supported.

## API examples

GET /api/v1/extensions/catalog returns public descriptors and catalogHash. To execute, use a current hash:

```json
{
  "catalogHash": "<active catalog hash>",
  "functionId": "ext.world.market.pressure",
  "packageVersion": "1.0.0",
  "inputs": {"supply": 10, "demand": 16},
  "context": {"now": "0620-01-01T00:00:00.000Z", "seed": 1}
}
```

POST the request to /api/v1/extensions/execute. It returns pressure=1.6 for the demo. For event dispatch:

```json
{
  "catalogHash": "<active catalog hash>",
  "topic": "world.market.tick",
  "eventId": "demo:market:001",
  "inputs": {"supply": 10, "demand": 16},
  "context": {"now": "0620-01-01T00:00:00.000Z", "seed": 1}
}
```

POST /api/v1/extensions/dispatch. The output has proposals with deterministic causation IDs and typed payload. No RNG or clock operators in v1; context is explicit and validated, used in proposal identity. No automatic state mutations, no persistence, no implicit recursive event dispatch. A future world host must decide, log, deduplicate, and commit.

## Test

`node plugins/test.cjs` runs on an isolated temp registry, does not edit the development selection. See DDS research/extension-architecture.md, specifications/extension-api.md and verification/extension-pilot.md, and hub/QA-extensions.md. Current limitations: exact Engine/SDK versions, scalar ports, no direct native SDK calls inside DSL, no extension nodes in legacy pure SDK Graph Editor; World Graph Editor v1.2 supports extension functions and explicit Addon Dispatch routes, no dynamic executable code loading, no signed distribution system. These are next-phase research items, not implemented functionality.
