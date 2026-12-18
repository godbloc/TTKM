"""Run on a disposable bundle only, with all four configured ports available."""
import pathlib,tempfile,subprocess,os,json,time,urllib.request as req,socket
root=pathlib.Path(__file__).resolve().parents[2]
cfg=json.loads((root/'bundle.config.json').read_text()); ports=cfg['ports'];url='http://127.0.0.1:'+str(ports['hub'])+'/api/status'
def fetch(url):
 with req.urlopen(url,timeout=2) as r:return json.load(r)
def wait(fn,msg,timeout=75):
 end=time.monotonic()+timeout
 while time.monotonic()<end:
  try:
   if v:=fn():print('PASS',msg,flush=True);return v
  except Exception:pass
  time.sleep(.2)
 raise RuntimeError(msg)
def free():
 for p in ports.values():
  with socket.socket() as s:
   s.settimeout(.3)
   if s.connect_ex(('127.0.0.1',p))==0:return False
 return True
def healthy():
 s=fetch(url)
 return s if s['ready'] and s['services']['sdk']['state']=='ready' and s['services']['platform']['state']=='ready' and s['storageBinding']['engine']['characters']==1 else None
with tempfile.TemporaryDirectory(prefix='ttkm-lock-smoke-') as td:
 t=pathlib.Path(td);prof=t/'profile'/'storage.json';eng=t/'engine';plat=t/'platform';eng.mkdir();env={**os.environ,'TTKM_STORAGE_CONFIG':str(prof)}
 init="""
const fs=require('fs'),L=require('./engine/app/core/db-runtime.cjs'),D=require('./engine/app/core/database.cjs'),P=require('./engine/packages/platform/storage.cjs'),B=require('./hub/storage.cjs');
const [e,p]=process.argv.slice(1),rt=L.open(e,require('path').join(e,'core.sqlite'));rt.prepareWrite('/api/drafts/create');D.createDraft(rt.db,{name:'Lock Sentinel',birthDate:'0600-01-01',gender:'nam',createdAtUtc:'0618-01-01T00:00:00.000Z'});rt.close();P.createStore(p).createProject({id:'lock-project',name:'Lock Test'});const l=B.lockProfile();try{B.save({engine:{mode:'existing',root:e},platform:{mode:'existing',root:p}})}finally{B.release(l)}
"""
 subprocess.run(['node','-e',init,str(eng),str(plat)],cwd=root,env=env,check=True)
 profile_before=prof.read_bytes();dead=int(subprocess.check_output(['node','-p','process.pid']).decode())
 run=root/'workspace-data'/'run';run.mkdir(parents=True,exist_ok=True)
 lockfiles=[run/'bundle.lock',pathlib.Path(str(prof)+'.lock'),eng/'.ttkm-unified-storage.lock',plat/'.ttkm-unified-storage.lock']
 for i,f in enumerate(lockfiles):
  f.write_text('corrupt' if i%2 else json.dumps({'pid':os.getpid(),'host':'stale-host'}))
  pathlib.Path(str(f)+'.recovery').mkdir(exist_ok=True)
 worlddir=plat/'projects'/'lock-project'/'worlds'/'runtime';worlddir.mkdir(parents=True)
 worldlock=worlddir/'test.json.lock';worldlock.touch()
 pluginlock=root/'engine'/'plugins'/'.registry.lock';pluginlock.touch()
 buildlock=root/'dds'/'bridge-data'/'build.lock';buildlock.touch()
 log=(t/'run.log').open('w');proc=None
 def start():return subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT)
 def stop():subprocess.run(['node','hub/stop.cjs'],cwd=root,env=env,check=True,timeout=10);assert proc.wait(timeout=40)==0
 try:
  proc=start();wait(healthy,'legacy malformed/reused PID markers and recovery guards cleared')
  assert prof.read_bytes()==profile_before
  assert all(not f.exists() and not pathlib.Path(str(f)+'.recovery').exists() for f in lockfiles)
  assert not worldlock.exists() and not pluginlock.exists()
  wait(lambda:not buildlock.exists() and fetch(url)['services']['bridge']['state']=='ready','DDS stale build.lock removed and build published')
  assert all(pathlib.Path(str(f)+'.lease.sqlite').exists() for f in lockfiles)
  # A second attempt cannot take the live lock or change the profile.
  q=subprocess.run(['node','hub/start.cjs','--no-browser'],cwd=root,env=env,capture_output=True,timeout=20)
  assert q.returncode!=0 and healthy()
  print('PASS duplicate startup blocked, original runtime healthy',flush=True)
  proc.kill();proc.wait(timeout=10);proc=None
  proc=start();wait(healthy,'restart after forced shutdown preserves saved character and root')
  assert prof.read_bytes()==profile_before
  stop();proc=None
  assert not any(f.exists() for f in lockfiles)
  print('PASS normal stop releases leases; no legacy markers remain',flush=True)
 finally:
  if proc and proc.poll() is None:
   try:stop()
   except Exception:proc.kill();proc.wait()
  log.close()
  if __import__('sys').exc_info()[0]:print((t/'run.log').read_text()[-12000:])
