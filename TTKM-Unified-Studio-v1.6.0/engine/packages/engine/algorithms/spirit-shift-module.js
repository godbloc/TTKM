(function (global) {
  const SPIRIT_SHIFTS = ["NHAN", "THIEN", "SAT", "VI", "GIAN", "MINH", "NO", "CUU"];

  const SPIRIT_SHIFT_CATALOG = [
    {
      id: "NHAN",
      name: "Nhẫn",
      title: "NHẪN BIẾN",
      awakenedStateName: "Tĩnh Tâm Thủ Thế",
      favoredElements: ["Thổ", "Thủy"],
      opposedElements: ["Hỏa"],
      baseSmoothProbability: 0.65,
      color: "#38bdf8",
      desc: "Chịu đựng áp lực, giữ thế thủ ổn định Khí Trường (Trace), tích lũy hậu phát."
    },
    {
      id: "THIEN",
      name: "Thiện",
      title: "THIỆN BIẾN",
      awakenedStateName: "Hậu Đức Đồng Cộng",
      favoredElements: ["Mộc", "Thổ"],
      opposedElements: ["Kim"],
      baseSmoothProbability: 0.65,
      color: "#34d399",
      desc: "Cứu trợ, giữ chữ tín, cộng hưởng đồng đội và nâng cao Danh Giá."
    },
    {
      id: "SAT",
      name: "Sát",
      title: "SÁT BIẾN",
      awakenedStateName: "Sát Ý Ngưng Tụ",
      favoredElements: ["Kim", "Hỏa"],
      opposedElements: ["Mộc"],
      baseSmoothProbability: 0.65,
      color: "#f87171",
      desc: "Quyết đoán kết liễu, phá vỡ phòng thủ; đạt ngưỡng hiển ≥ 30 kích hoạt Sát Ý."
    },
    {
      id: "VI",
      name: "Vi",
      title: "VI BIẾN",
      awakenedStateName: "Vi Mục Phá Khe",
      favoredElements: ["Thủy", "Mộc"],
      opposedElements: ["Hỏa", "Kim"],
      baseSmoothProbability: 0.65,
      color: "#2dd4bf",
      desc: "Ẩn mình trinh sát, nhận diện kẽ hở và điểm mù trong bố trận đối phương."
    },
    {
      id: "GIAN",
      name: "Gian",
      title: "GIAN BIẾN",
      awakenedStateName: "Biến Số Lật Kèo",
      favoredElements: ["Thủy", "Kim"],
      opposedElements: ["Thổ", "Mộc"],
      baseSmoothProbability: 0.60,
      color: "#fbbf24",
      desc: "Đánh lạc hướng, lật kèo giao dịch và khuếch đại lợi tức Tài Phú."
    },
    {
      id: "MINH",
      name: "Minh",
      title: "MINH BIẾN",
      awakenedStateName: "Minh Thức Chiếu Quy",
      favoredElements: ["Thủy", "Hỏa"],
      opposedElements: ["Thổ"],
      baseSmoothProbability: 0.70,
      color: "#a78bfa",
      desc: "Sáng suốt đọc vị quy luật, hóa giải nhiễu loạn và tăng xác suất thuận hành."
    },
    {
      id: "NO",
      name: "Nộ",
      title: "NỘ BIẾN",
      awakenedStateName: "Cuồng Nộ Phá Giới",
      favoredElements: ["Hỏa"],
      opposedElements: ["Thủy", "Thổ"],
      baseSmoothProbability: 0.58,
      color: "#fb923c",
      desc: "Bộc phát xung lực cực hạn khi bị dồn ép nhưng làm giảm độ tỉnh táo (MINH)."
    },
    {
      id: "CUU",
      name: "Cừu",
      title: "CỪU BIẾN",
      awakenedStateName: "Oán Khắc Tỏa Định",
      favoredElements: ["Kim", "Hỏa"],
      opposedElements: ["Mộc", "Thủy"],
      baseSmoothProbability: 0.62,
      color: "#f43f5e",
      desc: "Khắc sâu dấu ấn ân oán, tập trung hỏa lực truy kích mục tiêu đã khóa."
    }
  ];

  const ACTION_COEFFICIENTS = [
    {
      actionId: "KILL_TARGET",
      actionName: "Hạ gục mục tiêu (Kill)",
      baseDelta: 10,
      primaryShift: "SAT",
      secondaryShifts: { NO: 3, CUU: 2, THIEN: -2 },
      talentWeights: { VO: 0.45, BINH: 0.25, SAT_AFFINITY: 0.30 },
      elementWeights: { Kim: 0.20, Hỏa: 0.20, Mộc: -0.15, Thủy: -0.05, Thổ: 0.05 },
      notes: "Tăng SÁT và tích lũy điều kiện mở Sát Ý / Sát Chiêu."
    },
    {
      actionId: "BREAK_GUARD",
      actionName: "Phá vỡ thế thủ / Điểm yếu",
      baseDelta: 8,
      primaryShift: "SAT",
      secondaryShifts: { MINH: 3, VI: 2 },
      talentWeights: { VO: 0.35, BINH: 0.35, SAT_AFFINITY: 0.30 },
      elementWeights: { Kim: 0.25, Hỏa: 0.15, Mộc: -0.10, Thủy: 0.05, Thổ: -0.05 },
      notes: "Phá giáp trực diện và thúc đẩy Sát Ý."
    },
    {
      actionId: "ACTIVATE_SAT_YI",
      actionName: "Kích hoạt Sát Ý",
      baseDelta: 6,
      primaryShift: "SAT",
      secondaryShifts: { NO: 4, NHAN: -4 },
      talentWeights: { VO: 0.30, SAT_AFFINITY: 0.50, DAO: 0.20 },
      elementWeights: { Kim: 0.20, Hỏa: 0.25, Mộc: -0.15, Thủy: -0.15, Thổ: -0.05 },
      notes: "Kích hoạt Sát Ý khi SÁT hiển ≥ 30."
    },
    {
      actionId: "ENDURE_PRESSURE",
      actionName: "Chịu đòn / Giữ thế thủ",
      baseDelta: 9,
      primaryShift: "NHAN",
      secondaryShifts: { MINH: 3, NO: 3 },
      talentWeights: { DAO: 0.40, BINH: 0.35, VO: 0.25 },
      elementWeights: { Thổ: 0.25, Thủy: 0.20, Hỏa: -0.20, Kim: 0.05, Mộc: 0.05 },
      notes: "Tăng NHẪN và giữ ổn định Khí Trường (Trace)."
    },
    {
      actionId: "AID_AND_KEEP_WORD",
      actionName: "Cứu trợ / Giữ chữ tín",
      baseDelta: 9,
      primaryShift: "THIEN",
      secondaryShifts: { NHAN: 2, GIAN: -5, SAT: -2 },
      talentWeights: { VAN: 0.45, THUONG: 0.30, DAO: 0.25 },
      elementWeights: { Mộc: 0.25, Thổ: 0.20, Kim: -0.20, Thủy: 0.05, Hỏa: 0.05 },
      notes: "Tăng THIỆN và nâng Danh Giá."
    },
    {
      actionId: "STEALTH_AND_EXPLOIT_GAP",
      actionName: "Ẩn mình / Khai thác kẽ hở",
      baseDelta: 8,
      primaryShift: "VI",
      secondaryShifts: { MINH: 4, GIAN: 2 },
      talentWeights: { BINH: 0.35, VAN: 0.35, DAO: 0.30 },
      elementWeights: { Thủy: 0.25, Mộc: 0.20, Hỏa: -0.15, Kim: -0.10, Thổ: 0.0 },
      notes: "Tăng VI; mạnh khi trinh sát và đánh du kích."
    },
    {
      actionId: "FLIP_DEAL_OR_DECOY",
      actionName: "Lật kèo / Ép giá / Nghi binh",
      baseDelta: 9,
      primaryShift: "GIAN",
      secondaryShifts: { VI: 3, THIEN: -4 },
      talentWeights: { THUONG: 0.50, VAN: 0.30, BINH: 0.20 },
      elementWeights: { Thủy: 0.20, Kim: 0.20, Thổ: -0.20, Mộc: -0.15, Hỏa: 0.05 },
      notes: "Đẩy nhanh Tài Phú nhưng giảm Danh Giá nếu lộ."
    },
    {
      actionId: "DECODE_RULE_OR_CLARIFY",
      actionName: "Đọc quy luật / Hóa giải nhiễu",
      baseDelta: 9,
      primaryShift: "MINH",
      secondaryShifts: { NHAN: 2, VI: 2, NO: -3 },
      talentWeights: { DAO: 0.40, VAN: 0.35, BINH: 0.25 },
      elementWeights: { Thủy: 0.20, Hỏa: 0.20, Thổ: -0.15, Kim: 0.05, Mộc: 0.05 },
      notes: "Tăng MINH và nâng xác suất thuận hành."
    },
    {
      actionId: "OUTBURST_UNDER_SURROUND",
      actionName: "Bộc phát khi bị dồn ép",
      baseDelta: 10,
      primaryShift: "NO",
      secondaryShifts: { SAT: 4, CUU: 2, MINH: -4 },
      talentWeights: { VO: 0.45, SAT_AFFINITY: 0.25, DAO: 0.30 },
      elementWeights: { Hỏa: 0.30, Kim: 0.10, Thủy: -0.20, Thổ: -0.15, Mộc: -0.05 },
      notes: "Bộc phát sức mạnh ngắn hạn nhưng giảm MINH."
    },
    {
      actionId: "SETTLE_GRUDGE_TARGET",
      actionName: "Truy kích mục tiêu ân oán",
      baseDelta: 9,
      primaryShift: "CUU",
      secondaryShifts: { SAT: 3, NO: 3, THIEN: -3 },
      talentWeights: { VO: 0.30, BINH: 0.30, SAT_AFFINITY: 0.40 },
      elementWeights: { Kim: 0.20, Hỏa: 0.20, Mộc: -0.20, Thủy: -0.15, Thổ: 0.0 },
      notes: "Cộng hưởng khi nhắm đúng mục tiêu có dấu ấn ân oán."
    }
  ];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function extractTalentMap(astro) {
    const map = { BINH: 62, VAN: 62, THUONG: 62, VO: 62, DAO: 62 };
    if (astro && astro.talentSystem && Array.isArray(astro.talentSystem.paths)) {
      astro.talentSystem.paths.forEach((p) => {
        // Internal compatibility scale only; no extra allocated points.
        const q = p.score;
        map[p.key] = q < 24 ? 62 + 27*(q-24)/24 : 62 + 37*Math.min(1,(q-24)/24);
      });
    }
    return map;
  }

  function computeSatAffinity(astro) {
    const t = extractTalentMap(astro);
    const pctMap = (astro && astro.pctMap) || { Kim: 20, Mộc: 20, Thủy: 20, Hỏa: 20, Thổ: 20 };
    const det = astro ? astro.det : 0;
    const raw =
      35 +
      (t.VO - 62) * 0.45 +
      (t.BINH - 62) * 0.25 +
      (pctMap.Kim + pctMap.Hỏa - 40) * 0.55 +
      (det < 0 ? Math.min(12, Math.abs(det) * 0.6) : 0);
    return clamp(Math.round(raw), 25, 96);
  }

  function computeInitialSpiritProfile(astro) {
    const t = extractTalentMap(astro);
    const pctMap = (astro && astro.pctMap) || { Kim: 20, Mộc: 20, Thủy: 20, Hỏa: 20, Thổ: 20 };
    const satAffinity = computeSatAffinity(astro);
    const det = astro ? astro.det : 0;
    const trace = astro ? astro.trace : 10;

    const initialShifts = {
      NHAN: clamp(Math.round(18 + (t.DAO - 62) * 0.32 + (pctMap.Thổ + pctMap.Thủy - 40) * 0.45 + trace * 0.4), 10, 65),
      THIEN: clamp(Math.round(18 + (t.VAN - 62) * 0.34 + (pctMap.Mộc + pctMap.Thổ - 40) * 0.45), 10, 65),
      SAT: clamp(Math.round(18 + (t.VO - 62) * 0.32 + (satAffinity - 50) * 0.35 + (pctMap.Kim + pctMap.Hỏa - 40) * 0.40), 10, 65),
      VI: clamp(Math.round(18 + (t.BINH - 62) * 0.30 + (pctMap.Thủy + pctMap.Mộc - 40) * 0.45), 10, 65),
      GIAN: clamp(Math.round(18 + (t.THUONG - 62) * 0.34 + (det < 0 ? Math.abs(det) * 0.45 : 0)), 10, 65),
      MINH: clamp(Math.round(20 + (t.DAO - 62) * 0.28 + (t.VAN - 62) * 0.24 + (pctMap.Thủy + pctMap.Hỏa - 40) * 0.35), 12, 68),
      NO: clamp(Math.round(16 + (t.VO - 62) * 0.28 + (pctMap.Hỏa - 20) * 0.65), 8, 62),
      CUU: clamp(Math.round(15 + (satAffinity - 50) * 0.25 + (pctMap.Kim - 20) * 0.55), 8, 60)
    };

    const smoothProbabilities = {};
    SPIRIT_SHIFT_CATALOG.forEach((def) => {
      smoothProbabilities[def.id] = computeSmoothProbability(def, astro);
    });

    const modifiers = computeGameplayModifiers(t, 0, Math.abs(det));

    return {
      satAffinity,
      initialShifts: normalizeShifts(initialShifts),
      smoothProbabilities,
      modifiers
    };
  }

  function computeGameplayModifiers(talents, reputationDelta, absDelta) {
    const k = (key) => {
      const score = clamp(talents[key] ?? 62,35,99);
      return (score-62)/(score>=62?37:27);
    };
    const kBinh = k("BINH");
    const kVan = k("VAN");
    const kThuong = k("THUONG");
    const kVo = k("VO");
    const kDao = k("DAO");

    const cap = v => Number(clamp(v,0.8,1.2).toFixed(3));
    const reputationModifier = Number(clamp(0.12*kVan+0.08*kDao-Math.max(0,-(reputationDelta||0))*0.01,-0.2,0.2).toFixed(3));
    const wealthMultiplier = cap((1+0.16*kThuong+0.04*kBinh)*(1-0.15*Math.max(0,-reputationModifier)));
    const learnSpeedMultiplier = cap(1+0.20*kVan);
    const squadEfficiency = cap(1+0.16*kBinh+0.04*kVo);
    const meleeDamageMultiplier = cap(1+0.16*kVo+0.04*clamp(Math.abs(absDelta||0)/80,0,1));
    const daoResonanceMultiplier = cap(1+0.20*kDao);

    return {
      wealthMultiplier,
      reputationModifier,
      learnSpeedMultiplier,
      squadEfficiency,
      meleeDamageMultiplier,
      daoResonanceMultiplier
    };
  }

  function computeAccumulationMultiplier(actionDef, astro, satAffinity) {
    const talents = extractTalentMap(astro);
    const pctMap = (astro && astro.pctMap) || { Kim: 20, Mộc: 20, Thủy: 20, Hỏa: 20, Thổ: 20 };

    let talentBonus = 0;
    const tw = actionDef.talentWeights || {};
    Object.keys(tw).forEach((key) => {
      const score = key === "SAT_AFFINITY" ? satAffinity : (talents[key] != null ? talents[key] : 62);
      talentBonus += tw[key] * ((score - (key === "SAT_AFFINITY" ? 50 : 62)) / 100);
    });

    let elementBonus = 0;
    const ew = actionDef.elementWeights || {};
    Object.keys(ew).forEach((el) => {
      const ratio = (pctMap[el] != null ? pctMap[el] : 20) / 100;
      elementBonus += ew[el] * ((ratio - 0.2) * 2.5);
    });

    return clamp(Number((1.0 + talentBonus + elementBonus).toFixed(3)), 0.35, 2.20);
  }

  function computeSmoothProbability(shiftDef, astro) {
    const talents = extractTalentMap(astro);
    const pctMap = (astro && astro.pctMap) || { Kim: 20, Mộc: 20, Thủy: 20, Hỏa: 20, Thổ: 20 };

    let elemAdj = 0;
    (shiftDef.favoredElements || []).forEach((el) => {
      elemAdj += (((pctMap[el] != null ? pctMap[el] : 20) / 100) - 0.2) * 0.6;
    });
    (shiftDef.opposedElements || []).forEach((el) => {
      elemAdj -= (((pctMap[el] != null ? pctMap[el] : 20) / 100) - 0.2) * 0.6;
    });

    const mentalAdj = ((talents.DAO - 62) * 0.0025) + ((talents.VAN - 62) * 0.0015);
    const prob = (shiftDef.baseSmoothProbability != null ? shiftDef.baseSmoothProbability : 0.65) + elemAdj + mentalAdj;
    return clamp(Number(prob.toFixed(3)), 0.15, 0.95);
  }

  const PAIRS=[['VI','GIAN'],['MINH','CUU'],['THIEN','SAT'],['NHAN','NO']];
  // Integer hundredths: exact 10000 units, largest remainder, stable ties.
  function normalizeShifts(base){const v=SPIRIT_SHIFTS.map(k=>Math.max(0,Number(base[k])||0)),sum=v.reduce((a,b)=>a+b,0),r=v.map(x=>sum?10000*x/sum:1250),n=r.map(Math.floor);const order=r.map((x,i)=>i).sort((a,b)=>(r[b]-n[b])-(r[a]-n[a])||a-b);const missing=10000-n.reduce((a,b)=>a+b,0);for(let j=0;j<missing;j++)n[order[j]]++;return Object.fromEntries(SPIRIT_SHIFTS.map((k,i)=>[k,n[i]/100]));}
  function cục(base){const visible={},axes=PAIRS.map(([a,b])=>{const c=base[a]+base[b],d=base[a]-base[b];visible[a]=Math.max(0,d);visible[b]=Math.max(0,-d);return {east:a,west:b,capacity:c,direction:d};});return {axes,visible,east:PAIRS.reduce((s,p)=>s+base[p[0]],0),west:PAIRS.reduce((s,p)=>s+base[p[1]],0)};}
  function previewSpiritAction(runtimeState, actionDef, astro, mood) {
    const before=normalizeShifts(runtimeState.shifts), next={...before}, primaryKey=actionDef.primaryShift;
    const coeff=global.TBMind.coefficients(mood), k=computeAccumulationMultiplier(actionDef,astro,runtimeState.satAffinity);
    const sec=actionDef.secondaryShifts||{}, requests=Object.fromEntries(SPIRIT_SHIFTS.map(id=>[id,id===primaryKey?actionDef.baseDelta*k*coeff[id]:Math.max(0,sec[id]||0)*Math.max(.5,k*.85)*coeff[id]]));
    // Net opposing requests within each axis before transfer. Primary request wins only by actual magnitude.
    for(const [a,b] of PAIRS){const n=Math.min(requests[a],requests[b]);requests[a]-=n;requests[b]-=n;}
    // First transfer within axes simultaneously. Then allocate remaining demand from non-recipient donors.
    for(const [a,b] of PAIRS)for(const [to,from] of [[a,b],[b,a]]){const q=Math.min(requests[to],next[from]);next[to]+=q;next[from]-=q;requests[to]-=q;}
    const recipients=SPIRIT_SHIFTS.filter(id=>requests[id]>1e-9), donors=SPIRIT_SHIFTS.filter(id=>!recipients.includes(id)&&!(id===primaryKey)&&!(sec[id]>0));
    const demand=recipients.reduce((s,id)=>s+requests[id],0);let remaining=demand;
    const take={};for(const id of donors){take[id]=Math.min(next[id],Math.max(0,-(sec[id]||0)));}const preferred=Object.values(take).reduce((a,b)=>a+b,0),first=Math.min(remaining,preferred);
    for(const id of donors)next[id]-=preferred?take[id]*first/preferred:0;remaining-=first;
    const pool=donors.reduce((s,id)=>s+next[id],0),extra=Math.min(pool,remaining);for(const id of donors)next[id]-=pool?extra*next[id]/pool:0;
    for(const id of recipients)next[id]+=demand?(first+extra)*requests[id]/demand:0;
    const after=normalizeShifts(next),c=cục(after),prev=cục(before),delta=Object.fromEntries(SPIRIT_SHIFTS.map(k=>[k,Number((after[k]-before[k]).toFixed(2))])),effectiveDelta=Object.fromEntries(SPIRIT_SHIFTS.map(k=>[k,Number((c.visible[k]-prev.visible[k]).toFixed(2))]));
    const dominantShift=SPIRIT_SHIFTS.reduce((a,b)=>c.visible[b]>c.visible[a]?b:a),dominantDef=SPIRIT_SHIFT_CATALOG.find(s=>s.id===dominantShift),def=SPIRIT_SHIFT_CATALOG.find(s=>s.id===primaryKey);
    return {actionId:actionDef.actionId,primaryShift:primaryKey,shifts:after,before,after,delta,effectiveDelta,dominantShift,dominantDef,accumulationMultiplier:k*coeff[primaryKey],emotionMultiplier:coeff[primaryKey],smoothProbability:computeSmoothProbability(def,astro),...c};
  }

  function previewActions(runtimeState,astro,mood){
    return ACTION_COEFFICIENTS.map(action=>previewSpiritAction(runtimeState,action,astro,mood));
  }

  function applySpiritAction(runtimeState, actionDef, astro, mood, random=Math.random) {
    const preview=previewSpiritAction(runtimeState,actionDef,astro,mood);
    const nextShifts=preview.shifts;
    const isSmoothExecution = random() <= preview.smoothProbability;
    let killCount = runtimeState.killCount || 0;
    let satYiActive = !!runtimeState.satYiActive;
    let satYiCount = runtimeState.satYiCount || 0;
    let secretKillSkillUnlocked = !!runtimeState.secretKillSkillUnlocked;
    let unlockMode = runtimeState.unlockMode || null;

    if (actionDef.actionId === "KILL_TARGET") {
      killCount += 1;
    }

    const satScore = preview.visible.SAT, rules=global.TBMind.config.spiritRules;
    if (satScore >= rules.satEnter && !satYiActive) {
      satYiActive = true;
      satYiCount += 1;
    } else if (satScore < rules.satExit) {
      satYiActive = false;
    }

    if (!secretKillSkillUnlocked) {
      if (runtimeState.satAffinity >= 60 && satScore >= rules.satEnter && killCount >= 3) {
        secretKillSkillUnlocked = true;
        unlockMode = "Thuận Thiên Tư (Mở sớm do Thiên Tư SÁT cao)";
      } else if (killCount >= rules.satKills && satScore >= rules.satUnlock) {
        secretKillSkillUnlocked = true;
        unlockMode = runtimeState.satAffinity >= 50
          ? "Chuyển Hóa Thực Chiến (Tích lũy chiến trận)"
          : "Nghịch Thiên Cưỡng Phá (Vượt giới hạn nghịch tư)";
      }
    }

    return {
      ...preview,
      isSmoothExecution,
      killCount,
      satYiActive,
      satYiCount,
      secretKillSkillUnlocked,
      unlockMode
    };
  }

  // Simulator only: no currency, reputation, Vọng/Chân, or mission side effects.
  function simulateSpiritAction(runtimeState,actionId,astro,mood,options={}){
    const action=ACTION_COEFFICIENTS.find(a=>a.actionId===actionId);
    if(!action)throw Error('Hành động Tâm Biến không hợp lệ');
    const res=applySpiritAction(runtimeState,action,astro,mood,options.random??Math.random);
    const fmt=v=>(v>0?'+':'')+v.toFixed(1);
    const changes=SPIRIT_SHIFTS.map(k=>`${k} ${res.before[k].toFixed(1)}→${res.after[k].toFixed(1)} (${fmt(res.effectiveDelta[k])}; tích lũy ${fmt(res.delta[k])})`).join(' · ');
    const line=`[${options.timestamp??new Date().toISOString()}] ${action.actionName} · k_tích=${res.accumulationMultiplier} · P_thuận=${(res.smoothProbability*100).toFixed(1)}% (${res.isSmoothExecution?'Thuận hành':'Nghịch biến'} — kết quả mô phỏng) · ${changes}`;
    const next={...runtimeState,shifts:res.shifts,killCount:res.killCount,satYiActive:res.satYiActive,satYiCount:res.satYiCount,secretKillSkillUnlocked:res.secretKillSkillUnlocked,unlockMode:res.unlockMode,logs:[line,...runtimeState.logs].slice(0,25)};
    return {state:next,impact:res};
  }

  function resetSpirit(runtimeState,astro){
    return {...runtimeState,shifts:computeInitialSpiritProfile(astro).initialShifts,satYiActive:false,logs:['Đặt lại Tâm Biến về trị số khởi tạo; giữ lịch sử chiến đấu và Nhân Quả.',...runtimeState.logs].slice(0,25)};
  }

  global.TienThienSpirit = {
    normalizeShifts, cục, PAIRS,
    SPIRIT_SHIFTS,
    SPIRIT_SHIFT_CATALOG,
    ACTION_COEFFICIENTS,
    computeInitialSpiritProfile,
    computeGameplayModifiers,
    computeAccumulationMultiplier,
    computeSmoothProbability,
    applySpiritAction,
    previewSpiritAction,
    previewActions,
    simulateSpiritAction,
    resetSpirit
  };
})(window);
