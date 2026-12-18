'use strict';
const fs=require('node:fs'),path=require('node:path'),P=require('./package.cjs');
try{const [source,out]=process.argv.slice(2);if(!source||!out)throw Error('Usage: node publisher/build-module.cjs <source-folder> <output.ttkm-module.zip>');const b=P.build(path.resolve(source));fs.writeFileSync(path.resolve(out),b);console.log('TTKM_MODULE_BUILT '+out+' '+P.hash(b))}catch(e){console.error(e.message);process.exitCode=1}
