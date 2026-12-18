# TTKM Unified Studio 1.5.0 — Admin Dashboard / Project Data

## Cài bản mới
1. Lưu công việc, đóng các Engine/Platform cũ, sao lưu dữ liệu đang có. Không xóa bộ cài cũ hay thư mục workspace-data.
2. Giải nén bundle v1.5.0 vào thư mục chương trình riêng và chạy Start-TTKM.bat (Node >=22.13). Mở http://127.0.0.1:6990/ trên máy chạy Hub.
3. Profile đã tạo trong 1.2.1 được đọc lại. Nếu mất ổ đĩa/đường dẫn không còn, Hub vẫn hiển thị Admin Dashboard; Runtime không khởi động và không tạo dữ liệu trống thay thế.

## Chọn kho và Reload
- **Project Data > Browse…** ở dòng Engine / SDK: chọn thư mục gốc có core.sqlite hoặc database-layout.json + databases/; ví dụ C:\ProgramData\TTKM. Không chọn riêng file SQLite, thư mục databases/ hoặc thư mục chương trình/seed.
- Dòng Game Platform: chọn thư mục có settings.json và projects/; ví dụ C:\ProgramData\TTKM-Platform. Giữ nguyên giá trị nếu chỉ đổi Engine.
- Nhấn **Apply & Reload**, xác nhận đã lưu việc, đã sao lưu và không có Engine/Platform độc lập đang ghi. Hub tự dừng Engine và Platform (World runner dừng, tick/ledger đã commit còn lưu), kiểm tra cấu trúc, quick_check SQLite và phiên bản, khóa kho, lưu profile và reload. Hub và DDS Viewer vẫn phục vụ.
- Mở rộng phần đường dẫn Runtime xác nhận. SDK và Platform phải báo đúng root. Mở lại các tab Engine/Editor/Viewer cũ; không tiếp tục dùng graph/draft chưa lưu từ kho trước.

Ba root Engine, Platform, World phải khác nhau và không lồng nhau. Nếu đường dẫn sai, profile cũ không đổi; Hub cố khởi động lại kho trước đó nếu đã dừng sạch. Nếu dữ liệu được liên kết nhưng Runtime không tải được, Hub hiện lỗi, không tự đổi sang kho trống. Runtime native có thể thực hiện migration đúng phiên bản sau khi liên kết; luôn backup trước.

## Backup / Restore, chuyển máy chủ (1.4.1)
1. Vào Backup / Restore. Hub mặc định dùng Backups bên cạnh storage.json của tài khoản. Nếu đã có kho trên ổ khác, chọn **Kho lưu trữ > Browse** một lần. Hub lưu cấu hình backup-repository.json bên cạnh storage.json, không cần nhập lại sau restart/upgrade. Kho phải nằm ngoài thư mục chương trình và kho data đang ghi. Quét trực tiếp file .ttkm.gz ở thư mục gốc, không quét thư mục con. Không tự thay thế kho đã cấu hình nếu ổ đĩa bị mất.
2. Nhập tên bản backup (ví dụ abc) rồi **Tạo Backup**. Hub dừng Runtime, lập danh mục, SHA-256, nén và xác minh, sau đó reload. Hub tự đặt TTKM-Backup-abc-<timestamp>-<id>.ttkm.gz trong kho. Bỏ trống tên dùng Data. Không copy file .partial. World runner không tự chạy lại.
3. Danh sách hiển thị tên, dung lượng và thời gian sửa tệp (không phải kết quả xác minh lại). Chọn bản backup và Download; Hub sinh URL localhost dùng một lần, hết hạn sau 60 giây, không đưa token quản trị vào URL. Chuyển packet cùng **bundle chương trình đúng mã nguồn Engine/SDK/World** sang server mới.
4. Trên máy mới: chọn một kho lưu trữ có sẵn, copy packet vào thư mục kho rồi Làm mới; hoặc **Import tệp** từ browser. Import stream tệp vào .partial, kiểm toàn bộ checksum rồi ghi tên duy nhất; không mở DB hay reload Runtime. Giới hạn upload 64 GiB và thời gian HTTP mặc định; packet lớn hơn hoặc chậm nên copy bằng hệ điều hành. Chỉ import/restore nguồn tin cậy.
5. Chọn bản trong danh sách → **Restore & Reload**. Không nhập file path, URL hay thư mục cha. Hub tự tạo `<kho>/restored/TTKM-Data-<timestamp>-<id>/engine, platform, plugins`. Kiểm gzip, manifest, checksum, fingerprint Engine/SDK/Platform/World, database và registry. Chỉ khi hợp lệ mới cập nhật registry plugin và profile; không ghi đè kho cũ. Plugin cũ giữ tại engine/.plugins-before-...; chỉ dữ liệu active.json và packages/ được nạp, không cài executable từ archive. Mở lại UI và kiểm hồ sơ, graph, tick, ledger, catalog.
6. Nếu tệp hỏng hoặc code không khớp, từ chối Restore, giữ profile cũ. Nếu copy chưa xong, thư mục lỗi có marker .ttkm-incomplete. Không đổi tên hoặc sử dụng các thư mục này như data root. Không merge DB. Lưu bản backup ngoài máy chính.
7. Đường dẫn tuyệt đối vẫn tồn tại ở hệ điều hành, nhưng do Hub xác định từ kho đã cấu hình; URL tải chỉ có hiệu lực tại Hub hiện tại, không phải public URL. Nếu đổi kho, tệp tại kho cũ vẫn nguyên. Giữ các thư mục restored đang liên kết; không xóa kho lưu trữ nếu Runtime đang trỏ vào đó.

