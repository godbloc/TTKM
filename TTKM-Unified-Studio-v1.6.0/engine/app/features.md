# TTKM Engine · 6.7.37

## 6.7.37 · AI Builder · Kiểm tra và lưu

Mở /ai-builder/ trên localhost. Chọn dịch vụ, chọn hoặc nhập Model ID, nhập khóa rồi nhấn Kiểm tra và lưu. Tên cấu hình mặc định là Model ID. Các model gợi ý không bảo đảm khả dụng với mọi tài khoản. Có thể đặt endpoint riêng trong mục nâng cao. Yêu cầu thử có thể phát sinh phí. Chỉ khi model trả văn bản mới lưu. Không tự gọi model khi mở trang.

Cấu hình Provider vẫn ở database TTKM. Tệp settings/ai/provider-<id>.json trong thư mục dữ liệu bền vững lưu khóa mã hóa. Windows dùng DPAPI của tài khoản chạy server. Trên hệ khác dùng AES-256-GCM và khóa máy tự sinh tại ~/.ttkm/ai.key. Không chia sẻ tệp khóa. Khi chuyển máy hoặc tài khoản hãy nhập lại khóa nếu không đọc được. Khóa chỉ lưu RAM của bản trước phải nhập lại một lần. Để trống khi sửa nếu muốn giữ khóa cùng endpoint và giao thức. Xóa Provider cũng xóa tệp khóa.


## 6.7.36 · ALE soạn khảo nghiệm trong Dư Địa Chí

Mở /du-dia-chi/#siteEditor. Chọn địa bàn, loại và Uẩn. Để trống tên để tự đặt hoặc nhập tên. Nút Giải nghĩa và xem prompt cho phép kiểm tra nghĩa gợi hình, dữ kiện, quy tắc và khuôn JSON trước khi gửi. Từ chưa biết được đánh dấu. Thư viện dùng data/language/site-source.json và lexicon.json.

Chọn ALE nội bộ để dùng mẫu có sẵn. Để dùng AI trên localhost, cấu hình Provider tại /ai-builder/ rồi tải lại Dư Địa Chí. Chọn Provider và nhấn Soạn và điền mẫu. Khi soạn riêng một phần, ba phần còn lại được gửi làm ngữ cảnh. Chỉ phần đã chọn được thay. Có thể hoàn tác lần điền gần nhất. Bấm Lưu vào Dư Địa Chí để ghi tên, địa bàn, loại, Uẩn, tích lịch, Vọng, Chân và thành quả. Prompt và khóa API không được ghi vào hồ sơ địa điểm.

POST /api/chan-nhan/atlas/draft hỗ trợ preview và native. POST /api/ai/site-draft dùng action ai và providerId trên localhost. Cả hai nhận place, kind, uan, name, field (all, history, v, c, result). Server kiểm tra tập khóa, độ dài và hai lựa chọn khác nhau. Tác giả duyệt ý nghĩa và tính nhất quán. Kiểm thử bằng node app/tests/site-draft.cjs và node app/tests/site-form.cjs.


## 6.7.35 · ALE · Cổ Phong Chi Địa

Mở /ale/ để duyệt 24 địa bàn, 5 nhóm trang viên, 8 môn phái và các điểm bổ sung từ Dư Địa Chí. 35 loại địa danh chia thành 6 nhóm. Tên mới dùng từ theo hành của địa bàn và tránh trùng tên đã ghi trong địa chí. Danh tính đời trước vẫn dùng bộ hạt giống cũ.

Nhấn vào ô được hỗ trợ trong Dư Địa Chí, Danh Nhân Chí, Xưởng cốt truyện, Ngôn Hành, AI Builder hoặc Assets Lab rồi chọn ALE. Chèn bản nháp và dùng chức năng lưu của màn hình gốc. Các loại điểm được lưu trong Dư Địa Chí vẫn là Thiên Các, Địa Khố, Tàn Cổ Động và Di tích. Khi soạn Vọng, Chân và kết quả, giữ địa bàn, hạt giống, vật dẫn và số mạch. Bốn mạch mẫu phục vụ sáng tác, không tự ghi thành sự kiện thế giới.

Trang cùng nguồn nạp /ale-studio.js và gắn data-ale="BIO" lên textarea hoặc gọi window.TTKM_ALE.open(field,'BIO'). GET /api/language/ale trả danh mục. POST cùng đường dẫn nhận mode, placeId, seed dạng chuỗi, kind, subject, topic, style và trả suggestions. Ví dụ gọi await window.TTKM_ALE.suggest({mode:'HISTORY',kind:'Thiên Các',seed:'618'}). Chạy node app/tests/ale-studio.cjs khi cổng trống.


## 6.7.34 · Kiểm tra Dư Địa Chí trên cổng 6969

Giải nén đầy đủ vào thư mục riêng, mở DuDiaChi.bat. Launcher dùng cổng trong conf/settings.json, chỉ khởi động server mới khi cổng trống. Khi đã có server, launcher kiểm tra /health, HTML và API, chỉ mở trình duyệt khi đúng bản 6.7.34 và có 24 địa danh, 8 môn phái và 30 Uẩn. Nếu đang chạy bản cũ, đóng cửa sổ server cũ bằng Ctrl+C rồi chạy lại DuDiaChi.bat. Không tự dừng ứng dụng chiếm cổng. Nếu đang dùng cấu hình đường dẫn dữ liệu riêng, giữ conf/project-data.local.json. Mặc định Windows vẫn dùng %ProgramData%\TTKM.

Địa chỉ chính http://127.0.0.1:6969/du-dia-chi/ và đường dẫn thiếu dấu gạch cuối đều trả HTML. Hỗ trợ /atlas, /atlas/, /atlas.html và /du-dia-chi/index.html. Kiểm tra phiên bản tại /health. Không thay đổi lược đồ hay dữ liệu.


## 6.7.33 · Dư Địa Chí và Ngũ Đạo Vấn Tâm

Khởi động start.bat bằng Node.js 22.13 trở lên. Chọn Dư Địa Chí hoặc mở http://127.0.0.1:6969/du-dia-chi/. Sao lưu dữ liệu đang dùng trước khi nâng cấp, giữ lại kho dữ liệu cá nhân. Lab dành cho tác giả, không tự ghi vào thế giới chính.

### Đối chiếu nguồn

- Thôi bối bát đề tự.docx cung cấp 14 trấn gốc và 10 địa danh mở rộng. Giữ tên Phường, Cốc, Tự, Trại và Sơn Trang. Mỗi vùng Trung Ương, Đông, Nam, Tây có 5 điểm, Bắc có 4. Ngũ Trang giữ tên thay thế. Dữ liệu gồm Ti phường, 14 nhân vật và nhiệm vụ địa phương, 14 vùng luyện đồ, 5 ngoại truyện cùng năm thiên phú khởi nguyên. Việc gắn địa danh liên quan cho ngoại truyện là ánh xạ Lab.
- THÔI BỐI TÂM CHINH HOÀN CHU.html cung cấp tám tông phái theo quẻ và nguyên văn 30 mục Thiên, Địa, Nhân Uẩn. Mỗi quẻ nối với một cửa Bát Môn từ Bát đề tự, giữ riêng danh xưng. Tổ sư theo tư liệu không tự ghi đè hồ sơ khởi tạo cũ. Không dùng tên Thương Môn để suy ra dòng THƯƠNG.
- Lưu Ly Trấn và Lạc Thủy Trấn dùng ID cũ của data/language/identity-data.json. Lưu Ly theo tài liệu thuộc phương Nam, dữ liệu ALE cũ vẫn giữ Trung Nguyên. Có thể nhập mã DDC_01 đến DDC_24 ở trường Địa điểm của Danh Nhân Chí hoặc gắn nhân chứng riêng. Không tự hợp nhất hai người chỉ vì trùng tên.
- Tên và vai trò 10 nhân vật mở rộng, tích địa phương ở 30 điểm thử, bài rèn, đường dẫn từ điểm thử tới Uẩn và điểm thưởng do Lab đề xuất. Tên Hang Động Thủy Tinh và Tầng Hầm Hang Đá Thiên Phật lấy từ tài liệu. Dữ liệu tách trong data/atlas. Văn bản trong sách và lựa chọn thử nghiệm không thay đổi công pháp, Tượng hoặc 28 Thức.

### Cách dùng

1. Tra cứu theo vùng, tên, danh nhân hoặc nội dung. Ngũ Trang và Tích lịch có nút sang địa phương. Tab Môn phái hiện các danh nhân cùng môn theo hồ sơ. Các tab thư viện giữ bối cảnh Lab cho tới khi chọn nơi khác.
2. Chọn tạo bản thảo để lưu nhân vật vào Danh Nhân Chí, có sinh ngày tháng, giới tính và chỉ số giả lập. Đọc lại trước khi duyệt. Gắn nhân chứng để nối NPC có sẵn mà không sửa quê gốc. Có thể gỡ liên kết này. Dùng Hỏi chuyện để xem niên biểu trong Ngôn Hành.
3. Chọn điểm, nhân vật và dòng. Mỗi dòng đi được cả 30 mục. Năm bài rèn nền và mười biến thể theo loại điểm tạo 15 mẫu, kết hợp 30 tình huống riêng thành 150 tổ hợp thử. Khi tên dòng xuất hiện trong tuyến nhiệm vụ gốc, Lab hiện thêm lời dẫn từ tư liệu. Bài khảo nghiệm mới không tự hoàn thành nhiệm vụ gốc.
4. Hỏi hoặc quan sát, thực hành thiên phú, đối chiếu hệ quả, chiêm nghiệm. Sai có thể thử lại. Mỗi mục hoàn tất lần đầu cộng một điểm luyện của dòng trong trình duyệt theo hồ sơ và đời. Lùi bước không xóa thành tựu. Chọn dòng khác để so sánh. Dùng Xuất JSON để lấy nhật trình và tiến độ của dòng hiện chọn. Không cấp Căn Thức, không đổi Tu Vi, không dùng điểm Lab thay khóa Đạo chính thức.
5. Mở biểu mẫu cuối trang để bổ sung địa điểm, tích lịch, hai phương án và hệ quả. Mỗi địa điểm mới gắn một Uẩn đã có. Tên phải khác trong cùng địa phương. Hai bảng SQLite atlas_sites và atlas_witness chỉ được tạo khi ghi.

