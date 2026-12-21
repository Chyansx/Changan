/* Optional asset preparation. Runtime use needs only the generated script.
   Run with Node and sharp, passing a folder of the source 1K JPG maps
   listed in vendor/materials.md. All layers have identical mip levels. */
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');

const size=384;
const market=process.argv.includes('--west');
const court=process.argv.includes('--court');
const valley=process.argv.includes('--xuandu');
const quarry=process.argv.includes('--guishi');
if([market,court,valley,quarry].filter(Boolean).length>1)throw new Error('Pack one material set at a time.');
const ids=quarry?['wood_table_worn','sandstone_cracks','rust_coarse_01']:
  valley?['leafy_grass','grass_path_2','mossy_rock','chinese_cedar_bark']:court?['brown_leather','rusty_metal_02']:market?
  ['stone_pavers','dark_wood','wood_peeling_paint_weathered','rough_linen','quatrefoil_jacquard_fabric']:
  ['lacquered_cherry_wood','concrete_floor_worn_02','painted_plaster_wall','Metal048C'];
const depth=ids.length+(market?2:0);
const fields=['diff','rough','nor_gl'];
const clamp=x=>Math.min(255,Math.max(0,Math.round(x)));

async function pack(dir){
  const result=Buffer.alloc(size*size*4*depth);
  const image=name=>sharp(path.join(dir,name+'.jpg')).resize(size,size).flip()
    .removeAlpha().toColourspace('srgb').raw().toBuffer();
  for(const [layer,id] of ids.entries()){
    const names=id==='Metal048C'?['Color','Roughness','NormalGL'].map(f=>id+'_1K-JPG_'+f):
      fields.map(f=>id+'_'+(id==='brown_leather'&&f==='diff'?'albedo':f)+'_1k');
    const [paint,rough,normal]=await Promise.all(names.map(image));
    if(market){
      // Keep the source reflectance, roughness and tangent normals. The
      // next slice holds the remaining red and blue channels of the two
      // surfaces that use the scanned colour as well as the relief.
      const count=size*size;
      for(let i=0;i<count;i++){
        const off=4*(layer*count+i),p=3*i;
        result[off]=paint[p+(layer<2?1:0)];
        result[off+1]=rough[p];
        result[off+2]=normal[p];
        result[off+3]=normal[p+1];
        if(layer<2){
          const extra=4*(ids.length*count+i)+2*layer;
          result[extra]=paint[p];result[extra+1]=paint[p+2];
        }
      }
      continue;
    }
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
  if(market){
    const [tile,moss]=await Promise.all(['grey_roof_tiles_diff_1k','concrete_moss_diff_1k'].map(image));
    for(let i=0;i<size*size;i++){
      const base=4*((depth-1)*size*size+i);
      for(let j=0;j<3;j++)result[base+j]=tile[3*i+j];
      result[base+3]=moss[3*i+1];
    }
  }
  // A local file can load a script even where browsers disallow fetching
  // binary data beside file:// pages. Leave no runtime CDN dependency.
  const lines=result.toString('base64').match(/.{1,4096}/g);
  const code='// CC0 material data. See materials.md and tools/pack-materials.cjs.\n'+
    'const '+(quarry?'guishiFields':valley?'xuanduFields':court?'courtFields':market?'marketFields':'finishFields')+'={width:'+size+',depth:'+depth+',data:\n'+
    lines.map(line=>"'"+line+"'").join('+\n')+'};\n';
  const file=quarry?'guishi-fields.js':valley?'xuandu-fields.js':court?'court-fields.js':market?'market-fields.js':'material-fields.js';
  fs.writeFileSync(path.join(__dirname,'..','vendor',file),code);
}
if(!process.argv[2])throw new Error('Pass the directory of uncompressed JPG source maps.');
pack(process.argv[2]).catch(err=>{console.error(err);process.exitCode=1});
