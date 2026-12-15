// Each figure has its own local frame. Bake it separately, before adding
// the pedestal and lamps or applying the world-space scale and rotation.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const T=require('../vendor/three.min.js');
const castVisibility=require('./cast-visibility.cjs');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name+'.js'),'utf8');
const build=vm.runInNewContext(read('architecture')+'\n'+read('city-changle-sculpture')+
  '\n;[changleCarving,changleCanopyStatue,changleWindPlayer]');
const [carve,...figures]=build,data={};
for(const make of figures){
  const geo={};
  make(carve(T,geo));
  Object.assign(data,castVisibility(geo,'changle'));
}
const target=path.join(root,'vendor','changle-contact.js');
const out='// Rebuild with node tools/bake-changle.cjs after changing the sculptures.\n'+
  'const changleContact='+JSON.stringify(data,null,2)+';\n';
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==out)throw Error('Outdated sculpture contact values');
}else fs.writeFileSync(target,out);