API biên tập GET /api/chan-nhan/atlas. POST cùng tiền tố với /trial nhận site, path, npc, steps. Ví dụ {"site":"SITE_01","path":"THƯƠNG","npc":"NPC_DDC_12","steps":["ask","practice","verify","reflect"]}. /add ghi di tích và /bind nhận place, npc, link kiểu boolean. POST /api/chan-nhan/save với atlasPlace bằng ID địa phương tạo một bản thảo theo mã cố định. Chạy node app/tests/atlas.cjs và node app/tests/atlas-form.cjs khi cổng 6969 trống.


## 6.7.32 · Ngôn Hành và Bát thức tiếp duyên

Chạy start.bat trên Node.js 22.13 trở lên, mở http://127.0.0.1:6969/dialogue/ hoặc chọn Ngôn Hành từ Xưởng cốt truyện, Thiên Cơ Đồ hay trang chính. Kịch bản chợ là mô phỏng có các câu mẫu, quy tắc và lời kể được ghép từ sự kiện. Không sử dụng LLM. Thay đổi trong Lab không tác động ví tiền, nhân duyên hay tiến độ Đạo Tâm chính thức.

- Chuyển giữa A Ninh, chủ quầy Trần Vạn Kim và Lận Thuần Tường. Tín khởi đầu áp dụng cho cả ba rồi thay đổi riêng. Vai Khách là chế độ thử dữ liệu độc lập, có thể chọn NPC đã lưu, hỏi niên biểu hoặc đọc sự kiện có mặt NPC ấy từ một lượt Thiên Cơ Đồ. Mẫu dùng mã lan khi không tìm thấy ID đầy đủ. Chọn Áp dụng và chơi mới để đổi thông số.
- Ứng xác lập lời hứa, Tri ghi nhớ, Hành thanh toán kín tại quầy, Dịch thỏa thuận đổi thông tin, Vấn xác minh, Cộng góp 6 lượng và chờ sang ngày, Ủy đề nghị chủ quầy bảo lãnh, Xả từ chối. Các lựa chọn phụ thuộc người đối diện và trạng thái. Chủ quầy yêu cầu Tín từ 40 cho bảo lãnh, hạn trả hết ngày 6. A Ninh tự bán ngọc ngày 5 nếu còn thiếu. Lời hứa đến hết ngày 3. Thanh toán sau đó không xóa dấu thất hứa.
- Ba mẫu thử nhanh dùng 18 lượng và Tín 35. Thử lùi bước cuối của Lời hẹn gặp, quay lại thời điểm trước khi xin phép và chọn tiết lộ. So sánh sổ tác giả với điều từng người biết. Dùng Kể lại để dựng câu từ tối đa bốn mốc nhân vật có thể kể. Chiêm nghiệm sử dụng chủ đề từ danh mục 30 cặp Vọng – Chân và câu hỏi phản tư, không tự cấp khai ngộ.
- Gõ “Miếng ngọc của ai?”, “Thiếu bao nhiêu?”, “Tại sao?” hoặc “Sau đó thì sao?” để tìm ý định theo từ khóa trong ngữ cảnh. Chọn nút để xác nhận. Tệp data/dialogue/intents.json chứa các nhãn và câu đại diện. Các quy tắc kịch bản nằm trong app/core/dialogue.cjs.
- Ba ô A/B/C lưu đầu vào cùng lịch sử thao tác trên trình duyệt theo địa chỉ truy cập. Lưu lại cùng ô sẽ thay nhánh cũ. Mở nhánh sẽ tính lại theo dữ liệu nguồn hiện có. Xuất JSON để giữ cả transcript và góc nhìn tác giả. Thời gian tiến thủ công, không có đồng hồ nền.
- GET /api/chan-nhan/dialogue trả danh sách NPC. POST cùng địa chỉ với JSON như `{"person":"sample","budget":18,"trust":35,"steps":["tri","go:shop","hanh","go:an","recall"]}`. Trường run tùy chọn là mã lượt Lab. query tìm ý định. Server dựng lại từ tối đa 240 bước và kiểm tra từng điều kiện. Đọc options để chọn mã tiếp theo, go:an, go:shop, go:lan, go:guest để đổi người, day để sang ngày. Dữ liệu bao gồm thông tin tác giả nên chỉ dùng ở khu vực biên tập tin cậy.

Kiểm thử bằng node app/tests/dialogue.cjs và node app/tests/dialogue-form.cjs khi cổng 6969 trống.


## 6.7.31 · Nghiệp Lực và Thiên Cơ Đồ

Chạy start.bat rồi mở http://127.0.0.1:6969/karma/ hoặc chọn Thiên Cơ Đồ trong Xưởng cốt truyện. Giữ dữ liệu đang sử dụng khi nâng cấp. Lab chạy độc lập trên bản sao thông số. Chỉ nút Ghi lượt vào Lab mới ghi mô phỏng vào SQLite. Kinh lịch chính thức, kho đồ, tọa độ và tiến trình người chơi không đổi.

### Chạy thử

- Mẫu Trường An có bốn người, hai điểm. Ngày 15 có ba người cùng dự truyền thừa, ngày 23 hai người trong số đó giao dịch. Khách đi chậm lỡ phiên. Chọn ngày hoặc phát lại để kiểm tra. Tắt lực chỉ vô hiệu hóa các chuyến do nghiệp lực tạo ra.
- Mẫu tự kết duyên dùng hai ma trận giả lập có năm Cục 8888, không có động cơ viết sẵn. Mỗi chủ thể tâm Nhân tự có lý do giữ hẹn. Người còn lại chỉ nhận gợi ý khi có ít nhất hai Cục tứ đồng cùng màu trong nhóm 2–8 hoặc có dây cũ với trọng số từ 15. Giới hạn tám động cơ tự sinh mỗi người. Tắt tự kết nối để so sánh.
- Chọn hồ sơ từ Danh Nhân Chí hoặc vật phẩm Genesis đã Định Thiên để nhập bản sao ID và ma trận. Tọa độ, vận tốc, định lực, hoàn cảnh và thời gian là thông số thử. Mã cần duy nhất. Sau khi đổi mã dùng Cập nhật danh sách mã rồi điều chỉnh liên kết. Tâm Nhân cần chủ thể cũng có mặt tại phiên. Tâm Vật và Địa có thể nhập ma trận hoặc bỏ trống. Tâm có phiên duy nhất. Hãy tạo mã mới cho lần hẹn kế tiếp.
- Lượt độc lập khởi đầu không có dây. Tiếp lượt đã lưu lấy trạng thái cuối lượt mới nhất, ngày tiếp theo và vị trí đã đi đến. Tạo thêm tâm và động cơ với lịch mới hoặc kéo dài kỳ chỉ để kiểm tra lãng quên. Nạp JSON tạo kịch bản độc lập. Tra cứu lịch sử theo ID từ Lab hoặc mở Kinh lịch Thiên Cơ Đồ trong Xưởng cốt truyện. Xem 30 lượt gần nhất, đọc từng lượt theo yêu cầu.
- Tệp data/karma/sample.json chứa mẫu. Tệp data/karma/rules.json chứa bảng màu, tám loại hành động, thời hạn làm mới và bán rã. Khởi động lại server sau khi chỉnh cấu hình.

### Quy tắc mô phỏng

Bản đồ phẳng từ 0 đến 100 mỗi chiều. Di chuyển đường thẳng, số ngày đi bằng khoảng cách chia tốc độ làm tròn lên. Đến sớm có thể đợi tới đỉnh. Người tới muộn trong cửa sổ vẫn được dự. Mỗi người chọn điểm khả thi có lực cao nhất từ 3 trở lên. Khi bằng điểm ưu tiên mã nhỏ theo thứ tự chữ. Người đã khởi hành giữ nguyên đích. Mỗi phiên diễn ra khi khách cuối cùng đến và đã qua mốc đỉnh. Hai người trở lên tại cùng phiên mới phát sinh sự kiện. Hành trình tiếp theo sớm nhất vào hôm sau. Nếu hành trình kết thúc ngoài kỳ thì không mô phỏng dở dang. Tâm Nhân là điểm hẹn cố định. Chưa có đường đi theo địa hình, AI hội thoại hay cơ chế kéo người chơi ngoài Lab.

Hợp bàn từng ô bằng 1 + ((A + B − 2) mod 9). Dùng thứ tự 19 Cục của population.cjs. Điểm D theo màu bằng min(100, 5 × số ô + 10 × số Cục tứ đồng). S là điểm màu của dây hướng tới chủ thể chia 100. Khi thiếu nguồn tương ứng D hoặc S bằng 0. Q thang 10000 bằng 100 × (0,25D + 0,25S + 0,2 ràng buộc + 0,15 dấu ấn + 0,1 chấp niệm + 0,05 tầm quan trọng).

F = Q/100 × [1/(1+(d/R)²)] × exp(−0,5 × ((ngày hẹn dự kiến − đỉnh)/σ)²) × thuận lợi/100 × (1 − 0,008 × định lực). σ tối thiểu một ngày và bằng nửa độ dài cửa sổ nếu dài hơn. X,Y theo hướng chuẩn hóa nhân F, Z bằng 0, Δ ngày bằng đỉnh trừ ngày sớm nhất có thể tới. Điểm chỉ phục vụ xếp thứ tự chuyến đi trong Lab.

Mỗi lần gặp tác động tối đa tám người khác theo tiềm năng hợp bàn. Điểm tăng theo bảng hành động nhân (0,75 + 0,0075D) và phần dung lượng màu còn lại, nhân thêm 1,15 nếu khớp động cơ. Chỉ màu chịu tác động được làm mới. Sau hạn, điểm nhân 2 mũ âm số chu kỳ bán rã đã trôi qua. Trọng số bằng điểm màu lớn nhất chia 100. Dây từ 5 trở xuống hoặc vượt sức chứa được lưu trữ. Mỗi NPC có tối đa tám dây ưu tiên từ 15 trở lên. Dấu nhân quả truy về lần tương tác còn nhớ gần nhất. Bộ nhớ đã lưu trữ chưa tự hồi tưởng. Mốc ngày và điểm là tham số cân bằng Lab.

### API tác giả

