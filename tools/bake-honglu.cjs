// Rebuild the cast pheasants independently of the rest of the city.
const castVisibility=require('./cast-visibility.cjs');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const T=require('../vendor/three.min.js');
const root=path.resolve(__dirname,'..');
// Bake each assembly in its own local frame so the small ornament gets
// the full depth buffer resolution. No placement or camera is baked in.
const data={};
function bake(file,build){
  const geo={};
  const source=fs.readFileSync(path.join(root,file),'utf8');
  vm.runInNewContext(source+'\n'+build+'(T,geo)',{T,geo});
  Object.assign(data,castVisibility(geo,'honglu'));
}
bake('city-honglu-drum.js','hongluBird');
bake('city-honglu-rooster.js','hongluRoosterForms');
const target=path.join(root,'vendor','honglu-contact.js');
const out='// Rebuild with node tools/bake-honglu.cjs after changing the castings.\n'+
  'const hongluContact='+JSON.stringify(data,null,2)+';\n';
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==out)throw Error('Outdated cast contact values');
}else fs.writeFileSync(target,out);
