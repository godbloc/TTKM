# 6. Storage độc lập
Windows: %ProgramData%\TTKM-Platform\settings.json và projects\<project-id>\graphs\<graph-id>.json.
Linux/macOS: $XDG_DATA_HOME/TTKM-Platform hoặc ~/.local/share/TTKM-Platform.
TTKM_PLATFORM_ROOT chỉ dùng để tùy chỉnh đường dẫn rõ ràng hoặc test. Port mặc định 6980 khác SDK mặc định 6970, không thay đổi SDK settings hoặc dữ liệu cũ.
Tự tạo kho nếu thiếu; không tạo DB Engine, không copy seed data, không xóa project. Sao lưu thư mục TTKM-Platform để giữ graph. Mở graph nhiều cửa sổ dùng revision check; Save As khi xung đột.
