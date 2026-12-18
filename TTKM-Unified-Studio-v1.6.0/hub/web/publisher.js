'use strict';
(()=>{
 let current=null,data=null,busy=false,loaded=false,loading=false,selection=new Map();
 const el=(tag,t,cls='')=>{const x=document.createElement(tag);x.textContent=t;x.className=cls;return x},message=(t,bad=false)=>{const x=$('moduleMessage');x.textContent=t;x.className=bad?'notice bad':'hint'};
 const blocked=()=>busy||loading||!current?.ready||current.runtimeBusy||current.shutting||stopped;
 const post=async(a,body)=>{const r=await fetch('/api/modules/'+a,{method:'POST',headers:{'Content-Type':'application/json','X-TTKM-Session':current.token},body:JSON.stringify(body||{})});const v=await r.json();if(!r.ok)throw Error(v.error||'Module operation failed');return v};
 function controls(){for(const id of ['moduleImport','moduleRefresh','moduleSync'])$(id).disabled=blocked();for(const b of $('moduleList').querySelectorAll('button,select'))b.disabled=blocked()||b.dataset.unavailable==='yes'}
 function apply(v){data=v.data;loaded=true;$('moduleRoot').textContent='Kho package: '+data.root;render();if(v.warning)message('DDS cần kiểm tra: '+v.warning,true)}
 function button(label,fn,off=false){const b=el('button',label);b.dataset.unavailable=off?'yes':'no';b.onclick=fn;return b}
 function render(){const host=$('moduleList');host.replaceChildren();for(const m of data?.items||[]){
  const row=el('div','','module-row'),info=el('div',''),act=el('div','','module-actions'),sel=el('select','');sel.setAttribute('aria-label',m.title+' release');
  info.append(el('div',m.title,'module-title'),el('small',m.id+' · '+(m.active?'Active '+m.active:'Disabled / fallback')),el('small',m.releases.length+' phiên bản cài đặt'));
  for(const r of m.releases){const o=el('option',r.release+(r.compatible?'':' · Không tương thích'));o.value=r.release;o.disabled=!r.compatible;sel.append(o)}
  sel.value=selection.get(m.id)||m.active||m.releases.find(r=>r.compatible)?.release||'';if(!sel.value)sel.value=m.releases.find(r=>r.compatible)?.release||'';sel.onchange=()=>{selection.set(m.id,sel.value);render()};
  const release=sel.value;act.append(sel,
    button('Activate',()=>operate('activate',{id:m.id,release},'Kích hoạt '+m.title+' '+release+'? Lưu các draft đang mở trước, sau đó mở lại module.'),!release||m.active===release),
    button('Disable',()=>operate('disable',{id:m.id},'Vô hiệu hóa module? World Runtime không bị dừng.'),!m.active),
    button('Rollback',()=>operate('rollback',{id:m.id},'Quay lại lựa chọn phiên bản trước?'),!data.history.some(h=>h.id===m.id&&h.to===m.active&&h.from!==h.to)),
    button('Export',()=>exportFile(m.id,release),!release));
  if(m.active&&current?.services.platform.state==='ready'){const a=el('a','Open ↗');a.href=current.services.platform.url+'modules/'+encodeURIComponent(m.id)+'/';a.target='_blank';a.rel='noopener';act.append(a)}
  row.append(info,act);host.append(row);
 }if(!data?.items?.length)host.append(el('p','Chưa có module.'));controls()}
 async function refresh(){if(loading||busy||!current?.ready)return;loading=true;controls();try{apply(await post('list',{}));}catch(e){message(e.message,true)}finally{loading=false;controls()}}
 async function operate(a,p,prompt){if(blocked()||(prompt&&!confirm(prompt)))return;busy=true;controls();message('Đang xử lý '+a+'…');try{const v=await post(a,p);apply(v);message(v.warning?'Đã cập nhật registry; DDS: '+v.warning:'Đã cập nhật module. Mở lại trang module để dùng phiên bản active.',!!v.warning)}catch(e){message(e.message,true)}finally{busy=false;controls()}}
 async function importFile(file){if(!file||blocked())return;if(!file.name.toLowerCase().endsWith('.ttkm-module.zip'))return message('Chọn gói .ttkm-module.zip',true);if(file.size>16*1024*1024)return message('Gói vượt 16 MiB',true);if(!confirm('Chỉ cài frontend từ nguồn tin cậy. Package có thể gọi API Platform. Import '+file.name+'?'))return;busy=true;controls();message('Kiểm tra ZIP, SDK contract và SHA-256…');
  try{const r=await fetch('/api/modules/import',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-TTKM-Session':current.token,'X-TTKM-Trusted':'yes'},body:file}),v=await r.json();if(!r.ok)throw Error(v.error);selection.set(v.result.id,v.result.release);apply(v);message('Đã cài '+v.result.id+' '+v.result.release+'; chọn Activate để dùng.'+(v.warning?' DDS: '+v.warning:''),!!v.warning)}catch(e){message(e.message,true)}finally{busy=false;controls()}
 }
 async function exportFile(id,release){if(blocked())return;try{const r=await fetch('/api/modules/export',{method:'POST',headers:{'Content-Type':'application/json','X-TTKM-Session':current.token},body:JSON.stringify({id,release})});if(!r.ok){const v=await r.json();throw Error(v.error)}const url=URL.createObjectURL(await r.blob()),a=document.createElement('a');a.href=url;a.download=id+'-'+release+'.ttkm-module.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){message(e.message,true)}}
 $('moduleRefresh').onclick=refresh;$('moduleImport').onclick=()=>$('moduleFile').click();$('moduleFile').onchange=()=>{const f=$('moduleFile').files[0];$('moduleFile').value='';importFile(f)};$('moduleSync').onclick=()=>operate('sync',{},null);
 window.TTKMPublisher={onState(s){const prior=current?.services.platform.state;current=s;if(!loaded&&s.ready&&!loading)refresh();else if(prior!==s.services.platform.state&&data)render();controls()}};
 if(state)window.TTKMPublisher.onState(state);
})();
