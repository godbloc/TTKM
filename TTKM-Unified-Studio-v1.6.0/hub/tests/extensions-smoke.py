"""Run only on a disposable extracted copy with free ports. Restores demo selection."""
import json, pathlib, time, subprocess, urllib.request as req, urllib.error
root=pathlib.Path(__file__).resolve().parents[2]
cfg=json.loads((root/'bundle.config.json').read_text())
base=lambda k:'http://127.0.0.1:'+str(cfg['ports'][k])
def fetch(url,data=None,origin=None):
 headers={}
 if data is not None: headers['Content-Type']='application/json'
 if origin: headers['Origin']=origin
 with req.urlopen(req.Request(url,headers=headers,data=None if data is None else json.dumps(data).encode()),timeout=5) as r: return json.load(r)
def wait(fn,desc,timeout=45):
 end=time.monotonic()+timeout; last=None
 while time.monotonic()<end:
  try:
   v=fn()
   if v: print('PASS',desc,flush=True);return v
  except Exception as e:last=e
  time.sleep(.4)
 raise RuntimeError(desc+': '+repr(last))
def status(): return fetch(base('hub')+'/api/status')
def ext(route,data=None,origin=None): return fetch(base('sdk')+'/api/v1/extensions/'+route,data,origin)['data']
def healthy():
 s=status()
 return s if s['ready'] and s['catalogMatch'] and s['extensionCatalogMatch'] and all(v['state']=='ready' for v in s['services'].values()) else None
assert not (root/'workspace-data/run/bundle.lock').exists()
log=(root/'hub/tests/extensions-smoke.log').open('w')
p=subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=root,stdout=log,stderr=subprocess.STDOUT)
try:
 before=wait(healthy,'Hub, native SDK/Platform, extension SDK and DDS match')
 cat=ext('catalog'); assert len(cat['functions'])==1 and len(cat['rules'])==1
 assert before['docs']['pointer']['catalogHash']=='add5bf124557eca23b0b3e5ac4c1912ad3a1f0843376311fcd99185476f43940'
 with req.urlopen(base('sdk')+'/html/extensions/',timeout=5) as r: assert r.status==200 and 'Extension Studio' in r.read().decode()
 print('PASS plugin manager HTML served, baseline catalog unchanged',flush=True)
 context={'now':'0620-01-01T00:00:00.000Z','seed':1}
 body={'catalogHash':cat['catalogHash'],'functionId':'ext.world.market.pressure','packageVersion':'1.0.0','inputs':{'supply':10,'demand':16},'context':context}
 assert ext('execute',body)['outputs']['pressure']==1.6
 assert len(ext('dispatch',{'catalogHash':cat['catalogHash'],'topic':'world.market.tick','eventId':'test:1','inputs':body['inputs'],'context':context})['proposals'])==1
 print('PASS live function execution and event dispatch',flush=True)
 for origin in [None,'https://remote.invalid']:
  try: ext('disable',{'id':'ext.world.shortage'},origin)
  except urllib.error.HTTPError as e: assert e.code==403
  else: raise AssertionError('Origin should be rejected')
 print('PASS mutation origin guard',flush=True)
 off=ext('disable',{'id':'ext.world.shortage'},base('sdk'))
 assert not off['rules']
 def changed():
  s=healthy()
  return s if s and s['docs']['pointer']['extensionCatalogHash']==off['catalogHash'] and s['docs']['manifest']['extensionRuleCount']==0 else None
 after=wait(changed,'disable addon triggers DDS snapshot automatically')
 assert after['services']['sdk']['pid']==before['services']['sdk']['pid'] and not after['restartRequired']
 print('PASS live selection without runtime restart',flush=True)
 # Read public catalog summary from viewer snapshot.
 release=after['docs']['pointer']['releaseId']
 summary=fetch(base('dds')+'/bridge-data/snapshots/'+release+'/reference/extensions/catalog.json')
 assert summary['ruleCount']==0 and summary['catalogHash']==off['catalogHash']
 try: ext('execute',body)
 except urllib.error.HTTPError as e: assert e.code==400
 else: raise AssertionError('Stale hash accepted')
 print('PASS DDS leaf and stale extension contract rejection',flush=True)
 restored=ext('enable',{'id':'ext.world.shortage','version':'1.0.0'},base('sdk'))
 assert restored['catalogHash']==cat['catalogHash']
 wait(lambda:(s:=healthy()) and s['docs']['pointer']['releaseId']==before['docs']['pointer']['releaseId'],'restore activation reselects original snapshot')
 subprocess.run(['node','hub/stop.cjs'],cwd=root,check=True,timeout=10)
 assert p.wait(timeout=30)==0
 print('PASS stop all services',flush=True)
finally:
 if p.poll() is None:
  try: subprocess.run(['node','hub/stop.cjs'],cwd=root,timeout=10);p.wait(timeout=30)
  except Exception:p.terminate();p.wait(timeout=10)
 log.close()
