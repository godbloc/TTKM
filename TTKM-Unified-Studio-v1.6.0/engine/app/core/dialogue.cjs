'use strict'
const intents=require('../../data/dialogue/intents.json')
const {sample}=require('./narrative.cjs'),store=require('./karma-store.cjs')
require('../../packages/engine/algorithms/dao/registry.js')
const trials=globalThis.TB_DAO_QUESTS
const clean=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim()
const names={an:'Tô A Ninh',shop:'Trần Vạn Kim',lan:'Lận Thuần Tường'}
function catalog(db){
 const list=require('./npc-registry.cjs').registry(db).npcs
 return [{id:'sample',name:sample.name+' · mẫu'},...list.map(t=>({id:t.id,name:t.name}))]
}
function context(db,v){
 const npc=v.person==='sample'||!v.person?sample:require('./npc-registry.cjs').registry(db).npcs.find(t=>t.id===v.person)
 if(!npc)throw Error('Hồ sơ không tồn tại')
 const year=+(npc.epic?.identity?.as_of||'9999').slice(0,4)
 const past=(npc.epic?.timeline||[]).filter(e=>e.year<=year).map(e=>({year:e.year,text:e.event}))
 const run=v.run?store.load(db,Number(v.run)):null
 if(v.run&&!run)throw Error('Không tìm thấy lượt Thiên Cơ Đồ')
 const encounters=[]
 if(run)for(const e of run.out.events){
  const id=e.members.includes(npc.id)?npc.id:npc===sample?'lan':null
  if(!e.members.includes(id))continue
  const people=e.members.filter(k=>k!==id).map(k=>run.scenario.actors.find(a=>a.id===k)?.name||k)
  encounters.push({id:e.id,text:'Ngày '+e.day+', tại '+e.place+', ta đã gặp '+people.join(', ')+'. Việc hôm ấy là '+e.action.toLowerCase()+'.'})
 }
 return {npc,past,encounters}
}
function play(db,v){
 const {npc,past,encounters}=context(db,v)
 const steps=v.steps||[],trust=v.trust??35,budget=v.budget??18
 if(!Array.isArray(steps)||steps.length>240||!Number.isInteger(trust)||trust<0||trust>100||!Number.isInteger(budget)||budget<0||budget>1000)throw Error('Tối đa 240 lượt, tín 0–100 và bạc 0–1000')
 const actors={...names,guest:npc.name},flags=new Set(),events=[],lines=[],threads={}
 for(const k in actors)threads[k]={tin:trust,an:0,than:0,loi:0}
 const s={day:1,at:'an',money:budget,gap:12,promise:'Chưa hứa',outcome:'Đang thiếu bạc',debt:0,topic:'gap',cursor:0,enc:0}
 const say=(who,text)=>lines.push({day:s.day,who:actors[who]||who,text})
 const npcSay=t=>{
  const voice=threads[s.at].tin>=70?'thân tình':threads[s.at].tin<25?'dè dặt':'điềm tĩnh'
  say(s.at,t);lines.at(-1).voice=voice
 }
 const change=(who,field,n)=>threads[who][field]=Math.max(0,Math.min(100,threads[who][field]+n))
 const has=k=>flags.has(k)
 function event(key,text,parents=[]){
  const id='E'+(events.length+1)
  const causes=parents.map(k=>events.findLast(e=>e.key===k)?.id).filter(Boolean)
  events.push({id,day:s.day,key,text,causes});flags.add(key)
 }
 event('gap','A Ninh có 8 lượng trong khoản cần trả 20 lượng.')
 say('an','Khách quan có muốn xem ngọc không? Ta cần đóng tiền ở quầy thuốc trước ngày mai. Mẫu thân vẫn chưa biết ta đem ngọc ra đây.')
 const due=()=>s.promise==='Đang giữ'
 const pending=()=>has('cong')&&!has('joint')
 function settle(key,text,parents){
  s.gap=0;s.outcome=text;event('settled',text,[key,...parents])
  if(due()){
   if(['pay','hanh','joint'].includes(key)){
    s.promise='Đã giữ';event('kept','Khoản đã hứa được thanh toán đúng hạn.',['ung','settled'])
    if(key!=='hanh')change('an','tin',22)
   }else{s.promise='Đã hết nhu cầu';event('release','Khoản phải lo đã được người khác xử lý.',['ung','settled'])}
  }
  if(has('dich')&&key==='sold')event('expired','Thỏa thuận đổi tin hết hiệu lực.',['dich','sold'])
  if(has('dich')&&['pay','hanh','joint'].includes(key))event('owed','A Ninh còn lời hẹn kể chuyện ngọc.',['dich','settled'])
 }
 function tick(){
  s.day++
  if(pending()){
   event('joint','A Ninh bán đủ phần mình ở sạp.',['cong']);settle('joint','Hai người đã góp đủ tiền.',[])
   change('an','than',25);change('an','tin',12)
  }
  if(s.day===4&&due()){
   event('broken','Hết ngày thứ ba, lời hứa chưa được thực hiện.',['ung']);s.promise='Thất hứa';change('an','tin',-30)
  }
  if(s.day===5&&s.gap){
   event('sold','A Ninh tự bán ngọc cho Trần Vạn Kim.',['gap','broken','xa'])
   settle('sold','A Ninh đã bán ngọc để thanh toán.',[])
  }
  if(s.day===7&&s.debt){event('late','Bảo lãnh quá hạn.',['credit']);change('shop','tin',-25)}
 }
 function report(){
  if(s.gap)return (has('broken')?'Ta đợi hết ba ngày mà chẳng thấy người. ':'')+'Ta vẫn còn thiếu '+s.gap+' lượng.'
  if(has('hanh'))return 'Quầy thuốc bảo có người đã trả thay. Ta chẳng biết nên cảm ơn ai.'
  if(has('sold'))return 'Ta đã bán ngọc cho ông Trần. Mẫu thân cứ hỏi ta cất nó ở đâu.'
  if(has('credit'))return s.debt?'Ông Trần đã cho ghi sổ. Ta vẫn lo khoản bảo lãnh ấy.':'Sổ nợ đã khép lại rồi.'
  return has('joint')?'Hôm cùng mở sạp, ta bán vừa đủ phần còn lại.':'Ta nhận được biên lai rồi. Cảm ơn người.'
 }
 const known=()=>events.filter(e=>({
  an:['gap','ung','tri','van','dich','cong','uy','xa','joint','kept','broken','sold','story','permission','pay','credit','repay'],
  shop:['gap','pay','hanh','credit','refuse','repay','late','sold'],
  lan:['share','intro','silent','betray'],guest:[]
 })[s.at].includes(e.key)&&!(s.at==='an'&&has('hanh')&&e.key==='kept')).map(e=>({...e,causes:[]}))
 function retell(){
  const facts=known()
  const speech={
   an:{gap:'ta có tám lượng, còn thiếu mười hai',ung:'người hẹn lo phần thiếu trước khi hết ngày thứ ba',tri:'người nói sẽ để ý',van:'ta cho người biết ông Trần giữ sổ',dich:'ta nhận lời kể chuyện ngọc khi có biên lai',cong:'người góp sáu lượng mở sạp',uy:'người định xin cho ta ghi sổ',xa:'người bảo chưa thể giúp',joint:'ta bán đủ phần mình',broken:'ta chờ đến hết ngày thứ ba',sold:'ta đành bán ngọc cho ông Trần',story:'ta đã kể người nghe về chiếc ngọc của mẹ',permission:'ta đồng ý gặp người tìm ngọc',pay:'ta nhận được biên lai mang tên người',credit:'ông Trần cho ta ghi sổ',repay:'sổ nợ đã khép lại'},
   shop:{gap:'cô Tô còn thiếu mười hai lượng',pay:'người thanh toán và để lại tên',hanh:'người thanh toán, dặn ta giấu tên',credit:'ta nhận lời cho ghi nợ',refuse:'ta từ chối cho ghi nợ',repay:'người trả hết khoản bảo lãnh',late:'đã qua hạn mà chưa có tiền',sold:'ta mua ngọc của cô Tô'},
   lan:{share:'người kể ta nghe về dấu trăng',intro:'ta được giới thiệu với A Ninh',silent:'người muốn hỏi ý chủ nhân trước',betray:'người đã nói tên A Ninh khi chưa hỏi ý nàng'}
  }
  const pieces=facts.filter(e=>speech[s.at]?.[e.key]).slice(-4)
  if(!pieces.length)return 'Ta chỉ nhớ mình đang tìm một dấu trăng.'
  return (threads[s.at].tin<25?'Ta chỉ nói những gì chính ta biết. ':'')+pieces.map((e,i)=>(i&&e.day===pieces[i-1].day?'Cũng hôm ấy':'Ngày thứ '+e.day)+', '+speech[s.at][e.key]+'.').join(' ')
 }
 function choices(){
  const l=[],add=(...keys)=>l.push(...keys)
  if(s.at==='an'){
   if(s.gap&&!pending()){
    if(!due()&&!has('broken')&&!has('dich')&&s.day<=3)add('ung')
    if(!has('tri')&&!due()&&!has('dich'))add('tri')
    if(!has('dich')&&!has('story')&&!due()&&s.day<=3)add('dich')
    add('van')
    if(s.money>=6&&s.day<=2&&!has('dich'))add('cong')
    if(!has('uy')&&!has('dich')&&!due())add('uy')
    if(!has('xa')&&!due()&&!has('dich'))add('xa')
   }
   add('status','origin')
   if(has('story')&&!has('permission')&&!has('betray'))add('ask')
  }
  if(s.at==='shop'){
   if(s.gap&&!pending()){
    if(s.money>=s.gap){add('pay');if(!has('dich'))add('hanh')}
    if(has('uy')&&!has('refuse')&&!has('dich')&&!due()&&s.day<5)add('credit')
   }
   if(s.debt&&s.money>=s.debt)add('repay')
   add('origin')
  }
  if(s.at==='lan'){
   if(has('story')&&!has('share'))add('share')
   if(has('share')&&!has('intro')&&!has('betray')){
    if(has('permission'))add('intro')
    else {add('silent','betray')}
   }
   add('origin')
  }
  if(s.at==='guest'){if(!s.cursor)add('past');else add('next');if(encounters.length)add('meet')}
  else add('why','recall')
  if(has('settled')||has('broken')||has('silent'))add('reflect')
  return l
 }
 function visit(k){
  s.at=k;s.topic=k==='an'?'gap':k==='shop'?'ledger':k==='lan'?'jade':'past'
  npcSay(k==='an'?report():k==='shop'?(s.debt?'Khoản bảo lãnh của khách quan còn '+s.debt+' lượng.':s.gap?'Sổ của cô Tô còn thiếu '+s.gap+' lượng.':'Khoản của cô Tô đã thu xếp rồi.'):k==='lan'?(has('intro')?'Nhờ người giới thiệu, ta đã có hẹn với A Ninh.':'Ta tìm một miếng ngọc có khắc trăng khuyết.'):('Ta là '+npc.name+'. '+(npc.role?'Ta từng làm '+npc.role+'. ':'')+'Người muốn hỏi về quãng đời nào?'))
 }
 function step(k){
  if(k==='day'){const n=events.length;tick();say('Thời gian','Sang ngày '+s.day+'.');if(n!==events.length)visit(s.at);return}
  if(k.startsWith('go:')&&Object.hasOwn(actors,k.slice(3)))return visit(k.slice(3))
  if(!choices().includes(k))throw Error('Hành động chưa hợp lệ · '+k)
  say('Bạn',intents[k][1])
  const tell=t=>npcSay(t)
  switch(k){
   case 'ung':s.promise='Đang giữ';event(k,'Hứa lo 12 lượng đến hết ngày 3.',['gap']);tell('Ta sẽ đợi đến hết ngày thứ ba. Xin đừng để ta lỡ phiên chợ.');break
   case 'tri':event(k,'Ghi nhớ khoản thiếu, chưa nhận lời.',['gap']);tell('Vậy ta vẫn sẽ hỏi thêm ở chợ.');break
   case 'van':if(!has(k))event(k,'Xác minh khoản 20 lượng, đã có 8.',['gap']);tell('Ông Trần giữ sổ. Ta có 8 lượng trong số 20, còn thiếu '+s.gap+' lượng.');break
   case 'dich':event(k,'Đổi tiền thanh toán lấy lời kể về ngọc.',['gap']);change('an','loi',15);tell('Được. Khi thấy biên lai, ta sẽ kể. Nhưng xin giữ kín tên ta.');break
   case 'cong':s.money-=6;s.gap-=6;event(k,'Góp 6 lượng cùng mở sạp.',['gap']);tell('Phần còn lại để ta lo. Sáng mai lại đây xem sổ nhé.');break
   case 'uy':event(k,'Đề nghị xin ghi sổ, chưa được duyệt.',['gap']);tell('Người thử hỏi ông Trần xem. Ông ấy chỉ nhận bảo lãnh của khách quen.');break
   case 'xa':event(k,'Từ chối giúp, không tạo lời hứa.',['gap']);tell('Ta hiểu. Ta sẽ tìm người khác.');break
   case 'pay':case 'hanh':
    s.money-=s.gap;event(k,k==='hanh'?'Thanh toán ẩn danh.':'Thanh toán có ghi tên.',['gap','ung','dich','tri'])
    settle(k,'Quầy đã nhận đủ tiền.',[])
    if(k==='pay'){change('an','an',25);change('an','tin',12)}
    tell(k==='hanh'?'Ta sẽ để trống tên người nộp.':'Ta sẽ gửi biên lai có tên người cho cô Tô.');break
   case 'credit':
    if(threads.shop.tin<40){event('refuse','Chủ quầy từ chối bảo lãnh.',['uy']);tell('Ta chưa đủ quen biết để ghi sổ cho người.');break}
    s.debt=s.gap;event(k,'Chủ quầy chấp nhận bảo lãnh, hạn hết ngày 6.',['uy']);settle(k,'Được ghi sổ. Người chơi chịu trách nhiệm trả nợ.',[]);tell('Được. Xin trả trước ngày thứ bảy.');break
   case 'repay':s.money-=s.debt;s.debt=0;event(k,'Trả khoản bảo lãnh.',['credit','late']);change('shop','tin',has('late')?3:15);tell('Đã xóa nợ. Đây là biên lai của người.');break
   case 'status':s.topic='gap';tell(report());break
   case 'origin':
    s.topic='jade'
    if(s.at==='shop')tell(has('sold')?'Cô Tô bán cho ta. Ta chỉ biết trên ngọc có dấu trăng.':'Ta chưa cầm vật ấy, sao dám đoán?')
    else if(s.at==='lan')tell(has('share')?'Dấu ấy giống món đồ của mẹ ta. Phải xem tận mắt mới chắc được.':'Có nhiều miếng ngọc giống nhau. Người có thấy dấu gì đặc biệt không?')
    else if(has('story')||has('owed')||((!has('dich')||has('expired'))&&threads.an.tin>=50)){
     if(!has('story'))event('story','A Ninh kể về dấu trăng, xin giữ kín tên.',['owed','settled','gap'])
     tell('Ngọc có khắc trăng khuyết. Mẹ ta vẫn giữ từ thuở ta còn nhỏ. Ta không biết chủ cũ là ai. Xin đừng nói tên ta khi chưa hỏi ý.')
    }else tell(has('dich')&&!has('expired')?'Cho ta xem biên lai đã.':'Chuyện nhà ta… xin người đừng hỏi vội.')
    break
   case 'share':event(k,'Thuần Tường biết dấu trăng, chưa biết người giữ ngọc.',['story']);tell('Mẹ ta từng mang một miếng như vậy. Người kể chuyện ấy có bằng lòng gặp ta không?');break
   case 'ask':
    if(threads.an.tin>=40&&!has('broken')){event('permission','A Ninh đồng ý gặp.',['story']);tell('Được. Ta sẽ chờ ở chợ.')}
    else tell('Xin cứ để ta nghĩ thêm. Ta chưa sẵn lòng gặp người lạ.')
    break
   case 'intro':event(k,'Hai người có hẹn, chưa xác minh chủ ngọc.',['permission','share']);change('lan','tin',15);tell('Ta sẽ tới chợ. Nếu nàng đổi ý, ta cũng xin tôn trọng.');break
   case 'silent':if(!has(k))event(k,'Giữ kín nguồn tin.',['share']);tell('Ta hiểu. Nhờ người hỏi nàng giúp ta.');break
   case 'betray':event(k,'Đã tiết lộ tên khi chưa được phép. A Ninh chưa biết.',['share']);change('lan','tin',-10);tell('Ta nghe rồi. Nhưng nàng có muốn ta tìm đến không?');break
   case 'recall':tell(retell());break
   case 'why':tell(s.at==='shop'?(s.debt?'Vì người đã đứng tên bảo lãnh.':has('refuse')?'Ta chưa đủ tin để cho ghi nợ.':'Ta chỉ có thể nói theo sổ quầy.'):s.at==='lan'?'Đó là dấu vết ta còn nhớ về mẹ.':s.topic==='jade'?'Đó là chuyện riêng của mẫu thân.':s.gap?'Vì tiền dành dụm của ta chưa đủ trả ở quầy.':report());break
   case 'past':case 'next':{
    const m=past[s.cursor]
    tell(m?'Năm '+m.year+', ta nhớ việc này. '+m.text:'Ta chưa có thêm chuyện nào để kể.')
    if(m)s.cursor++;break}
   case 'meet':tell(encounters[s.enc++%encounters.length].text);break
   case 'reflect':say('Tâm niệm',has('betray')?'Ta đã kể tên người khác khi chưa được phép. Ta muốn tìm sự thật hay muốn tỏ ra mình biết?':has('broken')?'Trả muộn có xóa được những ngày người khác đã chờ ta?':has('hanh')?'Nếu nàng chẳng bao giờ biết tên ta, ta có còn muốn giúp?':'Điều ta muốn giữ là lời hứa, món lợi hay lòng tin của người khác?')
  }
 }
 for(const k of steps){if(typeof k!=='string'||k.length>32)throw Error('Sai mã');step(k)}
 const options=choices().map(k=>({id:k,label:intents[k][0],text:intents[k][1]}))
 const q=clean(v.query||'').slice(0,200)
 const memories=known()
 const patterns=[['ke lai|xay ra','recall'],['bao nhieu|giu so|thieu may','van'],['doi lai','dich'],['ngoc|di vat','origin'],['vi sao|tai sao','why'],['sau do|ke tiep','next'],['gap ai|hoi tu','meet'],['nam xua|qua khu|kinh lich','past'],['me co|mau than|the nao','status'],['xin hua|ta hua|nhan loi','ung'],['giu kin','silent'],['tra no','repay'],['doi lai','dich'],['an danh|giau ten','hanh'],['bao lanh','credit'],['nho nguoi|ghi no','uy'],['cung','cong'],['luu y|de y','tri'],['tu choi|khong giup','xa'],['thanh toan','pay']]
 const match=patterns.find(([re,k])=>new RegExp(re).test(q)&&options.some(o=>o.id===k))
 const trial=trials[(has('ung')||has('credit')||has('story'))?23:20]
 return {actors,s,threads,memories,events,lines,options,suggestion:match?.[1],encounterCount:encounters.length,trial:{name:trial.name,vong:trial.vong,chan:trial.chan},hint:s.at==='guest'?'Hỏi năm xưa hoặc hỏi về cuộc gặp trong lượt Lab.':has('intro')?'Đã có hẹn. Chủ nhân thật của ngọc vẫn cần được xác minh.':has('betray')?'Lời đã nói. A Ninh chưa chứng kiến cuộc trò chuyện.':has('permission')?'Có thể giới thiệu A Ninh với Thuần Tường.':has('share')?'Hỏi A Ninh trước khi tiết lộ tên.':has('story')?'Thuần Tường đang tìm dấu trăng khuyết.':s.gap?pending()?'Đợi sang ngày để kiểm tra sổ.':'Có thể đến gặp chủ quầy, kể cả khi chưa nhận lời.':'Hỏi A Ninh về ngọc hoặc chiêm nghiệm.'}
}
module.exports={play,catalog}
