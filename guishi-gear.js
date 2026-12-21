// The three supports belong to the stone hall. All pulleys use the same
// shaft direction so their rope grooves can be set out in one vertical plane.
function guishiGear(work){
  const {T,geo,mat,put,sides,surfaceGeometry,roundBeam}=work,p=guishiPaint;
  const {cos,sin,PI,hypot,atan2,acos,tan,min}=Math,tau=PI*2;
  const yaw=-.075,head=courtBay(work,-18.607,-21.145,yaw);
  const loft=courtBay(work,-30.025,-25.29,.356);
  const shop=courtBay(work,-20.636,-29.997,-.12);
  const bar=(a,b,w,c=p.wood,k=mat.oak)=>work.beam(...a,...b,w,c,k);
  const axis=(bay,u,y,d,w,h,c,k,shape='gsAxle')=>
    bay.lay(shape,u,y,d,w,h,w,c,k,0,PI*.5);
  const carving=courtCasting(work,'gsTrainRib');
  const oil=0x362f2b,rope=0x302b29,old=0x876441,polish=0xc39c62;
  function turned(name,section,count){
    work.turned(name,section,count);
    geo[name].normalizeNormals();
  }

  // A pair of conjugate involutes. The root blends into the base circle,
  // then the two flanks run out to a short chamfer on the polished tip.
  const module=.048,pressure=PI/9;
  const wear={position:[],uv:[],index:[]};
  function teeth(count,hand,centreX,centreY,depth,phase){
    const key='gsTrainTeeth'+count;
    const r=module*count*.5,base=r*cos(pressure),root=r-module*1.18;
    const inv=a=>tan(a)-a;
    const flank=h=>PI/(2*count)+inv(pressure)-inv(acos(min(1,base/h)))-.0023;
    const fillet=flank(root+.013);
    const half=[[PI/count,root],[fillet+.014,root],[fillet+.004,root+.004],
      [fillet,root+.013],[flank(r-.012),r-.012],[flank(r),r],
      [flank(r+.023),r+.023],[flank(r+.039),r+.039],[flank(r+.044)-.004,r+.044]];
    const tooth=half.map(([a,h])=>[-a,h]).concat(half.slice(1).reverse());
    const xyz=[],uv=[],faces=[],caps=[],n=count*tooth.length,lip=r-.127;
    // The pair of narrow lands next to each chamfer keeps the glancing
    // reflection on the bevel and the front face flat.
    const profile=[[lip+.009,-.092],[0,-.092],[.004,-.09],[.009,-.083],
      [.009,-.074],[.009,0],[.009,.074],[.009,.083],[.004,.09],[0,.092],
      [lip+.009,.092],[lip,.085],[lip,-.085]];
    for(let i=0;i<profile.length;i++){
      const [edge,z]=profile[i];
      for(let j=0;j<n;j++){
        const [angle,h]=tooth[j%tooth.length];
        const a=tau*Math.floor(j/tooth.length)/count+angle+hand*z*.253/r;
        const rad=edge>.12?edge:h-.009+edge;
        xyz.push(rad*cos(a),rad*sin(a),z);
        uv.push(a*r,z+rad);
        const b=i*n+j,c=i*n+(j+1)%n,e=(b+n)%(n*profile.length),f=(c+n)%(n*profile.length);
        // The tooth caps are polished by use. Divide the actual crown
        // faces between finishes, without a second skin on top of them.
        const k=j%tooth.length;
        if(i>=2&&i<=7&&k>=7&&k<=9&&(Math.floor(j/tooth.length)+count)%13){
          caps.push(b,c,e,c,f,e);
        }else faces.push(b,c,e,c,f,e);
      }
    }
    // Keep only referenced vertices. Combine the bright caps from all
    // five wheels in world coordinates, leaving each bronze wheel local.
    const bronze={position:[],uv:[],index:[]};
    for(const [indices,mesh]of [[faces,bronze],[caps,wear]]){
      const vertices=new Map();
      for(const j of indices){
        if(!vertices.has(j)){
          vertices.set(j,mesh.position.length/3);
          const x=xyz[3*j],y=xyz[3*j+1],z=xyz[3*j+2];
          if(mesh===bronze)mesh.position.push(x,y,z);
          else mesh.position.push(...head.at(centreX+x*cos(phase)-y*sin(phase),
            centreY+x*sin(phase)+y*cos(phase),depth+z));
          mesh.uv.push(uv[2*j],uv[2*j+1]);
        }
        mesh.index.push(vertices.get(j));
      }
    }
    geo[key]=surfaceGeometry(bronze.position,bronze.uv,bronze.index);
    return key;
  }

  // This ring returns under the fillet, with a second smaller bead before
  // the openings. The loose hubs have a bore for the iron through-pin.
  turned('gsTrainRim',[[.423,-.077],[.446,-.096],[.49,-.096],[.5,-.082],
    [.5,.084],[.492,.101],[.469,.101],[.462,.083],[.449,.081],
    [.443,.092],[.427,.09],[.418,.077],[.418,-.066],[.423,-.077]],60);
  turned('gsTrainHub',[[.071,-.147],[.133,-.147],[.149,-.123],[.161,-.068],
    [.162,.071],[.175,.081],[.177,.103],[.168,.116],[.13,.116],
    [.111,.149],[.106,.201],[.085,.211],[.071,.211],[.071,-.147]],32);
  const drive=5.634;
  function centre(count,index,direction,angle,depth,phase){
    const distance=(count+index)*module*.5+.005;
    // At the pitch point, a tooth on one rim faces a space on the other.
    const turn=angle+PI-(PI-count*(angle-phase))/index;
    return [distance*cos(angle),drive+distance*sin(angle),depth,index,turn,direction];
  }
  const main=[0,drive,0,26,.17,1],pinion=[0,drive,.275,19,.028,-1];
  const high=centre(26,28,-1,2.015,0,main[4]);
  const low=centre(26,30,-1,3.859,0,main[4]);
  const last=centre(19,31,1,5.034,.275,pinion[4]);

  function wheel([x,y,d,n,a,hand],spokes,colour){
    const r=n*module*.5,rim=2*(r-.112),boss=n===19?.76:1;
    head.lay(teeth(n,hand,x,y,d,a),x,y,d,1,1,1,colour,mat.bronze,a);
    axis(head,x,y,d,rim,.97,old,mat.bronze,'gsTrainRim');
    axis(head,x,y,d,boss,boss,p.copper,mat.copper,'gsTrainHub');
    const crest=.435*rim;
    for(let i=0;i<spokes;i++){
      const angle=a+i*tau/spokes;
      const at=(length,bend,h)=>head.at(x+length*cos(angle)-bend*sin(angle),
        y+length*sin(angle)+bend*cos(angle),d+h);
      const root=.122*boss;
      const rib=[[0,0,.063],[.218,.026,.037],[.546,.042,.034],
        [.84,.019,.042],[1,0,.068]].map(([q,t,w])=>
        [...at(root+(crest-root)*q,t*hand*boss,0),w*boss,.063*boss,0]);
      carving.leaf(rib,i===2&&n===30?p.copper:old,mat.bronze,[[0,.009,p.brass]],3);
      for(const s of sides){
        const b=angle+s*.081;
        axis(head,x+cos(b)*(.477*rim),y+sin(b)*(.477*rim),d+.105,.038,.03,
          i===0?p.patina:p.iron,mat.iron,'pin');
      }
    }
    head.lay('ring',x,y,d+.094,rim*.876,rim*.876,.68,p.brass,mat.gilt);
  }
  wheel(high,6,0x927752);
  wheel(low,5,polish);
  wheel(main,7,p.brass);
  wheel(pinion,5,0xa07a46);
  wheel(last,6,polish);
  geo.gsTrainCrowns=surfaceGeometry(wear.position,wear.uv,wear.index);
  put('gsTrainCrowns',0,0,0,1,1,1,0xcca568,mat.gilt);

  // The posts sit behind both trains. Two wedge keys clamp each shoulder
  // against the outer rail, leaving the teeth clear behind the draw drums.
  function bearing([u,y],end){
    head.lay('plate',u,y,-.436,.53,.484,.359,p.ebony,mat.inkwood);
    axis(head,u,y,-.262,.43,.207,p.iron,mat.iron);
    axis(head,u,y,(end-.83)/2,.155,end+.83,oil,mat.iron);
    axis(head,u,y,end,.215,.056,p.iron,mat.iron,'pole');
    axis(head,u,y,end+.032,.125,.033,p.brass,mat.bronze,'pin');
    head.lay('rail',u,y,end+.052,.116,.039,.023,p.soot,mat.iron,.43);
    for(const s of sides){
      head.lay('stile',u+.204*s,y,-.428,.053,.519,.38,p.iron,mat.iron);
      axis(head,u+s*.207,y+.172,-.221,.056,.055,p.brass,mat.bronze,'pin');
    }
  }
  bearing(main,.508);
  bearing(high,.487);
  bearing(low,.477);
  bearing(last,.519);
  for(const [u,y] of [high,low,last]){
    for(const d of [-.513,-.947]){
      bar(head.at(u,y,d),head.at(2.42,y+.145,d),.184,d<-.8?p.iron:p.wood,d<-.8?mat.iron:mat.oak);
    }
    head.lay('plate',u,y,-.776,.349,.353,.506,p.iron,mat.iron);
  }
  for(const [y,h]of [[high[1]+.141,.481],[drive+.22,.386],[(low[1]+last[1])/2+.141,.728]]){
    head.lay('plate',2.399,y,-.708,.393,h,.795,p.iron,mat.iron);
  }
  for(const [a,b]of [[high,low],[low,last],[high,main],[main,last]]){
    bar(head.at(a[0],a[1],-.714),head.at(b[0],b[1],-.714),.179,p.teak);
  }
  bar(head.at(0,drive,-.476),head.at(2.316,5.854,-.476),.228);
  bar(head.at(high[0],high[1],-.939),head.at(2.29,4.619,-.939),.126,p.iron,mat.iron);
  bar(head.at(low[0],low[1],-.946),head.at(2.317,6.949,-.946),.118,p.iron,mat.iron);
  head.lay('stile',1.331,5.76,-.665,.254,3.678,.988,p.wood,mat.oak);
  for(const y of [4.57,5.819,6.887]){
    head.lay('plate',1.331,y,-.661,.289,.125,1.013,p.iron,mat.iron);
    axis(head,1.331,y,-.152,.103,.08,p.brass,mat.bronze,'pole');
  }

  const sx=-31.817,sy=3.749,sz=-22.11,winch=courtBay(work,sx,sz,yaw);
  turned('gsTrainSheave',[[.557,-.107],[.573,-.128],[.691,-.128],
    [.724,-.121],[.742,-.104],[.742,-.078],[.683,-.05],[.665,-.026],
    [.665,.026],[.683,.05],[.742,.078],[.742,.104],[.729,.121],
    [.699,.125],[.692,.109],[.614,.109],[.606,.131],[.581,.131],
    [.557,.101],[.557,-.107]],68);
  axis(winch,0,sy,0,1,1,p.iron,mat.iron,'gsTrainSheave');
  axis(winch,0,sy,-.226,.62,.603,old,mat.bronze,'gsTrainSheave');
  axis(winch,0,sy,-.108,1.33,1.93,old,mat.bronze,'gsTrainHub');
  axis(winch,0,sy,-.289,.222,1.372,p.soot,mat.iron);
  axis(winch,0,sy,.255,.316,.063,p.iron,mat.iron);
  axis(winch,0,sy,.304,.187,.062,p.brass,mat.bronze,'pole');
  axis(winch,0,sy,.373,.122,.075,p.soot,mat.iron,'pin');
  winch.lay('ring',0,sy,.12,1.425,1.425,1.1,old,mat.bronze);
  const groove=(gear,ratio)=>{
    axis(head,gear[0],gear[1],.338,ratio,.714,old,mat.bronze,'gsTrainSheave');
    axis(head,gear[0],gear[1],.304,.404,.205,p.copper,mat.copper);
    head.lay('ring',gear[0],gear[1],.423,ratio*1.382,ratio*1.382,.62,p.gold,mat.gilt);
  };
  groove(low,.383);
  groove(high,.326);
  for(let i=0;i<5;i++){
    const t=i*tau/5+.218,c=cos(t),s=sin(t);
    const point=(u,v,d)=>winch.at(c*u-s*v,sy+s*u+c*v,d);
    carving.leaf([[.179,0,.088],[.282,-.023,.053],[.458,.038,.045],[.583,.081,.099]]
      .map(([u,v,w])=>[...point(u,v,0),w,.065]),p.iron,mat.iron,[[0,.013,old,mat.bronze]],4);
    bar(point(.112,0,-.224),point(.379,0,-.224),.08,p.iron,mat.iron);
    const b=t+.136;
    axis(winch,.651*cos(b),sy+.651*sin(b),.12,.069,.056,old,mat.bronze,'pole');
  }
  // An iron shoe is sunk into the end of the oak hanger. The two cheeks
  // stop behind the flanges so that the cable can run over the crown.
  winch.lay('stile',0,5.374,-.619,.382,3.575,.433,p.wood,mat.oak);
  winch.lay('plate',0,sy,-.647,.565,.608,.467,p.iron,mat.iron);
  axis(winch,0,sy,-.407,.466,.142,p.copper,mat.copper);
  for(const s of sides){
    winch.lay('stile',s*.164,5.196,-.405,.058,3.097,.045,p.iron,mat.iron);
    for(const y of [4.243,5.955,6.544]){
      axis(winch,s*.164,y,-.365,.068,.071,p.brass,mat.bronze,'pin');
    }
    bar(winch.at(0,4.274,-.637),loft.at(-2.307+s*.721,6.925,.57),.158,p.ebony,mat.oak);
  }
  for(const y of [4.36,5.71,6.55]){
    winch.lay('plate',0,y,-.633,.438,.174,.47,oil,mat.iron);
  }

  // The tangent at each end of a hanging run includes its sag. Solving
  // the two contacts together keeps even the return line inside its groove.
  function cable(key,gear,sense,drop,radius,back){
    const src=winch.at(0,sy,back?-.226:0),dst=head.at(gear[0],gear[1],.338);
    const left=(back?.62:1)*.665+radius*.92,right=(back?.326:.383)*.665+radius*.92;
    const touch=(v,r,m)=>{
      const h=sense*r/hypot(1,m);
      return [v[0]-cos(yaw)*m*h,v[1]+h,v[2]+sin(yaw)*m*h];
    };
    let a=src,b=dst;
    for(let i=0;i<5;i++){
      const len=hypot(b[0]-a[0],b[2]-a[2]),h=b[1]-a[1];
      a=touch(src,left,(h-4*drop)/len);
      b=touch(dst,right,(h+4*drop)/len);
    }
    const mid=a.map((v,i)=>(v+b[i])/2);
    mid[1]-=2*drop;
    const path=new T.QuadraticBezierCurve3(...[a,mid,b].map(v=>new T.Vector3(...v)));
    geo[key]=new T.TubeGeometry(path,80,radius,10,false);
    const chart=geo[key].attributes.uv,turns=path.getLength()/guishiRopePitch(radius);
    for(let i=0;i<chart.count;i++)chart.setXY(i,chart.getY(i),turns*chart.getX(i));
    put(key,0,0,0,1,1,1,rope,mat.hawser);
    for(const [t,h]of [[.039,.014],[.046,.007],[.882,.021],[.89,.009]]){
      roundBeam(path.getPoint(t).toArray(),path.getPoint(t+h*.3).toArray(),
        radius*1.36,t>.8?old:p.iron,t>.8?mat.bronze:mat.iron,'pole');
    }
    return [a,b].map((point,i)=>{
      const origin=i?dst:src;
      return atan2(point[1]-origin[1],(point[0]-origin[0])/cos(yaw));
    });
  }
  const out=cable('gsTrainOut',low,1,.896,.031,false);
  const back=cable('gsTrainBack',low,-1,.921,.026,false);
  const hoist=cable('gsTrainLift',high,1,1.291,.018,true);
  for(const i of [0,1]){
    const bay=i?head:winch;
    for(const aux of [false,true]){
      const [x,y,z]=i?[(aux?high:low)[0],(aux?high:low)[1],.338]:[0,sy,aux?-.226:0];
      const r=.665*(i?(aux?.326:.383):(aux?.62:1));
      const start=aux?hoist[i]:out[i];
      const stop=aux?start+(i?-1:1)*1.49*PI:back[i]+(i?0:tau);
      const n=aux?28:23;
      const rows=Array.from({length:n+1},(_,j)=>{
        const q=j/n,angle=start+(stop-start)*q,width=aux?.018:.031-.005*q;
        const radius=r+width*.91-(aux?.037*q**16:0);
        return [...bay.at(x+radius*cos(angle),y+radius*sin(angle),z),width,width];
      });
      carving.leaf(rows,rope,mat.cord,[],1);
    }
  }

  // The upper rocker lies across the bay. Two bowed arms pass around an
  // open slot in the paddle and close into the same bronze counterweight.
  const pivot=[-23.102,8.941,-21.094];
  const clevis=loft.at(2.338,9.78,2.447);
  const socket=[-17.006,9.976,-21.725];
  for(const end of [clevis,socket]){
    const interpolate=(q,off)=>pivot.map((v,i)=>v+(end[i]-v)*q+(i===2?off:0));
    for(const off of [-.141,.141]){
      bar(interpolate(0,off),interpolate(1,off),.151,p.ebony,mat.ironwood);
      for(const q of [.14,.798,.902]){
        bar(interpolate(q,off),interpolate(q+.018,off),.183,old,mat.bronze);
      }
    }
    bar(interpolate(.526,-.219),interpolate(.526,.219),.156,p.iron,mat.iron);
    put('plate',...end,.411,.51,.641,p.iron,mat.iron);
    put('gsAxle',...end,.186,.748,.186,p.brass,mat.bronze,0,0,PI/2);
  }
  const [px,py,pz]=pivot;
  put('gsAxle',...pivot,.659,.334,.659,p.iron,mat.iron);
  for(const s of sides){
    put('gsAxle',px,py+s*.191,pz,.465,.079,.465,old,mat.bronze);
    carving.leaf([[px,py-.096,pz,.087,.103],[px+.053+s*.051,py-.429,pz,.057,.085],
      [px+.103+s*.181,py-.846,pz+.014,.049,.091],
      [px+.145+s*.237,py-1.071,pz+.035,.062,.1]],p.iron,mat.iron,[[0,.011,old,mat.bronze]],4);
  }
  put('plate',px+.145,py-1.055,pz+.036,.656,.137,.251,old,mat.bronze,-.087);
  put('rail',px+.121,py-.817,pz+.018,.409,.071,.105,p.iron,mat.iron,-.087);
  bar([-19.229,9.623,-21.644],head.at(high[0],high[1],-.506),.085,p.iron,mat.iron);
  bar(socket,head.at(1.331,7.445,-.626),.162,p.wood,mat.ironwood);

  // Reclaimed deck, with the carrier beams notched directly into the
  // masonry and cross braced to the two exposed ends of the front sill.
  const floor=7.404;
  for(const [u,d]of [[-2.31,-1.993],[-1.126,-1.852]]){
    loft.lay('stile',u,6.127,d,.424,2.297,.482,p.ebony,mat.inkwood);
    for(const y of [5.223,6.696]){
      loft.lay('plate',u,y,d,.609,.253,.735,p.iron,mat.iron);
      axis(loft,u,y,d+.38,.136,.128,p.brass,mat.bronze,'pole');
    }
    const east=u>-2;
    bar(loft.at(u,5.206,d),loft.at(east?2.798:-2.735,6.933,2.212),.268,p.wood);
    bar(loft.at(u,5.449,d),loft.at(east?2.72:-2.324,6.991,-.197),.231,p.wood);
  }
  for(const u of [-2.793,-1.22,.321,1.726,2.833]){
    loft.lay('rail',u,7.144,0,.243,.317,5.476,p.ebony,mat.inkwood);
    loft.lay('plate',u,7.162,2.733,.213,.186,.061,p.teak,mat.oak);
    axis(loft,u,7.162,2.774,.063,.029,p.brass,mat.bronze,'pin');
  }
  for(const d of [-2.283,-.178,2.274]){
    loft.lay('rail',0,6.988,d,6.311,.331,.306,p.wood,mat.oak);
    for(const u of [-2.813,0,2.84]){
      loft.lay('plate',u,6.898,d,.472,.228,.435,p.ebony,mat.inkwood);
      loft.lay('plate',u,6.923,d,.127,.289,.478,p.iron,mat.iron);
    }
  }
  for(let i=0;i<19;i++){
    loft.lay('gsBoard'+i%5,0,floor-.06,(i-9)*.278,6.327,.121,.276,
      [p.wood,p.teak,0x76513b,p.wood,0x80563c][i%5],mat.oak);
  }
  loft.lay('rail',0,7.338,2.655,6.38,.123,.095,p.teak,mat.oak);
  loft.lay('rail',0,7.181,2.605,6.167,.166,.133,p.ebony,mat.inkwood);

  function fence(bay,y,d,width,count,ends){
    const step=width/count;
    for(const [height,h,t,c] of [[.135,.098,.127,p.wood],[.503,.062,.081,p.ebony],
      [.817,.096,.134,p.teak],[.873,.022,.14,p.elm]]){
      bay.lay('rail',0,y+height,d,width,h,t,c,mat.oak);
    }
    for(let i=0;i<=count;i++){
      const u=i*step-width*.5;
      if(ends||i>0&&i<count){
        bay.lay('stile',u,y+.444,d,.098,.949,.127,p.wood,mat.oak);
        bay.lay('plate',u,y+.934,d,.137,.063,.143,p.iron,mat.iron);
        bay.lay('plate',u,y+.137,d,.138,.141,.174,p.ebony,mat.inkwood);
        axis(bay,u,y+.13,d+.093,.053,.041,old,mat.bronze,'pin');
      }
      if(i<count){
        bay.lay('stile',u+step*.5,y+.323,d,.057,.322,.07,p.teak,mat.oak);
        for(const s of sides){
          bay.lay('stile',u+step*(.5+s*.213),y+.641,d,.045,.244,.065,p.wood,mat.oak);
          bay.lay('rail',u+step*(.5+s*.138),y+.647,d,step*.176,.05,.058,p.wood,mat.oak);
        }
      }
    }
  }
  const east=courtBay(work,-30.025,-25.29,.356+PI*.5);
  fence(loft,floor,2.591,6.124,5,true);
  fence(east,floor,3.062,5.182,4,false);
  fence(loft,floor,-2.591,6.124,5,true);
  fence(east,floor,-3.062,5.182,4,false);
  loft.lay('box',0,8.787,0,4.608,2.808,3.482,0x6a5344,mat.plaster);
  for(const s of sides){
    for(const [h,t,d,w]of [[7.542,.258,1.775,4.874],[8.014,.097,1.789,4.944],
      [9.671,.193,1.817,5.009],[9.973,.141,2.341,5.694]]){
      loft.lay('rail',0,h,s*d,w,t,.199,p.wood,mat.oak);
      east.lay('rail',0,h,s*(d+.563),w-1.024,t,.181,p.wood,mat.oak);
    }
    for(const u of [-2.318,-.769,.769,2.318]){
      loft.lay('stile',u,8.741,1.762*s,.182,2.76,.254,p.wood,mat.oak);
      loft.lay('plate',u,7.657,1.762*s,.217,.141,.267,p.iron,mat.iron);
      if(s>0)guishiCorbel(work,loft,u,9.578,1.852,.607);
    }
  }
  for(const u of [-1.547,1.547]){
    guishiWindow(work,loft,u,8.862,1.817,1.349,1.414,2,u<0?1:2,2);
  }
  for(let i=-3;i<=3;i++){
    loft.lay('stile',i*.188,8.461,1.79,.187,2.123,.086,i%2?p.wood:0x73503e,mat.ironwood);
  }
  for(const y of [7.624,8.362,9.433]){
    loft.lay('rail',0,y,1.843,1.368,.116,.085,p.ebony,mat.inkwood);
    for(const u of [-.54,-.27,.27,.54])axis(loft,u,y,1.896,.047,.03,old,mat.bronze,'pin');
  }
  for(const u of [-1.673,0,1.673]){
    east.lay('stile',u,8.827,2.337,.167,2.813,.167,p.teak,mat.oak);
    guishiCorbel(work,east,u,9.604,2.364,.603);
  }
  for(const u of [-.84,.84])guishiWindow(work,east,u,8.811,2.359,1.305,1.276,2,1,1);
  loft.lay('rail',0,10.105,0,5.19,.206,4.547,p.ebony,mat.inkwood);
  loft.lay('rail',2.338,9.797,2.075,.291,.245,1.13,p.teak,mat.oak);
  xuanduRoof(work,'gsTrainLoft',-29.841,10.211,-25.213,.356,6.602,5.661,1.381,.538,
    {grade:2,colour:0x424e4a,trim:0x685039,finials:7});
  for(const u of [-2.291,2.293]){
    guishiLantern(work,...loft.at(u,9.277,2.419),.337,.496,.471,u<0?p.light:p.red);
  }

  // Bent staves and iron bands. The hoisting sling passes under an end
  // board, independent of the two bands that keep the staves together.
  turned('gsTrainCask',[[.178,-.442],[.235,-.442],[.255,-.403],[.27,-.271],
    [.293,-.09],[.296,.063],[.266,.319],[.238,.44],[.208,.44],[.208,.395]],30);
  for(const [u,level,k]of [[-1.887,6.266,1],[-1.152,6.315,.827]]){
    loft.lay('gsTrainCask',u,level,2.259,k,k,k,p.teak,mat.oak);
    for(const s of sides){
      loft.lay('gsAxle',u,level+s*.413*k,2.259,.443*k,.04*k,.443*k,p.wood,mat.oak);
      for(const [q,r]of [[.339,.539],[.179,.588]]){
        loft.lay('gsAxle',u,level+s*q*k,2.259,r*k,.051*k,r*k,p.iron,mat.iron);
      }
      const top=loft.at(u+s*.175,6.981,2.259);
      const side=loft.at(u+s*.306*k,level,2.259);
      const end=loft.at(u+s*.232*k,level-.45*k,2.259);
      roundBeam(top,side,.024,p.wood,mat.cord,'pole');
      roundBeam(side,end,.024,p.wood,mat.cord,'pole');
    }
    loft.lay('rail',u,level-.456*k,2.259,.511*k,.052,.164,p.ebony,mat.inkwood);
  }

  // The sewn awning is restrained by a cantilever and a short spreader.
  // Both surfaces and all four rolled hems sample the same cloth folds.
  function awning(u,v){
    const t=sin(PI*u);
    const x=-33.695+3.18*u+.15*(1-u)*v;
    const y=6.126-.998*u+v*(1.744-1.558*u)-t*(.226+.294*v)
      +.032*t*cos(13.71*v+4*u);
    const z=-19.589-1.86*u+.193*t+.068*t*sin(12.6*v+2*u)+.033*t*sin(23*v+.33);
    return [x,y,z];
  }
  {
    const xyz=[],uv=[],faces=[],cols=37,rows=22,stride=cols+1;
    const layer=stride*(rows+1);
    for(const s of sides)for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,[x,y,z]=awning(u,v),k=xyz.length/3;
      xyz.push(x,y,z+s*.006);uv.push(u,v);
      if(i&&j){
        const a=k-stride-1,b=k-stride,c=k-1;
        if(s<0)faces.push(a,c,b,c,k,b);else faces.push(a,b,c,c,b,k);
      }
    }
    function edge(a,b){faces.push(a,b,b+layer,a,b+layer,a+layer)}
    for(let i=0;i<cols;i++){
      edge(i,i+1);edge(rows*stride+i+1,rows*stride+i);
    }
    for(let j=0;j<rows;j++){
      edge((j+1)*stride,j*stride);edge(j*stride+cols,(j+1)*stride+cols);
    }
    geo.gsTrainPennon=surfaceGeometry(xyz,uv,faces);
    put('gsTrainPennon',0,0,0,1,1,1,0x29615e,mat.cloth);
    for(const v of [0,1]){
      const points=Array.from({length:11},(_,i)=>[...awning(i/10,v),.022,.018]);
      carving.leaf(points,0x759c88,mat.stitch,[],3);
      roundBeam(awning(0,v),loft.at(-2.893,7.157+v*.193,2.369),.058,p.wood,mat.bamboo,'pole');
    }
    for(const u of [0,1]){
      roundBeam(awning(u,0),awning(u,1),u?.037:.067,old,mat.bamboo,'pole');
      roundBeam(awning(u,.5),winch.at(0,5.749,-.604),.026,p.wood,mat.cord,'pole');
    }
  }

  // The lamp shop backs onto the next pier. Its two floors share the
  // same through-posts and the upper display window projects on brackets.
  for(const u of [-1.742,-.624,.704,1.749]){
    shop.lay('stile',u,6.367,1.131,.166,4.39,.19,p.wood,mat.ironwood);
    guishiCorbel(work,shop,u,8.118,1.148,.547);
    for(const y of [4.23,6.327]){
      shop.lay('plate',u,y,.009,.247,.199,3.546,p.ebony,mat.inkwood);
      shop.lay('plate',u,y,1.768,.164,.133,.057,p.teak,mat.oak);
      axis(shop,u,y,1.808,.067,.041,p.brass,mat.bronze,'pin');
      bar(shop.at(u,y-.548,-1.48),shop.at(u,y-.077,1.319),.138,p.wood);
    }
  }
  for(const u of [-1.74,-.617]){
    shop.lay('stile',u,6.195,-1.128,.237,4.995,.225,p.ebony,mat.inkwood);
    for(const y of [3.812,6.002,8.41]){
      shop.lay('plate',u,y,-1.381,.358,.253,1.149,p.iron,mat.iron);
    }
  }
  shop.lay('box',0,6.348,0,3.655,4.167,2.125,0x6d4934,mat.ironwood);
  const side=courtBay(work,-20.636,-29.997,-.12-PI/2);
  for(const y of [4.365,6.473]){
    // On the upper floor the two front boards are part of the window
    // display. Its contact bake includes the lamps and vessel feet.
    if(y<5)shop.lay('rail',0,y,0,3.975,.149,3.352,p.wood,mat.oak);
    else shop.lay('rail',0,y,-.2675,3.975,.149,2.817,p.wood,mat.oak);
    shop.lay('rail',0,y-.61,-1.421,3.741,.223,.275,p.ebony,mat.inkwood);
    shop.lay('rail',0,y+.024,1.696,4.038,.106,.114,p.teak,mat.oak);
    shop.lay('rail',0,y+.332,1.141,3.899,.139,.186,p.wood,mat.oak);
    shop.lay('rail',0,y+1.828,1.196,3.918,.159,.229,p.ebony,mat.inkwood);
    for(let i=-1;i<=1;i++){
      guishiWindow(work,shop,1.153*i,y+1.06,1.185,1.013,1.184,2,
        i===-1||i===1&&y<5?1:2,1);
    }
    guishiWindow(work,side,0,y+1.031,1.904,1.707,1.085,3,1,1);
    for(let j=-5;j<=5;j++){
      const u=j*.315;
      shop.lay('stile',u,y+.229,1.121,.297,.233,.061,j%3?p.wood:p.teak,mat.oak);
    }
  }
  // A cut bamboo blind is rolled up over one half of the upper display.
  for(let i=0;i<11;i++){
    shop.lay('rail',-1.153,8.118-i*.054,1.348,1.054,.05,.043,
      i%3?p.teak:p.elm,mat.bamboo);
  }
  for(const s of sides){
    shop.lay('stile',-1.153+s*.346,7.838,1.377,.028,.813,.023,rope,mat.cord);
  }
  roundBeam(shop.at(-1.736,7.52,1.349),shop.at(-.579,7.52,1.349),.078,p.teak,mat.bamboo,'pole');
  shop.lay('rail',0,8.485,.124,4.211,.206,2.941,p.wood,mat.oak);
  xuanduRoof(work,'gsTrainLights',-20.636,8.578,-29.997,-.12,4.927,3.967,.739,.317,
    {grade:1,trim:0x736144,colour:0x435857,finials:3});
  for(const u of [-1.821,1.821]){
    shop.lay('rail',u,8.329,1.477,.121,.137,.986,p.wood,mat.oak);
    guishiLantern(work,...shop.at(u,7.678,1.833),.396,.554,.368,u<0?0xc49658:p.red);
  }
  // An iron shop arm carries the changeable paper insert marked 灯.
  shop.lay('rail',-2.057,7.36,1.073,1.099,.086,.125,p.ebony,mat.inkwood);
  bar(shop.at(-1.772,6.982,1.073),shop.at(-2.199,7.358,1.073),.071,p.teak);
  for(const s of sides){
    shop.lay('pin',-2.314+s*.224,7.086,1.077,.028,.496,.028,p.iron,mat.iron);
    shop.lay('stile',-2.314+s*.319,6.508,1.077,.051,.837,.109,old,mat.bronze);
    shop.lay('rail',-2.314,6.511+s*.402,1.077,.719,.068,.142,p.ebony,mat.inkwood);
  }
  shop.lay('plate',-2.314,6.508,1.077,.638,.781,.079,p.pale,mat.rice);
  shop.lay('panel',-2.314,6.508,1.121,.54,.589,1,p.pale,mat.script+15);
  carving.finish();
}
