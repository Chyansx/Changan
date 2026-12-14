/* Optional offline bake for the cast pheasants. A small orthographic
   depth buffer integrates sky visibility over a Fibonacci sphere. This
   preserves the dark seams inside a curl at all three mesh resolutions.
   No browser, external models or npm packages are required. */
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
  const names=Object.keys(geo),position=[],normal=[],triangles=[];
  for(const name of names){
    const {attributes,index}=geo[name];
    const start=position.length/3;
    for(const i of index.array)triangles.push(start+i);
    for(const value of attributes.position.array)position.push(value);
    for(const value of attributes.normal.array)normal.push(value);
  }
  const count=position.length/3,width=960,views=160;
  const bounds=new T.Box3().setFromArray(position);
  const center=bounds.getCenter(new T.Vector3());
  const step=bounds.getSize(new T.Vector3()).length()/(width-4);
  const depth=new Float32Array(width*width);
  const points=()=>new Float32Array(count);
  const x=points(),y=points(),z=points(),light=points(),weights=points();

  function project(u,v,d){
    for(let i=0;i<count;i++){
      const a=position[3*i]-center.x,b=position[3*i+1]-center.y,c=position[3*i+2]-center.z;
      x[i]=(a*u.x+b*u.y+c*u.z)/step+width*.5;
      y[i]=(a*v.x+b*v.y+c*v.z)/step+width*.5;
      z[i]=a*d.x+b*d.y+c*d.z;
    }
  }
  function rasterize(){
    depth.fill(-Infinity);
    for(let t=0;t<triangles.length;t+=3){
      const a=triangles[t],b=triangles[t+1],c=triangles[t+2];
      const u=x[b]-x[a],v=y[b]-y[a],w=x[c]-x[a],h=y[c]-y[a];
      const det=u*h-v*w;
      if(Math.abs(det)<1e-7)continue;
      const l=Math.ceil(Math.min(x[a],x[b],x[c])),r=Math.max(x[a],x[b],x[c]);
      const bottom=Math.ceil(Math.min(y[a],y[b],y[c])),top=Math.max(y[a],y[b],y[c]);
      for(let j=bottom;j<=top;j++)for(let i=l;i<=r;i++){
        const dx=i-x[a],dy=j-y[a];
        const s=(dx*h-dy*w)/det;
        if(s<0||s>1)continue;
        const t=(u*dy-v*dx)/det;
        if(t<0||s+t>1)continue;
        const k=j*width+i;
        depth[k]=Math.max(depth[k],z[a]+s*(z[b]-z[a])+t*(z[c]-z[a]));
      }
    }
  }

  for(let j=0;j<views;j++){
    const angle=j*Math.PI*(3-Math.sqrt(5)),dy=(j+.5)*2/views-1;
    const r=Math.sqrt(1-dy*dy);
    const d=new T.Vector3(r*Math.cos(angle),dy,r*Math.sin(angle));
    const u=new T.Vector3(-Math.sin(angle),0,Math.cos(angle));
    const v=new T.Vector3().crossVectors(d,u);
    project(u,v,d);
    rasterize();
    for(let i=0;i<count;i++){
      const k=3*i,cos=d.x*normal[k]+d.y*normal[k+1]+d.z*normal[k+2];
      if(cos<.06)continue;
      const weight=cos*(.78+.22*d.y);
      const dist=depth[Math.round(x[i])+width*Math.round(y[i])]-z[i];
      const bias=step*(.51+1.07/cos);
      weights[i]+=weight;
      light[i]+=weight*(dist<bias?1:Math.min(.68,(dist-bias)*.303));
    }
  }


  let start=0;
  for(const key of names){
    const values=Buffer.alloc(geo[key].attributes.position.count);
    for(let j=0;j<values.length;j++){
      const i=start+j;
      values[j]=Math.round(255*(weights[i]?light[i]/weights[i]:1));
    }
    const sorted=Buffer.from(values).sort();
    console.log(key,values.length,'vertices, visibility percentiles',
      [.05,.5,.95].map(p=>sorted[Math.floor(p*values.length)]));
    data[key.slice('honglu'.length)]=values.toString('base64');
    start+=values.length;
  }
}
bake('city-honglu-drum.js','hongluBird');
bake('city-honglu-rooster.js','hongluRoosterForms');
const target=path.join(root,'vendor','honglu-contact.js');
const out='// Rebuild with node tools/bake-honglu.cjs after changing the castings.\n'+
  'const hongluContact='+JSON.stringify(data,null,2)+';\n';
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==out)throw Error('Outdated cast contact values');
}else fs.writeFileSync(target,out);
