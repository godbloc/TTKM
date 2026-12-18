# Evidence from source — not rerun

Node 22.16.0: `node app/tests/web-api.cjs` PASS 15 endpoints, 85 assets, 96 skills, 60 tượng, 60 công pháp, 30 công án, 0 NPC approved trên kho test mới, 95 Cục, CORS, giới hạn đầu vào, preview không ghi draft, HTML link/script checks. `node app/tests/game-sdk.cjs` PASS wrapper mock, pagination, local save. Chưa chạy toàn bộ suite, chưa kiểm tra trình duyệt đồ họa, chưa có authoritative gameplay session/inventory/save/multiplayer. Studio mới là lab tích hợp, không phải game RPG hoàn chỉnh. Game Kỳ Cục gốc giữ nguyên.



node architecture/phase4.1/test-content.cjs
node architecture/phase4.1/test-media-http.cjs
node architecture/phase4/test-platform.cjs
node architecture/phase4/test-http.cjs

Đã chạy các tests Node.js và HTTP trên Linux, test media PNG nhỏ sử dụng fixture nhân tạo, không đụng dữ liệu thật. Kiểm tra cả JS syntax và HTML ID. Chưa kiểm thử Windows, tương tác kéo-thả bằng browser thực hoặc codec playback từng định dạng.
