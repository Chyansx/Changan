// Rebuild the city-scale surveys with node tools/bake-city-silhouettes.cjs.
// Only the offline builder needs @napi-rs/canvas. No WebGL or browser is required.
const fs=require('node:fs'),path=require('node:path');
const {T,loadCity}=require('./city-runtime.cjs');
const {read,root,sourcePath}=require('./project-files.cjs');
const target='vendor/city-silhouettes.js';
const evaluate=loadCity([target,sourcePath('city-silhouettes')]);
const sites=evaluate('citySites.sites'),{areas}=evaluate('cityCameras()');
const {min,max,abs,floor,round,ceil,sqrt,cos,sin,PI,hypot}=Math;

// Sample spacing in metres, then a triangle ceiling. A long bridge needs
// more pieces than a reading room even at the same apparent width.
const limits={
  gate:[2.1,26500],pavilion:[.47,10500],quchi:[.94,21200],seasons:[.65,11400],
  west:[.71,14500],xuandu:[1.24,33400],dali:[.9,14300],archive:[.88,9000],
  chongming:[1.05,12300],jingwei:[.44,5700],yanwu:[.78,12100],fanwu:[.51,6500],
  omen:[.55,6900],council:[.39,5500],yuan:[.48,7000],taiji:[1.68,22600]
};
const glass={west:[42,45],dali:[52,54],archive:[51],chongming:[46],
  jingwei:[46,54],yanwu:[46,54],fanwu:[46,54,67,70],council:[46,54],
  taiji:[46,52,54],xuandu:[51,53,54]};
const tile={west:[41,59],taiji:[55,74],chongming:[55],yanwu:[55],xuandu:[46],fanwu:[55]};
function finish(id,name,kind){
  if(id==='xuandu'&&kind===57)return 6;
  if(id==='quchi'&&kind===44||id==='seasons'&&(kind===44||kind===46))return 8;
  if(/^(needle|spray|bambooLeaf|xtPine\d|grove|clump|laneCanopy|meadow)/.test(name))return 7;
  if(id==='taiji'&&kind===72)return 9;
  if(id==='quchi'&&kind===43)return 10;
  if(kind===5||kind===9||glass[id]?.includes(kind))return 2;
  if([1,4,23,32,37].includes(kind))return 1;
  if(kind===3||tile[id]?.includes(kind)||/roof|^vaultTop/i.test(name))return 3;
  if(kind===2||kind===39&&id!=='quchi'&&id!=='seasons'&&id!=='west'&&id!=='dali')return 4;
  if(id==='xuandu'&&kind===62||id==='quchi'&&kind===40)return 5;
  return 0;
}

// Weld vertices in the component's local frame. Long eave curves retain
// successive samples while small bevels collapse to the edge of the stock.
// Never weld different instances, even when two colours share an edge.
function reduce(g,nx,ny,nz){
  const p=g.attributes.position,idx=g.index?.array;
  const count=g.userData.reflectionStart??g.userData.surfaceCount??idx?.length??p.count;
  const lo=g.boundingBox.min,hi=g.boundingBox.max;
  const sx=nx/max(hi.x-lo.x,1e-9),sy=ny/max(hi.y-lo.y,1e-9),sz=nz/max(hi.z-lo.z,1e-9);
  const groups=new Map(),map=new Uint32Array(p.count),xyz=[],weights=[],faces=[],edges=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const key=(round((x-lo.x)*sx)*(ny+1)+round((y-lo.y)*sy))*(nz+1)+round((z-lo.z)*sz);
    let j=groups.get(key);
    if(j===undefined){j=weights.length;groups.set(key,j);xyz.push(0,0,0);weights.push(0)}
    map[i]=j;weights[j]++;
    if(nx>2&&(x===lo.x||x===hi.x))edges[3*j]=x;
    if(ny>2&&(y===lo.y||y===hi.y))edges[3*j+1]=y;
    if(nz>2&&(z===lo.z||z===hi.z))edges[3*j+2]=z;
    xyz[j*3]+=x;xyz[j*3+1]+=y;xyz[j*3+2]+=z;
  }
  for(let i=0;i<xyz.length;i++)xyz[i]=edges[i]??xyz[i]/weights[floor(i/3)];
  const used=new Set(),n=weights.length;
  for(let i=0;i<count;i+=3){
    const a=map[idx?idx[i]:i],b=map[idx?idx[i+1]:i+1],c=map[idx?idx[i+2]:i+2];
    if(a===b||a===c||b===c)continue;
    const l=min(a,b,c),h=max(a,b,c),key=(l*n+h)*n+a+b+c-l-h;
    if(used.has(key))continue;
    used.add(key);faces.push(a,b,c);
  }
  return {xyz,faces};
}

