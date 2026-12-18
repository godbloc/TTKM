'use strict';
const fs=require('node:fs'),W=require('./index.cjs');
if(!process.argv[2])throw Error('Output filename required');
fs.writeFileSync(process.argv[2],JSON.stringify(W.catalogs().world,null,2)+'\n');
