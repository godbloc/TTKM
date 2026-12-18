"""Disposable bundle, synthetic data, no actual user directories."""
import pathlib,tempfile,subprocess,os,json,time,urllib.request as u
root=pathlib.Path(__file__).resolve().parents[2]
ports=json.loads((root/'bundle.config.json').read_text())['ports'];hub=f"http://127.0.0.1:{ports['hub']}";platform=f"http://127.0.0.1:{ports['platform']}"
def req(base,path,body=None,token=None,binary=False,headers=None):
 h=dict(headers or {})
 if body is not None:
  h['Origin']=base;h['Content-Type']='application/octet-stream' if binary else 'application/json'
  if token:h['X-TTKM-Session']=token
  if not binary:body=json.dumps(body).encode()
 with u.urlopen(u.Request(base+path,data=body,headers=h),timeout=20) as r:
  return r.read(),r.geturl()
def j(base,path,body=None,token=None):
 return json.loads(req(base,path,body,token)[0])
def wait(f,msg,timeout=65):
 end=time.monotonic()+timeout
 while time.monotonic()<end:
  try:
   if a:=f():print('PASS',msg,flush=True);return a
  except Exception:pass
  time.sleep(.25)
 raise Exception(msg)
with tempfile.TemporaryDirectory(prefix='ttkm-publisher-live-') as td:
 t=pathlib.Path(td);env={**os.environ,'TTKM_STORAGE_CONFIG':str(t/'profile'/'storage.json')};log=(t/'hub.log').open('w')
 proc=None
 def start():return subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT)
 def healthy():
  s=j(hub,'/api/status');return s if s['ready'] and s['services']['sdk']['state']=='ready' and s['services']['platform']['state']=='ready' else None
 def select(token,action,data):return j(hub,'/api/modules/'+action,data,token)
 def stop():
  subprocess.run(['node','hub/stop.cjs'],cwd=root,env=env,check=True,timeout=10);assert proc.wait(40)==0
 try:
  proc=start();s=wait(healthy,'Hub/SDK/Platform initial readiness');token=s['token'];pid=s['services']['platform']['pid']
  data=select(token,'list',{})['data'];assert len(data['items'])==4
  html,url=req(platform,'/world-editor.html');assert '/1.0.0/ui/' in url and b'world-editor.js' in html
  assert b'function' in req(platform,'/modules/ttkm.world.node-editor/1.0.0/ui/world-editor.js')[0]
  html,url=req(platform,'/world-viewer.html?project=test&id=world');assert '/1.0.0/ui/' in url and 'project=test' in url
  print('PASS versioned editor/viewer assets and query forwarding',flush=True)
  # Persist a real deployment; scenario must leave its file unchanged.
  demo=j(platform,'/api/world/demo')['data'];project='event-test';j(platform,'/api/platform/project/create',{'id':project,'name':'Event Test'})
  saved=j(platform,'/api/world/draft/save',{'project':project,'graph':demo,'expectedRevision':None})['data'];j(platform,'/api/world/deploy',{'project':project,'id':demo['id'],'revision':saved['revision']})
  before=j(platform,'/api/world/runtime?project='+project+'&id='+demo['id'])
  v={'graph':demo,'ticks':4,'seed':41,'events':[]};a=j(platform,'/api/simulation/run',v)['data'];b=j(platform,'/api/simulation/run',v)['data'];assert a['digest']==b['digest'] and a['metrics']['processed']>0
  assert before==j(platform,'/api/world/runtime?project='+project+'&id='+demo['id'])
  print('PASS deterministic worker and no deployed world mutation',flush=True)
  # Generate independent update directly from SDK; install must not activate.
  update=t/'editor.ttkm-module.zip';subprocess.run(['node','publisher/build-module.cjs','publisher/sources/node-editor-ux',str(update)],cwd=root,check=True)
  result=json.loads(req(hub,'/api/modules/import',update.read_bytes(),token,True,{'X-TTKM-Trusted':'yes'})[0]);assert result['ok']
  assert '/1.0.0/ui/' in req(platform,'/world-editor.html')[1]
  select(token,'activate',{'id':'ttkm.world.node-editor','release':'1.1.0'})
  html,url=req(platform,'/world-editor.html');assert '/1.1.0/ui/' in url and b'ux.js' in html and b'nodeFind' in html
  assert j(hub,'/api/status')['services']['platform']['pid']==pid
  assert req(platform,'/modules/ttkm.world.node-editor/1.0.0/ui/world-editor.js')[0]
  assert req(hub,'/api/modules/export',{'id':'ttkm.world.node-editor','release':'1.1.0'},token)[0]==update.read_bytes()
  print('PASS independent install, activation, export, version pin, no Runtime restart',flush=True)
  # Continue live world after new UI.
  tick=j(platform,'/api/world/step',{'project':project,'id':demo['id'],'count':1})['data'];assert tick['tick']==1
  select(token,'rollback',{'id':'ttkm.world.node-editor'});assert '/1.0.0/ui/' in req(platform,'/world-editor.html')[1]
  select(token,'disable',{'id':'ttkm.world.node-editor'});assert '/modules/' not in req(platform,'/world-editor.html')[1]
  select(token,'activate',{'id':'ttkm.world.node-editor','release':'1.1.0'})
  wait(lambda:j(hub,'/api/status')['services']['bridge']['state']=='ready','DDS bridge publication')
  doc=json.loads((root/'dds/modules/ttkm.world.node-editor.json').read_text());assert doc['active']=='1.1.0'
  stop();proc=None;proc=start();s=wait(healthy,'restart with persistent module registry');assert '/1.1.0/ui/' in req(platform,'/world-editor.html')[1]
  assert j(platform,'/api/world/runtime?project='+project+'&id='+demo['id'])['data']['summary']['tick']==1
  stop();proc=None
 finally:
  if proc and proc.poll() is None:
   try:stop()
   except Exception:proc.kill();proc.wait()
  log.close()
  if __import__('sys').exc_info()[0]:print((t/'hub.log').read_text()[-12000:])
