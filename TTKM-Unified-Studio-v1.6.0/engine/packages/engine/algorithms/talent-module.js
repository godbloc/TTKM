(function (global) {
  const BALANCE = Object.freeze({ version: "2.3", budget: 120, neutral: 24, min: 0, max: 120, temperature: 0.75 });
  // Recalibrated for v2.3 elemental weights.
  const CALIBRATION = Object.freeze({
    BINH: [0.39008749910446483, 0.14648510192749253],
    VAN: [0.3969556561844304, 0.15138519062756747],
    THUONG: [0.3969838121385967, 0.14585073336582907],
    VO: [0.3971128415894796, 0.14578896827179885],
    DAO: [0.5747758663586497, 0.10314540246072586]
  });
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const PATH_DEFINITIONS = [
    {
      key: "BINH",
      title: "BINH ĐẠO",
      subtitle: "Mưu Lược · Bố Trận · Kỷ Luật",
      elements: "Thủy chủ · Kim phụ",
      formulaDesc: "65% cột trái + 35% hành (Thủy 70% · Kim 30%)",
      color: "#38bdf8",
      tiers: [
        { level: 1, range: "0 – 23", name: "Tuần Tiết Kỷ Luật", desc: "Giữ vững đội hình, giảm sai số hành động, tăng hiệu quả phối hợp nhóm." },
        { level: 2, range: "24 – 35", name: "Kỳ Môn Bố Trận", desc: "Tự động đọc điểm yếu đối phương theo Bát Phân Kỳ Động, tăng hiệu suất khi đánh đúng hướng cát." },
        { level: 3, range: "36 – 120", name: "Thiên Cơ Thống Soái", desc: "Định hướng thế phản công khi gặp Địa Sát; ưu tiên hiệu suất đội hình, không xóa toàn bộ bất lợi." }
      ]
    },
    {
      key: "VAN",
      title: "VĂN ĐẠO",
      subtitle: "Tri Thức · Giáo Hóa · Cảm Ứng",
      elements: "Mộc chủ · Hỏa phụ",
      formulaDesc: "65% hàng trên + 35% hành (Mộc 70% · Hỏa 30%)",
      color: "#34d399",
      tiers: [
        { level: 1, range: "0 – 23", name: "Minh Tâm Kiến Văn", desc: "Tăng tốc độ lĩnh hội kỹ năng mới, giảm tiêu hao MP khi thi triển thuật thức." },
        { level: 2, range: "24 – 35", name: "Văn Khúc Điểm Hóa", desc: "Kỹ năng mang hiệu ứng cảm hóa/khống chế tinh thần, nâng tỷ lệ cộng hưởng với đồng đội." },
        { level: 3, range: "36 – 120", name: "Lập Ngôn Thành Đạo", desc: "Sáng tạo tâm pháp riêng từ ma trận của bản thân, truyền thụ lại cho ký chủ khác." }
      ]
    },
    {
      key: "THUONG",
      title: "THƯƠNG ĐẠO",
      subtitle: "Tài Nguyên · Đàm Phán · Vận Hành",
      elements: "Thổ chủ · Kim phụ",
      formulaDesc: "65% cột phải + 35% hành (Thổ 70% · Kim 30%)",
      color: "#fbbf24",
      tiers: [
        { level: 1, range: "0 – 23", name: "Tính Toán Chu Toàn", desc: "Tối ưu chi phí tài nguyên (SP/MP), tăng tỷ lệ thu thập vật phẩm và lợi tức giao dịch." },
        { level: 2, range: "24 – 35", name: "Thiên Cân Cân Bằng", desc: "Định hướng trao đổi tài nguyên dư thừa với chi phí; không tự chuyển đổi chỉ số chiến đấu." },
        { level: 3, range: "36 – 120", name: "Tụ Bảo Thông Thiên", desc: "Mở quyền điều phối tài nguyên cấp cao; lợi tức chịu giới hạn hệ số tài phú, không tự sinh lãi kép." }
      ]
    },
    {
      key: "VO",
      title: "VÕ ĐẠO",
      subtitle: "Thực Chiến · Thể Phách · Phá Giới",
      elements: "Hỏa chủ · Mộc phụ",
      formulaDesc: "65% hàng dưới + 35% hành (Hỏa 70% · Mộc 30%)",
      color: "#f87171",
      tiers: [
        { level: 1, range: "0 – 23", name: "Cường Thân Kiện Cốt", desc: "Tăng nền tảng HP, VIT và tốc độ hồi phục thể lực SP sau mỗi chuỗi chiêu thức." },
        { level: 2, range: "24 – 35", name: "Kình Lực Bộc Phát", desc: "Kích hoạt xung lực theo độ lớn |Δ| của ma trận 2×2, tạo đòn đánh xuyên phá giáp trực diện." },
        { level: 3, range: "36 – 120", name: "Nhất Nguyên Phá Cực", desc: "Định hướng đòn quyết định khi HP thấp; không cộng trực tiếp STR + DEX + VIT vào sát thương." }
      ]
    },
    {
      key: "DAO",
      title: "ĐẠO ĐỒ",
      subtitle: "Ngộ Tính · Tâm Cảnh · Nhất Nguyên",
      elements: "Trung Cung · Ngũ Hành",
      formulaDesc: "45% Trace + 30% cân bằng hành + 15% cộng hưởng + 10% |Δ|",
      color: "#c084fc",
      tiers: [
        { level: 1, range: "0 – 23", name: "Tĩnh Tâm Thủ Nhất", desc: "Kháng hiệu ứng nhiễu loạn tinh thần, giữ ổn định Khí Trường (Trace) trước nghịch cảnh." },
        { level: 2, range: "24 – 35", name: "Ngũ Hành Lưu Chuyển", desc: "Tự động điều tiết 5 hành trong ma trận theo vòng Tương Sinh, hỗ trợ bù Khuyết Mạch." },
        { level: 3, range: "36 – 120", name: "Vô Ngã Hợp Nhất", desc: "Mở khóa trạng thái Tiên Thiên Viên Mãn, dùng trục sở trường dẫn động cả 4 trục còn lại." }
      ]
    }
  ];

  function getUnlockedTier(score, tiers) {
    if (score >= 36) return { stage: "Tầng 3 · Đại Thành", badgeClass: "ui-badge-good", current: tiers[2], unlockedLevel: 3 };
    if (score >= 24) return { stage: "Tầng 2 · Tinh Thông", badgeClass: "ui-badge", current: tiers[1], unlockedLevel: 2 };
    return { stage: "Tầng 1 · Nhập Môn", badgeClass: "ui-badge", current: tiers[0], unlockedLevel: 1 };
  }

  function computeFivePaths({ matrix2x2, det, trace, cross, pctMap, thienTuResonanceScore }) {
    const v00 = matrix2x2[0][0];
    const v01 = matrix2x2[0][1];
    const v10 = matrix2x2[1][0];
    const v11 = matrix2x2[1][1];

    const total = Object.values(pctMap).reduce((a,b)=>a+b,0) || 1;
    const element = (a,b) => (0.7*pctMap[a]+0.3*pctMap[b])/total;
    const axis = (a,b) => (a+b-2)/16;
    const harmony = clamp(1-Object.values(pctMap).reduce((s,v)=>s+Math.abs(v/total-0.2),0)/1.6,0,1);
    const featureParts = {
      BINH: { matrix: axis(v00,v10), element: element("Thủy","Kim") },
      VAN: { matrix: axis(v00,v01), element: element("Mộc","Hỏa") },
      THUONG: { matrix: axis(v01,v11), element: element("Thổ","Kim") },
      VO: { matrix: axis(v10,v11), element: element("Hỏa","Mộc") },
      DAO: { matrix: axis(v00,v11), harmony, resonance: clamp((thienTuResonanceScore-45)/54,0,1), determinant: clamp(Math.abs(det)/80,0,1) }
    };
    const raw = PATH_DEFINITIONS.map(({key}) => {
      const f = featureParts[key];
      return key === "DAO" ? 0.45*f.matrix+0.30*f.harmony+0.15*f.resonance+0.10*f.determinant : 0.65*f.matrix+0.35*f.element;
    });
    const z = raw.map((v,i) => { const [mean,sd] = CALIBRATION[PATH_DEFINITIONS[i].key]; return (v-mean)/sd; });
    const maxZ = Math.max(...z);
    const weights = z.map(v=>Math.exp(BALANCE.temperature*(v-maxZ)));
    const scores = global.TienThienEngine.allocate(weights,BALANCE.budget);
    const pct = global.TienThienEngine.percentages(scores);
    const paths = PATH_DEFINITIONS.map((def,i) => ({ ...def, score: scores[i], pct:pct[i], aptitude: raw[i], standardized: z[i], components: featureParts[def.key], ...getUnlockedTier(scores[i],def.tiers) }));
    // Resolve displayed score ties by unrounded calibrated aptitude, then stable key order.
    const sorted = [...paths].sort((a,b) => b.score-a.score || b.standardized-a.standardized || a.key.localeCompare(b.key));
    const primaryPath = sorted[0];
    const secondaryPath = sorted[1];
    const coPrimaryPaths = sorted.filter(p=>p.score===primaryPath.score).map(p=>p.key);

    const polarityNote =
      det > 0
        ? `Định thức Δ = +${det} (Thuận Trục Nội Liễm): Khuynh hướng nội liễm; chủ đạo được xác định độc lập theo điểm cân bằng (${primaryPath.title}).`
        : det < 0
        ? `Định thức Δ = ${det} (Nghịch Trục Ngoại Phóng): Khuynh hướng ngoại phóng; chủ đạo được xác định độc lập theo điểm cân bằng (${primaryPath.title}).`
        : `Định thức Δ = 0 (Cân Bằng Động): Định thức bằng 0 không tự động đồng nghĩa đồng hạng; tham chiếu hai đạo cao nhất: ${primaryPath.title} và ${secondaryPath.title}.`;

    const matrixPoles = [
      { cell: "v00 · Thiên Dương", value: v00, role: "Khởi thế & Tầm nhìn (BINH · VĂN · ĐẠO)" },
      { cell: "v01 · Nhân Dương", value: v01, role: "Giao cảm & Trao đổi (VĂN · THƯƠNG)" },
      { cell: "v10 · Địa Âm", value: v10, role: "Thực thi & Rèn luyện (BINH · VÕ)" },
      { cell: "v11 · Thần Âm", value: v11, role: "Nội tu & Tích lũy (THƯƠNG · VÕ · ĐẠO)" }
    ];

    return {
      balance: BALANCE,
      totalScore: scores.reduce((a,b)=>a+b,0),
      coPrimaryPaths,
      paths,
      sorted,
      primaryPath,
      secondaryPath,
      polarityNote,
      matrixPoles,
      trace,
      cross,
      det
    };
  }

  global.TienThienTalent = {
    PATH_DEFINITIONS,
    BALANCE,
    computeFivePaths
  };
})(window);
