// The same survey drives the projected shadows and the walking volume.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const T=require('../vendor/three.min.js'),projectTerraces=require('./project-terraces.cjs');
const root=path.join(__dirname,'..'),target=path.join(root,'vendor','guishi-paths.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const files=['scene-kit.js','pavilion-ornament.js','architecture.js','court-casting.js',
  'xuandu-plan.js','xuandu-joinery.js'];
for(const [,f]of read('index.html').matchAll(/<script defer src="(guishi[\w-]*\.js)/g))files.push(f);
const {guishiFloor,guishiModel}=vm.runInNewContext(files.map(read).join('\n')+
  '\n;({guishiFloor,guishiModel})',{Math,Number});
const scene=new T.Scene();
guishiModel(T,scene,{});
const scale=24,width=48*scale,height=65*scale,left=-30,back=-61;
const contact=new Uint8Array(width*height);
const {data}=projectTerraces({scene,floor:guishiFloor,left,back,scale,width,height,low:-.1,high:5.25,contact});
const spans=[];
for(let start=0,i=1;i<=contact.length;i++){
  const n=i-start;
  if(i<contact.length&&contact[i]===contact[start]&&n<65535)continue;
  spans.push(n&255,n>>8,contact[start]);start=i;
}
const encode=s=>s.match(/.{1,4096}/g).map(s=>"  '"+s+"'").join('+\n');
const shade=Buffer.from(spans).toString('base64');
const result='// Rebuild with node tools/bake-guishi-paths.cjs.\nconst guishiPaths={left:'+left+
  ',back:'+back+',scale:'+scale+',width:'+width+',height:'+height+',data:\n'+
  encode(data)+',shade:\n'+encode(shade)+'\n};\n';
if(process.argv.includes('--check')){
  if(read('vendor/guishi-paths.js').replaceAll('\r\n','\n')!==result)throw Error('Stale Guishi paths');
}else fs.writeFileSync(target,result);
console.log('Guishi paths:',width,'by',height,data.length,'encoded bytes and',shade.length,'shade bytes');
