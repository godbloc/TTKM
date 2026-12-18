# Architecture
Engine 7.0.0-alpha.2.2 (legacy data identity 6.7.37); SDK 2.0.0-alpha.3; Registry 1.0.0; Platform 1.0.0-alpha.4.1.

Engine sở hữu thuật toán; SDK sở hữu registry, schema, validate, execute; Platform sở hữu graph, compiler, preview, content nodes, project/media. Game sở hữu world state, authoritative save, lịch trình và sự kiện. Platform gọi SDK local, không mở DB Engine. Graph DAG không có loop, branch, custom JS, async scheduler; 64 node, 256 edge, graph 1 MiB, output tích lũy 8 MiB. Exact typeId, không auto cast. Context UTC ISO milliseconds, seed uint32, base character ID; candidate không tự commit.

SDK HTTP legacy và registry là hai giao diện cần phân biệt. SDK port 6970, Platform 6980, loopback. Existing data: dừng Engine cũ, backup; schema 2 chọn dữ liệu cũ nếu DB tồn tại; không tự merge/delete isolated data. Windows live DB chưa kiểm thử.

Nguồn: PLATFORM-README.md, SDK-README.md, DATA-COMPATIBILITY.md.
