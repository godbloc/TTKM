const TUONG_DATA = [
  {
    "so": 1,
    "tenTuong": "Thuần Càn",
    "kinhVan": "Mang mang thiên địa, bất tri sở chỉ, nhật nguyệt tuần hoàn, chu nhi phục thủy",
    "qCode": "Q01",
    "yNghia": "Khai Nguyên – Hỗn Mang",
    "ketQua": "Càn Nguyên Tuần Hoàn Thức",
    "loiKhuyen": "Dẫn khí xoay tròn theo chu kỳ nhật nguyệt rồi quay về gốc để lập nền móng khí hải.",
    "canChi": "Giáp Tý"
  },
  {
    "so": 2,
    "tenTuong": "Thiên Phong Cấu",
    "kinhVan": "Lũy lũy thạc quả, quả vô kỳ thực, nhất đại bất như nhất đại, bát thập nhất",
    "qCode": "Q44",
    "yNghia": "Khai Nguyên – Hỗn Mang",
    "ketQua": "Lũy Quả Cố Bản Thức",
    "loiKhuyen": "Tích lũy từng tầng tinh khí như kết quả trên cành, tầng sau nâng đỡ tầng trước.",
    "canChi": "Ất Sửu"
  },
  {
    "so": 3,
    "tenTuong": "Thiên Sơn Độn",
    "kinhVan": "Nhật nguyệt đương không, chiếu lâm hạ thổ, phác sóc mê ly, bất biện thư hùng",
    "qCode": "Q33",
    "yNghia": "Sinh Trưởng – Tiêu Tán",
    "ketQua": "Nhật Nguyệt Tàng Phong Thức",
    "loiKhuyen": "Thu nhiếp hào quang vào hạ thổ, giữ tâm tĩnh tại giữa luồng khí rối ren.",
    "canChi": "Bính Dần"
  },
  {
    "so": 4,
    "tenTuong": "Thiên Địa Bĩ",
    "kinhVan": "Phi giả bất phi, tẩu giả bất tẩu, chấn ngã càn khôn, nhất tam cửu ngũ",
    "qCode": "Q12",
    "yNghia": "Sinh Trưởng – Tiêu Tán",
    "ketQua": "Càn Khôn Bất Động Thức",
    "loiKhuyen": "Giữ khí mạch ngưng tụ dù ngoại lực xao động, dùng nhịp chấn động phá thế bế tắc.",
    "canChi": "Đinh Mão"
  },
  {
    "so": 5,
    "tenTuong": "Phong Địa Quan",
    "kinhVan": "Dương hoa phân phân, tiễn thủy ly ly, thảo mộc hữu tâm, hà hồ bất tri",
    "qCode": "Q20",
    "yNghia": "Quang Minh – U Ám",
    "ketQua": "Thảo Mộc Quan Vi Thức",
    "loiKhuyen": "Quan sát sự tán tụ của khí như hoa rơi nước chảy; nuôi tâm mạch cảm nhận biến đổi vi tế.",
    "canChi": "Mậu Thìn"
  },
  {
    "so": 6,
    "tenTuong": "Sơn Địa Bác",
    "kinhVan": "Phi phi phi, mao bất mao, nguyệt minh trung thiên, vạn quốc lai triều",
    "qCode": "Q23",
    "yNghia": "Quang Minh – U Ám",
    "ketQua": "Trung Thiên Minh Nguyệt Thức",
    "loiKhuyen": "Gạn lọc tạp khí và hư vọng, đưa tâm thần lên điểm sáng trung tâm để vạn khí quy phục.",
    "canChi": "Kỷ Tỵ"
  },
  {
    "so": 7,
    "tenTuong": "Hỏa Địa Tấn",
    "kinhVan": "Vân vụ ế nhật, nhật sắc thảm đạm, tự thử chi hậu, thiên hạ đại loạn",
    "qCode": "Q35",
    "yNghia": "Cương Kiện – Nhu Thuận",
    "ketQua": "Hóa Vụ Khai Quang Thức",
    "loiKhuyen": "Xuyên qua lớp sương mù tạp khí, giữ ngọn lửa chân hỏa không suy khi thời thế biến động.",
    "canChi": "Canh Ngọ"
  },
  {
    "so": 8,
    "tenTuong": "Hỏa Thiên Đại Hữu",
    "kinhVan": "Tương tương bất tương, vương bất vương, thành thành bất thành, hoàng bất hoàng",
    "qCode": "Q14",
    "yNghia": "Cương Kiện – Nhu Thuận",
    "ketQua": "Chân Giả Biện Tức Thức",
    "loiKhuyen": "Phân định rõ hư – thực, chủ – khách trong khí hải, không bị hào quang giả làm dao động.",
    "canChi": "Tân Mùi"
  },
  {
    "so": 9,
    "tenTuong": "Thuần Khảm",
    "kinhVan": "Phi y phi thường, phi đế phi vương, kỳ danh viết hoàng, kỳ nhân viết lương",
    "qCode": "Q29",
    "yNghia": "Tiến Bước – Thoái Lui",
    "ketQua": "Huyền Thủy Quy Lương Thức",
    "loiKhuyen": "Luyện khí qua vùng hiểm trở Khảm thủy, lấy sự điều hòa và chính tâm làm trục dẫn khí.",
    "canChi": "Nhâm Thân"
  },
  {
    "so": 10,
    "tenTuong": "Thủy Trạch Tiết",
    "kinhVan": "Trĩ thỏ tòng hoành, hoàng hoa thỉ thịnh, túc túc mưu du, bất như nhất định",
    "qCode": "Q60",
    "yNghia": "Tiến Bước – Thoái Lui",
    "ketQua": "Tiết Khí Nhất Định Thức",
    "loiKhuyen": "Tiết chế sự dao động tản mát của khí lực; khi khí sung mãn, giữ một niệm an định.",
    "canChi": "Quý Dậu"
  },
  {
    "so": 11,
    "tenTuong": "Thủy Lôi Truân",
    "kinhVan": "Ngũ nhân tranh nhất thỏ, nhất thỏ cánh triệt đầu, thỏ tử nhân diệc tử, thỏ tận nhất thiết hưu",
    "qCode": "Q03",
    "yNghia": "Đầy Đặn – Khuyết Thiếu",
    "ketQua": "Truân Khí Quy Nhất Thức",
    "loiKhuyen": "Quy tụ ngũ hành về một mối, tránh tranh giành tiêu hao vô ích khiến linh khí cạn kiệt.",
    "canChi": "Giáp Tuất"
  },
  {
    "so": 12,
    "tenTuong": "Thủy Hỏa Ký Tế",
    "kinhVan": "Phủ bất phủ, thành bất thành, hoàn thị Cù Đàm gia, y nhiên bất đắc bình",
    "qCode": "Q63",
    "yNghia": "Đầy Đặn – Khuyết Thiếu",
    "ketQua": "Ký Tế Điều Hòa Thức",
    "loiKhuyen": "Dẫn thủy hỏa giao thoa nhưng giữ tâm cảnh giác, không chủ quan khi cân bằng còn mong manh.",
    "canChi": "Ất Hợi"
  },
  {
    "so": 13,
    "tenTuong": "Trạch Hỏa Cách",
    "kinhVan": "Hán thủy vô thanh, thủy thiên nhất sắc, thất thập nhị niên, Hà Nam tặc tức",
    "qCode": "Q49",
    "yNghia": "Nhanh Chóng – Chậm Rãi",
    "ketQua": "Tĩnh Thủy Cách Tà Thức",
    "loiKhuyen": "Nuôi dưỡng khí tĩnh lặng bao trùm như nước hòa trời, rèn giũa bền bỉ để dập tắt tà niệm.",
    "canChi": "Bính Tý"
  },
  {
    "so": 14,
    "tenTuong": "Lôi Hỏa Phong",
    "kinhVan": "Lý hoa khai, hạnh hoa lạc, thùy tri thử trung, hữu nhân đắc lạc",
    "qCode": "Q55",
    "yNghia": "Nhanh Chóng – Chậm Rãi",
    "ketQua": "Hoa Khai Hoa Lạc Tâm Thức",
    "loiKhuyen": "Thấy rõ quy luật nở rộ rồi tàn phai của trạng thái công phu; giữ niềm vui an nhiên nội tại.",
    "canChi": "Đinh Sửu"
  },
  {
    "so": 15,
    "tenTuong": "Địa Hỏa Minh Di",
    "kinhVan": "Tẩu đầu vô lộ, bạng duật tương trì, thiên hạ đại loạn, cánh hữu thùy tri",
    "qCode": "Q36",
    "yNghia": "Rõ Ràng – Ẩn Tàng",
    "ketQua": "Minh Di Tàng Hỏa Thức",
    "loiKhuyen": "Khi hai luồng lực giằng co bế tắc, giấu minh hỏa vào sâu trong đại địa để giữ sáng suốt.",
    "canChi": "Mậu Dần"
  },
  {
    "so": 16,
    "tenTuong": "Địa Thủy Sư",
    "kinhVan": "Thiên hạ vô chủ, thảo khấu phân phân, nhất nhân xuất thế, thiên hạ thái bình",
    "qCode": "Q07",
    "yNghia": "Rõ Ràng – Ẩn Tàng",
    "ketQua": "Sư Đạo Thống Khí Thức",
    "loiKhuyen": "Trấn áp các tạp niệm và tán khí phân tán bằng ý chí chủ đạo thống nhất, lập trật tự toàn thân.",
    "canChi": "Kỷ Mão"
  },
  {
    "so": 17,
    "tenTuong": "Thuần Cấn",
    "kinhVan": "Sơn dương hắc hắc, nhập ngã đường thất, thủ bả đao thương, bất kiến thiên nhật",
    "qCode": "Q52",
    "yNghia": "Hòa Hợp – Xung Đột",
    "ketQua": "Cấn Sơn Thủ Đạo Thức",
    "loiKhuyen": "Cảnh giác bóng tối xâm nhập vào nội thất; thủ vững giới hạn và binh khí tâm pháp.",
    "canChi": "Canh Thìn"
  },
  {
    "so": 18,
    "tenTuong": "Sơn Hỏa Bí",
    "kinhVan": "Thiên hạ chi mẫu, mẫu nghi thiên hạ, vương đạo chi thành, tự thử nhi thủy",
    "qCode": "Q22",
    "yNghia": "Hòa Hợp – Xung Đột",
    "ketQua": "Văn Minh Dưỡng Mẫu Thức",
    "loiKhuyen": "Lấy đạo sinh dưỡng làm gốc khai mở công pháp; hun đúc khí chất ôn hòa, vững bền.",
    "canChi": "Tân Tỵ"
  },
  {
    "so": 19,
    "tenTuong": "Sơn Thiên Đại Súc",
    "kinhVan": "Thập nhị thập nhị, thập nhị thập nhị, hữu nhất nhân xuất, thiên hạ đại trị",
    "qCode": "Q26",
    "yNghia": "Vô Thủy – Vô Chung",
    "ketQua": "Đại Súc Tụ Tinh Thức",
    "loiKhuyen": "Dồn tích khí lực theo chu kỳ; khi tích trữ đủ độ, một luồng chân khí xuất hiện điều hòa toàn cục.",
    "canChi": "Nhâm Ngọ"
  },
  {
    "so": 20,
    "tenTuong": "Sơn Trạch Tổn",
    "kinhVan": "Triêu triêu mộ mộ, mộ mộ triêu triêu, thiên hạ chi sự, bất khả thăng ngôn",
    "qCode": "Q41",
    "yNghia": "Vô Thủy – Vô Chung",
    "ketQua": "Tổn Khí Quy Chân Thức",
    "loiKhuyen": "Sáng chiều luân chuyển không ngừng; bớt đi ham muốn và chấp niệm dư thừa để mở Quyển 2.",
    "canChi": "Quý Mùi"
  },
  {
    "so": 21,
    "tenTuong": "Hỏa Trạch Khuê",
    "kinhVan": "Chung nhật càn càn, chung tịch dịch dịch, kỳ đạo đại quang, kỳ đức bất thắc",
    "qCode": "Q38",
    "yNghia": "Sum Họp – Chia Lìa",
    "ketQua": "Nhật Càn Tịch Dịch Thức",
    "loiKhuyen": "Ban ngày tinh tấn không lơi, ban đêm tự soi rọi điều chỉnh; dùng chính đạo soi tỏ dị biệt.",
    "canChi": "Giáp Thân"
  },
  {
    "so": 22,
    "tenTuong": "Thiên Trạch Lý",
    "kinhVan": "Tỉnh để oa, nhất giang thủy, thủy lý hữu long, long lý hữu quỷ",
    "qCode": "Q10",
    "yNghia": "Sum Họp – Chia Lìa",
    "ketQua": "Thâm Uyên Tiềm Long Thức",
    "loiKhuyen": "Phá tầm nhìn hạn hẹp để thấy dòng sông lớn; nhận diện cả tiềm năng lẫn hiểm họa ẩn giấu.",
    "canChi": "Ất Dậu"
  },
  {
    "so": 23,
    "tenTuong": "Phong Trạch Trung Phu",
    "kinhVan": "Tự thượng nhi hạ, tự hạ nhi thượng, thiên địa giao thái, vạn vật hàm sướng",
    "qCode": "Q61",
    "yNghia": "Hanh Thông – Bế Tắc",
    "ketQua": "Thượng Hạ Giao Thái Thức",
    "loiKhuyen": "Dẫn thần thức và chân khí thông suốt trên – dưới; tạo thế giao hòa âm dương hưng thịnh.",
    "canChi": "Bính Tuất"
  },
  {
    "so": 24,
    "tenTuong": "Phong Sơn Tiệm",
    "kinhVan": "Sơn trung hữu quỷ, thủy trung hữu long, long quỷ tương tranh, thiên hạ đại hung",
    "qCode": "Q53",
    "yNghia": "Hanh Thông – Bế Tắc",
    "ketQua": "Long Quỷ Phân Minh Thức",
    "loiKhuyen": "Tiệm tiến từng bước phân biệt ảo ảnh/chướng khí và chân linh/động lực, hóa giải xung đột.",
    "canChi": "Đinh Hợi"
  },
  {
    "so": 25,
    "tenTuong": "Thuần Chấn",
    "kinhVan": "Bắc đẩu thất tinh, minh minh tại thiên, hữu nhất nhân xuất, thiên hạ an nhiên",
    "qCode": "Q51",
    "yNghia": "Vinh Hoa – Khốn Khó",
    "ketQua": "Bắc Đẩu Định Vị Thức",
    "loiKhuyen": "Lấy tâm thần làm ngôi sao Bắc Đẩu sáng tỏ giữa biến động; chủ thức vững thì vạn biến an nhiên.",
    "canChi": "Mậu Tý"
  },
  {
    "so": 26,
    "tenTuong": "Lôi Địa Dự",
    "kinhVan": "Mộc hỏa tương sinh, thổ kim tương khắc, ngũ hành tuần hoàn, bất khả trắc thức",
    "qCode": "Q16",
    "yNghia": "Vinh Hoa – Khốn Khó",
    "ketQua": "Ngũ Hành Sinh Khắc Thức",
    "loiKhuyen": "Thấu triệt quy luật tương sinh/tương khắc; không dùng ý chí cứng nhắc ép buộc chu kỳ.",
    "canChi": "Kỷ Sửu"
  },
  {
    "so": 27,
    "tenTuong": "Lôi Thủy Giải",
    "kinhVan": "Duy nhật dữ nguyệt, hữu minh hữu hối, nhất trị nhất loạn, tự cổ nhi nhiên",
    "qCode": "Q40",
    "yNghia": "Cho Đi – Nhận Lại",
    "ketQua": "Nhật Nguyệt Minh Hối Thức",
    "loiKhuyen": "Xem sáng tối, trật tự và hỗn loạn như nhật nguyệt luân chuyển tự nhiên; giải tỏa lo âu.",
    "canChi": "Canh Dần"
  },
  {
    "so": 28,
    "tenTuong": "Lôi Phong Hằng",
    "kinhVan": "Thảo đầu thập bát, bất tri sở chi, thiên hạ đại loạn, dân bất liêu sinh",
    "qCode": "Q32",
    "yNghia": "Cho Đi – Nhận Lại",
    "ketQua": "Hằng Tâm Định Hướng Thức",
    "loiKhuyen": "Giữ định hướng rõ ràng giữa thời kỳ biến động, duy trì sức sống và nhịp điệu bền bỉ.",
    "canChi": "Tân Mão"
  },
  {
    "so": 29,
    "tenTuong": "Địa Phong Thăng",
    "kinhVan": "Chi qua phân phân, tử bạch bất phân, nhất nhân xuất thế, thiên hạ hàm ninh",
    "qCode": "Q46",
    "yNghia": "Xây Dựng – Đổ Vỡ",
    "ketQua": "Thăng Hoa Quy Nhất Thức",
    "loiKhuyen": "Vượt qua sự phân tán, rẽ nhánh và lẫn lộn đen trắng; lấy một tâm niệm thăng hoa dẫn dắt toàn cục.",
    "canChi": "Nhâm Thìn"
  },
  {
    "so": 30,
    "tenTuong": "Thủy Phong Tỉnh",
    "kinhVan": "Bán tiêu bán hồng, bán bạch bán hắc, nhất nhân độc bộ, thiên hạ vô địch",
    "qCode": "Q48",
    "yNghia": "Xây Dựng – Đổ Vỡ",
    "ketQua": "Độc Bộ Quy Chân Thức",
    "loiKhuyen": "Giữa sắc thái đan xen, giữ bước chân độc lập, sâu lắng như giếng ngọc không cạn nguồn.",
    "canChi": "Quý Tỵ"
  },
  {
    "so": 31,
    "tenTuong": "Trạch Phong Đại Quá",
    "kinhVan": "Đương đồ hữu hổ, nhập thất hữu lang, thiên hạ đại loạn, bách tính tao ương",
    "qCode": "Q28",
    "yNghia": "Gắn Kết – Độc Lập",
    "ketQua": "Đại Quá Phá Chướng Thức",
    "loiKhuyen": "Đối diện nghịch cảnh lớn bằng bản lĩnh vượt ngưỡng của quẻ Đại Quá, giữ thần trí tỉnh táo.",
    "canChi": "Giáp Ngọ"
  },
  {
    "so": 32,
    "tenTuong": "Trạch Lôi Tùy",
    "kinhVan": "Mã khiêu tường, khuyển phệ nguyệt, thiên hạ đại loạn, vô nhân khả yết",
    "qCode": "Q17",
    "yNghia": "Gắn Kết – Độc Lập",
    "ketQua": "Tùy Thời Thuận Thế Thức",
    "loiKhuyen": "Không cưỡng lại biến động cuồng loạn của ngoại cảnh; nương theo thời thế để giữ chủ động.",
    "canChi": "Ất Mùi"
  },
  {
    "so": 33,
    "tenTuong": "Thuần Tốn",
    "kinhVan": "Hoàng Hà thủy thanh, thánh nhân xuất thế, thiên hạ thái bình, vạn dân an lạc",
    "qCode": "Q57",
    "yNghia": "Được Mất – Còn Mãi",
    "ketQua": "Hoàng Hà Tịnh Thủy Thức",
    "loiKhuyen": "Lắng lọc dòng khí đục ngầu trở nên trong trẻo; khi tâm khí trong sáng, đạo tâm tự nhiên hiển lộ.",
    "canChi": "Bính Thân"
  },
  {
    "so": 34,
    "tenTuong": "Phong Thiên Tiểu Súc",
    "kinhVan": "Đầu hữu giác, túc hữu lân, phi long phi hổ, lai tự tây tân",
    "qCode": "Q09",
    "yNghia": "Được Mất – Còn Mãi",
    "ketQua": "Tiểu Súc Dưỡng Linh Thức",
    "loiKhuyen": "Tích lũy từng chút linh khí vi tế; nhận ra lực lượng mới hình thành từ biến chuyển.",
    "canChi": "Đinh Dậu"
  },
  {
    "so": 35,
    "tenTuong": "Phong Hỏa Gia Nhân",
    "kinhVan": "Tây phương hữu thánh nhân, bất ngôn nhi tự tín, bất hóa nhi tự hành",
    "qCode": "Q37",
    "yNghia": "Thuận Cảnh – Nghịch Cảnh",
    "ketQua": "Bất Ngôn Tự Tín Thức",
    "loiKhuyen": "Thần thức thấu triệt đến mức không cần lời nói vẫn tạo tin cậy, không cần ép buộc vẫn tự vận hành.",
    "canChi": "Mậu Tuất"
  },
  {
    "so": 36,
    "tenTuong": "Phong Lôi Ích",
    "kinhVan": "Tiêm nhân đương đạo, trung lương bị hại, thiên hạ đại loạn, tự thử nhi thủy",
    "qCode": "Q42",
    "yNghia": "Thuận Cảnh – Nghịch Cảnh",
    "ketQua": "Ích Khí Hộ Chính Thức",
    "loiKhuyen": "Bảo vệ chính khí và chân tâm trước tạp niệm lấn lướt; mượn lực quẻ Ích củng cố phần cốt lõi.",
    "canChi": "Kỷ Hợi"
  },
  {
    "so": 37,
    "tenTuong": "Thiên Lôi Vô Vọng",
    "kinhVan": "Hán thủy mang mang, bất tri kỳ nguyên, hữu nhất nhân xuất, thiên hạ đại an",
    "qCode": "Q25",
    "yNghia": "Khen Ngợi – Chê Bai",
    "ketQua": "Vô Vọng Truy Nguyên Thức",
    "loiKhuyen": "Hành động thuận theo lẽ tự nhiên, không vọng cầu; truy tìm cội nguồn dòng chảy lập đại an.",
    "canChi": "Canh Tý"
  },
  {
    "so": 38,
    "tenTuong": "Hỏa Lôi Phệ Hạp",
    "kinhVan": "Môn ngoại nhất bả đao, môn nội nhất điều thương, thương đao tương kiến, thiên hạ đại thương",
    "qCode": "Q21",
    "yNghia": "Khen Ngợi – Chê Bai",
    "ketQua": "Phệ Hạp Phá Chấp Thức",
    "loiKhuyen": "Phá vỡ đối đầu giằng co giữa nội lực và ngoại lực; cắn đứt chướng ngại khai thông dòng chảy.",
    "canChi": "Tân Sửu"
  },
  {
    "so": 39,
    "tenTuong": "Sơn Lôi Di",
    "kinhVan": "Điểu vô túc, sơn hữu nguyệt, húc nhật sơ thăng, thiên hạ đại duyệt",
    "qCode": "Q27",
    "yNghia": "Giới Hạn – Tự Do",
    "ketQua": "Húc Nhật Khai Minh Thức",
    "loiKhuyen": "Nuôi dưỡng thần thức như quẻ Di; đón ánh mặt trời mọc rạng rỡ trên núi cao, thông suốt.",
    "canChi": "Nhâm Dần"
  },
  {
    "so": 40,
    "tenTuong": "Sơn Phong Cổ",
    "kinhVan": "Nhất nhị tam tứ, vô thổ hữu chủ, tiểu tiểu thiên cương, thùy năng dữ ngự",
    "qCode": "Q18",
    "yNghia": "Giới Hạn – Tự Do",
    "ketQua": "Cổ Pháp Đổi Mới Thức",
    "loiKhuyen": "Sắp xếp lại các tầng bậc và làm mới phần trì trệ trên nền tảng vững chắc khép Quyển 2.",
    "canChi": "Quý Mão"
  },
  {
    "so": 41,
    "tenTuong": "Thuần Ly",
    "kinhVan": "Thiên địa hối minh, thảo mộc phồn sinh, âm dương phản bội, thổ bất sinh kim",
    "qCode": "Q30",
    "yNghia": "Nắm Giữ – Buông Xả",
    "ketQua": "Ly Minh Tri Biến Thức",
    "loiKhuyen": "Sáng tỏ luân phiên tối – sáng và sinh trưởng; nhận diện âm dương nghịch chuyển để điều chỉnh.",
    "canChi": "Giáp Thìn"
  },
  {
    "so": 42,
    "tenTuong": "Hỏa Sơn Lữ",
    "kinhVan": "Mỹ nhân tự tây lai, triêu đình tịnh phân phân, vãn tử hồng nhan lão, bất như tảo hoàn hương",
    "qCode": "Q56",
    "yNghia": "Nắm Giữ – Buông Xả",
    "ketQua": "Quy Hương Tĩnh Tâm Thức",
    "loiKhuyen": "Không mải mê đuổi theo sắc tướng hay phồn hoa phù du; sớm quay về cội nguồn tĩnh lặng.",
    "canChi": "Ất Tỵ"
  },
  {
    "so": 43,
    "tenTuong": "Hỏa Phong Đỉnh",
    "kinhVan": "Quân phi quân, thần phi thần, thủy gian nguy, chung cát khánh",
    "qCode": "Q50",
    "yNghia": "Mê Lầm – Tỉnh Thức",
    "ketQua": "Luyện Đỉnh Định Cương Thức",
    "loiKhuyen": "Lập lại trật tự vị trí chủ – thứ trong thần thức; dùng lò luyện quẻ Đỉnh qua gian nguy đạt cát khánh.",
    "canChi": "Bính Ngọ"
  },
  {
    "so": 44,
    "tenTuong": "Hỏa Thủy Vị Tế",
    "kinhVan": "Nhật nguyệt lệ thiên, quần âm nhiếp phục, bách linh lai triều, song vũ tứ túc",
    "qCode": "Q64",
    "yNghia": "Mê Lầm – Tỉnh Thức",
    "ketQua": "Nhật Nguyệt Tề Minh Thức",
    "loiKhuyen": "Treo sáng nhật nguyệt trên bầu trời tâm thức, nhiếp phục tà khí âm u; vận hành đồng bộ các tầng khí.",
    "canChi": "Đinh Mùi"
  },
  {
    "so": 45,
    "tenTuong": "Sơn Thủy Mông",
    "kinhVan": "Hữu khách tự tây lai, chí đông nhi chỉ, mộc hỏa kim thủy, tẩy thử đại sỉ",
    "qCode": "Q04",
    "yNghia": "Bản Ngã – Vô Ngã",
    "ketQua": "Tứ Hành Tẩy Trần Thức",
    "loiKhuyen": "Hợp nhất khí mạch từ tây sang đông, dung hòa đủ Mộc – Hỏa – Kim – Thủy gột rửa tì vết.",
    "canChi": "Mậu Thân"
  },
  {
    "so": 46,
    "tenTuong": "Phong Thủy Hoán",
    "kinhVan": "Ảm ảm âm mai, sát khí trùng tiêu, vạn nhân bất tử, nhất nhân nan đào",
    "qCode": "Q59",
    "yNghia": "Bản Ngã – Vô Ngã",
    "ketQua": "Hoán Khí Tan Sát Thức",
    "loiKhuyen": "Dùng pháp độ 'Hoán' phân tán ngưng kết, làm tan sát khí, biến điểm nghẽn thành dòng chảy thông suốt.",
    "canChi": "Kỷ Dậu"
  },
  {
    "so": 47,
    "tenTuong": "Thiên Thủy Tụng",
    "kinhVan": "Yển vũ tu văn, tử vi tinh minh, thất phu hữu trách, hoạn xuất khuê vi",
    "qCode": "Q06",
    "yNghia": "Nghi Ngờ – Tin Tưởng",
    "ketQua": "Tử Vi Minh Đạo Thức",
    "loiKhuyen": "Giữ đạo văn minh và ánh sao Tử Vi sáng tỏ trong tâm thức; nhận rõ trách nhiệm tự thân.",
    "canChi": "Canh Tuất"
  },
  {
    "so": 48,
    "tenTuong": "Thiên Hỏa Đồng Nhân",
    "kinhVan": "Mão đầu đao, nguyệt lý qua, hưu đạo mộc nhân bất hảo, thanh thanh hồng hồng chung thị không",
    "qCode": "Q13",
    "yNghia": "Nghi Ngờ – Tin Tưởng",
    "ketQua": "Đồng Nhân Vô Chấp Thức",
    "loiKhuyen": "Vượt qua sắc màu và ẩn dụ xung khắc; thấu triệt tính 'không' và sự tương thông đạt đồng nhất.",
    "canChi": "Tân Hợi"
  },
  {
    "so": 49,
    "tenTuong": "Thuần Khôn",
    "kinhVan": "Sơn cốc thiểu nhân hành, lộ bàng đa quỷ khóc, nhất phân nhi vi tứ, băng tiêu nhi ngõa giải",
    "qCode": "Q02",
    "yNghia": "Khổ Đau – An Lạc",
    "ketQua": "Hậu Đức Tán Vọng Thức",
    "loiKhuyen": "Vào vùng tĩnh lặng sâu thẳm không bị hư ảnh lay động; mọi chia tách đều quy về tính dung chứa.",
    "canChi": "Nhâm Tý"
  },
  {
    "so": 50,
    "tenTuong": "Địa Lôi Phục",
    "kinhVan": "Thủy hỏa tương khắc, hổ lang đương đạo, cửu cửu quy chân, thượng thiên hữu hảo",
    "qCode": "Q24",
    "yNghia": "Khổ Đau – An Lạc",
    "ketQua": "Cửu Cửu Quy Chân Thức",
    "loiKhuyen": "Trải qua thử thách tương khắc và hiểm trở, đưa dương khí cực đại quay về chân nguyên thuần khiết.",
    "canChi": "Quý Sửu"
  },
  {
    "so": 51,
    "tenTuong": "Địa Trạch Lâm",
    "kinhVan": "Âm dương hòa, hóa dĩ thành, tử viết quân, phụ viết thần",
    "qCode": "Q19",
    "yNghia": "Hữu Vi – Vô Vi",
    "ketQua": "Âm Dương Hòa Hợp Thức",
    "loiKhuyen": "Đạt sự hòa hợp viên mãn giữa âm và dương, để vạn hóa tự thành tựu và trật tự vận hành thuận lý.",
    "canChi": "Giáp Dần"
  },
  {
    "so": 52,
    "tenTuong": "Địa Thiên Thái",
    "kinhVan": "Tuệ tinh sơ hiện, quang mang tứ xạ, đông nam tây bắc, bất tri sở giá",
    "qCode": "Q11",
    "yNghia": "Hữu Vi – Vô Vi",
    "ketQua": "Thái Hòa Tứ Phương Thức",
    "loiKhuyen": "Ánh sáng trí tuệ bừng nở lan tỏa khắp bốn phương tám hướng, giữ tâm rỗng lặng không chấp hướng.",
    "canChi": "Ất Mão"
  },
  {
    "so": 53,
    "tenTuong": "Lôi Thiên Đại Tráng",
    "kinhVan": "Quan trung thiên tử khí, bất tại trường an thành, cửu cửu quy chân chủ, thiên hạ tự thái bình",
    "qCode": "Q34",
    "yNghia": "Tĩnh Lặng – Xao Động",
    "ketQua": "Chân Chủ Quy Nguyên Thức",
    "loiKhuyen": "Nhận ra chân khí không bị giam giữ trong một hình tướng cố định; khi chân nguyên làm chủ, toàn cục thái bình.",
    "canChi": "Bính Thìn"
  },
  {
    "so": 54,
    "tenTuong": "Trạch Thiên Quải",
    "kinhVan": "Bất phân ngưu mã, bất biện nam nữ, nhất nhân xuất thế, thiên hạ hàm dữ",
    "qCode": "Q43",
    "yNghia": "Tĩnh Lặng – Xao Động",
    "ketQua": "Quải Khí Siêu Phân Thức",
    "loiKhuyen": "Vượt qua mọi phân biệt nhị nguyên đối lập; lấy sự quyết đoán sáng suốt đưa tâm thức vào hòa đồng.",
    "canChi": "Đinh Tỵ"
  },
  {
    "so": 55,
    "tenTuong": "Thủy Thiên Nhu",
    "kinhVan": "Cụ cụ mục mục, nhất nhân đương quốc, bất khả ưu lự, tự nhiên đắc phúc",
    "qCode": "Q05",
    "yNghia": "Hữu Hạn – Vô Hạn",
    "ketQua": "Nhu Dưỡng Tự Phúc Thức",
    "loiKhuyen": "Từng phần khí mạch rõ ràng, quy về một mối chủ đạo; giữ tâm thảnh thơi tự nhiên đắc phúc.",
    "canChi": "Mậu Ngọ"
  },
  {
    "so": 56,
    "tenTuong": "Thủy Địa Tỷ",
    "kinhVan": "Phi giả phi điểu, tiềm giả phi ngư, chiến bất tại binh, tạo hóa hữu cơ",
    "qCode": "Q08",
    "yNghia": "Hữu Hạn – Vô Hạn",
    "ketQua": "Tạo Hóa Vô Hình Thức",
    "loiKhuyen": "Không chấp hình tướng bay cao hay lặn sâu; hiểu sự chuyển hóa tối cao nằm ở cơ chế tạo hóa.",
    "canChi": "Kỷ Mùi"
  },
  {
    "so": 57,
    "tenTuong": "Thuần Đoài",
    "kinhVan": "Vật cực tất phản, dĩ độc công độc, sinh ngã giả hầu, tử ngã giả bộc",
    "qCode": "Q58",
    "yNghia": "Ký Ức – Hiện Tại",
    "ketQua": "Cực Phản Quy Cân Bằng Thức",
    "loiKhuyen": "Nắm vững quy luật vật cực tất phản và chuyển hóa nghịch thành thuận; điều phối mọi lực lượng cân bằng.",
    "canChi": "Canh Thân"
  },
  {
    "so": 58,
    "tenTuong": "Trạch Thủy Khốn",
    "kinhVan": "Đại loạn bình, tứ di phục, xưng huynh đệ, lục thất quốc",
    "qCode": "Q47",
    "yNghia": "Ký Ức – Hiện Tại",
    "ketQua": "Khốn Cảnh Tịnh Hóa Thức",
    "loiKhuyen": "Giữ vững đạo lý và sự hòa hiếu ngay cả khi qua thử thách siết chặt; biến áp lực thành ổn định mới.",
    "canChi": "Tân Dậu"
  },
  {
    "so": 59,
    "tenTuong": "Trạch Địa Tụy",
    "kinhVan": "Vô thành vô phủ, vô nhĩ vô ngã, thiên vi nhất gia, trị hóa đại hạ",
    "qCode": "Q45",
    "yNghia": "Hoàn Tất – Vị Tế (Chưa Xong)",
    "ketQua": "Vô Ngã Hợp Thiên Thức",
    "loiKhuyen": "Buông bỏ ranh giới 'ngươi – ta' và chấp niệm thành quách; hòa thần thức vào trời đất bao la.",
    "canChi": "Nhâm Tuất"
  },
  {
    "so": 60,
    "tenTuong": "Thủy Hỏa Ký Tế",
    "kinhVan": "Vật cực tất phản, dĩ độc công độc, sinh ngã giả hầu, tử ngã giả bộc",
    "qCode": "Q63",
    "yNghia": "Hoàn Tất – Vị Tế (Chưa Xong)",
    "ketQua": "Thôi Bối Quy Tức Thức",
    "loiKhuyen": "Khép trọn vòng 60 tầng như đẩy lưng dừng bước trước thiên cơ; thu toàn bộ công pháp về tĩnh lặng vô vi.",
    "canChi": "Quý Hợi"
  }
];
