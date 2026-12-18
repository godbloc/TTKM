(function(g){'use strict';
const DIR=['Bắc','Đông Bắc','Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc'];
const ORIGIN=Object.freeze({id:'THOI_BOI_SON',name:'Thôi Bối Sơn',x:0,y:0,z:0});
const mod=(x,n)=>(x%n+n)%n;
function bearing(p,t){const x=t.x-p.x,z=t.z-p.z,distance=Math.hypot(x,z);const angle=distance?mod(Math.atan2(x,z)*180/Math.PI,360):null;return {distance,angle,sector:angle===null?null:Math.floor((angle+22.5)/45)%8};}
// Deterministic fixture scheduler, not a production world server. Epoch is an arbitrary game epoch.
const regions=Array.from({length:8},(_,i)=>({id:'DEMO-'+i,x:Math.round((300+90*i)*Math.sin(i*Math.PI/4)),y:0,z:Math.round((300+90*i)*Math.cos(i*Math.PI/4))}));
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function events(slot){return Array.from({length:3},(_,i)=>{let h=hash('world:'+slot+':'+i);return {id:'W'+slot+'-'+i,kind:['LONG_MACH','DI_KHI','HUNG_TUONG'][i],region:regions[h%8],start:slot*120,end:(slot+1)*120,intensity:40+h%61};});}
function journeys(slot){return Array.from({length:12},(_,i)=>{let h=hash('npc:'+i),r=regions[(h+slot)%8],next=regions[(h+slot+1)%8];return {id:i<10?'TO_SU_'+(i+1):i===10?'HIEP_KHACH':'BOSS',kind:i===11?'HUNG_TINH':'QUY_NHAN',region:r,next,intensity:40+h%61,start:slot*120,end:(slot+1)*120};});}
function interpolate(n,minute){let f=mod(minute,120)/120;return {...n.region,x:n.region.x+(n.next.x-n.region.x)*f,z:n.region.z+(n.next.z-n.region.z)*f};}
function signals({minute,position,tier,range,horizon}){if(tier===10)return [];const slot=Math.floor(minute/120),out=[];function append(e,p,future=0){let b=bearing(position,p);if(b.distance>range||b.sector===null)return;const coarse=tier>=8||future>0;out.push({kind:coarse?'HOI_TU':e.kind,sector:b.sector,intensity:e.intensity,rangeBand:b.distance<range/3?'Gần':b.distance<range*2/3?'Vừa':'Xa',distance:coarse?null:Math.round(b.distance/50)*50,future:future||null});}if(tier>=2)events(slot).filter(e=>tier>=4||e.kind!=='HUNG_TUONG').forEach(e=>append(e,e.region));if(tier>=4)journeys(slot).forEach(n=>append(n,interpolate(n,minute)));if(tier>=6)for(let k=1;k<=horizon;k++)events(slot+k).forEach(e=>append(e,e.region,k));return out;}
g.TBWorld={ORIGIN,DIR,bearing,events,journeys,signals};if(typeof module!=='undefined')module.exports=g.TBWorld;
})(globalThis);