### Backup bao gồm / không bao gồm
- Toàn bộ file và cây thư mục trong hai **data root** (SQLite domains, sidecar, assets/builds/pools, settings, projects, graphs/templates, world drafts/runtime queue/ledger, các file khác nằm trong đó).
- Dữ liệu registry Plugin/Addon: active.json và packages/ (cả phiên bản đã tắt); không backup/cài lại code plugin CLI.
- Không backup mã Engine/SDK, DDS research/spec/source/snapshot, logs Hub ngoài hai root, hệ điều hành, đường dẫn/tài nguyên tham chiếu bên ngoài hai root, dữ liệu chưa Save trong browser. Cất riêng bundle đang dùng và DDS đã chỉnh. Backup có thể chứa dữ liệu nhạy cảm (config/provider, nhân vật, assets, logs), không mã hóa; giữ ở nơi hạn chế truy cập.
- Tệp .ttkm.gz là định dạng packet TTKM nén gzip, không phải ZIP hay tar.gz. Restore bằng Admin Dashboard hoặc bộ đọc tương thích theo contract DDS. Không yêu cầu Python/nền tảng nén riêng.
- Mỗi file kiểm SHA-256 và gzip CRC; chống lỗi dữ liệu, không xác thực chữ ký nguồn. Chỉ Restore backup tin cậy. Không dùng symlink/junction, file đặc biệt, đường dẫn không portable; không tự bỏ qua file lỗi. Có giới hạn 200.000 entries, manifest 128 MiB, nesting 64; cần đủ dung lượng cho bản backup/working copy. Tắt dịch vụ ghi độc lập trước; khóa chỉ có hiệu lực với process hợp tác.

## Cấu hình và recovery
Profile trên Windows: %LOCALAPPDATA%\TTKM-Unified-Studio\storage.json. Linux: $XDG_CONFIG_HOME/TTKM-Unified-Studio/storage.json hoặc ~/.config/...; override TTKM_STORAGE_CONFIG. Đường dẫn tuyệt đối được lưu tại máy chủ hiện tại, không đưa vào metadata archive. Cài bản mới trên cùng máy/tài khoản giữ profile; chuyển sang máy khác dùng Restore để lập profile mới. Trường hợp chưa có profile, bundle chạy demo isolated trong workspace-data; xem rõ mode trước khi làm việc thực.
Configure-Data.bat và Check-Data.bat vẫn dùng được khi đã dừng Hub (fallback), nhưng không cần khi thao tác qua web.
Hub chỉ bind 127.0.0.1 và kiểm Host/Origin/token phiên; đây là công cụ admin local, chưa có đăng nhập/RBAC/TLS cho mạng. Truy cập bằng browser tại máy server hoặc phiên quản trị từ xa đáng tin cậy. Không đưa cổng công cụ này ra LAN/Internet.
Nếu mất điện trong lúc Restore có thể có thư mục copy hoặc registry backup chưa hoàn tất; không xóa file dữ liệu hoặc thư mục .plugins-before-* cho đến khi xác nhận mọi process đã dừng. Không có transaction đa filesystem bất khả phân; nếu crash trong khoảng đổi registry/profile, đối chiếu profile và restore lại từ packet tin cậy trước khi chạy thế giới. Giữ backup ngoài máy chính.

