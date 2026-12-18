"""Full World Event integration test. Run on a disposable extracted bundle only."""
import json,pathlib,subprocess,time,urllib.request as req,urllib.error,urllib.parse
root=pathlib.Path(__file__).resolve().parents[2];cfg=json.loads((root/'bundle.config.json').read_text())
base=lambda k:'http://127.0.0.1:'+str(cfg['ports'][k])
def fetch(k,url,data=None,origin=False,token=None):
 headers={}
 if data is not None: headers['Content-Type']='application/json'
 if origin: headers['Origin']=base(k)
 if token: headers['X-TTKM-Session']=token
 with req.urlopen(req.Request(base(k)+url,headers=headers,data=None if data is None else json.dumps(data).encode()),timeout=10) as r:return json.load(r)
def w(route,data=None,query=None):
 q='?'+urllib.parse.urlencode(query) if query else ''
 return fetch('platform','/api/world/'+route+q,data,origin=data is not None)['data']
def wait(fn,desc,timeout=55):
 end=time.monotonic()+timeout;last=None
 while time.monotonic()<end:
  try:
   v=fn()
   if v:print('PASS',desc,flush=True);return v
  except Exception as e:last=e
  time.sleep(.4)
 raise RuntimeError(desc+': '+repr(last))
def health():
 s=fetch('hub','/api/status')
 return s if s['ready'] and s['catalogMatch'] and s['extensionCatalogMatch'] and s['worldCatalogMatch'] and all(v['state']=='ready' for v in s['services'].values()) else None
assert not (root/'workspace-data/run/bundle.lock').exists()
log=(root/'hub/tests/world-smoke.log').open('w')
def start():return subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=root,stdout=log,stderr=subprocess.STDOUT)
def stop(p):
 subprocess.run(['node','hub/stop.cjs'],cwd=root,check=True,timeout=10)
 assert p.wait(timeout=40)==0
p=start()
try:
 h=wait(health,'all services healthy and three catalogs match DDS')
 for page in ['world-editor.html','world-viewer.html','world-ui.js','world-editor.js','world-viewer.js','world.css']:
  with req.urlopen(base('platform')+'/'+page,timeout=5) as r:assert r.status==200 and len(r.read())>100
 print('PASS editor, viewer and assets served',flush=True)
 c=w('catalog')['world']; assert len(c['nodeKinds'])==10
 catalogHash=c['catalogHash'];snapshot=h['docs']['pointer']['releaseId']
 meta=fetch('dds','/bridge-data/snapshots/'+snapshot+'/reference/world/catalog.json')
 assert meta['catalogHash']==catalogHash
 print('PASS public World Node Catalog published in DDS',flush=True)
 g=w('demo');project='ttkm-demo';common={'project':project,'id':g['id']}
 compiled=w('compile',{'graph':g});assert compiled['valid']
 d=w('draft/save',{'project':project,'graph':g,'expectedRevision':None})
 assert compiled['revision']==d['revision'];s=w('deploy',{**common,'revision':d['revision']});assert s['tick']==0 and s['state']['pressure']==0
 print('PASS compile/save/deploy immutable World Graph',flush=True)
 try:fetch('platform','/api/world/step',{**common,'count':1})
 except urllib.error.HTTPError as e:assert e.code==403
 else:raise AssertionError('Mutation without same origin')
 print('PASS mutation requires same-origin',flush=True)
 w('step',{**common,'count':1});v=w('runtime',query=common)
 assert v['summary']['tick']==1 and v['summary']['state']['pressure']==1.6 and v['summary']['queueCount']==1
 rootEvent=w('event',query={**common,'eventId':v['events'][0]['id']})
 assert rootEvent['status']=='committed' and len(rootEvent['trace'])==7 and rootEvent['emitted'][0]['dueTick']==2
 w('step',{**common,'count':1});v=w('runtime',query=common);child=w('event',query={**common,'eventId':v['events'][0]['id']})
 assert child['event']['causeEventId']==rootEvent['event']['id'] and abs(v['summary']['state']['shortageSeverity']-.6)<1e-9
 print('PASS runtime ticks, state commits, queued causal child, node trace',flush=True)
 # Start/pause the real scheduler; no auto resume.
 w('start',{**common,'intervalMs':250})
 wait(lambda:(v:=w('runtime',query=common))['summary']['tick']>=3,'live scheduler advances ticks')
 paused=w('pause',common);time.sleep(.6);assert w('runtime',query=common)['summary']['tick']==paused['tick']
 print('PASS pause stops tick clock',flush=True)
 # Plugin changes invalidate the deployed world until restored, without affecting native SDK.
 fetch('sdk','/api/v1/extensions/disable',{'id':'ext.world.shortage'},True)
 wait(lambda:(v:=w('runtime',query=common))['summary']['catalogDrift'],'extension selection drift visible in World Viewer')
 try:w('step',{**common,'count':1})
 except urllib.error.HTTPError as e:assert e.code==409
 else:raise AssertionError('Stale world advanced')
 fetch('sdk','/api/v1/extensions/enable',{'id':'ext.world.shortage','version':'1.0.0'},True)
 wait(lambda:(s:=health()) and s['docs']['pointer']['worldCatalogHash']==catalogHash,'catalog restore re-enables pinned runtime')
 before=w('runtime',query=common);stop(p);p=start();wait(health,'Hub restarts with matching catalogs')
 after=w('runtime',query=common);assert before['summary']['tick']==after['summary']['tick'] and before['summary']['state']==after['summary']['state'] and before['events']==after['events'] and not after['summary']['running']
 print('PASS persisted world state/ledger after process restart',flush=True)
 stop(p)
finally:
 if p.poll() is None:
  try:stop(p)
  except Exception:p.terminate();p.wait(timeout=15)
 log.close()
