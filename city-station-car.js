// The end of each coach is a shallow half oval. All rails, apron inlays
// and mullions use the same curve, including the tangent at the side wall.
function coachBow(t){
  return [2.48*t*(1.5-.5*t*t),6.68-1.49*t*t];
}
function coachArch(t){
  const r=Math.abs(t)/.205;
  return 4.426+.552*Math.sqrt(Math.max(0,1.-r*r));
}
function stationForms(patch){
  // The solid end caps have separate UV islands for the fascia and lips.
  // Return the outer edge on both horizontal faces. At the corners the
  // depth naturally goes to zero as the arc meets the straight coach side.
  patch('coachDeck',40,4,(u,v)=>{
    const t=1-2*u,[x,z]=coachBow(t);
    const [s,y]=[[0,-.5],[.98,-.5],[1,0],[.98,.5],[0,.5]][Math.round(4*v)];
    return [x,y,5.17+(z-5.17)*s,u,v];
  });
  patch('coachBelt',48,6,(u,v)=>{
    const t=1-2*u,[x,z]=coachBow(t);
    const d=.042*Math.sin(Math.PI*v);
    return [x*(1+d*.37),v-.5,z+d,u,v];
  });
  // The arch and its rolled brass edge share the exact same spring points.
  function crown(u){
    if(u<.25)return -1+u*3.18;
    if(u>.75)return 1-(1-u)*3.18;
    return .205*Math.sin(Math.PI*(u-.5)*2);
  }
  patch('coachLintel',56,4,(u,v)=>{
    const t=crown(1-u),[x,z]=coachBow(t);
    const [dy,r]=[[.057,-.192],[.003,-.164],[0,-.018],[.033,.006],[5.29-coachArch(t),.006]][Math.round(v*4)];
    return [x+r*t,coachArch(t)+dy,z+r,1-u,v];
  });
  patch('coachBezel',56,8,(u,v)=>{
    const t=crown(u),[x,z]=coachBow(t),a=2*Math.PI*v;
    // Sweep in the arch's normal direction to keep the base as thick as
    // the crown. A plain vertical offset would pinch at the spring line.
    const L=crown(Math.max(0,u-.002)),R=crown(Math.min(1,u+.002));
    const angle=Math.atan2(coachArch(R)-coachArch(L),coachBow(R)[0]-coachBow(L)[0]);
    const radial=.047*Math.cos(a),out=.038+.044*Math.sin(a);
    return [x+out*t-radial*Math.sin(angle),coachArch(t)+radial*Math.cos(angle)+.016,z+out,u,v];
  });
  // The ends of the hanging brocade can be seen from both sides of the gate.
  patch('stationValance',60,12,(u,v)=>{
    const a=u*Math.PI*4,hem=.82+.18*Math.cos(a);
    return [u-.5,-v*hem,.092*Math.sin(5*a+.59*v)*(.25+.75*v)+.08*v*v,u,1-v];
  });
}

