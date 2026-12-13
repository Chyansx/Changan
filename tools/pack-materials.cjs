/* Optional asset preparation. Runtime use needs only the generated script.
   Run with Node and sharp, passing a folder of the source 1K JPG maps
   listed in vendor/materials.md. All layers have identical mip levels. */
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');

const size=384;
const ids=['lacquered_cherry_wood','concrete_floor_worn_02','painted_plaster_wall','Metal048C'];
const fields=['diff','rough','nor_gl'];
const clamp=x=>Math.min(255,Math.max(0,Math.round(x)));

async function pack(dir){
  const result=Buffer.alloc(size*size*4*ids.length);
  for(const [layer,id] of ids.entries()){
    const names=layer===3?['Color','Roughness','NormalGL'].map(f=>id+'_1K-JPG_'+f):
      fields.map(f=>id+'_'+f+'_1k');
    const [paint,rough,normal]=await Promise.all(names.map(name=>
      sharp(path.join(dir,name+'.jpg')).resize(size,size).flip().removeAlpha().toColourspace('srgb').raw().toBuffer()));
    // Preserve the model's pigment. Recenter diffuse luminance and surface
    // roughness so that each can be applied as a signed variation to its base.
    const sum=[0,0,0,0],squares=[0,0,0,0];
    const values=i=>[.213*paint[i]+.715*paint[i+1]+.072*paint[i+2],rough[i],normal[i],normal[i+1]];
    for(let i=0;i<paint.length;i+=3){
      values(i).forEach((x,j)=>{sum[j]+=x;squares[j]+=x*x});
    }
    const count=size*size;
    const mean=sum.map(v=>v/count);
    const scale=squares.map((v,j)=>Math.min(j<2?7:4,29/Math.max(.1,Math.sqrt(v/count-mean[j]**2))));
    for(let i=0;i<count;i++){
      const off=4*(count*layer+i);
      values(3*i).forEach((x,j)=>{result[off+j]=clamp(128+scale[j]*(x-mean[j]))});
    }
  }
  // A local file can load a script even where browsers disallow fetching
  // binary data beside file:// pages. Leave no runtime CDN dependency.
  const lines=result.toString('base64').match(/.{1,4096}/g);
  const code='// CC0 material data. See materials.md and tools/pack-materials.cjs.\n'+
    'const finishFields={width:'+size+',depth:'+ids.length+',data:\n'+
    lines.map(line=>"'"+line+"'").join('+\n')+'};\n';
  fs.writeFileSync(path.join(__dirname,'..','vendor','material-fields.js'),code);
}
if(!process.argv[2])throw new Error('Pass the directory of uncompressed JPG source maps.');
pack(process.argv[2]).catch(err=>{console.error(err);process.exitCode=1});
