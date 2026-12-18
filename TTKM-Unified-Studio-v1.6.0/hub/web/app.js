'use strict';
const $=id=>document.getElementById(id),E=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const labels={ready:'Sẵn sàng',starting:'Khởi động',building:'Đang build',stopping:'Đang dừng',stopped:'Đã dừng',error:'Lỗi',unreachable:'Mất kết nối',idle:'Chờ build',published:'Đã cập nhật',unchanged:'Không đổi',failed:'Build lỗi'};
const description={world:'Application server độc lập: World Clock, Entity, Event Queue, SQLite persistence và Client.',sdk:'Workspace, Simulator và SDK Function Registry.',platform:'Node Editor, graph compiler, game content và media.',dds:'Đọc, kiểm tra, truy xuất và xuất tri thức cho AI.',bridge:'Trích Registry runtime thành snapshot khai báo.'};
let state=null,loading=false,actionBusy=false,lastError=false,stopped=false,pathsInitialized=false,lastJobId=null,lastJobState=null;
let repoLoaded=false,repoLoading=false,repoData=null,selectedId=null;
function pill(s){return E('span','pill '+s,labels[s]||s||'—')}
function link(label,url,enabled){const a=E('a','btn'+(enabled?'':' disabled'),label);if(enabled){a.href=url;a.target='_blank';a.rel='noopener'}else a.setAttribute('aria-disabled','true');return a}
function field(label,value){const d=E('div','detail');d.append(E('small','',label),E('b','',String(value??'—')));return d}
function number(label,value){const d=E('div','metric');d.append(E('b','',String(value??'—')),E('small','',label));return d}
function toast(t,bad=false){const el=$('notice');el.textContent=t;el.className='notice'+(bad?' bad':'')}
async function action(name){
 if(actionBusy||!state||stopped)return;actionBusy=true;render(state);
 try{const r=await fetch('/api/action/'+name,{method:'POST',headers:{'X-TTKM-Session':state.token}});let v=await r.json();if(!r.ok)throw Error(v.error||'Action failed');toast(name==='stop'?'Đang dừng các phân hệ. Chờ cửa sổ console kết thúc.':name==='build'?'Đã yêu cầu Build tài liệu.':name==='restart-runtime'?'Đang khởi động lại Engine/SDK, World và Platform.':name==='stop-world'?'World đã dừng, trạng thái commit được giữ.':name==='start-world'?'World đã khởi động.':name==='stop-platform'?'Platform đã dừng. World tiếp tục chạy.':name==='start-platform'?'Platform đã khởi động.':'Đã cập nhật chế độ tự đồng bộ.');if(name==='stop'){stopped=true;$('connection').textContent='Đang dừng';render(state)}}catch(e){toast(e.message,true)}finally{actionBusy=false;if(!stopped)await refresh()}
}
function render(s){
 const services=s.services,active=Object.values(services).filter(x=>x.state==='ready').length;
 $('connection').textContent=s.shutting||stopped?'Đang dừng':s.ready?'Đã kết nối':'Đang khởi động';$('connection').className='pill '+(s.ready&&!stopped?'ready':'starting');$('serviceCount').textContent=active+'/'+Object.keys(services).length+' phân hệ sẵn sàng';
 $('build').disabled=actionBusy||!s.ready||services.bridge.state==='building'||s.runtimeBusy||s.shutting||stopped;
 $('restart').disabled=actionBusy||!s.ready||!s.storageBinding||s.runtimeBusy||s.shutting||stopped;
 $('watch').disabled=actionBusy||!s.ready||s.shutting||stopped;$('watch').textContent='Tự động đồng bộ: '+(s.autoBuild?'BẬT':'TẮT');
 $('stop').disabled=actionBusy||s.runtimeBusy||s.shutting||stopped;
 const rn=$('restartNotice');rn.hidden=!s.restartRequired&&s.catalogMatch!==false;
 rn.textContent='Mã nguồn đã thay đổi hoặc contract đang chạy khác tài liệu. Build DDS không nạp lại module đang chạy; hãy chọn Khởi động lại Runtime sau khi lưu công việc.';
 const cards=$('services');cards.replaceChildren();
 for(const [k,v] of Object.entries(services)){const c=E('article','card'),top=E('div','card-top');top.append(E('div','card-title',v.label),pill(v.state));c.append(top,E('p','',description[k]),E('small','',v.url||'Build từ Engine/SDK local'));const actions=E('div','card-actions');const isReady=v.state==='ready'&&!stopped;
  if(k==='sdk')actions.append(link('Engine Studio',v.url,isReady),link('SDK Registry',v.url+'html/registry/',isReady),link('Plugin / Addon Studio',v.url+'html/extensions/',isReady));
  if(k==='world'){actions.append(link('Player Client',v.url+'client.html',isReady));const b=E('button','',isReady?'Stop World':'Start World');b.disabled=actionBusy||s.runtimeBusy||!s.ready||!s.worldBinding?.root||!['ready','stopped','error'].includes(v.state);b.onclick=()=>{if(!isReady||confirm('Dừng World Runtime? Người chơi tạm mất kết nối; dữ liệu đã commit được giữ.'))action(isReady?'stop-world':'start-world')};actions.append(b)}
  if(k==='platform')actions.append(link('World Building',v.url+'world-building.html',isReady),link('Node Editor',v.url,isReady),link('World Node Editor',v.url+'world-editor.html',isReady),link('World Node Viewer',v.url+'world-viewer.html',isReady),link('Simulation Lab',v.url+'simulation.html',isReady));
  if(k==='platform'){const b=E('button','',isReady?'Stop Platform':'Start Platform');b.disabled=actionBusy||s.runtimeBusy||!s.ready||!s.storageBinding||!['ready','stopped','error'].includes(v.state);b.onclick=()=>action(isReady?'stop-platform':'start-platform');actions.append(b)}
  if(k==='dds')actions.append(link('Knowledge Studio',v.url,isReady));
  if(k==='bridge'){const b=E('button','','Xem nhật ký');b.onclick=()=>{$('logsService').value='bridge';renderLogs();$('logs').scrollIntoView({behavior:'smooth'})};actions.append(b)}
  c.append(actions);cards.append(c)
 }
 const ds=s.docs||{},ptr=ds.pointer,man=ds.manifest,status=ds.status||{},release=$('releaseStatus');release.replaceChildren(pill(status.status||'idle'),E('span','',' '+(status.message||'Chưa có snapshot.')));
 const detail=$('releaseDetails');detail.replaceChildren(field('Engine',ptr?.engineVersion),field('SDK',ptr?.sdkVersion),field('Catalog hash',ptr?.catalogHash),field('Snapshot',ptr?.releaseId),field('Đối chiếu runtime',s.catalogMatch===true?'Catalog SDK và Platform khớp DDS':s.catalogMatch===false?'Không khớp — kiểm tra runtime':'Chưa đủ dữ liệu'),field('Extension Catalog',s.extensionCatalogMatch===true?'Khớp SDK':s.extensionCatalogMatch===false?'Chờ build DDS':services.sdk.extensionError?'Registry lỗi':'Chưa đủ dữ liệu'),field('World Node Catalog',s.worldCatalogMatch===true?'Khớp runtime':s.worldCatalogMatch===false?'Chờ build DDS':services.platform.worldError?'World contract lỗi':'Chưa đủ dữ liệu'),field('Trạng thái tài liệu',man?.documentationStatus||'—'),field('Độ lệch nguồn',man?.sourceDrift===true?'Nguồn khác baseline — cần review':man?.sourceDrift===false?'Khớp baseline':'Chưa rõ'));
 $('delta').replaceChildren(number('Function',man?.functionCount),number('Type',man?.typeCount),number('Tài liệu',man?.documentCount),number('Registry',man?.registryCount),number('Plugin packages',man?.extensionPackageCount),number('Addon rules',man?.extensionRuleCount),number('World node types',man?.worldNodeCount));
 const b=s.storageBinding;if(b)$('storageBinding').replaceChildren(field('Engine mode',b.engine.mode==='existing'?'Existing TTKM Data':'Isolated'),field('Engine root',b.engine.root),field('Đường dẫn Engine xác nhận',b.engine.observedRoot||'Chưa kết nối'),field('Hồ sơ nhân vật',b.engine.characters??'Chưa đọc'),field('Platform mode',b.platform.mode),field('Platform root',b.platform.root),field('Đường dẫn Platform xác nhận',b.platform.observedRoot||'Chưa kết nối'),field('World data root',s.worldBinding?.root),field('Storage profile',b.profile));
 if(!b)$('storageBinding').replaceChildren(field('World data root',s.worldBinding?.root),field('Storage profile',s.storageAdmin?.profile),field('Runtime','Chưa liên kết dữ liệu'));renderAdmin(s);
 $('paths').replaceChildren(...Object.entries(s.dataPaths).map(([k,v])=>E('span','',k+': '+v)));
 const dl=$('docsLink');if(services.dds.state==='ready')dl.href=services.dds.url;else dl.removeAttribute('href');
 renderLogs();window.TTKMPublisher?.onState(s);
}
function renderLogs(){if(state)$('logText').textContent=(state.services[$('logsService').value]?.logs||[]).join('\n')||'Chưa có nhật ký'}
function resetPaths(){
 const a=state?.storageAdmin,b=state?.storageBinding;if(!a)return;
 for(const k of ['engine','platform'])$(k+'Root').value=b?.[k]?.root||a.selection?.[k]?.root||a.suggested[k]||'';
 pathsInitialized=true
}
const phaseNames={stop:'Đang dừng Runtime',validate:'Đang kiểm tra dữ liệu',scan:'Đang lập danh mục và checksum',compress:'Đang nén backup',verify:'Đang đọc và kiểm SHA-256',apply:'Đang lưu liên kết kho',reload:'Đang reload Runtime', 'reload-old':'Đang khởi động lại kho cũ'};
function renderAdmin(s){
 if(!pathsInitialized&&s.storageAdmin)resetPaths();
 const blocked=actionBusy||!s.ready||s.runtimeBusy||s.shutting||stopped;
 $('applyData').disabled=blocked;
 if(!repoLoaded&&!repoLoading&&s.ready&&!s.runtimeBusy){$('repositoryPath').value=s.storageAdmin?.repository?.root||'';refreshRepository()}
 updateRepoButtons(blocked);
 $('storageError').hidden=!s.storageAdmin?.error;$('storageError').textContent=s.storageAdmin?.error||'';
 const t=s.storageAdmin?.task,job=$('storageJob');job.hidden=!t;if(!t)return;const slot=$(t.kind==='apply'?'applyJobSlot':'backupJobSlot');if(job.parentElement!==slot)slot.append(job);
 job.className='job '+t.state;job.replaceChildren(E('strong','',({apply:'Project Data',backup:'Backup',restore:'Restore'})[t.kind]+' — '+({running:'Đang xử lý',success:'Hoàn tất',error:'Cần kiểm tra'})[t.state]));
 if(t.state==='running'){const p=t.progress||{};job.append(E('div','',phaseNames[p.phase]||p.phase||''));if(p.files!==undefined)job.append(E('small','',p.files+' file · '+(p.bytes/1048576).toFixed(2)+' MiB · '+(p.path||'')))}
 if(t.result){const r=t.result;if(r.file)job.append(E('div','','Tệp: '+r.file),E('small','',r.files+' file · '+(r.bytes/1048576).toFixed(2)+' MiB → '+(r.compressedBytes/1048576).toFixed(2)+' MiB'));else if(r.root)job.append(E('div','','Kho mới: '+r.root));else if(r.engine?.root)job.append(E('div','','Engine: '+r.engine.root),E('div','','Platform: '+r.platform.root))}
 if(t.error)job.append(E('div','',t.error));
 if(t.state!=='running'&&(lastJobId!==t.id||lastJobState!==t.state)){
  if(t.kind!=='backup'&&s.storageBinding&&t.result)resetPaths();
  if(t.kind==='backup'||t.kind==='restore')refreshRepository(t.kind==='backup'&&t.result?.file?t.result.file.split(/[\\/]/).pop():null);
  toast(t.state==='success'?(t.kind==='backup'?'Backup đã được tạo và kiểm tra; Runtime đã reload.':'Đã liên kết và reload Runtime. Mở lại các trang Engine/Node Editor.'):'Thao tác cần kiểm tra: '+t.error,t.state==='error');
 }
 lastJobId=t.id;lastJobState=t.state
}
async function adminApi(name,data){
 if(!state)throw Error('Hub chưa kết nối');const r=await fetch('/api/storage/'+name,{method:'POST',headers:{'Content-Type':'application/json','X-TTKM-Session':state.token},body:JSON.stringify(data)});const v=await r.json();if(!r.ok)throw Error(v.error||'Admin action failed');return v
}
function formatBytes(bytes){return bytes>=1073741824?(bytes/1073741824).toFixed(2)+' GiB':(bytes/1048576).toFixed(2)+' MiB'}
function updateRepoButtons(blocked=actionBusy||!state?.ready||state?.runtimeBusy||state?.shutting||stopped){
 const ok=!!repoData&&!repoLoading,selected=ok&&repoData.items.some(x=>x.id===selectedId);
 $('chooseRepo').disabled=blocked||repoLoading;$('refreshBackups').disabled=blocked||repoLoading;$('importBackup').disabled=blocked||!ok;
 $('createBackup').disabled=blocked||!ok||!state?.storageBinding;
 $('restoreBackup').disabled=blocked||!selected;$('downloadBackup').disabled=blocked||!selected;
}
function showRepo(data,prefer=null){
 repoData=data;$('repositoryPath').value=data.root;$('repoError').hidden=true;$('repoError').textContent='';
 if(prefer)selectedId=data.items.find(x=>x.name===prefer||x.id===prefer)?.id||selectedId;
 if(!data.items.some(x=>x.id===selectedId))selectedId=null;
 $('archiveCount').textContent=data.total+' bản backup'+(data.truncated?' · hiển thị 2000 bản mới nhất':'');renderArchives();
}
function renderArchives(){
 const list=$('archiveList');list.replaceChildren();
 if(!repoData?.items.length){list.append(E('p','archive-empty','Kho chưa có bản backup. Tạo mới hoặc Import tệp .ttkm.gz.'))}
 else for(const item of repoData.items){const b=E('button','archive-row'+(item.id===selectedId?' selected':''));b.setAttribute('aria-pressed',String(item.id===selectedId));const title=E('span','archive-file',item.name),meta=E('span','archive-meta',formatBytes(item.bytes)+' · '+new Date(item.modifiedAt).toLocaleString('vi-VN'));b.append(title,meta);b.onclick=()=>{selectedId=item.id;renderArchives()};list.append(b)}
 const selected=repoData?.items.find(x=>x.id===selectedId);$('selectedBackup').textContent=selected?'Đã chọn: '+selected.name:'Chọn một bản backup trong danh sách.';updateRepoButtons()
}
function repoError(e){repoData=null;selectedId=null;$('repoError').hidden=false;$('repoError').textContent=e.message; $('archiveCount').textContent='Chưa đọc được kho';$('archiveList').replaceChildren();$('selectedBackup').textContent='Chọn hoặc kiểm tra lại kho lưu trữ.';updateRepoButtons()}
async function refreshRepository(prefer=null){
 if(repoLoading||!state?.ready)return;
 repoLoaded=true;repoLoading=true;updateRepoButtons();
 try{const v=await adminApi('backups',{});showRepo(v.data,prefer)}catch(e){repoError(e)}finally{repoLoading=false;updateRepoButtons()}
}
async function setRepository(p){
 if(actionBusy||!state||state.runtimeBusy)return;actionBusy=true;updateRepoButtons();
 try{const v=await adminApi('repository',{path:p});repoLoaded=true;selectedId=null;showRepo(v.data);$('repoMessage').textContent='Đã lưu kho lưu trữ.'}catch(e){$('repoError').hidden=false;$('repoError').textContent=e.message}finally{actionBusy=false;updateRepoButtons();await refresh()}
}
async function importArchive(file){
 if(!file||actionBusy||!repoData||!state?.ready)return;
 if(!file.name.toLowerCase().endsWith('.ttkm.gz')){toast('Chỉ import tệp .ttkm.gz.',true);return}
 actionBusy=true;updateRepoButtons();$('repoMessage').textContent='Đang import và kiểm tra SHA-256…';
 try{
  const r=await fetch('/api/storage/import',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-TTKM-Session':state.token,'X-TTKM-Backup-Name':encodeURIComponent(file.name)},body:file});const v=await r.json();if(!r.ok)throw Error(v.error||'Import thất bại');
  $('repoMessage').textContent='Đã import và kiểm tra '+v.data.name;await refreshRepository(v.data.id)
 }catch(e){$('repoMessage').textContent='Import lỗi: '+e.message;toast(e.message,true)}
 finally{actionBusy=false;updateRepoButtons();await refresh()}
}
async function downloadArchive(){
 if(!selectedId||actionBusy)return;
 try{const v=await adminApi('download',{backupId:selectedId});const a=E('a');a.href=v.data.url;a.download='';a.referrerPolicy='no-referrer';document.body.append(a);a.click();a.remove()}catch(e){toast(e.message,true)}
}
async function adminOperation(kind,data){
 if(actionBusy||!state||state.runtimeBusy)return;
 const prompts={apply:'Áp dụng đường dẫn và reload? Hãy đóng/lưu các tab Engine, Node Editor; xác nhận đã sao lưu dữ liệu và dừng các Engine/Platform chạy độc lập.',backup:'Tạo bản backup nén? Hãy lưu công việc, đóng các tab đang ghi và dừng mọi Engine/Platform chạy độc lập. Runtime sẽ tạm dừng rồi khởi động lại.',restore:'Khôi phục '+(repoData?.items.find(x=>x.id===selectedId)?.name||'bản đã chọn')+' thành kho MỚI, tự liên kết và reload? Hãy lưu công việc, dừng hệ thống chạy độc lập. Registry plugin hiện tại được giữ một bản trước restore; dữ liệu cũ không bị xóa.'};
 if(!confirm(prompts[kind]))return;actionBusy=true;render(state);
 try{await adminApi(kind,{...data,confirmed:true});toast('Đã nhận yêu cầu quản trị. Theo dõi tiến độ ở mục '+(kind==='apply'?'Project Data':'Backup / Restore')+'.')}catch(e){toast(e.message,true)}finally{actionBusy=false;await refresh()}
}
let pickerTarget=null,pickerState=null,pickerSeq=0;
async function browse(path){
 const seq=++pickerSeq;$('browseMessage').textContent='Đang đọc thư mục…';$('browseEntries').replaceChildren();$('browseSelect').disabled=true;$('browseUp').disabled=true;
 try{const v=await adminApi('browse',{path,files:false});if(seq!==pickerSeq)return;const d=v.data;pickerState=d;$('browsePath').value=d.path;$('browseMessage').textContent=d.truncated?'Danh sách giới hạn 2000 mục; nhập đường dẫn trực tiếp.':(d.entries.length+' mục');$('browseSelect').disabled=!d.path;$('browseUp').disabled=d.parent===null;
  for(const e of d.entries){const b=E('button','',(e.type==='dir'?'📁 ':'📄 ')+e.name);b.onclick=()=>e.type==='dir'?browse(e.path):selectPath(e.path);$('browseEntries').append(b)}
 }catch(e){if(seq===pickerSeq)$('browseMessage').textContent=e.message+' — nhập đường dẫn khác hoặc chọn Root.'}
}
function selectPath(p){$('browseDialog').close();if(pickerTarget==='repositoryPath'){setRepository(p);return}$(pickerTarget).value=p}
for(const b of document.querySelectorAll('[data-browse]'))b.onclick=()=>{pickerTarget=b.dataset.browse;pickerState=null;$('browseDialog').showModal();browse($(pickerTarget).value.trim())};
$('browseClose').onclick=()=>$('browseDialog').close();$('browseRoot').onclick=()=>browse('');$('browseGo').onclick=()=>browse($('browsePath').value.trim());$('browseUp').onclick=()=>{if(pickerState?.parent!==null)browse(pickerState?.parent||'')};$('browseSelect').onclick=()=>{if(pickerState?.path)selectPath(pickerState.path)};$('browsePath').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();browse(e.target.value.trim())}};
$('resetPaths').onclick=resetPaths;$('applyData').onclick=()=>adminOperation('apply',{engineRoot:$('engineRoot').value,platformRoot:$('platformRoot').value});$('createBackup').onclick=()=>adminOperation('backup',{name:$('backupName').value});$('restoreBackup').onclick=()=>{if(selectedId)adminOperation('restore',{backupId:selectedId})};$('refreshBackups').onclick=()=>refreshRepository();$('downloadBackup').onclick=downloadArchive;$('importBackup').onclick=()=>$('importFile').click();$('importFile').onchange=()=>{const file=$('importFile').files[0];$('importFile').value='';importArchive(file)};
async function refresh(){if(loading||stopped)return;loading=true;try{let r=await fetch('/api/status',{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);state=await r.json();render(state);if(lastError){toast('Đã kết nối lại.');lastError=false}}catch(e){$('connection').textContent='Mất kết nối';$('connection').className='pill error';for(let id of ['build','restart','watch','stop','applyData','createBackup','restoreBackup','chooseRepo','downloadBackup','refreshBackups','importBackup'])$(id).disabled=true;if(!lastError){toast('Hub đã dừng hoặc không truy cập được. Chạy lại Start-TTKM.bat nếu cần.',true);lastError=true}}finally{loading=false}}
$('build').onclick=()=>action('build');$('restart').onclick=()=>{if(confirm('Khởi động lại Engine/SDK và Platform? Hãy lưu graph và công việc đang mở trước.'))action('restart-runtime')};$('watch').onclick=()=>action('toggle-watch');$('stop').onclick=()=>{if(confirm('Dừng tất cả phân hệ của bundle này?'))action('stop')};$('logsService').onchange=renderLogs;refresh();setInterval(refresh,1800);
