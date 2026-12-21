// Project solid faces against the two terraces. The result is a small
// run-length encoded footprint of obstacles at ankle through head height.
// The very same stair profiles and terrain interpolators run in the viewer.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const T=require('../vendor/three.min.js');
const root=path.join(__dirname,'..');
const target=path.join(root,'vendor','xuandu-paths.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');

function survey(){
  const files=['scene-kit.js','pavilion-ornament.js','architecture.js','court-casting.js'];
  for(const [,f]of read('index.html').matchAll(/<script defer src="(xuandu[\w-]*\.js)/g))files.push(f);
  const api=vm.runInNewContext(files.map(read).join('\n')+
    '\n;({xuanduModel,xuanduFloor,xuanduFinish})',{Math,Number});
  const scene=new T.Scene(),map=api.xuanduModel(T,scene,{});
  return {scene,floor:(x,z)=>api.xuanduFloor(map,x,z),m:api.xuanduFinish};
}

const projectTerraces=require('./project-terraces.cjs');
const {scene,floor,m}=survey();
const skip=new Set([m.earth,m.pool,m.falls,m.frond,m.grass,m.blossom,m.reedLeaf,m.padLeaf]);
const scale=16;
const {left,back,width,height,data}=projectTerraces({
  scene,floor,skip,skipSection:'range',left:-104,back:-104,scale,
  width:209*scale,height:194*scale,low:-.24,high:13.83
});
const result='// Rebuild with node tools/bake-xuandu-paths.cjs.\nconst xuanduPaths={left:'+left+
  ',back:'+back+',scale:'+scale+',width:'+width+',height:'+height+',data:\n'+
  data.match(/.{1,4096}/g).map(s=>"  '"+s+"'").join('+\n')+'\n};\n';
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==result)throw Error('Stale Xuandu paths');
}else fs.writeFileSync(target,result);
console.log('Xuandu paths:',width,'by',height,data.length,'encoded bytes');
