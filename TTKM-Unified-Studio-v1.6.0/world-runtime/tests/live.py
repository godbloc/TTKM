"""Full World service integration. Run on disposable bundle/profile only."""
import json,os,pathlib,tempfile,subprocess,time,urllib.request as req,urllib.error,urllib.parse
root=pathlib.Path(__file__).resolve().parents[2];cfg=json.loads((root/'bundle.config.json').read_text())
base=lambda k:'http://127.0.0.1:'+str(cfg['ports'][k])
def call(k,url,data=None,token=None,bearer=None,origin=True,empty=False):
 h={}
 if data is not None or empty:
  h['Content-Type']='application/json'
  if origin:h['Origin']=base(k)
 if token:h['X-TTKM-Session']=token
 if bearer:h['Authorization']='Bearer '+bearer
 with req.urlopen(req.Request(base(k)+url,headers=h,data=b'' if empty else None if data is None else json.dumps(data).encode()),timeout=20) as r:return json.load(r)
def w(route,data=None,query=None):
 return call('platform','/api/world/'+route+('?' + urllib.parse.urlencode(query) if query else ''),data)['data']
def client(route,data=None,bearer=None):return call('world','/api/client/'+route,data,bearer=bearer)['data']
def state():return call('hub','/api/status')
def wait(fn,desc,timeout=65):
 end=time.monotonic()+timeout;last=None
 while time.monotonic()<end:
  try:
   v=fn()
   if v:print('PASS',desc,flush=True);return v
  except Exception as e:last=e
  time.sleep(.3)
 raise RuntimeError(desc+': '+repr(last))
def healthy():
 s=state();return s if s['ready'] and all(v['state']=='ready' for v in s['services'].values()) else None
def action(a):return call('hub','/api/action/'+a,token=state()['token'],empty=True,origin=True)
def denied(fn,code):
 try:fn()
 except urllib.error.HTTPError as e:assert e.code==code,e.read()
 else:raise AssertionError('Expected denial')
with tempfile.TemporaryDirectory(prefix='ttkm-world-live-') as td:
 t=pathlib.Path(td);storage=t/'world-data';env={**os.environ,'TTKM_STORAGE_CONFIG':str(t/'profile'/'storage.json'),'TTKM_WORLD_ROOT':str(storage)}
 log=(t/'run.log').open('w');proc=None
 def start():return subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT)
 def stop():
  subprocess.run(['node','hub/stop.cjs'],cwd=root,env=env,check=True,timeout=15);assert proc.wait(timeout=40)==0
 try:
  proc=start();h=wait(healthy,'World, SDK, Platform and DDS start')
  assert h['worldBinding']['root']==str(storage) and (storage/'world.sqlite').exists()
  for k,p in [('platform','/world-building.html'),('world','/client.html')]:
   with req.urlopen(base(k)+p,timeout=10) as r:assert r.status==200 and len(r.read())>100
  print('PASS distinct World storage and Client/Building pages',flush=True)
  denied(lambda:call('world','/api/world/list'),403)
  g=w('demo');common={'project':'ttkm-demo','id':g['id']};d=w('draft/save',{'project':common['project'],'graph':g,'expectedRevision':None})
  assert w('deploy',{**common,'revision':d['revision']})['tick']==0
  b=w('building/example',query=common);d=w('building/save',{**common,'package':b,'expectedRevision':None})
  x=w('building/deploy',{**common,'revision':d['revision']});assert x['added']==6
  assert w('building/deploy',{**common,'revision':d['revision']})['duplicate']
  assert len(w('entities',query=common))==6
  tkn=client('session',{})['token'];v={'project':common['project'],'world':common['id'],'locationId':'luu-ly-tran','requestId':'entry-one','input':{'name':'World Sentinel','birthDate':'0600-01-01','gender':'nam'}}
  c=client('join',v,tkn);assert c['body']['name']=='World Sentinel' and c['body']['character']['identity']['name']=='World Sentinel'
  assert client('join',v,tkn)['duplicate'] and len(client('characters',bearer=tkn))==1
  denied(lambda:client('join',{**v,'input':{**v['input'],'name':'Conflict'}},tkn),409)
  denied(lambda:client('characters',bearer='abc'),401)
  assert any(e['topic']=='character.enter-world' for e in w('domains',query=common))
  w('step',{**common,'count':2});r=w('runtime',query=common);assert any(e['topic']=='character.enter-world' and e['status']=='committed' for e in r['events'])
  print('PASS commit/deploy, dedup, native character, entry graph trace, local session isolation',flush=True)
  w('start',{**common,'intervalMs':250});time.sleep(.7);action('stop-platform')
  n=client('worlds')[0]['tick'];wait(lambda:client('worlds')[0]['tick']>n,'World advances with Platform stopped')
  assert len(client('characters',bearer=tkn))==1
  action('start-platform');wait(healthy,'Platform restarts independently')
  # Kill only the World child, leave Hub/Platform alive, then recover via Hub.
  os.kill(state()['services']['world']['pid'],9);wait(lambda:state()['services']['world']['state']=='error','World child force-stop observed')
  assert w('list',query={'project':'ttkm-demo'})['drafts']
  action('start-world');wait(lambda:state()['services']['world']['state']=='ready','World recovers independently after forced exit')
  assert client('characters',bearer=tkn)[0]['id']==c['id']
  action('stop-world');assert state()['services']['world']['state']=='stopped';action('start-world');wait(healthy,'Hub stops/starts World independently')
  n=client('worlds')[0]['tick'];stop();proc=start();wait(healthy,'Hub restarts');wait(lambda:client('worlds')[0]['tick']>n,'World automatically resumes from saved tick')
  assert client('characters',bearer=tkn)[0]['id']==c['id']
  paused=w('pause',common);time.sleep(.7);assert client('worlds')[0]['tick']==paused['tick']
  assert not list((root/'workspace-data/platform/projects/ttkm-demo/worlds/runtime').glob('*.json'))
  print('PASS character survives restart; no live JSON in Platform; pause works',flush=True)
  stop();proc=None
 finally:
  if proc and proc.poll() is None:
   try:stop()
   except Exception:proc.terminate();proc.wait(timeout=40)
  log.close()
  if __import__('sys').exc_info()[0]:print((pathlib.Path(td)/'run.log').read_text()[-16000:])
