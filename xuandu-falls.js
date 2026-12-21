function xuanduFalls(work){
  const {T,mat}=work,{bed,finish}=xuanduLandscape(work,'xtChute');
  const {sin,cos,PI,max,min,abs,sqrt,hypot}=Math,rand=xuanduRandom(23636);
  const {water:low,home}=xuanduPlan,high=home.y-.314;
  const X=-15.24,lip=-52.439,drop=high+.073-low,reach=6.49;
  const turn=2*PI,phase=()=>rand()*turn;
  const water=bed('Body',mat.falls,0x73aba8),current=bed('Current',mat.falls,0x87bfbd);
  const froth=bed('Foam',mat.falls,0xb7d9d2),white=bed('Foam',mat.falls,0xd4e6da);
  const jade=bed('Rills',mat.falls,0x669e9d),stone=bed('Sill',mat.rock,0x545e5a);
  function ease(a,b,x){
    const t=min(1,max(0,(x-a)/(b-a)));
    return t*t*(3-2*t);
  }

  // Closed sections. U runs across each current in metres, V follows the
  // water from the headrace (negative) to the lip (0) and the impact (1).
  function loft(batch,n,m,section,flat=false){
    const {xyz,uv,faces}=batch,start=xyz.length/3;
    for(let j=0;j<=m;j++){
      const row=start+j*n;
      section(j,j/m);
      if(j)for(let i=0;i<n;i++){
        const a=row+i,b=row+(i+1)%n;
        faces.push(a-n,b-n,b,a-n,b,a);
      }
    }
    for(const end of [0,m]){
      const row=start+end*n;
      const tri=(a,b,c)=>end?faces.push(row+a,row+b,row+c):faces.push(row+a,row+c,row+b);
      if(flat){
        // Pair the underside with the corresponding crest even at a fold.
        for(let i=0;i<n/2-1;i++){
          tri(i,i+1,n-2-i);tri(i,n-2-i,n-1-i);
        }
      }else{
        for(let i=1;i<n-1;i++)tri(0,i,i+1);
      }
    }
  }

  // Elliptical sections turn with the trajectory. The wide axis follows
  // the pool surface for eddies and stays across the cliff for free jets.
  function thread(batch,n,m,sample,level=false){
    const rows=Array.from({length:m+1},(_,j)=>sample(j/m));
    const axis=new T.Vector3(),side=axis.clone(),up=axis.clone();
    loft(batch,n,m,j=>{
      axis.fromArray(rows[min(m,j+1)]).sub(up.fromArray(rows[max(0,j-1)])).normalize();
      if(level)side.set(axis.z,0,-axis.x);
      else side.set(1,0,0).addScaledVector(axis,-axis.x);
      side.normalize();up.crossVectors(axis,side);
      const [x,y,z,u,v,w,h]=rows[j];
      for(let i=0;i<n;i++){
        const a=i*turn/n,r=cos(a)*w,s=sin(a)*h;
        batch.xyz.push(x+side.x*r+up.x*s,y+side.y*r+up.y*s,z+side.z*r+up.z*s);
        batch.uv.push(u+r,v);
      }
    });
  }

  // The actual upper pool ends in two grid steps, at Z=-53 and -52.545.
  // Keep the whole crest over those steps before allowing it to turn down.
  // Normalised flight time gives a ballistic fall and a thinning section.
  function flow(u,t,lift=0){
    const k=max(0,t),inlet=ease(-.409,-.15,t+.047*sin(2.87*u)+.014*cos(6.41*u));
    const run=reach+.411*sin(3.55*u+.53)+.173*cos(8.82*u)-.122*u*u;
    const rib=sin(14.316*u+2.32*t)+.53*cos(23.62*u-3.78*t)+.29*sin(34.15*u+5.23*t);
    const pulse=.036*sin(5.64*u+13.41*t)+.016*sin(14.2*u-29.1*t);
    const spread=1+.184*ease(0,-.353,t)-.193*ease(.026,.57,t)+.04*k*k;
    const x=X+u*spread+.197*k+.051*k*sin(3.64*u+2.45*k)+.027*sin(6.51*t+2.23*u);
    const y=high-.053+.126*inlet-drop*k*k;
    const z=lip+min(t,0)*reach+run*k+.062*sin(3.578*u)+.027*cos(7.86*u);
    const thickness=run/hypot(run,2*drop*k);
    const normal=lift+inlet*(.012*sumHead(u,t)+(.012+.048*k)*rib+pulse*(.29+k));
    return [x,y+normal*thickness,z+normal*(2*drop*k/run)*thickness,u,t];
  }
  function sumHead(u,t){
    return sin(3.62*u-11.19*t)+.53*cos(9.12*u+25.8*t);
  }

  const half=2.978,cols=76;
  loft(water,2*(cols+1),46,(j,f)=>{
    const t=f*1.445-.422,k=max(0,t);
    for(const back of [false,true])for(let i=0;i<=cols;i++){
      const q=1-2*i/cols,u=half*(back?-q:q);
      const depth=.437/hypot(1,2*drop*k/reach);
      const rim=.38*abs(q)**21;
      const [x,y,z]=flow(u,t,-depth*(back?1-rim:rim));
      water.xyz.push(x,y,z);water.uv.push(u,t);
    }
  },true);

  // The two submerged noses divide the broad supply. A third, on the
  // upstream side of the west buttress, closes a notch between pool cells.
  const sills=[[-16.392,-53.693,.313,.526,.161],[-13.984,-53.158,.236,.361,.109],
    [-18.93,-53.528,.562,.672,.262]];
  for(const [x,z,w,d,h] of sills){
    const base=work.mountHeight(x,z)-.203,twist=phase();
    const profile=[[0,.84],[.56,1],[.784,.95],[.918,.773],[.972,.554],[1,.265]];
    // Looking down +Y the perimeter runs from +X towards -Z.
    loft(stone,13,profile.length-1,j=>{
      const [s,r]=profile[j];
      for(let i=0;i<13;i++){
        const a=turn*i/13+.096*s,rock=r*(1+.08*sin(4*a+twist)+.055*cos(3*a-twist));
        const dx=rock*cos(a),dz=-rock*sin(a);
        stone.xyz.push(x+w*(dx+.159*s),base+(high+h-base)*s+.066*dx-.032*dz,z+d*(dz+.152*s));
        stone.uv.push(a*w,s);
      }
    });
  }

  // Split bow waves and the little recirculation curls behind the stones.
  for(const [x,z,w,d] of sills.slice(0,2)){
    for(const sign of [-1,1]){
      for(let lane=0;lane<3;lane++){
        thread(lane?froth:white,6,16,f=>{
          const a=-.137+f*(3.92-.43*lane),r=.89+.207*lane+.061*sin(7*a+sign);
          const u=x-X+sign*w*r*sin(a)+.045;
          const Z=z-d*(r*cos(a)-.36*f),t=(Z-lip)/reach;
          const s=.16+.84*sin(f*PI);
          return [X+u,flow(u,t)[1]+.014*s-.046*(1-s),Z,u,t,(.068-.018*lane)*s,.032*s];
        },true);
      }
      thread(jade,7,18,f=>{
        const a=f*5.306,r=.129+.265*f;
        const u=x-X+sign*(.328+r*sin(a)),Z=z+d*.812-r*.824*cos(a),t=(Z-lip)/reach;
        const s=.14+.86*sin(PI*f);
        return [X+u,flow(u,t)[1]-.019+.022*s,Z,u,t,.083*s,.036*s];
      },true);
    }
  }

  // The flow stays slower alongside the rock. Thread a few rills through
  // those gaps, starting inside the head and ending below the lower pool.
  for(const sign of [-1,1])for(let i=0;i<5;i++){
    const u=sign*(2.37+.117*i),out=.27+rand()*.45,delay=.14+rand()*.59;
    const w=.179-.032*i,a=phase();
    thread(i<2?jade:i===3?froth:current,8,24,s=>{
      const t=-.129+1.153*s,k=max(0,t),[x,y,z]=flow(u,t);
      const width=w*(1+.139*sin(a+21*t))/sqrt(1+2.68*k);
      return [x+sign*(out*k+.043*sin(14*t+a)),y-.067+.029*sin(15*t+a),
        z-delay*k+.118*k*sin(a+5.7*t),u,t,width,width*.91];
    });
  }

  // Bubbles follow connected veins rather than parallel lines. The first
  // group combs out upstream of the crest, the second is drawn into the fall.
  for(let i=0;i<56;i++){
    const head=i<18,u0=(rand()-.5)*5.61,a=phase(),w=.021+.087*rand()**2;
    const start=head?-.365+.17*rand():-.135+.758*rand()**2;
    const end=head?-.116+.33*rand():min(1.026,start+.358+.839*rand());
    const height=rand()**2*.244;
    thread(i%6===0?white:i%3===0?froth:current,6,head?10:17,s=>{
      const t=start+(end-start)*s,k=max(0,t),p=sin(PI*s);
      const u=u0+(.021+.043*k)*sin(a+12*t)+.079*sin(3.42*t+a);
      const r=w*(.11+p*(.93+.18*sin(17*s+a)))/sqrt(1+k);
      const lift=.022*p+.012*p*sin(21*s+a)+height*k*p-.064*(1-p)**3;
      return [...flow(u,t,lift),r,.47*r];
    });
  }

  // Keep the aerated plume mostly below the surface. Its crest follows
  // each individual stream, so there is no straight seam across the foot.
  const strike=u=>flow(u,1);
  for(let i=0;i<29;i++){
    const centre=-2.84+.201*i,a=phase(),height=.072+rand()*.091;
    thread(i%3?froth:current,6,9,s=>{
      const u=centre+.364*(s-.5),[x,,z]=strike(u);
      const r=.21+sin(PI*s)*(.827+.24*sin(19*s+a));
      return [x,low-.073+.064*r,z+.037+.051*sin(7*s+a),u,1.04+s*.103,.163*r,height*r];
    },true);
  }
  const drops=bed('Spray',mat.falls,0xd4e6da);
  for(let i=0;i<117;i++){
    const u=(rand()-.5)*5.76,[x,,z]=strike(u),a=phase(),b=(rand()-.5)*2.93;
    const h=.109+.348*rand()**1.71,w=.011+.043*rand()**2,run=.264+rand()*.87;
    const split=.182+.318*rand();
    const jet=t=>[x+sin(b)*run*t,low-.064+4*h*t*(1-t),z+cos(b)*run*t];
    thread(i%3?froth:white,4,5,s=>{
      const t=split*s,r=w*(1-.921*s)*(1+.239*cos(a+17*s));
      return [...jet(t),u,1+t*.28,r,r*.684];
    },true);
    // At breakup the width collapses to detached beads. Continue the
    // same parabolic trajectory and orient each bead along the tangent.
    for(let j=0;j<3;j++){
      const t=split+(1-split)*(j+.12+.721*rand())*.318;
      const r=.004+w*(.149+.341*rand());
      const span=r*1.871/hypot(run,4*h*(1-2*t));
      thread(drops,4,2,s=>{
        const q=s===.5?r:r*.248;
        return [...jet(t+(s-.5)*2*span),u,1+t*.213,q,q];
      },true);
    }
  }

  // Overlapping arcs widen into broken, shallow ripples. Shorter filaments
  // peel off the inner arcs and rejoin them, leaving small windows of water.
  for(let i=0;i<67;i++){
    const near=i<43,u=near?(rand()-.5)*5.14:(rand()-.5)*1.62,[x,,z]=strike(u);
    const a=phase(),angle=near?rand()*turn:(rand()-.5)*3.54;
    const arc=near?.571+rand()*1.923:.116+rand()*.389;
    const rad=near?.269+rand()*.71:1.689+rand()*2.916;
    for(let j=0;j<(near&&i%2===0?2:1);j++){
      thread(near?i%4?froth:white:i%3?current:froth,4,9,s=>{
        const f=angle+arc*(s-.5),p=sin(PI*s),wave=sin(12*s+a);
        const r=rad+.053*wave+.024*sin(a+23*s)+j*p*(.129+.068*wave);
        const width=(near?.047:.033)*(.13+p*(.777+.333*wave));
        return [x+sin(f)*r*(near?1:1.17),low-.016+p*(near?.036:.015)+.008*wave,
          z+cos(f)*r,u+r,1.19+s*.38,width,width*(near?.387:.221)];
      },true);
    }
  }

  // Small rounded beads stretch in the direction of their velocity.
  // Some leave the falling streams, others are thrown up from the strike.
  for(let i=0;i<447;i++){
    const rising=i<315,u=(rand()-.5)*5.984,t=rising?1:.179+.81*rand(),a=phase();
    const [x,y,z]=flow(u,t),r=.004+.012*rand()**2;
    const vy=rising?1.42+rand()*3.81:-13.74*t,speed=rising?.96+rand()*1.37:.048+rand()*.592;
    const dt=rising?(.08+.88*rand())*vy/4.905:t*1.397;
    const dx=speed*sin(a),dz=rising?speed*cos(a):speed;
    const Y=rising?low+dt*(vy-4.905*dt):y;
    const fall=rising?vy-9.81*dt:vy,len=hypot(dx,fall,dz),stretch=r*(1.16+.145*len);
    thread(drops,4,2,s=>{
      const d=(2*s-1)*stretch/len,q=s===.5?r:r*.437;
      return [x+dx*(dt+d),Y+fall*d,z+dz*(dt+d),u,t+d,q,q];
    });
  }
  finish();
}
