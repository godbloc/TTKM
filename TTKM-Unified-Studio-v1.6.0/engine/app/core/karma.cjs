'use strict'
const {cells}=require('./assets/population.cjs')
const rules=require('../../data/karma/rules.json'),sample=require('../../data/karma/sample.json')
const {createHash}=require('node:crypto')
const hash=s=>createHash('sha256').update(s).digest('hex')
const round=x=>Math.round(x*100)/100
function check(ok,msg){if(!ok)throw Error(msg)}
function num(x,min,max,label){check(Number.isInteger(x)&&x>=min&&x<=max,label+' cần số nguyên '+min+'–'+max)}
function board(b){check(typeof b==='string'&&/^[1-9]{16}$/.test(b),'Tiên Bàn cần 16 số từ 1 đến 9');return b}
function pair(a,b){
 board(a);board(b)
 const matrix=Array.from(a,(v,i)=>1+(+v+ +b[i]-2)%9)
 const words=cells.map(c=>c.map(i=>matrix[i]).join(''))
 const scores=Array.from({length:9},(_,i)=>{
  const count=matrix.filter(v=>v===i+1).length
  const repeats=words.filter(w=>w===String(i+1).repeat(4)).length
  return {count,repeats,score:Math.min(100,5*count+10*repeats)}
 })
 return {matrix,words,scores}
}
const zero=()=>Array(7).fill(0)
function readThread(t,day){
 const scores=t.scores.map((v,i)=>v*2**(-Math.max(0,day-t.last[i]-rules.refresh[i])/rules.halfLife[i]))
 const max=Math.max(...scores)
 return {scores,weight:max/100,color:scores.indexOf(max)+2}
}
function validate(s){
 num(s.day,0,1000000,'Ngày');num(s.until,s.day+1,s.day+36500,'Ngày kết thúc');num(s.capacity,1,512,'Sức chứa')
 const ids=new Set(),A=new Map(),B=new Map(),edges=new Set()
 for(const [arr,map,max] of [[s.actors,A,64],[s.anchors,B,40]]){
  check(Array.isArray(arr)&&arr.length>0&&arr.length<=max,'Cần từ 1 đến '+max+' mục')
  for(const p of arr){
   check(typeof p.id==='string'&&/^[\w.:-]{1,130}$/.test(p.id)&&!ids.has(p.id),'Mã trống hoặc trùng · '+p.id)
   check(typeof p.name==='string'&&p.name.trim()&&p.name.length<=160,'Thiếu tên')
   ids.add(p.id);map.set(p.id,p)
   for(const k of ['x','y'])num(p[k],0,100,k)
   if(map===A){board(p.board);num(p.speed,1,100,'Tốc độ');num(p.will,0,100,'Định lực')}
   else{
    check(['Nhân','Vật','Địa'].includes(p.kind)&&Object.hasOwn(rules.actions,p.action),'Loại tâm hoặc hành động không hợp lệ')
    num(p.start,0,1100000,'Bắt đầu');num(p.peak,p.start,1100000,'Đỉnh');num(p.end,p.peak,1100000,'Kết thúc');num(p.radius,1,1000,'Bán kính')
    if(p.kind==='Nhân')check(A.has(p.host),'Tâm Nhân cần mã chủ thể')
    if(p.board)board(p.board)
   }
  }
 }
 check(Array.isArray(s.links)&&s.links.length<=512,'Tối đa 512 động cơ')
 for(const l of s.links){
  const key=l.from+'>'+l.to
  check(A.has(l.from)&&B.has(l.to)&&!edges.has(key),'Liên kết sai hoặc trùng · '+key);edges.add(key)
  num(l.color,2,8,'Sắc')
  for(const k of ['bond','memory','focus','importance','context'])num(l[k],0,100,k)
  check(typeof l.reason==='string'&&l.reason.trim()&&l.reason.length<=250,'Cần lý do giao du')
 }
 return {A,B}
}
function run(input,prior=[],enabled=true){
 const s=structuredClone(input),{A,B}=validate(s),events=[],routes=[],rejected=[],archive=[]
 const active=new Map(),key=(a,b)=>a+'>'+b
 for(const t of prior)if(A.has(t.from)&&A.has(t.to))active.set(key(t.from,t.to),structuredClone(t))
 function prune(day){
  const groups=new Map()
  for(const [k,t] of active){
   const list=groups.get(t.from)||[]
   list.push({k,t,...readThread(t,day)});groups.set(t.from,list)
  }
  for(const list of groups.values()){
   list.sort((a,b)=>b.weight-a.weight||a.k.localeCompare(b.k))
   list.forEach(({k,t,weight},i)=>{
    if(weight<=5||i>=s.capacity){archive.push({...t,day,reason:weight<=5?'Phai nhạt':'Vượt sức chứa'});active.delete(k)}
   })
  }
 }
 prune(s.day)
 const pos=new Map(s.actors.map(a=>[a.id,{x:a.x,y:a.y,time:s.day}]))
 const done=new Set(),skipped=new Map()
 const locked=new Map()
 const proposals=[]
 if(s.auto===true){
  // Only known ties or a shared repeating destiny pattern can generate a visit.
  for(const a of s.actors){
   const possible=[]
   for(const p of s.anchors){
    if(p.end<s.day||s.links.some(l=>l.from===a.id&&l.to===p.id))continue
    const own=p.kind==='Nhân'&&p.host===a.id
    const t=p.kind==='Nhân'&&active.get(key(a.id,p.host))
    const v=t&&readThread(t,s.day)
    const b=p.kind==='Nhân'?A.get(p.host).board:p.board
    const colors=b&&!own?pair(a.board,b).scores.map((c,i)=>({...c,i:i+1})).slice(1,8).sort((x,y)=>y.score-x.score):[]
    const strong=colors[0]?.repeats>=2
    if(!own&&!strong&&!(v?.weight>=15))continue
    const color=own?6:v?.color||colors[0].i
    possible.push({from:a.id,to:p.id,color,bond:own?90:Math.round(v?.weight||0),memory:v?Math.round(v.weight):0,focus:own?90:65,importance:own?90:60,context:90,reason:own?'Giữ hẹn tại tâm Nhân':v?'Tơ Duyên cũ dẫn đường':'Cục đồng sắc lặp · cơ hội tương phùng'})
   }
   proposals.push(...possible.sort((a,b)=>b.bond-a.bond).slice(0,8))
  }
 }
 const motives=[...s.links,...proposals]
 let clock=s.day
 // Select the strongest feasible destination. Replan only after a rendezvous.
 function candidate(l){
  const a=A.get(l.from),p=B.get(l.to),v=pos.get(a.id)
  const dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy),travel=Math.ceil(d/a.speed)
  const earliest=Math.max(clock,v.time)+travel,arrival=Math.max(earliest,p.start)
  const meet=Math.max(arrival,p.peak),i=l.color-2
  const target=p.kind==='Nhân'?(p.host!==a.id&&A.get(p.host).board):p.board
  const D=target?pair(a.board,target).scores[l.color-1].score:0
  const t=active.get(key(a.id,p.host))
  const S=p.kind==='Nhân'&&t?readThread(t,Math.max(clock,v.time)).scores[i]/100:0
  const Q=.25*D+.25*S+.2*l.bond+.15*l.memory+.1*l.focus+.05*l.importance
  const kd=1/(1+(d/p.radius)**2),kt=Math.exp(-.5*((meet-p.peak)/Math.max(1,(p.end-p.start)/2))**2)
  const force=enabled?Q*kd*kt*l.context/100*(1-.008*a.will):0
  const why=meet>p.end?'Không kịp':meet>s.until?'Ngoài kỳ chạy':force<3?'Lực dưới 3':''
  return {from:a.id,to:p.id,reason:l.reason,color:l.color,x:v.x,y:v.y,tx:p.x,ty:p.y,depart:arrival-travel,arrival,meet,end:p.end,D,S:round(S),Q:Math.round(Q*100),force:round(force),vector:[round(force*dx/(d||1)),round(force*dy/(d||1)),0,p.peak-earliest],why}
 }
 // Each anchor has one session. Reserve one trip per actor before resolving the earliest session.
 while(true){
  const plans=new Map()
  for(const l of motives){
   if(done.has(l.to))continue
   if(locked.has(l.from)){plans.set(l.from,locked.get(l.from));continue}
   const c=candidate(l);skipped.set(key(l.from,l.to),c);const prev=plans.get(l.from)
   if(!c.why&&(!prev||c.force>prev.force||c.force===prev.force&&c.to<prev.to))plans.set(l.from,c)
  }
  if(!plans.size)break
  // Do not delay an earlier session behind later arrivals at another anchor.
  const ordered=[...new Set([...plans.values()].map(c=>c.to))].map(id=>({id,time:Math.max(...[...plans.values()].filter(c=>c.to===id).map(c=>c.meet))})).sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id))
  const target=B.get(ordered[0].id),at=ordered[0].time
  const visitors=[...plans.values()].filter(c=>c.to===target.id).sort((a,b)=>a.from.localeCompare(b.from))
  done.add(target.id);clock=at
  for(const c of plans.values())if(c.to!==target.id&&c.depart<=at)locked.set(c.from,c)
  for(const c of visitors){
   locked.delete(c.from)
   routes.push({...c,meet:at});pos.set(c.from,{x:c.tx,y:c.ty,time:at+1})
  }
  prune(at)
  const members=visitors.map(c=>c.from)
  if(members.length<2||target.kind==='Nhân'&&!members.includes(target.host))continue
  const id='EV_'+hash(JSON.stringify([target.id,at,members,target.action])).slice(0,20)
  const causes=new Set(),effects=[]
  for(const a of members){
   const others=members.filter(b=>b!==a).map(b=>({b,aff:pair(A.get(a).board,A.get(b).board)}))
   // Personal encounters are bounded even in a crowd.
   for(const {b,aff} of others.sort((x,y)=>Math.max(...y.aff.scores.map(t=>t.score))-Math.max(...x.aff.scores.map(t=>t.score))).slice(0,Math.min(8,s.capacity))){
    const k=key(a,b),t=active.get(k)||{from:a,to:b,scores:zero(),last:zero()}
    if(t.cause)causes.add(t.cause)
    const now=readThread(t,at),gain=rules.actions[target.action]
    const motive=visitors.find(c=>c.from===a)
    gain.forEach((v,i)=>{
     if(!v)return
     const factor=(.75+.0075*aff.scores[i+1].score)*(motive.color===i+2?1.15:1)
     t.scores[i]=Math.round(Math.min(10000,now.scores[i]+v*factor*(1-now.scores[i]/10000)))
     t.last[i]=at
    })
    t.cause=id;active.set(k,t)
    const after=readThread(t,at)
    effects.push({from:a,to:b,color:after.color,before:round(now.weight),after:round(after.weight)})
   }
  }
  prune(at)
  events.push({id,day:at,anchor:target.id,place:target.name,action:target.action,members,causes:[...causes],effects})
 }
 for(const l of motives)if(!routes.some(r=>r.from===l.from&&r.to===l.to)){
  const c=skipped.get(key(l.from,l.to));rejected.push({...c,why:c.why||'Đã ưu tiên điểm khác'})
 }
 prune(s.until)
 const threads=[...active.values()].map(t=>{
  const v=readThread(t,s.until)
  return {...t,weight:round(v.weight),color:v.color,current:v.scores.map(Math.round)}
 }).sort((a,b)=>b.weight-a.weight)
 const hot=[]
 for(const a of A.keys())hot.push(...threads.filter(t=>t.from===a&&t.weight>=15).slice(0,8))
 return {proposals,routes,rejected,events,threads,hot,archive,positions:Object.fromEntries(pos)}
}
module.exports={rules,sample,pair,readThread,run,validate}
