"""Run on a disposable copy, free ports; creates external temp data."""
import json,os,pathlib,tempfile,subprocess,time,urllib.request as req,urllib.error,urllib.parse,shutil
root=pathlib.Path(__file__).resolve().parents[2]; cfg=json.loads((root/'bundle.config.json').read_text())
base=lambda k:'http://127.0.0.1:'+str(cfg['ports'][k])
def request(k,url,data=None,token=None,origin=True):
 h={}
 if data is not None:
  h['Content-Type']='application/json'
  if origin:h['Origin']=base(k)
 if token:h['X-TTKM-Session']=token
 with req.urlopen(req.Request(base(k)+url,headers=h,data=None if data is None else json.dumps(data).encode()),timeout=20) as r:return json.load(r)
def client(route,data=None,bearer=None):
 h={'Origin':base('world'),'Content-Type':'application/json'}
 if bearer:h['Authorization']='Bearer '+bearer
 with req.urlopen(req.Request(base('world')+'/api/client/'+route,headers=h,data=None if data is None else json.dumps(data).encode()),timeout=20) as r:return json.load(r)['data']
def state():return request('hub','/api/status')
def admin(kind,data):return request('hub','/api/storage/'+kind,data,state()['token'])
def wait(fn,desc,timeout=90):
 end=time.monotonic()+timeout;last=None
 while time.monotonic()<end:
  try:
   v=fn()
   if v:print('PASS',desc,flush=True);return v
  except Exception as e:last=e
  time.sleep(.25)
 raise RuntimeError(desc+': '+repr(last))
def healthy():
 s=state();return s if s['ready'] and not s['runtimeBusy'] and s['services']['sdk']['state']=='ready' and s['services']['platform']['state']=='ready' else None
def job(kind,data,want='success'):
 id=admin(kind,{**data,'confirmed':True})['id']
 def ended():
  s=state();t=s['storageAdmin']['task']
  return t if t['id']==id and t['state']!='running' and not s['runtimeBusy'] else None
 t=wait(ended,kind+' finished')
 assert t['state']==want,t
 return t
def w(route,data=None,query=None):
 return request('platform','/api/world/'+route+('?' + urllib.parse.urlencode(query) if query else ''),data)['data']