GET /api/chan-nhan/karma trả cấu hình, mẫu, danh sách bản sao, revision và last. POST cùng đường dẫn nhận JSON gồm scenario, enabled, resume, revision. POST thêm /pair nhận a và b là chuỗi 16 chữ số. POST thêm /save tính lại phía server, kiểm tra revision và lưu giao dịch. GET thêm /history?person=ID liệt kê mã lượt, /history?run=1 đọc lại khối gzip. Dùng trong môi trường tác giả tin cậy. Hai bảng karma_runs và karma_people tạo khi ghi lần đầu trong characters.sqlite. Chỉ lượt mới nhất giữ thêm trạng thái tiếp nối chưa nén. Đây là mô hình JSON, chưa đóng gói bản ghi 64 byte. Giới hạn 64 người, 40 tâm, 512 động cơ nhập tay và 36500 ngày mỗi lượt.

Kiểm thử bằng node app/tests/karma.cjs và node app/tests/karma-form.cjs khi cổng 6969 trống.


## 6.7.30 · Xưởng cốt truyện

Chạy start.bat trên Node.js 22.13 trở lên. Vào http://127.0.0.1:6969/narrative/ hoặc mở một hồ sơ đã lưu trong Danh Nhân Chí và chọn Cốt truyện. Khi nâng cấp, giữ lại dữ liệu đang chạy và sao lưu trước khi hợp nhất. Giữ cả thư mục data/narrative chứa cấu trúc và mẫu.

1. Chọn NPC, nhân vật chơi hoặc mẫu Lận Thuần Tường. Mẫu chỉ được ghi khi chọn Tạo NPC từ mẫu. Dữ liệu mẫu dùng 24 Công Án để đạt nội công 36 tại cấp 72. Sáu thuộc tính truyện độc lập với chỉ số engine.
2. Biên tập 13 phần. Định danh gốc, cấp, nội công, nghề chính, môn phái, danh vọng và ghi chú lấy từ hồ sơ hiện tại. Tuổi tính theo ngày đối chiếu. Liên kết quan hệ bằng ID nếu có, tên chưa gắn ID vẫn được giữ. Điểm quan hệ từ −100 đến 100. Các chỉ số ẩn từ 0 đến 100.
3. Dựng truyện dùng quy tắc cục bộ. Nếu chưa có chương, ba nhóm mục tiêu tạo ba chương. Engine chọn đồng minh có điểm cao nhất, sau đó mới xét đệ tử hoặc sư phụ. Biến cố gia tộc, truyền thừa, đối thủ và nỗi sợ cung cấp chi tiết cho bốn mẫu cảnh luân phiên. Các trường đã viết tay được ưu tiên. Cảnh sinh ra là đề xuất của tác giả, không tự ghi vào lịch sử thế giới.
4. Chọn Đưa vào Chương truyện để cố định bản dựng, điều chỉnh từng cảnh rồi Lưu hồ sơ. Mã chương duy nhất. Tối đa một chương active. Khi thiếu active, mô phỏng bắt đầu ở chương locked đầu tiên. Đích trống đi tiếp theo thứ tự, mã chương sau để rẽ nhánh, END để kết thúc. Mã nhiệm vụ trên chương khóa lựa chọn cho tới khi hoàn thành.
5. Chạy thử từ chương 2 của Lận Thuần Tường. Hợp tác đi qua chương 3, tự điều tra đi thẳng tới chương 4. Chương cuối có hai kết do bản mẫu bổ sung. Hợp tác cộng 5 tin cậy, tự điều tra trừ 3, giới hạn ±100. Chỉ lưu kết quả trong lượt thử. Danh vọng thử 40 và nhiệm vụ quest_moon_03 cùng mở hai bí mật. Điều kiện mỗi dòng dùng reputation >= 40 hoặc quest_moon_03_complete. Tất cả phải thỏa mãn, danh sách trống giữ kín.
6. Xuất bản thảo JSON chứa cả dữ liệu riêng. Xuất cảnh JSON chỉ lấy player gồm cảnh hiện tại, lựa chọn, kết quả và bí mật đã mở. Tác giả cần kiểm tra nội dung văn bản trước khi chia sẻ.

GET /api/chan-nhan/narrative trả layers và sample. POST cùng đường dẫn nhận JSON như `{"preset":"lan","sim":{"choices":["solo"],"reputation":40,"quests":["quest_moon_03"]}}`. Khi dùng hồ sơ thật thay preset bằng id và player kiểu boolean. Có thể gửi epic để thử bản nháp. Kết quả gồm facts, scenes, player, ally, unlocked, unresolved. Lưu epic qua API lưu hồ sơ hiện có với revision và life cho nhân vật chơi. Các API biên tập dành cho môi trường tác giả tin cậy, cần giới hạn truy cập nếu đưa lên mạng. Bộ lọc Origin không xác thực người dùng. API công khai v1/npcs vẫn giới hạn trường.

Kiểm tra lần lượt bằng node app/tests/narrative.cjs và node app/tests/narrative-form.cjs khi cổng 6969 trống.

## 6.7.29 · HTML & API

Khởi động bằng start.bat và mở http://127.0.0.1:6969/html/ hoặc chọn HTML & API trong Workspace. Các trang gọi engine cần chạy qua HTTP hoặc HTTPS. Kỳ Cục 19 vẫn tính độc lập khi mở từ tệp.

| Đường dẫn | Công dụng |
|---|---|
| /html/ | Liệt kê tệp HTML trong thư mục html, tối đa 5 cấp thư mục con |
| /html/starter/ | Trang mẫu nhập ngày sinh, giới tính và tầng công pháp |
| /html/library/ | Tra cứu theo từ khóa, có phân trang |
| /html/lab/ | Thử từng API với JSON và xem mã gọi SDK |
| /html/game/ | Truy Tìm Kỳ Cục, 5 lượt, tối đa 500 điểm. Kỷ lục lưu trong trình duyệt |
| /html/Ky_Cuc_19.html | Công cụ cũ để nhập ma trận tùy ý, đã chuyển từ app/tools |
| /html/sdk/ttkm.js | Thư viện JavaScript thuần, không cần npm hoặc biên dịch |
| /html/sdk/ui.css | Giao diện dùng chung tùy chọn |

### Viết trang mới

Sao chép html/starter/ thành html/ten-trang/, sửa index.html. Trang tổng lấy tên từ title và mô tả từ meta description, tải lại để cập nhật. Thư mục không có index.html cần dùng đường dẫn đầy đủ đến tệp. Các tệp tĩnh được hỗ trợ gồm HTML, CSS, JS, MJS, JSON, PNG, WebP, JPEG, SVG, WOFF2, MP3, OGG, WAV và WASM.

```html
<script src="/html/sdk/ttkm.js"></script>
<pre id="result"></pre>
<script>
async function show() {
  const out = document.querySelector('#result')
  try {
    const {items} = await TTKM.assets({q:'Giáp',limit:5})
    out.textContent = JSON.stringify(items,null,2)
  } catch (e) { out.textContent = e.message }
}
show()
</script>
```

### Giao thức v1

API gốc /api/v1/. Phản hồi JSON có ok và data khi thành công, ok và error khi lỗi. SDK trả thẳng data hoặc ném lỗi có message và status khi server từ chối. POST dùng application/json, mặc định tối đa 65.536 byte. GET info liệt kê tên, phương thức, mô tả và ví dụ. Mở Bàn thử để lấy đúng tham số.

| Phương thức | Tên trong SDK | Dữ liệu |
|---|---|---|
| GET | info, pages | Phiên bản và danh mục trang |
| GET | assets, skills, cultivation, tuong, koan, npcs | q, limit 1–100, offset từ 0. Trả total, items, limit, offset. NPC chỉ xuất trường công khai của bản APPROVED |
| POST | calculate | Ngày sinh, giới tính, cấp, tầng, điểm và phút thế giới |
| POST | character | input và options của Character Engine. Tạo dữ liệu tạm |
| POST | trial | left và right nhận cùng cấu trúc như character. Thử 1–30 vòng với seed số |
| POST | score | typeId và mechanism của thiết kế vật phẩm |
| POST | matrix | matrix gồm 16 số hoặc 4×4, base là giá gốc. Phân tích ma trận tự nhập |
| POST | roll | seed chuỗi tùy chọn. Trả seed, matrix và 19 nhóm chỉ số ô từ 0 đến 15 |
| POST | judge | seed của roll và indices gồm 4 vị trí khác nhau. Trả tổng, điểm, đáp án tối ưu |

Khung này không cấp quyền ghi nhân vật, ví, vật phẩm, Căn Thức hoặc kết quả Thí Luyện. Điểm game chỉ để chơi thử. Dữ liệu nhập ở matrix không truy vấn Genesis. Danh sách NPC có thể trống nếu chưa duyệt hồ sơ.

### Kết nối website khác

Dùng script src tuyệt đối của máy chủ TTKM hoặc chép SDK sang website rồi gọi TTKM.create({baseURL:'https://ttkm.xnest.info/api/v1/',timeout:12000}). Gọi các phương thức trên đối tượng trả về. Có thể truyền {signal:controller.signal} làm đối số thứ hai để hủy.

Thêm đúng nguồn website, gồm giao thức và cổng nếu có, vào allowedOrigins trong conf/web.json, không thêm đường dẫn. Khởi động lại server. Cấu hình này chỉ tác động API v1. Dùng HTTPS đồng bộ khi triển khai qua proxy. CORS không xác thực người dùng. Máy chủ mặc định nghe loopback. Chỉ đặt trang và mã tin cậy trong html vì chúng cùng nguồn với công cụ quản trị. Không đặt khóa hoặc dữ liệu riêng ở đó. Nếu xuất bản API ra ngoài, chỉ chuyển tiếp các đường dẫn cần thiết và kiểm soát truy cập ở proxy.

### Mở rộng

Thêm mục vào api trong app/core/web-api.cjs gồm HTTP method, nhãn, mẫu JSON và hàm xử lý. Khai báo tên trong danh sách GET hoặc POST tương ứng ở html/sdk/ttkm.js. Có thể gọi trực tiếp TTKM.request(name,input,{method:'POST'}). Chạy node app/tests/web-api.cjs khi cổng đang trống để kiểm tra qua HTTP.

## 6.7.28 · Bố cục dự án

Giải nén vào thư mục mới. Dùng Node.js từ 22.13, không cần cài thêm gói npm. Mở start.bat để khởi động tại http://127.0.0.1:6969/. Các lệnh trong tài liệu chạy từ thư mục chứa start.bat.

