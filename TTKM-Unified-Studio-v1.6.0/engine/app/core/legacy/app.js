function ThoiBoiSection({result,level,setLevel,actualLevel}){
 const h=React.createElement, E=window.TBCultivation, l=result.layer, fmt=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 const [selected,setSelected]=React.useState('HP');
 const prev=result.history[Math.max(0,level-1)], max=result.history[60].stats[selected]||1;
 const btn=(text,n)=>h('button',{type:'button',className:'tb-btn',disabled:n<0||n>60,'aria-pressed':n===level,onClick:()=>setLevel(n)},text);
 return h('section',{className:'tb-page',id:'ttkm-thoiboi'},
 h('header',{className:'tb-panel'},h('div',{className:'tb-kicker'},'THÔI BỐI TÂM KINH · CULTIVATION SIMULATOR'),h('h1',null,'Tu luyện 60 tầng'),h('p',null,'Xem trước tăng trưởng: thanh chọn tầng không thay đổi tiến trình thực. Chỉ đột phá trong Tu Vi Runtime mới tăng tầng đã đạt.'),h('div',{className:'tb-level'},h('strong',null,String(level).padStart(2,'0')),h('span',null,l?l.quyenTen:'Tiên thiên · Chưa tu luyện')),h('div',{className:'tb-controls'},btn('−',level-1),h('input',{type:'range',min:0,max:60,step:1,value:level,'aria-label':'Tầng tu luyện',onChange:e=>setLevel(+e.target.value)}),btn('+',level+1)),h('div',{className:'tb-milestones'},[0,10,20,30,40,50,60].map(n=>h(React.Fragment,{key:n},btn(n,n)))),h('label',{className:'tb-picker'},'Chọn tầng ',h('select',{className:'ui-select',value:level,onChange:e=>setLevel(+e.target.value)},result.history.map(x=>h('option',{key:x.level,value:x.level},'Tầng '+x.level))))),
 h('div',{className:'tb-panel'},h('h2',null,'Sinh khắc tiên thiên + năng lượng bổ sung'),h('div',{className:'tb-increments'},Object.entries(result.affinity).map(([e,v])=>h('span',{key:e},e+' '+(v*100).toFixed(1)+'%'))),result.resonance?h(React.Fragment,null,h('p',{className:'tb-weight'},'Hành tầng: '+result.resonance.element+' · Hiệu suất tăng trưởng ×'+result.resonance.totalFactor.toFixed(2)+' (gốc ×'+result.resonance.factor.toFixed(2)+' + bổ sung '+result.resonance.supplement.toFixed(2)+')'),h('div',{className:'tb-table-wrap'},h('table',{className:'tb-table'},h('thead',null,h('tr',null,['Tiên thiên','Tỷ trọng','Quan hệ','Hệ số','Đóng góp'].map(k=>h('th',{key:k},k)))),h('tbody',null,result.resonance.rows.map(r=>h('tr',{key:r.element},h('th',null,r.element),h('td',null,(100*r.share).toFixed(1)+'%'),h('td',null,r.label),h('td',null,'×'+r.coefficient.toFixed(2)),h('td',null,r.contribution.toFixed(2))))))),h('p',{className:'tb-note'},'Hệ số chỉ tác động lượng đóng góp của tầng này, không nhân lại toàn bộ chỉ số tích lũy.')):h('p',null,'Tầng 0 · Đã nhận bổ sung trực tiếp từ Ngũ Hành hậu thiên.')),
 h('div',{className:'tb-panel'},h('h2',null,'Bát Đồ Chi Mục'),h('div',{className:'tb-table-wrap'},h('table',{className:'tb-table'},h('thead',null,h('tr',null,['Thuộc tính','Căn số','Tổng hệ số','Kết quả','+ Tầng này','+ Nội Công'].map(x=>h('th',{key:x},x)))),h('tbody',null,E.keys.map(k=>h('tr',{key:k},h('th',null,k),h('td',null,fmt(result.foundation[k])),h('td',{className:'tb-weight'},'×'+result.weights[k].toFixed(2)),h('td',{className:'tb-current'},fmt(result.stats[k])),h('td',null,'+'+fmt(result.contribution[k])),h('td',null,'+'+fmt(result.cultivationTotal[k]))))))),h('p',{className:'tb-note'},'Căn số = Tiên Thiên + Hậu Thiên. Cộng riêng đóng góp từng tầng; không lãi kép.')),
 h('div',{className:'tb-panel'},h('h2',null,'Đường phát triển 0–60'),h('div',{className:'tb-milestones'},E.keys.map(k=>h('button',{key:k,className:'tb-btn','aria-pressed':k===selected,onClick:()=>setSelected(k)},k))),h('svg',{viewBox:'0 0 640 190',role:'img','aria-label':'Biểu đồ '+selected,className:'tb-chart'},[0,.25,.5,.75,1].map(f=>h('g',{key:f},h('line',{x1:55,x2:620,y1:155-f*140,y2:155-f*140,stroke:'currentColor',opacity:.15}),h('text',{x:48,y:159-f*140,textAnchor:'end',fontSize:11,fill:'currentColor'},Math.round(max*f)))),[0,20,40,60].map(n=>h('g',{key:n},h('line',{x1:55+n/60*565,x2:55+n/60*565,y1:15,y2:155,stroke:'currentColor',opacity:.15}),h('text',{x:55+n/60*565,y:174,textAnchor:'middle',fontSize:11,fill:'currentColor'},n))),h('polyline',{points:result.history.map(r=>`${55+r.level/60*565},${155-r.stats[selected]/max*140}`).join(' '),fill:'none',stroke:'var(--primary-color)',strokeWidth:2.5}),h('line',{x1:55+level/60*565,x2:55+level/60*565,y1:15,y2:155,stroke:'currentColor',strokeDasharray:'4 4'}),h('circle',{cx:55+level/60*565,cy:155-result.stats[selected]/max*140,r:5,fill:'var(--primary-color)'}))),
 l&&h('div',{className:'tb-panel'},h('h2',null,l.symbol+' '+l.canChi+' · '+l.hexagram),h('p',{className:'tb-weight'},l.element+' · '+E.trigrams(l).join(' / ')+' · '+l.art),h('p',null,l.poem),h('p',null,l.focus),h('div',{className:'tb-increments'},E.keys.map(k=>h('span',{key:k},k+' +'+fmt(result.contribution[k]))))),
 h('div',{className:'tb-panel'},h('h2',null,'Đóng góp từng tầng Nội Công'),h('p',null,'Đã luyện thành: '+actualLevel+'/60. Tầng cao hơn là dự báo.'),h('div',{className:'tb-table-wrap'},h('table',{className:'tb-table'},h('thead',null,h('tr',null,['Tầng','Trạng thái',...E.keys].map(k=>h('th',{key:k},k)))),h('tbody',null,result.history.slice(1,Math.max(level,actualLevel)+1).map(x=>h('tr',{key:x.level},h('td',null,x.level),h('td',null,x.level<=actualLevel?'Luyện thành':'Dự báo'),E.keys.map(k=>h('td',{key:k},fmt(x.contribution[k]))))))))),
 h('div',{className:'tb-panel tb-note'},'Hệ số cân bằng thử nghiệm: ngũ hành + thượng/hạ quái, chuẩn hóa phân bổ mỗi tầng, điều chỉnh hiệu suất theo ngũ hành tiên thiên. Khẩu quyết giữ nguyên nội dung; hệ số riêng từng tầng có thể cấu hình sau. ',h('a',{href:'./thoi-boi/viewer.html',target:'_blank',rel:'noopener'},'Mở Nhị Quyển')));
}
const { useState, useRef, useEffect, useMemo } = React;
const {
  iso,
  fmt,
  fmtPct,
  THIEN_MACH_DATA,
  daysInMonth,
  calculateCharacterAstro
} = window.TienThienEngine;