const {clip,subtractDoor}=evaluate('cityMeshClip');

// The light well consists of two thin, adjoining shells. Retain complete
// rings at their shared rim instead of welding the two sides together.
function lightWell(g){
  const {points,segments,widthSegments,heightSegments}=g.parameters;
  const sectors=points?32:28,rows=points?points.length-1:4;
  const source=points?(i,j)=>round(i*segments/sectors)*points.length+j:
    (i,j)=>round(j*heightSegments/rows)*(widthSegments+1)+round(i*widthSegments/sectors);
  const xyz=[],faces=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<sectors;i++){
    const k=3*source(i,j),p=g.attributes.position.array;
    xyz.push(p[k],p[k+1],p[k+2]);
    if(!j)continue;
    const a=j*sectors+i,b=j*sectors+(i+1)%sectors;
    faces.push(a,b,b-sectors);
    if(j>1||points)faces.push(a,b-sectors,a-sectors);
  }
  return {xyz,faces};
}

// Small needles and single blossoms are below the pixel scale on the
// skyline. Accumulate their measured footprints before visibility voting.
// Otherwise not one spray receives enough votes to retain even one tree.
function gardenCrowns({left,right,front,back}){
  const groups=new Map();
  function add(name,box,rgb){
    const s=name==='spray'?2.39:3.171;
    const a=box.min,b=box.max;
    const key=name+':'+[a.x+b.x,a.y+b.y,a.z+b.z].map(u=>round(u/(s*2))).join(',');
    let cell=groups.get(key);
    if(!cell){
      cell={name,bounds:box.clone(),color:[0,0,0],n:0};
      groups.set(key,cell);
    }else cell.bounds.union(box);
    cell.n++;
    for(let j=0;j<3;j++)cell.color[j]+=rgb[j];
  }
  function finish(parts){
    for(const {name,bounds,color,n} of groups.values()){
      const a=bounds.min,b=bounds.max;
      a.x=max(a.x,left);b.x=min(b.x,right);
      a.z=max(a.z,back);b.z=min(b.z,front);
      const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,z=(a.z+b.z)*.5,flower=name==='spray';
      const w=(b.x-a.x)*.48,h=(b.y-a.y)*.473,d=(b.z-a.z)*.475;
      const xyz=[x+w*.064,y+h,z-d*.184,x,y-h,z],faces=[];
      for(let j=0;j<6;j++){
        const angle=PI*j/3+x*1.63+z;
        xyz.push(x+w*cos(angle),y+h*(j%2?.124:-.157),z+d*sin(angle));
        const next=(j+1)%6+2;
        faces.push(0,next,j+2,1,j+2,next);
      }
      const rgb=color.map((v,k)=>round((v/n)*(flower?[.921,.85,.938]:[.618,.798,.89])[k]));
      parts.push({name,xyz,faces,rgb,style:flower?8:7,area:4*w*d,structure:14,seen:0});
    }
  }
  return {add,finish};
}

// Preserve every stair nose on the long ceremonial flight. Several
// coplanar blocks share one tread. The buried bed supplies the sides.
function addTreads(list,rows){
  for(const {min:a,max:b} of rows.values()){
    const xyz=[a.x,a.y,b.z,b.x,a.y,b.z,a.x,b.y,b.z,b.x,b.y,b.z,a.x,b.y,a.z,b.x,b.y,a.z];
    list.push({name:'tread',xyz,faces:[0,1,2,1,3,2,2,3,4,3,5,4],rgb:[199,191,176],
      style:9,area:(b.x-a.x)*(b.z-a.z),structure:120,seen:0});
  }
}

