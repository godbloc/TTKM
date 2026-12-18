# SDK Registry transport
- Các descriptor SDK công bố POST /api/v1/execute qua transport ttkm-sdk-registry.
- Đọc input/output/context/schema từ Function Declaration.
- Không suy diễn HTTP request wrapper, error schema hay auth khi chưa xác minh; candidate-state không ghi DB.
- Xem Phase 3 catalog gốc để đối chiếu runtime.
