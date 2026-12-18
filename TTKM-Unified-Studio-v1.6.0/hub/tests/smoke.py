"""Integration QA. Run only on a stopped disposable copy; temporarily edits Engine source."""
import urllib.request as req, urllib.error, subprocess, pathlib, json, time, sys, os
root=pathlib.Path(__file__).resolve().parents[2]
cfg=json.loads((root/'bundle.config.json').read_text())
base=lambda k:'http://127.0.0.1:'+str(cfg['ports'][k])
engine_file=root/'engine/packages/engine/index.cjs'
raw=engine_file.read_bytes()
lock=root/'workspace-data/run/bundle.lock'

def j(url, headers=None, data=None):
    with req.urlopen(req.Request(url,headers=headers or {},data=data),timeout=4) as r: return json.load(r)
def wait(fn,description,timeout=55):
    end=time.monotonic()+timeout; error=None
    while time.monotonic()<end:
        try:
            result=fn()
            if result: print('PASS',description,flush=True); return result
        except Exception as e: error=e
        time.sleep(.35)
    raise RuntimeError(description+': '+repr(error))
def state(): return j(base('hub')+'/api/status')
def action(name):
    s=state()
    return j(base('hub')+'/api/action/'+name,{'Origin':base('hub'),'X-TTKM-Session':s['token']},b'')
log=open(root/'hub/tests/smoke-run.log','w',encoding='utf-8')
p=subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=root,stdout=log,stderr=subprocess.STDOUT)
try:
    def healthy():
        s=state()
        return s if s['ready'] and all(i['state']=='ready' for i in s['services'].values()) and s['catalogMatch'] is True else False
    before=wait(healthy,'all four services, DDS = runtime catalog')
    release=before['docs']['pointer']['releaseId']
    cat=before['docs']['pointer']['catalogHash']
    assert j(base('sdk')+'/api/v1/node-catalog')['data']['catalogHash']==cat
    assert j(base('platform')+'/api/platform/info')['data']['catalogHash']==cat
    path='/bridge-data/snapshots/'+release+'/manifest.json'
    assert j(base('dds')+path)['catalogHash']==cat
    for addr in [base('hub')+'/',base('hub')+'/app.js',base('sdk')+'/',base('platform')+'/',base('dds')+'/']:
        with req.urlopen(addr,timeout=4) as r: assert r.status==200
    print('PASS live HTML endpoints and snapshot',flush=True)
    try: j(base('hub')+'/api/action/stop',data=b'')
    except urllib.error.HTTPError as e: assert e.code==403
    else: raise AssertionError('missing origin not denied')
    print('PASS protected action',flush=True)
    other=subprocess.run(['node','hub/start.cjs','--no-browser'],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=10)
    assert other.returncode!=0 and state()['startedAt']==before['startedAt']
    print('PASS duplicate Hub refuses without disrupting original',flush=True)
    assert action('build')['ok']
    wait(lambda:state()['services']['bridge']['state']=='ready','manual build')
    assert action('toggle-watch')['autoBuild'] is False
    assert action('toggle-watch')['autoBuild'] is True
    print('PASS toggle automatic sync',flush=True)
    engine_file.write_bytes(raw+b'\n// Unified Studio QA source fingerprint only\n')
    def changed():
        s=state()
        return s if s['docs']['pointer']['releaseId']!=release and s['docs']['manifest']['sourceDrift'] and s['restartRequired'] and s['services']['bridge']['state']=='ready' else False
    after=wait(changed,'automatic source-change snapshot + sourceDrift + runtime restart required')
    assert after['docs']['pointer']['catalogHash']==cat
    assert action('restart-runtime')['ok']
    def restarted():
        s=healthy()
        return s if s and not s['runtimeBusy'] and not s['restartRequired'] and s['services']['sdk']['pid']!=before['services']['sdk']['pid'] and s['services']['platform']['pid']!=before['services']['platform']['pid'] else False
    wait(restarted,'runtime restarted against new source')
    engine_file.write_bytes(raw)
    wait(lambda:state()['docs']['pointer']['releaseId']==release and state()['services']['bridge']['state']=='ready','restored source reselects original release')
    subprocess.run(['node','hub/stop.cjs'],cwd=root,check=True,timeout=10)
    assert p.wait(timeout=35)==0 and not lock.exists()
    for k in ['hub','sdk','platform','dds']:
        try: req.urlopen(base(k)+'/',timeout=2)
        except urllib.error.URLError: pass
        else: raise AssertionError(k+' should stop')
    print('PASS graceful stop and all ports closed',flush=True)
finally:
    if engine_file.read_bytes()!=raw: engine_file.write_bytes(raw)
    if p.poll() is None:
        try: subprocess.run(['node','hub/stop.cjs'],cwd=root,timeout=5); p.wait(timeout=35)
        except Exception: p.terminate(); p.wait(timeout=10)
    log.close()