| Vị trí | Chức năng |
|---|---|
| start.bat | Khởi động thông thường |
| AdminStart.bat | Khởi động với quyền quản trị và hỗ trợ thu hồi cổng |
| migrate-data.bat | Chuyển kho SQLite đời cũ trước lần chạy đầu tiên |
| app/ | Máy chủ, package.json, mã nguồn, giao diện, kiểm thử và công cụ |
| app/features.md | Tài liệu duy nhất, cập nhật các phiên bản mới tại đây |
| conf/settings.json | Cổng máy chủ |
| conf/project-data.local.json | Kho được chọn trong Project Data, tạo khi lưu thiết lập |
| packages/engine/destiny/ và packages/engine/incarnation/ | Cấu hình Định Thiên và luân hồi, tham gia kiểm tra phiên bản engine |
| data/ | Bảng giá, ngân sách, điểm, trang bị và phẩm cấp CSV |
| data/assets/ và data/language/ | Dữ liệu tra cứu vật phẩm và ngôn ngữ |
| data/addons/examples/ | Gói Huyền Dụng mẫu |
| data/seed-data/ | Tám cơ sở dữ liệu mẫu và tệp kiểm tra tính toàn vẹn |

**Nâng cấp.** Sao lưu Project Data trước khi đổi phiên bản. Kho thực tế tiếp tục theo TTKM_DB, TTKM_DATA_ROOT, đường dẫn đã chọn hoặc mặc định %ProgramData%\TTKM trên Windows. Nếu đã dùng project-data.local.json trong bản cũ, chép riêng tệp đó vào conf/ của bản mới. Engine vẫn đọc được tệp ở gốc khi thiếu cấu hình mới. Không ghi đè kho nhân vật bằng dữ liệu mẫu.

**Dòng lệnh.** Dùng node app/server.cjs hoặc npm --prefix app start. Các bài kiểm thử dùng máy chủ cần chạy lần lượt khi cổng 6969 trống. Builder dành cho vận hành nội bộ.

## Lịch sử tính năng

| Phiên bản | Thay đổi |
|---|---|
| 6.7.29 | Thư mục html, SDK JavaScript, API v1, tra cứu, thí luyện thử và minigame |
| 6.7.28 | Gom tệp, chuyển cấu hình và dữ liệu, hợp nhất tài liệu, nhận diện kho 6.7.27 |
| 6.7.27 | Cổng 6969 và khởi động bằng quyền quản trị |
| 6.7.26 | Danh Nhân Chí hợp nhất Character Engine, tiểu sử, gia tộc và CV |
| 6.7.25 | Thức tỉnh Căn Thức theo thiên phú năm dòng |
| 6.7.24 | Bảo Đồ Khảo Thí và quyền xem giá của Thương Đạo |
| 6.7.23 | Phân hạng Kỳ Cục theo xác suất trùng trong 19 Cục |
| 6.7.22 | Định giá ma trận Định Thiên 16 ô |
| 6.7.21 | Từ điểm thuộc tính suy ra phẩm và giá |
| 6.7.20 | Thẩm định 38 loại trang bị |
| 6.7.19 | Hệ số giá theo phẩm |
| 6.7.18 | Kinh tế Ty Hộ, ví, thuế, ngân sách |
| 6.7.17 | Kinh tế vật phẩm |
| 6.7.16 | Thư viện vật phẩm |

Các phần sau mô tả chức năng theo phiên bản. Khi quy tắc thay đổi, áp dụng bản mới hơn. Tuệ Nhãn từ 6.7.25 yêu cầu thức tỉnh.

## TTKM 6.7.27 · Khởi động Windows

Dùng Node.js 22.13 trở lên và Windows PowerShell 5.1. Giải nén toàn bộ thư mục. Chạy start.bat để mở http://127.0.0.1:6969/ hoặc kiểm tra http://127.0.0.1:6969/health. Hệ thống chỉ nghe loopback. Nếu chạy ttkm.xnest.info qua reverse proxy, đặt upstream trên cùng máy là http://127.0.0.1:6969 và giữ Origin HTTPS của trang.

### Cổng cố định

Sửa server.port trong conf/settings.json thành số nguyên từ 1 đến 65535 và khởi động lại. Cả start.bat, AdminStart.bat và node app/server.cjs đọc cùng tệp. Cổng bận sẽ không tự chuyển sang cổng khác. Nếu thay đổi cổng, dừng phiên cũ trước. Các bài kiểm thử có khởi động máy chủ cần chạy lần lượt khi cổng đang trống.

### Lấy lại cổng

1. Lưu công việc và mở AdminStart.bat. Xác nhận UAC nếu Windows yêu cầu. Máy chủ mới sẽ chạy quyền quản trị cho đến khi đóng.
2. Chế độ Reclaim trong AdminStart.bat yêu cầu TTKM bản này đang chạy cùng thư mục, cùng tài khoản Windows dừng nhận yêu cầu và đóng cơ sở dữ liệu trước. Chờ tối đa 15 giây. Nếu vẫn bận, dừng thao tác để tránh ngắt giao dịch.
3. Nếu một ứng dụng khác giữ cổng, kiểm tra tên, đường dẫn và PID. Nhập đúng PID để buộc dừng cả tiến trình. Có thể mất dữ liệu chưa lưu hoặc dừng các dịch vụ khác cùng tiến trình. Nhấn Enter trống để hủy. Không dừng dịch vụ Windows chạy phiên 0, tiến trình hệ thống được bảo vệ hoặc PID chưa xác định. Cổng bị Windows bảo lưu cần xử lý riêng.
4. Đổi TTKM_PORT_POLICY trong AdminStart.bat từ Reclaim sang CheckOnly nếu chỉ muốn kiểm tra cổng và chạy quyền quản trị khi cổng trống.

Dùng Ctrl+C để đóng bình thường. Tín hiệu yêu cầu đóng chỉ dùng tệp cục bộ trong %LOCALAPPDATA%\TTKM\Run, không thêm API tắt máy chủ. Không chạy quyền quản trị từ thư mục không tin cậy. Ưu tiên start.bat khi không có xung đột.

## Danh Nhân Chí · 6.7.26

Cả /danh-nhan/, /chan-nhan/ và /character-engine/ mở cùng một biểu mẫu. Nút Tạo nhân vật cho chọn kho lưu. Danh Nhân Chí mặc định NPC, Character Engine mặc định nhân vật chơi. Hai loại cùng dùng app/core/npc-editor.cjs để chuẩn bị dữ liệu và Character Engine để sinh chỉ số. Kho NPC giữ các bản ghi cũ. Kho nhân vật chơi vẫn giữ Phong Mệnh, chiêu thức, tiền kiếp và Căn Thức. Không tự tạo bản sao giữa hai kho.

1. Tạo nhân vật, chọn đích lưu, nhập tên hoặc mở ALE để sinh danh tính. Chọn thông số cơ bản và nâng cao. Xem trước rồi lưu.
2. Mở hồ sơ đã lưu, viết tiểu sử, lịch sử gia tộc, CV theo năm, tiền đề truyện và ghi chú. Nút Lưu tiểu sử & CV cập nhật cả vai trò, gia tộc và thế lực, giữ nguyên căn cơ. Không cần tái tạo hoặc xem trước. Mỗi trường dài hỗ trợ 16.000 ký tự, ghi chú 8.000 ký tự. Khi sửa đồng thời trên hai cửa sổ, phiên bản cũ sẽ bị từ chối.
3. Mở Đối chiếu gia tộc để đọc các ghi chép có cùng tên gia tộc. Đây là liên kết theo tên, chưa xác định cha mẹ hoặc huyết thống. Tìm kiếm hỗ trợ tiếng Việt không dấu. Nút xuất danh sách lấy các dòng đang lọc. Xuất hồ sơ JSON để giữ tiểu sử, xuất Thí Luyện chỉ mang trạng thái game.
4. Kế thừa và Trùng sinh có trang riêng /character-lives/. Nhân vật chơi có tiểu sử gắn với ID và đời sống. Đời mới bắt đầu với ghi chú trống. Căn Thức giữ quy tắc thức tỉnh v6.7.25. NPC không tự nhận Căn Thức của nhân vật chơi.

### Lỗi Origin

Máy chủ cũ chỉ cho phép ghi từ loopback. Bản này thêm https://ttkm.xnest.info cho các API liên quan nhân vật, kiểm tra Host công khai hoặc Host nội bộ của máy chủ sau proxy. Yêu cầu ghi phải dùng application/json. Các API quản trị dữ liệu và kinh tế khác giữ giới hạn cũ. Không tin tùy ý header chuyển tiếp. Nếu dùng proxy, giữ Origin gốc và chuyển Host công khai hoặc đúng địa chỉ loopback kèm cổng tiến trình. Host khác, HTTP không mã hóa trên tên miền công khai hoặc Origin bị thay đổi có thể bị từ chối.

Chỉ triển khai Builder sau lớp đăng nhập của máy chủ. Kiểm tra Origin không xác thực người dùng. Sao lưu Project Data, cập nhật mã và khởi động lại dịch vụ. Không thay cơ sở dữ liệu đang dùng bằng seed. Chưa triển khai trên tên miền hoạt động.

### Kiểm thử

Chạy node app/tests/portraits.cjs cho HTTP, khôi phục giao dịch và khởi động lại. Chạy node app/tests/dossier-form.cjs cho logic biểu mẫu với DOM mô phỏng. Chạy node app/tests/npc-editor-http.cjs cho API cũ.

## Ngũ Đạo · Căn Thức 6.7.25

Chạy start.bat hoặc node app/server.cjs, mở Căn Thức · Ngũ Đạo từ Character Engine hay Ty Hộ. Tạo và lưu nhân vật có dòng trước. Chọn Hành (Đạo Đồ) để dùng dòng thứ năm. Các màn hình cũ vẫn ghi Đạo Đồ, khóa dữ liệu DAO.

### Quy tắc đời nhân vật

