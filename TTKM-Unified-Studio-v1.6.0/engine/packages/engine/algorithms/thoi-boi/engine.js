(function(g){
const {THUONG_KHAI,THUONG_TAM_UAN,THUONG_30_PAIRS,THUONG_XA,POSTURES,RAW_60}=g.TB_CONTENT;
const {STEMS,BRANCHES,MERIDIAN_META,MERIDIAN_ORDER}=g.TB_DATA;
function calculateStats(stt, element){ if(!Number.isInteger(stt)||stt<1||stt>60) throw new RangeError("layer 1–60");
        const noiLuc = 180 + stt * 28 + (stt > 20 ? 120 : 0) + (stt > 40 ? 160 : 0);
        const sinhLuc = 160 + stt * 26 + (stt > 20 ? 110 : 0) + (stt > 40 ? 150 : 0);
        const kinhLuc = 150 + stt * 25 + (stt > 20 ? 100 : 0) + (stt > 40 ? 140 : 0);
        const phanDon = Number((2.5 + stt * 0.55 + (stt % 4 === 0 ? 4.5 : 0)).toFixed(1));
        const khangDocHoa = Number((4.0 + stt * 0.52 + (element === "Thủy" || element === "Hỏa" ? 5.0 : 0)).toFixed(1));
        const mayMan = Number((1.5 + stt * 0.35 + (stt % 7 === 0 ? 4.5 : 0)).toFixed(1));

return {noiLuc,sinhLuc,kinhLuc,phanDon,khangDocHoa,mayMan};}
    function getUanMetaForLayer(stt) {
      if (stt <= 20) {
        return { key: "thien", name: "Thiên Uẩn (Thế giới quan – Tượng 1 đến 20)" };
      }
      if (stt <= 40) {
        return { key: "dia", name: "Địa Uẩn (Nhân sinh quan – Tượng 21 đến 40)" };
      }
      return { key: "nhan", name: "Nhân Uẩn (Giá trị quan – Tượng 41 đến 60)" };
    }

    function getPairForLayer(stt) {
      const pairNum = Math.ceil(stt / 2);
      return THUONG_30_PAIRS[pairNum - 1] || THUONG_30_PAIRS[0];
    }

    function buildTangQuyetContemplation(stt, canChi, element, hexagram, poem, focus) {
      const uanInfo = getUanMetaForLayer(stt);
      const pairInfo = getPairForLayer(stt);
      return `Quán chiếu Tàng Quyết Tầng ${String(stt).padStart(2, "0")} (${canChi} · Quẻ ${hexagram}): Lắng vọng tâm "${pairInfo.left} ↔ ${pairInfo.right}" (${pairInfo.tuong}), soi qua ${uanInfo.name} và câu kệ "${poem}". Không chỉ dẫn khí qua kinh mạch, mà dùng tâm lặng soi chiếu cốt lõi: ${focus} — Hợp nhất Bản ngã vào Tự ngã.`;
    }

    function buildFourPhases(stt, canChi, element, hexagram, poem, focus) {
      const m1 = MERIDIAN_ORDER[(stt - 1) % 8];
      const m2 = MERIDIAN_ORDER[(stt + 0) % 8];
      const m3 = MERIDIAN_ORDER[(stt + 1) % 8];
      const m4 = MERIDIAN_ORDER[(stt + 3) % 8];

      const leadMeridian = (element === "Thủy" || element === "Mộc") ? "Nhâm Mạch" : "Đốc Mạch";
      const returnMeridian = (element === "Hỏa" || element === "Kim") ? "Nhâm Mạch" : "Đốc Mạch";

      return [
        {
          id: "inhale",
          shortLabel: "HÍT VÀO",
          name: "Nhịp 1 · Hít Vào (Nạp & Dẫn Khí)",
          beats: "4 nhịp",
          meridians: [leadMeridian, m1],
          transfer: `${leadMeridian} → ${m1}`,
          desc: `Hít mũi êm sâu, lấy ý ${canChi} (Hành ${element}) nạp khí từ đan điền khởi dẫn sang ${m1} (${MERIDIAN_META[m1].startPoint}).`,
          tangQuyet: `Tàng quyết nhịp 1: Thu nhiếp vọng niệm tán loạn, soi chiếu khởi đầu quẻ ${hexagram} qua câu "${poem}".`
        },
        {
          id: "hold",
          shortLabel: "NGƯNG TỤ",
          name: "Nhịp 2 · Giữ Hơi (Ngưng Tụ & Chuyển Giao)",
          beats: "2 nhịp",
          meridians: [m1, m2, "Xung Mạch"],
          transfer: `${m1} → Xung Mạch → ${m2}`,
          desc: `Giữ hơi nhẹ nhàng không gồng cứng; ngưng tụ khí tại giao điểm rồi chuyển sang ${m2} (${MERIDIAN_META[m2].endPoint}).`,
          tangQuyet: `Tàng quyết nhịp 2: Giữ tâm bất động tại điểm giao thoa, nhận diện bản chất biến dịch thay vì bám chấp hình tướng.`
        },
        {
          id: "exhale",
          shortLabel: "THỞ RA",
          name: "Nhịp 3 · Thở Ra (Thả Lỏng & Hồi Nguyên)",
          beats: "6 nhịp",
          meridians: [m2, m3, returnMeridian],
          transfer: `${m2} → ${m3} → ${returnMeridian}`,
          desc: `Thở ra chậm rãi nhu thuận, dẫn khí qua ${m3} hồi về ${returnMeridian}. Trọng tâm: ${focus}`,
          tangQuyet: `Tàng quyết nhịp 3: Thở ra buông xả chấp niệm, chuyển hóa Vọng tâm thành Chân tâm trong tĩnh giác.`
        },
        {
          id: "bridge",
          shortLabel: "KHÉP VÒNG",
          name: "Nhịp 4 · Nhịp Nối Chu Kỳ (Khóa Đới & Tĩnh Tức)",
          beats: "2 nhịp",
          meridians: ["Đới Mạch", m4, leadMeridian],
          transfer: `${returnMeridian} → Đới Mạch / ${m4} → ${leadMeridian}`,
          desc: `Dùng Đới Mạch và ${m4} điều hòa cân bằng toàn thân trước khi khép vòng chu thiên nối sang chu kỳ mới.`,
          tangQuyet: `Tàng quyết nhịp 4: Hợp nhất Bản ngã vào Tự ngã, khép trọn vòng chu thiên về tĩnh tại vô vi.`
        }
      ];
    }

    function buildLayers60() {
      return RAW_60.map((raw, idx) => {
        const stt = idx + 1;
        const stem = STEMS[idx % 10];
        const branch = BRANCHES[idx % 12];
        const canChi = `${stem.name} ${branch.name}`;
        const quyen = stt <= 20 ? 1 : (stt <= 40 ? 2 : 3);
        const quyenTen = quyen === 1
          ? "Quyển 1 · Thiên Cơ Quyết"
          : (quyen === 2 ? "Quyển 2 · Quy Chân Công" : "Quyển 3 · Bối Tâm Kinh");

        const {noiLuc,sinhLuc,kinhLuc,phanDon,khangDocHoa,mayMan} = calculateStats(stt, stem.element);

        return {
          stt,
          canChi,
          stem: stem.name,
          branch: branch.name,
          element: stem.element,
          polarity: stem.polarity,
          code: `T${String(stt).padStart(2, "0")}-${stem.code}-${raw.qCode}`,
          hexagram: raw.hexagram,
          symbol: raw.symbol,
          qCode: raw.qCode,
          poem: raw.poem,
          art: raw.art,
          focus: raw.focus,
          quyen,
          quyenTen,
          posture: POSTURES[idx % POSTURES.length],
          tangQuyet: buildTangQuyetContemplation(stt, canChi, stem.element, raw.hexagram, raw.poem, raw.focus),
          phases: buildFourPhases(stt, canChi, stem.element, raw.hexagram, raw.poem, raw.focus),
          stats: {noiLuc,sinhLuc,kinhLuc,phanDon,khangDocHoa,mayMan},
          dieuDung: `+${noiLuc} Nội lực · +${sinhLuc} Sinh lực · +${kinhLuc} Kình lực · +${phanDon}% Phản đòn · +${khangDocHoa}% Kháng độc/hỏa · +${mayMan}% May mắn`
        };
      });
    }


g.ThoiBoiEngine={buildLayers60,calculateStats,getUanMetaForLayer,getPairForLayer};
})(globalThis);