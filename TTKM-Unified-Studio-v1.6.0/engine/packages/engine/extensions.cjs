'use strict';
// Extension Engine v1: bounded, typed, pure expression interpreter. Never eval/require plugin code.
const own=(o,k)=>Object.hasOwn(o,k), MAX=1e12;
const err=(msg)=>{throw Error(msg)};
const isObj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
function exact(o,required,optional=[]){if(!isObj(o)||required.some(k=>!own(o,k))||Object.keys(o).some(k=>!required.includes(k)&&!optional.includes(k)))err('Invalid fields: '+required.join(', '));return o}
const key=k=>typeof k==='string'&&/^[a-z][a-zA-Z0-9_]{0,47}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
const fullId=k=>typeof k==='string'&&/^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*){1,4}$/.test(k)&&k.length<=100&&k.split('.').every(k=>!['constructor','prototype','__proto__'].includes(k));
const version=s=>typeof s==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(s);
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=MAX;
function jsonGuard(v,max=4000){let left=max;function visit(x,d){if(--left<0||d>24)err('JSON budget exceeded');if(x===null||typeof x==='boolean'||finite(x))return;if(typeof x==='string'){if(x.length>2000)err('String limit');return}if(Array.isArray(x)){if(x.length>128)err('Array limit');x.forEach(y=>visit(y,d+1));return}if(!isObj(x)||![Object.prototype,null].includes(Object.getPrototypeOf(x)))err('JSON only');for(const k of Object.keys(x)){if(['constructor','prototype','__proto__'].includes(k))err('Unsafe key');visit(x[k],d+1)}}visit(v,0)}
function schema(s){if(!isObj(s)||!['number','boolean','string'].includes(s.type))err('Unsupported scalar schema');if(s.type==='number'){exact(s,['type','min','max']);if(!finite(s.min)||!finite(s.max)||s.min>s.max)err('Invalid number range')}else if(s.type==='string'){exact(s,['type','maxLength']);if(!Number.isInteger(s.maxLength)||s.maxLength<1||s.maxLength>256)err('Invalid maxLength')}else exact(s,['type']);return s}
function schemaMap(m){if(!isObj(m)||Object.keys(m).length>24)err('Invalid ports');for(const [k,v] of Object.entries(m)){if(!key(k))err('Invalid port: '+k);schema(v)}return m}
function values(m,v){exact(v,Object.keys(m));for(const [k,s] of Object.entries(m)){const x=v[k];if(typeof x!==s.type||(s.type==='number'&&(!finite(x)||x<s.min||x>s.max))||(s.type==='string'&&x.length>s.maxLength))err('Port value rejected: '+k)}}
function schemasMatch(a,b){return JSON.stringify(Object.keys(a).sort().map(k=>[k,Object.entries(a[k]).sort()]))===JSON.stringify(Object.keys(b).sort().map(k=>[k,Object.entries(b[k]).sort()]))}
const ops={
 add:{n:2,t:'number',f:(a,b)=>a+b},sub:{n:2,t:'number',f:(a,b)=>a-b},mul:{n:2,t:'number',f:(a,b)=>a*b},div:{n:2,t:'number',f:(a,b)=>{if(b===0)err('Divide by zero');return a/b}},
 min:{n:2,t:'number',f:Math.min},max:{n:2,t:'number',f:Math.max},clamp:{n:3,t:'number',f:(x,a,b)=>{if(a>b)err('Invalid clamp');return Math.max(a,Math.min(b,x))}},
 gt:{n:2,t:'number',out:'boolean',f:(a,b)=>a>b},gte:{n:2,t:'number',out:'boolean',f:(a,b)=>a>=b},lt:{n:2,t:'number',out:'boolean',f:(a,b)=>a<b},lte:{n:2,t:'number',out:'boolean',f:(a,b)=>a<=b},
 eq:{n:2,t:'same',out:'boolean',f:(a,b)=>a===b},and:{n:2,t:'boolean',f:(a,b)=>a&&b},or:{n:2,t:'boolean',f:(a,b)=>a||b},not:{n:1,t:'boolean',f:a=>!a}
};
function infer(x,inputs,resolve,deps,depth=0){if(depth>16)err('Expression depth');if(['number','boolean','string'].includes(typeof x)){if(typeof x==='number'&&!finite(x))err('Number bound');return typeof x}
 if(!isObj(x))err('Invalid expression');
 if(own(x,'input')){exact(x,['input']);if(!own(inputs,x.input))err('Unknown input');return inputs[x.input].type}
 if(own(x,'call')){exact(x,['call','inputs','output']);const f=resolve(x.call);if(!f||!deps.has(f.packageId)||!own(f.outputs,x.output))err('Unknown or undeclared dependency function: '+x.call);exact(x.inputs,Object.keys(f.inputs));for(const [k,s] of Object.entries(f.inputs))if(infer(x.inputs[k],inputs,resolve,deps,depth+1)!==s.type)err('Call input type '+k);return f.outputs[x.output].type}
 exact(x,['op','args']);if(!Array.isArray(x.args))err('Expected args');let t=x.args.map(a=>infer(a,inputs,resolve,deps,depth+1));if(x.op==='if'){if(t.length!==3||t[0]!=='boolean'||t[1]!==t[2])err('If type mismatch');return t[1]}
 const op=ops[x.op];if(!own(ops,x.op)||t.length!==op.n||t.some(a=>a!==(op.t==='same'?t[0]:op.t)))err('Operator or operand type invalid: '+x.op);return op.out||op.t}
function evaluate(x,inputs,call,budget){if(--budget.left<0)err('Execution budget exceeded');if(typeof x!=='object')return x;if(own(x,'input'))return inputs[x.input];if(own(x,'call')){const args=Object.fromEntries(Object.entries(x.inputs).map(([k,v])=>[k,evaluate(v,inputs,call,budget)]));return call(x.call,args,budget)[x.output]}
 if(x.op==='if')return evaluate(x.args[evaluate(x.args[0],inputs,call,budget)?1:2],inputs,call,budget);
 let r=ops[x.op].f(...x.args.map(a=>evaluate(a,inputs,call,budget)));if(typeof r==='number'&&!finite(r))err('Numeric result outside bound');return r}
function outputs(exprs,schema,inputs,call,budget){const out=Object.fromEntries(Object.entries(exprs).map(([k,v])=>[k,evaluate(v,inputs,call,budget)]));values(schema,out);return out}
module.exports={exact,key,fullId,version,finite,jsonGuard,schemaMap,values,schemasMatch,infer,evaluate,outputs};
