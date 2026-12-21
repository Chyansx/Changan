// The retaining ledgers in guishiVault lie on two common stone courses.
// Set the cantilevers out from those courses, in metres towards the well.
function guishiLofts(work){
  const {T,geo,sides,mat:m,beam,surfaceGeometry}=work,p=guishiPaint;
  const {PI,abs,max,min,sin,cos,hypot}=Math;
  const rand=guishiRandom(17063);
  const oldWood=[0x704831,p.wood,0x76513f,p.ebony,0x83573c];
  const timber=()=>oldWood[Math.floor(rand()*oldWood.length)];

  // Two reusable roof sections. The waist roof has an open well for the
  // upper storey. Its inner return is buried in the sill of that storey.
  // The short ends of a full hip converge on single vertices at the ridge.
  function hip(skirt){
    const key=skirt?'gsLoftsWaist':'gsLoftsHip';
    const last=skirt?.56:1,depth=.217;
    const A=6,B=3.2,hipRun=2.66;
    const corners=[[-A,B],[A,B],[A,-B],[-A,-B]];
    function node(j,u,t){
      const [x,z]=corners[j],[X,Z]=corners[(j+1)%4];
      const a=x+(X-x)*u,b=z+(Z-z)*u;
      const sweep=max(0,1-max(A-abs(a),B-abs(b))/1.83);
      const h=2.08*t*(.344+.656*t**1.44)+.684*sweep**2.48*(1-t)**2.4
        +.108*t*(abs(a)/A)**4;
      return [a*(1-hipRun*t/A),h,b*(1-t)];
    }
    const lot=()=>({xyz:[],uv:[],idx:[]});
    const tiles=lot(),wood=lot(),ridge=lot();
    const add=(g,q,u,v)=>{
      const i=g.xyz.length/3;
      g.xyz.push(...q);g.uv.push(u,v);
      return i;
    };
    for(let j=0;j<4;j++){
      const n=j%2?14:24,rows=skirt?4:7;
      const lift=(i,t,under)=>{
        const [x,h,z]=node(j,i/n,t);
        return [x,h-(under?depth:0),z];
      };
      for(const under of [false,true]){
        const lot=under?wood:tiles;
        const face=(a,b,c)=>under?lot.idx.push(a,c,b):lot.idx.push(a,b,c);
        let prev;
        for(let l=0;l<=rows;l++){
          const t=last*l/rows,tip=j%2&&t===1,row=[];
          for(let i=0;i<=(tip?0:n);i++){
            const q=lift(i,t,under);
            row.push(add(lot,q,(j%2?q[2]:q[0])/.37,t*9.7));
          }
          if(prev)for(let i=0;i<n;i++){
            const a=prev[i],b=prev[i+1];
            if(tip)face(a,b,row[0]);
            else {face(a,b,row[i+1]);face(a,row[i+1],row[i])}
          }
          prev=row;
        }
      }
      for(const edge of skirt?[0,last]:[0]){
        for(let i=0;i<=n;i++){
          const v=add(wood,lift(i,edge,false),i/n,1);
          add(wood,lift(i,edge,true),i/n,0);
          if(!i)continue;
          if(edge)wood.idx.push(v-2,v,v+1,v-2,v+1,v-1);
          else wood.idx.push(v-2,v-1,v+1,v-2,v+1,v);
        }
      }
    }

    // Ceramic ridges have a flat bed and a round cap. The same profile
    // sweeps up from each hip into a short, tapered corner terminal.
    function roll(path,count,halfWidth,rise){
      const profile=[[-1,-.38],[-.82,.38],[-.48,.88],[0,1],[.48,.88],[.82,.38],[1,-.38],[.65,-.65],[-.65,-.65]];
      const n=profile.length,start=ridge.xyz.length/3;
      for(let i=0;i<=count;i++){
        const t=i/count,[x,h,z,k=1]=path(t);
        const a=path(max(0,t-.004)),b=path(min(1,t+.004));
        const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz);
        const base=ridge.xyz.length/3;
        for(const [u,v]of profile){
          const side=halfWidth*k*u;
          add(ridge,[x+side*dz/len,h+rise*k*v,z-side*dx/len],(u+1)*.5,t);
        }
        if(i)for(let q=0;q<n;q++){
          const a=base+q,b=base+(q+1)%n;
          ridge.idx.push(a-n,a,b,b,b-n,a-n);
        }
      }
      for(const i of [0,count]){
        const t=i/count,c=add(ridge,path(t).slice(0,3),.5,.5);
        // A sawn face needs its own normal at the end of the run.
        for(let q=0;q<n;q++){
          const j=3*(start+n*i+q),a=c+1+q,b=c+1+(q+1)%n;
          add(ridge,ridge.xyz.slice(j,j+3),.5+profile[q][0]*.5,.5+profile[q][1]*.5);
          if(i)ridge.idx.push(c,b,a);else ridge.idx.push(c,a,b);
        }
      }
    }
    for(let j=0;j<4;j++){
      const [a,h,b]=node(j,0,0);
      const steps=skirt?5:9;
      roll(v=>{
        const k=v*(steps+6)-6,t=max(0,-k/6);
        if(k<0)return [a+Math.sign(a)*.292*t,h+.055+.524*t**1.64,
          b+Math.sign(b)*.211*t,1-.94*t**1.74];
        const [x,y,z]=node(j,0,k*last/steps);
        return [x,y+.055,z];
      },steps+6,.136,.167);
      roll(t=>{
        const [x,y,z]=node(j,t,0);
        return [x,y-.032,z];
      },j%2?14:24,.069,.081);
    }
    if(!skirt){
      roll(t=>{
        const [x,h,z]=node(0,t,1);
        return [x,h+.105,z];
      },12,.193,.247);
      for(const s of sides){
        // A broad root folds into a narrow upturned ridge tail.
        roll(t=>[s*(A-hipRun-.146+.962*t),2.28+.89*t**1.44,0,
          (1+.411*sin(PI*t))*(1-.934*t**2.76)],9,.203,.276);
        roll(t=>[s*(A-hipRun-.438+.833*t),2.29+.489*sin(1.48*t),0,
          1-.87*t**2],7,.129,.19);
      }
    }
    for(const [name,batch]of [['Tile',tiles],['Soffit',wood],['Rim',ridge]]){
      geo[key+name]=surfaceGeometry(batch.xyz,batch.uv,batch.idx);
    }
    return (bay,y,w,d,h,colour)=>{
      for(const [name,c,k]of [['Tile',colour,m.glaze],['Soffit',p.ebony,m.inkwood],['Rim',0x5d5547,m.bronze]])
        bay.lay(key+name,0,y,0,w/12,h/2.08,d/6.4,c,k);
    };
  }
  const mainRoof=hip(false),waistRoof=hip(true);

  // Back the timber into the rock at x=-62.1 or z=26.23. The high
  // northern trestle ties upwards to the next belt to clear the old roof.
  function cradle(bay,wall,y,half,front,bays,drop,high){
    const {at,lay}=bay;
    const foot=y-drop,course=high?29.62:15.74;
    const ledger=-wall+.67,span=half*2;
    const spar=(a,b,w,c=p.wood,k=m.ironwood)=>beam(...at(...a),...at(...b),w,c,k);
    const length=front+wall+.42;
    lay('plate',0,course,-wall,span+1.01,.687,1.067,p.stone,m.ashlar);
    lay('rail',0,foot,ledger,span+.872,.443,.48,p.ebony,m.ironwood);
    lay('rail',0,y-.579,ledger+.05,span+.97,.543,.578,p.wood,m.ironwood);
    for(let i=0;i<=bays;i++){
      const u=half*(2*i/bays-1),edge=i===0||i===bays;
      const lo=min(foot,course),hi=max(course,y-.46);
      lay('stile',u,(lo+hi)*.5,-wall+.377,.494,hi-lo+.79,.594,p.ebony,m.ironwood);
      lay('plate',u,foot-.137,ledger,.861,.71,1.019,p.slate,m.ashlar);
      lay('plate',u,foot+.263,ledger+.147,.973,.235,1.15,p.stone,m.ashlar);
      // The brace is housed below the joist. A short strut from its
      // lower half catches the rear line of posts underneath the room.
      const toe=[u,foot,ledger+.239],head=[u,y-.658,front-.273];
      spar(toe,head,edge?.426:.342,edge?p.ebony:p.wood);
      const seat=toe.map((v,j)=>v+.391*(head[j]-v));
      spar(seat,[u,y-.583,-front+.46],.235,p.wood,m.oak);
      if(edge){
        spar([u,foot+.108,ledger+.454],[u,foot+.083,seat[2]],.232);
        spar([u,foot+.075,seat[2]],[u,y-.474,seat[2]],.207,p.iron,m.iron);
      }
      lay('box',u,y-.508,(front-wall+.42)*.5,.394,.43,length,p.wood,m.ironwood);
      lay('plate',u,y-.695,front-.263,.568,.22,.756,p.ebony,m.inkwood);
      lay('plate',u,y-.497,front+.16,.445,.485,.237,p.iron,m.iron);
      lay('pin',u,y-.504,front+.281,.158,.08,.158,p.copper,m.bronze,0,PI/2);
      if(i){
        const prev=u-span/bays;
        // A pair of skew wind braces stiffens the underside in plan.
        if(edge||i===1)spar([u,y-.69,ledger],[prev,y-.693,front-.683],.222);
      }
    }
    for(const d of [front-.12,-front+.122])
      lay('rail',0,y-.306,d,span+1.127,.329,.328,p.ebony,m.ironwood);
    lay('box',0,y-.099,(front-wall+.225)*.5,span+.855,.207,length-.195,p.wood,m.oak);
    lay('rail',0,y-.137,front+.225,span+1.073,.226,.173,p.teak,m.oak);
    // A replacement scarf is strapped across the outer fascia.
    const joint=half*(rand()-.5);
    for(const s of sides){
      lay('plate',joint+s*.363,y-.14,front+.321,.119,.262,.064,p.iron,m.iron);
      lay('pin',joint+s*.363,y-.129,front+.36,.068,.047,.068,p.copper,m.bronze,0,PI/2);
    }
    return s=>at(s*half,y-.504,front+.303);
  }

  function balustrade(bay,y,half,front,bays){
    const {lay}=bay;
    for(const [h,w]of [[.247,.099],[.926,.14]]){
      lay('rail',0,y+h,front,2*half+.599,w,.127,h>.8?p.teak:p.wood,m.oak);
      for(const s of sides)lay('box',s*half,y+h,0,.123,w-.01,front*2,p.wood,m.oak);
    }
    for(let i=0;i<=2*bays;i++){
      const u=half*(i/bays-1),wide=!(i%2),w=wide?.159:.105;
      lay('stile',u,y+.475,front,w,1.096,w+.035,p.wood,m.ironwood);
      if(wide)lay('plate',u,y+1.015,front,.207,.092,.218,p.iron,m.bronze);
      if(!i)continue;
      const middle=u-.5*half/bays;
      lay('box',middle,y+.461,front,half/bays*.67,.074,.081,p.ebony,m.oak);
      for(const s of sides)
        lay('box',middle+s*.291*half/bays,y+.556,front,.067,.678,.076,p.ebony,m.oak);
    }
    for(const s of sides)for(const d of [-front,-.32])
      lay('stile',s*half,y+.444,d,.139,1.126,.165,p.wood,m.ironwood);
  }

  // Set a recessed shutter or an old paper screen behind the colonnade.
  // Empty end bays retain an unobstructed view through the side gallery.
  function chamber(bay,u,y,d,w,h,screen){
    const {lay}=bay;
    lay('box',u,y+h*.5,d-.11,w-.079,h,.214,0x746357,m.plaster);
    const wide=w*.795,mid=y+1.631;
    lay('box',u,mid,d+.039,wide+.132,1.848,.133,p.soot,m.inkwood);
    if(screen){
      lay('box',u,mid,d+.111,wide,1.584,.049,screen===2?0xa78a60:0xb39c79,screen===2?m.rice:m.paper);
      for(let j=-3;j<=3;j++)
        lay('box',u+wide*j/8,mid,d+.15,j%2?.049:.072,1.723,.063,p.wood,m.oak);
      for(const s of sides)lay('rail',u,mid+s*.353,d+.17,wide,.064,.065,p.wood,m.oak);
    }else{
      for(let j=0;j<5;j++){
        const x=u+wide*((j+.5)/5-.5);
        lay('box',x,mid,d+.125+.021*rand(),wide/5-.019,1.715,.091,timber(),m.ironwood);
      }
      for(const s of sides)lay('rail',u,mid+s*.548,d+.188,wide,.116,.094,p.ebony,m.inkwood);
    }
    for(const s of sides){
      lay('rail',u,mid+s*.879,d+.131,wide+.237,.143,.249,p.wood,m.ironwood);
      lay('stile',u+s*.5*wide,mid,d+.148,.121,1.793,.136,p.wood,m.oak);
    }
  }

  function storey(bay,y,e,w,d,n,panels,colour,skirt=false){
    const {at,lay}=bay,half=w*.5-1.436,front=d*.5-.79;
    const post=front-.513,recess=post-.851,span=half*2/n;
    const roofHeight=skirt?2.16:d*.324;
    const bar=(a,b,r,c=p.wood)=>beam(...at(...a),...at(...b),r,c,m.oak);
    const top=e-.56;
    for(let i=0;i<=n;i++){
      const u=i*span-half;
      for(const s of sides){
        const z=post*s;
        lay('pole',u,(y+top)*.5,z,.367,top-y+.073,.367,p.wood,m.ironwood);
        lay('plate',u,y+.139,z,.463,.283,.469,p.ebony,m.inkwood);
        lay('cap',u,y+.32,z,.456,.144,.456,p.iron,m.bronze);
        // Crossing arms spread the load from the head block out to
        // the eave purlin. Only the outward faces carry replacement caps.
        lay('plate',u,e-.681,z,.515,.267,.484,p.ebony,m.ironwood);
        lay('rail',u,e-.522,z+.098*s,.964,.203,.429,timber(),m.oak);
        lay('plate',u,e-.389,z+.289*s,.331,.197,1.161,p.wood,m.ironwood);
        lay('rail',u,e-.265,z+.52*s,1.298,.162,.312,p.teak,m.oak);
        for(const v of sides)
          lay('box',u+v*.439,e-.165,z+.439*s,.177,.241,.791,p.wood,m.oak);
        if(s===1)lay('plate',u,e-.391,z+.857,.246,.17,.08,p.iron,m.bronze);
      }
      lay('box',u,e-.323,0,.257,.324,post*2+.41,p.wood,m.ironwood);
      if(!skirt){
        const t=min(1,(w*.5-abs(u))*12/(w*2.66));
        const height=roofHeight*(t*(.344+.656*t**1.44)-.154);
        for(const s of sides)bar([u,e-.235,s*post],[u,e+height,0],.204,p.ebony);
      }
      // A jamb at every return also closes off the inside corner.
      if(panels[i]>=0||panels[i-1]>=0)
        lay('stile',u,(y+top)*.5,recess,.216,top-y+.186,.276,p.wood,m.ironwood);
      if(i===n||panels[i]<0)continue;
      chamber(bay,u+span*.5,y,recess,span,top-y,panels[i]);
      lay('box',u+span*.5,(y+top)*.5,-post,span-.094,top-y,.171,p.ebony,m.ironwood);
      for(const k of [i,i+1]){
        if(k>0&&k<n&&panels[k]!==-1&&panels[k-1]!==-1)continue;
        lay('box',k*span-half,(y+top)*.5,(recess-post)*.5,.146,top-y,post+recess,p.wood,m.oak);
      }
    }
    for(const s of sides){
      lay('rail',0,e-.531,post*s,2*half+.284,.258,.279,p.ebony,m.inkwood);
      lay('rail',0,e-.097,(post+.686)*s,2*half+1.6,.225,.264,p.wood,m.oak);
      lay('box',s*half,e-.151,0,.207,.274,2*post+1.325,p.wood,m.ironwood);
      for(const v of sides)
        bar([s*half,e-.434,v*post],[s*(half+.952),e+.077,v*(post+.768)],.204);
    }
    lay('rail',0,e-.505,recess,half*2+.35,.32,.334,p.wood,m.oak);
    // Ends of exposed rafters just behind the curved drip edge.
    const count=Math.floor(w/.506);
    for(let i=1;i<count;i++){
      const u=(i/count-.5)*w;
      const sweep=max(0,1-(w*.5-abs(u))/(w*1.83/12));
      const h=e+(.684*sweep**2.48-.235)*roofHeight/2.08;
      bar([u,h,d*.5-.075],[u*.893,e-.013,post+.164],.12,i%3?p.wood:p.teak);
    }
    if(!skirt)balustrade(bay,y,half+.134,front,n);
    (skirt?waistRoof:mainRoof)(bay,e,w,d,roofHeight,colour);
  }

  function loft(west,x,z,y,w,d,h,drop,panels,colour,tower=false){
    const bay=courtBay(work,x,z,west?PI/2:PI),{lay}=bay;
    const half=w*.5-1.436,front=d*.5-.79,n=panels.length;
    const tie=cradle(bay,west?x+62.1:26.23-z,y,half,front,n,drop,y>21);
    const e=y+h;
    storey(bay,y,e,w,d,n,panels,colour,tower);
    if(tower){
      balustrade(bay,y,half+.134,front,n);
      const upper=e+.947;
      // The waist roof turns into the edge of the upper sill. The
      // four beams below that sill land directly on the lower bents.
      lay('box',0,upper-.242,0,w*.765,.486,d*.609,p.ebony,m.ironwood);
      for(let i=0;i<=n;i++){
        const u=(2*i/n-1)*half;
        lay('box',u*.918,e+.093,0,.363,1.227,d*.427,p.wood,m.ironwood);
      }
      for(const s of sides)lay('rail',0,upper-.099,s*d*.301,w*.775,.229,.237,p.teak,m.oak);
      storey(bay,upper,upper+3.683,11.02,5.854,3,[0,2,-1],0x445652);
    }
    return tie;
  }

  // Set the north building behind the offset stone pier. Keep the centre
  // open, with the tall return south of the line of sight from the tram.
  const north=loft(true,-55.92,-27.23,23.16,11,5.08,3.682,4.35,[0,1,-1],p.slate);
  const arcade=loft(true,-55.31,-3.04,15.92,10.06,5.9,3.536,3.758,[-1,0,1],p.tile);
  const lookout=loft(true,-53.73,10.68,17.30,13.4,7.63,3.83,5.19,[0,2,0,-1],0x3e4d4c,true);
  const wing=loft(false,-43.802,21.69,15.82,9.151,5.14,3.683,3.643,[0,-1],p.tile);
  const upper=loft(false,-32.901,22.09,19.36,11.74,5.17,3.867,4.51,[-1,1,0],0x3e514f);
  const quay=loft(false,-21.45,21.39,15.86,10.05,4.64,3.479,3.626,[0,0,-1],p.slate);

  // Each rope turns on a single continuous section. Both ends are
  // buried in the bronze pins, so the end faces remain hidden.
  function stay(name,a,b,sag,r){
    const mid=a.map((v,i)=>(b[i]-v)*.5-(i===1?2*sag:0));
    const curve=new T.QuadraticBezierCurve3(...[[0,0,0],mid,b.map((v,i)=>v-a[i])].map(q=>new T.Vector3(...q)));
    const tube=new T.TubeGeometry(curve,19,r,7,false);
    const key='gsLoftsHemp'+name;
    geo[key]=tube;
    work.put(key,...a,1,1,1,p.ebony,m.cord);
  }
  stay(0,north(-1),arcade(1),2.017,.043);
  stay(1,arcade(-1),lookout(1),1.131,.046);
  stay(2,wing(-1),upper(1),1.487,.043);
  stay(3,upper(-1),quay(1),1.966,.047);
}