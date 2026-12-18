"""Run only from a disposable extracted bundle, with ports free."""
import os, json, pathlib, tempfile, shutil, subprocess, time, urllib.request as req
root=pathlib.Path(__file__).resolve().parents[2]; cfg=json.loads((root/'bundle.config.json').read_text())
base=lambda k:'http://127.0.0.1:'+str(cfg['ports'][k])
def fetch(k,url,data=None):
 h={}
 if data is not None:h={'Content-Type':'application/json','Origin':base(k)}
 with req.urlopen(req.Request(base(k)+url,headers=h,data=None if data is None else json.dumps(data).encode()),timeout=8) as r:return json.load(r)
def wait(fn,desc,timeout=55):
 end=time.monotonic()+timeout;last=None
 while time.monotonic()<end:
  try:
   v=fn()
   if v: print('PASS',desc,flush=True);return v
  except Exception as e:last=e
  time.sleep(.4)
 raise RuntimeError(desc+': '+repr(last))
def health(n,e,p):
 s=fetch('hub','/api/status');b=s.get('storageBinding') or {}
 if s['ready'] and s['catalogMatch'] and s['extensionCatalogMatch'] and s['worldCatalogMatch'] and all(v['state']=='ready' for v in s['services'].values()) and b.get('engine',{}).get('observedRoot')==str(e) and b['engine']['characters']==n and b['platform']['observedRoot']==str(p):return s
def stop(proc,where,env):
 subprocess.run(['node','hub/stop.cjs'],cwd=where,env=env,check=True,timeout=10);assert proc.wait(timeout=40)==0
with tempfile.TemporaryDirectory(prefix='ttkm-external-') as td:
 t=pathlib.Path(td);e=t/'Legacy TTKM';p=t/'Old Platform';e.mkdir();profile=t/'profile'/'storage.json';env={**os.environ,'TTKM_STORAGE_CONFIG':str(profile)}
 # Create representative existing saved character and Platform project via original services, not seed dummy.
 init=r'''
 const fs=require('fs'),L=require('./engine/app/core/db-runtime.cjs'),D=require('./engine/app/core/database.cjs'),P=require('./engine/packages/platform/storage.cjs'),B=require('./hub/storage.cjs');
 const [e,p]=process.argv.slice(1),rt=L.open(e,require('path').join(e,'core.sqlite'));rt.prepareWrite('/api/drafts/create');D.createDraft(rt.db,{name:'Stored Character',birthDate:'0600-01-01',gender:'nam',createdAtUtc:'0618-01-01T00:00:00.000Z'});rt.close();
 P.createStore(p).createProject({id:'saved-project',name:'Saved Project'});
 const lock=B.lockProfile();try{B.save({format:'TTKM.StorageBinding',version:1,engine:{mode:'existing',root:e},platform:{mode:'existing',root:p}})}finally{B.release(lock)}
 '''
 subprocess.run(['node','-e',init,str(e),str(p)],cwd=root,env=env,check=True)
 log=(t/'run.log').open('w')
 proc=None;where=root
 try:
  proc=subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT)
  wait(lambda:health(1,e,p),'SDK opens existing character DB; Platform opens existing project; all catalogs match')
  assert fetch('sdk','/api/project-data')['characters']==1
  projects=fetch('platform','/api/platform/projects')['data'];assert any(x['id']=='saved-project' for x in projects)
  fetch('sdk','/api/drafts/create',{'name':'New Stored Character','birthDate':'0601-01-01','gender':'nam','createdAtUtc':'0618-01-01T00:00:00.000Z'})
  wait(lambda:fetch('sdk','/api/project-data')['characters']==2,'SDK persists new character into existing root')
  assert not (root/'workspace-data/engine').exists()
  assert not (root/'workspace-data/platform').exists()
  print('PASS no new isolated Engine/Platform stores',flush=True)
  stop(proc,root,env);proc=None
  assert not (e/'.ttkm-unified-storage.lock').exists() and not (p/'.ttkm-unified-storage.lock').exists()
  where=t/'next-bundle';shutil.copytree(root,where,ignore=shutil.ignore_patterns('workspace-data'))
  proc=subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=where,env=env,stdout=log,stderr=subprocess.STDOUT)
  wait(lambda:health(2,e,p),'fresh extracted bundle reuses stable profile and both stored characters')
  stop(proc,where,env);proc=None
  e.rename(t/'missing-root')
  proc=subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=where,env=env,stdout=log,stderr=subprocess.STDOUT)
  wait(lambda: (s:=fetch('hub','/api/status'))['ready'] and s['storageAdmin']['error'], 'missing root leaves repair dashboard')
  assert fetch('hub','/api/status')['services']['sdk']['pid'] is None and not (where/'workspace-data/engine').exists()
  stop(proc,where,env);proc=None
  assert not pathlib.Path(str(profile)+'.lock').exists()
  print('PASS missing external root blocks runtime, no fresh data created',flush=True)
 finally:
  if proc and proc.poll() is None:
   try:stop(proc,where,env)
   except Exception:proc.terminate();proc.wait(timeout=15)
  log.close()
  if proc and proc.returncode not in (0,None):print((t/'run.log').read_text()[-2500:])