function collect(scene,site,step){
  const {id,left,right,front,back}=site;
  const base=min(-site.y-.32,site.low??0);
  const cuts=site.cuts.map(cut=>({cut,box:new T.Box3(new T.Vector3(...cut),new T.Vector3(...cut.slice(3)))}));
  const planes=[[0,left,1],[0,right,-1],[2,back,1],[2,front,-1],[1,base,1]];
  const list=[],matrix=new T.Matrix4(),box=new T.Box3(),v=new T.Vector3(),size=new T.Vector3();
  const crowns=gardenCrowns(site),rows=new Map();
  scene.updateMatrixWorld(true);
  scene.traverse(mesh=>{
    const name=mesh.name,g=mesh.geometry,section=mesh.userData.section;
    if(!mesh.isMesh||!mesh.visible||name==='glow'||name==='marketDepth')return;
    if(['range','horizon','skyline'].includes(section)||String(section).startsWith('far'))return;
    if(/^(highLine|distantRoof|ridge[012]$|grass$|wood$|courtMirror)/.test(name))return;
    const batch=mesh.isInstancedMesh;
    if(batch&&(!g.attributes.kind||!mesh.instanceColor))return;
    // Local water and polished reading floors are separate non-instanced
    // meshes. Keep their finite outlines, never the endless sky/sea planes.
    if(!batch&&['SphereGeometry','PlaneGeometry'].includes(g.type))return;
    if(!g.boundingBox)g.computeBoundingBox();
    const cache=new Map();
    for(let i=0;i<(batch?mesh.count:1);i++){
      if(batch){mesh.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld)}
      else matrix.copy(mesh.matrixWorld);
      box.copy(g.boundingBox).applyMatrix4(matrix);
      const a=box.min,b=box.max;
      if(a.x>right||b.x<left||a.z>front||b.z<back||a.y>site.height+2||b.y<base)continue;
      const kind=batch?g.attributes.kind.getX(i):0;
      // The white sign tint is a multiplier on a textured decal. Let
      // the painted board beneath it show in the untextured profile.
      if(name==='panel'&&kind===7)continue;
      const style=batch?finish(id,name,kind):g.type==='CircleGeometry'?0:5;
      const color=()=>[0,1,2].map(k=>round(255*mesh.instanceColor.array[3*i+k]));
      if((id==='quchi'||id==='seasons'||id==='dali')&&(name==='spray'||name==='needle')){
        crowns.add(name,box,color());continue;
      }
      if(name==='tjSlopeStep'){
        const key=round(b.y*1000);
        if(!rows.has(key))rows.set(key,box.clone());
        else rows.get(key).union(box);
        continue;
      }
      const m=matrix.elements;
      g.boundingBox.getSize(size);
      const dx=size.x*hypot(m[0],m[1],m[2]),dy=size.y*hypot(m[4],m[5],m[6]),dz=size.z*hypot(m[8],m[9],m[10]);
      const area=dx*dy+dy*dz+dx*dz;
      if(area<step*step*(style===1||style===2?.12:.32))continue;
      const stock=name==='stile'||name==='rail'||name==='plate'||name==='box';
      const cells=d=>stock?1:max(1,min(27,round(d/step)));
      const nx=cells(dx),ny=cells(dy),nz=cells(dz),key=(nx*40+ny)*40+nz;
      if(name==='fwSlit'||name==='fwDome')cache.set(key,lightWell(g));
      if(style===6){
        // A wall-sized weld cell on the ground erases both banks of
        // a stream. Use one horizontal grid and resample the surveyed
        // heights instead of averaging high grass into the paved path.
        const land=evaluate('xuanduLand');
        const sample=name==='xtCourtGrass'?land.lower:land.upper;
        const surface=reduce(g,ceil(dx/2.95),0,ceil(dz/2.95));
        for(let j=0;j<surface.xyz.length;j+=3)
          surface.xyz[j+1]=sample(surface.xyz[j],surface.xyz[j+2])[0];
        cache.set(key,surface);
      }
      if(!cache.has(key)){
        // Spend the budget on the silhouette of a complete assembly, not
        // on thousands of internal quads in a single tiled roof or hillside.
        const limit=name.startsWith('xtPine')?24:area>2400?486:area>400?208:area>100?124:area>20?70:34;
        let X=nx,Y=ny,Z=nz,part;
        for(;;){
          part=reduce(g,X,Y,Z);
          if(part.faces.length<=limit*3||max(X,Y,Z)===1)break;
          X=max(1,floor(X*.78));Y=max(1,floor(Y*.78));Z=max(1,floor(Z*.78));
        }
        cache.set(key,part);
      }
      const source=cache.get(key);
      if(!source.faces.length)continue;
      let xyz=new Float32Array(source.xyz.length),faces=source.faces;
      for(let j=0;j<xyz.length;j+=3)v.fromArray(source.xyz,j).applyMatrix4(matrix).toArray(xyz,j);
      const edges=planes.filter(([k,d,side])=>side>0?a.getComponent(k)<d:b.getComponent(k)>d);
      if(edges.length){
        // Preserve the closing face of a rectangular foundation.
        if(name==='box'&&abs(m[1])+abs(m[2])+abs(m[4])+abs(m[6])+abs(m[8])+abs(m[9])<1e-6){
          for(const [axis,edge,side] of edges)for(let j=axis;j<xyz.length;j+=3)
            xyz[j]=side>0?max(xyz[j],edge):min(xyz[j],edge);
        }else ({xyz,faces}=clip(xyz,faces,edges));
      }
      for(const opening of cuts)if(opening.box.intersectsBox(box))
        ({xyz,faces}=subtractDoor(xyz,faces,opening.cut));
      if(!faces.length)continue;
      const rgb=batch?color():style===5?[44,88,105]:[84,74,78];
      const slender=dy>2.35&&dy>3*max(dx,dz)&&min(dx,dz)>.074;
      const booth=section==='booth'&&(area>4||name==='shaft'&&dy>1.8||name==='stile'&&dy>1.5);
      const tree=/^xt(?:Pine|Twig)\d/.test(name);
      const garden=/^xt(?:CourtWater|HighWater|Pave|HeTile|Cloudwall|Gate|Moon|SideWall)/.test(name);
      // A window or roof can be the only depth winner in an orthogonal
      // view of the inns. Retain the storey behind it at oblique angles.
      const body=id==='quchi'&&name==='box'&&min(dx,dz)>2.1&&dy>1.211;
      const frontage=id==='quchi'&&(name==='panel'||name==='boatFloor')||
        id==='west'&&(name==='lampShade'||kind===42)||id==='dali'&&kind===46;
      const structure=booth||name==='ywGirder'||style===6||name==='tjSlopeBed'?72:
        garden?9:tree?3.2:frontage?8:slender?(b.y>site.height*.35&&min(dx,dz)>.23?18:3.7):0;
      list.push({name,xyz,faces,rgb,style,area,structure,body,seen:0});
    }
  });
  crowns.finish(list);addTreads(list,rows);
  return list;
}


