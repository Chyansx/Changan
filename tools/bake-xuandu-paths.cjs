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

function project({scene,floor,m}){
  const left=-104,back=-104,scale=16,width=209*scale,height=194*scale;
  const levels=new Float32Array(width*height),occupied=new Uint8Array(levels.length);
  const {min,max,abs}=Math;
  for(let j=0,k=0;j<height;j++)for(let i=0;i<width;i++,k++){
    const y=floor(left+(i+.5)/scale,back+(j+.5)/scale);
    levels[k]=y;
    if(!Number.isFinite(y)||!i||!j||i===width-1||j===height-1)occupied[k]=1;
    // Both sides of an unrailed drop. Treads and bridges meet the path
    // within a step. Rock faces, steep banks and floor edges do not.
    if(i&&abs(levels[k-1]-y)>.224)occupied[k-1]=occupied[k]=1;
    if(j&&abs(levels[k-width]-y)>.224)occupied[k-width]=occupied[k]=1;
  }
  function span(j,l,r,y,Y){
    if(l>r)return span(j,r,l,Y,y);
    const start=max(0,Math.floor(l)),end=min(width-1,Math.floor(r)),d=r-l;
    if(start>end)return;
    const slope=d>1e-8?(Y-y)/d:0;
    for(let i=start,k=j*width+start;i<=end;i++,k++){
      if(occupied[k])continue;
      const a=y+slope*max(0,i-l),b=d>1e-8?y+slope*min(d,i+1-l):Y;
      const h=levels[k];
      if(max(a,b)>h+.222&&min(a,b)<h+1.94)occupied[k]=1;
    }
  }
  // Scan both limits of every row. Faces almost perpendicular to the ground
  // (notably railings and sliding doors) can be narrower than a single cell.
  function triangle(a,b,c){
    if(min(a.y,b.y,c.y)>13.83||max(a.y,b.y,c.y)<-.24)return;
    if(a.z>b.z)[a,b]=[b,a];
    if(b.z>c.z)[b,c]=[c,b];
    if(a.z>b.z)[a,b]=[b,a];
    const first=max(0,Math.floor(a.z)),last=min(height-1,Math.floor(c.z));
    if(last<first)return;
    if(c.z-a.z<1e-7){
      span(first,a.x,b.x,a.y,b.y);span(first,b.x,c.x,b.y,c.y);span(first,c.x,a.x,c.y,a.y);
      return;
    }
    const inv=1/(c.z-a.z);
    for(let j=first;j<=last;j++){
      const near=max(j,a.z),far=min(j+1,c.z);
      for(let edge=0;edge<3;edge++){
        if(edge===2&&(b.z<near||b.z>far))continue;
        const z=edge===0?near:edge===1?far:b.z,t=(z-a.z)*inv;
        const p=z<b.z?a:c,d=p.z-b.z,f=d?(z-b.z)/d:0;
        span(j,a.x+t*(c.x-a.x),b.x+f*(p.x-b.x),a.y+t*(c.y-a.y),b.y+f*(p.y-b.y));
      }
    }
  }
  const skip=new Set([m.earth,m.pool,m.falls,m.frond,m.grass,m.blossom,m.reedLeaf,m.padLeaf]);
  const matrix=new T.Matrix4(),vertices=[];
  for(const obj of scene.children){
    if(!obj.isInstancedMesh||obj.name==='glow'||obj.userData.section==='range'||obj.boundingBox.min.y>13.83)continue;
    const g=obj.geometry,{position,kind}=g.attributes,idx=g.index?.array;
    const count=g.userData.reflectionStart??idx?.length??position.count;
    while(vertices.length<position.count)vertices.push(new T.Vector3());
    for(let i=0;i<obj.count;i++){
      if(skip.has(kind.getX(i)))continue;
      obj.getMatrixAt(i,matrix);
      for(let k=0;k<position.count;k++){
        const p=vertices[k].fromBufferAttribute(position,k).applyMatrix4(matrix);
        p.x=(p.x-left)*scale;p.z=(p.z-back)*scale;
      }
      if(idx)for(let k=0;k<count;k+=3)triangle(vertices[idx[k]],vertices[idx[k+1]],vertices[idx[k+2]]);
      else for(let k=0;k<count;k+=3)triangle(vertices[k],vertices[k+1],vertices[k+2]);
    }
  }
  const runs=[];
  for(let j=0;j<height;j++){
    let start=0;
    for(let i=1;i<=width;i++){
      const k=j*width+i;
      if(i<width&&occupied[k]===occupied[k-1])continue;
      const n=i-start;
      runs.push(n&255,n>>8);start=i;
    }
  }
  return {left,back,scale,width,height,data:Buffer.from(runs).toString('base64')};
}
const {left,back,scale,width,height,data}=project(survey());
const result='// Rebuild with node tools/bake-xuandu-paths.cjs.\nconst xuanduPaths={left:'+left+
  ',back:'+back+',scale:'+scale+',width:'+width+',height:'+height+',data:\n'+
  data.match(/.{1,4096}/g).map(s=>"  '"+s+"'").join('+\n')+'\n};\n';
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==result)throw Error('Stale Xuandu paths');
}else fs.writeFileSync(target,result);
console.log('Xuandu paths:',width,'by',height,data.length,'encoded bytes');
