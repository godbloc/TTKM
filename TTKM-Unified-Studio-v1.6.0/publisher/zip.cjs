'use strict';
// Small bounded ZIP codec for publisher-generated normal ZIPs. No ZIP64, links,
// encrypted files, data descriptors, or arbitrary archive extraction.
const z=require('node:zlib'),MAX=16*1024*1024,MAX_FILES=80;
const A=(x,m)=>{if(!x)throw Error(m)};
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc(b){let n=0xffffffff;for(const v of b)n=table[(n^v)&255]^(n>>>8);return (n^0xffffffff)>>>0}
function nameOK(s){return typeof s==='string'&&s.length<=180&&s.split('/').every(x=>/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(x)&&!x.endsWith('.')&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(x))}
function pack(files){
 const names=Object.keys(files),parts=[],central=[];let pos=0,total=0;
 A(names.length>0&&names.length<=MAX_FILES,'ZIP file limit');
 for(const name of names){A(nameOK(name),'Invalid ZIP path');let b=Buffer.from(files[name]),n=Buffer.from(name);total+=b.length;A(total<=MAX,'ZIP total limit');let comp=z.deflateRawSync(b),h=Buffer.alloc(30),c=Buffer.alloc(46),sum=crc(b);
 h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);h.writeUInt32LE(sum,14);h.writeUInt32LE(comp.length,18);h.writeUInt32LE(b.length,22);h.writeUInt16LE(n.length,26);
 c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(8,10);c.writeUInt32LE(sum,16);c.writeUInt32LE(comp.length,20);c.writeUInt32LE(b.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(pos,42);
 parts.push(h,n,comp);central.push(c,n);pos+=h.length+n.length+comp.length;
 }
 const cd=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(names.length,8);end.writeUInt16LE(names.length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(pos,16);return Buffer.concat([...parts,cd,end])
}
function unpack(b){
 A(Buffer.isBuffer(b)&&b.length>=22&&b.length<=MAX,'Invalid ZIP size');const e=b.length-22;
 A(b.readUInt32LE(e)===0x06054b50&&b.readUInt16LE(e+4)===0&&b.readUInt16LE(e+6)===0&&b.readUInt16LE(e+20)===0,'Expected standard ZIP without comments');
 const count=b.readUInt16LE(e+10),size=b.readUInt32LE(e+12),start=b.readUInt32LE(e+16);A(count&&count<=MAX_FILES&&count===b.readUInt16LE(e+8)&&start+size===e,'Invalid central directory');
 const files=Object.create(null),seen=new Set(),ranges=[];let p=start,total=0;
 for(let i=0;i<count;i++){
  A(p+46<=e&&b.readUInt32LE(p)===0x02014b50,'Invalid central entry');const flags=b.readUInt16LE(p+8),method=b.readUInt16LE(p+10),sum=b.readUInt32LE(p+16),cs=b.readUInt32LE(p+20),us=b.readUInt32LE(p+24),nl=b.readUInt16LE(p+28),el=b.readUInt16LE(p+30),cl=b.readUInt16LE(p+32),attr=b.readUInt32LE(p+38),off=b.readUInt32LE(p+42);
  A((flags===0||flags===0x800)&&(method===0||method===8)&&!el&&!cl&&!b.readUInt16LE(p+34)&&!(attr&0x10)&&((attr>>>28)===0||(attr>>>28)===8),'Unsupported ZIP entry (use Module Builder)');
  A(p+46+nl<=e&&off+30<=start&&b.readUInt32LE(off)===0x04034b50,'Invalid local entry');
  const name=b.subarray(p+46,p+46+nl).toString('utf8'),key=name.toLowerCase();A(nameOK(name)&&!seen.has(key),'Unsafe or duplicate ZIP path');seen.add(key);
  A(b.readUInt16LE(off+6)===flags&&b.readUInt16LE(off+8)===method&&b.readUInt32LE(off+14)===sum&&b.readUInt32LE(off+18)===cs&&b.readUInt32LE(off+22)===us&&b.readUInt16LE(off+26)===nl&&b.readUInt16LE(off+28)===0,'Local/central mismatch');const s=off+30+nl;A(s+cs<=start&&b.subarray(off+30,s).toString('utf8')===name,'ZIP bounds/name mismatch');
  total+=us;A(total<=MAX,'Expanded ZIP limit');let data=method===0?b.subarray(s,s+cs):z.inflateRawSync(b.subarray(s,s+cs),{maxOutputLength:Math.max(1,us)});A(data.length===us&&crc(data)===sum,'ZIP CRC/size mismatch');files[name]=Buffer.from(data);ranges.push([off,s+cs]);p+=46+nl;
 }
 A(p===e,'Unexpected central directory data');ranges.sort((a,b)=>a[0]-b[0]);let q=0;for(const [a,c] of ranges){A(a===q,'Overlapping/hidden ZIP local entries');q=c}A(q===start,'Unclaimed ZIP bytes');return files
}
module.exports={pack,unpack,nameOK,MAX};
