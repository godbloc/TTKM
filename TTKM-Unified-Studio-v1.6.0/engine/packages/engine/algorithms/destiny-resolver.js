(function(g){'use strict';
const validMatrix=m=>Array.isArray(m)&&m.length===4&&m.every(r=>Array.isArray(r)&&r.length===4&&r.every(v=>Number.isInteger(v)&&v>=1&&v<=9));
function astro(s,mode=null){const i=s.identity,[y,m,d]=i.birthDate.split('-').map(Number);const v=s.destiny;if(v){if(!['TAM_NGUYEN_V1','TAM_NGUYEN_V2'].includes(v.version)||v.birthDate!==i.birthDate||v.gender!==i.gender||v.sealed!==true||!['birthMatrix','nameMatrix','timeMatrix','finalMatrix'].every(k=>validMatrix(v[k]))||typeof v.originalName!=='string'||typeof v.createdAtUtc!=='string'||!v.birthPillars||!v.timePillars||!v.weights)throw Error('Phong Mệnh không khớp hồ sơ hoặc thiếu dữ liệu');}if(mode!==null&&!['natural','balanced'].includes(mode))throw Error('Chế độ Định Thiên không hợp lệ');
const calc=(matrix,balance)=>g.TienThienEngine.calculateCharacterAstro(d,m,y,i.gender,matrix,balance);
if(!v)return calc(null,null);
if(v.version==='TAM_NGUYEN_V1'&&mode!=='balanced')return calc(v.finalMatrix,null);
const ds=[v.birthMatrix,v.nameMatrix,v.timeMatrix].map(a=>calc(a,null).det),w=g.TTKMBalance.weights(ds),p=g.TTKMBalance.psi(w),raw=calc(v.finalMatrix,null),constitution=g.TTKMBalance.constitution(v,g.TTKMBalance.names.map(n=>raw.pointMap[n]));
const effective=g.TTKMBalance.adjust(g.TTKMBalance.names.map(n=>raw.pointMap[n]),p).points;constitution.potential=Object.fromEntries(g.TTKMBalance.names.map((n,i)=>[n,Math.max(0,raw.pointMap[n]-effective[i])]));return calc(v.finalMatrix,{mode:mode??'balanced',psi:p,constitution});}
g.TTKMDestiny={astro};
})(globalThis);
