'use strict';
const fs=require('node:fs'),M=require('../packages/sdk').extensions;
try{
 const [cmd,a,b]=process.argv.slice(2);
 const result=cmd==='list'?M.inventory():cmd==='catalog'?M.catalog():cmd==='install'?M.install(JSON.parse(fs.readFileSync(a,'utf8'))):cmd==='enable'?M.activate(a,b):cmd==='disable'?M.disable(a):cmd==='execute'?M.execute(JSON.parse(fs.readFileSync(a,'utf8'))):cmd==='dispatch'?M.dispatch(JSON.parse(fs.readFileSync(a,'utf8'))):null;
 if(result===null)throw Error('Usage: node plugins/cli.cjs list|catalog|install FILE|enable ID VERSION|disable ID|execute FILE|dispatch FILE');
 console.log(JSON.stringify(result,null,2))
}catch(e){console.error(e.message);process.exitCode=1}