// Pigment, broken gold leaf and the weave are shaded on the surfaces.
// The scale rows turn continuously around the curved skirt of the coach.
function stationInlays(){
  return `
    if(mode==80.||mode==81.){
      vec2 uv=vec2(abs(2.*st.x-1.),st.y);
      float border=1.-smoothstep(.013,.032+fwidth(st.y),min(uv.y,1.-uv.y));
      float line=0.,leaf=0.;
      if(mode==80.){
        vec2 p=st*vec2(37.,4.7);
        vec2 fw=fwidth(p);
        // Two staggered courses of chased scallops.
        vec2 a=fract(p)-.5,b=fract(p+.5)-.5;
        float cell=min(abs(length(vec2(a.x,.67-a.y))-.684),
                       abs(length(vec2(b.x,.67-b.y))-.684));
        float scales=1.-smoothstep(.023,.063+fw.y*.41,cell);
        float arc=uv.x-.081-.36*uv.y+.045*sin(6.283*uv.y);
        float feather=smoothstep(-.01,.016,arc);
        albedo=mix(vec3(.142,.038,.028),albedo*(.7+.42*uv.y),feather);
        line=scales*feather*.41*(1.-smoothstep(.12,.71,fw.x));
        float path=abs(abs(arc)-.019);
        leaf=1.-smoothstep(.003,.009+fwidth(arc),path);
        float quay=abs(arc-.062);
        leaf+=.85*(1.-smoothstep(.013,.024+fwidth(arc),quay))*smoothstep(-.13,.28,sin(108.*uv.y));
      }else{
        vec2 xy=vec2(st.x*9.,st.y-.5);
        vec2 v=vec2(fract(xy.x)-.5,xy.y);
        float twist=length(v)*3.4-1.-.29*cos(atan(v.y,v.x)*6.);
        float veil=abs(.307*sin(xy.x*3.14159)-xy.y);
        line=.78*(1.-smoothstep(.034,.111+fwidth(twist),abs(twist)));
        leaf=1.-smoothstep(.015,.044+fwidth(xy.x),abs(veil-.07));
        albedo=mix(albedo,vec3(.37,.049,.022),.8*(1.-smoothstep(-.156,.07,twist)));
      }
      float gild=sat(max(line,max(border,leaf))*(.6+.65*grainFine+.27*(aged-.5)));
      albedo=mix(albedo*(.68+.46*aged+.2*grainFine),vec3(.77,.437,.135),gild);
      metal=.27+.56*gild;rough=.386+.142*grainFine-.13*gild;
      N=normalize(N+vec3(grainFine-.5,aged-.5,0.)*.027);
    }else if(mode==82.){
      // Cloud silk woven across the station pelmet. A welt follows the
      // cut edge; narrow lines disappear as their projected size falls.
      vec2 p=vec2(st.x*4.,st.y);
      float y=abs(st.y-.082);
      float piping=1.-smoothstep(.012,.02+fwidth(st.y),y);
      vec2 e=(fract(p)-.5)*vec2(2.,1.);
      float cloud=length(vec2(e.x*1.96,e.y+.045))-.253;
      float petal=cos(6.*atan(e.y+.045,e.x*1.96));
      float plume=abs(cloud-.056*petal);
      float frame=abs(abs(e.y-.026)-.14+.061*cos(e.x*6.283));
      float lines=min(plume,frame+max(0.,.19-abs(e.x)));
      float pattern=(1.-smoothstep(.008,.018+fwidth(st.y),lines))*.69;
      float thread=.074*sin(764.*st.y)*(1.-smoothstep(.001,.01,fwidth(st.y)));
      albedo=mix(albedo,vec3(.39,.528,.452),pattern);
      albedo=mix(albedo,vec3(.826,.502,.177),piping)*(.792+.385*grainFine+thread);
      metal=piping*.53;rough=.698-.32*piping;
    }else if(mode==83.){
      // Amber paper lit from the carriage interior, with a dark reveal
      // at the jambs. The cabin behind each window is real geometry.
      vec2 border=min(st,1.-st);
      float reveal=smoothstep(.0,.13,min(border.x,border.y));
      float pulp=.89+.18*grainFine+.17*(aged-.5);
      float ribs=.5+.5*cos(st.x*81.682);
      float glow=(.518+.597*reveal)*pulp*(1.-.182*pow(ribs,12.));
      emission=albedo*glow*(size.y>5.?.55:1.011);albedo*=.124;rough=.77;
    }else if(mode==84.){
      vec2 p=P.xz*vec2(76.,123.);
      vec2 nap=cos(6.283*p)*(1.-smoothstep(vec2(.12),vec2(.59),fwidth(p)));
      float selvedge=.5+.5*sin(13.41*P.x+.276*noise(q*5.));
      albedo*=.74+.32*grainFine+.186*aged+.066*selvedge+.068*(nap.x+nap.y);
      rough=.81-.093*aged;
    }
    // Light leaking through the actual observation bays and the high
    // paper screens. The falloff also keeps the outside of the hall dark.
    vec3 bay=(P-vec3(141.21,3.61,.12))*vec3(.348,.445,.294);
    float cabin=exp2(-dot(bay,bay)*.56);
    vec3 walk=(P-vec3(143.,1.9,5.46))*vec3(.236,.28,.218);
    float apron=exp2(-dot(walk,walk)*.51);
    float paper=exp2(-abs(P.x-137.59)*.43-abs(P.y-3.47)*.34-abs(P.z-2.9)*.068);
    vec3 fill=albedo*(1.-metal*.72);
    emission+=fill*vec3(1.,.669,.429)*cabin*(.337+.21*N.z+.14*N.y);
    emission+=fill*vec3(.71,.592,.552)*apron*(.51+.32*N.y);
    emission+=fill*vec3(.96,.693,.53)*paper*max(0.,.55-.49*N.x);
    if(cameraPosition.y>0.&&dist<83.){
      // Integrate the local haze to the surface. Foreground bars stop
      // the shaft, even when viewed from behind the carriage.
      vec3 offset=(P-vec3(140.9,2.24,1.49))*vec3(.274,.407,.592);
      vec3 dir=V*vec3(.274,.407,.592);
      float span2=dot(dir,dir);
      float along=-dot(offset,dir)/span2;
      vec3 radial=offset+dir*clamp(along,0.,dist);
      float air=exp2(-dot(radial,radial)*1.41)*smoothstep(-1.64,1.29,along)
          *(1.-smoothstep(dist-2.,dist+1.,along))*(1.-smoothstep(52.,83.,dist));
      emission+=vec3(.068,.041,.032)*air;
    }`;
}