// Probe the outside of the assembly from street height, four oblique
// directions and overhead. A depth winner votes for the whole component,
// so its reverse side and the underside of projecting eaves survive.
function exposed(parts,site){
  const width=320,range=hypot(site.right-site.left,site.front-site.back,site.height+12);
  const scale=(width-4)/range,ox=(site.right+site.left)*.5,oz=(site.front+site.back)*.5,oy=site.height*.5;
  const depth=new Float32Array(width*width),owner=new Int32Array(width*width);
  // Vertex indices are per component. Keep a single projection scratch
  // buffer so each of the thirteen visibility passes also measures shelter.
  let total=0;
  for(const p of parts){
    p.offset=total;total+=p.xyz.length;
    p.cover=new Uint8Array(p.xyz.length/3);
  }
  const points=new Float32Array(total);
  for(let angle=0;angle<13;angle++){
    const yaw=angle*PI/4,pitch=angle<8?.089:angle<12?.762:PI/2;
    const C=cos(yaw),S=sin(yaw),H=cos(pitch),V=sin(pitch);
    depth.fill(-Infinity);owner.fill(-1);
    for(let id=0;id<parts.length;id++){
      const {xyz,faces,offset}=parts[id];
      for(let i=0;i<xyz.length;i+=3){
        const x=xyz[i]-ox,y=xyz[i+1]-oy,z=xyz[i+2]-oz,d=x*S+z*C;
        points[offset+i]=(x*C-z*S)*scale+width*.5;
        points[offset+i+1]=(y*H-d*V)*scale+width*.5;
        points[offset+i+2]=d*H+y*V;
      }
      for(let i=0;i<faces.length;i+=3){
        const a=offset+3*faces[i],b=offset+3*faces[i+1],c=offset+3*faces[i+2];
        const x=points[a],y=points[a+1],z=points[a+2];
        const X=points[b],Y=points[b+1],u=points[c],v=points[c+1];
        const l=max(0,ceil(min(x,X,u))),r=min(width-1,floor(max(x,X,u)));
        const lo=max(0,ceil(min(y,Y,v))),hi=min(width-1,floor(max(y,Y,v)));
        if(r<l||hi<lo)continue;
        const det=(X-x)*(v-y)-(Y-y)*(u-x);
        if(abs(det)<1e-7)continue;
        const bx=(v-y)/det,by=(x-u)/det,cx=(y-Y)/det,cy=(X-x)/det;
        const bz=points[b+2]-z,cz=points[c+2]-z;
        for(let row=lo;row<=hi;row++){
          let B=bx*(l-x)+by*(row-y),D=cx*(l-x)+cy*(row-y);
          for(let col=l,k=width*row+l;col<=r;col++,k++,B+=bx,D+=cx){
            if(B<0||D<0||B+D>1)continue;
            const front=z+B*bz+D*cz;
            if(front>depth[k]){depth[k]=front;owner[k]=id}
          }
        }
      }
    }
    for(const id of owner)if(id>=0)parts[id].seen++;
    const threshold=max(.093,.813/scale),weight=angle<8?1:angle<12?3:8;
    for(const {offset,cover} of parts){
      for(let j=0,i=offset;j<cover.length;j++,i+=3){
        const k=round(points[i+1])*width+round(points[i]);
        if(depth[k]>points[i+2]+threshold)cover[j]+=weight;
      }
    }
  }
}
function select(parts,budget){
  for(const p of parts){
    const priority=[1,3.8,2.25,1.79,1.13,2,1,1.13,1.8,1,1.16][p.style];
    const support=p.structure||(/^(bridgeVault|archStone|archSoffit|ywBellArch|ywWestArch)/.test(p.name)?6:1);
    p.rank=p.body?Infinity:(p.seen+min(p.area,370)*.26)*priority*support/Math.pow(p.faces.length,.65);
  }
  let left=budget*3;
  return parts.filter(o=>o.seen||o.body||o.name==='tread').sort((a,b)=>b.rank-a.rank).filter(p=>{
    if(p.faces.length>left)return false;
    left-=p.faces.length;return true;
  });
}

