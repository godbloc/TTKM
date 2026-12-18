(function (global) {
  const LANG = "vi";
  const iso = (s) => String(s);
  const nf = (o) => new Intl.NumberFormat(LANG, { ...o, numberingSystem: "latn" });
  const fmt = (v, digits = 0, unit = "") => {
    const n = nf({ minimumFractionDigits: digits, maximumFractionDigits: digits })
      .format(Math.abs(v) < 0.5 * Math.pow(10, -digits) ? 0 : v);
    return iso(n + unit);
  };
  const fmtPct = (ratio, digits = 0) =>
    iso(nf({ style: "percent", maximumFractionDigits: digits }).format(ratio));

  const THIEN_MACH_DATA = {
    1: { id: 1, name: "Thiên Mạch Nhất Thủy", element: "Thủy", star: "Tham Lang", tuViStar: "Thiên Cơ · Thái Âm", tuViPalace: "Khảm Cung · Trí Mưu", thienTu: "Trí Tuệ Cơ Biến", thienTuTrait: "Thâm trầm, mưu lược, linh hoạt ứng biến", trigram: "Khảm", trigramSymbol: "☵", group: "Đông Tứ Mệnh", direction: "Bắc", color: "#38bdf8" },
    2: { id: 2, name: "Thiên Mạch Nhị Thổ", element: "Thổ", star: "Cự Môn", tuViStar: "Thiên Phủ · Thái Âm", tuViPalace: "Khôn Cung · Hậu Đức", thienTu: "Khoan Hậu Dung Nạp", thienTuTrait: "Điềm tĩnh, bao dung, tích lũy bền vững", trigram: "Khôn", trigramSymbol: "☷", group: "Tây Tứ Mệnh", direction: "Tây Nam", color: "#f59e0b" },
    3: { id: 3, name: "Thiên Mạch Tam Mộc", element: "Mộc", star: "Lộc Tồn", tuViStar: "Thất Sát · Thiên Tướng", tuViPalace: "Chấn Cung · Khai Phá", thienTu: "Chính Trực Tiên Phong", thienTuTrait: "Quyết đoán, khai mở, khí phách hành động", trigram: "Chấn", trigramSymbol: "☳", group: "Đông Tứ Mệnh", direction: "Đông", color: "#34d399" },
    4: { id: 4, name: "Thiên Mạch Tứ Mộc", element: "Mộc", star: "Văn Khúc", tuViStar: "Thiên Lương · Văn Khúc", tuViPalace: "Tốn Cung · Văn Chương", thienTu: "Văn Nhã Tinh Tế", thienTuTrait: "Thanh tao, cảm thụ sâu, khéo giao hòa", trigram: "Tốn", trigramSymbol: "☴", group: "Đông Tứ Mệnh", direction: "Đông Nam", color: "#2dd4bf" },
    5: { id: 5, name: "Thiên Mạch Ngũ Trung", element: "Thổ", star: "Liêm Trinh", tuViStar: "Tử Vi Đế Tinh", tuViPalace: "Trung Cung · Đế Tọa", thienTu: "Đế Tọa Thống Lĩnh", thienTuTrait: "Tự chủ, quy tụ muôn phương, định trục trung tâm", trigram: "Trung Cung", trigramSymbol: "☯", group: "Tây Tứ Mệnh", direction: "Trung Tâm", color: "#fbbf24" },
    6: { id: 6, name: "Thiên Mạch Lục Kim", element: "Kim", star: "Vũ Khúc", tuViStar: "Vũ Khúc · Thiên Phủ", tuViPalace: "Càn Cung · Cương Kiện", thienTu: "Cương Nghị Quyết Đoán", thienTuTrait: "Bản lĩnh, kỷ luật, thực thi chuẩn xác", trigram: "Càn", trigramSymbol: "☰", group: "Tây Tứ Mệnh", direction: "Tây Bắc", color: "#e2e8f0" },
    7: { id: 7, name: "Thiên Mạch Thất Kim", element: "Kim", star: "Phá Quân", tuViStar: "Phá Quân · Cự Môn", tuViPalace: "Đoài Cung · Biện Thuyết", thienTu: "Sắc Bén Đột Phá", thienTuTrait: "Nhạy bén, hùng biện, dám phá cách đổi mới", trigram: "Đoài", trigramSymbol: "☱", group: "Tây Tứ Mệnh", direction: "Tây", color: "#cbd5e1" },
    8: { id: 8, name: "Thiên Mạch Bát Thổ", element: "Thổ", star: "Tả Phụ", tuViStar: "Thiên Đồng · Tả Phụ", tuViPalace: "Cấn Cung · Thủ Thành", thienTu: "Trầm Ổn Kiên Định", thienTuTrait: "Vững vàng, nội lực sâu, giữ trọn nền tảng", trigram: "Cấn", trigramSymbol: "☶", group: "Tây Tứ Mệnh", direction: "Đông Bắc", color: "#fb923c" },
    9: { id: 9, name: "Thiên Mạch Cửu Hỏa", element: "Hỏa", star: "Hữu Bật", tuViStar: "Thái Dương · Liêm Trinh", tuViPalace: "Ly Cung · Quang Minh", thienTu: "Quang Minh Sáng Tạo", thienTuTrait: "Nhiệt huyết, trực giác mạnh, lan tỏa hào quang", trigram: "Ly", trigramSymbol: "☲", group: "Đông Tứ Mệnh", direction: "Nam", color: "#f87171" }
  };

  const ELEMENT_META = {
    Kim: { color: "#e2e8f0", barColor: "#94a3b8", stat: "STR", role: "Cương Nghị · Xuyên Phá", sect: "Kiếm Tu / Phá Quân Chiến Sĩ", focus: "Ưu tiên sát thương vật lý trực diện, xuyên giáp, kết liễu nhanh và trang bị tăng STR/Bạo phá." },
    Mộc: { color: "#34d399", barColor: "#10b981", stat: "VIT / HP", role: "Sinh Sinh · Trường Cửu", sect: "Linh Mộc Đạo Sư / Chiến Binh Bền Bỉ", focus: "Phát triển sinh lực dồi dào, hồi phục theo nhịp giao tranh, đánh càng lâu càng chiếm ưu thế." },
    Thổ: { color: "#fbbf24", barColor: "#f59e0b", stat: "DEF", role: "Trấn Thủ · Hậu Đức", sect: "Hộ Vệ Trấn Sơn / Khí Tông", focus: "Xây dựng phòng ngự kiên cố, kháng khống chế, làm trụ cột chắn đòn và tích lũy nội kình." },
    Thủy: { color: "#38bdf8", barColor: "#0ea5e9", stat: "INT / MP", role: "Mưu Lược · Huyền Thuật", sect: "Thuật Sĩ / Quân Sư Điều Khiển", focus: "Tập trung vào nội công, kỹ năng diện rộng, khống chế nhịp độ và tối đa hóa lượng MP." },
    Hỏa: { color: "#f87171", barColor: "#ef4444", stat: "DEX / SP", role: "Bộc Phát · Thần Tốc", sect: "Thích Khách / Kiếm Khách Thần Tốc", focus: "Đẩy cao thân pháp, tốc độ ra chiêu, né tránh và chuỗi đòn bạo kích dồn sát thương trong tích tắc." }
  };

  const ELEMENT_RELATIONS = {
    Thủy: { Thủy: { score: 88, label: "Tỷ Hòa (Đồng Khí)" }, Mộc: { score: 94, label: "Tương Sinh (Thủy Sinh Mộc)" }, Kim: { score: 92, label: "Được Sinh (Kim Sinh Thủy)" }, Hỏa: { score: 66, label: "Chế Khắc (Thủy Khắc Hỏa)" }, Thổ: { score: 58, label: "Tiết Khí (Thổ Khắc Thủy)" } },
    Mộc: { Mộc: { score: 88, label: "Tỷ Hòa (Đồng Khí)" }, Hỏa: { score: 95, label: "Tương Sinh (Mộc Sinh Hỏa)" }, Thủy: { score: 92, label: "Được Sinh (Thủy Sinh Mộc)" }, Thổ: { score: 68, label: "Chế Khắc (Mộc Khắc Thổ)" }, Kim: { score: 56, label: "Tiết Khí (Kim Khắc Mộc)" } },
    Hỏa: { Hỏa: { score: 88, label: "Tỷ Hòa (Đồng Khí)" }, Thổ: { score: 94, label: "Tương Sinh (Hỏa Sinh Thổ)" }, Mộc: { score: 93, label: "Được Sinh (Mộc Sinh Hỏa)" }, Kim: { score: 65, label: "Chế Khắc (Hỏa Khắc Kim)" }, Thủy: { score: 57, label: "Tiết Khí (Thủy Khắc Hỏa)" } },
    Thổ: { Thổ: { score: 89, label: "Tỷ Hòa (Đồng Khí)" }, Kim: { score: 95, label: "Tương Sinh (Thổ Sinh Kim)" }, Hỏa: { score: 92, label: "Được Sinh (Hỏa Sinh Thổ)" }, Thủy: { score: 67, label: "Chế Khắc (Thổ Khắc Thủy)" }, Mộc: { score: 59, label: "Tiết Khí (Mộc Khắc Thổ)" } },
    Kim: { Kim: { score: 88, label: "Tỷ Hòa (Đồng Khí)" }, Thủy: { score: 94, label: "Tương Sinh (Kim Sinh Thủy)" }, Thổ: { score: 93, label: "Được Sinh (Thổ Sinh Kim)" }, Mộc: { score: 66, label: "Chế Khắc (Kim Khắc Mộc)" }, Hỏa: { score: 58, label: "Tiết Khí (Hỏa Khắc Kim)" } }
  };

  const BAT_PHAN_NAMES = ["Sinh Khí", "Thiên Y", "Diên Niên", "Phục Vị", "Tuyệt Mệnh", "Ngũ Quỷ", "Lục Sát", "Họa Hại"];
  const BAT_PHAN_AUSPICIOUS = [true, true, true, true, false, false, false, false];
  const COMPASS_SECTORS = [
    { dir: "Bắc", trigram: "Khảm", symbol: "☵", gua: 1, angleDeg: -90 },
    { dir: "Đông Bắc", trigram: "Cấn", symbol: "☶", gua: 8, angleDeg: -45 },
    { dir: "Đông", trigram: "Chấn", symbol: "☳", gua: 3, angleDeg: 0 },
    { dir: "Đông Nam", trigram: "Tốn", symbol: "☴", gua: 4, angleDeg: 45 },
    { dir: "Nam", trigram: "Ly", symbol: "☲", gua: 9, angleDeg: 90 },
    { dir: "Tây Nam", trigram: "Khôn", symbol: "☷", gua: 2, angleDeg: 135 },
    { dir: "Tây", trigram: "Đoài", symbol: "☱", gua: 7, angleDeg: 180 },
    { dir: "Tây Bắc", trigram: "Càn", symbol: "☰", gua: 6, angleDeg: -135 }
  ];
  const BAT_TRACH_TABLE = {
    1: { 4: 0, 3: 1, 9: 2, 1: 3, 2: 4, 8: 5, 7: 6, 6: 7 },
    2: { 8: 0, 7: 1, 6: 2, 2: 3, 1: 4, 9: 5, 3: 6, 4: 7 },
    3: { 9: 0, 1: 1, 4: 2, 3: 3, 7: 4, 6: 5, 8: 6, 2: 7 },
    4: { 1: 0, 9: 1, 3: 2, 4: 3, 8: 4, 2: 5, 6: 6, 7: 7 },
    6: { 7: 0, 8: 1, 2: 2, 6: 3, 9: 4, 3: 5, 1: 6, 4: 7 },
    7: { 6: 0, 2: 1, 8: 2, 7: 3, 3: 4, 9: 5, 4: 6, 1: 7 },
    8: { 2: 0, 6: 1, 7: 2, 8: 3, 4: 4, 1: 5, 9: 6, 3: 7 },
    9: { 3: 0, 4: 1, 1: 2, 9: 3, 6: 4, 2: 5, 8: 6, 7: 7 }
  };
  const CAN_LIST = ["Canh", "Tân", "Nhâm", "Quý", "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ"];
  const CHI_LIST = ["Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi"];

  const DIA_SAT_12 = [
    "Kiếp Sát", "Tai Sát", "Thiên Sát", "Địa Sát", "Niên Sát", "Nguyệt Sát",
    "Vong Thần Sát", "Tướng Tinh Sát", "Phục Binh Sát", "Quan Phù Sát", "Bạch Hổ Sát", "Điếu Khách Sát"
  ];

  function reduceToNine(n) {
    const v = Math.abs(Math.floor(n));
    if (v === 0) return 9;
    const r = v % 9;
    return r === 0 ? 9 : r;
  }

  function daysInMonth(year, month) {
    return [31,year%4===0&&(year%100!==0||year%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][month-1];
  }

  // Largest remainder: integer points and hundredths of a percent close exactly.
  const BUDGET = 120;
  function allocate(weights, budget = BUDGET) {
    const total = weights.reduce((a,b)=>a+b,0);
    if (!(total > 0) || weights.some(w=>!Number.isFinite(w)||w<0)) throw new Error("Invalid allocation weights");
    const exact = weights.map(w=>w/total*budget);
    const result = exact.map(Math.floor);
    let left = budget-result.reduce((a,b)=>a+b,0);
    const order = exact.map((_,i)=>i).sort((a,b)=>(exact[b]-result[b])-(exact[a]-result[a])||weights[b]-weights[a]||a-b);
    for (const i of order) if(left>0 && weights[i]>0){result[i]++;left--;}
    if(left!==0) throw new Error("Allocation did not close");
    return result;
  }
  const percentages = points => allocate(points,10000).map(v=>v/100);
  const elementState = n => n===0?"Khuyết hành":n<12?"Suy":n<24?"Nhược":n<36?"Bình":n<48?"Vượng":"Cực vượng";

  function validateMatrix(m) {
    if (!Array.isArray(m)||m.length!==4||!m.every(r=>Array.isArray(r)&&r.length===4&&r.every(v=>Number.isInteger(v)&&v>=1&&v<=9))) throw Error("Ma trận định mệnh không hợp lệ");
    return m.map(r=>r.slice());
  }

  function calculateCharacterAstro(numDay, numMonth, numYear, gender, matrixOverride = null, balance = null) {
    const digitSum = (n) => String(n).split("").reduce((acc, c) => acc + parseInt(c, 10), 0);
    const yearSum = digitSum(numYear);
    const thienMachId = reduceToNine(yearSum + numMonth + numDay);
    const thienMach = THIEN_MACH_DATA[thienMachId];
    const yDigitRed = reduceToNine(yearSum);
    const rawKua = gender === "nam" ? reduceToNine(11 - yDigitRed) : reduceToNine(4 + yDigitRed);
    const kuaNumber = rawKua === 5 ? (gender === "nam" ? 2 : 8) : rawKua;
    const cungBanMenh = THIEN_MACH_DATA[kuaNumber];
    const saoBanSo = THIEN_MACH_DATA[reduceToNine(thienMachId + kuaNumber)];
    const tuViTrungCung = THIEN_MACH_DATA[reduceToNine(thienMachId * 2 + kuaNumber)];

    const elemRel = ELEMENT_RELATIONS[thienMach.element]?.[cungBanMenh.element] || { score: 80, label: "Hòa Hợp" };
    const sameGroupBonus = thienMach.group === cungBanMenh.group ? 4 : -3;
    const exactMatchBonus = thienMachId === kuaNumber ? 3 : 0;
    const thienTuResonanceScore = Math.min(99, Math.max(45, elemRel.score + sameGroupBonus + exactMatchBonus));
    const thienTuResonanceLabel = thienTuResonanceScore >= 90 ? "Đại Cộng Hưởng" : thienTuResonanceScore >= 75 ? "Tương Trợ Thuận" : "Tương Khắc Rèn Luyện";
    const canChi = `${CAN_LIST[numYear % 10]} ${CHI_LIST[numYear % 12]}`;

    const mapping = BAT_TRACH_TABLE[kuaNumber] || BAT_TRACH_TABLE[1];
    const batPhan = COMPASS_SECTORS.map((sec, idx) => {
      const bpIdx = mapping[sec.gua] ?? 0;
      return {
        ...sec,
        bpIdx,
        bpName: BAT_PHAN_NAMES[bpIdx],
        isGood: BAT_PHAN_AUSPICIOUS[bpIdx],
        energy: reduceToNine(thienMachId + sec.gua + idx + (gender === "nam" ? 1 : 2))
      };
    });

    const matrix4x4 = matrixOverride === null ? Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 4 }, (_, c) => {
        const seed = thienMachId * (r + 1) + kuaNumber * (c + 1) + (numDay % 9) + (numMonth % 9) + (gender === "nam" ? r + c : r * 2 + c);
        return reduceToNine(seed);
      })
    ) : validateMatrix(matrixOverride);

    const v00 = reduceToNine(matrix4x4[0][0] + matrix4x4[1][1] + thienMachId);
    const v01 = reduceToNine(matrix4x4[0][2] + matrix4x4[1][3] + numMonth);
    const v10 = reduceToNine(matrix4x4[2][0] + matrix4x4[3][1] + numDay);
    const v11 = reduceToNine(matrix4x4[2][2] + matrix4x4[3][3] + kuaNumber);
    const matrix2x2 = [[v00, v01], [v10, v11]];
    const det = v00 * v11 - v01 * v10;
    const trace = v00 + v11;
    const cross = v01 + v10;

    // 12 ô viền tuần thiên (12 Địa Sát)
    const perimeterCoords = [
      [0,0],[0,1],[0,2],[0,3],
      [1,3],[2,3],[3,3],[3,2],
      [3,1],[3,0],[2,0],[1,0]
    ];
    const diaSat12 = perimeterCoords.map(([r, c], idx) => ({
      index: idx + 1,
      name: DIA_SAT_12[idx],
      coord: `[${r},${c}]`,
      value: matrix4x4[r][c],
      element: THIEN_MACH_DATA[matrix4x4[r][c]].element,
      trigram: THIEN_MACH_DATA[matrix4x4[r][c]].trigram
    }));

    // 10 Thiên Khởi: 4 ô chéo + 6 ô góc/trục biên
    const diagonalCoords = [[0,0],[1,1],[2,2],[3,3]];
    const cornerCoords = [[0,0],[0,3],[1,0],[2,3],[3,0],[3,3]];
    const thienKhoi10 = {
      diagonals: diagonalCoords.map(([r, c]) => ({
        coord: `[${r},${c}]`,
        value: matrix4x4[r][c],
        star: THIEN_MACH_DATA[matrix4x4[r][c]].star,
        trigram: THIEN_MACH_DATA[matrix4x4[r][c]].trigram
      })),
      corners: cornerCoords.map(([r, c]) => ({
        coord: `[${r},${c}]`,
        value: matrix4x4[r][c],
        star: THIEN_MACH_DATA[matrix4x4[r][c]].star,
        trigram: THIEN_MACH_DATA[matrix4x4[r][c]].trigram
      }))
    };

    // Symbol IDs are labels, not strength. Correct unequal symbol multiplicity.
    const counts = { Kim: 0, Mộc: 0, Thủy: 0, Hỏa: 0, Thổ: 0 };
    const multiplicity = { Kim: 2, Mộc: 2, Thủy: 1, Hỏa: 1, Thổ: 3 };
    matrix4x4.flat().forEach(v=>counts[THIEN_MACH_DATA[v].element]+=1);
    matrix2x2.flat().forEach(v=>counts[THIEN_MACH_DATA[v].element]+=1.5);
    counts[thienMach.element]+=2;
    counts[cungBanMenh.element]+=2;
    const elements = Object.keys(counts);
    const weights = elements.map(e=>counts[e]/multiplicity[e]);
    const rawPoints = allocate(weights);
    const adjusted = balance?.mode === "balanced" ? global.TTKMBalance.adjust(rawPoints,balance.psi) : null;
    const elementPoints = adjusted ? adjusted.points : rawPoints;
    const elementPct = percentages(elementPoints);
    const elementChart = elements.map((element,i)=>({element, raw:counts[element], weight:weights[i], points:elementPoints[i], pct:elementPct[i], state:elementState(elementPoints[i]), ...ELEMENT_META[element]})).sort((a,b)=>b.points-a.points||b.weight-a.weight);
    const pctMap = Object.fromEntries(elementChart.map(e=>[e.element,e.pct]));
    const pointMap = Object.fromEntries(elementChart.map(e=>[e.element,e.points]));
    const {Kim:K,Mộc:M,Thủy:T,Hỏa:H,Thổ:D} = pointMap;
    // Rows sum to 1: equal elements give equal stat weights. No flat floor.
    // Resources share elemental affinities, without copying points as additive power.
    const statDefs = [
      ["HP","Sinh Mệnh",0.8*M+0.2*D,"80% Mộc + 20% Thổ"],
      ["STR","Sức Mạnh",K,"Kim"],
      ["VIT","Thể Phách",0.7*M+0.3*D,"70% Mộc + 30% Thổ"],
      ["SP","Thể Lực",0.5*K+0.5*H,"50% Kim + 50% Hỏa"],
      ["DEF","Phòng Thủ",D,"Thổ"],
      ["DEX","Thân Pháp",0.85*H+0.15*K,"85% Hỏa + 15% Kim"],
      ["MP","Pháp Lực",0.8*T+0.2*M,"80% Thủy + 20% Mộc"],
      ["INT","Trí Tuệ",T,"Thủy"]
    ];
    const statPoints = allocate(statDefs.map(v=>v[2]));
    const statPct = percentages(statPoints);
    const octagonVertices = statDefs.map(([key,label,weight,desc],i)=>({key,label,weight,desc,value:statPoints[i],pct:statPct[i],state:statPoints[i]===0?"Khuyết":statPoints[i]<15?"Thiếu":statPoints[i]===15?"Bình":"Vượng"}));
    const {HP,MP,SP} = Object.fromEntries(octagonVertices.map(v=>[v.key,v.value]));

    const combatSystem = global.TienThienCombat.compute(pointMap);

    const top1 = elementChart[0];
    const top2 = elementChart[1];
    const lowest = elementChart[elementChart.length - 1];

    const devPathTitle = `${top1.element} Chủ Tu (${top1.pct}%) · ${top2.element} Kiêm Tu (${top2.pct}%)`;
    const devPathSummary = `Cung mệnh ngũ hành nổi trội nhất là ${top1.element} (${top1.pct}%), kết hợp cùng ${top2.element} (${top2.pct}%) và bản mệnh ${cungBanMenh.trigram} (${cungBanMenh.element}) định hình con đường "${top1.sect}".`;
    const devPathSteps = [
      `1. Trục Mũi Nhọn (${top1.element} - ${top1.stat}): ${top1.focus}`,
      `2. Trục Bổ Trợ (${top2.element} - ${top2.stat}): Kết hợp ${top2.role.toLowerCase()} để mở khóa combo kỹ năng kép và tối ưu cụm tài nguyên ${HP >= MP && HP >= SP ? "HP/VIT" : SP >= MP ? "SP/DEX" : "MP/INT"}.`,
      `3. Bù ${lowest.points === 0 ? "Khuyết Mạch" : "Hành Yếu"} (${lowest.element} - ${lowest.pct}%): Dùng tâm pháp hoặc trang bị kháng/bổ trợ hệ ${lowest.element} (${lowest.stat}) để tránh bị khắc chế điểm yếu.`
    ];

    // Tính toán Ngũ Đạo Thiên Phú (BINH · VĂN · THƯƠNG · VÕ · ĐẠO) từ Ma trận 2x2
    const talentSystem = global.TienThienTalent
      ? global.TienThienTalent.computeFivePaths({
          matrix2x2,
          det,
          trace,
          cross,
          pctMap,
          thienTuResonanceScore,
          thienMach,
          cungBanMenh
        })
      : null;

    return {
      thienMachId, thienMach, kuaNumber, cungBanMenh, saoBanSo, tuViTrungCung,
      elemRel, thienTuResonanceScore, thienTuResonanceLabel, canChi,
      batPhan, matrix4x4, matrix2x2, det, trace, cross,
      diaSat12, thienKhoi10,
      elementChart, pctMap, pointMap, octagonVertices, top1, top2, lowest,
      ...(balance ? {balance:{mode:balance.mode,psi:balance.psi,rawElements:Object.fromEntries(elements.map((e,i)=>[e,rawPoints[i]])),flows:adjusted?.flows??[],constitution:balance.constitution}} : {}),
      budgets: { element: BUDGET, stats: BUDGET, talent: BUDGET, combat: BUDGET },
      combatSystem,
      devPathTitle, devPathSummary, devPathSteps,
      talentSystem
    };
  }

  global.TienThienEngine = {
    iso,
    fmt,
    fmtPct,
    THIEN_MACH_DATA,
    daysInMonth,
    calculateCharacterAstro, allocate, percentages, BUDGET
  };
})(window);
