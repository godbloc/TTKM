# Legacy HTTP API v1

GET info, pages, assets, skills, cultivation, tuong, koan, npcs. Catalog có q, offset, limit 1–100. POST calculate, character, trial, score, matrix, roll, judge. Envelope {ok,data} hoặc {ok:false,error}. SDK gốc trả data. Character và trial là preview, không ghi nhân vật. Trial nhận hai descriptor input/options, seed uint32, maxRounds 1–30. Matrix 4x4, 19 Cục; roll và judge dùng seed chuỗi. Xem /api/v1/info cho payload mẫu thực tế. Body tối đa 65536 byte. Server bind loopback; CORS mặc định cho https://ttkm.xnest.info và local origin cùng port. Không coi CORS là authentication; không public toàn bộ server lên Internet.

## Phân tầng
HTML game -> SDK client -> /api/v1 -> core/web-api.cjs -> engine.cjs (VM legacy) / character-engine / assets -> dữ liệu. Các module karma, incarnation, equipment, forge, effects, awakening, dialogue, narrative, atlas, addons, database là nghiệp vụ server; chưa được công bố toàn bộ trong API v1. Không gọi API quản trị để giả lập gameplay production. Tượng, Công pháp, Công án và Võ học có catalog riêng; không xác nhận tính nguyên bản lịch sử của kinh văn.
