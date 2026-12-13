import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {cpSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,20);
const rows=JSON.parse(readFileSync('catalog.json','utf8'));
const ids=new Set(),numbers=new Set();
for(const {id,name,number,group,tracking,offset} of rows){
  if(typeof id!=='string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id) ||
     !Number.isSafeInteger(number) || number<1 || numbers.has(number) ||
     !name?.trim() || !['equipment','muscles','exercises'].includes(group) ||
     ![null,'strength','timed'].includes(tracking) || ![offset?.x,offset?.y].every(Number.isFinite))
    throw Error('Invalid catalog entry: '+id);
  ids.add(id);numbers.add(number);
}
rmSync('dist',{recursive:true,force:true});
cpSync('site','dist',{recursive:true});
const base='dist/catalog/v1';
mkdirSync(base+'/assets',{recursive:true});
const icons=rows.filter(row=>!row.retired).map(row=>{
  const file='artwork/'+row.id+'.webp';
  const full=readFileSync(file);
  const thumb=execFileSync('magick',[file,'-thumbnail','128x128','-strip','-quality','85','webp:-']);
  function asset(bytes,suffix){
    const path='assets/'+row.id+'.'+hash(bytes)+suffix+'.webp';
    writeFileSync(base+'/'+path,bytes);return path;
  }
  return {...row,version:hash(Buffer.concat([full,Buffer.from(JSON.stringify(row.offset))])),
    image:asset(full,''),thumbnail:asset(thumb,'.thumb')};
});
const revision=hash(JSON.stringify(icons));
writeFileSync(base+'/catalog.json',JSON.stringify({schemaVersion:1,revision,icons})+'\n');
writeFileSync('dist/.nojekyll','');
console.log(icons.length+' icons · '+revision);
