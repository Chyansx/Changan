// Extrude a stepped course around a closed court. The inset is a true
// distance normal to the current wall, including the four diagonal walls.
function yanwuCourse(work,name,outline,profile,close=false){
  const pos=[],uv=[],faces=[],count=outline.length;
  const unit=outline.map(([x,z],i)=>{
    const [a,b]=outline[(i+1)%count],r=Math.hypot(a-x,b-z);
    return [(b-z)/r,(x-a)/r,r];
  });
  const mitres=unit.map(([u,v],i)=>{
    const [a,b]=unit[(i+count-1)%count],f=1/(1+u*a+v*b);
    return [(u+a)*f,(v+b)*f];
  });
  const corner=(index,[inset,y])=>{
    const i=index%count,[x,z]=outline[i],[u,v]=mitres[i];
    return [x+u*inset,y,z+v*inset];
  };
  let s=0;
  for(let i=0;i<count;i++){
    const run=unit[i][2];
    let h=0;
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j],k=pos.length/3,dh=Math.hypot(a[0]-b[0],a[1]-b[1]);
      pos.push(...corner(i,a),...corner(i+1,a),...corner(i+1,b),...corner(i,b));
      uv.push(s,h,s+run,h,s+run,h+dh,s,h+dh);
      faces.push(k,k+1,k+2,k,k+2,k+3);
      h+=dh;
    }
    s+=run;
  }
  if(close){
    // Caps are used on convex bases only.
    for(const end of [0,profile.length-1]){
      const k=pos.length/3;
      for(let i=0;i<count;i++){
        const xyz=corner(i,profile[end]);
        pos.push(...xyz);uv.push(xyz[0],xyz[2]);
      }
      for(let i=1;i<count-1;i++){
        if(end)faces.push(k,k+i,k+i+1);else faces.push(k,k+i+1,k+i);
      }
    }
  }
  work.geo[name]=work.surfaceGeometry(pos,uv,faces);
}

function yanwuRim(){
  const {ringX:x,ringZ:z,cut:c}=yanwuPlan;
  return [[-x+c,z],[x-c,z],[x,z-c],[x,c-z],[x-c,-z],[c-x,-z],[-x,c-z],[-x,z-c]];
}

function yanwuDeck(work){
  const {put,mat,sides}=work;
  const {track}=yanwuPlan;
  const outline=yanwuRim();
  const iron=0x49332b,bronze=0xb27645,glint=0xe6b875;
  function trim(name,color,kind,profile,cap){
    yanwuCourse(work,name,outline,profile,cap);
    put(name,0,0,0,1,1,1,color,kind);
  }
  trim('ywKerb',0x542a24,mat.lacquer,[[.064,track],[.064,-1.144],[.197,-1.092],
    [.293,-.972],[.749,-.327],[.824,-.266],[.824,-.17],[.774,-.156],[.774,-.015],[.789,0]],true);
  trim('ywFoot',iron,mat.steel,[[.073,-1.177],[0,-1.163],[0,-1.113],[.042,-1.081],[.22,-1.057]]);
  trim('ywSkirt',0x9e442a,mat.lacquer,[[.108,-1.133],[.084,-1.081],[.625,-.271],[.725,-.176],[.799,-.176]]);
  trim('ywWelt',bronze,mat.gilt,[[.625,-.26],[.598,-.234],[.598,-.185],[.653,-.149],
    [.703,-.149],[.703,.035],[.732,.064],[.827,.064],[.863,.024],[.863,-.016]]);
  trim('ywInnerKey',iron,mat.steel,[[.952,-.014],[.952,.006],[1.041,.006],[1.041,-.014]]);
  trim('ywWalk',0xbf8656,mat.lacquer,[[1.138,-.017],[1.138,.014],[1.156,.027],
    [2.468,.027],[2.484,.012],[2.484,-.017]]);
  trim('ywEdge',glint,mat.gilt,[[2.557,-.012],[2.557,.012],[2.603,.012],[2.603,-.012]]);
  trim('ywReveal',0x231e21,mat.steel,[[2.67,-.013],[2.67,.008],[2.847,.008],[2.847,-.013]]);
  // The key plates turn into the frame at each mitre. Short lugs tie the
  // broad running band to the inner octagon, without covering its seams.
  outline.forEach(([a,b],i)=>{
    const [u,v]=outline[(i+1)%8],length=Math.hypot(u-a,v-b);
    const yaw=Math.atan2(b-v,u-a);
    const {at,lay}=courtBay(work,(a+u)/2,(b+v)/2,yaw);
    const n=i%4===2?9:5;
    for(let j=0;j<=n;j++){
      const h=(j/n-.5)*(length-1.42);
      lay('box',h,-.649,-.367,.044,.045,.953,iron,mat.steel,0,.982);
      lay('bead',h,-.328,-.567,.106,.106,.084,bronze,mat.gilt);
      if(j===0||j===n)continue;
      lay('box',h,.021,-1.81,.033,.03,1.339,0x714734,mat.lacquer);
    }
    const spread=length*.5-2.013;
    for(const s of sides){
      // Arrow-shaped housings let the inner octagon extend into the outer
      // band. Their returned brass keys are visible from the boxes above.
      const offset=s*spread;
      // Rotate in the plane of the deck. A corner reaches the lug at
      // 2.47 m and the opposite corner ends just inside the outer welt.
      const end=offset+s*.355;
      const diamond=(h,w,t,c,k)=>put('plate',...at(end,h,-1.799),w,t,w,c,k,yaw+Math.PI/4);
      diamond(.032,.974,.046,iron,mat.steel);
      diamond(.057,.816,.018,0xa96a3b,mat.gilt);
      diamond(.067,.711,.014,0x793d29,mat.lacquer);
      diamond(.079,.262,.021,bronze,mat.gilt);
      for(const d of sides){
        lay('bead',end+d*.328,.076,-1.799,.052,.025,.052,glint,mat.gilt);
        lay('bead',end,.076,-1.799+d*.328,.052,.025,.052,glint,mat.gilt);
      }
      lay('plate',offset,.022,-2.729,1.332,.052,.522,iron,mat.steel);
      lay('plate',offset,.051,-2.737,.89,.021,.477,bronze,mat.gilt);
      lay('plate',offset,.064,-2.749,.804,.022,.395,0x714136,mat.lacquer);
      for(const d of sides)lay('bead',offset+d*.536,.056,-2.729,.082,.046,.082,glint,mat.gilt);
    }
  });
}
