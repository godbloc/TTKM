'use strict';
// Platform-origin assets only. Hub admin origin/session is never exposed to module code.
const path=require('node:path'),{manager}=require('./manager.cjs'),P=require('./package.cjs');
const repo=process.env.TTKM_PUBLISHER_ROOT?manager(process.env.TTKM_PUBLISHER_ROOT):null;
const aliases={'/world-building.html':'ttkm.world.building-editor','/world-editor.html':'ttkm.world.node-editor','/world-viewer.html':'ttkm.world.node-viewer','/simulation.html':'ttkm.world.simulation-lab'};
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const redirect=(res,where)=>{res.writeHead(302,{Location:where,'Cache-Control':'no-store'});res.end();return true};
function serve(req,res,u){
 if(!repo)return false;const p=u.pathname;
 if(aliases[p]){try{const v=repo.active(aliases[p]);if(v)return redirect(res,'/modules/'+v.manifest.id+'/'+v.manifest.release+'/'+v.manifest.entry+u.search)}catch(e){console.warn('MODULE_FALLBACK '+e.message)}return false}
 if(!p.startsWith('/modules/'))return false;
 try{
  const parts=p.split('/').filter(Boolean),id=parts[1];if(parts.length===2){const v=repo.active(id);if(!v)throw Error('Module disabled or not installed');return redirect(res,'/modules/'+id+'/'+v.manifest.release+'/'+v.manifest.entry+u.search)}
  const v=repo.load(id,parts[2]),asset=parts.slice(3).join('/');if(!P.assetOK(asset)||!v.manifest.files.some(x=>x.path===asset))throw Error('Asset not declared');
  const mimeType=mime[path.extname(asset)];res.writeHead(200,{'Content-Type':mimeType,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});res.end(v.files[asset]);return true
 }catch(e){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});res.end('TTKM module unavailable: '+e.message);return true}
}
module.exports={serve};
