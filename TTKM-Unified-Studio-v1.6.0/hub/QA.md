# TTKM Unified Studio — Báo cáo kiểm tra tích hợp 1.0

## Môi trường

Linux, Node.js v24.24.0; Python 3 cho smoke test. Môi trường này không kiểm thử thực tế Windows/BAT hoặc render UI trong trình duyệt. Các đường dẫn BAT được thiết kế cho Windows, chưa xác minh trên máy Windows. Không có kiểm thử tải dài hạn, concurrency nghiệp vụ hoặc migration Phase 5.1.

## Kết quả smoke test (đạt)

Chạy trên bản sao có dữ liệu riêng, thực sự khởi động các service:

- Startup Hub, Engine SDK, Platform, Viewer; Bridge hoàn tất startup. SDK và Platform cùng hash Catalog với DDS.
- HTTP HTML endpoints của Hub/SDK/Platform/Viewer và manifest snapshot truy cập được.
- POST action không có origin/session bị từ chối.
- Khởi động Hub lần thứ hai bị từ chối, không làm gián đoạn phiên đang chạy.
- Build thủ công và bật/tắt watcher hoạt động.
- Thay đổi tạm thời một comment của engine/packages/engine/index.cjs → tự build snapshot mới; sourceDrift và cảnh báo restart được bật, catalog không đổi đúng với thay đổi comment.
- Khởi động lại runtime → PID SDK và Platform đổi, catalog khớp, cảnh báo restart tắt.
- Phục hồi byte nguồn → Bridge chọn lại release baseline.
- Stop CLI → tất cả service đóng, port rỗng, lock xóa.

Baseline snapshot: 30 functions, 16 type schemas, 28 registry, 96 tài liệu. Catalog hash: add5bf124557eca23b0b3e5ac4c1912ad3a1f0843376311fcd99185476f43940.
Smoke test không chứng minh việc sửa schema thực tế tương thích với dữ liệu; thay đổi thực hiện là comment thử nghiệm, sau đó đã phục hồi.

### Chạy test lại

Giải nén thêm một bản riêng, không chứa dữ liệu thật, không chạy song song với phiên khác dùng cùng các port. Ở thư mục root:
```
python hub/tests/smoke.py
```
hoặc `py hub/tests/smoke.py` nếu Windows có Python launcher. Test tạm sửa source Engine và khôi phục trong finally; tạo snapshot thử, log và dữ liệu chạy thử. Không dùng trên bản đang phát triển hay sản xuất. Xóa bản thử khi hoàn tất.

## Bộ test gốc đã chạy lại (đạt)

Từ engine/:
- node architecture/phase3/test-registry.cjs
- node architecture/phase3/example-consumer.cjs
- node architecture/phase4/test-platform.cjs
- node architecture/phase4/test-http.cjs
- node architecture/phase4.1/test-content.cjs
- node architecture/phase4.1/test-media-http.cjs

Không đổi code Runtime, Engine, SDK hoặc Platform để vượt qua test.

## Kiểm tra đóng gói

- Đối chiếu trực tiếp với archive gốc: 354 file engine nguyên byte, 265 file DDS nguyên byte (bao gồm snapshot ban đầu).
- Kiểm tra syntax Hub start.cjs và web/app.js.
- workspace-data, runtime lock, log test và snapshot tạm không có trong ZIP.
- Đây là kiểm tra tích hợp kỹ thuật, không phải chứng nhận thiết kế gameplay hay Windows production.