// A folding timber link rests on the oval sills. The two side rails
// continue the short window posts without closing either end door.
function stationGangway(work,x,z){
  const {box,put,beam,sides,wood,brass,gold,timber,wine}=work;
  const y=2.6715,len=stationPlan.cars[0]-stationPlan.cars[1]-2*coachBow(.205)[1];
  box(x,y-.096,z,1.394,.174,len+.075,timber,wood);
  for(let i=-4;i<=4;i++)box(x,y+.008,z+i*len/9,1.352,.038,len/9-.009,i%2?0x67402f:0x754734,wood);
  for(const s of sides){
    const X=x+s*.675,v=z+s*len*.5;
    box(x,y+.021,v,1.252,.044,.161,0xac773f,brass);
    box(X,y-.124,z,.148,.282,len+.04,wine,wood);
    for(const h of [.31,.916])box(X,y+h,z,.083,.075,len+.045,h>.5?gold:wine,h>.5?brass:wood);
    for(let j=-2;j<=2;j++){
      const Z=z+j*len*.242;
      put('pole',X,y+.439,Z,.081,.937,.081,wine,wood);
      put('collar',X,y+.872,Z,.107,.081,.107,gold,brass);
    }
    beam(X,y-.189,z,x+s*.624,1.396,v+s*.753,.109,timber,wood);
  }
}

