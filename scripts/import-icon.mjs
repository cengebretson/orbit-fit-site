// npm run icon:import -- path/to/art.webp "Exercise name" strength|timed|muscle|equipment
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,renameSync,unlinkSync} from 'node:fs';
import {extname,resolve} from 'node:path';

function importIcon(args) {
  const [source,title,type]=args, name=title?.trim(), kind={strength:'s',timed:'t',muscle:'m',equipment:'e'}[type];
  if(args.length!==3 || !name || !['s','t','m','e'].includes(kind) || !['.png','.webp'].includes(extname(source).toLowerCase()))
    throw Error('Usage: npm run icon:import -- artwork.webp "Exercise name" strength|timed|muscle|equipment (PNG also supported; requires ImageMagick)');
  const id=name.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(!id || id==='constructor') throw Error('Choose a name that produces a usable image ID.');
  const size=512, geometry=size+'x'+size;
  const frame=resolve(source)+'[0]';
  if(execFileSync('magick',[frame,'-format','%[opaque]','info:'],{encoding:'utf8'}).trim().toLowerCase()==='true')
    throw Error('Artwork needs a transparent background.');
  const webp=execFileSync('magick',[frame,'-auto-orient','-colorspace','sRGB','-resize',geometry,'-background','none','-gravity','center','-extent',geometry,'-strip','-quality','90','webp:-']);
  const alpha=execFileSync('magick',['webp:-','-alpha','extract','-depth','8','gray:-'],{input:webp});
  if(alpha.length!==size*size || !alpha.includes(0)) throw Error('Artwork needs a transparent background.');
  let mass=0,sumX=0,sumY=0,left=size,right=0,top=size,bottom=0;
  for(let i=0;i<alpha.length;i++){
    if(!alpha[i]) continue;
    const x=i%size,y=Math.floor(i/size);
    mass+=alpha[i];sumX+=x*alpha[i];sumY+=y*alpha[i];
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  if(!mass) throw Error('Artwork is fully transparent.');
  const offset=(sum,min,max)=>Number((100*((size-1)/2-(.7*sum/mass+.3*(min+max)/2))/size).toFixed(2));
  const catalog='catalog.json', pending=catalog+'.pending', image='artwork/'+id+'.webp';
  writeFileSync(pending,'',{flag:'wx'});
  let created=false;
  try {
    const rows=JSON.parse(readFileSync(catalog,'utf8'));
    if(rows.some(row=>row.id===id || row.name.toLowerCase()===name.toLowerCase()))
      throw Error('Name or ID already exists: '+name);
    rows.push({id,number:Math.max(0,...rows.map(row=>row.number))+1,name,
      group:kind==='m'?'muscles':kind==='e'?'equipment':'exercises',
      tracking:kind==='s'?'strength':kind==='t'?'timed':null,
      offset:{x:offset(sumX,left,right),y:offset(sumY,top,bottom)}});
    writeFileSync(pending,JSON.stringify(rows,null,2)+'\n');
    writeFileSync(image,webp,{flag:'wx'});created=true;
    renameSync(pending,catalog);
  } catch(error) {
    if(created) unlinkSync(image);
    unlinkSync(pending);
    throw error;
  }
  console.log('Imported '+name);

}
try {importIcon(process.argv.slice(2));}
catch(error){console.error(error.message);process.exitCode=1;}
