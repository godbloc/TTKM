# Gameplay Runtime (DRAFT)


Management UI (dot map, inspector, event journal, time controller) → Game Runtime (clock, scheduler, command validation, event orchestration, NPC decisions) → Platform/SDK → Engine. World state, inventory authoritative, relations, knowledge, event journal, snapshots thuộc game runtime. Storage SQLite, seed/replay, các chu kỳ tick là phương án nghiên cứu, chưa chốt. Prototype trước đây chỉ minh họa giao diện, không phải engine tích hợp. Không lấy mục tiêu 1.000 NPC hoặc 50 sự kiện từ prototype làm yêu cầu.
