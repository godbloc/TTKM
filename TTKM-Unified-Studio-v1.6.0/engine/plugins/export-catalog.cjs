'use strict';
const fs=require('node:fs'),M=require('../packages/sdk').extensions,output=process.argv[2];
if(!output)throw Error('Output path required');fs.writeFileSync(output,JSON.stringify(M.catalog(),null,2)+'\n');
