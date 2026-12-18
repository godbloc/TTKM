(function(g){'use strict';
const KEY='ttkm.drafts.v1', TABS=['innate','cultivation','meridian','mind','karma','achievement','dao','compass','entry','trial','npc','equipment'];
const copy=x=>JSON.parse(JSON.stringify(x));
function makeStore(storageProvider=()=>g.localStorage){
 let registry={version:1,activeId:null,profiles:[]}, loaded=false, blocked=false, error='';
 function record(state,tab){const p=g.TBProfile.create(state,{});return {state:p.state,tab:TABS.includes(tab)?tab:'innate',updatedAt:p.savedAt};}
 function read(){if(loaded)return;loaded=true;try{const raw=storageProvider().getItem(KEY);if(raw===null)return;const obj=JSON.parse(raw);if(obj.version!==1||!Array.isArray(obj.profiles))throw Error('Định dạng hồ sơ tạm không hợp lệ');const ids=new Set();const list=obj.profiles.map(r=>{const valid=record(r.state,r.tab);if(ids.has(valid.state.identity.id))throw Error('ID trùng');ids.add(valid.state.identity.id);valid.updatedAt=typeof r.updatedAt==='string'?r.updatedAt:valid.updatedAt;return valid;});registry={version:1,activeId:ids.has(obj.activeId)?obj.activeId:list[0]?.state.identity.id??null,profiles:list};}catch(e){error=e.message;blocked=true;}}
 function persist(){if(blocked)return {mode:'ram',error};try{storageProvider().setItem(KEY,JSON.stringify(registry));error='';return {mode:'local',error:''};}catch(e){error=e.message;return {mode:'ram',error};}}
 function commit(state,tab){read();const r=record(state,tab), id=r.state.identity.id;const i=registry.profiles.findIndex(x=>x.state.identity.id===id);if(i>=0)registry.profiles[i]=r;else registry.profiles.push(r);registry.activeId=id;return {...persist(),updatedAt:r.updatedAt};}
 function active(){read();const r=registry.profiles.find(x=>x.state.identity.id===registry.activeId);return r?copy(r):null;}
 function get(id){read();const r=registry.profiles.find(x=>x.state.identity.id===id);if(!r)throw Error('Không tìm thấy nhân vật tạm');return copy(r);}
 function list(){read();return registry.profiles.map(r=>({id:r.state.identity.id,name:(r.state.identity.displayName??r.state.identity.name),level:r.state.mind.level,cultivationLevel:r.state.cultivationLevel,birthDate:r.state.identity.birthDate,updatedAt:r.updatedAt}));}
 return {commit,active,get,list,status:()=>({mode:error?'ram':'local',error}),key:KEY};
}
g.TBDraftStore=makeStore();g.TBDraftStore.makeStore=makeStore;if(typeof module!=='undefined')module.exports={makeStore,KEY,TABS};
})(globalThis);
