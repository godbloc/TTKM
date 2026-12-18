const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const packageRoot=path.resolve(__dirname,'../../packages/engine');
const {legacyFiles:files}=require('../../packages/engine/manifest.json');
const hash=crypto.createHash('sha256');
for(const f of files)hash.update(f).update(fs.readFileSync(path.join(packageRoot,'algorithms',f)));
for(const f of ['destiny/engine.cjs','destiny/config.json','destiny/config-v2.json','incarnation/engine.cjs','incarnation/config.json']){
 const b=fs.readFileSync(path.join(packageRoot,f));
 // Restore only the historical import spelling for the legacy data identity.
 const source=f.endsWith('.cjs')?b.toString('utf8').replace('./config.json','../../../conf/'+f.split('/')[0]+'/config.json'):b;
 hash.update(f).update(source);
}
hash.update('character-engine.cjs').update(fs.readFileSync(path.join(__dirname,'character-engine.cjs')));hash.update('equipment.cjs').update(fs.readFileSync(path.join(__dirname,'equipment.cjs')));hash.update('effects/index.cjs').update(fs.readFileSync(path.join(__dirname,'effects/index.cjs')));for(const f of ['addons/index.cjs','addons/status.cjs','addons/library.cjs','addons/forge-combat.cjs'])hash.update(f).update(fs.readFileSync(path.join(__dirname,f)));const engineHash=hash.digest('hex');
const priorHashes=['5b24125fce1941020415519b304d2ed5b9f57a020c723da1228d48039670db50',"48dc08b43aeadd6ae063e71e6ec43f71ad5779d65bb4de1d7d52da72df2ed4d6","34a544e5a5a498c7c82ebd40f8e8c8194912b6f17af50aecd72322ddba729153",'b947f5e954665fddee3be5e337f948bc679df2a4cbe8c67346a51250423c4b00','da13f5a08d66741775b5a4942ab4caf589e32e71b750e2acc3dd6cafb60be815','739e71867df6fe556da1f0219db7a699ba9b16ee3dba8e40689e7eb01ed24bf9','454de1c27e133e21e4989a9b0c7585bc6392ad7c70abb19384ea849cfe7e36bd','7f7b8349677b356714440ac7d9b040eb23b47077b40a72a65aaace53c11308de'];
priorHashes.push('6a2183f824b154f496277d847a743d3d44954798e2c485e2b275b99aec82fc24');
priorHashes.push('1a123ea1b6a0e8ea00404d3da556f97631ef67c92146135ae6c7ff1c15094fdb');
priorHashes.push('295ff31fc60ead5ecc40f7edc129afd85a4f2ff22c105e53b070cf3bd9943b94');
priorHashes.push('4f6aefc90e17e040506b076d04dc2d7581309df875af0fa492097e299bba01f5'); // V6.7.14
const previousHash='1c07e71320c21929aa0574c6f0d445abbb3857791c5af59f590873a44ea5bd1e';priorHashes.push('b63f28d28f465b0f0ecd5aeb92c86009283a92c7e77983f18681ce41397d82a9');
priorHashes.push('9690ec964a072e6f7e3fb783fbbd9ebbfcc82d9b71e2f09ff5806076cc687627');
priorHashes.push('b0a4bc186e9b73e447e00953de4ac76af94ee260a69b4dccefc3ea7884673550');
priorHashes.push('28a0d876afbef24a41f260776154824dadcd4fadd3257ce1634df8a3dc2ea6fd');
priorHashes.push("e7c2595654ca27ceb60f2794941310c41529a697fd06afe80ab8cfee0a091238");
priorHashes.push('f212924ebf97a8c873110cd72f9a9b55dbaecf2fdc3dc5ab9a29fabb2a7f84d7');
priorHashes.push('f2ed0be43a99af0dbee8c685938acd74ff2c78b1934cf52c96a714bce474fbba');
priorHashes.push('1d860e65c94c1fa33a4b3440ce63aa514f4f6b6a1653fcbb9dfb037107581974');
priorHashes.push('73a2cfc8ceb9aaaa53c3548332e99996236550307f18708a167a6f3e635110f6');
priorHashes.push("8606cf27fbf0b9bb03243c470e39cdd17b071aa43d7ad5102c0f92827f5110cd");
priorHashes.push('de26a0f86b3a5e2f28a9e00916e8e0914a0ef921f87989b3f5e00622d21d7e38');
priorHashes.push("6c96fd7e5264f6545a2925b714e8fba0e65d1377ceae269fdb96c406555414ca");
// Verified hashes of the released ZIPs, not arbitrary database hashes.
priorHashes.push('162ee076ad2d366d7f2f6521a1a3f3b45cf23a2899f9f844a36e8b1c96726db6'); // 6.6.21
priorHashes.push('35451b70064ec1e51bc86fa1a66355f227dca879530b0bdfc6434126decd2b1d'); // 6.6.22
priorHashes.push('274425357a7fd3581a1caed815eee3cce5ef95ba945ffd3e1379c389e25e6a26'); // 6.6.23
priorHashes.push('221430c2992d00270106aa97bee8e8f56abd9048f173f1ba9cdd112731c7adf2');
priorHashes.push('d211b15684b8a561e1d6850a0b50975cc95797ce3b542d2c87b3cbf7b2565aef');
priorHashes.push('7f9fe3cccc89c1539b7f994fe1f1f73497b4eb3d9b60c5ac96d2197009158a8c');

module.exports=require('../../packages/engine/runtime.cjs')({engineHash,previousHash,priorHashes});