with tempfile.TemporaryDirectory(prefix='ttkm-admin-') as td:
 t=pathlib.Path(td);profile=t/'profile'/'storage.json';env={**os.environ,'TTKM_STORAGE_CONFIG':str(profile)}
 e=t/'Original Engine';p=t/'Original Platform';e.mkdir()
 init="""
const fs=require('fs'),L=require('./engine/app/core/db-runtime.cjs'),D=require('./engine/app/core/database.cjs'),P=require('./engine/packages/platform/storage.cjs'),B=require('./hub/storage.cjs');
const [e,p]=process.argv.slice(1),rt=L.open(e,require('path').join(e,'core.sqlite'));rt.prepareWrite('/api/drafts/create');D.createDraft(rt.db,{name:'Admin Sentinel',birthDate:'0600-01-01',gender:'nam',createdAtUtc:'0618-01-01T00:00:00.000Z'});rt.close();P.createStore(p).createProject({id:'saved-project',name:'Saved Project'});
const lock=B.lockProfile();try{B.save({format:'TTKM.StorageBinding',version:1,engine:{mode:'existing',root:e},platform:{mode:'existing',root:p}})}finally{B.release(lock)}
"""
 subprocess.run(['node','-e',init,str(e),str(p)],cwd=root,env=env,check=True)
 # Extra files are part of full-root backup.
 (e/'custom.txt').write_text('sentinel asset data')
 log=(t/'run.log').open('w');proc=None;where=root
 def start():return subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=where,env=env,stdout=log,stderr=subprocess.STDOUT)
 def stop():
  subprocess.run(['node','hub/stop.cjs'],cwd=where,env=env,check=True,timeout=10);assert proc.wait(timeout=40)==0
 try:
  proc=start();wait(healthy,'initial existing Engine and Platform healthy')
  page=req.urlopen(base('hub')+'/').read().decode();assert all(x in page for x in ['Apply &amp; Reload','Restore &amp; Reload','browseDialog','Admin Dashboard','repositoryPath','backupName','archiveList']) and 'id="restoreFile"' not in page and 'id="restoreParent"' not in page
  assert any(x['path']==str(e) for x in admin('browse',{'path':str(t)})['data']['entries'])
  try:request('hub','/api/storage/browse',{'path':str(t)},origin=False)
  except urllib.error.HTTPError as ex:assert ex.code==403
  else:raise AssertionError('admin endpoint accepted unauthenticated request')
  print('PASS server folder browser and local session protection',flush=True)
  # Invalid apply restarts old runtime and preserves profile.
  raw=profile.read_bytes();bad=job('apply',{'engineRoot':str(t/'missing'),'platformRoot':str(p)},'error')
  assert profile.read_bytes()==raw and not (t/'missing').exists();wait(healthy,'invalid apply preserves old runtime')
  # Change to another physical directory, then switch back.
  e2=t/'Alternate Engine';shutil.copytree(e,e2,ignore=shutil.ignore_patterns('.ttkm-unified-storage.lock'))
  job('apply',{'engineRoot':str(e2),'platformRoot':str(p)})
  assert request('sdk','/api/project-data')['root']==str(e2)
  job('apply',{'engineRoot':str(e),'platformRoot':str(p)})
  assert request('sdk','/api/project-data')['root']==str(e)
  print('PASS apply/reload changes confirmed native SDK root',flush=True)
  # Persist representative World deployment/queue/ledger.
  g=w('demo');common={'project':'saved-project','id':g['id']}
  d=w('draft/save',{'project':'saved-project','graph':g,'expectedRevision':None})
  w('deploy',{**common,'revision':d['revision']})
  b=w('building/example',query=common);bd=w('building/save',{**common,'package':b,'expectedRevision':None});w('building/deploy',{**common,'revision':bd['revision']})
  player_token=client('session',{})['token'];player=client('join',{'project':common['project'],'world':common['id'],'locationId':'luu-ly-tran','requestId':'backup-player','input':{'name':'Backup World Player','birthDate':'0600-01-01','gender':'nam'}},player_token)
  w('step',{**common,'count':2})
  before=w('runtime',query=common);assert before['summary']['tick']==2
  repo=t/'Kho lưu trữ';repo.mkdir()
  default=admin('backups',{})['data'];assert pathlib.Path(default['root']).is_dir()
  admin('repository',{'path':str(repo)})
  try:admin('repository',{'path':str(e)})
  except urllib.error.HTTPError as ex:assert ex.code==400
  else:raise AssertionError('Active data root accepted as repository')
  assert admin('backups',{})['data']['root']==str(repo)
  result=job('backup',{'name':'abc'})['result'];file=pathlib.Path(result['file'])
  assert file.parent==repo and file.name.startswith('TTKM-Backup-abc-')
  item=next(x for x in admin('backups',{})['data']['items'] if x['name']==file.name)
  download=admin('download',{'backupId':item['id']})['data']['url']
  with req.urlopen(base('hub')+download,timeout=30) as stream:assert stream.read()==file.read_bytes()
  try:req.urlopen(base('hub')+download,timeout=5)
  except urllib.error.HTTPError as ex:assert ex.code==404
  else:raise AssertionError('Download ticket reused')
  print('PASS named backup in saved repository; list and one-time download',flush=True)
  def upload(raw,name):
   headers={'Content-Type':'application/octet-stream','X-TTKM-Session':state()['token'],'Origin':base('hub'),'X-TTKM-Backup-Name':urllib.parse.quote(name,safe='')}
   with req.urlopen(req.Request(base('hub')+'/api/storage/import',headers=headers,data=raw),timeout=30) as r:return json.load(r)['data']
  imported=upload(file.read_bytes(),file.name)
  assert (repo/imported['name']).read_bytes()==file.read_bytes()
  try:upload(file.read_bytes()[:-20],'broken.ttkm.gz')
  except urllib.error.HTTPError as ex:assert ex.code==400
  else:raise AssertionError('Corrupt import accepted')
  assert len(admin('backups',{})['data']['items'])==2 and not list(repo.glob('*.partial'))
  print('PASS browser-style import verified; corrupt import rejected',flush=True)
  assert file.is_file() and file.read_bytes()[:2]==b'\x1f\x8b' and result['files']>5
  assert request('sdk','/api/project-data')['characters']==1
  print('PASS single gzip packet, verified and runtime resumed',flush=True)
  # New server extracted bundle, separate profile, missing old location. Same source.
  stop();proc=None
  where=t/'new-server-bundle';shutil.copytree(root,where,ignore=shutil.ignore_patterns('workspace-data','.plugins-before-*','.plugins-rejected-*'))
  # New data has no access to old original roots.
  e.rename(t/'unmounted-engine');p.rename(t/'unmounted-platform')
  proc=start();wait(lambda:state()['ready'] and state()['storageAdmin']['error'],'missing root opens repair dashboard')
  assert not (where/'workspace-data/engine').exists() and state()['services']['sdk']['pid'] is None
  assert admin('backups',{})['data']['root']==str(repo)
  moved=t/'New server archives';repo.rename(moved);repo=moved;file=repo/file.name
  try:admin('backups',{})
  except urllib.error.HTTPError as ex:assert ex.code==400
  else:raise AssertionError('Missing configured repository silently substituted')
  admin('repository',{'path':str(repo)})
  broken=repo/'bad.ttkm.gz';raw_archive=file.read_bytes();broken.write_bytes(raw_archive[:-20])
  bad_id=next(x['id'] for x in admin('backups',{})['data']['items'] if x['name']==broken.name)
  old=profile.read_bytes();job('restore',{'backupId':bad_id},'error');assert profile.read_bytes()==old
  print('PASS truncated archive refused; no profile change',flush=True)
  # Different active plugin set on new host, restore automatically recovers original registry data.
  active=where/'engine/plugins/active.json';v=json.loads(active.read_text());v['active']=[a for a in v['active'] if a['id']!='ext.world.shortage'];active.write_text(json.dumps(v))
  restored=job('restore',{'backupId':item['id']})['result'];assert pathlib.Path(restored['root']).parent==repo/'restored' and restored['root']!=str(e)
  assert (pathlib.Path(restored['engine'])/'custom.txt').read_text()=='sentinel asset data'
  wait(healthy,'restored runtime healthy')
  assert request('sdk','/api/project-data')['characters']==1 and request('sdk','/api/project-data')['root']==restored['engine']
  after=w('runtime',query=common);assert before['summary']['tick']==after['summary']['tick'] and before['summary']['state']==after['summary']['state'] and before['events']==after['events'] and not after['summary']['catalogDrift']
  assert file.read_bytes()==raw_archive and (t/'unmounted-engine'/'custom.txt').read_text()=='sentinel asset data'
  assert pathlib.Path(restored['previousPlugins']).is_dir()
  assert client('characters',bearer=player_token)[0]['id']==player['id'] and state()['worldBinding']['root']==restored['world']
  print('PASS V2 restores World player and separate database root',flush=True)
  print('PASS migrated character, asset, project, World tick/state/ledger, plugin selection; source and backup unchanged',flush=True)
  stop();proc=None
  proc=start();wait(healthy,'new server starts with persistent restored paths');assert request('sdk','/api/project-data')['root']==restored['engine']
  stop();proc=None
 finally:
  if proc and proc.poll() is None:
   try:stop()
   except Exception:proc.terminate();proc.wait(timeout=40)
  log.close()
  if __import__('sys').exc_info()[0]:print((t/'run.log').read_text()[-14000:])
