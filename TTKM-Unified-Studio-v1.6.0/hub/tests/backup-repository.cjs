'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),A=require('node:assert/strict');
const t=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-repo-test-'));process.env.TTKM_STORAGE_CONFIG=path.join(t,'profile','storage.json');
const R=require('../backup-repository.cjs'),repo=path.join(t,'Kho tiếng Việt'),blocked=path.join(t,'live'),m=R.createManager({forbidden:()=>[blocked]});
try{
 fs.mkdirSync(repo);fs.mkdirSync(blocked);
 A.equal(m.list().root,path.join(t,'profile','Backups'));A(fs.existsSync(m.root()));
 fs.writeFileSync(path.join(repo,'old.ttkm.gz'),'demo');fs.writeFileSync(path.join(repo,'ignore.ttkm.gz.partial'),'partial');fs.writeFileSync(path.join(repo,'ignore.txt'),'txt');
 const selected=m.set(repo);A.equal(selected.items.length,1);A.equal(selected.items[0].name,'old.ttkm.gz');A.equal(R.createManager().list().root,repo);
 A.throws(()=>m.set(blocked),/ngoài/);A.equal(m.root(),repo);A.throws(()=>m.locate('../old.ttkm.gz'),/Chọn/);A.throws(()=>R.label('D:\\backup'),/đường dẫn/);A.equal(R.label('Bản abc'),'Bản-abc');
 const item=selected.items[0],url=m.ticket(item.id).url,key=url.split('/').pop();A.equal(m.redeem(key).file,path.join(repo,item.name));A.throws(()=>m.redeem(key),/hết hạn/);
 A.equal(m.restoreParent(repo),path.join(repo,'restored'));A(fs.statSync(path.join(repo,'restored')).isDirectory());
 const old=repo+' renamed';fs.renameSync(repo,old);A.throws(()=>m.list());A.equal(m.describe().root,repo);A.equal(m.set(old).items.length,1);A.equal(m.restoreParent(old),path.join(old,'restored'));
 console.log('PASS persistent default/custom repository, list filter, safe names/IDs, one-time ticket, generated restore parent, missing root refusal')
}finally{fs.rmSync(t,{recursive:true,force:true})}
