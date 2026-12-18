'use strict';
const $=id=>document.getElementById(id),reports={A:null,B:null};let busy=false;
const api=async (p,data)=>{const r=await fetch('/api/'+p,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const v=await r.json();if(!r.ok||!v.ok)throw Error(v.message||v.error||'Request failed');return v.data};
function msg(t,bad=false){$('message').textContent=t;$('message').className=bad?'bad':'good'}
function options(id,items){$(id).replaceChildren(...items.map(([v,t])=>{const e=document.createElement('option');e.value=v;e.textContent=t;return e}))}
function setGraph(g){$('graph').value=JSON.stringify(g,null,2);$('seedA').value=g.clock.seed;$('seedB').value=(g.clock.seed+1)>>>0;msg('Đã nạp graph '+g.id+'; chưa ghi Runtime.')}
async function drafts(){if(!$('project').value){options('draft',[]);return}const r=await api('world/list?'+new URLSearchParams({project:$('project').value}));options('draft',(r.drafts||[]).filter(x=>!x.error).map(x=>[x.id,x.name||x.id]))}
$('project').onchange=()=>drafts().catch(e=>msg(e.message,true));
$('demo').onclick=async()=>{try{setGraph(await api('world/demo'))}catch(e){msg(e.message,true)}};
$('load').onclick=async()=>{try{if(!$('draft').value)throw Error('Chọn draft');const d=await api('world/draft?'+new URLSearchParams({project:$('project').value,id:$('draft').value}));setGraph(d.graph)}catch(e){msg(e.message,true)}};
function text(v){return v===undefined||v===null?'—':typeof v==='object'?JSON.stringify(v):String(v)}
function rows(id,values){const body=$(id).querySelector('tbody');body.replaceChildren(...values.map(a=>{const tr=document.createElement('tr');for(const v of a){const td=document.createElement('td');td.textContent=text(v);tr.append(td)}return tr}))}
function render(){const a=reports.A,b=reports.B,r=reports[$('which').value];$('export').disabled=!a&&!b;const cards=[];
 for(const [label,report] of Object.entries(reports))if(report){const div=document.createElement('div');div.className='metric';const title=document.createElement('b');title.textContent=label+' · '+report.metrics.processed+' events';div.append(title,document.createTextNode('Commit '+report.metrics.committed+' | Reject '+report.metrics.rejected+' | Queue '+report.metrics.pending),document.createElement('br'),document.createTextNode('Seed '+report.seed+' · Graph '+report.revision.slice(0,8)+' · '+report.digest.slice(0,12)));cards.push(div)}
 $('summary').replaceChildren(...cards);
 const keys=new Set([...Object.keys(a?.final||{}),...Object.keys(b?.final||{})]);rows('states',[...keys].map(k=>[k,a?.initial[k],a?.final[k],b?.initial[k],b?.final[k],typeof a?.final[k]==='number'&&typeof b?.final[k]==='number'?b.final[k]-a.final[k]:undefined]));
 rows('ticksTable',(r?.timeline||[]).map(t=>[t.tick,t.clock,t.processed,t.committed,t.rejected,t.queued,t.state]));
 const q=$('search').value.toLowerCase();rows('ledger',(r?.events||[]).filter(e=>JSON.stringify(e).toLowerCase().includes(q)).map(e=>[e.tick,e.topic+' / '+e.id,e.causeEventId,e.status,e.error||e.changes]));
 $('pending').textContent=text(r?.pending||[]);
}
async function run(which){if(busy)return;busy=true;$('runA').disabled=$('runB').disabled=true;msg('Đang thực thi scenario '+which+' trong worker riêng…');try{
 const graph=JSON.parse($('graph').value),events=JSON.parse($('events').value),ticks=Number($('ticks').value),seed=Number($('seed'+which).value);
 reports[which]=await api('simulation/run',{graph,events,ticks,seed});$('which').value=which;render();msg('Scenario '+which+' hoàn tất. SHA-256 '+reports[which].digest);
 }catch(e){msg(e.message,true)}finally{busy=false;$('runA').disabled=$('runB').disabled=false}}
$('runA').onclick=()=>run('A');$('runB').onclick=()=>run('B');$('which').onchange=render;$('search').oninput=render;
$('export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(reports,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='ttkm-scenario-comparison.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
(async()=>{try{const p=await api('platform/projects');options('project',p.map(x=>[x.id,x.name||x.id]));await drafts();setGraph(await api('world/demo'))}catch(e){msg(e.message,true)}})();