- Câu trả lời đúng đầu tiên gắn một dòng với ID nhân vật và chốt điểm thiên phú tự nhiên theo Phong Mệnh. Khi đổi dòng, tiến độ được giữ nhưng không thể dùng hoặc mở dòng thứ hai. Trở về dòng cũ sẽ dùng tiếp. Đổi tên giữ tiến độ.
- Ba nhiệm vụ đầu cấp bậc I. Từ 24 điểm có nhiệm vụ thứ tư mở bậc II. Từ 36 điểm có nhiệm vụ thứ năm mở bậc III. Điểm lấy từ talentSystem của ma trận nhân vật với chế độ natural, không lấy từ trang bị, cấp độ hay điểm vật phẩm. Đáp sai được thử lại. Không tự cộng tiền hoặc điểm chiến đấu.
- Nhiệm vụ hiện là câu hỏi tình huống số học theo dòng trong màn hình riêng. Chưa nối chuỗi nhiệm vụ NPC. Câu hỏi có đáp số nguyên và thứ tự cố định, dữ liệu theo nhân vật. Không có lựa chọn mua, truyền thụ, sao chép hay đặt cấp trực tiếp.
- Máy chủ lưu bảng awakening trong characters.sqlite. Bản xuất nhân vật không mang theo quyền. Nhập thành ID mới hoặc tạo bản sao bắt đầu từ đầu. Mở lại đúng hồ sơ hiện hữu giữ tiến độ. Tái sinh cùng ID xóa tiến độ trong giao dịch tái sinh. Sao lưu toàn bộ dữ liệu để giữ tiến độ khi chuyển máy.
- Đây là môi trường Builder nội bộ. Việc khóa quyền áp dụng trong luồng thao tác game, không chống chỉnh sửa trực tiếp mã nguồn hoặc cơ sở dữ liệu bởi quản trị viên.

### Khả năng

| Dòng | Khả năng | I | II | III |
|---|---|---|---|---|
| Binh | Điểm Binh | Tiên phong theo ATK | Thêm hộ vệ theo HP | Thêm trinh sát theo AVD |
| Thương | Tuệ Nhãn | Phẩm hiếm và giá | Thêm hệ số và số Cục trùng tối đa | Thêm chuỗi và vị trí trùng |
| Văn | Giải Nghĩa | Tra 3 chiêu | Tra 8 chiêu | Tra tất cả chiêu chưa học |
| Võ | Quan Kình | Hành kháng thấp nhất | Ba hành thấp nhất | Đủ năm hành và lực công bản thân |
| Hành | Vọng Khí | Dự báo 1 ngày | 3 ngày | 5 ngày |

Điểm Binh xét 1–8 hồ sơ theo thứ tự ưu tiên trong bảng và không dùng một người hai lần. Giải Nghĩa ưu tiên chiêu ít điều kiện còn thiếu. Quan Kình và Điểm Binh lấy chỉ số mô phỏng tại phút 0. Vọng Khí tính lại dự báo cho từng mốc cách nhau 1.440 phút từ thời điểm nhập, dùng quan hệ đã lưu. Bốn khả năng này hỗ trợ quyết định trong màn hình thức tỉnh, không tự đổi đội hình, học chiêu, gây sát thương hay phát sinh nhiệm vụ. Tuệ Nhãn mở tại Ty Hộ theo hồ sơ đã chọn. Bảo Đồ Khảo Thí vẫn dùng được khi chưa có khả năng.

### Kiểm tra

Chạy node app/tests/awakening.cjs và node app/tests/economy.cjs. API POST /api/assets/awakening nhận id, op (view, answer hoặc use). Khi trả lời gửi key, step và answer. Máy chủ đọc hồ sơ và tính quyền tại thời điểm xử lý.

## 6.7.23 · Phẩm quý hiếm theo Cục lặp

Từ 6.7.24, Ty Hộ chỉ hiển thị kết quả sau khảo thí hoặc với kỹ năng Thương Đạo. Mở html/Ky_Cuc_19.html để thử số. Giá tham khảo dùng giá Tiên Thiên đã khóa nhân hệ số một lần. Bản thử dùng FULL16 và hiển thị thêm giá cấu trúc cũ để so sánh. Không đổi phẩm chiến đấu, giá giao dịch hoặc tự cấp danh hiệu cốt truyện. Các bản sao của cùng Genesis dùng chung kết quả.

Đọc đúng thứ tự từng Cục theo population.cjs. Nhóm theo chuỗi 4 số giống hệt, lấy số lần xuất hiện lớn nhất k. Một lần 8888 là tứ đồng trong một Cục. Hai Cục cùng 8888 mới gọi là trùng. Các chuỗi đồng hạng không nhân chồng. Giá trị các chữ số đã thể hiện qua giá nền.

Với 16 ô độc lập đều 1–9, xét biến cố có bất kỳ chuỗi nào xuất hiện ít nhất k lần. app/tools/repeat-count.cjs xét các tập con của 19 Cục. Ép các vị trí tương ứng bằng nhau, còn c nhóm ô tự do thì có 9^c cách gán. Đảo tổng tổ hợp bằng BigInt để đếm chính xác số cặp (ma trận, chuỗi) đạt ngưỡng, chia cho 9^16 để có cận trên xác suất. Từ 10 lần trở lên không thể có hai chuỗi đạt ngưỡng nên đây là xác suất chính xác. Độ hiếm tính từ nghịch đảo cận trên, bảo thủ khi có nhiều chuỗi đồng hạng. Đây là xác suất toàn bộ các chuỗi, không phải xác suất một số định trước.

Ngưỡng đề xuất theo mẫu số tối thiểu và hệ số giá sưu tầm

| N | Phẩm | Hệ số |
|---:|---|---:|
|1|Phổ thông|1|
|5|Ít gặp|1,1|
|100|Hiếm|1,5|
|10.000|Cực kỳ hiếm|2|
|100.000|Kỳ trân dị bảo|3|
|10 triệu|Bảo vật quốc gia|5|
|1 tỷ|Chí bảo thiên hạ|8|
|1 nghìn tỷ|Thiên hạ kỳ trân|12|

Chạy node app/tools/repeat-sample.cjs để kiểm tra trên 5 triệu mẫu. Số mẫu có k bằng 1, 2, 3, 4, 5 lần lượt là 4487322, 506834, 5722, 113, 9. Không quan sát k cao hơn trong lượt thử này. Chạy node app/tests/rarity.cjs để kiểm tra cả tám hạng.

## Định giá Định Thiên · 6.7.22

Trong Assets Manager, chọn định nghĩa đã lưu và chọn cách định giá trước khi Định Thiên. Giao diện mặc định 16 ô (FULL16). API gửi pricing bằng FULL16 hoặc ROW3. Bỏ qua trường này sẽ dùng ROW3 để tương thích. Phương thức khóa cùng Genesis. Các Genesis cũ giữ giá đã chốt. Manager hiển thị hai kết quả để đối chiếu. Chỉ giá đang dùng mới chuyển sang thị trường.

Giá gốc V là mechanism.value đã lưu. Để dùng giá dựa trên thuộc tính, áp dụng hạng và giá theo điểm ở Lab rồi lưu trước. Hạng ma trận là thông tin độc lập, không thay đổi hạng asset. Mỗi chủng vật có một ma trận chung, không phải giá riêng sau Khai Phong.

Tổng T của 16 ô từ 1 đến 9 nằm trong 16–144. Điểm = 100 × (T − 16) / 128. Ngưỡng dưới E/D/B/A/S là 0/20/40/60/80. Giá Tiên Thiên = V × [1 + (T − 80) / 160], làm tròn 3 chữ số thập phân, trần 1 tỷ. Chênh lệch = giá Tiên Thiên trừ V. Giá gốc 0 vẫn bằng 0. Không cộng lặp 19 Cục vì các Cục dùng chung ô. ROW3 chỉ dùng tổng hàng 3 với hệ số 1 + (tổng hàng 3 − 20) / 40. Hai cách thay thế nhau. Khối lượng, độ bền, lượng hồi và hồi chiêu vẫn biến thiên theo cơ chế cũ. Cung cầu và thuế tính sau.

Ví dụ giả lập từ app/tests/matrix-price.cjs với Giáp 4.021 đồng. Tổng bốn hàng 33 + 22 + 19 + 22 = 96, điểm 62,5 (A), hệ số 1,10. Giá 4.423,1 đồng, tăng 402,1. ROW3 cho 3.920,475 đồng. Hoán vị 16 ô giữ nguyên giá FULL16 nhưng có thể thay đổi thuộc tính khác.

Giả định các ô độc lập và đều, phân bố tổng tính bằng 16 lần tích chập phân bố 1–9. E và S mỗi hạng khoảng 0,00505%, D và A mỗi hạng khoảng 11,4113%, B khoảng 77,1673%. Đây là tỷ lệ lý thuyết, chưa đo từ kho người chơi.

API Node dùng require('./app/core/assets/matrix-price.cjs')(matrix,basePrice) với mảng 4×4 hoặc 16 số. Chạy node app/tests/matrix-price.cjs.

## Ty Hộ · Engine 6.7.25

Sao lưu Project Data trước khi đổi phiên bản. Chạy start.bat hoặc node app/server.cjs với Node 22.13 trở lên. Mở Kinh tế từ Workspace. Chỉ dùng nội bộ vì Builder cho phép cấp tiền và di chuyển kho trực tiếp.

### Thử một vòng giao thương

1. Assets Lab — chọn mẫu tiêu hao, đặt tên, bấm Áp dụng hạng và giá theo điểm (hồi 20 HP một lần, hồi chiêu 0, hạng B, 125 đồng), lưu. Giá cũ giữ nguyên nếu không bấm. Xem data/Bang_gia.csv cho 11 nhóm. Giá này là mốc thử nghiệm cho hàng phổ thông.
2. Manager — Định Thiên, Max Supply 1.000, giới hạn kho tiệm ít nhất 120. Sản xuất 100 vào SYSTEM. Đặt SHOP:01 với trần 120, mục tiêu 100, cầu nền và thực tế cùng 10. MOVE 100 từ SYSTEM vào SHOP:01.
3. Ty Hộ — chọn CHAR:01 và SHOP:01. Mở vốn nhân vật 300 đồng, quỹ tiệm 10.000 đồng một lần mỗi ví. Chọn Genesis ID, xem giá, mua 1 rồi bán lại. Theo dõi tồn và sổ. Dùng cùng CHAR ở chợ khác để buôn giữa các vùng. Kho CHAR ở đây thuộc Builder, chưa nối túi đồ Trial.
4. Chọn lịch ở bảng dự toán bằng cách đọc cột tương ứng. Thay số ngày và thu nhập để xem chênh lệch. Nút Chi thu đúng một lượt và chuyển vào quỹ SERVICE. Cấp thưởng là phát hành thủ công. Dự toán không tự phát tiền hay thu phí. Không có cơ chế ngày tự chạy.

### Quy tắc

1 vàng = 100 bạc = 100.000 đồng. Vàng, bạc là mệnh giá quy đổi. Mọi số dư dùng đồng nguyên. Vốn và thưởng tăng cung tiền. Tổng tiền sau mua bán và chi dịch vụ được bảo toàn giữa ví, tiệm, TAX và SERVICE. Hai quỹ sau chưa có chức năng tái chi.

