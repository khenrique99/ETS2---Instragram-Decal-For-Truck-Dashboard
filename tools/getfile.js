const fs=require('fs'),zlib=require('zlib');const {city64}=require('./city.js');
const [pack,path,out]=process.argv.slice(2);
const fd=fs.openSync(pack,'r');const hdr=Buffer.alloc(20);fs.readSync(fd,hdr,0,20,0);const count=hdr.readUInt32LE(12),start=hdr.readUInt32LE(16);
const tbl=Buffer.alloc(count*32);fs.readSync(fd,tbl,0,tbl.length,start);const want=city64(path);
for(let i=0;i<count;i++){const o=i*32;if(tbl.readBigUInt64LE(o)!==want)continue;
 const off=Number(tbl.readBigUInt64LE(o+8)),fl=tbl.readUInt32LE(o+16),cs=tbl.readUInt32LE(o+28);
 const b=Buffer.alloc(cs);fs.readSync(fd,b,0,cs,off);const d=(fl&2)?zlib.inflateSync(b):b;fs.writeFileSync(out,d);console.log('ok',path,d.length);}
