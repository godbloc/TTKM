const assert=require('node:assert/strict'),{EventEmitter}=require('node:events');
function fresh(){delete require.cache[require.resolve('../core/browser-launch.cjs')];return require('../core/browser-launch.cjs').openWorkspace;}
const url='http://127.0.0.1:43210/';
for(const [platform,command] of [['win32','rundll32.exe'],['darwin','open'],['linux','xdg-open']]){
 let calls=0;const open=fresh();const options={platform,env:{DISPLAY:':0'},args:[],log:()=>{},warn:()=>{},launch:(cmd,args,opts)=>{calls++;assert.equal(cmd,command);assert.equal(args.at(-1),url);assert.equal(opts.shell,false);const child=new EventEmitter();child.unref=()=>{};return child;}};
 assert.equal(open(url,options),true);assert.equal(open(url,options),false);assert.equal(calls,1);
}
const options={platform:'win32',env:{},args:['--no-browser'],launch:()=>{throw Error('unexpected')}};
assert.equal(fresh()(url,options),false);assert.equal(fresh()(url,{...options,args:[],env:{TTKM_OPEN_BROWSER:'0'}}),false);assert.equal(fresh()(url,{...options,args:[],platform:'linux'}),false);
let warnings=0;assert.equal(fresh()(url,{...options,args:[],warn:()=>warnings++}),false);assert.equal(warnings,1);
console.log('Browser launch unit PASS');
