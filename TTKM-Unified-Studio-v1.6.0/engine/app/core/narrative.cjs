'use strict'
const layers=require('../../data/narrative/layers.json'),sample=require('../../data/narrative/lan-thuan-tuong.json')
const fields=Object.assign({},...layers.map(x=>x[1]))
const get=(o,k)=>k.split('.').reduce((a,b)=>a?.[b],o)
function put(o,k,v){const keys=k.split('.'),last=keys.pop();for(const t of keys)o=o[t]??={};o[last]=v}
function check(ok,msg){if(!ok)throw Error(msg)}
const id=/^[A-Za-z0-9_.:-]{1,100}$/
function parse(src,schema){
 check(src&&typeof src==='object'&&!Array.isArray(src),'Dữ liệu hồ sơ không hợp lệ')
 const out={}
 for(const [key,spec] of Object.entries(schema)){
  let value=get(src,key)
  if(value==null||value==='')continue
  if(Array.isArray(spec)){
   check(Array.isArray(value)&&value.length<=300,'Tối đa 300 dòng · '+key)
   value=value.map(r=>parse(r,spec[1]))
  }else{
   const [label,type]=spec.split('|')
   if(type==='list'){
    check(Array.isArray(value)&&value.length<=300&&value.every(s=>typeof s==='string'&&s.length<=1500),label+' cần danh sách văn bản')
    value=value.map(s=>s.trim()).filter(Boolean)
   }else if(['year','point','signed','qty'].includes(type)){
    const [min,max]={year:[1,9999],point:[0,100],signed:[-100,100],qty:[1,1000000]}[type]
    check(Number.isInteger(value)&&value>=min&&value<=max,label+' cần số nguyên '+min+'–'+max)
   }else{
    check(typeof value==='string'&&value.length<=(type==='long'?8000:500),label+' không hợp lệ')
    value=value.trim()
    if(type==='date')check(/^\d{4}-\d\d-\d\d$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value),label+' không hợp lệ')
    if(type?.includes(','))check(type.split(',').includes(value),'Sai '+label)
    if(['id','target_id','quest_id','ally_next','solo_next'].includes(key))check(id.test(value),'Mã không hợp lệ · '+label)
   }
  }
  put(out,key,value)
 }
 return out
}
function condition(s){
 const r=/^reputation\s*>=\s*(-?\d{1,3})$/.exec(s)
 if(r&&Math.abs(+r[1])<=100)return {reputation:+r[1]}
 const q=/^([A-Za-z0-9_.:-]{1,100})_complete$/.exec(s)
 if(q)return {quest:q[1]}
 throw Error('Điều kiện chưa hỗ trợ · '+s)
}
function clean(raw={}){
 check(JSON.stringify(raw).length<=250000,'Hồ sơ vượt 250.000 ký tự')
 const x=parse(raw,fields)
 for(const k of ['story_arc','inventory','quest_progress','event_history']){
  const list=x[k]||[]
  check(list.every(t=>t.id)&&new Set(list.map(t=>t.id)).size===list.length,'Mỗi dòng phải có mã riêng · '+k)
 }
 for(const r of x.relationships||[])check(r.type&&(r.name||r.target_id),'Quan hệ thiếu tên hoặc mã liên kết')
 for(const k of ['timeline','event_history']){
  if(x[k]){check(x[k].every(t=>t.year&&t.event),'Sự kiện cần năm và nội dung');x[k].sort((a,b)=>a.year-b.year)}
 }
 for(const row of x.inventory||[])check(row.quantity,'Thiếu số lượng')
 for(const row of x.quest_progress||[])check(row.status,'Thiếu trạng thái nhiệm vụ')
 const arc=x.story_arc||[]
 check(arc.filter(r=>r.status==='active').length<=1,'Chỉ có một chương đang diễn ra')
 arc.forEach((r,i)=>{
  check(r.id!=='END','END dành cho kết truyện')
  check(r.name&&r.status,'Chương thiếu tên hoặc trạng thái')
  for(const next of [r.ally_next,r.solo_next])if(next&&next!=='END')check(arc.findIndex(t=>t.id===next)>i,'Nhánh phải đến chương sau hoặc END · '+next)
 })
 for(const rule of x.narrative?.reveal_conditions||[])condition(rule)
 return x
}
function facts(record,raw=record.epic){
 const x=clean(raw),s=record.ttkm?.state,birth=s?.identity.birthDate??record.birthDate,date=x.identity?.as_of
 const identity={...x.identity,id:record.id,name:record.name,birth_date:birth,gender:s?.identity.gender??record.gender,clan:record.clan,faction:record.faction}
 if(date&&birth){
  check(date>=birth,'Ngày đối chiếu trước ngày sinh')
  identity.age=Number(date.slice(0,4))-Number(birth.slice(0,4))-(date.slice(5)<birth.slice(5)?1:0)
 }
 return {...x,dossier:{biography:record.biography,familyHistory:record.familyHistory,career:record.career,notes:record.notes??record.note,hook:record.hook},identity,combat:{...x.combat,level:record.level},cultivation:{inner_power:s?.cultivationLevel??record.cultivationTarget,dao:record.dao??record.path},reputation:{...x.reputation,global:record.reputation},roles:{...x.roles,primary:record.role},cultivation_path:{...x.cultivation_path,sect:record.sect}}
}
function unlocked(x,world){
 const rules=x.narrative?.reveal_conditions||[]
 return rules.length>0&&rules.every(r=>{
  const c=condition(r)
  return c.quest?world.quests.has(c.quest):world.reputation>=c.reputation
 })
}
function build(record,raw,sim={}){
 const x=facts(record,raw),m=x.motivation||{},ident=x.identity,rels=x.relationships||[]
 const pick=type=>rels.filter(r=>r.type===type).sort((a,b)=>(b.score??0)-(a.score??0))[0]
 const label=r=>r?.name||r?.target_id
 const ally=pick('Ally')||pick('Student')||pick('Mentor'),friend=label(ally)||'người dẫn đường',enemy=label(pick('Enemy')||pick('Rival'))||'người giữ bí mật'
 const goals=[m.short_term?.[0]||record.hook||'Tìm manh mối',m.medium_term?.[0]||'Xác minh nguồn tin',m.long_term?.[0]||x.clan_history?.clan_goal?.[0]||'Giải quyết biến cố']
 const arc=x.story_arc?.length?x.story_arc:goals.map((name,i)=>({id:'chapter_'+(i+1),name,status:i?'locked':'active'}))
 const year=Number(ident.as_of?.slice(0,4)||9999)
 const history=[...x.timeline||[],...x.event_history||[]].filter(v=>v.year<=year).sort((a,b)=>a.year-b.year)
 const place=ident.origin||ident.region||ident.clan||'quê cũ'
 const event=x.clan_history?.major_events?.[0]||history.at(-1)?.event||'vụ mất tích'
 const relic=x.cultivation_path?.heritage?.[0]||x.knowledge_database?.[0]||'bản ghi cũ'
 const fear=x.journal?.fears?.[0]||x.personality?.flaws?.[0]||'để lộ manh mối'
 const scenes=arc.map((a,i)=>{
  const goal=a.goal||(arc.length===1?goals[1]:goals[Math.round(i*2/(arc.length-1))])
  const clue=history[Math.max(0,history.length-arc.length+i)]
  const intro=[
   `Tại ${place}, ${ident.name} nhận được một trang chép tay. Bên lề có hai nét mực khác màu cùng đánh dấu một cái tên. ${friend} xin giữ bản gốc để đối chiếu.`,
   `Trong sổ cũ của ${ident.clan||place}, trang ghi về “${event}” đã bị khâu ngược. ${ident.name} tháo chỉ và tìm thấy dấu triện của ${friend} dưới đường khâu.`,
   `Một người của ${enemy} mang đến hai bản “${relic}”. Chỉ một bản có dấu nước hiện ra dưới ánh đèn. Người ấy đòi lấy lại bản kia trước canh ba.`,
   `Khi những người còn lại của ${ident.clan||place} tề tựu, ${ident.name} đặt hai bản lời khai lên bàn. ${friend} xin đọc bản thiếu chữ ký trước.`
  ][i%4]
  const conflict=a.conflict||[`${enemy} cũng đang tìm bản gốc. Giao bản chép cho ai giữ?`,`Nếu hỏi thẳng, ${friend} có thể mất chỗ đứng. Nếu im lặng, ai sẽ làm chứng?`,`Giữ cả hai bản sẽ khiến cuộc trao đổi đổ vỡ. Có nên tin ${friend}?`,`Điều ${ident.name} sợ nhất là ${fear}. Công khai lời khai hay giữ kín nguồn tin?`][i%4]
  const next=arc[i+1]?.id||'END'
  return {...a,goal,scene:a.scene||intro,conflict,reference:clue||null,
   ally_text:a.ally_text||['Nhờ đối chiếu nét mực','Cùng kiểm tra dấu triện','Nhờ giữ bản có dấu nước','Mời nhân chứng lên tiếng'][i%4],
   solo_text:a.solo_text||['Tự lần theo người chép','Lần theo thợ đóng sách','Sao lại cả hai bản','Niêm phong lời khai'][i%4],
   ally_result:a.ally_result||`${friend} nhận lời làm chứng. Tin về cuộc gặp cũng đến tai ${enemy}.`,
   solo_result:a.solo_result||`${ident.name} giữ được bí mật về nguồn tin, nhưng ${friend} rút lời bảo chứng.`,
   ally_next:a.ally_next||next,solo_next:a.solo_next||next}
 })
 const rep=sim.reputation??Math.min(100,Math.max(-100,x.reputation.global??0))
 check(Number.isInteger(rep)&&Math.abs(rep)<=100,'Danh vọng thử từ -100 đến 100')
 check(Array.isArray(sim.quests??[])&&(sim.quests||[]).every(k=>typeof k==='string'&&id.test(k)),'Mã nhiệm vụ thử không hợp lệ')
 const world={reputation:rep,quests:new Set([...(x.quest_progress||[]).filter(t=>t.status==='completed').map(t=>t.id),...sim.quests||[]])}
 const index=new Map(scenes.map(a=>[a.id,a]))
 let at=scenes.find(a=>a.status==='active')||scenes.find(a=>a.status==='locked')
 const log=[]
 let trust=ally?.score??0
 const choices=sim.choices||[]
 check(Array.isArray(choices)&&choices.length<=arc.length,'Lịch sử lựa chọn không hợp lệ')
 for(const branch of choices){
  check(at&&['ally','solo'].includes(branch),'Nhánh không hợp lệ')
  check(!at.quest_id||world.quests.has(at.quest_id),'Chưa hoàn thành '+at.quest_id)
  trust=Math.min(100,Math.max(-100,trust+(branch==='ally'?5:-3)))
  log.push({id:at.id,choice:at[branch+'_text'],result:at[branch+'_result'],trust})
  at=index.get(at[branch+'_next'])
 }
 const visible=unlocked(x,world)
 const blocked=at?.quest_id&&!world.quests.has(at.quest_id)?at.quest_id:null
 const player={name:ident.name,chapter:at?{id:at.id,name:at.name,goal:at.goal,scene:at.scene,conflict:at.conflict,choices:blocked?[]:[at.ally_text,at.solo_text]}:null,blocked,log,revealed:visible?x.narrative?.secrets||[]:[]}
 return {facts:x,scenes,player,ally:label(ally),unlocked:visible,unresolved:rels.filter(r=>!r.target_id).map(r=>r.name)}
}
module.exports={clean,facts,build,layers,sample}
