// A continuous fluted trunk is swept along a bent centreline. Secondary
// forks use the shared garden wood batch. No billboard faces the camera.
function buildSeasonTree(kit,random,limb){
  const {T,geo,mat,put,sheets,surfaceGeometry}=kit;
  const {sin,cos,PI,sqrt,max,abs}=Math,tau=2*PI;
  const {tree:[tx,tz],soil}=seasonPlan;
  const V=([x,y,z])=>new T.Vector3(x,y,z);
  // Raised snow runs along the upper face of a real branch segment.
  // The thinner ends sink into the bark instead of hanging in mid-air.
  const snow=[];
  function settle(curve,width){
    for(const t of [.291,.581,.84]){
      const start=curve.getPoint(t-.152),end=curve.getPoint(t+.131);
      const along=end.clone().sub(start).normalize();
      if(abs(along.y)>.81)continue;
      const centre=curve.getPoint(t);
      const radial=width*(1.026-.637*t);
      centre.y+=.88*radial;
      snow.push([random(),centre,along,start.distanceTo(end),radial]);
    }
  }
  function leader(name,guide,base,tip,divisions,round){
    const path=new T.CatmullRomCurve3(guide.map(V));
    const frames=path.computeFrenetFrames(divisions,false);
    const xyz=[],uv=[],tris=[];
    const len=path.getLength(),v=new T.Vector3();
    for(let i=0;i<=divisions;i++){
      const t=i/divisions,o=path.getPointAt(t);
      const r=tip+(base-tip)*(1-t)**.846*(.76+.238*(1-t)**9);
      const twist=2.77*t+.163*sin(14*t);
      for(let j=0;j<=round;j++){
        const a=tau*j/round,b=a+twist;
        const k=xyz.length/3;
        const flutes=1+.087*sin(3*b-.447)+.103*sin(5*b+.293)+.037*cos(13*b+.281*t)+.031*sin(27*b+.26);
        const radius=r*flutes;
        v.copy(o).addScaledVector(frames.normals[i],radius*cos(a)).addScaledVector(frames.binormals[i],radius*sin(a));
        xyz.push(v.x,v.y,v.z);uv.push((a+twist)*base,t*len);
        if(i&&j)tris.push(k-round-2,k-round-1,k,k-round-2,k,k-1);
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,tris);
    put(name,0,0,0,1,1,1,0x89604a,mat.bark);
    return path;
  }
  const trunk=leader('heartwood',[
    [tx,-.129,tz],[-2.157,.739,-.864],[-2.927,1.672,-.771],[-2.786,2.754,-.62],
    [-1.585,3.872,-.433],[-.772,4.813,-.719],[-.819,5.86,-1.171],
    [-1.623,7.051,-1.084],[-1.416,8.081,-.543],[-.797,9.344,-.437]
  ],1.018,.083,89,72);
  const side=(name,at,pts,r)=>leader(name,[trunk.getPointAt(at).toArray(),...pts],r,.043,42,33);
  const east=side('eastArm',.464,[[.172,4.023,-.578],[1.469,3.957,-.379],
    [2.96,4.799,-.986],[4.313,4.826,-.794],[5.815,5.509,-1.124]],.442);
  const west=side('westArm',.221,[[-3.832,3.789,-.52],[-5.022,4.178,-.091],
    [-5.979,4.063,.719],[-6.842,4.76,1.52]],.394);
  const rear=side('northArm',.305,[[-2.135,3.561,-1.948],[-2.531,4.348,-3.473],
    [-2.177,5.496,-5.334]],.352);
  const fore=side('closeArm',.541,[[.067,5.618,.77],[.786,5.839,2.417],
    [2.016,5.566,3.308],[2.871,6.333,3.937]],.307);
  for(let j=0;j<15;j++){
    const a=j*2.399,r=(.957+.996*random())*(sin(a)<-.717?.73:1);
    const start=trunk.getPointAt(.059+.079*random()).toArray();
    const end=[tx+r*sin(a),soil-.174,tz+r*cos(a)];
    const p=limb(start,[tx+.566*sin(a),soil+.073,tz+.72*cos(a)],end,.283+random()*.099);
    limb(p.getPoint(.61).toArray(),[end[0]-.091,soil+.002,end[2]+.24],[
      end[0]+.568*sin(a+.771),soil-.07,end[2]+.552*cos(a+.771)],.113);
  }

  // Each spray has cut, folded leaves at several angles. UV x stores a
  // brightness variation per leaf, UV y distinguishes the edge from the rib.
  function sprays(flowers){
    const xyz=[],uv=[],idx=[],reflection=[];
    function point(x,y,z,a,s,tilt,u,v,h,k){
      xyz.push(x+s*(u*cos(a)+v*sin(a)),y+s*(h+tilt*v),z+s*(-u*sin(a)+v*cos(a)));
      uv.push(k,h+v*.329);
    }
    for(let j=0;j<(flowers?17:77);j++){
      const a=j*2.399,q=sqrt(random());
      const x=q*sin(a),z=.871*q*cos(a),y=.342-.376*q*q+.444*(random()-.5);
      const s=flowers?.074+.075*random():.062+.087*random();
      const shade=.704+random()*.446,tilt=(random()-.548)*1.404;
      if(flowers){
        // In water, connect the five petal tips around the same centre.
        const centre=xyz.length/3;
        for(let p=0;p<5;p++){
          const b=a+tau*p/5,k=xyz.length/3;
          for(const [u,v,h] of [[0,0,0],[-.51,.652,.136],[0,.996,.414],[.51,.652,.147]]){
            point(x,y,z,b,s,tilt,u,v,h,shade);
          }
          idx.push(k,k+1,k+2,k,k+2,k+3);
          reflection.push(centre,k+2,centre+4*((p+1)%5)+2);
        }
      }else{
        const k=xyz.length/3,b=tau*random();
        for(const [u,v,h] of [[0,-.737,0],[-.614,-.239,.141],[-.817,.653,.143],[-.216,.369,.06],
          [0,1.151,-.124],[.199,.416,.088],[.762,.699,.087],[.612,-.267,.113]]){
          point(x,y,z,b,s,tilt,u,v,h,shade);
        }
        for(let i=2;i<8;i++)idx.push(k,k+i-1,k+i);
        // The four outer points retain each leaf's tilt and silhouette.
        reflection.push(k,k+2,k+4,k,k+4,k+6);
      }
    }
    const name=flowers?'springFlowers':'crown';
    geo[name]=surfaceGeometry(xyz,uv,idx,reflection);sheets.add(name);
  }
  sprays(false);sprays(true);
  // The growing order crosses all the main boughs before the next ring of
  // branchlets. A sparse spring or late autumn still preserves the silhouette.
  const boughs=[[trunk,10,2.797,1.05],[east,9,2.228,.648],[rear,6,1.939,.8],
    [west,6,2.141,.762],[fore,6,1.932,.749]];
  const leafy=[];
  for(const [p,n,d,scale] of boughs){
    for(let i=0;i<n;i++){
      const u=i/(n-1),a=2.4*i+1.499*random(),r=d*(.632+.591*random());
      const q=p.getPointAt(.161+.813*u);
      if(p===trunk)q.copy(p.getPointAt(.516+.473*u));
      const x=q.x+r*sin(a),z=q.z+r*cos(a);
      const y=q.y+(p===trunk?2.108-1.41*u:1.211+random()*.642)*scale;
      const start=q.toArray(),end=[x,y,z];
      const arm=limb(start,[q.x+r*.816*sin(a),q.y-.326,q.z+r*.692*cos(a)],end,.151-.087*u);
      settle(arm,.151-.087*u);
      for(let j=0;j<8;j++){
        const b=j*2.4+a,R=(.916+random()*.732)*scale;
        const X=x+sin(b)*R,Y=y+random()*1.192-.639,Z=z+cos(b)*R;
        const elbow=arm.getPoint(.413+.563*random()).toArray();
        const last=limb(elbow,[X-.289*sin(b),Y-.363,Z-.388*cos(b)],[X,Y,Z],.052-.023*u);
        for(let k=0;k<3;k++){
          const t=.314+.331*k;
          const o=last.getPoint(t);
          const c=b+1.88*k;
          const tip=[o.x+.483*sin(c),o.y+.451*random()-.126,o.z+.526*cos(c)];
          limb(o.toArray(),[o.x+.138*sin(c),o.y-.057,o.z+.233*cos(c)],tip,.018);
          const width=(.653+random()*.542)*scale;
          const rgb=([0xffcd73,0xffec94,0xf59f53,0xfe9131,0xf2722d,0xffcb74])[Math.floor(random()*6)];
          leafy.push([random(),tip,width,rgb,c,.473*(random()-.5)]);
        }
        settle(last,.052-.023*u);
      }
    }
  }
  leafy.sort((a,b)=>a[0]-b[0]);
  for(const [,pt,s,c,a,t] of leafy){
    put('crown',...pt,s,s*.903,s,c,mat.canopy,a,t,.07*cos(a));
    put('springFlowers',...pt,s,s*.877,s,random()>.41?0xff96ae:0xffe5e3,mat.blossom,a+.262,t);
  }
  geo.gardenSnow=new T.SphereGeometry(.5,8,5);
  snow.sort((a,b)=>a[0]-b[0]);
  for(const [,p,axis,len,r] of snow){
    put('gardenSnow',p.x,p.y,p.z,r*1.449,len*1.136,r*1.449,0xd6e9fb,mat.rime,0,0,0,axis);
  }
  // Folded litter follows the soil height. Keep the mat free of leaves.
  kit.patch('litter',2,4,(u,v)=>{
    const w=(u-.5)*sin(PI*v)**.688;
    return [w*.753,.025+.173*w*w+.222*v*v,v-.5,u,v];
  });
  geo.airLeaves=geo.litter.clone();sheets.add('airLeaves');
  for(let i=0;i<1428;i++){
    const a=random()*tau,r=sqrt(random())*8.891;
    const x=sin(a)*r,z=cos(a)*r;
    if(abs(z-.13)<.848&&abs(x-1.06)<1.717||abs(x-.113)<.838&&z>3)continue;
    const y=max(.013,gardenHeight(x,z)+.009);
    const s=.053+.127*random(),c=i%2?0xe69f54:0xffdab5;
    put('litter',x,y,z,s,s,s,c,mat.leafLitter,tau*random(),.137*sin(i));
    if(i%5===0&&abs(x-2.41)+abs(z-7.525)>2.37)put('airLeaves',x,y+.688+random()*5.64,z,s,s,s,c,mat.leafLitter,a,i*.81,a*.757);
  }
}
