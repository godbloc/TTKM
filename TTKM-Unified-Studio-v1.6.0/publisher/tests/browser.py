"""Optional local Chromium / Playwright browser smoke; disposable bundle."""
import pathlib,tempfile,subprocess,os,json,time,urllib.request as u
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[2];ports=json.loads((root/'bundle.config.json').read_text())['ports'];hub=f"http://127.0.0.1:{ports['hub']}";platform=f"http://127.0.0.1:{ports['platform']}"
with tempfile.TemporaryDirectory(prefix='ttkm-browser-') as td:
 t=pathlib.Path(td);env={**os.environ,'TTKM_STORAGE_CONFIG':str(t/'profile'/'storage.json')};log=(t/'server.log').open('w')
 p=subprocess.Popen(['node','hub/start.cjs','--no-browser'],cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT)
 try:
  for i in range(200):
   try:
    with u.urlopen(hub+'/api/status',timeout=1) as r:s=json.load(r)
    if s['ready'] and s['services']['platform']['state']=='ready':break
   except Exception:pass
   time.sleep(.2)
  else:raise RuntimeError('Hub not ready')
  update=t/'editor.ttkm-module.zip';subprocess.run(['node','publisher/build-module.cjs','publisher/sources/node-editor-ux',str(update)],cwd=root,check=True)
  with sync_playwright() as pw:
   executable=os.environ.get('TTKM_TEST_BROWSER');browser=pw.chromium.launch(**({'executable_path':executable} if executable else {}),headless=True,args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':1440,'height':950});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
   page.goto(hub+'/#publisher');page.locator('#moduleList .module-row').first.wait_for();assert page.locator('#moduleList .module-row').count()==4
   page.locator('#moduleFile').set_input_files(str(update));page.get_by_text('Đã cài ttkm.world.node-editor 1.1.0',exact=False).wait_for(timeout=20000)
   row=page.locator('.module-row').filter(has_text='World Node Editor');row.locator('select').select_option('1.1.0');row.get_by_role('button',name='Activate').click();row.get_by_text('Active 1.1.0',exact=False).wait_for(timeout=15000)
   page.locator('#publisher').screenshot(path='/tmp/ttkm-publisher-ui.png');print('PASS browser Hub module import, activate and UI',flush=True)
   page.goto(platform+'/world-editor.html');page.locator('#demo').click();page.locator('#nodeFind').fill('pressure');page.locator('#findNext').click();assert page.locator('#status').inner_text().startswith('Node ')
   page.locator('#focusCanvas').click();assert page.locator('body').get_attribute('class') and 'focus-canvas' in page.locator('body').get_attribute('class');page.keyboard.press('Escape');assert 'focus-canvas' not in (page.locator('body').get_attribute('class') or '')
   print('PASS browser versioned UI assets, node search and focus',flush=True)
   page.goto(platform+'/simulation.html');page.wait_for_function("document.getElementById('graph').value.includes('TTKM.WorldGraph')");page.locator('#runA').click();page.get_by_text('Scenario A hoàn tất',exact=False).wait_for(timeout=20000);page.locator('#runB').click();page.get_by_text('Scenario B hoàn tất',exact=False).wait_for(timeout=20000);assert page.locator('#summary .metric').count()==2 and page.locator('#ledger tbody tr').count()>0
   page.screenshot(path='/tmp/ttkm-simulation-ui.png');assert not errors,errors;print('PASS browser Scenario Lab A/B, metrics, causal table, no JS errors',flush=True)
   browser.close()
 finally:
  try:subprocess.run(['node','hub/stop.cjs'],cwd=root,env=env,check=True,timeout=10);p.wait(30)
  except Exception:p.kill();p.wait()
  log.close()
  if __import__('sys').exc_info()[0]:print((t/'server.log').read_text()[-7000:])
