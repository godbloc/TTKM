'use strict'
const atlas=require('../atlas.cjs'), lang=require('./index.cjs'), dict=require('../../../data/language/chi-dia.json')
const lex=require('../../../data/language/lexicon.json'), {createHash}=require('node:crypto')
const modes={...Object.fromEntries(Object.entries(lex.domains).map(([k,v])=>[k,v.label])),HISTORY:'Tích lịch',BIO:'Tiểu sử',CLAN:'Gia sử',SCENE:'Cảnh truyện',CONFLICT:'Mâu thuẫn',QUEST:'Manh mối',DIALOGUE:'Lời thoại',VONG:'Vọng',CHAN:'Chân',RESULT:'Kết quả',TITLE:'Tên chương',LORE:'Lai lịch vật phẩm'}
const styles=['Ký sự','Thi vị','Bình dị']
function catalog(db){
 const {places,estates,sects,sites}=atlas.data
 return {modes,styles,groups:dict.groups,types:lex.types,places:places.map(({id,name,region,element,estate,theme,info})=>({id,name,region,element,estate,theme,info})),estates:estates.map(({region,names})=>({region,names})),sects:sects.map(x=>x.name),sites:[...sites,...atlas.extra(db)].map(({place,name,kind})=>({place,name,kind}))}
}
function suggest(db,v){
 const {mode='PLACE',placeId,kind='Trấn',seed='1',style=styles[0],subject='',topic='',typeId='1',surnameId=''}=v
 const cat=catalog(db), t=placeId?cat.places.find(x=>x.id===placeId):cat.places[0]
 if(!t||!Object.hasOwn(modes,mode)||!styles.includes(style)||!Object.values(dict.groups).flat().includes(kind)||!Object.hasOwn(lex.types,typeId)||![seed,subject,topic,surnameId].every(x=>typeof x==='string'&&x.length<=100))throw Error('Kiểm tra lại thể loại, địa danh và từ khóa ALE')
 const [regionId,a,b,...images]=dict.regions[t.element]
 const used=new Set([...cat.places,...cat.sites].map(x=>x.name).concat(cat.sects,cat.estates.flatMap(x=>x.names)))
 const suggestions=[]
 for(let i=0;i<80&&suggestions.length<3;i++){
  const key=JSON.stringify([seed,t.id,i])
  const pick=(list,k)=>list[createHash('sha256').update(key+k).digest().readUInt32LE()%list.length]
  const root=pick(a.split(' '),'a')+' '+pick(b.split(' '),'b')
  const site=kind==='Di tích'?'Di tích '+root:root+' '+kind
  const offset=createHash('sha256').update(JSON.stringify([seed,t.id])).digest()[0]
  const [token,belief,fact,witness]=dict.threads[(offset+i)%dict.threads.length]
  const item=topic.trim()||token,who=subject.trim()||'người lữ khách',loc=t.name
  const opening=style==='Thi vị'?'Chiều xuống, '+pick(images,'image')+'. ':style==='Ký sự'?'Trích địa chí '+loc+'. ':''
  const address=style==='Bình dị'?'Bác':style==='Thi vị'?'Quân tử':'Các hạ'
  let name='', text=''
  if(mode==='PLACE')name=site
  else if(mode==='CHARACTER')name=lang.identity.generate({regionId,surnameId,seed:createHash('sha256').update(key).digest('hex')}).name
  else if(mode==='TITLE')name=pick(['Chuyện cũ ở ','Đêm trở lại ','Bóng người qua ','Lời hẹn tại ','Một đêm ở '],'title')+loc
  else if(Object.hasOwn(lex.domains,mode))name=lang.nameEntity({domain:mode,typeId,element:t.element,seed:createHash('sha256').update(key).digest('hex')}).name
  if(name&&used.has(name))continue
  const person=mode==='CHARACTER'?name:who
  const lines={
   LORE:(subject.trim()||'Vật này')+' vốn thuộc về '+witness+' ở '+loc+'. Trong lớp lót của chiếc hộp đựng nó, người ta tìm thấy '+item+'.',
   HISTORY:(subject.trim()||site)+' từng là nơi cất giữ '+item+'. Sau một đêm, chỉ '+witness+' còn biết vật ấy đã về tay ai.',
   BIO:person+' từng theo '+witness+' học chữ ở '+loc+'. Đến ngày từ biệt, người thầy chỉ trao lại '+item+'.',
   CLAN:'Gia phả '+(subject.trim()||'bản tộc')+' chép rằng tổ tiên từng gửi '+item+' ở '+loc+'. Đến đời thứ ba mới có người về tìm.',
   SCENE:'Khi '+who+' vừa tới '+loc+', '+witness+' đã đứng đợi, trong tay là '+item+'.',
   CONFLICT:'Lời đồn rằng '+belief+', vậy mà '+fact+'.',
   QUEST:'Hãy thử hỏi '+witness+' ở '+loc+' về '+item+'. Vì sao '+fact+'?',
   DIALOGUE:'“'+address+' có nhận ra '+item+' này chăng? Người ta bảo '+belief+'. Vậy cớ sao '+fact+'?”',
   VONG:'Tin lời đồn rằng '+belief+', bỏ qua dấu vết trên '+item+'.',CHAN:'Đối chiếu lời kể của '+witness+' với dấu vết còn lại. Quả nhiên, '+fact+'.',
   RESULT:'Sau khi đối chứng, '+witness+' bằng lòng kể lại lai lịch của '+item+'.'
  }
  const body=(lines[mode==='CHARACTER'?'BIO':mode]|| (mode==='PLACE'?name+' nằm trong địa phận '+loc+'. Nơi đây còn truyền câu chuyện về '+item+'.':'Ở '+loc+', lần đầu người ta nghe đến '+name+' là khi '+witness+' mang về '+item+'.'))
  text=mode==='DIALOGUE'?body:opening+body
  if(suggestions.some(x=>name?x.name===name:x.text===text))continue
  if(name)used.add(name)
  suggestions.push({name,text,thread:(offset+i)%dict.threads.length+1})
 }
 return {placeId:t.id,mode,seed,suggestions}
}
module.exports={catalog,suggest}