Giá tham chiếu bằng giá Tiên Thiên nhân hệ số tồn và cầu, giới hạn 0,4–5 lần. Hệ số tồn = max(tồn/mục tiêu, 0,05) mũ −0,5, giới hạn 0,5–3. Hệ số cầu = ((cầu thực + 1)/(cầu nền + 1)) mũ 0,35, giới hạn 0,7–2. Cầu nhập tay. Giá mua làm tròn lên 115%, bán làm tròn xuống 85%. Tính từng đơn vị tại mốc tồn cao hơn giữa trước và sau bước chuyển để đảo chiều cùng mốc. Báo giá Market Lab đơn lẻ có thể khác số thanh toán. Tối đa 1.000 đơn vị/lệnh. Chỉ giao dịch stack chưa định danh, có định mức và giá dương.

Thuế tính trên tổng lệnh, làm tròn lên một lần, cộng khi mua và trừ khi bán. Tiêu hao 1%, vật liệu 2%, giáp, phụ kiện và binh khí 5%, các nhóm giao dịch khác 3%. Vật nhiệm vụ bị khóa. Ví dụ giá tham chiếu 100 đồng cho một viên thuốc thì mua trả 115 + 2 = 117, bán nhận 85 − 1 = 84.

data/Ngan_sach.csv tính chi dịch vụ cho 1, 7 và 30 ngày. Với thu 600/ngày, hành tẩu còn 240 cho vật tư và tiết kiệm, viễn chinh thiếu 125 trước mua hàng. Nếu muốn viễn chinh 1 ngày sau 2 ngày hành tẩu thì còn 355 đồng cho cả 3 ngày. Không cộng lại khoản đã mua bằng hàng hóa thay cho dịch vụ. Mức thu và giá là giả định cân bằng ban đầu, chưa có dữ liệu người chơi.

### Tích hợp

POST JSON /api/assets/estimate với char, shop trả số dư, lịch và 30 bút toán gần nhất. Thêm op BUY hoặc SELL, genesisId và quantity để nhận quote. POST /api/assets/economy thêm expected bằng quote.net và actionId dạng timestamp mili giây_UUID. Gửi lại cùng payload và ID khi mất phản hồi. Các op khác gồm OPEN (merchant true cho tiệm), SERVICE (index 0–7), REWARD (amount 1–10.000). SQLite builder lưu eco_wallet và eco_log. Giao dịch kiểm tra lại giá, số dư và giới hạn kho trong cùng transaction. Sổ lưu lâu dài, chưa tự dọn. Sao lưu cả miền builder.

### Điểm tài sản 6.7.21
Assets Lab → chọn loại → nhập thông số → xem điểm → Áp dụng hạng và giá theo điểm → lưu. Phẩm ảnh hưởng tới hệ thống Huyền Dụng nên xem lại bản xem trước trước khi lưu. Giá và phẩm vẫn được ghi đè thủ công. Mở Assets Library để so sánh hoặc sắp xếp trong trang. Bảng data/Diem_Assets.csv dùng thông số mẫu, chưa phản ánh kho của người chơi. Không sửa Genesis cũ.

Điểm làm tròn hai chữ số trước khi xếp hạng. Các ngưỡng dưới E, D, B, A, S lần lượt là 0, 20, 40, 60, 80. Giá = làm tròn(gốc nhóm × hệ số nội suy tuyến tính). Mốc điểm/hệ số thử nghiệm là 0/0,5 · 10/1 · 30/1,5 · 50/2,5 · 70/4 · 90/7 · 100/8,5. Năm hệ số giữa lấy từ appraisal.cjs. Không nhân thêm hệ số phẩm hoặc loại. Giá mua bán tham khảo cho một món, Tiên Thiên bằng giá đề xuất, cung cầu chuẩn.

- Trang bị dùng 85% tổng điểm thuộc tính theo trọng số từng loại (profiles.cjs), cộng min(10, độ bền / 10) và 5 × min(1, kg chuẩn / kg thực). Thiếu chỉ số cũ thì lấy chuẩn loại. Điểm 100 chỉ đạt khi cả ba trục tối đa và đủ điểm bền, khối lượng.
- Nguyên liệu dùng độ tinh khiết. Tiêu hao và phù có hồi trực tiếp dùng 100 × U / (U + 20 × (1 + hồi chiêu / 60)), U là lượng hồi nhân số lần dùng. HP, MP, SP tạm quy đổi ngang nhau. Chưa quy đổi hiệu ứng gián tiếp.
- Công cụ dùng 50% hiệu suất, 40% độ chính xác, tối đa 10 điểm bền. Đồ đạc, tài liệu, thương phẩm dùng hai tiêu chí hiển thị trong Lab theo tỷ lệ 60/40. Người thiết kế nhập 0–100, -1 là chưa chấm. Điểm 0 biểu thị không có công năng, 50 là chuẩn phổ thông, 100 là mức tốt nhất theo từng tiêu chí. Chưa đủ dữ liệu thì để trống. Nhiệm vụ loại khỏi bảng điểm, hàng khóa không báo giá.
- API Node dùng require('./app/core/assets/score.cjs')('ARMOR_01',{weight:4,durability:100}). Kết quả 76,84 điểm, hạng A, 4.021 đồng. Chạy node app/tests/score.cjs. Điểm đánh giá thiết kế, chưa đo hiệu quả chiến đấu, độ hiếm thực tế hoặc Huyền Dụng.
- Các mẫu trang bị có thông số ban đầu cao nên giá mới thường cao hơn bảng cũ. Cần cân đối thu nhập trong game trước khi áp dụng hàng loạt.

### Phụ lục lịch sử 6.7.19 và 6.7.20
Các công thức và hướng dẫn giao diện bên dưới chỉ dùng đối chiếu phiên bản trước. Bảng data/Trang_bi.csv giữ lại để so sánh.
### Thẩm định theo phẩm
Assets Lab → chọn nhóm, chủng loại và phẩm → xem giá và độ lệch → Áp dụng giá theo phẩm → Lưu vật phẩm. Đổi phẩm giữ giá nhập tay. Áp dụng lại để cập nhật. Genesis đã tạo giữ nguyên giá đã chốt.

G = round(gốc nhóm × hệ số). Hệ số thử nghiệm E 1, D 1.5, B 2.5, A 4, S 7. Làm tròn nửa đồng lên. Độ lệch = (giá nhập / G − 1) × 100%. QUEST cấm giao dịch. Đây là đánh giá kinh tế theo phẩm đã gán, chưa chấm sức mạnh hay cộng giá Huyền Dụng.

Với một món ở cung cầu chuẩn và Tiên Thiên bằng G, M = ceil(1.15 × G), B = floor(0.85 × G). Người chơi trả M + ceil(M × thuế suất), nhận B − ceil(B × thuế suất). Giá thực tế dùng giá Tiên Thiên và cung cầu của kho. Không nhân hệ số phẩm lần hai. Giao dịch nhiều món làm tròn thuế trên tổng.

Nguồn là ba cột đầu data/Bang_gia.csv. Giữ mã nhóm duy nhất. Chỉnh factors trong app/core/assets/appraisal.cjs, chạy node app/core/assets/appraisal.cjs > data/Pham_cap.csv bằng cmd hoặc Bash, chạy node app/tests/appraisal.cjs rồi khởi động lại máy chủ. API Node dùng require('./app/core/assets/appraisal.cjs').evaluate('ARMOR','A').

### Định giá 38 loại trang bị từ 6.7.20

Trong Assets Lab, chọn loại và phẩm, nhập ba điểm nguyên 0–100 tại phần thông số, kiểm tra khối lượng và độ bền, bấm Áp dụng giá theo phẩm rồi lưu. Đổi loại cần áp dụng lại giá. Nếu thiếu điểm trong bản ghi cũ thì dùng chuẩn loại. data/Pham_cap.csv là mốc nhóm. data/Trang_bi.csv là 190 giá theo từng loại ở thông số chuẩn. Không làm tròn hệ số trung gian khi tính lại.

- Binh khí dùng công thức từ equipment.cjs với ba phần tử đầu dyn nhân theo quy tắc lực = 20 + 80a, sắc = 100b, linh hoạt = 100c. Trọng số thử nghiệm 40/30/30. Các loại đặc thù vẫn dùng ba trục chung, chưa định giá riêng chiêu thức.
- Giáp thiên về phòng ngự, bào thiên về kháng tính, ngoa thiên về cơ động. Ngọc bội thiên về tụ khí, hộ phù thiên về hộ thân. Điểm và trọng số từng loại giáp, phụ kiện là đề xuất thiết kế trong app/core/assets/profiles.cjs. Các điểm là đơn vị thẩm định, không tự cộng vào nhân vật.
- Gọi S là tổng điểm thực nhân tỷ trọng từng trục, T là tổng điểm chuẩn cùng loại, M là trung bình T của các loại trong nhóm, mỗi loại tính một lần. Hệ số loại T/M giữ giá trung bình nhóm trước làm tròn. Chỉ số thực điều chỉnh theo 1 + 0,7 × (S/T − 1). Phần 30% duy trì giá trị nền khi mọi điểm bằng 0.
- Hệ số bền = 0,75 + 0,25 × min(độ bền / 100, 1,5). Đây là thông số thiết kế, chưa xử lý hao mòn sau sử dụng. Hệ số khối lượng = 1 + 0,08 × giới hạn(1 − kg thực / kg chuẩn loại, −1, 1). Cùng hiệu năng, nhẹ hơn được thưởng tối đa 8%.
- Giá = round(gốc nhóm × hệ số phẩm × hệ số loại × hệ số chỉ số × hệ số bền × hệ số khối lượng). Cấp yêu cầu, số hiệu ứng và giá nhập tay không sinh điểm. Giá này thay G trong công thức mua bán phía trên. Giá đã chốt không tự cập nhật.
- Ví dụ Giáp B có T = 90 × 55% + 65 × 30% + 25 × 15% = 72,75. M xấp xỉ 62,279. Giá 2.336 đồng. Nâng phòng ngự lên 100 làm S tăng 5,5 điểm, giá thành 2.460 đồng.
- API Node dùng require('./app/core/assets/equipment-price.cjs').price('ARMOR_01','B',{weight:4,durability:100,params:{defense:100}}). Xuất lại bằng node app/core/assets/equipment-price.cjs > data/Trang_bi.csv. Kiểm tra bằng node app/tests/equipment-price.cjs.

