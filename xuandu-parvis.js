// Front court. Joint lines describe the stones before dressing. Every slab
// loses the same margin on both sides of a joint, including the curved cuts.
function xuanduParvis(work){
  const {T,geo,put,mat,surfaceGeometry,sides}=work;
  const {sin,cos,PI,abs,max,floor,round}=Math;
  const {court,hall,gate}=xuanduPlan,random=xuanduRandom(18532);
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const warm=[0xb4ac97,0xbab29e,0xb7af9c,0xb1aa98];
  const blue=[0x718582,0x768985,0x778987,0x7a8e89];
  const grey=[0x969589,0x9d9b8e,0xa39f90,0xa7a394];
  const ink=0x52625e,reed=0x88958a,bone=0xbeb8a4,edge=0x676f69;
  const pick=palette=>palette[floor(random()*palette.length)];
  const batches=new Map();

  function flag(path,tint,bevel=.009,level=.033){
    const contour=path.map(([x,z])=>new T.Vector2(x,z)).filter((p,i,list)=>{
      const a=list[(i+list.length-1)%list.length],b=list[(i+1)%list.length];
      return abs((a.x-p.x)*(b.y-p.y)-(a.y-p.y)*(b.x-p.x))>1e-8;
    });
    if(T.ShapeUtils.isClockWise(contour))contour.reverse();
    const n=contour.length,lip=level+(random()-.5)*.003;
    const joint=.0025+random()*.0009;
    const tangent=contour.map((p,i)=>contour[(i+1)%n].clone().sub(p).normalize());
    const mitre=tangent.map((b,i)=>{
      const a=tangent[(i+n-1)%n];
      return new T.Vector2(-a.y-b.y,a.x+b.x).multiplyScalar(1/(1+a.dot(b)));
    });
    const inset=d=>contour.map((p,i)=>p.clone().addScaledVector(mitre[i],d));
    const shoulder=inset(joint),face=inset(joint+bevel);
    if(!batches.has(tint))batches.set(tint,{xyz:[],uv:[],idx:[]});
    const {xyz,uv,idx}=batches.get(tint);
    function vertex(p,h){
      xyz.push(p.x,h,p.y);uv.push(p.x,p.y);
    }
    // Split normals at the arris, so the chamfer doesn't shade the flat.
    function cap(loop,h,top){
      const k=xyz.length/3;
      for(const p of loop)vertex(p,h);
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(loop,[])){
        if(top)idx.push(k+a,k+c,k+b);
        else idx.push(k+a,k+b,k+c);
      }
    }
    const foot=-.028,neck=lip-bevel*.875;
    cap(shoulder,foot,false);cap(face,lip,true);
    for(let i=0;i<n;i++){
      const j=(i+1)%n,k=xyz.length/3;
      vertex(shoulder[i],foot);vertex(shoulder[j],foot);
      vertex(shoulder[i],neck);vertex(shoulder[j],neck);
      vertex(shoulder[i],neck);vertex(shoulder[j],neck);
      vertex(face[i],lip);vertex(face[j],lip);
      for(const u of [k,k+4])idx.push(u,u+2,u+3,u,u+3,u+1);
    }
  }

  // A common station grid keeps the long edges coincident even where
  // neighbouring courses break bond at different intervals.
  function course(point,a,b,lo,hi,n,tint,bevel){
    const path=[];
    for(let i=0;i<=n;i++)path.push(point(mix(a,b,i/n),lo));
    for(let i=n;i>=0;i--)path.push(point(mix(a,b,i/n),hi));
    flag(path,tint,bevel);
  }

  // Two complementary stones cut round a single return. The same layout
  // can turn the circular apron or run down a splayed approach.
  const key=[[0,4],[1,4],[1,1],[7,1],[7,6],[4,6],[4,4],[5,4],[5,5],
    [6,5],[6,2],[2,2],[2,7],[9,7],[9,4],[10,4]];
  const scarf=[[0,4],[3,4],[4,6],[6,6],[7,2],[8,2],[9,4],[10,4]];
  const trim=.54,collar=.702;
  function border(point,count,pattern=key,steps=2,apron=false){
    const [a,b,end]=apron?[.139,.588,collar]:[.079,.429,trim];
    for(let i=0;i<count;i++){
      const map=(t,v)=>point((i+t)/count,v);
      course(map,0,1,0,a,steps,apron?ink:edge,.006);
      course(map,0,1,b,end,steps,apron?reed:pick(grey),.007);
      const cut=pattern.map(([t,v])=>map(t/10,mix(a,b,v/8)));
      for(const h of [a,b]){
        const path=cut.slice();
        for(let j=steps;j>=0;j--)path.push(map(j/steps,h));
        flag(path,h===a?ink:apron?bone:reed,.0038);
      }
    }
  }

  const z0=court.z,half=10.36,near=z0+half,far=z0-half;
  const waist=5.11,belly=9.16,span=96,flat=span/6;
  const sideWidth=t=>mix(belly,waist,ease(t));
  const polar=(a,r)=>[r*sin(a),z0+r*cos(a)];
  const start=court.r+.025,inner=start+collar;
  border((t,u)=>polar(2*PI*t,start+u),48,key,4,true);

  // The inner joints follow a circle. Outer joints land on two straight
  // cross courses and the bowed sides of the court. Opposite colour seams
  // turn through a progressively smaller angle as they approach the walks.
  const shifts=[23,17,12,8,4,1,0];
  function fan(u,i){
    const a=PI*u/span,t=i/(shifts.length-1);
    const q=abs((u+span/2)%span-span/2),d=(q-flat)/(span/2-flat);
    const x=q<=flat?waist*q/flat:sideWidth(1-d);
    const z=q<=flat?half:half*(1-d);
    return [mix(inner*sin(a),Math.sign(sin(a))*x,t),
      z0+mix(inner*cos(a),Math.sign(cos(a))*z,t)];
  }
  function fanStone(i,a,b,tint,bevel){
    const first=shifts[i],last=shifts[i+1],path=[];
    // A long rake may cross the shoulder of the oval. Split the joint
    // there so both stones turn along the same broken line.
    function shoulder(k){
      const k0=span*round((k+first)/span);
      for(const limit of [k0-flat,k0+flat]){
        if(k+first>limit&&k+last<limit)path.push(fan(limit,i+(k+first-limit)/(first-last)));
      }
    }
    const n=max(1,round(b-a));
    for(let j=0;j<=n;j++)path.push(fan(mix(a,b,j/n)+first,i));
    shoulder(b);
    for(let j=n;j>=0;j--)path.push(fan(mix(a,b,j/n)+last,i+1));
    shoulder(a);
    flag(path,tint,bevel);
  }
  const divide=[-1,-.55,.55,1],inlay=[ink,bone,ink];
  for(let i=0;i<shifts.length-1;i++)for(const offset of [0,span]){
    for(let j=0;j<3;j++)fanStone(i,offset+divide[j],offset+divide[j+1],inlay[j],.005);
    let k=1;
    while(k<span-1){
      const cut=k+(k===1&&i%2?3:4+floor(random()*3));
      const next=cut>span-4?span-1:cut;
      fanStone(i,offset+k,offset+next,pick(offset?warm:blue));
      k=next;
    }
  }
  for(const s of sides)for(const d of sides){
    border((t,v)=>[s*(sideWidth(t)+v),z0+d*t*half],8,key,4);
  }

  // Break bond at alternate courses. Reduce the number of stones per
  // course towards the gate to keep useful widths beside the jambs.
  const spine=waist/flat;
  const pair=s=>s>0?blue:warm;
  function walk(A,B,width,rows,columns,twoTone=false){
    const stripe=twoTone?inlay:[edge,reed,edge];
    for(let i=0;i<rows;i++){
      const lo=i/rows,hi=(i+1)/rows;
      const map=(t,u)=>[u,mix(A,B,t)];
      for(let j=0;j<3;j++)course(map,lo,hi,divide[j]*spine,divide[j+1]*spine,1,stripe[j],.005);
      for(const s of sides){
        const at=(t,u)=>[s*mix(spine,width(mix(A,B,t)),u),mix(A,B,t)];
        const n=columns+(i%2);
        const joint=j=>j===0?0:j===n?1:(j-(i%2)*.5+(random()-.5)*.16)/columns;
        let l=0;
        for(let k=1;k<=n;k++){
          const r=joint(k);
          course(at,lo,hi,l,r,2,pick(twoTone?pair(s):grey));
          l=r;
        }
      }
    }
  }
  const foot=hall.front+hall.run+.014;
  const head=z=>mix(hall.opening-.18,waist,ease((z-foot)/(far-foot)));
  walk(foot,far,head,8,5,true);
  for(const s of sides)border((t,v)=>{
    const z=mix(foot,far,t);
    return [s*(head(z)+v),z];
  },8);

  // A low pair of transverse courses beds the three open ends into
  // the unpaved road. The second course sits just above the earth.
  function threshold(at,r,n){
    for(let j=0;j<n;j++){
      const a=mix(-r,r,j/n),b=mix(-r,r,(j+1)/n);
      flag([at(0,a),at(.14,a),at(.14,b),at(0,b)],edge,.006,.029);
      flag([at(.14,a),at(.42,a),at(.42,b),at(.14,b)],pick(grey),.008,.023);
    }
  }

  // Cut four radial fans into the returns at the crossroads. A through
  // course passes between their tangents, then bends with each side path.
  const exit=48.30,turn=1.66,outer=waist+turn,core=3.76;
  const upper=near+turn,lower=exit-turn,mid=(upper+lower)/2;
  walk(near,upper,()=>core,2,4,true);
  walk(upper,exit,()=>core,7,4);
  for(const s of sides){
    for(const d of sides){
      const z=d>0?near:exit;
      const bend=(t,v)=>[s*(outer-(turn-v)*cos(t*PI/2)),z+d*(turn-v)*sin(t*PI/2)];
      border(bend,4,scarf,2);
      const joint=(t,u)=>{
        const [x,y]=bend(t,0);
        return [mix(s*core,x,u),mix(z+d*turn*t,y,u)];
      };
      for(const f of [0,.5])for(const [a,b] of [[0,3],[3,5],[5,8]]){
        course(joint,a/8,b/8,f,f+.5,b-a,pick(d>0?pair(s):grey));
      }
    }
    const length=s<0?14.43:13.44;
    function branch(t,v){
      const x=outer+length*t;
      const centre=s<0?mid-4.19*ease((x-9.1)/16):mid-1.88*ease((x-outer)/11.1)+.44*ease((x-17.87)/4);
      return [s*x,centre+v];
    }
    const r=(lower-upper)/2;
    threshold((t,v)=>branch(1+t/length,v),r+trim,6);
    for(const d of sides)border((t,v)=>branch(t,d*(r+v)),12,scarf);
    for(let j=0;j<5;j++){
      const lo=mix(-r,r,j/5),hi=mix(-r,r,(j+1)/5);
      const cross=(x,v)=>[s*x,mid+v];
      for(let k=0;k<3;k++)course(cross,mix(core,outer,k/3),mix(core,outer,(k+1)/3),lo,hi,1,pick(grey));
      const n=12+j%2;
      for(let k=0;k<n;k++){
        const cut=i=>i===0?0:i===n?1:(i-(j%2)*.5)/12;
        course(branch,cut(k),cut(k+1),lo,hi,2,pick(grey));
      }
    }
  }

  const mouth=gate.z-1.04;
  const stations=[[exit,waist],[52.55,3.23],[55.22,3.23],[mouth-1.06,1.42],
    [mouth+1.06,1.42],[68.58,3.17],[69.58,3.17]];
  for(let j=1;j<stations.length;j++){
    const [a,w]=stations[j-1],[b,W]=stations[j];
    const width=z=>mix(w,W,ease((z-a)/(b-a)));
    const count=max(2,round((b-a)/.81));
    walk(a,b,width,count,max(2,round((w+W)*.5)));
    for(const s of sides)border((t,v)=>{
      const z=mix(a,b,t);
      return [s*(width(z)+v),z];
    },count,j===1||j===6?key:scarf,2);
  }

  const [end,width]=stations.at(-1);
  threshold((t,v)=>[v,end+t],width+trim,8);

  for(const [tint,{xyz,uv,idx}] of batches){
    const name='xtPave'+tint.toString(16);
    geo[name]=surfaceGeometry(xyz,uv,idx);
    put(name,0,0,0,1,1,1,tint,mat.ashlar);
  }
}