// Project the assembled chamber, the flanking galleries and both bridges
// onto one stair-aware contact grid. Only the run lengths go to the viewer.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const T=require('../vendor/three.min.js'),projectTerraces=require('./project-terraces.cjs');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const files=['scene-kit.js','pavilion-ornament.js','architecture.js','court-casting.js',
  'xuandu-plan.js','xuandu-joinery.js'];
for(const [,f] of read('index.html').matchAll(/<script defer src="(taiji[\w-]*\.js)/g))files.push(f);
const {taijiLevel,taijiModel}=vm.runInNewContext(files.map(read).join('\n')+
  '\n;({taijiLevel,taijiModel})',{Math,Number});
const scene=new T.Scene();
taijiModel(T,scene,{});
const scale=18,width=86*scale,height=243*scale,left=-43,back=-31;
const {data}=projectTerraces({scene,floor:taijiLevel,left,back,scale,width,height,
  low:-10.5,high:5.83,skipSection:'horizon'});
const name='vendor/taiji-paths.js';
const text='// Rebuild with node tools/bake-taiji-paths.cjs.\nconst taijiPaths={left:'+left+
  ',back:'+back+',scale:'+scale+',width:'+width+',height:'+height+',data:\n'+
  data.match(/.{1,4096}/g).map(s=>"  '"+s+"'").join('+\n')+'\n};\n';
if(process.argv.includes('--check')){
  if(read(name).replaceAll('\r\n','\n')!==text)throw Error('Stale Taiji paths');
}else fs.writeFileSync(path.join(root,name),text);
console.log('Taiji paths:',width,'by',height,data.length,'encoded bytes');
