'use strict';
window.WUI=(()=>{
 const $=id=>document.getElementById(id),el=(tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const own=(o,k)=>Object.hasOwn(o,k), clone=v=>JSON.parse(JSON.stringify(v)), pretty=v=>JSON.stringify(v,null,2);
 async function api(route,data,params={}){const url='/api/'+route+(Object.keys(params).length?'?'+new URLSearchParams(params):'');const r=await fetch(url,data===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const v=await r.json();if(!r.ok||!v.ok)throw Error(v.error||'API error');return v.data}
 const world=(name,data,params)=>api('world/'+name,data,params);
 function status(text,error=false){$('status').textContent=text;$('status').className=error?'bad':''}
 function options(select,items,selected,empty=false){select.replaceChildren(...(empty?[new Option('—','')]:[]),...items.map(x=>new Option(x.label,x.value)));if([...select.options].some(x=>x.value===selected))select.value=selected}
 const number=(min=0,max=1000000)=>({type:'number',min,max}), example=s=>s?.type==='number'||s?.type==='integer'?Math.max(s.min??s.minimum??0,Math.min(s.max??s.maximum??0,0)):s?.type==='boolean'?false:s?.type==='array'?[]:s?.type==='object'?{}:'';
 function descriptor(graph,route,n,cat){
  let inputs={},outputs={},config=n.config||{};const state=graph.state?.schema||{},target=graph.routes?.find(r=>r.topic===config.topic);
  switch(n.kind){
   case 'event':outputs={...route.payload,event:{type:'object'}};break;
   case 'state.read':outputs={value:state[config.key]||{type:'unknown'}};break;
   case 'logic.compare':inputs={left:{type:'unknown'},right:{type:'unknown'}};outputs={result:{type:'boolean'}};break;
   case 'state.set':inputs=outputs={value:state[config.key]||{type:'unknown'}};break;
   case 'sdk.call':{let d=cat?.native?.nodes?.find(x=>x.id===config.functionId);if(d){inputs=Object.fromEntries(d.inputs.map(x=>[x.id,x.schema]));outputs=Object.fromEntries(d.outputs.map(x=>[x.id,x.schema]))}break}
   case 'graph.call':{for(const x of config.graph?.nodes||[]){if(x.kind==='input'||x.kind==='output'){const typ=x.typeId?.startsWith('json.')?x.typeId.slice(5):'unknown';(x.kind==='input'?inputs:outputs)[x.name]={type:typ}}}break}
   case 'extension.call':{let d=cat?.extension?.functions?.find(x=>x.id===config.functionId);if(d){inputs=d.inputs;outputs=d.outputs}break}
   case 'addon.dispatch':inputs=cat?.extension?.rules?.find(r=>r.topic===config.topic)?.inputs||{};outputs={proposals:{type:'array'},count:{type:'number'}};break;
   case 'proposal.accept':inputs={proposals:{type:'array'}};outputs={accepted:{type:'number'},rejected:{type:'number'}};break;
   case 'event.emit':inputs=target?.payload||{};outputs={eventId:{type:'string'}};break;
  }
  if(n.kind!=='event')inputs={...inputs,'$guard':{type:'boolean'}};
  for(const k of Object.keys(n.inputs||{}))if(!own(inputs,k))inputs={...inputs,[k]:{type:'unknown'}};
  return {inputs,outputs}
 }
 function drawGraph({graph,route,cat,plan,selected,trace=[],onSelect,onWire,onMove,pending}){
  const surface=$('surface'),layer=$('nodes'),svg=$('wires');layer.replaceChildren();svg.replaceChildren();if(!route)return;
  const pinned=new Map((plan?.routes?.find(r=>r.topic===route.topic)?.nodes||[]).map(n=>[n.id,n])),descs=new Map(),elements=new Map(),portEls=new Map(),traceMap=new Map(trace.map(x=>[x.nodeId,x]));let width=1250,height=550;
  route.nodes.forEach((n,i)=>{const d=pinned.get(n.id)||descriptor(graph,route,n,cat);descs.set(n.id,d);const pos=n.position||{x:30+(i%4)*260,y:40+Math.floor(i/4)*170};width=Math.max(width,pos.x+300);height=Math.max(height,pos.y+220);
   const t=traceMap.get(n.id),box=el('div',undefined,'node '+(n.id===selected?'selected ':'')+(t?.status||'')+(n.kind==='event'?' event':n.kind==='state.set'||n.kind==='proposal.accept'||n.kind==='event.emit'?' effect':''));box.style.left=pos.x+'px';box.style.top=pos.y+'px';
   const h=el('header');h.append(el('span',n.label||n.id),el('small',n.kind+(t?' · '+t.status:'')));box.append(h);
   const conf=Object.values(n.config||{}).filter(x=>typeof x==='string').join(' · ');if(conf)box.append(el('div',conf,'config'));
   const ports=el('div',undefined,'ports'),left=el('div'),right=el('div');
   function port(k,output){const x=el('div',undefined,'port '+(output?'output':'input')),dot=el('span',undefined,'dot'),name=el('span',k);if(output){x.append(name,dot)}else{x.append(dot,name);if(n.inputs?.[k]?.ref)dot.classList.add('linked')}if(output&&pending?.node===n.id&&pending?.port===k)x.classList.add('chosen');x.title=k+' · '+((output?d.outputs[k]:d.inputs[k])?.type||'schema');if(onWire)x.onclick=e=>{e.stopPropagation();onWire(n.id,k,output)};portEls.set(n.id+'|'+k+'|'+(output?'out':'in'),dot);return x}
   for(const k of Object.keys(d.inputs))left.append(port(k,false));for(const k of Object.keys(d.outputs))right.append(port(k,true));ports.append(left,right);box.append(ports);box.onclick=()=>onSelect?.(n.id);layer.append(box);elements.set(n.id,box);
   if(onMove)h.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();h.setPointerCapture(e.pointerId);const sx=e.clientX,sy=e.clientY;let x=pos.x,y=pos.y,moved=false;h.onpointermove=m=>{let nx=Math.max(0,Math.min(10000,Math.round(pos.x+m.clientX-sx))),ny=Math.max(0,Math.min(10000,Math.round(pos.y+m.clientY-sy)));if(Math.abs(nx-x)+Math.abs(ny-y)>2)moved=true;x=nx;y=ny;box.style.left=x+'px';box.style.top=y+'px';drawWires()};h.onpointerup=()=>{h.onpointermove=null;h.onpointerup=null;if(moved)onMove(n.id,{x,y});else onSelect?.(n.id)}}
  });
  surface.style.width=width+'px';surface.style.height=height+'px';
  function drawWires(){svg.replaceChildren();const bounds=surface.getBoundingClientRect();for(const n of route.nodes)for(const [k,b] of Object.entries(n.inputs||{})){if(!b?.ref)continue;const a=portEls.get(b.ref.node+'|'+b.ref.port+'|out'),z=portEls.get(n.id+'|'+k+'|in');if(!a||!z)continue;const p=a.getBoundingClientRect(),q=z.getBoundingClientRect(),x=p.left+p.width/2-bounds.left,y=p.top+p.height/2-bounds.top,X=q.left+q.width/2-bounds.left,Y=q.top+q.height/2-bounds.top,curve=Math.max(40,Math.abs(X-x)*.45);let line=document.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('d','M '+x+' '+y+' C '+(x+curve)+' '+y+' '+(X-curve)+' '+Y+' '+X+' '+Y);line.setAttribute('fill','none');line.setAttribute('stroke',traceMap.get(n.id)?.status==='error'?'#df777a':traceMap.get(n.id)?.status==='ok'?'#69c7a5':'#80a5b2');line.setAttribute('stroke-width','2');svg.append(line)}}
  drawWires();return {descs}
 }
 function linkFor(page,project,id){return '/'+page+'?'+new URLSearchParams({project,id:id||''})}
 async function projects(select,prefer){const p=await api('platform/projects');options(select,p.map(x=>({value:x.id,label:x.name})),prefer||'ttkm-demo');return select.value}
 return {$,el,own,clone,pretty,api,world,status,options,number,example,descriptor,drawGraph,linkFor,projects}
})();