// Pack sky visibility and lantern spill into one byte per vertex. A curved
// path shares the high bits with the light field, using its actual surveyed
// edge distance. There is no per-frame shadow pass for the distant city.
function profileLight(parts){
  const lights=[],land=evaluate('xuanduLand');
  for(const {style,xyz,area} of parts){
    if(style!==1&&style!==2)continue;
    let x=0,y=0,z=0;
    for(let i=0;i<xyz.length;i+=3){x+=xyz[i];y+=xyz[i+1];z+=xyz[i+2]}
    const n=xyz.length/3,range=min(10,2.38+1.16*sqrt(area));
    lights.push({x:x/n,y:y/n,z:z/n,range:range*range});
  }
  for(const p of parts){
    const {xyz,cover}=p;
    const ground=p.style===6?(p.name==='xtCourtGrass'?land.lower:land.upper):null;
    for(let j=0,i=0;j<cover.length;j++,i+=3){
      let light=0;
      if(ground){
        const path=ground(xyz[i],xyz[i+2])[1];
        light=min(1,max(0,.584-path*.376));
      }else for(const q of lights){
        const x=xyz[i]-q.x,y=xyz[i+1]-q.y,z=xyz[i+2]-q.z;
        const fall=1-(x*x+y*y+z*z)/q.range;
        if(fall>0)light+=fall*fall*.671;
        if(light>=1)break;
      }
      cover[j]=28-cover[j]+32*round(min(1,light)*7);
    }
  }
}

