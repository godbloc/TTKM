'use strict';
const {spawn}=require('node:child_process');
let attempted=false;
function openWorkspace(url,{platform=process.platform,env=process.env,args=process.argv,launch=spawn,log=console.log,warn=console.warn}={}) {
  if(attempted || args.includes('--no-browser') || /^(0|false|off)$/i.test(env.TTKM_OPEN_BROWSER||'')) return false;
  if(platform==='linux'&&!env.DISPLAY&&!env.WAYLAND_DISPLAY) return false;
  if(!['win32','darwin','linux'].includes(platform)) return false;
  const target=new URL(url);
  if(target.protocol!=='http:'||target.hostname!=='127.0.0.1'||!target.port||!['/','/du-dia-chi/'].includes(target.pathname)||target.search||target.hash||target.username||target.password) throw Error('Invalid Workspace URL');
  attempted=true;
  const [command,argv]=platform==='win32'?['rundll32.exe',['url.dll,FileProtocolHandler',target.href]]:platform==='darwin'?['open',[target.href]]:['xdg-open',[target.href]];
  try {
    const child=launch(command,argv,{detached:true,stdio:'ignore',windowsHide:true,shell:false});
    child.once('error',e=>warn('TTKM_BROWSER: '+e.message+' — mở thủ công '+target.href));
    child.once('exit',code=>{if(code!==0)warn('TTKM_BROWSER: opener exit '+code+' — mở thủ công '+target.href);});
    child.unref();
    log('TTKM_BROWSER_REQUEST '+target.href);
    return true;
  }catch(e){warn('TTKM_BROWSER: '+e.message+' — mở thủ công '+target.href);return false;}
}
module.exports={openWorkspace};
