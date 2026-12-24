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
        block.shape=abs(m[k+2])+abs(m[k+8])<.0001?1:2;
        if(block.shape===2){
          const width=hypot(m[k],m[k+2]),depth=hypot(m[k+8],m[k+10]);
          block.c=m[k]/width;block.s=m[k+2]/width;
          block.u=width*ex;block.v=depth*ez;
        }
      }
      const x0=max(x-w,dx+(lot?.left??-Infinity)),x1=min(x+w,dx+(lot?.right??Infinity));
      const z0=max(z-d,dz+(lot?.back??-Infinity)),z1=min(z+d,dz+(lot?.front??Infinity));
      if(x0>x1||z0>z1)continue;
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
      first.points=null;vertices.delete(first);
    }
    vertices.add(block);block.points=a;
    return a;
  }
  // A single mesh can cover a whole plaza. Query its faces by the same
  // four-metre cells as the object grid instead of scanning every face at
  // every footfall. A triangle touching a border belongs to both cells.
  function indexFaces(p,idx,n){
    const cells=new Map();
    for(let t=0;t<n;t+=3){
      const a=3*(idx?idx[t]:t),b=3*(idx?idx[t+1]:t+1),c=3*(idx?idx[t+2]:t+2);
      const x0=floor((min(p[a],p[b],p[c])-radius)/cell),x1=floor((max(p[a],p[b],p[c])+radius)/cell);
      const z0=floor((min(p[a+2],p[b+2],p[c+2])-radius)/cell),z1=floor((max(p[a+2],p[b+2],p[c+2])+radius)/cell);
      for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
        const id=key(i,j);
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(t);
      }
    }
    return cells;
  }
  // Intersect the column with a face, including the projected edges of
  // vertical surfaces. A table undercut or an arch stays open underneath.
  function triangles(block,x,z,r,lo,hi,hit){
    const g=block.batch.mesh.geometry,p=block.points??points(block);
    const idx=g.index?.array,n=g.userData.reflectionStart??g.userData.surfaceCount??idx?.length??p.length/3;
    const rr=r*r;
    let faces;
    if(n>=1536&&max(block.w,block.d)>cell){
      block.index??=indexFaces(p,idx,n);
      faces=block.index.get(key(floor(x/cell),floor(z/cell)));
      if(!faces)return;
    }
    const count=faces?faces.length:n/3;
    for(let f=0;f<count;f++){
      const t=faces?faces[f]:f*3;
      const a=3*(idx?idx[t]:t),b=3*(idx?idx[t+1]:t+1),c=3*(idx?idx[t+2]:t+2);
      const ax=p[a]-x,bx=p[b]-x,cx=p[c]-x;
      if(min(ax,bx,cx)>r||max(ax,bx,cx)<-r)continue;
      const az=p[a+2]-z,bz=p[b+2]-z,cz=p[c+2]-z;
      if(min(az,bz,cz)>r||max(az,bz,cz)<-r)continue;
      const ay=p[a+1],by=p[b+1],cy=p[c+1];
      if(min(ay,by,cy)>hi||max(ay,by,cy)<lo)continue;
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
      if(r>0)for(let edge=0;edge<3;edge++){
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
      if(L<=hi&&H>lo)hit.spans.push(L,H,block);
    }
  }
  function water(x,z){
    for(const [a,b,A,B] of plan.water){
      if(x<a||x>A||z<b||z>B)continue;
      const r=min(16,(B-b)*.22,(A-a)*.22);
      if(max(a+r-x,x-A+r,0)**2+max(b+r-z,z-B+r,0)**2<=r*r)return true;
    }
    return false;
  }
  const spans=[],hit={floor:noHit,spans};
  function level(x,z,feet,land=false,report=null){
    // A walkable step is reversible. Do not fall off the high side of
    // a ramp into a gap too narrow to stand in or step back out of.
    const r=radius,high=feet+(land?2.4:step),low=feet-(land?3:step);
    spans.length=0;
    hit.floor=noHit;hit.maximum=high;
    const datum=plan.datum?.(x,z,feet)??(water(x,z)?noHit:0);
    if(datum<=high&&datum>=low)hit.floor=datum;
    for(const block of nearby(x,z)){
      if(block.high<low||block.low>high+head)continue;
      const X=x-block.x,Z=z-block.z;
      if(abs(X)>block.w+r||abs(Z)>block.d+r)continue;
      const {lot}=block.batch;
      if(lot&&(!lot.contains(x,z,feet)||lot.opening?.(x,z,feet)))continue;
      if(block.shape){
        const u=block.shape===1?abs(X)-block.w:abs(block.c*X+block.s*Z)-block.u;
        const v=block.shape===1?abs(Z)-block.d:abs(block.c*Z-block.s*X)-block.v;
        if(max(0,u)**2+max(0,v)**2>r*r)continue;
        if(max(u,v)<=.003&&block.high<=high)hit.floor=max(hit.floor,block.high);
        spans.push(block.low,block.high,block);
      }else triangles(block,x,z,r,low,high+head,hit);
    }
    const y=hit.floor;
    if(!Number.isFinite(y))return noHit;
    // When stepping up, the toe can overlap the next riser. When
    // stepping down, head and ankle clearance belong to the lower foot.
    const ceiling=y+head,clear=land?y+step+.005:max(y+.245,min(feet,y)+step+.005);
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
  function stepTo(p,x,z){
    const y=level(x,z,p.y);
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
      if(dx&&dz){
        if(abs(dx)>abs(dz)?stepTo(p,x,p.z)||stepTo(p,p.x,z):
          stepTo(p,p.x,z)||stepTo(p,x,p.z))continue;
      }
      // Slide along oblique posts, walls and railings. Keep only the
      // component in the requested direction, never pull towards a street.
      let slide=false;
      along:for(const a of [.39,.785,1.18])for(const k of [1,-1]){
        const c=Math.cos(a),s=Math.sin(a)*k;
        if(stepTo(p,p.x+c*(dx*c-dz*s),p.z+c*(dx*s+dz*c))){slide=true;break along}
      }
      if(!slide)break;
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
  return {add,remove,move,level,water,outlines,footprints,clearSteps(){saved=0}};
}
