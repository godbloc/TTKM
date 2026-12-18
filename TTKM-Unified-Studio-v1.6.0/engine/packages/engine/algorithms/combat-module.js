(function (global) {
  "use strict";
  // Each row and column sums to 100: no additional innate power is created.
  const ELEMENTS = Object.freeze(["Kim", "Mộc", "Thủy", "Hỏa", "Thổ"]);
  const defs = [
    ["WPN", "Binh khí", "Kim", [70,0,0,15,15], "Vận dụng vũ khí, xuyên giáp, chính xác"],
    ["PWR", "Lực chiến", "Mộc", [20,65,0,15,0], "Phát lực vật lý, trọng kích, sức bền"],
    ["RES", "Kháng phép", "Thổ", [0,10,35,0,55], "Kháng nội công, kháng hiệu ứng"],
    ["SPD", "Tốc độ", "Hỏa", [0,15,20,65,0], "Di chuyển, ra chiêu, thân pháp"],
    ["LCK", "May mắn", "Thủy", [10,10,45,5,30], "Xác suất bạo kích, rơi đồ, luyện hóa, kích hoạt"]
  ];
  const DEFINITIONS = Object.freeze(defs.map(([key,label,element,weights,desc])=>Object.freeze({key,label,element,weights:Object.freeze(weights),desc})));
  const BUDGET=120, NEUTRAL=24;
  function multiplier(score) {
    if (!Number.isFinite(score) || score<0 || score>BUDGET) throw new RangeError("Invalid combat score");
    return Math.max(.8,Math.min(1.2,1+.2*(score-NEUTRAL)/NEUTRAL));
  }
  // Input/output probabilities are fractions 0..1, not percentages.
  function adjustProbability(base, luckScore) {
    if (!Number.isFinite(base)||base<0||base>1) throw new RangeError("Probability must be in [0,1]");
    return Math.min(1,base*multiplier(luckScore));
  }
  function compute(pointMap) {
    const input=ELEMENTS.map(e=>pointMap[e]);
    if(input.some(v=>!Number.isInteger(v)||v<0)||input.reduce((a,b)=>a+b,0)!==BUDGET) throw new Error("Ngũ Hành phải có tổng 120 điểm nguyên");
    // Integer hundredths avoid floating point ties during largest-remainder rounding.
    const raw=DEFINITIONS.map(d=>d.weights.reduce((s,w,i)=>s+w*input[i],0));
    const points=global.TienThienEngine.allocate(raw,BUDGET);
    const pct=global.TienThienEngine.percentages(points);
    const attributes=DEFINITIONS.map((d,i)=>({ ...d,raw:raw[i]/100,score:points[i],pct:pct[i],state:points[i]===0?"Khuyết":points[i]<NEUTRAL?"Thiếu":points[i]===NEUTRAL?"Bình":"Vượng",multiplier:multiplier(points[i]) }));
    const luck=attributes.find(a=>a.key==="LCK");
    return {version:"3.0",budget:BUDGET,neutral:NEUTRAL,totalScore:points.reduce((a,b)=>a+b,0),elementOrder:ELEMENTS,attributes,modifiers:Object.fromEntries(attributes.map(a=>[a.key,a.multiplier])),probability:{unit:"fraction",formula:"min(1, base * LCK multiplier)",luckMultiplier:luck.multiplier},note:"Hệ số tiềm năng tiên thiên; không cộng điểm vào Bát Đồ hoặc tự động nhân chồng với Tinh Thần Biến."};
  }
  global.TienThienCombat=Object.freeze({ELEMENTS,DEFINITIONS,BUDGET,NEUTRAL,compute,multiplier,adjustProbability});
})(window);