// One carriage contains a through aisle and two shallow observation bays.
// Windows are open to a furnished interior, with the light behind the seats.
function stationCoach(work,x,z){
  const {put,box,beam,halo,sides,wood,brass,ink,slate,red,timber,gold,wine}=work;
  const {PI,sin,cos,abs}=Math,turn=PI/2;
  const enamel=0x236664,bronze=0x986039,vermilion=0xac3726,rice=0xffda9d;
  const section=[
    [.967,.258,4.76,timber,wood],[1.119,.105,5.01,bronze,brass],
    [1.494,.67,4.968,0x652529,wood],[1.856,.103,5.049,ink,wood],
    [1.934,.063,5.112,gold,brass],[2.234,.557,4.968,enamel,80],
    [2.541,.091,5.102,bronze,brass],[2.626,.091,5.154,gold,brass],
    [5.266,.157,5.021,red,wood],[5.367,.054,5.061,gold,brass],
    [5.646,.509,4.954,enamel,81],[5.925,.093,5.093,bronze,brass],
    [6.054,.187,5.212,wine,wood]
  ];
  for(const [y,h,w,c,m] of section){
    box(x,y,z,w,h,10.405,c,m===80||m===81?wood:m);
    for(const s of sides){
      const a=s>0?0:PI;
      // Scale around the tangent, keeping both halves joined at z = 5.19.
      const scale=w/4.96;
      put(m===80||m===81?'coachBelt':'coachDeck',x,y,z+s*5.19*(1-scale),scale,h,scale,c,m,a);
    }
  }
  box(x,5.137,z,4.805,.231,10.44,timber,wood);
  box(x,4.956,z,4.856,.143,10.48,0xbe844f,83);
  // The axle centre is one tyre radius above the rail cap (0.38 m).
  for(const s of sides){
    const Z=z+s*3.53;
    put('shaft',x,1.056,Z,.358,4.63,.358,ink,brass,0,turn);
    for(const q of sides){
      put('shaft',x+q*1.55,1.056,Z,1.352,.445,1.352,slate,brass,0,turn);
      put('shaft',x+q*2.27,1.056,Z,1.033,.36,1.033,ink,brass,0,turn);
      put('socket',x+q*2.485,1.056,Z,.663,.201,.663,bronze,brass,0,-q*turn);
    }
    // Posts along each long side have matching window seats and high
    // paper transoms. Leave the short end windows open around the corners.
    const X=x+s*2.365;
    for(let k=-3;k<=3;k++){
      const v=z+k*1.73;
      put('filet',X,3.843,v,.253,2.476,.171,vermilion,wood);
      box(X,4.63,v,.319,.216,.281,gold,brass);
      if(k===3)continue;
      const mid=v+.865;
      box(X,4.469,mid,.18,.129,1.618,wine,wood);
      if(Math.abs(mid-z)<2){
        box(X-s*.108,3.562,mid,.119,1.794,1.619,0xf2a666,2);
        box(X+s*.043,3.571,mid,.106,1.757,.087,timber,wood);
      }
    }
    box(x+s*1.865,2.842,z,.794,.416,9.932,wine,wood);
    box(x+s*1.82,3.086,z,.833,.129,9.796,0x994134,66);
    // A pair of illuminated partitions with a walk-through opening.
    for(const q of sides){
      const p=x+q*1.456,t=z+s*2.216;
      box(p,3.695,t,1.779,2.071,.121,0xffbc7a,83);
      box(p,4.696,t,1.867,.129,.19,red,wood);
      box(x+q*.583,3.695,t,.128,2.174,.205,red,wood);
    }
    const end=s>0?0:PI;
    put('coachLintel',x,0,z,1,1,1,red,wood,end);
    put('coachBezel',x,0,z,1,1,1,gold,brass,end);
    // The curved windows flank a narrow door. Close off the low
    // openings over the tracks, leaving the gangway itself unobstructed.
    for(const q of sides)for(let k=0;k<9;k++){
      const pt=i=>{
        const [u,v]=coachBow(q*(.205+.77*i/9));
        return [x+s*u,3.393,z+s*v];
      };
      beam(...pt(k),...pt(k+1),.057,bronze,brass);
    }
    for(const k of [-.975,-.552,-.205,.205,.552,.975]){
      const [dx,dz]=coachBow(k);
      const w=abs(k)>.83?.247:abs(k)<.3?.134:.111;
      const yaw=Math.atan2(2.98*k,3.72*(1-k*k));
      put('filet',x+s*dx,3.573,z+s*dz,w,1.924,.168,abs(k)<.3?wine:vermilion,wood,end+yaw);
      box(x+s*dx,2.754,z+s*dz,w+.068,.156,.211,bronze,brass,end+yaw);
      box(x+s*dx,4.343,z+s*dz,w+.073,.213,.209,bronze,brass,end+yaw);
    }
    for(const q of sides){
      // Flush headlamps, a lipped shade, and a pair of suspended paper lights.
      const [dx,dz]=coachBow(.614*q),X=x+s*dx,Z=z+s*dz,a=end+.336*q;
      const front=(r,h=1.432)=>[X+sin(a)*r,h,Z+cos(a)*r];
      put('shaft',...front(.044),.752,.344,.752,0x482631,brass,a,0,turn);
      put('lip',...front(.234),.662,.662,.77,gold,brass,a);
      put('ball',...front(.234),.543,.543,.235,rice,1,a);
      halo(...front(.39),3.12,0xffab59);
      const U=x+q*2.647,W=z+s*6.364;
      box(U,5.938,W,.082,.606,.082,bronze,brass);
      put('bead',U,5.242,W,.828,.978,.828,0xffdb9b,5);
      for(const t of sides)put('collar',U,5.242+t*.468,W,.397,.126,.397,timber,brass);
      halo(U,5.209,W,3.42,0xee8635);
    }
    put('filet',x,5.604,z+s*6.717,1.942,.649,.238,wine,wood,end);
    work.nameBoard(x,5.605,z+s*6.842,'长乐坊',1.77,end);
    // A short transverse ridge sits over the central bow window.
    put('roof',x,6.263,z+s*5.822,3.779,1.05,2.027,0x15323a,3);
    box(x,7.328,z+s*5.81,2.264,.115,.21,bronze,brass);
    box(x,6.142,z+s*6.117,5.64,.244,1.495,red,wood);
  }
  put('roof',x,6.233,z,14.31,1.598,6.89,0x143641,3,turn);
  box(x,7.851,z,.241,.174,8.438,bronze,brass);
  for(const s of sides){
    box(x+s*2.854,6.168,z,.28,.263,11.34,wine,wood);
    for(const q of sides){
      const X=x+s*3.427,Z=z+q*7.15;
      put('finial',X,7.013,Z,.236,.681,.236,gold,brass);
      const ridge=t=>[x+s*3.435*t,6.279+1.598*((1-t)**2+.32*t**3),z+q*(4.15+3*t)];
      for(let k=0;k<8;k++)beam(...ridge(k/8),...ridge((k+1)/8),.115,bronze,brass);
    }
  }

  work.near(x,z,d=>{
    for(const s of sides){
      const angle=s<0?PI:0,side=x+s*2.483;
      for(let k=-3;k<3;k++){
        const v=z+1.73*k+.865;
        for(const q of sides){
          d.box(side,3.476,v+q*.756,.072,1.653,.039,gold,brass);
          d.box(side,4.601,v+q*.321,.134,.194,.078,bronze,brass);
          d.box(x+s*1.837,3.206,v+q*.693,.751,.112,.099,bronze,brass);
        }
        d.box(side,2.705,v,.072,.053,1.583,gold,brass);
        if(k!==-1&&k!==0){
          d.put('milled',side,3.821,v,.435,.474,.463,gold,brass,turn);
          d.box(side,4.25,v,.051,.411,.046,bronze,brass);
          d.put('ember',side,3.805,v,.07,.287,.147,gold,brass,turn);
        }
        d.put('filet',side,2.218,v,.126,.462,1.54,0x193b3d,wood);
        d.box(side+s*.066,2.224,v,1.371,.291,.041,0x297573,81,turn);
        for(const q of sides){
          d.box(side+s*.081,2.224+q*.163,v,.043,.037,1.428,bronze,brass);
          d.put('bead',side+s*.081,2.224,v+q*.723,.059,.076,.076,gold,brass);
        }
      }
      for(const q of sides){
        const Z=z+q*3.53;
        // A stepped hub and a ring of riveted spokes are visible below
        // the sliding shutters, between the tyre and the leaf spring.
        for(let j=0;j<10;j++){
          const a=j*PI/5;
          d.box(x+s*2.471,1.056+.363*cos(a),Z+.363*sin(a),.093,.326,.081,bronze,brass,0,0,a);
          d.put('bead',x+s*2.529,1.056+.414*cos(a),Z+.414*sin(a),.067,.067,.067,gold,brass);
        }
        for(const [offset,r,c] of [[2.489,.836,gold],[2.592,.469,0xcca265]]){
          d.put('milled',x+s*offset,1.056,Z,r,r,.68,c,brass,turn);
        }
        d.put('filet',x+s*2.492,1.531,Z,.219,.425,1.33,wine,wood);
        for(const b of sides)d.put('bead',x+s*2.616,1.531,Z+b*.468,.084,.115,.115,gold,brass);
        const [u,v]=coachBow(.614*q),a=angle+q*.336;
        for(const t of [-1,1]){
          d.put('milled',x+s*u+sin(a)*(.131+.041*t),1.432,z+s*v+cos(a)*(.131+.041*t),
            .782,.782,.691,bronze,brass,a);
        }
        const U=x+q*2.647,W=z+s*6.364;
        for(let i=0;i<6;i++){
          const a=i*PI/3;
          d.put('wire',U,5.242,W,.842,.993,.78,bronze,brass,a);
        }
        d.put('finial',U,4.641,W,.15,.23,.15,gold,brass,0,PI);
        d.put('socket',U,5.813,W,.213,.153,.213,gold,brass);
        d.beam(U,6.084,W,U-q*.53,5.797,W-s*.349,.102,wine,wood);
        for(let i=0;i<3;i++){
          const w=.289+.155*i;
          d.put('filet',x+q*1.983,5.43+i*.211,z+s*(6.109+.116*i),w,.192,.817,red,wood);
          d.box(x+q*1.983,5.437+i*.211,z+s*(6.52+.116*i),w*.879,.108,.046,gold,brass);
        }
        const P=x+q*1.448,T=z+s*2.316;
        d.put('milled',P,3.733,T,.809,.813,.76,bronze,brass);
        d.put('milled',P,3.733,T,.705,.706,.64,red,wood);
        d.put('ember',P,3.733,T,.347,.55,.069,gold,brass);
        for(const t of [-2,-1,1,2])d.box(P+.27*t,3.709,T-.012*s,.031,2.056,.044,timber,wood);
        d.put('bead',x+q*1.8,4.376,z+s*4.172,.386,.548,.386,0xffcb73,5);
        d.box(x+q*1.8,4.63,z+s*4.172,.047,.34,.047,bronze,brass);
      }
      // Each azimuth has its own tangent so the highlights turn across the
      // window posts. Brass beads and end grain sit on the outer face.
      for(const k of [-.552,-.205,.205,.552]){
        const [u,v]=coachBow(k),a=angle+Math.atan2(2.98*k,3.72*(1-k*k));
        d.box(x+s*u+.092*sin(a),3.575,z+s*v+.092*cos(a),.041,1.741,.025,gold,brass,a);
      }
      for(const k of [-.205,.205]){
        const [u,v]=coachBow(k);
        d.put('filet',x+s*u,5.104,z+s*(v+.13),.195,.33,.476,wine,wood);
        d.box(x+s*u,5.164,z+s*(v+.385),.217,.081,.081,gold,brass);
      }
      for(const q of sides){
        const centre=x+q*1.862;
        for(let i=0;i<3;i++){
          const Z=z+s*(3.01+i*.984);
          d.put('filet',centre,3.173,Z,.64,.112,.838,i===1?0x414e49:0x77413a,66);
          d.box(centre,3.233,Z,.57,.015,.016,bronze,brass);
          d.box(x+q*1.826,4.791,Z,1.132,.211,.106,red,wood);
        }
        // Brass grab rail with short turned supports on the aisle side.
        const X=x+q*1.464;
        for(const l of [2.58,4.935]){
          d.put('shaft',X,3.296,z+s*l,.054,.492,.054,bronze,brass);
          d.put('bead',X,3.532,z+s*l,.102,.107,.102,gold,brass);
        }
        d.put('shaft',X,3.535,z+s*3.755,.053,2.381,.053,gold,brass,0,0,turn);
      }
      const grille=z+s*6.699;
      d.put('tablet',x,1.441,grille,.803,.421,.092,0x42272a,brass);
      for(let j=-2;j<=2;j++)d.box(x,1.45+j*.071,grille+s*.055,.668,.033,.037,bronze,brass);
      const eave=t=>[x+3.44*t,6.225+.511*abs(t)**5,z+s*7.147];
      for(let i=-14;i<14;i++){
        const t=i/14;
        const [X,Y,Z]=eave(t);
        d.beam(X,Y,Z,...eave(t+1/14),.121,bronze,brass);
        const [U,H,W]=eave(t+1/28);
        d.beam(U,H-.121,W,U-.12*(U-x),6.016+(H-6.225)*.64,W-s*1.29,.111,0x9c4128,wood);
        d.box(U,H-.124,W+s*.036,.107,.106,.051,0xd79c5e,brass);
      }
      const edge=t=>[x+s*3.442,6.223+.511*abs(t)**5,z+7.147*t];
      for(let i=-11;i<11;i++)d.beam(...edge(i/11),...edge((i+1)/11),.102,bronze,brass);
      for(let k=-22;k<=22;k++){
        const [X,Y,Z]=edge(k/22);
        d.beam(X,Y-.09,Z,X-s*.79,6.093+.248*abs(k/22)**4,Z-(Z-z)*.073,.096,red,wood);
      }
      for(const k of [-.421,-.171,.171,.421]){
        const [u,v]=coachBow(k);
        d.put('bead',x+s*u,1.435,z+s*(v+.013),.062,.061,.062,gold,brass);
      }
    }
    // Longitudinal ceiling rails take the short crosspieces. Their joints
    // and the divided light wells stay visible through the open end windows.
    for(const q of sides){
      d.put('filet',x+q*1.274,4.811,z,.156,.176,10.36,wine,wood);
      d.box(x+q*1.262,4.712,z,.061,.036,10.298,gold,brass);
      d.box(x+q*.494,2.672,z,.041,.023,10.84,bronze,brass);
      for(const t of sides){
        d.box(x+q*1.46,2.762,z+t*2.315,1.839,.181,.088,wine,wood);
        d.box(x+q*1.46,4.48,z+t*2.315,1.839,.052,.087,bronze,brass);
        d.box(x+q*1.46,2.94,z+t*2.315,1.839,.052,.087,bronze,brass);
        d.put('bead',x+q*1.457,3.72,z+t*2.346,.117,.117,.097,bronze,brass);
      }
    }
    d.box(x,2.655,z,.949,.053,10.762,0x713c30,84);
    for(let k=-4;k<=4;k++){
      const Z=z+1.222*k;
      d.box(x,4.837,Z,2.448,.131,.098,k%2===0?red:wine,wood);
      d.box(x,4.772,Z,2.453,.033,.028,gold,brass);
    }
  });
}