### Bảo Đồ Khảo Thí · 6.7.25

Ty Hộ → Hồ sơ đã lưu → chọn nhân vật → chọn chợ và Genesis ID. Đặt hàng vào kho tiệm có định mức. Với hồ sơ đã hoàn thành ba nhiệm vụ thức tỉnh Thương Đạo, bấm Dùng Tuệ Nhãn để thấy hạng và giá sưu tầm ngay trước khi mua. Đây là Căn Thức. Chỉ chọn dòng sẽ chưa được cấp. Xem mục Căn Thức. Không dùng họ tên, Thương Môn, nghề nghiệp hay tham số do trình duyệt gửi để cấp quyền. Kỹ năng không để lại chứng nhận khi đổi dòng.

Các nhân vật khác xem giá giao dịch bình thường. Muốn biết phẩm ẩn, cần sở hữu hàng trong kho CHAR tương ứng (hàng chồng hoặc Identity), chọn Xem giám định rồi Khảo thí. Miễn phí trong bản thử. Kết quả lưu riêng theo nhân vật, Genesis và seed, áp dụng cho các bản cùng Genesis. Có thể tra lại khi sở hữu hoặc khi hàng xuất hiện ở chợ. Không chuyển kết quả theo giao dịch. Không thay giá mua bán, không áp phí, không cấp điểm chiến đấu.

Đây là Builder nội bộ cho một người vận hành, cho phép chọn nhiều hồ sơ và CHAR thử nghiệm. Chưa liên kết tài khoản đăng nhập hay túi Trial. Công cụ quản trị vẫn xem được dữ liệu ma trận thô. Khi triển khai nhiều người chơi cần khóa CHAR theo phiên xác thực và tách API quản trị. Bảng eco_appraisal thuộc builder, được tạo khi khảo thí lần đầu.

Kiểm tra bằng node app/tests/economy.cjs, node app/tests/asset-population.cjs và node app/tests/database-manager.cjs.

## Các chức năng nền

### Core, Khởi Mệnh và Thiên Tư
- Tiên Thiên Định: Sinh/Danh/Thời Ma Trận, Tam Nguyên, ma trận 4×4 và nội ma trận 2×2; Phong Mệnh khóa dữ liệu nguồn. Hậu Thiên Hành: kinh mạch, Ngũ Đạo, Công Án, Tam Uẩn, nội công 60 tầng, Tu Vi, Đốn Ngộ, võ học. Tượng Kinh Đồ gốc, Tâm Kinh, Công Pháp và 28 Thức là các phần riêng.
- Cải Danh: `identity.name` là Nguyên Danh; `identity.displayName` tùy chọn là Hiện Danh. API `/api/characters/rename` cập nhật danh xưng theo expectedName, không tính lại căn cơ. AutoSave cũ không ghi đè tên mới.
- Thiên Tư: 20 binh khí thường dùng thiên tư và tương hợp khí cơ; 4 ngoại khí Tây Vực dùng Thể Phách. Hạng tương thích khác phẩm Huyền Hiệu. ALE chỉ tạo danh xưng, không thay chỉ số.
- Character Engine sinh hồ sơ theo profile E/D/B/A/S, phân bổ kinh mạch, tu luyện/học chiêu đúng điều kiện. Nhập/xuất `TTKM.character`, lưu và khôi phục, kế thừa căn cơ. Entry Context giữ nguyên lịch sử.
- Runtime Stats: dùng Thành Quả thực tế, không dùng Preview. Công–Kháng–Phản Phệ, EATK/ERES và các chỉ số chiến đấu do Core tính. Võ học gốc 96 chiêu; Mật Tịch Editor, skill profiles có revision; Huyền Công Editor kiểm định cách cục.

### ALE — Ancient Language Engine
- 820 mục từ theo nhóm (gồm 104 mục Assets mới), 59 nhóm ngữ nghĩa, 198 họ, 396 chi tộc giả lập; nhân danh, tên tự, pháp/đạo danh, nguyên quán, thế hệ. Sinh theo seed và tham số; không tự đổi tên đã lưu. Thư viện sáng tác, chưa phải từ điển Hán học khảo chứng.
- `/language-lab/`, `/identity-lab/`, `/ale-composer/`: tạo danh xưng theo chủng loại, phẩm, ngũ hành, công năng, sắc thái, chủ đề, biến thể, bộ lọc và tên thủ công. Khởi Mệnh, Binh Khí, Danh Nhân Chí nhận tham số trực tiếp; Thiên Tư chỉ tạo ngôn ngữ; Môn phái/Chiêu thức mới lưu WorldDraft, chưa tự biên dịch combat.
- `/danh-nhan/` (alias `/chan-nhan/`): kho NPC độc lập, 100 NPC gốc, tạo/sửa, danh tính, ngày sinh, Ngũ Đạo, môn phái, danh vọng, chỉ số từ Character Engine, revision và xuất hồ sơ sang Thí Luyện. Không tự sửa nhân vật đang chơi. Gia phả, NPC hàng loạt, tọa độ World Builder chưa hoàn chỉnh.

### Luyện Khí Đường — Binh Khí Lab `/forge/`
- 24 chủng loại; chế tác tân tạo/cổ phong, lưu `forge_stock`, Định Khí 5 dòng Phong Khí và Tàng Chiêu, Ngũ Binh Tính, Huyền Hóa bằng thư viện Huyền Dụng. Cổ phong tự sinh S 3–5, A 2–4, B 2–3, D/E 1–2 liên kết khác bản chất theo seed; tên ALE theo phẩm/ngũ hành/công năng. Giữ Item ID, revision và Định Ấn khi xuất kho.
- Nhân–Khí Lab cũ và Combat Lab thật; Thí Luyện đơn chiêu 1–200 lần xuất đúng chiêu đã học với mộc nhân, giữ hồi chiêu/hồi nội tại/trạng thái; tài nguyên nạp mỗi round; giới hạn 2.000 round. Báo cáo damage trực tiếp, HP mất, DoT, roll/hiệu lực/áp chế. Chưa tính DoT sau lượt cuối.

### Trang Bị – Tài Sản `/equipment/`
- Kho hệ thống là `forge_stock`; mỗi vật phẩm có Item ID duy nhất. Thêm từ kho hệ thống vào phiên RAM qua ADD_STOCK (kiểm tra revision), CANCEL_STOCK hủy nhận. Lưu trang bị (`/api/equipment/save`) chuyển sở hữu và xóa stock trong cùng transaction gear; nếu stock hoặc hồ sơ đổi ở phiên khác thì rollback. Huyền Hiệu sidecar giữ nguyên vì ID không đổi.
- Kho cá nhân `equipment_saves.body.items` chứa toàn bộ vật phẩm sở hữu, tối đa 48 món (giới hạn lưu trữ cũ). `carried` là danh sách ID mang theo, `equipped` là một binh khí đang sử dụng, luôn thuộc carried. CARRY = mang, EQUIP = sử dụng (tự mang nếu cần), STORE = cất, UNEQUIP = tháo binh khí đang dùng về kho. Chuyển sang binh khí khác không tự cất binh khí trước. Chỉ binh khí active phát huy công năng trong runtime hiện tại. Trao tay, bán, truyền thừa xóa ID khỏi loadout người gửi, người nhận nhận vào kho.
- Tải trọng: kg, tổng khối lượng các vật phẩm carried, không tính đồ cất kho. `capacity = floor((5 + 0.12*max(0,STR) + 0.08*max(0,SP))*100)/100` với STR, SP thuộc tính Hậu Thiên thực từ `achievement.breakdown.total`, không dùng Stamina quy đổi hoặc SP hiện thời. Khối lượng mỗi vật phẩm làm tròn tới 0.01 kg. Đây là hệ số cân bằng thử nghiệm. Chặn mang/sử dụng thêm khi vượt tải; cho cất/tháo để giảm tải. Khi chỉ số nền giảm, không tự xóa vật phẩm, hiển thị quá tải khi load lại; Battle Lab cũ chặn STEP khi quá tải. Chưa áp dụng phạt di chuyển, hao SP động hoặc trang bị nhiều slot vào Trial.
- `loadout` API trả STR, SP, capacity, weight, remaining, count, stored, overloaded; `pendingStock` trả danh sách đang chờ nhận. Hồ sơ cũ không có carried tự nhận binh khí equipped làm món mang theo; các món khác nằm kho. Không đổi schema SQL. Kho nhân vật hiện vẫn là binh khí; giáp, phụ kiện, slot cơ thể và vật phẩm tiêu hao có catalog trong Assets Lab nhưng chưa có adapter kho nhân vật/Trial.
- Phiên RAM có revision; lưu mới ghi dữ liệu, reload/unload bỏ thay đổi khi xác nhận. Không mở lock file. Chức năng tạo tạm Builder, tài sản/tiền và luyện khí cũ được giữ.

