// The distant mesh and the walking surface use the same cuts as the close lens.
const cityMeshClip=(()=>{
  // Clip actual faces, including the sloping ground at a property boundary.
  // A clamped vertex alone would stretch distant rooflines across the site.
  function clip(xyz,faces,planes,door){
    const result=[],index=[],ids=new Map();
    function point(p){
      const key=p.map(v=>Math.round(v*4096)).join(',');
      let id=ids.get(key);
      if(id===undefined){id=result.length/3;ids.set(key,id);result.push(...p)}
      return id;
    }
    for(let t=0;t<faces.length;t+=3){
      let polygon=[];
      for(let j=t;j<t+3;j++){
        const i=faces[j]*3;polygon.push([xyz[i],xyz[i+1],xyz[i+2]]);
      }
      for(const [axis,edge,side] of planes){
        if(!polygon.length)break;
        const rest=[];
        let a=polygon.at(-1);
        const slope=axis===1&&door?.[6];
        const d=q=>(q[axis]-edge-(slope?slope*(q[2]-door[2]):0))*side;
        for(const b of polygon){
          const A=d(a),B=d(b);
          if((A>=0)!==(B>=0))rest.push(a.map((v,i)=>v+(b[i]-v)*A/(A-B)));
          if(B>=0)rest.push(b);
          a=b;
        }
        polygon=rest;
      }
      if(polygon.length<3)continue;
      const first=point(polygon[0]);
      let last=point(polygon[1]);
      for(let j=2;j<polygon.length;j++){
        const next=point(polygon[j]);
        if(first!==last&&first!==next&&last!==next)index.push(first,last,next);
        last=next;
      }
    }
    return {xyz:result,faces:index};
  }

  // Subtract the same rectangular doorway as the survey shader. At each
  // plane, emit the portion outside the door and pass only the inside to
  // the next plane. This keeps the opening even on a single wide wall.
  function subtractDoor(xyz,faces,door){
    const vertices=[],indices=[];
    for(const axis of [1,0,2])for(const side of [1,-1]){
      const edge=door[side===1?axis:axis+3];
      const outer=clip(xyz,faces,[[axis,edge,-side]],door);
      const offset=vertices.length/3;
      for(const x of outer.xyz)vertices.push(x);
      for(const i of outer.faces)indices.push(offset+i);
      ({xyz,faces}=clip(xyz,faces,[[axis,edge,side]],door));
      if(!faces.length)return {xyz:vertices,faces:indices};
    }
    return {xyz:vertices,faces:indices};
  }
  return {clip,subtractDoor};
})();

