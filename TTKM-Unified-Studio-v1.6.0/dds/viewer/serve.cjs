const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),port=Number(process.argv[2]||6992);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid port');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.md':'text/plain'};
http.createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
  try{
    let rel=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    let f=path.resolve(root,'.'+(rel==='/'?'/index.html':rel));
    if(!f.startsWith(root+path.sep)||!types[path.extname(f)]||!fs.statSync(f).isFile()||!fs.realpathSync(f).startsWith(root+path.sep)){res.writeHead(404);return res.end('Not found')}
    res.writeHead(200,{'Content-Type':types[path.extname(f)]+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});
    if(req.method==='HEAD')return res.end();
    fs.createReadStream(f).pipe(res);
  }catch(e){res.writeHead(404);res.end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log('TTKM DDS Viewer: http://127.0.0.1:'+port));