## Sửa khóa sót khi Hub không khởi động (1.3.1)
Từ 1.4.1, Hub không dùng sự tồn tại của file .lock hay PID để quyết định quyền ghi. Khóa ghi cấp OS được giữ bằng kết nối SQLite riêng trong suốt vòng đời tiến trình: bundle, profile, ba thư mục data (kể cả isolated), SDK và Platform, registry, DDS Build Bridge. Tắt cưỡng bức/mất điện sẽ giải phóng khóa thật khi process chết; file .lease.sqlite dành riêng có thể tồn tại và không cần xóa. Không bao giờ xóa file lease SQLite đang dùng. Khi khởi động, Hub dọn marker .lock/.recovery cũ sau khi có lease tương ứng; child dọn lock tạm đúng tên của World/Plugin trước khi mở runtime. Nếu process cũ vẫn sống, khóa OS hoặc cổng dịch vụ còn chiếm sẽ từ chối writer thứ hai, có chờ ngắn để child thoát. Check-Locks.bat báo lease free/active/error, không xóa dữ liệu. Backup loại trừ file lease/sidecar; định dạng V2 thêm World; V1 đọc tương thích. Không sửa storage.json, DB hay snapshot khi phục hồi lock. Dừng mọi bản 1.4.0 trở xuống và Engine/SDK/Platform chạy độc lập trước khi nâng cấp vì chúng không tham gia khóa mới; không dùng kho chia sẻ/network.

**Nâng cấp:** nếu đang dùng data root existing, profile lưu ở ngoài bundle sẽ được đọc lại. Nếu đang dùng isolated, không chạy bản mới với một workspace-data trống rồi tưởng mất dữ liệu: khi mọi tiến trình đã dừng, sao lưu và chuyển/rebind kho cũ hoặc Restore từ packet. Giữ cấu hình plugin tùy chỉnh bằng backup/restore; không ghi đè engine/plugins đang dùng bằng mẫu mặc định.

## Publisher 1.5.0
Kho package và lựa chọn active: thư mục publisher cạnh storage.json. Không trộn package frontend vào archive gameplay V1. Export các module hoặc sao lưu toàn bộ thư mục publisher khi dừng hệ thống; copy sang vị trí profile tương ứng trên máy mới, hoặc import và chọn lại release. Không trộn registry đang ghi. Khi nâng cấp 1.4.1 dùng existing root, giữ nguyên profile; nếu isolated cần chuyển/restore dữ liệu cũ. Hash tương thích backup chỉ chuẩn hóa adapter Platform đã review chính xác; dữ liệu, commit World và mã Engine/SDK không đổi.

## World Runtime riêng (1.6.0)

World mặc định ở %ProgramData%\TTKM-World trên Windows; không đặt trong thư mục chương trình. Hub hiển thị root. TTKM_WORLD_ROOT dùng cho triển khai mới có chủ đích (khi chưa có binding explicit). Sau Restore V2, root mới trong thư mục restored được ghi vào profile, không tự trở về mặc định. World luôn lưu tick, queue, graph ledger, domain event, entities/player và local session trong world.sqlite. Project Data chỉ đổi root Engine/Platform, không đổi World. Backup V2 gồm World DB sau checkpoint; WAL có dữ liệu không được bỏ qua; V1 giữ World hiện có. Import legacy bằng World Building, không ghi đè/xóa nguồn. Khóa OS riêng được kiểm tra qua Check-Locks.
