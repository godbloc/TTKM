'use strict';
const crypto=require('node:crypto');
// Sort object keys recursively, preserve arrays and JSON scalar representation.
function canonical(x){if(x===null||typeof x!=='object')return JSON.stringify(x);if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';}
function digest(value){return crypto.createHash('sha256').update(canonical(JSON.parse(JSON.stringify(value)))).digest('hex');}
module.exports={digest};