// A standing visitor has a footprint, a step height and a head. Floors,
// door frames and obstacles come from the same instance transforms as the
// visible buildings. Only the cells walked through need triangle lists.
function createCitySurface(plan){
  const {abs,ceil,floor,min,max,hypot}=Math;
  // Include a 1 mm tolerance for nominal 39 cm drops represented by
  // separate Float32 building transforms.
  const cell=4,zone=48,step=.391,radius=.202,head=1.59;
  const bins=new Map(),pending=new Map(),sources=new Map();
  const key=(i,j)=>i*65536+j;
  const unused=new Set(['glow','marketDepth','shingle','foliage','ember']);
  const noHit=-Infinity;
  function add(root,lot){
    const dx=lot?.x??0,dy=lot?.y??0,dz=lot?.z??0;
    if(sources.has(root))return;
    const batches=[];
    for(const mesh of root.children){
      if(!mesh.isInstancedMesh||unused.has(mesh.name)||!mesh.boundingBox||mesh.userData.skipWalking)continue;
      const {min:a,max:b}=mesh.boundingBox;
      if(b.y+dy< -1&&!lot&&!root.userData.subsurface||a.y+dy>85)continue;
      const batch={mesh,dx,dy,dz,lot,root,bins:[],zones:[]};
      batches.push(batch);
      // Bound in coarse sectors first. A city-wide batch might cover tens
      // of thousands of empty cells between its actual instances.
      const i0=floor((dx+max(a.x,lot?.left??-Infinity)-radius)/zone);
      const i1=floor((dx+min(b.x,lot?.right??Infinity)+radius)/zone);
      const j0=floor((dz+max(a.z,lot?.back??-Infinity)-radius)/zone);
      const j1=floor((dz+min(b.z,lot?.front??Infinity)+radius)/zone);
      for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
        const id=key(i,j);
        if(!pending.has(id))pending.set(id,new Set());
        pending.get(id).add(batch);batch.zones.push(id);
      }
    }
    sources.set(root,batches);
  }
  function remove(root){
    const batches=sources.get(root);
    if(!batches)return;
    const touched=new Set();
    for(const batch of batches){
      clearPending(batch);
      for(const id of batch.bins)touched.add(id);
    }
    for(const id of touched){
      const kept=bins.get(id).filter(b=>b.batch.root!==root);
      if(kept.length)bins.set(id,kept);
      else bins.delete(id);
    }
    for(const block of vertices)if(block.batch.root===root)vertices.delete(block);
    sources.delete(root);
  }
  function clearPending(batch){
    for(const id of batch.zones){
      const set=pending.get(id);
      set.delete(batch);
      if(!set.size)pending.delete(id);
    }
    batch.zones.length=0;
  }
  // A foot can straddle a door jamb. Testing only its centre would
  // resurrect steps that have been cut away on the other side of the
  // threshold. Mark only intersecting solids for lazy face clipping.
  function boundary(block,lot){
    const x=block.x-lot.x,z=block.z-lot.z;
    const l=x-block.w,r=x+block.w,b=z-block.d,f=z+block.d;
    if(l<lot.left||r>lot.right||b<lot.back||f>lot.front){
      const planes=block.planes=[];
      if(l<lot.left)planes.push([0,lot.left,1]);
      if(r>lot.right)planes.push([0,lot.right,-1]);
      if(b<lot.back)planes.push([2,lot.back,1]);
      if(f>lot.front)planes.push([2,lot.front,-1]);
    }
    for(const cut of lot.cuts){
      const [a,h,c,A,H,C,slope=0]=cut;
      if(l>=A||r<=a||b>=C||f<=c)continue;
      const y=block.low-lot.y-slope*((slope<0?b:f)-c);
      const Y=block.high-lot.y-slope*((slope<0?f:b)-c);
      if(y>=H||Y<=h)continue;
      if(l>a&&r<A&&b>c&&f<C&&y>h&&Y<H)return false;
      (block.cuts??=[]).push(cut);
    }
    return true;
  }
  // Keep a solid jamb at the cut through a thick rectangular wall.
  // Surface clipping alone opens the side of a hollow triangle mesh.
  function jambs(block,x0,z0,x1,z1,insert){
    const {batch,k,cuts=[]}=block,{dx,dy,dz}=batch;
    function portion(l,b,r,f,low,high,i){
      if(r<=l||f<=b||high<=low)return;
      for(;i<cuts.length;i++){
        const [a,h,c,A,H,C]=cuts[i];
        if(l>=dx+A||r<=dx+a||b>=dz+C||f<=dz+c||low>=dy+H||high<=dy+h)continue;
        portion(l,b,r,f,low,dy+h,i+1);
        portion(l,b,r,f,dy+H,high,i+1);
        low=max(low,dy+h);high=min(high,dy+H);
        portion(l,b,dx+a,f,low,high,i+1);
        portion(dx+A,b,r,f,low,high,i+1);
        l=max(l,dx+a);r=min(r,dx+A);
        portion(l,b,r,dz+c,low,high,i+1);
        portion(l,dz+C,r,f,low,high,i+1);
        return;
      }
      insert({batch,k,x:(l+r)/2,z:(b+f)/2,w:(r-l)/2,d:(f-b)/2,low,high,shape:1},l,b,r,f);
    }
    portion(x0,z0,x1,z1,block.low,block.high,0);
  }
  function distribute(batch){
    const {mesh,dx,dy,dz,lot,root}=batch,g=mesh.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    const {min:a,max:b}=g.boundingBox;
    const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,cz=(a.z+b.z)/2;
    const ex=(b.x-a.x)/2,ey=(b.y-a.y)/2,ez=(b.z-a.z)/2;
    const m=mesh.instanceMatrix.array;
    const visited=new Set();
    for(let k=0;k<16*(mesh.userData.surfaceInstances??mesh.instanceMatrix.count);k+=16){
      const x=dx+m[k+12]+cx*m[k]+cy*m[k+4]+cz*m[k+8];
      const y=dy+m[k+13]+cx*m[k+1]+cy*m[k+5]+cz*m[k+9];
      const z=dz+m[k+14]+cx*m[k+2]+cy*m[k+6]+cz*m[k+10];
      const h=abs(m[k+1])*ex+abs(m[k+5])*ey+abs(m[k+9])*ez;
      if(y-h>85||y+h< -1&&!lot&&!root.userData.subsurface)continue;
      const w=abs(m[k])*ex+abs(m[k+4])*ey+abs(m[k+8])*ez;
      const d=abs(m[k+2])*ex+abs(m[k+6])*ey+abs(m[k+10])*ez;
      // A thin board may be a balustrade. Ignore only isolated beads
      // that are smaller than the clearance in every direction.
      if(max(w,d,h)<.056)continue;
      const block={batch,k,x,z,w,d,low:y-h,high:y+h,shape:0,points:null};
      if(g.type==='BoxGeometry'&&abs(m[k+5])>1e-7&&abs(m[k+1])+abs(m[k+9])<.0001){
        block.shape=min(abs(m[k+2])+abs(m[k+8]),abs(m[k])+abs(m[k+10]))<.0001?1:2;
        if(block.shape===2){
          const width=hypot(m[k],m[k+2]),depth=hypot(m[k+8],m[k+10]);
          block.c=m[k]/width;block.s=m[k+2]/width;
          block.u=width*ex;block.v=depth*ez;
        }
      }
      const x0=max(x-w,dx+(lot?.left??-Infinity)),x1=min(x+w,dx+(lot?.right??Infinity));
      const z0=max(z-d,dz+(lot?.back??-Infinity)),z1=min(z+d,dz+(lot?.front??Infinity));
      if(x0>x1||z0>z1)continue;
      if(lot&&!boundary(block,lot))continue;
      if(block.shape===1&&(block.planes||block.cuts)&&!block.cuts?.some(c=>c[6]))
        jambs(block,x0,z0,x1,z1,insert);
      else insert(block,x0,z0,x1,z1);
    }
    function insert(block,x0,z0,x1,z1){
      for(let i=floor((x0-radius)/cell);i<=floor((x1+radius)/cell);i++){
        for(let j=floor((z0-radius)/cell);j<=floor((z1+radius)/cell);j++){
          const id=key(i,j);
          let bin=bins.get(id);
          if(!bin)bins.set(id,bin=[]);
          bin.push(block);
          visited.add(id);
        }
      }
    }
    batch.bins=Array.from(visited);
    clearPending(batch);
  }
  function nearby(x,z){
    const queue=pending.get(key(floor(x/zone),floor(z/zone)));
    if(queue)for(const b of queue)distribute(b);
    return bins.get(key(floor(x/cell),floor(z/cell)))??[];
  }
  // Cache only the transformed vertices that have actually touched a
  // walking query. The shared index is independent of visual LOD changes.
  const vertices=new Set();
  function points(block){
    const {k,batch:{dx,dy,dz,mesh}}=block,m=mesh.instanceMatrix.array;
    const g=mesh.geometry,p=g.attributes.position;
    const a=new Float32Array(p.count*3);
    for(let i=0,j=0;i<p.count;i++,j+=3){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      a[j]=x*m[k]+y*m[k+4]+z*m[k+8]+m[k+12]+dx;
      a[j+1]=x*m[k+1]+y*m[k+5]+z*m[k+9]+m[k+13]+dy;
      a[j+2]=x*m[k+2]+y*m[k+6]+z*m[k+10]+m[k+14]+dz;
    }
    if(vertices.size>=384){
      const first=vertices.values().next().value;
      first.points=first.bounds=first.fragments=null;vertices.delete(first);
    }
    vertices.add(block);block.points=a;
    return a;
  }
  // The builders emit neighbouring triangles together, even in the
  // high relief on a small seat. Two levels of exact bounds reject
  // whole strips above, below or beside a foot. Keep the original face
  // order, including the index offsets used for doorway clipping.
  const group=8*3,page=group*16;
  function faceBounds(p,idx,n){
    const groups=new Float32Array(ceil(n/group)*6),pages=new Float32Array(ceil(n/page)*6);
    for(let t=0,i=0;t<n;t+=group,i+=6){
      let l=Infinity,b=Infinity,low=Infinity,r=-Infinity,f=-Infinity,high=-Infinity;
      const end=min(t+group,n);
      for(let j=t;j<end;j++){
        const k=(idx?idx[j]:j)*3,x=p[k],z=p[k+2],y=p[k+1];
        l=min(l,x);b=min(b,z);low=min(low,y);r=max(r,x);f=max(f,z);high=max(high,y);
      }
      groups[i]=l;groups[i+1]=b;groups[i+2]=low;
      groups[i+3]=r;groups[i+4]=f;groups[i+5]=high;
      const offset=floor(t/page)*6;
      if(t%page===0)pages.set(groups.subarray(i,i+6),offset);
      else for(let k=0;k<3;k++){
        pages[offset+k]=min(pages[offset+k],groups[i+k]);
        pages[offset+k+3]=max(pages[offset+k+3],groups[i+k+3]);
      }
    }
    return {groups,pages};
  }
  function outside(bounds,i,x,z,r,lo,hi){
    if(bounds[i+2]>hi||bounds[i+5]<lo)return true;
    const dx=max(0,bounds[i]-x,x-bounds[i+3]);
    if(dx>r)return true;
    const dz=max(0,bounds[i+1]-z,z-bounds[i+4]);
    return dx*dx+dz*dz>r*r;
  }
  // Clip only the individual faces reached by the visitor at a cut.
  // A single batch may contain the woodwork of an entire courtyard.
  function fragment(block,p,a,b,c){
    const {dx,dy,dz}=block.batch;
    let xyz=[p[a]-dx,p[a+1]-dy,p[a+2]-dz,p[b]-dx,p[b+1]-dy,p[b+2]-dz,p[c]-dx,p[c+1]-dy,p[c+2]-dz];
    let faces=[0,1,2];
    if(block.planes)({xyz,faces}=cityMeshClip.clip(xyz,faces,block.planes));
    if(block.cuts)for(const box of block.cuts)({xyz,faces}=cityMeshClip.subtractDoor(xyz,faces,box));
    for(let i=0;i<xyz.length;i+=3){xyz[i]+=dx;xyz[i+1]+=dy;xyz[i+2]+=dz}
    return {xyz,faces};
  }
  function atBoundary(block,x,z,r){
    const {lot}=block.batch;
    x-=lot.x;z-=lot.z;
    if(block.planes&&(x-r<lot.left||x+r>lot.right||z-r<lot.back||z+r>lot.front))return true;
    if(block.cuts)for(const cut of block.cuts){
      if(x+r>cut[0]&&x-r<cut[3]&&z+r>cut[2]&&z-r<cut[5])return true;
    }
    return false;
  }
  // Intersect the column with a face, including the projected edges of
  // vertical surfaces. A table undercut or an arch stays open underneath.
  function triangles(block,x,z,r,lo,hi,hit,trim){
    const g=block.batch.mesh.geometry,p=block.points??points(block);
    const idx=g.index?.array,n=g.userData.reflectionStart??g.userData.surfaceCount??idx?.length??p.length/3;
    const bounds=n>=192?(block.bounds??=faceBounds(p,idx,n)):null;
    for(let t=0;t<n;){
      if(bounds){
        const bottom=max(lo,hit.floor);
        if(t%page===0&&outside(bounds.pages,t/page*6,x,z,r,bottom,hi)){t+=page;continue}
        if(outside(bounds.groups,t/group*6,x,z,r,bottom,hi)){t+=group;continue}
      }
      const end=bounds?min(n,t+group):n;
      for(;t<end;t+=3){
        const a=3*(idx?idx[t]:t),b=3*(idx?idx[t+1]:t+1),c=3*(idx?idx[t+2]:t+2);
        const ax=p[a]-x,bx=p[b]-x,cx=p[c]-x;
        if(min(ax,bx,cx)>r||max(ax,bx,cx)<-r)continue;
        const az=p[a+2]-z,bz=p[b+2]-z,cz=p[c+2]-z;
        if(min(az,bz,cz)>r||max(az,bz,cz)<-r)continue;
        const ay=p[a+1],by=p[b+1],cy=p[c+1];
        if(min(ay,by,cy)>hi||max(ay,by,cy)<lo)continue;
        if(trim){
          const cache=block.fragments??=new Map();
          let piece=cache.get(t);
          if(!piece){
            piece=fragment(block,p,a,b,c);
            cache.set(t,piece);
          }
          const {xyz,faces}=piece;
          for(let j=0;j<faces.length;j+=3)
            intersect(block,xyz,3*faces[j],3*faces[j+1],3*faces[j+2],x,z,r,lo,hi,hit);
        }else intersect(block,p,a,b,c,x,z,r,lo,hi,hit);
        if(hit.blocked)return;
      }
    }
  }
  function intersect(block,p,a,b,c,x,z,r,lo,hi,hit){
    const ax=p[a]-x,bx=p[b]-x,cx=p[c]-x;
    const az=p[a+2]-z,bz=p[b+2]-z,cz=p[c+2]-z;
    const ay=p[a+1],by=p[b+1],cy=p[c+1],rr=r*r;
    let L=Infinity,H=noHit;
    const u=bx*cz-bz*cx,v=cx*az-cz*ax,w=ax*bz-az*bx,det=u+v+w;
    if(abs(det)>1e-10&&(min(u,v,w)>=-1e-9||max(u,v,w)<=1e-9)){
      const y=(u*ay+v*by+w*cy)/det;
      if(y>=lo&&y<=hi){
        // Reject the sides of nearly vertical walls as foot supports.
        const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay);
        const nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
        if(y<=hit.maximum&&nx*nx+nz*nz<=det*det*1.56)hit.floor=max(hit.floor,y);
        L=H=y;
      }
    }
    if(!r)return;
    // Once there is real support, relief beneath the visitor's ankle
    // can still raise the floor at the centre but cannot block a step.
    if(hit.walking&&hit.floor!==noHit&&max(ay,by,cy)<=clearance(hit.floor,hit.feet))return;
    if(ax*ax+az*az<=rr&&bx*bx+bz*bz<=rr&&cx*cx+cz*cz<=rr){
      L=min(L,ay,by,cy);H=max(H,ay,by,cy);
    }else for(let edge=0;edge<3;edge++){
      const i=edge===0?a:edge===1?b:c,j=edge===0?b:edge===1?c:a;
      const X=p[i]-x,Z=p[i+2]-z,U=p[j]-p[i],V=p[j+2]-p[i+2];
      const len=U*U+V*V;
      if(len<1e-10){
        if(X*X+Z*Z<=rr){L=min(L,p[i+1],p[j+1]);H=max(H,p[i+1],p[j+1])}
        continue;
      }
      const s=-(X*U+Z*V)/len;
      const margin=rr-(X+s*U)**2-(Z+s*V)**2;
      if(margin<0)continue;
      // A sloping edge intersects the visitor over an interval. Using
      // just the nearest point opens holes between adjacent triangles.
      const half=Math.sqrt(margin/len),start=max(0,s-half),end=min(1,s+half);
      if(start>end)continue;
      const dy=p[j+1]-p[i+1],y1=p[i+1]+start*dy,y2=p[i+1]+end*dy;
      L=min(L,y1,y2);H=max(H,y1,y2);
    }
    if(L<=hi&&H>lo)obstacle(block,L,H);
  }
  function water(x,z){
    for(const [a,b,A,B] of plan.water){
      if(x<a||x>A||z<b||z>B)continue;
      const r=min(16,(B-b)*.22,(A-a)*.22);
      if(max(a+r-x,x-A+r,0)**2+max(b+r-z,z-B+r,0)**2<=r*r)return true;
    }
    return false;
  }
  const spans=[],hit={floor:noHit};
  function clearance(y,feet){
    return max(y+.245,min(feet,y)+step+.005);
  }
  // Even at the highest and lowest available step the visitor's torso
  // occupies one common vertical interval. A face crossing it is always
  // solid. Below it only the highest tread matters, above it only the
  // lowest obstruction. Landings and diagnostic reports still need the
  // full column. Keep one record per candidate for shoe contact at seams.
  function obstacle(block,l,h){
    if(hit.walking){
      if(h<=hit.ankle)hit.riser=max(hit.riser,h);
      else if(l>=hit.crown)hit.overhead=min(hit.overhead,l);
      else{hit.blocked=true;return}
      if(hit.floor!==noHit||spans[spans.length-1]===block)return;
    }
    spans.push(l,h,block);
  }
  function boxDistanceSq(block,X,Z){
    const u=block.shape===1?abs(X)-block.w:abs(block.c*X+block.s*Z)-block.u;
    const v=block.shape===1?abs(Z)-block.d:abs(block.c*Z-block.s*X)-block.v;
    return u>0&&v>0?u*u+v*v:max(0,u,v)**2;
  }
  // At a mitre or between two planks the centre of the shoe can be
  // above a crack. Require real tread under opposite edges of the sole.
  // A single ledge, the end of a pier or a gap wider than a foot cannot
  // qualify. Only inspect solids already touching the visitor's column.
  const sole={blocked:false},probes=[[.06,0],[0,.06],[.042,.042],[.042,-.042]];
  function contact(x,z,low,high){
    sole.floor=noHit;sole.maximum=high;
    let last;
    for(let i=2;i<spans.length;i+=3){
      const b=spans[i];
      if(b===last||b.low>high)continue;
      last=b;
      const trim=(b.planes||b.cuts)&&atBoundary(b,x,z,0);
      if(b.shape&&!trim){
        if(b.high<=high&&boxDistanceSq(b,x-b.x,z-b.z)===0)sole.floor=max(sole.floor,b.high);
      }else triangles(b,x,z,0,low,high,sole,trim);
    }
    return sole.floor;
  }
  function seam(x,z,low,high){
    for(const [u,v] of probes){
      const a=contact(x+u,z+v,low,high);
      if(a===noHit)continue;
      const b=contact(x-u,z-v,low,high);
      if(abs(a-b)<=step)return max(a,b);
    }
    return noHit;
  }
  function level(x,z,feet,land=false,report=null,maximum=Infinity){
    // A walkable step is reversible. Do not fall off the high side of
    // a ramp into a gap too narrow to stand in or step back out of.
    // A flying eye below a bridge may be well above walking height.
    // Limit the eligible supports, not the overhead clearance test.
    return support(x,z,feet,feet-(land?3:step),min(maximum,feet+(land?2.4:step)),land,report);
  }
  // Flight has no previous footstep. Trace the full vertical column once
  // instead of testing a step at eye height and then the ground below it.
  function below(x,z,ceiling,datum){
    return support(x,z,datum,-Infinity,ceiling,true,null);
  }
  function support(x,z,feet,low,high,land,report){
    if(high<low)return noHit;
    const r=radius;
    spans.length=0;
    hit.floor=noHit;hit.maximum=high;hit.feet=feet;
    hit.blocked=false;hit.walking=!land&&!report;
    if(hit.walking){
      hit.ankle=clearance(high,feet);hit.crown=low+head;
      hit.riser=noHit;hit.overhead=Infinity;
    }
    const datum=plan.datum?.(x,z,feet)??(water(x,z)?noHit:0);
    if(datum<=high&&datum>=low)hit.floor=datum;
    for(const block of nearby(x,z)){
      if(block.high<low||block.low>high+head)continue;
      const X=x-block.x,Z=z-block.z;
      if(abs(X)>block.w+r||abs(Z)>block.d+r)continue;
      const trim=(block.planes||block.cuts)&&atBoundary(block,x,z,r);
      if(block.shape&&!trim){
        const distance=boxDistanceSq(block,X,Z);
        if(distance>r*r)continue;
        if(distance<=.003**2&&block.high<=high)hit.floor=max(hit.floor,block.high);
        obstacle(block,block.low,block.high);
      }else triangles(block,x,z,r,low,high+head,hit,trim);
      if(hit.blocked)return noHit;
    }
    const y=hit.floor===noHit&&!land&&spans.length?seam(x,z,low,high):hit.floor;
    if(!Number.isFinite(y))return noHit;
    // When stepping up, the toe can overlap the next riser. When
    // stepping down, head and ankle clearance belong to the lower foot.
    const ceiling=y+head,clear=land?y+step+.005:clearance(y,feet);
    if(hit.walking)return hit.riser>clear||hit.overhead<ceiling?noHit:y;
    for(let i=0;i<spans.length;i+=3){
      if(spans[i]>=ceiling||spans[i+1]<=clear)continue;
      if(report)report.push(spans[i+2]);
      else return noHit;
    }
    return report?.length?noHit:y;
  }
  // A short ring of actual steps makes very narrow passages between
  // furniture reversible. These points are hints only. Every return
  // segment is checked against the current solids before following it.
  const recent=Array.from({length:320},()=>({x:0,y:0,z:0}));
  let end=0,saved=0;
  function* footprints(){
    for(let n=1;n<=saved;n++)yield recent[(end+recent.length-n)%recent.length];
  }
  function stepTo(p,x,z,y=level(x,z,p.y)){
    if(!Number.isFinite(y))return false;
    if(x!==p.x||z!==p.z){
      const q=recent[end];
      q.x=p.x;q.z=p.z;q.y=p.y;
      end=(end+1)%recent.length;saved=min(recent.length,saved+1);
    }
    p.x=x;p.y=y;p.z=z;
    return true;
  }
  function move(p,dx,dz){
    if(!Number.isFinite(dx+dz+p.x+p.y+p.z))return;
    const n=max(1,ceil(hypot(dx,dz)/.062));
    dx/=n;dz/=n;
    for(let i=0;i<n;i++){
      const x=p.x+dx,z=p.z+dz;
      if(stepTo(p,x,z))continue;
      // A long frame can skip the lip of a tread beside a post. Try
      // the intermediate support before sliding along the post. Commit
      // both footprints only if the whole step still clears the solids.
      const u=p.x+dx*.5,v=p.z+dz*.5,h=level(u,v,p.y);
      if(Number.isFinite(h)&&h!==p.y){
        const y=level(x,z,h);
        if(abs(y-p.y)<=step){
          stepTo(p,u,v,h);
          stepTo(p,x,z,y);
          continue;
        }
      }
      const eastWest=abs(dx)>abs(dz);
      if(dx&&dz&&(eastWest?stepTo(p,x,p.z):stepTo(p,p.x,z)))continue;
      // Slide along oblique posts, walls and railings. Keep only the
      // component in the requested direction, never pull towards a street.
      let slide=false;
      along:for(const a of [.39,.785,1.18])for(const k of [1,-1]){
        const c=Math.cos(a),s=Math.sin(a)*k;
        if(stepTo(p,p.x+c*(dx*c-dz*s),p.z+c*(dx*s+dz*c))){slide=true;break along}
      }
      // A tiny sideways component can keep pushing into the foot of
      // a handrail. Prefer forward slides before that last fallback.
      if(!slide&&!(dx&&dz&&(eastWest?stepTo(p,p.x,z):stepTo(p,x,p.z))))break;
    }
  }
  // Map the upright wall and furniture outlines already indexed on
  // this storey. Looking at the map must never page in another district.
  function outlines(x,z,y,span,draw){
    const seen=new Set();
    const i1=floor((x+span)/cell),j1=floor((z+span)/cell);
    for(let i=floor((x-span)/cell);i<=i1;i++)for(let j=floor((z-span)/cell);j<=j1;j++){
      const blocks=bins.get(key(i,j));
      if(!blocks)continue;
      for(const b of blocks){
        if(!b.shape||b.low>y+1.32||b.high<y+.48||max(b.w,b.d)<.48||seen.has(b))continue;
        seen.add(b);
        draw(b.batch.lot,b.x,b.z,b.u??b.w,b.v??b.d,b.c??1,b.s??0);
      }
    }
  }
  return {add,remove,move,level,below,water,outlines,footprints,step,clearSteps(){saved=0}};
}
