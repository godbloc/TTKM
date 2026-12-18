'use strict';
// Platform-owned launcher; no dependency on legacy Engine or SDK server/UI.
const {spawn}=require('node:child_process');
function open(url){
 if(process.argv.includes('--no-browser')||/^(0|false|off)$/i.test(process.env.TTKM_OPEN_BROWSER||''))return;
 if(process.platform==='linux'&&!process.env.DISPLAY&&!process.env.WAYLAND_DISPLAY)return;
 const u=new URL(url);if(u.protocol!=='http:'||u.hostname!=='127.0.0.1'||!u.port||u.pathname!=='/')throw Error('Invalid local URL');
 const cmd=process.platform==='win32'?['rundll32.exe',['url.dll,FileProtocolHandler',u.href]]:process.platform==='darwin'?['open',[u.href]]:['xdg-open',[u.href]];
 try{const child=spawn(cmd[0],cmd[1],{stdio:'ignore',detached:true,windowsHide:true,shell:false});child.on('error',()=>console.log('Mở thủ công '+u.href));child.unref()}catch{console.log('Mở thủ công '+u.href)}
}
module.exports={open};
