'use strict';
// CLI for an offline catalog import in Game Platform. No database or HTTP server.
const fs=require('node:fs'),path=require('node:path'),S=require('../../packages/sdk');
const output=path.resolve(process.argv[2]||path.join(__dirname,'TTKM-node-catalog.json'));
fs.writeFileSync(output,JSON.stringify(S.nodeCatalog(),null,2)+'\n');
console.log(output);
