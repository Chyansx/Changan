// The wings and receiver are small enough to resolve individual cast seams.
// Bake each at its own scale. Average equivalent orientations so all petals
// of one kind still use a single instanced mesh in the browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const T=require('../vendor/three.min.js');
const castVisibility=require('./cast-visibility.cjs');
const root=path.resolve(__dirname,'..');
const source=['scene-kit','pavilion-ornament','architecture','yuan-lotus','yuan-kites']
  .map(k=>fs.readFileSync(path.join(root,k+'.js'),'utf8')).join('\n');
const {createArchitectureKit,yuanLotus,yuanKites}=vm.runInNewContext(
  source+'\n;({createArchitectureKit,yuanLotus,yuanKites})');
const work=createArchitectureKit(T,new T.Scene(),{});
const data={};
function capture(draw,include){
  const parts={},groups={};
  work.put=(name,x,y,z,sx,sy,sz,color,kind,yaw=0,roll=0,pitch=0)=>{
    if(!include.test(name))return;
    const ids=groups[name]??=[];
    const key=name+'-'+ids.length;
    ids.push(key);
    const rotation=new T.Euler(pitch,yaw,roll,'YXZ');
    const mesh=work.geo[name].clone().scale(sx,sy,sz)
      .applyQuaternion(new T.Quaternion().setFromEuler(rotation)).translate(x,y,z);
    const start=mesh.userData.reflectionStart;
    if(start)mesh.setIndex(new T.BufferAttribute(mesh.index.array.subarray(0,start),1));
    parts[key]=mesh;
  };
  draw();
  const blocks=castVisibility(parts,'');
  for(const [name,keys] of Object.entries(groups)){
    const count=work.geo[name].attributes.position.count;
    const sum=new Uint32Array(count),out=Buffer.alloc(count);
    for(const k of keys){
      const b=Buffer.from(blocks[k],'base64');
      for(let i=0;i<count;i++)sum[i]+=b[i];
    }
    for(let i=0;i<count;i++)out[i]=Math.round(sum[i]/keys.length);
    data[name]=out.toString('base64');
  }
}
capture(()=>yuanKites(work)(0,0,0),/^kiteClose/);
for(const main of [true,false]){
  capture(()=>yuanLotus(work)({x:0,y:0,z:0,scale:1,main}),main?/Cast$|^(hoop|rib)$/:/Small$/);
}
const target=path.join(root,'vendor','yuan-contact.js');
const text='// Rebuild using node tools/bake-yuan.cjs.\nconst yuanContact='+JSON.stringify(data,null,2)+';\n';
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==text)throw Error('Stale receiver or wing contact');
}else fs.writeFileSync(target,text);
