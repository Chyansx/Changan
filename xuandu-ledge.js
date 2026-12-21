// The schist batches are already in survey coordinates. Work a single
// cliff at a time so the temporary surface index dies with the planting.
function xuanduLedge(work){
  const {T,geo,mat,mountHeight,courtHeight}=work;
  const {sin,cos,hypot,floor,abs,max,min,PI}=Math;
  const {bed,finish}=xuanduLandscape(work,'xtLedge');
  const {hill,ascent}=xuanduPlan;
  const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0);
  const move=(p,n,d)=>p.clone().addScaledVector(n,d);
  const clearance=p=>p.y-max(mountHeight(p.x,p.z),courtHeight(p.x,p.z));
  const rand=xuanduRandom(749011),vary=()=>rand()-.5;
  const choose=a=>a[floor(rand()*a.length)];

  // In each small window project towards the open air, partly upwards.
  // Crossing two overlapping rocks should return the outermost skin,
  // even where the upper stone forms a lip over the foot of the lower.
  function outcrop(group,view,bounds){
    const across=v(view.z,0,-view.x).normalize(),rise=v().crossVectors(view,across);
    const bins=new Map(),sites=[];
    const key=(x,y)=>floor(x)+512*floor(y);
    const [left,right,back,front]=bounds;
    for(const name in geo){
      if(!name.startsWith('xtSchist'+group+'_'+mat.rock+'_'))continue;
      const {attributes,index}=geo[name],pos=attributes.position;
      const point=i=>v().fromBufferAttribute(pos,index.getX(i));
      for(let i=0;i<index.count;i+=3){
        const a=point(i),b=point(i+1),c=point(i+2);
        if(max(a.x,b.x,c.x)<left||min(a.x,b.x,c.x)>right||
          max(a.z,b.z,c.z)<back||min(a.z,b.z,c.z)>front)continue;
        b.sub(a);c.sub(a);
        const n=v().crossVectors(b,c),det=n.dot(view);
        if(det<1e-7)continue;
        n.normalize();
        const x=a.dot(across),y=a.dot(rise);
        const bx=b.dot(across),by=b.dot(rise),cx=c.dot(across),cy=c.dot(rise);
        const face={x,y,bx,by,cx,cy,det,n,a,slant:n.dot(view)};
        for(let j=floor(y+min(0,by,cy));j<=floor(y+max(0,by,cy));j++){
          for(let k=floor(x+min(0,bx,cx));k<=floor(x+max(0,bx,cx));k++){
            const id=key(k,j);
            if(!bins.has(id))bins.set(id,[]);
            bins.get(id).push(face);
          }
        }
        if(n.y<.043||face.slant<.48||det<.009)continue;
        // Jitter along the triangle, weighting broad shoulders by area.
        for(let j=0;j<min(8,1+floor(3*det));j++){
          const s=.24+.69*rand(),t=.09+.82*rand();
          sites.push({p:move(a,b,s*t).addScaledVector(c,s*(1-t)),n});
        }
      }
    }
    function sample(p){
      const x=p.dot(across),y=p.dot(rise);
      let offset=-Infinity,normal;
      for(const f of bins.get(key(x,y))||[]){
        const dx=x-f.x,dy=y-f.y,u=dx*f.cy-dy*f.cx,w=dy*f.bx-dx*f.by;
        if(u<0||w<0||u+w>f.det)continue;
        const d=(f.a.dot(f.n)-p.dot(f.n))/f.slant;
        if(d>offset){offset=d;normal=f.n}
      }
      if(normal)return {p:move(p,view,offset),n:normal,offset};
    }
    return {sample,sites};
  }

  function vertex(batch,p,u,t){
    const i=batch.xyz.length/3;
    batch.xyz.push(p.x,p.y,p.z);batch.uv.push(u,t);
    return i;
  }

  // Irregular, overlapping mats. The rings follow the rock. The outer
  // edge returns below the stone and each lobe stops at an abrupt drop.
  function moss(batch,root,along,r,sample,view){
    const {p,n}=root,count=8+floor(3*rand()),angle=rand()*PI;
    const axis=move(along,n,-along.dot(n)).normalize();
    const cross=v().crossVectors(n,axis),s=r*(.37+.4*rand());
    const height=min(.039,.008+r*.081);
    const base=vertex(batch,move(p,view,-.045),.5,.5);
    const top=vertex(batch,move(p,view,height),.5,.5);
    for(let i=0;i<count;i++){
      const a=angle+(i+.34*vary())*2*PI/count;
      const q=1+.39*vary()+.12*sin(3*a+angle),x=cos(a)*q,y=sin(a)*q;
      const dir=axis.clone().multiplyScalar(x*r).addScaledVector(cross,y*s);
      let rim;
      for(let f=1;!rim;f*=.61){
        const edge=move(p,dir,f),hit=sample(edge);
        if(hit&&abs(hit.offset)<.013+.38*r*f&&clearance(hit.p)>.125)rim=hit.p;
        else if(f<.12)rim=edge;
      }
      const crown=p.clone().lerp(rim,.68+.085*rand()),hit=sample(crown);
      if(hit)crown.addScaledVector(view,min(.021,max(-.011,hit.offset)));
      vertex(batch,move(p.clone().lerp(rim,.73),view,-.042),.5+.37*x,.5+.37*y);
      vertex(batch,move(rim,view,-.008-.011*rand()),.5+.47*x,.5+.47*y);
      vertex(batch,move(crown,view,height*(.57+.39*rand())),.5+.31*x,.5+.31*y);
    }
    for(let i=0;i<count;i++){
      const a=base+2+i*3,b=base+2+((i+1)%count)*3;
      batch.faces.push(base,b,a,a,b,b+1,a,b+1,a+1,a+1,b+1,b+2,a+1,b+2,a+2,top,a+2,b+2);
    }
  }

  // A tapered closed stem. Carry the transverse axis down the stem so
  // a bend through vertical never flips the next ring of vertices.
  function stem(batch,points,r){
    const last=points.length-1,side=v(1,0,0);
    for(let i=0;i<=last;i++){
      const axis=points[min(last,i+1)].clone().sub(points[max(i-1,0)]).normalize();
      if(!i&&abs(axis.x)>.92)side.set(0,0,1);
      side.addScaledVector(axis,-side.dot(axis)).normalize();
      const normal=v().crossVectors(axis,side),width=r*(1-.784*i/last);
      const k=batch.xyz.length/3;
      for(let j=0;j<3;j++){
        const a=j*2*PI/3;
        vertex(batch,move(points[i],side,width*cos(a)).addScaledVector(normal,width*sin(a)),j/3,i/last);
        if(i){
          const u=k+j,w=k+(j+1)%3;
          batch.faces.push(u-3,w-3,w,u-3,w,u);
        }
      }
      if(!i)batch.faces.push(k,k+2,k+1);
      if(i===last)batch.faces.push(k,k+1,k+2);
    }
  }

  // Each blade folds either side of the midrib. V grows from petiole to
  // tip on the small pinnae as well as the long arching sedge blades.
  function leaf(batch,p,delta,across,width,bow,rows){
    const axis=delta.clone().normalize(),normal=v().crossVectors(axis,across).normalize();
    const side=v().crossVectors(normal,axis),twist=vary()*.93,curl=width*(.23+.24*rand());
    const k=vertex(batch,p,.5,0);
    for(let j=1;j<=rows;j++){
      const t=j/(rows+1),f=sin(PI*t);
      const mid=move(p,delta,t).addScaledVector(normal,bow*f).addScaledVector(side,twist*width*f);
      const w=width*f**.72*(1.17-.38*t),i=batch.xyz.length/3;
      for(const s of [-1,0,1]){
        const edge=move(mid,side,w*s*(1+.11*vary()));
        if(s)edge.addScaledVector(normal,(-curl+s*w*twist*(t-.41))*f);
        vertex(batch,edge,.5+.5*s,t);
      }
      if(j===1)batch.faces.push(k,i,i+1,k,i+1,i+2);
      else for(let h=i;h<i+2;h++)batch.faces.push(h-3,h,h+1,h-3,h+1,h-2);
    }
    const tip=vertex(batch,p.clone().add(delta),.5,1);
    batch.faces.push(tip,tip-2,tip-3,tip,tip-1,tip-2);
  }

  function tuft(leaves,{p,n},size){
    const phase=rand()*PI*2,count=7+floor(rand()*6);
    for(let i=0;i<count;i++){
      const a=i*2.4+phase+.57*vary(),s=rand(),r=size*(.52+.58*rand());
      const dir=v(cos(a),0,sin(a));
      const d=dir.clone().multiplyScalar((.19+.57*s)*r)
        .addScaledVector(n,r*.31).addScaledVector(up,r*(.77-.91*s));
      if(d.dot(n)<.037)d.addScaledVector(n,.037-d.dot(n));
      const side=v().crossVectors(up,d).normalize();
      leaf(choose(leaves),move(p,n,-.017),d,side,r*(.039+.036*rand()),r*(.09+.16*s),3);
    }
  }

  function fern(leaves,stalk,{p,n},size){
    const phase=rand()*2*PI,count=4+floor(3*rand());
    for(let i=0;i<count;i++){
      const a=phase+i*2.4+.62*vary(),s=i/count,r=size*(.68+.34*rand());
      const out=v(cos(a),0,sin(a)).multiplyScalar(.22+.39*s).addScaledVector(n,.46);
      if(out.dot(n)<.19)out.addScaledVector(n,.19-out.dot(n));
      const side=v().crossVectors(up,out).normalize(),blade=choose(leaves);
      const pairs=5+floor(rand()*4),line=[];
      for(let j=0;j<=pairs+1;j++){
        const t=j/(pairs+1);
        line.push(move(p,n,-.018).addScaledVector(out,r*t)
          .addScaledVector(up,r*(1.1*t-(.49+.78*s)*t*t)));
      }
      stem(stalk,line,.0045);
      for(let j=1;j<=pairs;j++){
        const t=j/(pairs+1),w=r*(.048+.152*sin(PI*t)**.68)*(1.12-.43*t);
        const axis=line[j+1].clone().sub(line[j]).normalize();
        for(const sign of [-1,1]){
          const q=line[j].clone().lerp(line[j+1],sign<0?.29:.01);
          const d=move(v(),side,sign*w*(.83+.28*rand()))
            .addScaledVector(axis,w*(.34+.58*t)).addScaledVector(up,w*.091);
          leaf(blade,q,d,axis,w*(.17+.067*rand()),-sign*w*.138,1);
        }
      }
      leaf(blade,line.at(-1),line.at(-1).clone().sub(line.at(-2)).multiplyScalar(1.34),
        side,.009,.006,2);
    }
  }

  // Several short, crooked shoots share a woody base. Leaves travel up
  // the shoots in alternating ranks, with the youngest ones near the tips.
  function scrub(leaves,stalk,{p,n}){
    const base=move(p,n,-.027),fork=move(p,n,.068).addScaledVector(up,.058);
    const phase=2*PI*rand(),count=4+floor(3*rand());
    stem(stalk,[base,move(p,n,.046),fork],.019);
    for(let i=0;i<count;i++){
      const a=i*2.4+phase,r=.22+.17*rand(),side=v(-sin(a),0,cos(a));
      const d=v(cos(a),0,sin(a)).multiplyScalar(.72).addScaledVector(n,.37);
      if(d.dot(n)<.07)d.addScaledVector(n,.07-d.dot(n));
      const bend=vary()*.113,line=[];
      for(let j=0;j<=5;j++){
        const t=j/5;
        line.push(move(fork,d,r*t).addScaledVector(side,bend*sin(t*4.8))
          .addScaledVector(up,r*(t*.97-t*t*.341)));
      }
      stem(stalk,line,.008);
      for(let j=1;j<=5;j++)for(const sign of [-1,1]){
        const q=line[j].clone().lerp(line[j-1],sign<0?.42:.09);
        const dir=move(d,side,sign*(.87+.47*rand())).addScaledVector(up,.77+.69*vary());
        dir.setLength((.089+.053*rand())*(1.15-.071*j));
        leaf(j===5?leaves.at(-1):choose(leaves),q,dir,v().crossVectors(up,dir),.019+.013*rand(),.013,2);
      }
    }
  }

  // Start below an exposed lip. A hanging tendril ends early when it
  // touches a lower ledge. Shorter companions keep the trails broken.
  function trail(leaves,stalk,{p,n},sample){
    const side=v(n.z,0,-n.x).normalize(),out=v(n.x,0,n.z).normalize();
    const length=.84+.45*rand(),phase=rand()*2*PI;
    for(let k=0;k<2;k++){
      const h=length*(k?.38+.31*rand():1),steps=Math.ceil(h/.078),line=[move(p,n,-.013)];
      for(let j=1;j<=steps;j++){
        const t=j/steps;
        const q=move(p,out,.166*(1-(1-t)**9)+.024*sin(7*t))
          .addScaledVector(side,(k?-.137:.117)*t+.038*(sin(9*t+phase)-sin(phase)))
          .addScaledVector(up,-h*t+.05*sin(PI*t));
        const hit=sample(q);
        if((hit&&hit.offset>.012)||clearance(q)<.162)break;
        line.push(q);
      }
      if(line.length<5)continue;
      stem(stalk,line,.0058);
      for(let j=1;j<line.length;j++){
        if(rand()<.126)continue;
        const sign=j%2?1:-1,r=(.084+.047*rand())*(1-.38*j/steps);
        const d=move(v(),side,sign*r*.68).addScaledVector(out,r*(.31+.46*rand()))
          .addScaledVector(up,-r*(.51+.37*rand()));
        leaf(choose(leaves),line[j],d,v().crossVectors(out,d),r*.344,r*.138,2);
      }
    }
  }

  function plant(name,group,view,bounds,zone,limits){
    const {sample,sites}=outcrop(group,view.normalize(),bounds);
    const carpet=bed(name,mat.moss,0x526c40),stalk=bed(name,mat.brush,0x60643a);
    const colours=name==='Bend'?[0x436344,0x72874c]:[0x406347,0x58784a,0x799250];
    const leaves=colours.map(c=>bed(name,mat.grass,c,true));
    const candidates=[],roots=[];
    for(const root of sites){
      const {p,n}=root,id=zone(p);
      if(id<0||clearance(p)<.176)continue;
      const hit=sample(p);
      if(!hit||abs(hit.offset)>.001)continue;
      const side=v(n.z,0,-n.x).normalize();
      const down=v().crossVectors(side,n);
      const foot=sample(move(p,down,.216));
      // Prefer the break of slope or a recess to the centre of a slab.
      const seam=foot?min(1,abs(foot.offset)*4+1-n.dot(foot.n)):0;
      const rank=.84*rand()+.45*seam+.27*n.y;
      candidates.push({p,n,id,rank,side});
    }
    candidates.sort((a,b)=>b.rank-a.rank);
    const garden=group==='Garden',spacing=garden?.614:.806;
    for(const root of candidates){
      const {p,n,id,side}=root;
      if(!limits[id]||roots.some(q=>p.distanceToSquared(q)<spacing*spacing))continue;
      limits[id]--;roots.push(p);
      const size=(garden?.21:.28)+.147*rand();
      const across=v().crossVectors(n,side);
      side.addScaledVector(across,vary()*.58).normalize();
      const count=5+floor(rand()*4);
      for(let j=0;j<count;j++){
        const offset=j?size*vary()*3.51:0;
        const test=move(p,side,offset).addScaledVector(across,j?size*vary()*1.08:0);
        const q=j?sample(test):root;
        if(!q||abs(q.offset??0)>.145||q.n.dot(n)<.42||clearance(q.p)<.116||zone(q.p)<0)continue;
        moss(carpet,q,side,size*(j?.24+.67*rand():1),sample,view);
        if(j===2||(j===4&&rand()<.33))tuft(leaves,q,.086+.108*rand());
      }
      const choice=rand();
      if(choice<.35&&n.y>.155)fern(leaves,stalk,root,.315+.153*rand());
      else if(choice<.49&&n.y>.49)scrub(leaves,stalk,root);
      else if(choice<.87)tuft(leaves,root,.176+.221*rand());
      if(!garden&&n.y<.74&&p.y>1.92&&rand()<.34)trail(leaves,stalk,root,sample);
      if(!limits.some(Boolean))break;
    }
  }

  // Keep the channel open all the way up to the weir. At the turn the
  // lower path runs directly under the scarp, so use only its high beds.
  plant('Falls','Flank',v(0,.61,.8),[-24,-3,-56,-44],p=>{
    if(p.z< -54||p.z> -45||p.y<.32)return -1;
    if(p.x>ascent.x+ascent.width*.5+1.28&&p.x< -19.2)return p.y<2.61?0:1;
    if(p.x> -11.6&&p.x< -4)return p.y<4.52?2:3;
    return -1;
  },[4,14,7,19]);
  plant('Bend','Flank',v(.716,.593,.469),[4,17,-62,-49],p=>
    p.x>6&&p.x<15.71&&p.z> -60&&p.z< -51.3&&p.y>2.84?(p.y<6.87?0:1):-1,[7,9]);
  plant('Steps','Garden',v(-.103,.76,.64),[-18,10,-92,-76],p=>{
    const [u,d]=xuanduHillLocal(p.x,p.z),lamp=hill.beacon;
    if(d<hill.stair-.62||d>22.53||abs(u)<hill.width*.5+.939||abs(u)>10.97||
      hypot(u-lamp.x,d-lamp.z)<1.86)return -1;
    // Riven flags cover the east terrace, but the outward face is bare.
    if(u>3.74&&u<9.57&&d<20.35&&p.y>hill.y+hill.platform-.24)return -1;
    if(d>18.8&&u>0&&u<4.09)return -1;
    return u<0?0:1;
  },[12,14]);
  finish();
}
