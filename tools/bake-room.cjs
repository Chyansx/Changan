// Bake each independently batched assembly in world coordinates. A single
// compact byte per transformed vertex keeps the main view and floor in sync.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const T=require('../vendor/three.min.js');
const castVisibility=require('./cast-visibility.cjs');
const root=path.resolve(__dirname,'..');
const room=process.argv[2];
const rooms={
  taiji:['court-casting','xuandu-plan','xuandu-joinery','taiji-plan','taiji-mouldings',
    'taiji-floor','taiji-fabric','taiji-lamps','taiji-beams','taiji-seat','taiji-wings','taiji-apse',
    'taiji-soffit','taiji-aisles','taiji-eaves','taiji-crown','taiji-porch','taiji-descent',
    'taiji-standards','taiji-forecourt','taiji-bridge','taiji-horizon','taiji'],
  guishi:['court-casting','xuandu-plan','xuandu-joinery','guishi-plan','guishi-joinery',
    'guishi-deck','guishi-fish','guishi-canopy','guishi-wheel','guishi-signs','guishi-oven',
    'guishi-inn','guishi-corner','guishi-goods','guishi-shops','guishi-gallery','guishi-rig',
    'guishi-tram','guishi-ship','guishi-gear','guishi-stairs',
    'guishi-relics','guishi-weaver','guishi-spices','guishi-parasol','guishi-teahouse',
    'guishi-davit','guishi-quay','guishi-wells','guishi-vault','guishi-north',
    'guishi-aerie','guishi-carving','guishi-haul','guishi-festoons','guishi-belfry',
    'guishi-lofts','guishi-wicks','guishi'],
  xuandu:['court-casting','xuandu-plan','xuandu-joinery','xuandu-hall','xuandu-wings','xuandu-gate',
    'xuandu-west','xuandu-home','xuandu-window','xuandu-study','xuandu-library','xuandu-desk','xuandu-screen',
    'xuandu-censer','xuandu-cabinets','xuandu-parlour','xuandu-tea','xuandu-cliff','xuandu-crossing',
    'xuandu-grove','xuandu-terrain','xuandu-stairs','xuandu-rocks','xuandu-falls','xuandu-outbuildings',
    'xuandu-walls','xuandu-parvis','xuandu-pinery','xuandu-trees','xuandu-spur','xuandu-ledge','xuandu-pond',
    'xuandu-meadow','xuandu-verge','xuandu-range','xuandu'],
  fanwu:['court-casting','fanwu-plan','fanwu-store','fanwu-rings','fanwu-roof','fanwu-gallery',
    'fanwu-crane','fanwu-hoist','fanwu-racks','fanwu-votive','fanwu-porch','fanwu-return',
    'fanwu-cases','fanwu-archives','fanwu-screens','fanwu-counter','fanwu-pulls','fanwu-heads',
    'fanwu-ledger','fanwu-screen','fanwu'],
  yanwu:['court-casting','yanwu-plan','yanwu-roofs','yanwu-yard','yanwu-deck','yanwu-poles','yanwu-signal',
    'yanwu-lodge','yanwu-shades','yanwu-gongs','yanwu-spandrel','yanwu-reeds','yanwu-chimes','yanwu-towers','yanwu-tiers',
    'yanwu-walkway','yanwu-drums','yanwu-arm','yanwu-booth','yanwu-terrace','yanwu-north','yanwu-pennons',
    'yanwu-east','yanwu-standards','yanwu-gate','yanwu-watch','yanwu-return','yanwu-gallery','yanwu-street','yanwu-lanterns',
    'yanwu'],
  jingwei:['court-casting','jingwei-plan','jingwei-floor','jingwei-piers','jingwei-lamps','jingwei-desks',
    'jingwei-reeds','jingwei-writing','jingwei-shelves','jingwei-sides','jingwei-bench','jingwei-screen',
    'jingwei-frame','jingwei-walls','jingwei-wings','jingwei-readers','jingwei-entry','jingwei'],
  chongming:['court-casting','chongming','chongming-floor','chongming-bird','chongming-stacks',
    'chongming-leaves','chongming-posts','chongming-lights','chongming-scale','chongming-shrines',
    'chongming-canopy','chongming-damask','chongming-panels','chongming-portal','chongming-foyer',
    'chongming-lodge','chongming-entry','chongming-frieze','chongming-wall','chongming-gallery','chongming-sky'],
  council:['council','council-joinery','council-desks','council-seats','council-bench','council-screen',
    'council-lectern','council-wall','council-gallery','council-canopy','council-tablets'],
  omen:['city-yuheng','omen','omen-roofs','omen-bronze','omen-silk','omen-clerk','omen-relay',
    'court-casting','omen-pediment','omen-gate','omen-stage','omen-crown','omen-hall','omen-foyer','omen-dials']
};
if(!Object.hasOwn(rooms,room))throw Error('Specify one room: '+Object.keys(rooms).join(', '));
const source=['scene-kit','pavilion-ornament','architecture',...rooms[room]]
  .map(file=>fs.readFileSync(path.join(root,file+'.js'),'utf8')).join('\n');
const model=vm.runInNewContext(source+'\n;'+room+'Model');
const scene=new T.Scene();
model(T,scene,{});

function transform(mesh){
  const g=mesh.geometry,size=g.attributes.position.count;
  const faces=g.userData.reflectionStart??g.index?.count??size;
  const points=new T.BufferAttribute(new Float32Array(mesh.count*size*3),3);
  const normals=new T.BufferAttribute(new Float32Array(mesh.count*size*3),3);
  const order=new Uint32Array(mesh.count*faces);
  const v=new T.Vector3(),m=new T.Matrix4(),n=new T.Matrix3();
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m);
    n.getNormalMatrix(m);
    for(let j=0;j<size;j++){
      v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(m);
      points.setXYZ(i*size+j,v.x,v.y,v.z);
      v.fromBufferAttribute(g.attributes.normal,j).applyNormalMatrix(n);
      normals.setXYZ(i*size+j,v.x,v.y,v.z);
    }
    for(let j=0;j<faces;j++)order[i*faces+j]=i*size+(g.index?g.index.array[j]:j);
  }
  return {attributes:{position:points,normal:normals},index:{array:order}};
}

const groups=new Map(),parts=[],bytes=[];
for(const obj of scene.children){
  if(!obj.isInstancedMesh||obj.name==='glow')continue;
  const section=obj.userData.section;
  if(!groups.has(section))groups.set(section,[]);
  groups.get(section).push({obj,id:parts.length});
  parts.push([obj.name,obj.count,obj.geometry.attributes.position.count].join('/'));
}
for(const [label,group] of groups){
  console.log(label,group.length,'batches');
  const meshes={};
  for(const {obj,id} of group)meshes[id]=transform(obj);
  const baked=castVisibility(meshes,'');
  for(const {id} of group)bytes[id]=Buffer.from(baked[id],'base64');
}
const data=Buffer.concat(bytes).toString('base64');
const text='// Rebuild with node tools/bake-room.cjs '+room+'.\nconst '+room+'Contact={parts:'+
  JSON.stringify(parts,null,2)+',data:\n'+data.match(/.{1,4096}/g).map(s=>"  '"+s+"'").join('+\n')+'\n};\n';
const target=path.join(root,'vendor',room+'-contact.js');
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==text)throw Error('Stale '+room+' contact');
}else fs.writeFileSync(target,text);
console.log('Baked',room,parts.length,'batches',Buffer.concat(bytes).length,'vertices');
