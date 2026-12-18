# DDS Build Bridge — Specification

Contract dự kiến/current experimental: đọc TTKM.sdk.registry 1.0.0, tạo leaf JSON per function/type và bản chụp registry.
## Input
- --engine: đường dẫn trusted extracted repository có architecture/phase3/export-catalog.cjs và packages/engine, packages/sdk.
- --catalog: đường dẫn public catalog JSON đã xuất; không thực thi mã ở chế độ này.
- --watch: tự quan sát thay đổi và debounce; chỉ sử dụng nguồn tin cậy; mặc định build một lần.
## Output
- bridge-data/snapshots/<releaseId>/ gồm các Registry/Declaration và manifest; không gồm mã Engine/SDK.
- bridge-data/current.json: releaseId, versions, hashes. Chỉ đổi sau khi snapshot viết xong và validate.
- bridge-data/status.json: published / unchanged / failed. releases/live-sdk.json: delta added/changed/removed/unchanged, impacted IDs, version warnings, provenance.
## Invariant
- Nguồn gốc DDS không bị sửa; bản snapshot có thể tái truy xuất.
- Nội dung Function/Type được lấy nguyên descriptor và đổi local $ref; revision chỉ tăng khi leaf hash đổi.
- Unique IDs, valid hash, schema ref và document ref; không publish snapshot thiếu tham chiếu. Khi fail giữ current pointer cũ.
- SDK contractVersion không hỗ trợ bị từ chối. Mô tả thủ công vẫn là Phase 4.1; khác baseline đánh dấu review.
- Auto-build là declared; không thay thế Engine SDK tests, approval, redefinition. Contract không đổi nhưng source fingerprint đổi là cảnh báo cần kiểm thử lại.
## Viewer
HTTP localhost polling current/status; ref/path đọc từ prefix snapshot được pin theo releaseId. Chế độ file:// không auto-sync. Chỉ đọc, không gọi API Engine.
## Acceptance
No-op cùng input; thay đổi descriptor tăng revision; thay đổi source không đổi Catalog vẫn tạo snapshot fingerprint mới; hash sai hoặc thiếu reference không đổi current; export report và tự nạp snapshot.

