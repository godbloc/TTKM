;(()=>{
 const by=id=>document.getElementById(id),val=id=>by(id)?.value||''
 let last={}
 function open(target,mode,extra={}){
  if(!target||target.disabled||target.readOnly)return
  const box=document.createElement('dialog'),frame=document.createElement('iframe'),close=document.createElement('button')
  const atlas=target.form?.id==='add'
  const params=new URLSearchParams({mode,thread:last.thread||'',typeId:val('type'),kind:atlas?val('kind'):'',placeId:(atlas?val('parent'):val('locationId')||val('placeId'))||last.place||'',seed:last.seed||'1',topic:last.topic||'',subject:mode==='CLAN'?val('clan'):(atlas||by('biography')||by('suggestNames'))&&target.id!=='name'?val('name'):'',surnameId:val('surnameId'),...extra})
  box.style='width:min(1060px,96vw);background:#132522;border:1px solid #937950;border-radius:16px;padding:10px'
  close.textContent='Đóng ×';close.onclick=()=>box.close()
  frame.title='Xưởng ALE';frame.style='width:100%;height:78vh;border:0;display:block';frame.src='/ale/?'+params
  box.append(close,frame);document.body.append(box)
  function receive(e){
   if(e.origin!==location.origin||e.source!==frame.contentWindow||typeof e.data?.ale!=='string')return
   if(target.disabled||target.readOnly||!target.isConnected)return box.close()
   const value=e.data.ale
   if(target.maxLength>0&&value.length>target.maxLength)return alert('Nội dung vượt giới hạn của ô này.')
   if(target.value.trim()&&!confirm('Thay nội dung hiện tại bằng phương án đã chọn?'))return
   last=e.data;target.value=value
   for(const type of ['input','change'])target.dispatchEvent(new Event(type,{bubbles:true}))
   box.close()
  }
  window.addEventListener('message',receive)
  box.onclose=()=>{window.removeEventListener('message',receive);box.remove();target.focus()}
  box.showModal()
 }
 window.TTKM_ALE={open,suggest:async v=>{const r=await fetch('/api/language/ale',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)}),j=await r.json();if(!r.ok)throw Error(j.error);return j.suggestions}}
 const b=document.createElement('button')
 b.type='button';b.textContent='✦ ALE · Tạo tác';b.style='position:fixed;z-index:9999;background:#174438;color:#ffe0a3;border:1px solid #cfb279;padding:7px;border-radius:9px;cursor:pointer'
 let active
 function hide(){b.remove()}
 document.addEventListener('focusin',e=>{
  if(e.target===b)return
  hide()
  if(!e.target.matches('input[data-ale],textarea[data-ale]')||e.target.readOnly)return
  active=e.target;document.body.append(b)
  const r=active.getBoundingClientRect()
  b.style.left=Math.max(4,Math.min(innerWidth-b.offsetWidth-5,r.right-b.offsetWidth))+'px'
  b.style.top=Math.max(2,Math.min(innerHeight-b.offsetHeight-4,r.top>50?r.top-b.offsetHeight:r.bottom))+'px'
 })
 b.onclick=()=>{hide();open(active,active.dataset.ale==='ITEM'&&val('category')==='WEAPON'?'WEAPON':active.dataset.ale)}
 window.addEventListener('scroll',hide,true)
})()
