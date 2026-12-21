// The east cut below the high garden. Distances along the rock run north
// (-Z). The low court climbs towards the northern end of the cut.
function xuanduSpur(work){
  const {T,mat,mountHeight,courtHeight}=work;
  const {sin,cos,PI,min,max,floor,abs,sqrt}=Math;
  const {bed,finish}=xuanduLandscape(work,'xtSpur');
  const {ease}=xuanduLand,random=xuanduRandom(701938);
  const vary=()=>random()-.5,pick=a=>a[floor(random()*a.length)];
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const stone=[0x5b6663,0x69726a,0x747969,0x626c62,0x515e5c];
  const moss=[0x465f3b,0x576d40,0x637b4c],green=[0x506b40,0x6a824a,0x446347];
  function vertex(batch,p,u,w){
    const i=batch.xyz.length/3;
    batch.xyz.push(p.x,p.y,p.z);batch.uv.push(u,w);
    return i;
  }
  // Successive closed rings in XZ order, with outward facing end caps.
  // The supplied centre can be a peak, a chipped-off tip or a buried root.
  function join(batch,ring,prev){
    const n=ring.length,k=batch.xyz.length/3;
    for(let i=0;i<n;i++){
      const p=ring[i];
      vertex(batch,p,p.x+.67*p.z,p.y);
      if(prev!==undefined){
        const j=(i+1)%n;
        batch.faces.push(prev+i,k+i,k+j,prev+i,k+j,prev+j);
      }
    }
    return k;
  }
  function cap(batch,k,n,p,top){
    const m=vertex(batch,p,p.x+.67*p.z,p.y);
    for(let i=0;i<n;i++){
      const a=k+i,b=k+(i+1)%n;
      if(top)batch.faces.push(m,b,a);
      else batch.faces.push(m,a,b);
    }
  }

  // Find the actual east edge at each elevation on the rendered terrain.
  // This includes the rounded south corner and the rise of the lower court.
  function edge(y,z){
    let a=11.42,b=14.94;
    for(let j=0;j<11;j++){
      const x=(a+b)*.5;
      if(mountHeight(x,z)>y)a=x;
      else b=x;
    }
    return b;
  }
  const crevices=[];
  function face(){
    const b=bed('Ledge',mat.rock,0x5c6761);
    // Pairs of close courses create the undercut lips of three tilted beds.
    // Final points roll the top back into the turf and close the buried heel.
    const profile=[
      [0,.85],[.099,1],[.237,.75],[.294,.48],[.319,.89],[.386,.93],
      [.506,.72],[.557,.45],[.573,.39],[.599,.77],[.654,.81],
      [.784,.72],[.809,.35],[.835,.57],[.907,.68],[.971,.46],
      [1,.26],[1,.09],[1,0],[0,0]
    ];
    const count=123,n=profile.length;
    for(let i=0;i<=count;i++){
      const s=58.082+43.91*i/count;
      const end=ease((s-58.082)/.981)*ease((101.992-s)/1.847);
      const fold=.69*sin(s*.593)+.37*cos(s*.856)-.354;
      const height=.18+.27*(.5+.5*sin(.76*s+1.42))+.093*cos(2.75*s);
      const flute=.217*sin(1.857*s)+.109*sin(4.069*s)+.142*vary();
      // The mature pine at the bend has a broad, leaning root flare.
      const root=ease((2.377-abs(s-92.82))/1.28);
      const column=[],k=b.xyz.length/3;
      for(let j=0;j<n;j++){
        const [t,w]=profile[j];
        const f=t+t*(1-t)*(.228*sin(s*.447+2.35*t)+.279*cos(s*.713)+.119*flute);
        const d=s+end*(.5-t)*(fold+.18*sin(5*t)),z=-d;
        const lower=courtHeight(14.29,z)-.638,upper=mountHeight(11.41,z);
        let y=lower+f*(upper+height-lower-.738*(1-end));
        // Let the west tip of the crescent roof stand clear of this notch.
        const room=ease((d-68.66)/3.09)+.53*ease((65.2-d)/2.67);
        const foot=ease((d-61.149)/1.391);
        const apron=foot*room*(.86+.329*sin(s*.946)+.149*cos(s*2.316));
        const lip=.136+w*(.273+apron+flute+.081*sin(t*11.3+s)+vary()*.064);
        const rock=edge(min(upper-.293,max(y,lower+.59)),z);
        const toe=(1-foot)*(1-ease((y-1.89)/2.49));
        let x=rock+lip*end*(1-toe)-.179*toe-.432*(1-end);
        if(j===17){
          x=min(column[16].x-.224,11.843+.147*sin(s*.877)+.192*flute+.449*root);
          y=upper+.088+.521*height-.754*(1-end);
        }else if(j>=18){
          x=min(column[17].x-.224,max(11.9*root,10.98+.262*sin(s*1.107)+.104*flute));
          if(j===18)y=upper-.324-.695*(1-end);
        }
        const p=v(x,y,z);
        vertex(b,p,d,y);column.push(p);
        if(i){
          const a=k+j,c=k+(j+1)%n;
          b.faces.push(a-n,a,c,a-n,c,c-n);
          if((j===2||j===6||j===11||j===16)&&s>62&&s<95&&random()<.134){
            const root=p.clone().lerp(v().fromArray(b.xyz,3*(a-n)),.41);
            crevices.push([root,j===16]);
          }
        }
      }
      if(!i||i===count){
        const contour=column.map(p=>new T.Vector2(p.x,p.y));
        for(const [a,c,d] of T.ShapeUtils.triangulateShape(contour,[])){
          b.faces.push(k+a,k+(i?d:c),k+(i?c:d));
        }
      }
    }
  }
  face();

  // A slab has a broken polygonal footprint, two joint planes and one
  // continuous lean. The same cleavage appears in the fallen flakes below.
  const plan=[[1,-.26],[.916,.384],[.684,.87],[-.06,1],[-.774,.782],
    [-1,.243],[-.931,-.607],[-.463,-.964],[.34,-.941],[.804,-.689]];
  const flake=[plan[0],plan[2],plan[3],plan[4],plan[6],plan[7],plan[9]];
  const upright=[[0,.926],[.117,1],[.314,.883],[.393,.762],[.42,.824],
    [.632,.741],[.783,.694],[.832,.545],[.865,.592],[.947,.489],[1,.286]];
  const fallen=[[0,.783],[.369,1],[.826,.871],[1,.571]];
  function slab(x,s,w,h,d,lean,tilt,turn,full=true){
    const b=bed('Ribs',mat.rock,pick(stone)),z=-s;
    const base=courtHeight(x,z)-(full?.568:h*.395),c=cos(turn),a=sin(turn);
    const shape=(full?plan:flake).map(([u,t])=>[u*(1+.223*vary()),t*(1+.19*vary()),vary()]);
    const size=full?h+.568:h,slant=vary()*.625*d;
    let prev;
    for(const [t,r] of full?upright:fallen){
      const ring=shape.map(([u,l,q])=>{
        const scale=r*(1+.069*vary()+.07*q*sin(t*7.8));
        const U=w*scale*u,V=d*scale*l;
        const y=base+size*(t+scale*(tilt*l+.049*u+.045*q+.017*vary()));
        return v(x+c*U-a*V+lean*t,y,z+a*U+c*V+slant*t);
      });
      prev=join(b,ring,prev);
      if(!t)cap(b,prev,ring.length,v(x,base-.041*size,z),false);
      if(full&&(t===.393||t===.832)){
        crevices.push([ring[0].clone().lerp(ring[1],.526),false]);
      }
    }
    const crown=v(x+lean,base+1.014*size,z+slant);
    cap(b,prev,shape.length,crown,true);
    return crown;
  }
  // The largest buttresses turn into the side valley. Low and high ribs
  // alternate in groups, with a recess around the gallery and the small pine.
  const spurs=[
    [14.05,62.99,.937,6.47,1.33,-.97,.093,.094],
    [14.53,63.57,.795,3.36,.976,-.58,-.097,-.257],
    [13.97,65.34,.556,7.95,1.12,-.931,.114,.087],
    [14.04,68.74,.434,6.87,1.247,-.972,-.134,.122],
    [14.48,70.49,.83,5.37,1.651,-.732,.139,-.25],
    [14.54,72.38,1.24,8.81,1.968,-1.167,.09,-.037],
    [15.57,72.98,.953,4.7,1.115,-.234,.112,-.298],
    [14.95,74.04,.647,6.82,1.67,-.541,-.116,-.267],
    [14.84,76.7,1.28,8.15,1.928,-1.425,-.135,.129],
    [15.83,77.51,.776,3.36,1.279,-.371,-.104,.174],
    [14.51,79.386,.96,5.94,1.223,-.699,.136,-.174],
    [14.92,82.87,1.188,6.79,1.762,-.918,.123,.291],
    [15.69,83.66,.81,4.94,.946,-.427,-.142,.033],
    [14.81,85.26,1.118,7.63,1.895,-1.14,-.082,.187],
    [15.37,87.98,1.391,4.32,2.165,-.64,.154,-.229],
    [15.91,88.61,1.147,2.736,1.119,-.587,.127,.266],
    [14.56,90.64,.922,6.852,1.322,-.814,-.076,.164],
    [15.13,92.36,1.398,7.46,2.292,-.996,.082,.177],
    [15.74,93.745,1.06,4.684,1.478,-.364,-.174,.396],
    [14.95,96.38,1.48,8.7,2.166,-.978,.136,-.159],
    [16.182,97.44,1.312,5.327,1.823,-.76,-.116,-.184]
  ];
  for(const a of spurs)crevices.push([slab(...a),true]);

  function space(x,z,r){
    return x+r<18.96&&xuanduLand.lower(x,z)[1]>r+.146&&
      work.xuanduTrees.every(([u,d,b])=>Math.hypot(u-x,d-z)>r+b+.217);
  }
  const verge=[];
  for(const [x,s,w,d,n] of [
    [15.2,63,.854,.674,9],[16.107,71.51,1.259,1.237,13],
    [16.593,75.47,1.474,2.18,19],[15.945,81.714,.845,1.735,12],
    [16.327,85.668,1.152,1.528,17],[17.066,88.879,1.21,1.689,16],
    [16.37,94.414,1.474,1.861,19]
  ])for(let i=0;i<n;i++){
    const r=sqrt(random()),a=i*2.4,u=x+w*r*cos(a),z=-s+d*r*sin(a);
    const l=.138+random()**2*.739*(1.46-r);
    if(!space(u,z,l*1.24))continue;
    const tip=slab(u,-z,l*(.443+.309*random()),l*(.275+random()*.724),
      l,-l*.086,.214*vary(),.898*vary(),false);
    if(random()<.32)verge.push(tip);
  }

  // Fold the two halves of each lance around a narrow raised midrib.
  // The lower edge of the fold gives the reverse some thickness in silhouette.
  function leaf(b,p,a,length,lift,width,bow){
    const along=v(cos(a)*length,lift,sin(a)*length);
    const side=v(-sin(a),0,cos(a));
    const normal=v().crossVectors(side,along).normalize();
    const centre=p.clone().addScaledVector(along,.429).addScaledVector(normal,bow);
    const ring=[side,normal,side,normal].map((axis,i)=>
      centre.clone().addScaledVector(axis,width*[1,.362,-1,-.136][i]));
    const k=vertex(b,p,.5,0);
    for(let i=0;i<4;i++)vertex(b,ring[i],[1,.5,0,.5][i],.429);
    const end=vertex(b,p.clone().add(along),.5,1);
    for(let i=0;i<4;i++){
      const a=k+1+i,c=k+1+(i+1)%4;
      b.faces.push(k,a,c,end,c,a);
    }
  }
  function tuft(p,size,count){
    const b=bed('Grass',mat.grass,pick(green));
    for(let i=0;i<count;i++){
      const r=random(),a=2.39996*i+.725*vary(),h=size*(.673+.431*random());
      leaf(b,p,a,h*(.17+.697*r),h*(.92-.722*r),h*(.048+.043*random()),h*(.051+.193*r));
    }
  }
  // Moss follows the actual joint edge, including the lips which fold
  // under the rock. Smaller cushions start inside the first one's outline.
  function lichen(p,flat,size){
    const b=bed('Moss',mat.moss,pick(moss));
    const normal=flat?v(.188,1,0).normalize():v(1,.341,0).normalize();
    const side=v(0,0,1),across=v().crossVectors(side,normal);
    function cushion(root,r){
      const ring=[];
      for(let i=0;i<7;i++){
        const a=i*2*PI/7,q=r*(1+.433*vary());
        ring.push(root.clone().addScaledVector(side,cos(a)*q)
          .addScaledVector(across,sin(a)*q*(flat?.672:.474))
          .addScaledVector(normal,r*(.037+.076*vary())));
      }
      const k=join(b,ring);
      cap(b,k,7,root.clone().addScaledVector(normal,-.363*r),false);
      cap(b,k,7,root.clone().addScaledVector(normal,.376*r),true);
      return ring;
    }
    const outer=cushion(p,size);
    for(const j of [0,3,5]){
      const root=p.clone().lerp(outer[j],.836);
      cushion(root,size*(.284+.421*random()));
    }
  }
  for(const [p,flat] of crevices){
    const r=.135+.317*random();
    lichen(p,flat,r);
    if(flat||random()<.261)tuft(p,.31+.376*random(),7);
  }
  for(const tip of verge)tuft(tip,.23+.327*random(),7);

  // Small bamboo stands leave the central view to the timber bridge open.
  // The nodes and each lateral twig are part of the stem's solid profile.
  const bark=bed('Cane',mat.reed,0x526744);
  function culm(x,z,h,a){
    const base=courtHeight(x,z)-.137,span=h*.172;
    const at=t=>v(x+span*cos(a)*t*t,base+t*h,z+span*sin(a)*t*t);
    const steps=7+floor(h*.833),r=.0089*h;
    let prev;
    function node(t,flare){
      const p=at(t),radius=r*(1-.74*t)*flare;
      const ring=Array.from({length:6},(_,j)=>
        p.clone().add(v(cos(j*PI/3)*radius,0,sin(j*PI/3)*radius)));
      prev=join(bark,ring,prev);
      if(!t||t===1)cap(bark,prev,6,p,t===1);
    }
    node(0,1);
    for(let j=1;j<steps;j++){
      const t=j/steps;
      node(t-.023/h,1);node(t,1.226);node(t+.021/h,1.032);
      if(t<.401)continue;
      const u=a+j*2.39,reach=h*(.272-.18*t)*(.83+.319*random());
      const start=at(t),side=v(-sin(u),0,cos(u));
      const delta=v(cos(u)*reach,.491*reach,sin(u)*reach);
      const up=v().crossVectors(side,delta).normalize();
      const leafBed=bed('Spray',mat.reedLeaf,pick(green));
      let lower;
      for(let m=0;m<=2;m++){
        const q=m*.5,p=start.clone().addScaledVector(delta,q);
        const radius=r*(.378-.265*q);
        const ring=[side,up,side,up].map((axis,i)=>p.clone()
          .addScaledVector(axis,i<2?radius:-radius));
        lower=join(bark,ring,lower);
        if(m!==1)cap(bark,lower,4,p,m===2);
      }
      for(let m=0;m<6;m++){
        const q=.194+.159*m,p=start.clone().addScaledVector(delta,q);
        const angle=u+(m%2?1:-1)*(.426+random())*(1.339-.658*q);
        const l=(.153+.168*random())*(.72+h*.091);
        leaf(leafBed,p,angle,l,l*(.571-.916*q+vary()*.473),l*.12,l*.174);
      }
    }
    node(1,1);
    const b=bed('Spray',mat.reedLeaf,pick(green));
    for(let i=0;i<6;i++)leaf(b,at(1),i*2.4,.263,.171+.143*vary(),.029,.057);
  }
  for(const [x,s,h,n] of [
    [17.015,73.852,3.86,4],[17.287,77.758,2.63,3],
    [17.079,87.112,4.48,4],[17.211,93.841,3.25,3]
  ]){
    for(let i=0;i<n;i++){
      const a=2.4*i+.493,u=x+.281*cos(a),z=-s+.49*sin(a);
      culm(u,z,h*(.695+.352*random()),a);
    }
    for(let j=0;j<10;j++){
      const a=j*2.4,r=.219+random();
      const u=x+.705*r*cos(a),z=-s+1.37*r*sin(a);
      if(space(u,z,.349))tuft(v(u,courtHeight(u,z)-.04,z),.392+random()*.523,9);
    }
  }
  finish();
}
