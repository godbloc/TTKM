import pathlib,re,json,hashlib,csv,subprocess
root=pathlib.Path(__file__).resolve().parents[2]
out=pathlib.Path(__file__).parent
core=root/'app/core'
platform={'atlas','dialogue','narrative','npc-editor','npc-registry','portraits','huyen-editor','project-data','forge','character-engine'}
sdk={'database','database-manager','db-layout','db-runtime','server-settings','web-api','browser-launch','atlas-start','ai-provider','ai-settings','character-origin','karma-store','skill-profiles'}
rows=[]
for p in sorted(core.rglob('*')):
 if not p.is_file():continue
 rel=p.relative_to(core).as_posix(); s=p.read_text(errors='replace'); stem=p.stem
 deps=re.findall(r"require\(['\"]([^'\"]+)['\"]\)",s)
 flags=[k for k,pat in {'filesystem':r'node:fs|readFileSync|writeFileSync','database':r'node:sqlite|\bdb\.prepare|\bdb\.exec','network':r'node:http|\bfetch\(','dom':r'\bdocument\.|localStorage','clock':r'Date\.now\(|new Date\(\)','random':r'Math\.random\(|randomUUID\(|randomBytes\(','vm':r'node:vm|vm\.runInContext'}.items() if re.search(pat,s)]
 if stem in platform: target='Platform / split mixed logic'
 elif stem in sdk:target='SDK'
 elif p.suffix in ('.html','.css') or 'dom' in flags:target='SDK Lab or Platform UI / review'
 elif 'database' in flags or 'filesystem' in flags or 'network' in flags or 'vm' in flags:target='Mixed / extract before Engine'
 else:target='Engine candidate / review'
 rows.append(dict(path='app/core/'+rel,target=target,flags=flags,requires=deps,sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
for p in sorted((root/'app/public').glob('*')):
 if p.is_file():rows.append(dict(path=p.relative_to(root).as_posix(),target='Platform UI' if re.search('atlas|dialogue|narrative|builder|editor|character-saves|project-data|forge|chan-nhan',p.name) else 'SDK UI / review',flags=['ui'],requires=[],sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
for p in sorted((root/'html').rglob('*')):
 if p.is_file():rows.append(dict(path=p.relative_to(root).as_posix(),target='Platform example' if '/game/' in p.as_posix() or '/starter/' in p.as_posix() else 'SDK UI / client',flags=[],requires=[],sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
(out/'inventory.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
with (out/'inventory.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
print(len(rows))