// Some welded cells retain no faces after clipping. Omit them from the
// portable file, preserving the order of every surviving vertex.
function compact(p){
  const used=new Uint16Array(p.xyz.length/3);
  for(const k of p.faces)used[k]=1;
  const xyz=[],cover=[];
  for(let k=0;k<used.length;k++)if(used[k]){
    used[k]=cover.length;
    xyz.push(p.xyz[3*k],p.xyz[3*k+1],p.xyz[3*k+2]);
    cover.push(p.cover[k]);
  }
  return {...p,xyz,cover,faces:p.faces.map(k=>used[k])};
}

// Each set of matching index patterns is written once, including chamfered
// stock and repeated curved eaves. Positions stay local to the site so a
// change of origin does not require another bake. Signed centimetres fit
// the full run of the palace and its bridge without a second coordinate set.
function encode(parts,site){
  const blocks=new Map();
  profileLight(parts);
  let verts=0,indices=0,size=8,low=Infinity,high=-Infinity;
  for(const source of parts){
    const p=compact(source);
    const count=p.xyz.length/3,faces=p.faces;
    if(count>65535||faces.length>65535)throw Error('Large component '+p.name);
    const key=count+':'+faces.join(',');
    if(!blocks.has(key)){
      blocks.set(key,{count,faces,copies:[]});
      size+=6+faces.length*(count>256?2:1);
    }
    blocks.get(key).copies.push(p);
    verts+=count;indices+=faces.length;size+=4+count*7;
  }
  const bytes=Buffer.alloc(size);
  let at=bytes.writeUInt32LE(verts);
  at=bytes.writeUInt32LE(indices,at);
  for(const {count,faces,copies} of blocks.values()){
    at=bytes.writeUInt16LE(count,at);
    at=bytes.writeUInt16LE(faces.length,at);
    at=bytes.writeUInt16LE(copies.length,at);
    for(const id of faces)at=count>256?bytes.writeUInt16LE(id,at):bytes.writeUInt8(id,at);
    for(const p of copies){
      bytes.set(p.rgb,at);at+=3;bytes[at++]=p.style;
      for(let j=0;j<p.xyz.length;j++){
        const v=p.xyz[j];
        if(j%3===1){low=min(low,v);high=max(high,v)}
        if(!Number.isFinite(v))throw Error('Invalid coordinates at '+site.id);
        at=bytes.writeInt16LE(round(v*100),at);
      }
      bytes.set(p.cover,at);at+=p.cover.length;
    }
  }
  if(at!==size||!verts)throw Error('Empty or malformed geometry at '+site.id);
  console.log(site.id,parts.length+' parts',indices/3+' faces',verts+' vertices',
    'Y '+low.toFixed(2)+'..'+high.toFixed(2),size+' bytes');
  return bytes.toString('base64').match(/.{1,4096}/g).map(v=>"  '"+v+"'").join('+\n');
}
const output=[];
for(const site of sites){
  if(site.id==='guishi')continue;
  const scene=new T.Scene();
  const {id}=site;
  const world=areas[id].build(T,scene);
  const [step,budget]=limits[id];
  const parts=collect(scene,site,step);
  world.dispose();
  exposed(parts,site);
  const kept=select(parts,budget);
  output.push('  '+id+':\n'+encode(kept,site));
}
const text='// Rebuild with node tools/bake-city-silhouettes.cjs.\nconst cityProfiles={\n'+output.join(',\n')+'\n};\n';
if(process.argv.includes('--check')){
  if(read(target).replace(/\r\n/g,'\n')!==text)throw Error('Stale city silhouettes');
}else fs.writeFileSync(path.join(root,target),text);
console.log(output.length+' sites, '+Buffer.byteLength(text)+' bytes');