function BatDoChiMucRadar({ vertices, primaryColor }) {
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 112;
  const levels = [0.25, 0.5, 0.75, 1];
  const count = vertices.length;

  const getPoint = (idx, ratio) => {
    const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / count;
    return {
      x: cx + maxR * ratio * Math.cos(angle),
      y: cy + maxR * ratio * Math.sin(angle)
    };
  };

  const radarMax = Math.max(30, Math.ceil(Math.max(...vertices.map(v=>v.value))/15)*15);
  const dataPoints = vertices.map((v, i) => getPoint(i, v.value / radarMax));
  const polygonStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return React.createElement(
    "svg",
    { viewBox: `0 0 ${size} ${size}`, className: "w-full max-w-[340px] mx-auto block" },
    React.createElement(
      "defs",
      null,
      React.createElement(
        "radialGradient",
        { id: "octagonFill", cx: "50%", cy: "50%", r: "50%" },
        React.createElement("stop", { offset: "0%", stopColor: primaryColor, stopOpacity: "0.42" }),
        React.createElement("stop", { offset: "100%", stopColor: "#38bdf8", stopOpacity: "0.14" })
      )
    ),
    React.createElement("circle", { cx, cy, r: maxR + 12, fill: "#0f1524", stroke: "#28354d", strokeWidth: "1.2" }),
    levels.map((lv) => {
      const pts = Array.from({ length: count }, (_, i) => {
        const p = getPoint(i, lv);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(" ");
      return React.createElement("polygon", {
        key: lv,
        points: pts,
        fill: "none",
        stroke: "#334155",
        strokeWidth: lv === 1 ? "1.2" : "0.8",
        strokeDasharray: lv === 1 ? undefined : "2 3"
      });
    }),
    vertices.map((v, i) => {
      const edge = getPoint(i, 1);
      const labelPos = getPoint(i, 1.24);
      const isResource = ["HP", "MP", "SP"].includes(v.key);
      return React.createElement(
        "g",
        { key: v.key },
        React.createElement("line", { x1: cx, y1: cy, x2: edge.x, y2: edge.y, stroke: "#28354d", strokeWidth: "0.9" }),
        React.createElement(
          "text",
          {
            x: labelPos.x,
            y: labelPos.y - 6,
            textAnchor: "middle",
            dominantBaseline: "central",
            fill: isResource ? "#fbbf24" : "#f1f5f9",
            fontSize: "11.5",
            fontWeight: "700"
          },
          v.key
        ),
        React.createElement(
          "text",
          {
            x: labelPos.x,
            y: labelPos.y + 7,
            textAnchor: "middle",
            dominantBaseline: "central",
            fill: isResource ? "#fde68a" : "#7dd3fc",
            fontSize: "10.5",
            fontWeight: "600"
          },
          v.value
        )
      );
    }),
    React.createElement("polygon", { points: polygonStr, fill: "url(#octagonFill)", stroke: primaryColor, strokeWidth: "2" }),
    dataPoints.map((p, i) => {
      const isResource = ["HP", "MP", "SP"].includes(vertices[i].key);
      return React.createElement("circle", {
        key: vertices[i].key,
        cx: p.x,
        cy: p.y,
        r: isResource ? 4.2 : 3.4,
        fill: isResource ? "#fbbf24" : primaryColor,
        stroke: "#0c101d",
        strokeWidth: "1.2"
      });
    }),
    React.createElement("circle", { cx, cy, r: "18", fill: "#13192b", stroke: "#475569", strokeWidth: "1" }),
    React.createElement("text", { x: cx, y: cy - 3, textAnchor: "middle", dominantBaseline: "central", fill: "#e2e8f0", fontSize: "9", fontWeight: "600" }, "BÁT ĐỒ"),
    React.createElement("text", { x: cx, y: cy + 7, textAnchor: "middle", dominantBaseline: "central", fill: "#94a3b8", fontSize: "8.5" }, `${radarMax} MAX`)
  );
}

function NguDaoThienPhuSection({ talentSystem }) {
  const [selectedPathKey, setSelectedPathKey] = useState(null);

  if (!talentSystem) return null;

  const activePath =
    talentSystem.paths.find((p) => p.key === selectedPathKey) || talentSystem.primaryPath;

  return React.createElement(
    "div",
    { className: "p-4 sm:p-5 border-b ui-card flex flex-col gap-4" },
    React.createElement(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2" },
      React.createElement(
        "div",
        null,
        React.createElement("h3", { className: "text-sm font-bold tracking-wide uppercase" }, "Ngũ Đạo Thiên Phú (BINH · VĂN · THƯƠNG · VÕ · ĐẠO)"),
        React.createElement("p", { className: "text-xs ui-muted-fg" }, "v3.0 · Chuẩn hóa theo Ma trận 2×2 và Ngũ Hành · Ngân sách thiên phú cố định")
      ),
      React.createElement(
        "div",
        { className: "flex flex-wrap items-center gap-1.5" },
        React.createElement("span", { className: "ui-badge-good rounded-full px-2.5 py-0.5 text-xs font-bold" }, `Sở Trường #1: ${talentSystem.primaryPath.title} (${talentSystem.primaryPath.score})${talentSystem.coPrimaryPaths.length > 1 ? " · Đồng điểm" : ""}`),
        React.createElement("span", { className: "ui-badge rounded-full px-2.5 py-0.5 text-xs font-semibold" }, `Kiêm Tu #2: ${talentSystem.secondaryPath.title} (${talentSystem.secondaryPath.score})`)
      )
    ),

    React.createElement("div", { className: "rounded-xl border ui-panel p-3 flex flex-wrap justify-between gap-2 text-xs" },
      React.createElement("span", { className: "font-bold" }, `Tổng thiên phú: ${talentSystem.totalScore}/${talentSystem.balance.budget}`),
      React.createElement("span", { className: "ui-muted-fg" }, "Mốc cân bằng 24 · Tầng 1: 0–23 · Tầng 2: 24–35 · Tầng 3: 36–120"),
      React.createElement("span", { className: "ui-muted-fg" }, "Điểm tương đối trong một hồ sơ; không phải chỉ số HP/MP/STR.")),
    React.createElement('a',{href:'/ale-composer/?kind=TALENT&path='+encodeURIComponent(({BINH:'Binh Đạo',VAN:'Văn Đạo',THUONG:'Thương Đạo',VO:'Võ Đạo',DAO:'Đạo Đồ'})[activePath.key]||'Đạo Đồ'),target:'_blank',rel:'noopener'},'ALE · Tạo danh xưng theo Ngũ Đạo đang chọn'),
    // 4 cực của ma trận 2x2
    React.createElement(
      "div",
      { className: "grid grid-cols-2 sm:grid-cols-4 gap-2" },
      talentSystem.matrixPoles.map((pole) =>
        React.createElement(
          "div",
          { key: pole.cell, className: "rounded-xl border ui-panel px-3 py-2 flex flex-col gap-0.5" },
          React.createElement(
            "div",
            { className: "flex items-center justify-between text-xs font-bold" },
            React.createElement("span", { className: "ui-primary-fg" }, pole.cell),
            React.createElement("span", { className: "tabular-nums text-sm" }, pole.value)
          ),
          React.createElement("div", { className: "text-[11px] ui-muted-fg" }, pole.role)
        )
      )
    ),

    // 5 thẻ BINH - VĂN - THƯƠNG - VÕ - ĐẠO
    React.createElement(
      "div",
      { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5" },
      talentSystem.paths.map((item) => {
        const isSelected = activePath.key === item.key;
        const isTop = talentSystem.primaryPath.key === item.key;
        return React.createElement(
          "button",
          {
            key: item.key,
            type: "button",
            onClick: () => setSelectedPathKey(item.key),
            className: "text-left rounded-xl border p-3 flex flex-col justify-between gap-2 transition-all cursor-pointer ui-panel",
            style: {
              borderColor: isSelected ? item.color : "var(--border-line)",
              boxShadow: isSelected ? `0 0 0 1px ${item.color}` : "none"
            }
          },
          React.createElement(
            "div",
            { className: "flex flex-col gap-1" },
            React.createElement(
              "div",
              { className: "flex items-center justify-between gap-1" },
              React.createElement("span", { className: "text-xs font-bold", style: { color: item.color } }, item.title),
              React.createElement("span", { className: "text-base font-bold tabular-nums" }, `${item.score}đ · ${item.pct}%`)
            ),
            React.createElement("div", { className: "text-[11px] ui-muted-fg" }, item.subtitle),
            React.createElement(
              "div",
              { className: "w-full h-2 rounded-full overflow-hidden mt-1", style: { backgroundColor: "var(--bg-muted)" } },
              React.createElement("div", {
                className: "h-full rounded-full transition-all duration-300",
                style: { width: `${item.pct}%`, backgroundColor: item.color }
              })
            )
          ),
          React.createElement(
            "div",
            { className: "flex flex-col gap-1 pt-1 border-t", style: { borderColor: "var(--border-line)" } },
            React.createElement(
              "div",
              { className: "flex items-center justify-between gap-1" },
              React.createElement("span", { className: "text-[10px] font-semibold ui-muted-fg" }, item.stage),
              isTop && React.createElement("span", { className: "ui-badge-good rounded px-1.5 py-0.2 text-[9px] font-bold" }, "Chủ Đạo")
            ),
            React.createElement("div", { className: "text-xs font-semibold truncate" }, item.current.name)
          )
        );
      })
    ),

    // Chi tiết cây thiên phú 3 tầng của trục đang chọn
    React.createElement(
      "div",
      { className: "rounded-xl border ui-muted-bar p-3.5 flex flex-col gap-2.5" },
      React.createElement(
        "div",
        { className: "flex flex-wrap items-center justify-between gap-2" },
        React.createElement(
          "div",
          { className: "flex items-center gap-2" },
          React.createElement("span", { className: "text-xs font-bold uppercase", style: { color: activePath.color } }, `Cây Thiên Phú 3 Tầng · ${activePath.title}`),
          React.createElement("span", { className: "ui-badge rounded-full px-2 py-0.5 text-[11px]" }, `Hành: ${activePath.elements}`)
        ),
        React.createElement("span", { className: "text-[11px] ui-muted-fg" }, activePath.formulaDesc)
      ),
      React.createElement("p", { className: "text-xs leading-relaxed" }, talentSystem.polarityNote),
      React.createElement("p", { className: "text-[11px] ui-muted-fg" }, `Tư chất thô: ${(activePath.aptitude*100).toFixed(2)} / 100 · Z: ${activePath.standardized.toFixed(2)} · Điểm sau cân bằng: ${activePath.score}/120 (${activePath.pct}%)`),
      React.createElement("p", { className: "text-[11px] ui-muted-fg" }, "Tên tầng và mô tả là định hướng thiết kế kỹ năng; bản này chưa thực thi các nội tại tầng trong chiến đấu."),
      React.createElement(
        "div",
        { className: "grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1" },
        activePath.tiers.map((t) => {
          const unlocked = activePath.unlockedLevel >= t.level;
          const isCurrent = activePath.unlockedLevel === t.level;
          return React.createElement(
            "div",
            {
              key: t.level,
              className: "rounded-lg border p-2.5 flex flex-col gap-1 ui-panel",
              style: {
                opacity: unlocked ? 1 : 0.55,
                borderColor: isCurrent ? activePath.color : "var(--border-line)"
              }
            },
            React.createElement(
              "div",
              { className: "flex items-center justify-between text-xs font-bold" },
              React.createElement("span", null, `Tầng ${t.level}: ${t.name}`),
              React.createElement(
                "span",
                { className: isCurrent ? "ui-badge-good rounded px-1.5 py-0.2 text-[10px]" : "ui-badge rounded px-1.5 py-0.2 text-[10px]" },
                isCurrent ? "Đang Kích Hoạt" : unlocked ? "Đã Mở" : `Cần ${t.range}`
              )
            ),
            React.createElement("p", { className: "text-[11px] ui-muted-fg leading-snug" }, t.desc)
          );
        })
      )
    )
  );
}


function TinhThanBienSection({astro,spiritState,mood,derived,previews,onMood,onRunAction,onResetSpirit}){
 const R=React.createElement,S=window.TienThienSpirit, f=v=>Number(v).toFixed(2), n=k=>S.SPIRIT_SHIFT_CATALOG.find(x=>x.id===k).name, axes=derived.axes,t=derived.tutinh;
 const slider=(key,left,right)=>R('div',{className:'rounded-xl border ui-panel p-3'},R('div',{className:'flex justify-between font-semibold text-sm'},R('span',null,left+' '+Math.max(0,t[key])+'%'),R('span',null,right+' '+Math.max(0,-t[key])+'%')),R('input',{type:'range',min:-100,max:100,value:t[key],style:{width:'100%',direction:'rtl'},onChange:e=>onMood({tutinh:{...t,[key]:Number(e.target.value)}})}));
 return R('div',{className:'p-4 ui-card flex flex-col gap-4'},R('div',{className:'flex justify-between items-center'},R('h3',{className:'font-bold'},'BÁT BIẾN ĐỐI CỰC · TỨ TÌNH'),R('button',{className:'ui-badge p-2',onClick:onResetSpirit},'Đặt lại Tâm Biến')),
 R('div',{className:'rounded-xl border ui-panel p-3'},R('div',{className:'flex justify-between font-bold'},R('span',null,'Đông Tứ Cục '+f(derived.east)),R('span',null,'Tây Tứ Cục '+f(derived.west))),R('div',{style:{display:'flex',height:12,borderRadius:6,overflow:'hidden'}},R('div',{style:{width:derived.east+'%',background:'#648fae'}}),R('div',{style:{width:derived.west+'%',background:'#b59a62'}})),R('p',{className:'text-xs ui-muted-fg'},'Tổng Bát Biến = 100 · Hiển tính là chênh lệch đối cực.')),
 R('div',{className:'grid grid-cols-1 sm:grid-cols-2 gap-2'},slider('reaction','Hỉ','Nộ'),slider('bond','Ái','Ố')),R('p',{className:'text-xs ui-muted-fg'},'Tứ Tình chỉ nhân hệ số khi hành động; không tự đổi tâm thế.'),
 R('div',{className:'grid grid-cols-1 sm:grid-cols-2 gap-3'},axes.map(a=>R('div',{key:a.east,className:'rounded-xl border ui-panel p-3'},R('div',{className:'flex justify-between font-bold'},R('span',{style:{color:'#648fae'}},n(a.east)+' '+f(derived.shifts[a.east])),R('span',{style:{color:'#b59a62'}},n(a.west)+' '+f(derived.shifts[a.west]))),R('div',{style:{display:'flex',height:10,background:'var(--bg-muted)',borderRadius:5,overflow:'hidden'}},R('div',{style:{width:(a.capacity?derived.shifts[a.east]/a.capacity*100:0)+'%',background:'#648fae'}}),R('div',{style:{width:(a.capacity?derived.shifts[a.west]/a.capacity*100:0)+'%',background:'#b59a62'}})),R('div',{className:'text-xs mt-2'},'Trục '+f(a.capacity)+' · Hiển: '+(a.direction===0?'Tĩnh':n(a.direction>0?a.east:a.west)+' '+f(Math.abs(a.direction)))),R('div',{className:'flex justify-between text-xs ui-muted-fg'},'×'+f(derived.coefficients[a.east]),'×'+f(derived.coefficients[a.west]))))),
 R('div',{className:'rounded-xl border ui-panel p-3 text-sm'},'Sát Ý: '+(spiritState.satYiActive?'Đang kích hoạt':'Chưa kích hoạt')+' · Sát hiển '+f(derived.visible.SAT)+' · Sát Chiêu: '+(spiritState.secretKillSkillUnlocked?'Đã khai mở':'Chưa khai mở')+' · Thi triển: '+(spiritState.secretKillSkillUnlocked&&spiritState.satYiActive?'Đủ tâm thế':'Chưa đủ tâm thế')),
 R('h4',{className:'font-bold'},'Mô phỏng hành động'),R('div',{className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2'},S.ACTION_COEFFICIENTS.map(a=>{const p=previews.find(x=>x.actionId===a.actionId);return R('button',{key:a.actionId,type:'button',className:'text-left rounded-lg border ui-panel p-2 text-xs',onClick:()=>onRunAction(a)},R('strong',null,a.actionName),R('div',null,'k='+f(p.accumulationMultiplier)+' · P='+f(p.smoothProbability*100)+'%'),R('div',null,'Δ tâm thế: '+S.SPIRIT_SHIFTS.filter(k=>p.delta[k]).map(k=>n(k)+' '+f(p.delta[k])).join(' · ')),R('div',null,'Δ hiển: '+S.SPIRIT_SHIFTS.filter(k=>p.effectiveDelta[k]).map(k=>n(k)+' '+f(p.effectiveDelta[k])).join(' · ')));})),R('div',{className:'text-xs ui-muted-fg'},'P thuận hành theo tinh thần chính của hành động; không tự sinh Nhân Quả.'),R('div',{className:'max-h-32 overflow-auto text-xs'},(spiritState.logs||[]).map((l,i)=>R('div',{key:i},l))));
}

function NguTinhChienDauSection({ combatSystem }) {
  const [base, setBase] = useState(10);
  const h = React.createElement;
  const colors = { Kim:"#94a3b8", Mộc:"#16a34a", Thủy:"#0ea5e9", Hỏa:"#ef4444", Thổ:"#d97706" };
  const attrs = combatSystem.attributes;
  const luck = attrs.find(a=>a.key==="LCK");
  const probability = p => window.TienThienCombat.adjustProbability(p/100,luck.score)*100;
  const num = v => fmt(v,2);
  const max = 84;
  const xy = (i,r) => [160+95*r*Math.sin(i*2*Math.PI/5),126-95*r*Math.cos(i*2*Math.PI/5)];
  const poly = vals => vals.map((v,i)=>xy(i,v/max).join(",")).join(" ");
  return h("section",{className:"p-4 sm:p-5 border-b ui-card",id:"ngu-tinh-chien-dau"},
    h("div",{className:"rounded-xl border ui-panel p-4 flex flex-col gap-4"},
      h("div",{className:"flex items-start justify-between gap-2 flex-wrap"},
        h("div",null,h("h3",{className:"text-sm font-bold tracking-wide uppercase"},"Ngũ Tính Chiến Đấu"),h("p",{className:"text-xs ui-muted-fg"},"v3.0 · Hiệu suất vận dụng Ngũ Hành · Mốc trung tính 24 điểm")),
        h("span",{className:"ui-badge rounded-full px-3 py-1 text-xs font-semibold"},`${combatSystem.totalScore}/120 điểm · 100%`)),
      h("div",{className:"grid grid-cols-1 lg:grid-cols-2 gap-5 items-center"},
        h("svg",{viewBox:"0 0 320 260",role:"img","aria-label":"Biểu đồ ngũ tính chiến đấu",className:"w-full max-w-[340px] mx-auto"},
          [21,42,63,84].map(v=>h("polygon",{key:v,points:poly(Array(5).fill(v)),fill:"none",stroke:"currentColor",strokeOpacity:.15})),
          attrs.map((a,i)=>h("line",{key:a.key,x1:160,y1:126,x2:xy(i,1)[0],y2:xy(i,1)[1],stroke:"currentColor",strokeOpacity:.2})),
          h("polygon",{points:poly(Array(5).fill(24)),fill:"none",stroke:"currentColor",strokeOpacity:.65,strokeDasharray:"4 3"}),
          h("polygon",{points:poly(attrs.map(a=>a.score)),fill:"#0d9488",fillOpacity:.22,stroke:"#0d9488",strokeWidth:2}),
          attrs.map((a,i)=>{const [x,y]=xy(i,1.16),[px,py]=xy(i,a.score/max);return h("g",{key:a.key},h("circle",{cx:px,cy:py,r:3.5,fill:colors[a.element]}),h("text",{x,y:y-2,textAnchor:"middle",fontSize:11,fontWeight:"bold",fill:"currentColor"},a.key),h("text",{x,y:y+12,textAnchor:"middle",fontSize:11,fill:"currentColor"},a.score));})),
        h("div",{className:"flex flex-col gap-3"},attrs.map(a=>h("div",{key:a.key,className:"flex flex-col gap-1"},
          h("div",{className:"flex justify-between items-baseline gap-2 flex-wrap text-xs"},h("strong",null,`${a.label} (${a.key})`),h("span",{className:"font-semibold tabular-nums"},`${a.score}đ · ${num(a.pct)}% · ×${num(a.multiplier)}`)),
          h("div",{className:"relative h-2.5 rounded-full",style:{background:"var(--bg-muted)"}},h("div",{className:"h-full rounded-full",style:{width:`${a.score/max*100}%`,background:colors[a.element]}}),h("span",{style:{position:"absolute",left:`${24/max*100}%`,top:0,bottom:0,borderLeft:"2px dashed var(--fg-main)"}})),
          h("p",{className:"text-xs ui-muted-fg"},`${a.state} · ${a.desc}`),h("p",{className:"text-[11px] ui-muted-fg"},a.weights.map((w,i)=>w?`${w}% ${combatSystem.elementOrder[i]}`:null).filter(Boolean).join(" + ")))))),
      h("p",{className:"text-xs ui-muted-fg"},"Nét đứt: 24 điểm. Hệ số ×0,80–1,20 là hiệu suất đề xuất, không cộng vào điểm sinh trưởng hay tự động nhân chồng với Tinh Thần Biến."),
      h("details",{className:"rounded-lg border ui-muted-bar p-3"},h("summary",{className:"text-xs font-bold cursor-pointer"},"Ma trận chuyển đổi 5×5"),h("div",{className:"overflow-x-auto mt-2"},h("table",{className:"w-full text-xs text-center"},h("thead",null,h("tr",null,h("th",{className:"text-left p-1"},"Thuộc tính"),combatSystem.elementOrder.map(e=>h("th",{key:e,className:"p-1"},e)))),h("tbody",null,attrs.map(a=>h("tr",{key:a.key},h("th",{className:"text-left p-1"},a.key),a.weights.map((w,i)=>h("td",{key:i,className:"p-1"},`${w}%`)))),h("tr",null,h("th",{className:"text-left p-1"},"Tổng"),combatSystem.elementOrder.map(e=>h("td",{key:e,className:"p-1 font-bold"},"100%"))))))),
      h("div",{className:"rounded-lg border ui-muted-bar p-3 flex flex-col gap-2"},
        h("h4",{className:"text-sm font-bold"},"May mắn · Mô phỏng xác suất"),
        h("label",{className:"text-xs flex justify-between gap-2",htmlFor:"luck-base"},"Xác suất gốc",h("strong",null,`${base}%`)),
        h("input",{id:"luck-base",type:"range",min:0,max:100,step:1,value:base,onChange:e=>setBase(Number(e.target.value)),className:"w-full",style:{accentColor:"var(--primary-color)"}}),
        h("div",{className:"grid grid-cols-2 gap-2 text-center"},h("div",null,h("p",{className:"text-xs ui-muted-fg"},"Hệ số LCK"),h("strong",{className:"text-xl"},`×${num(luck.multiplier)}`)),h("div",null,h("p",{className:"text-xs ui-muted-fg"},"Xác suất sau hiệu chỉnh"),h("strong",{className:"text-xl ui-primary-fg"},`${num(probability(base))}%`))),
        [["Rơi trang bị hiếm",2],["Bạo kích",10],["Kích hoạt nội tại",15],["Luyện hóa",50]].map(([label,p])=>h("div",{key:label,className:"flex justify-between text-xs"},h("span",null,label),h("span",{className:"tabular-nums"},`${p}% → ${num(probability(p))}%`))),
        h("p",{className:"text-[11px] ui-muted-fg"},"P = min(100%, P gốc × hệ số LCK). Chỉ dùng cho sự kiện có xác suất điều chỉnh được; sự kiện tất định do game quy định riêng."))));
}

function WeaponSection({system}) {
  const h=React.createElement;
  const colors={S:'#eab308',A:'#a78bfa',B:'#38bdf8',D:'#34d399',F:'#94a3b8'};
  const fmtScore=x=>x===null?'—':(Math.floor(x*100)/100).toFixed(2);
  const rows=group=>system.weapons.filter(w=>w.group===group).sort((a,b)=>(b.score??-1)-(a.score??-1)||a.id-b.id);
  return h('section',{className:'border-b ui-muted-bar px-4 sm:px-5 py-4 flex flex-col gap-4'},
    h('h3',{className:'font-bold uppercase tracking-wide text-sm'},'Thiên Tư Bách Binh · v4.2'),
    h('p',{className:'text-xs ui-muted-fg'},'20 Thiên Tư + 4 Thể Phách · S – A – B – D – F · Điểm tương thích độc lập, không cộng vào ngân sách 120.'),
    h('div',{className:'grid grid-cols-4 gap-2'},Object.entries(system.aptitude).map(([k,v])=>h('div',{key:k,className:'border rounded-lg p-2 text-center'},h('p',{className:'text-xs ui-muted-fg'},({S:'S · Phát lực',A:'A · Thân pháp',R:'R · Ngự khí',E:'E · Trì lực'})[k]),h('strong',{className:'text-lg'},fmtScore(v))))),
    h('p',{className:'text-xs ui-muted-fg'},'Ψ thử nghiệm: 8 cổ điển có dữ liệu Hành/Quái; Bát Mạch chưa có trạng thái, hệ số trung tính. 12 khí giới đặc thù thiếu bảng khí cơ: Ψ = 1 tạm thời.'),
    h('div',{className:'border rounded-lg p-3 flex flex-col gap-2'},
      h('strong',{className:'text-sm'},'Thể Phách Tây Vực · Nội ma trận 2×2 + HP/MP'),
      h('p',{className:'text-xs ui-muted-fg'},'Tự tính từ tư chất tiên thiên, không dùng thiên tư binh khí, WPN hay Ψ. HP/MP là điểm Bát Đồ, không phải tài nguyên đang còn trong trận.'),
      h('div',{className:'grid grid-cols-2 sm:grid-cols-4 gap-2'},[['HP',system.physiqueDetails.hp],['MP',system.physiqueDetails.mp],['Cân bằng ma trận', (100*system.physiqueDetails.matrixBalance).toFixed(1)+'%'],['Cân bằng HP/MP',(100*system.physiqueDetails.resourceBalance).toFixed(1)+'%']].map(([k,v])=>h('div',{key:k,className:'border rounded p-2 text-center'},h('p',{className:'text-xs ui-muted-fg'},k),h('strong',null,v)))),
      h('div',{className:'grid grid-cols-3 gap-2'},[['force','Phách Lực'],['endurance','Phách Nhẫn'],['compat','Phách Hợp']].map(([k,n])=>h('div',{key:k,className:'border rounded p-2 text-center'},h('p',{className:'text-xs ui-muted-fg'},n),h('strong',{className:'text-lg'},fmtScore(system.physique[k])),h('div',{className:'h-1.5 rounded ui-muted-bar mt-1 overflow-hidden'},h('div',{className:'h-full rounded bg-amber-500',style:{width:system.physique[k]+'%'}}))))),
      h('details',{className:'text-xs'},h('summary',{className:'cursor-pointer font-semibold'},'Chi tiết cân bằng nội ma trận'),h('p',{className:'mt-2'},`Hàng: ${(100*system.physiqueDetails.rows).toFixed(1)}% · Cột: ${(100*system.physiqueDetails.columns).toFixed(1)}% · Chéo: ${(100*system.physiqueDetails.diagonals).toFixed(1)}%`),h('p',{className:'mt-1 ui-muted-fg'},'Mốc đầy năng lực HP / trung bình điều hòa HP–MP: 24 điểm; mốc tổng HP+MP: 30. Đây là tham số cân bằng gameplay thử nghiệm.'))),
    [['classical','8 binh khí cổ điển'],['special','12 khí giới đặc thù'],['western','4 ngoại khí Tây Vực']].map(([group,label])=>h('div',{key:group,className:'flex flex-col gap-2'},h('h4',{className:'font-bold text-sm'},label),h('div',{className:'overflow-x-auto'},h('table',{className:'w-full text-xs text-left'},h('thead',null,h('tr',null,['Binh khí','Điểm','Hạng','Huy động','Ẩn','Ψ'].map(n=>h('th',{key:n,className:'p-2'},n)))),h('tbody',null,rows(group).map(w=>h('tr',{key:w.id,className:'border-t'},h('td',{className:'p-2'},h('strong',null,w.name),w.rank&&h('a',{style:{display:'block'},href:'/ale-composer/?kind=TALENT&talentRoute=WEAPON&typeId='+w.id+'&compatibilityRank='+w.rank,target:'_blank',rel:'noopener'},'ALE'),w.latentUnlocked?.length?h('p',{className:'text-[10px] ui-muted-fg'},w.latentUnlocked.join(' · ')):null),h('td',{className:'p-2 tabular-nums'},fmtScore(w.score)),h('td',{className:'p-2 font-bold',style:{color:colors[w.rank]}},w.rank??'—'),h('td',{className:'p-2'},w.mobilizationPct===null?'—':w.mobilizationPct+'%'),h('td',{className:'p-2'},w.latentTier===null?'—':w.latentTier+'/3'),h('td',{className:'p-2',title:w.qi?.status},w.qi?w.qi.value.toFixed(2):'—')))))))));
}

function buildFreshSpiritState(astroObj) {
    const init = window.TienThienSpirit
      ? window.TienThienSpirit.computeInitialSpiritProfile(astroObj)
      : {
          satAffinity: 50,
          initialShifts: { NHAN: 20, THIEN: 20, SAT: 20, VI: 20, GIAN: 20, MINH: 20, NO: 20, CUU: 20 },
          modifiers: { wealthMultiplier: 1, reputationModifier: 0, learnSpeedMultiplier: 1, squadEfficiency: 1, meleeDamageMultiplier: 1, daoResonanceMultiplier: 1 }
        };
    return {
      satAffinity: init.satAffinity,
      shifts: { ...init.initialShifts },
      modifiers: init.modifiers,
      killCount: 0,
      satYiActive: false,
      satYiCount: 0,
      secretKillSkillUnlocked: false,
      unlockMode: null,
      wealth: 1000,
      reputation: 20,
      logs: ["Khởi tạo 8 Tinh Thần Biến theo bản mệnh " + astroObj.canChi + "."]
    };
  }

const newProfileId=()=>globalThis.crypto?.randomUUID?.()||('char-'+Date.now()+'-'+Math.random().toString(36).slice(2));
function createDraftCharacter(name='Vô Danh',birthDate='2006-08-15',gender='nu'){
  const [y,m,d]=birthDate.split('-').map(Number);
  return window.TBTuVi.normalize({identity:{id:newProfileId(),name,birthDate,gender},cultivationLevel:0,mind:window.TBMind.fresh(),spirit:buildFreshSpiritState(calculateCharacterAstro(d,m,y,gender))});
}
function TienThienKhoiMenhFullWidget() {
  const store=window.TBDraftStore;
  const [runtime,setRuntime]=useState(()=>{const saved=store.active();return saved?{state:window.TBTuVi.normalize(saved.state),tab:saved.tab}:{state:createDraftCharacter(),tab:'innate'};});
  const runtimeRef=useRef(runtime);
  const [saveStatus,setSaveStatus]=useState(()=>store.status());
  const [draftError,setDraftError]=useState('');
  const [destinyOpen,setDestinyOpen]=useState(false);
  const [balanceMode,setBalanceMode]=useState(null);
  const [dbStatus,setDbStatus]=useState('Đang nạp hồ sơ Server');
  const pendingSaves=useRef(Promise.resolve());
  const koanLock=useRef(false);
  const edited=useRef(false);
  const saveRemote=(next)=>{if(next.state.destiny?.mode!=='draft')return;setDbStatus('Đang lưu SQLite');pendingSaves.current=pendingSaves.current.catch(()=>{}).then(async()=>{const r=await fetch('/api/drafts/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(next)});const v=await r.json();if(!r.ok)throw Error(v.error||'HTTP '+r.status);setDbStatus('Đã lưu SQLite');}).catch(e=>setDbStatus('Lỗi lưu SQLite: '+e.message));};
  // Commit a complete authoritative state synchronously, before rendering or changing tabs.
  const commit=(next,remote=true)=>{try{if(remote&&koanLock.current)throw Error('Đang ghi Đạo Quả; chưa thể sửa hồ sơ');next={...next,state:window.TBProfile.validate({format:"TTKM.character",schemaVersion:1,state:next.state}).state};const result=store.commit(next.state,next.tab);runtimeRef.current=next;setRuntime(next);setSaveStatus(result);setDraftError('');if(remote){edited.current=true;saveRemote(next);}return true;}catch(e){setDraftError(e.message);return false;}};
  const update=(fn)=>{const prev=runtimeRef.current;return commit({...prev,state:fn(prev.state)});};
  const resolveKoan=async(pairId,side)=>{const previous=runtimeRef.current;if(previous.state.destiny?.mode!=='draft')return update(s=>window.TTKMKoan.resolve(s,pairId,side));if(koanLock.current)throw Error('Đang ghi Đạo Quả');koanLock.current=true;setDbStatus('Đang ghi Đạo Quả SQLite');try{await pendingSaves.current;const post=async(url,data)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const v=await r.json();if(!r.ok)throw Error(v.error||'HTTP '+r.status);return v;};const current=runtimeRef.current;await post('/api/drafts/save',current);const result=await post('/api/koan/resolve',{characterId:current.state.identity.id,pairId,side});if(runtimeRef.current.state.identity.id!==current.state.identity.id)throw Error('Đã đổi hồ sơ');edited.current=true;const ok=commit({state:result.state,tab:current.tab},false);setDbStatus(ok?'Đã ghi Đạo Quả SQLite':'Đạo Quả đã ghi Server; cần nạp lại');return ok;}catch(e){setDbStatus('Lỗi ghi Đạo Quả: '+e.message);throw e;}finally{koanLock.current=false;}};
  const claimHuyen=async(formId,signature,cancel=false)=>{const previous=runtimeRef.current;if(previous.state.destiny?.mode!=='draft')return update(s=>window.TTKMKoan[cancel?"cancelClaim":"claim"](s,formId,signature));if(koanLock.current)throw Error('Đang ghi Lĩnh Hội');koanLock.current=true;setDbStatus('Đang ghi Lĩnh Hội SQLite');try{await pendingSaves.current;const post=async(url,data)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const v=await r.json();if(!r.ok)throw Error(v.error||'HTTP '+r.status);return v;};const current=runtimeRef.current;await post('/api/drafts/save',current);const result=await post(cancel?'/api/huyen/cancel':'/api/huyen/claim',{characterId:current.state.identity.id,formId,signature});if(runtimeRef.current.state.identity.id!==current.state.identity.id)throw Error('Đã đổi hồ sơ');edited.current=true;const ok=commit({state:result.state,tab:current.tab},false);setDbStatus(ok?'Đã ghi Lĩnh Hội SQLite':'Lĩnh Hội đã ghi Server; cần nạp lại');return ok;}catch(e){setDbStatus('Lỗi ghi Lĩnh Hội: '+e.message);throw e;}finally{koanLock.current=false;}};

  React.useLayoutEffect(()=>{let live=true;const saved=store.active();if(saved)commit(runtimeRef.current,false);fetch('/api/drafts').then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(rows=>{if(!live)return;const current=runtimeRef.current;if(edited.current){setDbStatus('Đã nạp Server; giữ phiên đang chỉnh sửa');return;}for(const row of rows)store.commit(row.state,row.tab);const requested=new URLSearchParams(location.search).get("characterId");const chosen=rows.find(row=>row.state.identity.id===requested)||rows.find(row=>row.state.identity.id===current.state.identity.id)||(!saved?rows.at(-1):null);if(chosen)commit({state:chosen.state,tab:chosen.tab},false);else if(saved)commit(current,false);else if(rows.length===0)setDestinyOpen(true);setDbStatus('SQLite đã kết nối');}).catch(e=>{if(live)setDbStatus('Không nạp được SQLite: '+e.message);});return()=>{live=false;};},[]);
  React.useEffect(()=>{const receive=async e=>{if(e.origin!==location.origin||e.data?.type!=="TTKM_EQUIPMENT_CHARACTER_SAVED"||e.data.id!==runtimeRef.current.state.identity.id)return;try{await pendingSaves.current;const rows=await fetch('/api/drafts').then(r=>r.json());const row=rows.find(r=>r.state.identity.id===e.data.id);if(row)commit({state:row.state,tab:runtimeRef.current.tab},false);}catch(err){setDbStatus('Cần Load lại sau Đốn Ngộ: '+err.message);}};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);},[]);
  const {state:profileState,tab:activeTab}=runtime;
  const {identity,cultivationLevel:cultLevel,mind,spirit:spiritState}=profileState;
  const {id:profileId,gender}=identity;const profileName=identity.displayName??identity.name;
  const [yy,mm,dd]=identity.birthDate.split('-').map(Number);
  const year=String(yy),month=String(mm),day=String(dd);
  const setActiveTab=tab=>commit({...runtimeRef.current,tab},false);
  const [previewLevel,setPreviewLevel]=useState(null);
  useEffect(()=>setPreviewLevel(null),[profileId,cultLevel]);
  const setCultLevel=v=>setPreviewLevel(v);
  const setMind=v=>update(s=>({...s,mind:typeof v==='function'?v(s.mind):v}));
  const setProfileName=async()=>{const current=runtimeRef.current;const i=current.state.identity;const name=window.prompt('Danh xưng mới (Nguyên Danh giữ nguyên: '+i.name+')',i.displayName??i.name);if(name===null||!name.trim())return;if(koanLock.current)return;koanLock.current=true;try{await pendingSaves.current;if(current.state.destiny?.mode==='draft'){const r=await fetch('/api/characters/rename',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({characterId:i.id,name,expectedName:i.displayName??i.name})});const v=await r.json();if(!r.ok)throw Error(v.error);if(runtimeRef.current.state.identity.id===i.id){edited.current=true;commit({state:v.state,tab:runtimeRef.current.tab},false);}setDbStatus('Đã đổi danh xưng SQLite');}else{const state=structuredClone(current.state);state.identity.displayName=name.trim().normalize('NFC');commit({...current,state},false);}}catch(e){setDraftError(e.message);}finally{koanLock.current=false;}};
  // Editing innate inputs recalculates innate affinity/modifiers, but never deletes acquired progress.
  const updateIdentity=(s,identity)=>{if(s.destiny)return s;const [y,m,d]=identity.birthDate.split('-').map(Number);const fresh=buildFreshSpiritState(calculateCharacterAstro(d,m,y,identity.gender));return {...s,identity,spirit:{...s.spirit,satAffinity:fresh.satAffinity,modifiers:fresh.modifiers}};};
  const changeBirth=(part,value)=>update(s=>{const date=s.identity.birthDate.split('-').map(Number);date[part]=Number(value);date[2]=Math.min(date[2],daysInMonth(date[0],date[1]));return updateIdentity(s,{...s.identity,birthDate:`${String(date[0]).padStart(4,'0')}-${String(date[1]).padStart(2,'0')}-${String(date[2]).padStart(2,'0')}`});});
  const setDay=v=>changeBirth(2,v),setMonth=v=>changeBirth(1,v),setYear=v=>changeBirth(0,v),setGender=gender=>update(s=>updateIdentity(s,{...s.identity,gender}));
  const switchDraft=id=>{try{setBalanceMode(null);const r=store.get(id);setDestinyOpen(false);commit({state:r.state,tab:r.tab},false);}catch(e){setDraftError(e.message);}};
  const newDraft=()=>{setBalanceMode(null);if(runtimeRef.current.tab!=='innate')setActiveTab('innate');setDestinyOpen(true);window.scrollTo(0,0);};
  const [selectedSectorIdx, setSelectedSectorIdx] = useState(2);
  const containerRef = useRef(null);
  const dockRef = useRef(null);
  useEffect(() => {
    const el = dockRef.current;
    if (!el) return;
    const measure = () => document.documentElement.style.setProperty("--ttkm-dock-height", `${Math.ceil(el.getBoundingClientRect().height)}px`);
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener("resize", measure);
    return () => { ro?.disconnect(); window.removeEventListener("resize", measure); document.documentElement.style.removeProperty("--ttkm-dock-height"); };
  }, []);
  const [svgWidth, setSvgWidth] = useState(680);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setSvgWidth(Math.floor(w));
    };
    update();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const numYear = parseInt(year, 10) || 2006;
  const numMonth = parseInt(month, 10) || 8;
  const maxDay = daysInMonth(numYear, numMonth);
  const numDay = Math.min(parseInt(day, 10) || 15, maxDay);


  const monthOptions = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: `Tháng ${fmt(i + 1)}` })), []);
  const dayOptions = useMemo(() =>
    Array.from({ length: maxDay }, (_, i) => ({ value: String(i + 1), label: `Ngày ${fmt(i + 1)}` })), [maxDay]);

  const localAstro = useMemo(
    () => window.TTKMDestiny.astro(profileState,balanceMode),
    [numDay, numMonth, numYear, gender, profileState.destiny,balanceMode]
  );

  const localElements=useMemo(()=>window.TBMind.elements(mind,localAstro.pointMap),[mind,localAstro]);
  const localGrowth=useMemo(()=>window.TBCultivation.simulate(Object.fromEntries(localAstro.octagonVertices.map(v=>[v.key,v.value])),cultLevel,localAstro.pointMap,localElements.add),[localAstro,cultLevel,localElements]);
  const localWeapons = useMemo(()=>window.TienThienWeapons.compute(localAstro),[localAstro]);


  const localMind=useMemo(()=>window.TBMind.derive(mind,spiritState.shifts),[mind,spiritState]);
  const mood=mind;
  const localSpiritActions=useMemo(()=>window.TienThienSpirit.previewActions(spiritState,localAstro,mind),[spiritState,localAstro,mind]);
  const localPreview=useMemo(()=>previewLevel===null?null:window.TBCultivation.simulate(Object.fromEntries(localAstro.octagonVertices.map(v=>[v.key,v.value])),previewLevel,localAstro.pointMap,localElements.add),[previewLevel,localAstro,localElements]);
  const localCompass=useMemo(()=>window.TBCompass.calculate(profileState,localAstro),[profileState,localAstro]);
  const remote=window.TTKMBridge.useSnapshot(profileState,previewLevel,null,balanceMode);
  const server=remote.data;
  const local={astro:localAstro,elements:localElements,growth:localGrowth,weapons:localWeapons,mind:localMind,spiritActions:localSpiritActions,previewGrowth:localPreview,compass:localCompass};
  const comparisons=Object.keys(local).map(k=>[k,server?window.TTKMBridge.equal(local[k],server[k]):null]);
  const astro=server?.astro??localAstro,elementResult=server?.elements??localElements,cultivation=server?.growth??localGrowth,weaponSystem=server?.weapons??localWeapons,mindDerived=server?.mind??localMind;
  const previewGrowth=server?.previewGrowth??localPreview;
  const serverStatus=server?(comparisons.every(x=>x[1])?'SERVER · khớp đối chiếu':'SERVER · có sai lệch'):remote.error?'LOCAL · chưa kiểm chuẩn: '+remote.error:'LOCAL · đang chờ Engine Server';

  const handleRunSpiritAction = (actionDef) => update(s=>{
    const currentAstro=window.TTKMDestiny.astro(s,balanceMode);
    const result=window.TienThienSpirit.simulateSpiritAction(s.spirit,actionDef.actionId,currentAstro,s.mind,{timestamp:new Date().toLocaleTimeString("vi-VN")});
    return {...s,spirit:result.state};
  });
  const handleResetSpirit = () => update(s=>({...s,mind:{...s.mind,emotion:'Hỉ',intensity:0,tutinh:{reaction:0,bond:0}},spirit:window.TienThienSpirit.resetSpirit(s.spirit,window.TTKMDestiny.astro(s,balanceMode))}));
  const handleMood = patch => setMind(m=>({...m,...patch}));

  const actualProfile=useMemo(()=>window.TTKMRuntimeStats.actual(profileState),[profileState]);
  const profileSnapshot=server?.achievement??actualProfile;
  const loadProfile=async r=>{
    if(koanLock.current)throw Error('Đang lưu hồ sơ; thử lại sau');
    koanLock.current=true;setDbStatus('Đang kiểm định Import');
    try{await pendingSaves.current;const profile=window.TBProfile.create(r,{});
      const post=async copyOnConflict=>{const res=await fetch('/api/characters/import',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({profile,copyOnConflict})});const v=await res.json();if(!res.ok)throw Error(v.error||'HTTP '+res.status);return v;};
      let v=await post(false);if(v.action==='CONFLICT'){if(!window.confirm('ID đã tồn tại với dữ liệu khác. Nhập thành bản sao độc lập (ID mới), giữ nguyên hồ sơ cũ?')){setDbStatus('Đã hủy Import');return false;}v=await post(true);}
      edited.current=true;setBalanceMode(null);setDestinyOpen(false);if(!commit({state:v.state,tab:v.tab},false))throw Error('Đã lưu Server nhưng chưa cập nhật giao diện');
      setDbStatus(v.action==='EXISTING'?'Đã mở hồ sơ có sẵn':v.action==='COPIED'?'Đã nhập bản sao vào SQLite':'Đã nhập nhân vật vào SQLite');return true;
    }catch(e){setDbStatus('Lỗi Import: '+e.message);throw e;}finally{koanLock.current=false;}
  };
  const importCharacterFile=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>12000000)throw Error('File quá lớn');const p=window.TBProfile.parse(await file.text());if(!window.confirm('Import '+p.state.identity.name+' · Level '+p.state.mind.level+' · Nội Công '+p.state.cultivationLevel+'/60? Không ghi đè hồ sơ cũ.'))return;await loadProfile(p.state);}catch(err){setDraftError(err.message);window.alert(err.message);}};
  const importControl=()=>React.createElement('label',{className:'tb-btn ttkm-import-label'},'Import JSON',React.createElement('input',{type:'file',accept:'.json,application/json',onChange:importCharacterFile,'aria-label':'Import nhân vật TTKM'}));
  const exportCharacterJson=()=>{try{window.TBProfile.download({...window.TBProfile.create(profileState,actualProfile),appVersion:"6.6.21"});}catch(e){window.alert(e.message);}};

  const isCompact = svgWidth < 540;
  const svgHeight = Math.round(svgWidth * (isCompact ? 0.68 : 0.48));
  const leftZoneW = isCompact ? svgWidth * 0.52 : svgWidth * 0.48;
  const cx = leftZoneW * 0.52;
  const cy = svgHeight * 0.52;
  const outerR = Math.max(60, Math.min(leftZoneW * 0.44, svgHeight * 0.43));
  const midR = outerR * 0.68;
  const innerR = outerR * 0.34;

  const rightStartX = leftZoneW + (isCompact ? 8 : 16);
  const rightW = Math.max(120, svgWidth - 16 - rightStartX);
  const m4Top = 28;
  const m4H = svgHeight * 0.52;
  const cell4W = rightW / 4;
  const cell4H = m4H / 4;

  const m2Top = m4Top + m4H + (isCompact ? 24 : 28);
  const m2H = Math.max(48, svgHeight - m2Top - 16);
  const cell2W = (rightW * 0.56) / 2;
  const cell2H = m2H / 2;

  const vecCx = rightStartX + rightW * 0.62 + (rightW * 0.38) * 0.5;
  const vecCy = m2Top + m2H * 0.5;
  const vecAngle = Math.atan2(
    astro.matrix2x2[1][0] - astro.matrix2x2[0][1],
    astro.matrix2x2[0][0] - astro.matrix2x2[1][1]
  );
  const vecLen = Math.min((rightW * 0.38) * 0.4, m2H * 0.42);
  const activeSector = selectedSectorIdx !== null ? astro.batPhan[selectedSectorIdx] : null;

  // Until a real profile is selected, show creation only; never save the placeholder character.
  if(!store.active())return React.createElement(React.Fragment,null,
    React.createElement('section',{className:'ttkm-draft-bar'},React.createElement('a',{href:'/'},'← Builder Studio'),React.createElement('a',{href:'/project-data/',target:'_blank',rel:'noopener'},'Project Data'),React.createElement('strong',null,'Chưa có nhân vật'),React.createElement('button',{className:'tb-btn',onClick:newDraft},'+ Nhân vật mới'),React.createElement("a",{href:"/character-engine/",target:"_blank",rel:"noopener",className:"tb-btn"},"CharacterEngine"),importControl(),React.createElement('small',{role:'status'},dbStatus)),
    React.createElement(window.TTKMDestinyPanel,{key:'new-character',state:profileState,astro,balanceMode,setBalanceMode,open:destinyOpen,setOpen:setDestinyOpen,onCreate:state=>commit({state,tab:'innate'})}));
  return React.createElement(React.Fragment, null,
    React.createElement('section',{className:'ttkm-draft-bar',style:{flexWrap:'wrap',borderBottom:'1px solid #64748b'}},React.createElement('a',{href:'/'},'← Builder Studio'),React.createElement('a',{href:'/project-data/',target:'_blank',rel:'noopener'},'Project Data'),React.createElement('strong',{role:'status'},serverStatus),React.createElement('small',null,server?'Engine '+server.engineHash.slice(0,16):'Kết quả tạm từ module trình duyệt'),React.createElement('details',null,React.createElement('summary',null,'Đối chiếu phép tính'),comparisons.map(([k,v])=>React.createElement('div',{key:k},k+' · '+(v===null?'Chưa kiểm':v?'Khớp':'SAI LỆCH'))),React.createElement('small',null,'Nhân vật tạm Tam Nguyên tự lưu SQLite; Server tính snapshot từ ma trận đã khóa.'))),
    React.createElement("section",{className:"ttkm-draft-bar","aria-label":"Hồ sơ nhân vật tạm"},
      React.createElement("label",null,"Nhân vật tạm",React.createElement("input",{className:"ui-select",value:profileName,readOnly:true,maxLength:80,placeholder:"Tên nhân vật",onClick:setProfileName,"aria-label":"Tên nhân vật tạm"})),React.createElement("button",{type:"button",className:"tb-btn",onClick:setProfileName},"Đổi danh xưng"),
      React.createElement("label",null,"Chọn hồ sơ",React.createElement("select",{className:"ui-select",value:profileId,onChange:e=>switchDraft(e.target.value),"aria-label":"Chọn nhân vật tạm"},store.list().map(r=>React.createElement("option",{key:r.id,value:r.id},`${r.name||'Vô Danh'} · Lv ${r.level} · ${r.birthDate} · ${r.id.slice(-6)}`)))),
      React.createElement("button",{className:"tb-btn",type:"button",onClick:newDraft},"+ Nhân vật mới"),React.createElement("a",{href:"/character-engine/#inheritance",target:"_blank",rel:"noopener",className:"tb-btn"},"+ Kế Thừa"),React.createElement("a",{href:"/character-engine/",target:"_blank",rel:"noopener",className:"tb-btn"},"CharacterEngine"),importControl(),React.createElement("button",{className:"tb-btn",type:"button",onClick:exportCharacterJson},"Export JSON"),
      React.createElement("div",{className:"draft-status",role:"status"},draftError?"Không lưu thay đổi: "+draftError:saveStatus.mode==='local'?"● Tự lưu · RAM + localStorage · "+dbStatus:"● Chỉ RAM · Không ghi được localStorage: "+(saveStatus.error||'') ,React.createElement("small",null,saveStatus.updatedAt?new Date(saveStatus.updatedAt).toLocaleTimeString('vi-VN'):''))),
    activeTab==="innate"&&React.createElement(window.TTKMDestinyPanel,{key:profileId,state:profileState,astro,balanceMode,setBalanceMode,open:destinyOpen,setOpen:setDestinyOpen,onCreate:state=>commit({state,tab:"innate"})}),
  React.createElement(window.TTKMLabLinks,{key:profileId+activeTab,state:profileState,tab:activeTab}),
    React.createElement("div",{className:"tb-tabs",role:"group","aria-label":"Chế độ nhân vật"},[["innate","1. Tiên Thiên Khởi Mệnh"],["cultivation","2. Tu luyện 60 tầng"],["meridian","3. Hoán Mạch"],["mind","4. Tâm Biến"],["karma","5. Nhân Quả"],["achievement","6. Thành Quả"],["dao","7. Tàng Thức Huyền Công"],["compass","8. Thôi Bối Bàn"],["entry","9. Nhập Thế"],["trial","10. Thí Luyện"],["npc","11. Chân Nhân Chí"],["equipment","12. Trang Bị – Tài Sản"]].map(([id,label])=>React.createElement("button",{key:id,className:"tb-btn","aria-pressed":activeTab===id,onClick:()=>{setActiveTab(id);window.scrollTo(0,0);}},label))), React.createElement(
    "main",
    { style:{display:activeTab==="innate"?undefined:"none"}, className: "ttkm-main max-w-5xl mx-auto my-4 rounded-2xl border ui-card shadow-xl overflow-hidden flex flex-col select-none" },
    React.createElement(
      "div",
      { id: "ttkm-matrix", ref: containerRef, className: "w-full relative border-b ui-card overflow-hidden", style: { backgroundColor: "#0c101d" } },
      React.createElement(
        "svg",
        {
          role: "img",
          "aria-label": "Đồ hình Tiên Thiên Khởi Mệnh",
          width: svgWidth,
          height: svgHeight,
          viewBox: `0 0 ${svgWidth} ${svgHeight}`,
          className: "block w-full"
        },
        React.createElement(
          "defs",
          null,
          React.createElement(
            "radialGradient",
            { id: "astralGlow", cx: "50%", cy: "50%", r: "50%" },
            React.createElement("stop", { offset: "0%", stopColor: astro.thienMach.color, stopOpacity: "0.28" }),
            React.createElement("stop", { offset: "65%", stopColor: "#1e293b", stopOpacity: "0.12" }),
            React.createElement("stop", { offset: "100%", stopColor: "#0c101d", stopOpacity: "0" })
          ),
          React.createElement(
            "marker",
            { id: "vecArrowHead", markerWidth: "7", markerHeight: "7", refX: "5", refY: "3.5", orient: "auto" },
            React.createElement("polygon", { points: "0 0, 7 3.5, 0 7", fill: "#fbbf24" })
          )
        ),
        React.createElement("circle", { cx, cy, r: outerR * 1.15, fill: "url(#astralGlow)" }),
        React.createElement("text", { x: cx, y: 20, textAnchor: "middle", fill: "#e2e8f0", fontSize: isCompact ? 11 : 12, fontWeight: "500" }, "Bát Phân Kỳ Động"),
        React.createElement("circle", { cx, cy, r: outerR, fill: "none", stroke: "#334155", strokeWidth: "1.25" }),
        React.createElement("circle", { cx, cy, r: midR, fill: "none", stroke: "#475569", strokeWidth: "1", strokeDasharray: "3 3" }),
        astro.batPhan.map((sec, idx) => {
          const startRad = ((sec.angleDeg - 22.5) * Math.PI) / 180;
          const endRad = ((sec.angleDeg + 22.5) * Math.PI) / 180;
          const midRad = (sec.angleDeg * Math.PI) / 180;
          const x1 = cx + innerR * Math.cos(startRad);
          const y1 = cy + innerR * Math.sin(startRad);
          const x2 = cx + outerR * Math.cos(startRad);
          const y2 = cy + outerR * Math.sin(startRad);
          const x3 = cx + outerR * Math.cos(endRad);
          const y3 = cy + outerR * Math.sin(endRad);
          const x4 = cx + innerR * Math.cos(endRad);
          const y4 = cy + innerR * Math.sin(endRad);
          const pathD = [
            `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
            `L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
            `A ${outerR.toFixed(1)} ${outerR.toFixed(1)} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)}`,
            `L ${x4.toFixed(1)} ${y4.toFixed(1)}`,
            `A ${innerR.toFixed(1)} ${innerR.toFixed(1)} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}`,
            "Z"
          ].join(" ");
          const isSelected = selectedSectorIdx === idx;
          const isNatalGua = sec.gua === astro.kuaNumber;
          const fillColor = sec.isGood ? (isSelected ? "#059669" : "#10b981") : (isSelected ? "#dc2626" : "#f43f5e");
          const fillOpacity = isSelected ? 0.42 : isNatalGua ? 0.3 : 0.14;
          const outerTextR = (outerR + midR) * 0.51;
          const innerTextR = (midR + innerR) * 0.51;

          return React.createElement(
            "g",
            { key: sec.dir, onClick: () => setSelectedSectorIdx(isSelected ? null : idx), style: { cursor: "pointer" } },
            React.createElement("path", { d: pathD, fill: fillColor, fillOpacity, stroke: isNatalGua ? "#fbbf24" : "#334155", strokeWidth: isNatalGua ? 1.75 : 0.9 }),
            React.createElement("text", { x: cx + outerTextR * Math.cos(midRad), y: cy + outerTextR * Math.sin(midRad) - 3, textAnchor: "middle", dominantBaseline: "central", fill: isNatalGua ? "#fde68a" : "#f8fafc", fontSize: isCompact ? 11 : 12, fontWeight: "500" }, sec.trigram),
            React.createElement("text", { x: cx + outerTextR * Math.cos(midRad), y: cy + outerTextR * Math.sin(midRad) + 9, textAnchor: "middle", dominantBaseline: "central", fill: "#94a3b8", fontSize: "11" }, sec.dir),
            React.createElement("text", { x: cx + innerTextR * Math.cos(midRad), y: cy + innerTextR * Math.sin(midRad), textAnchor: "middle", dominantBaseline: "central", fill: sec.isGood ? "#6ee7b7" : "#fda4af", fontSize: "11", fontWeight: "500" }, sec.bpName)
          );
        }),
        React.createElement("circle", { cx, cy, r: innerR, fill: "#13192b", stroke: astro.thienMach.color, strokeWidth: "2" }),
        React.createElement("text", { x: cx, y: cy - innerR * 0.42, textAnchor: "middle", dominantBaseline: "central", fill: "#fbbf24", fontSize: "10", fontWeight: "600" }, iso(`Tử Vi Trung Cung · Mạch ${fmt(astro.thienMachId)}`)),
        React.createElement("text", { x: cx, y: cy - 1, textAnchor: "middle", dominantBaseline: "central", fill: astro.thienMach.color, fontSize: isCompact ? 11 : 12.5, fontWeight: "600" }, astro.thienMach.tuViStar),
        React.createElement("text", { x: cx, y: cy + innerR * 0.42, textAnchor: "middle", dominantBaseline: "central", fill: "#e2e8f0", fontSize: "10", fontWeight: "500" }, `${astro.cungBanMenh.trigramSymbol} ${astro.cungBanMenh.trigram} · ${fmtPct(astro.thienTuResonanceScore / 100)}`),
        React.createElement("line", { x1: leftZoneW + 2, y1: 16, x2: leftZoneW + 2, y2: svgHeight - 16, stroke: "#1e293b", strokeWidth: "1" }),
        React.createElement("text", { x: rightStartX + rightW / 2, y: 20, textAnchor: "middle", fill: "#e2e8f0", fontSize: isCompact ? 11 : 12, fontWeight: "500" }, "Bát Phương Tiên Hậu (Ma Trận 4×4)"),
        astro.matrix4x4.map((row, rIdx) =>
          row.map((val, cIdx) => {
            const rx = rightStartX + cIdx * cell4W;
            const ry = m4Top + rIdx * cell4H;
            const isMatchThienMach = val === astro.thienMachId;
            const isMatchKua = val === astro.kuaNumber;
            const cellFill = isMatchThienMach ? "#0284c7" : isMatchKua ? "#d97706" : "#161e31";
            const borderStroke = isMatchThienMach ? "#38bdf8" : isMatchKua ? "#fbbf24" : "#28354d";
            return React.createElement(
              "g",
              { key: `m4-${rIdx}-${cIdx}` },
              React.createElement("rect", {
                x: rx + 1.5, y: ry + 1.5,
                width: Math.max(4, cell4W - 3), height: Math.max(4, cell4H - 3),
                rx: "4", fill: cellFill, fillOpacity: isMatchThienMach || isMatchKua ? 0.35 : 0.85,
                stroke: borderStroke, strokeWidth: isMatchThienMach || isMatchKua ? 1.4 : 0.9
              }),
              React.createElement("text", { x: rx + cell4W / 2, y: ry + cell4H / 2 - 4, textAnchor: "middle", dominantBaseline: "central", fill: isMatchThienMach ? "#7dd3fc" : isMatchKua ? "#fde68a" : "#f1f5f9", fontSize: isCompact ? 12 : 13, fontWeight: "500" }, fmt(val)),
              React.createElement("text", { x: rx + cell4W / 2, y: ry + cell4H / 2 + 9, textAnchor: "middle", dominantBaseline: "central", fill: "#94a3b8", fontSize: "10.5" }, `${THIEN_MACH_DATA[val].trigram} · ${THIEN_MACH_DATA[val].element}`)
            );
          })
        ),
        React.createElement("text", { x: rightStartX + rightW / 2, y: m2Top - 8, textAnchor: "middle", fill: "#e2e8f0", fontSize: isCompact ? 11 : 12, fontWeight: "500" }, "Âm Dương Cục (2×2)"),
        astro.matrix2x2.map((row, rIdx) =>
          row.map((val, cIdx) => {
            const rx = rightStartX + cIdx * cell2W;
            const ry = m2Top + rIdx * cell2H;
            return React.createElement(
              "g",
              { key: `m2-${rIdx}-${cIdx}` },
              React.createElement("rect", { x: rx + 1.5, y: ry + 1.5, width: Math.max(4, cell2W - 3), height: Math.max(4, cell2H - 3), rx: "4", fill: "#161e31", stroke: "#3b4c6b", strokeWidth: "1.1" }),
              React.createElement("text", { x: rx + cell2W / 2, y: ry + cell2H / 2, textAnchor: "middle", dominantBaseline: "central", fill: "#38bdf8", fontSize: isCompact ? 12 : 14, fontWeight: "500" }, fmt(val))
            );
          })
        ),
        React.createElement("circle", { cx: vecCx, cy: vecCy, r: vecLen, fill: "#13192b", stroke: "#334155", strokeWidth: "1" }),
        React.createElement("line", {
          x1: vecCx - vecLen * 0.7 * Math.cos(vecAngle),
          y1: vecCy - vecLen * 0.7 * Math.sin(vecAngle),
          x2: vecCx + vecLen * 0.75 * Math.cos(vecAngle),
          y2: vecCy + vecLen * 0.75 * Math.sin(vecAngle),
          stroke: "#fbbf24", strokeWidth: "2", markerEnd: "url(#vecArrowHead)"
        }),
        React.createElement("text", { x: vecCx, y: m2Top + m2H + 11, textAnchor: "middle", fill: "#94a3b8", fontSize: "11" }, iso(`Δ = ${fmt(astro.det)}`))
      )
    ),
    React.createElement(
      "div",
      { id: "ttkm-profile", className: "grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-2.5 border-b ui-muted-bar px-4 sm:px-5 py-3" },
      React.createElement(
        "div",
        { className: "flex flex-col items-center gap-0.5 min-w-0" },
        React.createElement("span", { className: "text-xs ui-muted-fg font-medium text-center w-full" }, "Thiên Mạch & Thiên Tư"),
        React.createElement("span", { className: "text-sm font-medium tabular-nums text-center w-full" }, iso(`Mạch ${fmt(astro.thienMachId)} · ${astro.thienMach.thienTu}`)),
        React.createElement("span", { className: "text-[11px] ui-muted-fg text-center w-full truncate" }, astro.thienMach.thienTuTrait)
      ),
      React.createElement(
        "div",
        { className: "flex flex-col items-center gap-0.5 min-w-0" },
        React.createElement("span", { className: "text-xs ui-muted-fg font-medium text-center w-full" }, "Tử Vi Trung Cung"),
        React.createElement("span", { className: "text-sm font-medium tabular-nums text-center w-full" }, astro.thienMach.tuViStar),
        React.createElement("span", { className: "text-[11px] ui-muted-fg text-center w-full truncate" }, `${astro.thienMach.tuViPalace} · ${astro.tuViTrungCung.star}`)
      ),
      React.createElement(
        "div",
        { className: "flex flex-col items-center gap-0.5 min-w-0" },
        React.createElement("span", { className: "text-xs ui-muted-fg font-medium text-center w-full" }, "Cung Bản Mệnh"),
        React.createElement("span", { className: "text-sm font-medium tabular-nums text-center w-full" }, `${astro.cungBanMenh.trigram} (${astro.cungBanMenh.direction})`),
        React.createElement("span", { className: "text-[11px] ui-muted-fg text-center w-full truncate" }, `${astro.cungBanMenh.group} · ${astro.cungBanMenh.thienTu}`)
      ),
      React.createElement(
        "div",
        { className: "flex flex-col items-center gap-0.5 min-w-0" },
        React.createElement("span", { className: "text-xs ui-muted-fg font-medium text-center w-full" }, "Cộng Hưởng Thiên Tư"),
        React.createElement("span", { className: "text-sm font-semibold ui-primary-fg tabular-nums text-center w-full" }, `${fmtPct(astro.thienTuResonanceScore / 100)} · ${astro.thienTuResonanceLabel}`),
        React.createElement("span", { className: "text-[11px] ui-muted-fg text-center w-full truncate" }, astro.elemRel.label)
      )
    ),
    React.createElement(
          "div",
          { className: "flex flex-wrap items-center gap-2 px-4 py-2 border-b ui-muted-bar" },
          React.createElement("span", { className: "ui-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" }, `Tuổi ${astro.canChi}`),
          React.createElement("span", { className: "ui-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" }, `Bắc Đẩu: ${astro.thienMach.star}`),
          React.createElement("span", { className: "ui-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" }, `Sao Bản Sơ: ${astro.saoBanSo.star}`),
          React.createElement("span", { className: "ui-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" }, `Lập Vị: ${astro.thienMach.tuViPalace}`),
          activeSector
            ? React.createElement(
                "span",
                { className: `${activeSector.isGood ? "ui-badge-good" : "ui-badge-bad"} inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium` },
                `${activeSector.trigram} (${activeSector.dir}): ${activeSector.bpName}`
              )
            : React.createElement(
                "span",
                { className: "ui-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" },
                iso(`Khí Trường: ${fmt(astro.trace)}`)
              )
    ),
    React.createElement(
      "div",
      { id: "ttkm-elements", className: "grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-5 border-b ui-card" },
      React.createElement(
        "div",
        { className: "lg:col-span-6 rounded-xl border ui-panel p-4 flex flex-col justify-between gap-3" },
        React.createElement(
          "div",
          { className: "flex items-center justify-between" },
          React.createElement(
            "div",
            null,
            React.createElement("h3", { className: "text-sm font-bold tracking-wide uppercase" }, "Bát Đồ Chi Mục (8 Đỉnh Chỉ Số)"),
            React.createElement("p", { className: "text-xs ui-muted-fg" }, "120 điểm · 8 chỉ số · Trung tính 15 điểm (12,5%)")
          ),
          React.createElement("span", { className: "ui-badge rounded-full px-2.5 py-0.5 text-xs font-semibold" }, `Khí Trường: ${astro.trace} · Δ = ${astro.det}`)
        ),
        React.createElement(BatDoChiMucRadar, { vertices: astro.octagonVertices, primaryColor: astro.thienMach.color }),
        React.createElement(
          "div",
          { className: "grid grid-cols-4 gap-2 pt-1" },
          astro.octagonVertices.map((v) => {
            const isRes = ["HP", "MP", "SP"].includes(v.key);
            return React.createElement(
              "div",
              { key: v.key, className: "rounded-lg border ui-muted-bar px-2.5 py-1.5 text-center" },
              React.createElement("div", { className: "text-[11px] font-bold", style: { color: isRes ? "#fbbf24" : "var(--primary-color)" } }, v.key),
              React.createElement("div", { className: "text-sm font-bold tabular-nums" }, `${v.value}đ · ${v.pct}%`),
              React.createElement("div", { className: "text-[10px] ui-muted-fg truncate" }, v.desc)
            );
          })
        )
      ),
      React.createElement(
        "div",
        { className: "lg:col-span-6 rounded-xl border ui-panel p-4 flex flex-col justify-between gap-4" },
        React.createElement(
          "div",
          null,
          React.createElement(
            "div",
            { className: "flex items-center justify-between mb-2" },
            React.createElement(
              "div",
              null,
              React.createElement("h3", { className: "text-sm font-bold tracking-wide uppercase" }, "Biểu Đồ Ngũ Hành Bản Mệnh (%)"),
              React.createElement("p", { className: "text-xs ui-muted-fg" }, "120 điểm · 100% · Trung tính 24 điểm (20%)")
            ),
            React.createElement("span", { className: "ui-badge-good rounded-full px-2.5 py-0.5 text-xs font-bold" }, `Chủ Mệnh: ${astro.top1.element} (${astro.top1.pct}%)`)
          ),
          React.createElement(
            "div",
            { className: "flex flex-col gap-2.5 mt-3" },
            astro.elementChart.map((item, idx) =>
              React.createElement(
                "div",
                { key: item.element, className: "flex flex-col gap-1" },
                React.createElement(
                  "div",
                  { className: "flex items-center justify-between text-xs" },
                  React.createElement(
                    "span",
                    { className: "font-semibold flex items-center gap-1.5" },
                    React.createElement("span", { className: "inline-block w-2.5 h-2.5 rounded-full", style: { backgroundColor: item.barColor } }),
                    React.createElement("span", null, item.element),
                    React.createElement("span", { className: "ui-muted-fg font-normal" }, `(${item.stat})`),
                    idx === 0 && React.createElement("span", { className: "ui-badge-good rounded px-1.5 py-0.2 text-[10px] font-bold" }, "Mệnh Cung Chính"),
                    idx === 1 && React.createElement("span", { className: "ui-badge rounded px-1.5 py-0.2 text-[10px]" }, "Kiêm Tu"),
                    item.points === 0 && React.createElement("span", { className: "ui-badge-bad rounded px-1.5 py-0.2 text-[10px]" }, "Khuyết Mạch")
                  ),
                  React.createElement("span", { className: "font-bold tabular-nums" }, `${item.points}đ · ${item.pct}% · ${item.state}`)
                ),
                React.createElement(
                  "div",
                  { className: "w-full h-2.5 rounded-full overflow-hidden", style: { backgroundColor: "var(--bg-muted)" } },
                  React.createElement("div", {
                    className: "h-full rounded-full transition-all duration-300",
                    style: { width: `${item.pct}%`, backgroundColor: item.barColor }
                  })
                )
              )
            )
          )
        ),
        React.createElement(
          "div",
          { className: "rounded-xl border ui-muted-bar p-3.5 flex flex-col gap-2" },
          React.createElement(
            "div",
            { className: "flex items-center justify-between" },
            React.createElement("span", { className: "text-xs font-bold uppercase tracking-wider ui-primary-fg" }, "Con Đường Phát Triển Đề Xuất"),
            React.createElement("span", { className: "text-xs font-semibold" }, astro.devPathTitle)
          ),
          React.createElement("p", { className: "text-xs leading-relaxed" }, astro.devPathSummary),
          React.createElement(
            "div",
            { className: "flex flex-col gap-1.5 pt-1 border-t", style: { borderColor: "var(--border-line)" } },
            astro.devPathSteps.map((step, i) =>
              React.createElement("div", { key: i, className: "text-xs ui-muted-fg leading-snug" }, step)
            )
          )
        )
      )
    ),
    React.createElement(NguTinhChienDauSection, { combatSystem: astro.combatSystem }),
    React.createElement("div", { id: "ttkm-weapons" }, React.createElement(WeaponSection, { system: weaponSystem })),
    React.createElement("div", { id: "ttkm-talents" }, React.createElement(NguDaoThienPhuSection, { talentSystem: astro.talentSystem })),
  ),
  activeTab==="cultivation"&&React.createElement(React.Fragment,null,React.createElement("div",{className:"tb-page"},React.createElement(window.TTKMInsightPanel,{key:profileId+"-insight",state:profileState}),React.createElement(window.TBTuViPanel,{key:profileId,state:profileState,update,derived:mindDerived}),React.createElement(window.TTKMEffectsPanel,{key:profileId+"-effects",state:profileState,update,achievement:actualProfile,previewLevel,onPreview:setCultLevel})),React.createElement(ThoiBoiSection,{key:profileId,result:previewLevel===null?cultivation:previewGrowth,level:previewLevel??cultLevel,actualLevel:cultLevel,setLevel:setCultLevel})),
  activeTab==="mind"&&React.createElement("section",{key:profileId,className:"tb-page",id:"ttkm-mind"},React.createElement("header",{className:"tb-panel"},React.createElement("div",{className:"tb-kicker"},"TTKM 6.6 · TÂM BIẾN ENGINE"),React.createElement("h1",null,"Tâm Biến"),React.createElement("p",{className:"tb-note"},"Mô phỏng tâm thế hậu thiên do hành động và Tứ Tình. Không chứa ma trận Vọng–Chân hoặc thao tác tạo Nhân.")),React.createElement("div",{id:"ttkm-spirit"},React.createElement(TinhThanBienSection,{astro:localAstro,spiritState,mood,derived:localMind,previews:localSpiritActions,onMood:handleMood,onRunAction:handleRunSpiritAction,onResetSpirit:handleResetSpirit}))),
  activeTab==="meridian"&&React.createElement(React.Fragment,null,React.createElement(window.TBMindTabs,{key:profileId,tab:activeTab,state:mind,update:setMind,derived:mindDerived,baseElements:astro.pointMap,elementResult,cultivation}),React.createElement("div",{className:"tb-page"},React.createElement(window.TTKMSkillPanel,{key:profileId,state:profileState,update}))),
  activeTab==="dao"&&React.createElement(window.TTKMFormPanel,{key:profileId,state:profileState,onClaim:claimHuyen}),
  activeTab==="dao"&&React.createElement(window.TTKMCelestialPanel,{key:profileId+"-tc",state:profileState}),
  activeTab==="compass"&&React.createElement(window.TBCompassPanel,{key:profileId,state:profileState,astro,update}),
  activeTab==="equipment"&&React.createElement("section",{id:"ttkm-equipment",className:"tb-page"},React.createElement("iframe",{key:profileId,src:"/equipment/?characterId="+encodeURIComponent(profileId),title:"Trang Bị – Tài Sản",style:{width:"100%",height:"82vh",border:0,borderRadius:12}})),
  activeTab==="npc"&&React.createElement("section",{id:"ttkm-npc",className:"tb-page"},React.createElement("iframe",{src:"/chan-nhan/",title:"Chân Nhân Chí",style:{width:"100%",height:"80vh",border:0,borderRadius:12}})),
  activeTab==="trial"&&React.createElement(window.TTKMTrialPanel,{store,waitForSave:()=>pendingSaves.current}),
  activeTab==="entry"&&React.createElement(window.TTKMEntryPanel,{key:profileId,state:profileState}),
  activeTab==="karma"&&React.createElement(window.TTKMKoanPanel,{key:profileId,state:profileState,onResolve:resolveKoan}),
  activeTab==="achievement"&&React.createElement(window.TBProfileTab,{state:profileState,snapshot:profileSnapshot,onName:setProfileName,onLoad:loadProfile}),
  React.createElement("nav", {ref: dockRef, className:"ttkm-dock", "aria-label":"Điều khiển bản mệnh"},
    React.createElement("div", {className:"ttkm-dock-inner"+(profileState.destiny?" ttkm-dock-sealed":"")},
      profileState.destiny?React.createElement("div",{className:"ttkm-seal-summary",title:"Ngày sinh, nguyên danh, giờ sinh, giới tính và Khởi Mệnh đã khóa. Tạo nhân vật mới để thay đổi."},React.createElement("strong",null,profileName+" · Đã Phong Mệnh"),React.createElement("small",null,`${String(dd).padStart(2,"0")}/${String(mm).padStart(2,"0")}/${yy} · ${gender==="nam"?"Nam":"Nữ"} · Không sửa căn cơ`)):React.createElement("div", {className:"ttkm-date-group"},
        [["Ngày",String(numDay),setDay,dayOptions],["Tháng",month,setMonth,monthOptions],["Năm",year,setYear,null]].map(([label,value,set,options]) =>
          React.createElement("label", {key:label,className:"ttkm-dock-field"}, React.createElement("span",null,label),
            (options?React.createElement("select", {className:"ui-select ttkm-dock-control", value, disabled:!!profileState.destiny,onChange:e=>set(e.target.value)}, options.map(o=>React.createElement("option",{key:o.value,value:o.value},o.value.padStart(2,"0")))):React.createElement("input",{key:value,type:"number",min:1,max:9999,step:1,className:"ui-select ttkm-dock-control",defaultValue:Number(value),disabled:!!profileState.destiny,onBlur:e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>=1&&n<=9999)set(String(n));else e.target.value=Number(value);},onKeyDown:e=>{if(e.key==="Enter")e.target.blur();}}))))),
      !profileState.destiny&&React.createElement("div", {className:"ttkm-dock-field ttkm-gender"},
        React.createElement("span",{id:"ttkm-gender-label"},"Mệnh"),
        React.createElement("div", {className:"ttkm-gender-toggle ui-toggle-wrap",role:"group","aria-labelledby":"ttkm-gender-label"},
          [["nam","Nam"],["nu","Nữ"]].map(([value,label])=>React.createElement("button",{key:value,type:"button",className:"ui-toggle-btn", "aria-pressed":gender===value,"data-active":gender===value,disabled:!!profileState.destiny,onClick:()=>setGender(value)},label)))),
      React.createElement("label",{className:"ttkm-dock-field ttkm-jump"},React.createElement("span",null,"Đi tới"),
        React.createElement("select",{className:"ui-select ttkm-dock-control",defaultValue:"",onChange:e=>{const id=e.target.value;setActiveTab(({"ttkm-thoiboi":"cultivation","ttkm-meridian":"meridian","ttkm-mind":"mind","ttkm-spirit":"mind","ttkm-karma":"karma","ttkm-achievement":"achievement","ttkm-dao":"dao","ttkm-compass":"compass","ttkm-entry":"entry","ttkm-trial":"trial","ttkm-npc":"npc","ttkm-equipment":"equipment"})[id]||"innate");requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));e.target.value="";}},
          React.createElement("option",{value:"",disabled:true},"Chọn mục"),
          [["ttkm-matrix","Ma trận"],["ttkm-profile","Bản mệnh"],["ttkm-elements","Ngũ Hành · Bát Đồ"],["ngu-tinh-chien-dau","Ngũ Tính"],["ttkm-weapons","Bách Binh · Thể Phách"],["ttkm-talents","Ngũ Đạo"],["ttkm-spirit","Tinh Thần Biến"],["ttkm-thoiboi","Tu luyện 60 tầng"],["ttkm-meridian","Hoán Mạch"],["ttkm-mind","Tâm Biến"],["ttkm-karma","Nhân Quả"],["ttkm-achievement","Thành Quả"],["ttkm-dao","Tàng Thức Huyền Công"],["ttkm-compass","Thôi Bối Bàn"],["ttkm-entry","Nhập Thế"],["ttkm-trial","Thí Luyện"],["ttkm-npc","Chân Nhân Chí"],["ttkm-equipment","Trang Bị – Tài Sản"]].map(([id,label])=>React.createElement("option",{key:id,value:id},label)))),
      React.createElement("div",{className:"ttkm-file-actions"},React.createElement("a",{href:"/character-engine/",target:"_blank",rel:"noopener",className:"tb-btn"},"CharacterEngine"),importControl(),React.createElement("button",{type:"button",className:"ttkm-export ttkm-dock-control ui-badge-good",onClick:exportCharacterJson,title:"Xuất hồ sơ JSON", "aria-label":"Xuất hồ sơ JSON"},
        React.createElement("svg",{width:16,height:16,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},React.createElement("path",{d:"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"})),"Export JSON"))
    )
  ));
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(TienThienKhoiMenhFullWidget));