### Vật Phẩm Các — Assets Library · Lab · Manager
- Ba trang riêng: `/assets-library/` (mẫu chuẩn chỉ đọc và định nghĩa tự tạo, tìm kiếm/lọc/phân trang 100), `/assets-lab/` (kiến tạo và Effect Lab), `/assets-manager/` (Định Thiên, sản xuất, kho, ngân sách, thị trường). 11 nhóm, 85 chủng loại gồm 61 mẫu Assets và 24 loại binh khí tham chiếu Registry hiện có. Mẫu revision 0 sinh từ catalog, không tự ghi kho. Binh khí mới ở đây là definition Phong Vật tổng quát, chưa phải vật phẩm Forge/Trial cũ.
- Lab: chọn mẫu/nhóm/chủng loại và số lượng dự kiến, sinh tối đa 10 tên ALE duy nhất từ seed mới, chọn/nhập tên, sửa cơ chế, chọn Auto Variant mẫu ±15% (nguồn Type ID, revision 0, catalog 1.1, seed, baseline, generated), thêm Huyền Dụng và lưu definition revision. Số lượng dự kiến không xuất kho; chuyển Manager để sản xuất. Chọn mẫu luôn cấp Asset ID mới. Các dòng Huyền Hiệu thu gọn/mở rộng, hiện tên, mô tả, ID, version, operation, hiệu lực, xác suất, cooldown, HP condition, thời gian trạng thái. Lưu Variant thư viện độc lập, Auto Variant ±15% ratio, hoặc revision tiếp theo của Variant; source ID/version/effect ID giữ trong metadata. Validator TBHX kiểm tra giới hạn, CONFIGURE không có cooldown/xác suất. Không ghi đè revision cũ. Huyền Dụng design-only ngoài EQUIP; Effect Lab dùng Resolver thật với đòn mẫu, không phải Trial toàn phần.
- Định nghĩa/revision vẫn ở `builder.sqlite.content` namespaces `assetItem` và `assetItemRevision`, tối đa 10.000 định nghĩa / 100 revision mỗi định nghĩa. Genesis khóa đúng revision được chọn lúc đăng ký; sửa definition sau đó không đổi chủng đã lưu hành, chưa hỗ trợ phát hành revision mới chung một Genesis. Ma trận 4×4 miền 1–9 nén BLOB 8 byte, 19 Cục dẫn xuất (không lưu riêng). Tân tạo giờ UTC server hoặc niên đại ISO 0000 đến hiện tại; cổ phong ngẫu nhiên bằng UI. Ma trận và policy sinh một lần, khóa sau đăng ký. Công thức Tiên Thiên/Hậu Thiên dựa trên Cục chuẩn hóa; áp dụng weight, value, durability, amount, cooldown, khi Khai Phong thêm variant công năng. Hệ số thử nghiệm, chưa cân bằng gameplay đầy đủ.
- Lifecycle: `CONSUMABLE` (nguyên liệu, đan/dược, phù tiêu hao) chỉ Genesis + số lượng; sử dụng 1 đơn vị sinh Hậu Thiên tạm, không lưu ma trận/Variant cá thể; receipt chỉ giữ kết quả tài nguyên để chống lặp. `STACK` hàng đồng lô chỉ số lượng. `SEALED` (binh khí, giáp, phụ kiện, công cụ phù hợp) sản xuất/lưu thông chưa có Item ID và Hậu Thiên; Khai Phong trong kho CHAR/NPC mới tạo ID UUID, Hậu Thiên BLOB 8 byte, mechanism, Huyền Hiệu đã phân giải và tham chiếu nguồn, thành quả khởi tạo. Không lưu Tiên Thiên lặp ở Identity. Không tự động tạo library variant cho từng item. Cất giữ/chuyển Identity không reroll; tiêu hủy giải phóng live và identity. Chưa hỗ trợ Quy Phong hoặc tu luyện/huyền hóa cá thể trong Manager.
- Ngân sách cứng: mỗi Genesis MaxSupply 1..1 tỷ, MaxIdentity độc lập (tối đa 1 triệu/chủng; 0 cho tiêu dụng/stack), tổng thế giới 10 tỷ vật phẩm logic, 10.000 Genesis, 1 triệu Identity, 2 triệu stack records, 100.000 cụm drop, 100 Identity mỗi kho CHAR/NPC, 100.000 market policies, 10.000 revision Variant tạo từ Lab, 100 revision mỗi Variant. Các giới hạn là cấu hình thử nghiệm cấp code, MaxSupply/MaxIdentity/systemLimit/personalLimit/localLimit/TTL đặt lúc đăng ký từng Genesis. Hạn mức tính cả vật phẩm phong và đã khai; MaxIdentity không tạo thêm số lượng. System Stock không vượt systemLimit. Kho CHAR/NPC dùng personalLimit từng Genesis; REGION/SHOP có thể ghi định mức riêng. Quota vẫn áp dụng khi chuyển kho.
- Nghiệp vụ `PRODUCE`, `MOVE`, `DROP`, `CONSUME`, `DESTROY`, `UNSEAL`, `IDENTITY_MOVE`, `IDENTITY_DESTROY`: mọi biến động chung transaction SQLite BEGIN IMMEDIATE, bộ đếm đối soát stock + identity = live. DROP trừ kho nguồn, lưu một cụm quantity với expires; sweep mỗi 5 giây, tối đa 500 cụm/lượt, tự thu hồi về tổng kho trong hạn mức, phần không chứa được tiêu hủy; có nút quét thủ công. Không cấp Identity cho đồ rơi Phong Vật. Chưa hỗ trợ drop Identity hoặc tọa độ map; CHAR/NPC/REGION/SHOP là vị trí quản trị/mô phỏng, chưa xác thực với World Registry thật. Action ID timestamp + UUID, replay cùng nội dung trả receipt cũ, request mới trong cửa sổ 1 giờ, receipt giữ ít nhất tới 24h và dọn tối đa 5.000 bản ghi mỗi write; chặn quá 1 triệu receipt. Không giữ ma trận tạm trong receipt. Counter table/trigger tránh đếm toàn bộ stack/identity mỗi giao dịch; bảng định nghĩa và kho/identity phân trang 100.
- Market Lab: định mức từng vùng/tiệm, tồn mục tiêu, nhu cầu nền/thực tế do người quản trị nhập. Giá tham chiếu theo tồn kho và cầu, clamp 0,4–5 lần giá Tiên Thiên, chênh mua/bán ±15%; không tự thay đổi dữ liệu giá gốc. Ty Hộ tại /economy/ có ví và thanh toán. Nhu cầu vẫn do quản trị nhập. MOVE là chuyển số lượng, không phải giao dịch tiền tệ. Hệ thống chưa nối quái thật, nhiệm vụ, chế tác hoặc kho character runtime; CONSUME trong Manager tiêu hao kho quản trị và trả kết quả hồi, không ghi HP/MP/SP hồ sơ nhân vật.
- Dữ liệu mới trong builder domain: `asset_genesis`, `asset_stock`, `asset_identity`, `asset_actions`, `asset_market`, `asset_counters`. Additive schema tạo khi init, không sửa 8 file seed. Backup/restore builder bao gồm bảng mới, bản cũ chưa có bộ bảng vẫn đọc được; sidecar Variant cần backup riêng. Giới hạn ổ đĩa kiểm tra trước các thao tác tạo mới (builder + extension, mặc định 10 GiB qua TTKM_ASSET_DISK_LIMIT_MB, ít nhất 128 MiB trống); không phải quota byte tuyệt đối, không chặn thao tác tiêu hao/thu hồi vì ngưỡng này. Không nạp toàn bộ kho, không tạo record theo từng đơn vị chưa khai.
- API: `/api/assets/registry`, `/definitions`, `/revision`, `/preview`, `/save`, `/simulate`, `/names`, `/property-variant`, `/variant`, `/genesis`, `/action`, `/population`, `/expire`, `/market`, `/price` dưới prefix `/api/assets`. Kiểm thử HTTP `app/tests/asset-population.cjs` phát hành 100 triệu tiêu dụng và 1 triệu Phong Vật; kiểm tra Ma trận 8 byte, MaxSupply/Identity, market quota, replay, variant revision, TTL tự thu hồi, restart, audit. Kiểm thử tổng hợp chỉ có 2 Genesis, 4 Stack và 2 Identity cuối ca thử; builder 128 KiB gồm schema, definition, receipt và dữ liệu thử. Không phải benchmark 101 triệu item cá thể, chưa benchmark tải đồng thời hoặc dung lượng đầy quota. GUI kiểm tra cú pháp, chưa thử trực tiếp trình duyệt Windows.

### Huyền Hiệu và Huyền Dụng
- `/effects/` kho gốc 72 định nghĩa (18 binh khí, 54 nội công); `/huyen-dung-lab/` thư viện độc lập, 25 ID thực thi, 40 mẫu, TBHX V1/V2, revision bất biến, nhiều dòng đa Event. `/addons/` liên kết và Định Ấn; `/character-lab/` đối chứng CORE/LIVE/DRAFT. 5 liên kết mỗi thực thể, tối đa 25 dòng/định nghĩa mới là giới hạn kỹ thuật, chưa phải ngân sách cân bằng cuối cùng.
- Resolver hỗ trợ CONFIGURE, PRE_DAMAGE, POST_DAMAGE, ON_HIT; cùng bản chất trạng thái lấy MAX, không cộng thời gian hoặc reset tick. Sát thương độc lập phải được cộng đủ. Hoàn Nguyên tích ứng từ lúc trúng chiêu, chặn trạng thái bất lợi mới, không chặn damage, không xóa trạng thái đang tồn tại. `/status-lab/` kiểm thử; Trial dùng round, Lab độc lập dùng giây. 8 trạng thái STUN, ROOT, QI_SEAL, SILENCE, WEAKNESS, BLEED, POISON, BURN.
- Chưa hoàn thiện modifier âm tổng quát, ON_USE tùy ý, bùa chú/trận pháp/trap, Movement Runtime; sidecar extensions.sqlite lưu package/binding/history, cần sao lưu riêng cùng Project Data. Huyền Hiệu gốc không tự chuyển thành Addon.

### Workspace, Database và vận hành
- Workspace tổng hợp Simulator, Character Engine, Khởi Mệnh, Danh Nhân Chí, Võ Công Mật Tịch, Huyền Công Editor, ALE, Luyện Khí Đường, Trang Bị, Thí Luyện, Project Data Manager, World Builder và AI Builder. WorldDraft có export/build; chưa phải World Runtime hoàn chỉnh.
- SQLite tách domain, lazy persistence, seed bất biến, migration engineHash, backup/restore và integrity check. Windows mặc định `%ProgramData%\\TTKM`; cấu hình Project Data trong Workspace. Không xóa database khi nâng cấp. Sidecar chưa được Database Manager backup đầy đủ; sao lưu toàn bộ thư mục dữ liệu. Không có application lock; chỉ chạy một server ghi trên mỗi Project Data.
- Server dùng cổng cố định 6969, in TTKM_READY và mở trình duyệt mặc định một lần khi sẵn sàng. `--no-browser` hoặc `TTKM_OPEN_BROWSER=0` tắt; Linux headless bỏ qua. Không cần mở URL thủ công nếu có desktop.

### Kiểm thử và giới hạn hiện hành
- `node app/tests/loadout.cjs` và `node app/tests/loadout-http.cjs` kiểm tra nhận kho theo phiên, trùng ID, tải trọng, đổi/cất binh khí, persistence và trao tay. Các regression equipment, forge, equipment-effects, forge-huyen-hoa, character-rename, restart-no-lock được kiểm tra riêng. Test HTTP chạy Node thật; chưa xác nhận thao tác GUI trên Windows hoặc toàn bộ suite.
- Công thức tải là thử nghiệm; kho cá nhân hiện có 48 ô, không phải kho vô hạn. Chỉ một binh khí active, không có giáp/phụ kiện nhiều slot. Không tự cộng passive của đồ chỉ mang theo. Tên và chỉ số gốc không bị tái tạo khi thay đổi loadout.
