// The survey's two seats are fixed. All running gear shares the same camber.
// Local u runs towards the lookout, d towards the open side of the shaft.
function guishiTram(work){
  const {T,geo,mat:m,sides,put,roundBeam,surfaceGeometry}=work;
  const {PI,abs,sin,cos,min,max,sqrt}=Math;
  const {x,y,z,span}=guishiPlan.lift,p=guishiPaint,yaw=PI/2;
  const {at,lay}=courtBay(work,x,z,yaw);
  const carving=courtCasting(work,'gsTramCast');
  const shapes=new Map();
  const rod=(a,b,r,c=p.iron,k=m.iron,id='pole')=>roundBeam(at(...a),at(...b),r,c,k,id);
  const pin=(u,v,d,r,h,c=p.brass,k=m.bronze,id='pin')=>lay(id,u,v,d,2*r,h,2*r,c,k,0,yaw);
  const bar=(u,v,d,w,h,b,c=p.wood,k=m.oak,angle=0)=>
    lay(w>2*h?'rail':h>2*w?'stile':'plate',u,v,d,w,h,b,c,k,angle);
  const seatA=z-3,seatB=z+34.44;
  function railY(u){
    const t=(2*u-seatA-seatB)/(seatB-seatA);
    return 20.28-.097*cos(.5*PI*t)+.232*sin(PI*t);
  }

  // Closed sections. Walking along u, the rim winds counterclockwise in
  // (depth, height). End grain has its own normals, even on the concave eaves.
  function skin(c,k,rows,circular=false){
    const key='gsTram'+k+'_'+c.toString(16);
    if(!shapes.has(key))shapes.set(key,{xyz:[],uv:[],idx:[],c,k});
    const {xyz,uv,idx}=shapes.get(key),n=rows[0].length;
    for(const [i,row] of rows.entries()){
      const start=xyz.length/3;
      for(let j=0;j<n;j++){
        xyz.push(...row[j]);uv.push(j/n,i/(rows.length-1));
        if(i){
          const a=start+j,b=start+(j+1)%n;
          idx.push(a-n,a,b,a-n,b,b-n);
        }
      }
    }
    for(const side of sides){
      const row=side<0?rows[0]:rows[rows.length-1],start=xyz.length/3;
      const outline=row.map(([u,v,d],j)=>{
        xyz.push(u,v,d);
        const q=circular?new T.Vector2(cos(j*2*PI/n),sin(j*2*PI/n)):new T.Vector2(d,v);
        uv.push(q.x,q.y);
        return q;
      });
      for(const [a,b,e] of T.ShapeUtils.triangulateShape(outline,[])){
        if(side<0)idx.push(start+a,start+b,start+e);
        else idx.push(start+a,start+e,start+b);
      }
    }
  }
  function loft(a,b,count,section,c,k,inset=0){
    const rows=[];
    for(let i=0;i<=count;i++){
      const u=a+inset+(b-a-2*inset)*i/count;
      rows.push(section(u,(u-a)/(b-a)).map(([d,v])=>[u,v,d]));
    }
    skin(c,k,rows);
  }
  function pipe(points,r,c,k,steps=24,n=8){
    const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
    const {normals,binormals}=path.computeFrenetFrames(steps,false);
    skin(c,k,path.getSpacedPoints(steps).map((a,i)=>
      Array.from({length:n},(_,j)=>{
        const angle=2*PI*j/n;
        return a.clone().addScaledVector(normals[i],r*cos(angle))
          .addScaledVector(binormals[i],-r*sin(angle)).toArray();
      })),true);
  }
  function mould(d,v,r,h){
    const a=.172*min(r,h);
    return [[d+r,v+h-a],[d+r-a,v+h],[d-r+a,v+h],[d-r,v+h-a],
      [d-r,v-h+a],[d-r+a,v-h],[d+r-a,v-h],[d+r,v-h+a]];
  }

  // Laminated girder, with two iron tyres above a pair of replaceable shoes.
  // Leave the sockets proud of the timber at the two stone bearings.
  function track(){
    const a=seatA-.27,b=seatB+.27;
    for(const [d,h,r,l,col,k,step] of [[0,0,.423,.203,p.ebony,m.inkwood,0],
      [0,-.222,.563,.064,p.wood,m.ironwood,.011],[0,.205,.706,.069,p.iron,m.iron,.023]]){
      loft(a,b,64,u=>mould(d,railY(u)+h,r,l),col,k,step);
    }
    for(const s of sides){
      loft(a,b,64,u=>mould(.529*s,railY(u)+.299,.106,.039),p.slate,m.iron,.048);
      loft(a,b,64,u=>mould(.427*s,railY(u)-.092,.027,.038),p.copper,m.copper,.082);
      loft(a,b,64,u=>mould(.562*s,railY(u)-.246,.027,.018),p.brass,m.bronze,.067);
    }
    for(let i=0;i<=18;i++){
      const u=seatA+(seatB-seatA)*i/18,h=railY(u),seat=i===0||i===18;
      const roll=Math.atan2(railY(u+.02)-railY(u-.02),.04);
      bar(u,h-.05,0,seat?.558:.144,.524,1.016,p.iron,m.iron,roll);
      bar(u,h-.282,0,seat?.608:.191,.105,1.241,seat?p.copper:p.iron,m.bronze,roll);
      for(const s of sides){
        pin(u,h,s*.519,.059,.067,i%4?p.brass:p.patina,m.bronze);
        if(i%3===0){
          bar(u,h-.006,s*.547,.326,.151,.041,p.copper,m.copper,roll);
          for(const j of sides)pin(u+j*.108,h+j*roll*.108,s*.572,.034,.036);
        }
      }
    }
  }

  // The wheel's tyre is an annulus with the back lip and drum bore modelled.
  // Its axle is common to both cheeks, while the central drum winds the brake.
  work.turned('gsTramTyre',[[.369,-.393],[.425,-.473],[.471,-.473],[.5,-.344],
    [.5,.31],[.478,.482],[.421,.482],[.369,.409],[.369,-.393]],26);
  geo.gsTramTyre.normalizeNormals();
  // Fit the ferrule to the narrow cord below each shade. Shared profiles
  // are left intact for the lanterns farther down the street.
  work.turned('gsTramFerrule',[[.143,-.07],[.346,-.079],[.457,-.052],
    [.449,.061],[.409,.08],[.149,.068],[.143,-.07]],18);
  geo.gsTramFerrule.normalizeNormals();
  const lampKit={...work,put:(shape,...args)=>put(shape==='gsBuckle'?'gsTramFerrule':shape,...args)};
  function wheel(u,v,d,r,thick,side,phase){
    const face=d+side*thick*.466;
    lay('gsTramTyre',u,v,d,2*r,thick,2*r,p.iron,m.iron,0,yaw);
    for(let i=0;i<8;i++){
      const a=phase+i*PI/4;
      bar(u+.526*r*cos(a),v+.526*r*sin(a),d,.607*r,.143*r,thick*.471,p.teak,m.oak,a);
    }
    pin(u,v,d,.31*r,thick*1.22,p.copper,m.copper,'pole');
    pin(u,v,face+side*.014,.172*r,.095,p.brass,m.bronze,'pole');
    lay('gsLoop',u,v,face,1.744*r,1.744*r,.402*r,p.brass,m.bronze);
    for(let i=0;i<8;i++){
      const angle=phase+i*.25*PI;
      pin(u+.85*r*cos(angle),v+.85*r*sin(angle),face+side*.009,.046*r,.045,p.gold);
    }
  }
  function trolley(u,roof,r,dir){
    const h=railY(u)+.338+r,foot=roof+.067;
    pin(u,h,0,.097,2.312,p.iron,m.iron,'gsAxle');
    pin(u,h,0,r*.687,.678,p.wood,m.oak,'gsAxle');
    for(let j=-3;j<=3;j++)pin(u,h,j*.083,.725*r,.068,p.teak,m.cord,'pole');
    bar(u,foot,0,1.046,.205,1.862,p.iron,m.iron);
    bar(u,foot+.112,0,.707,.087,1.642,p.copper,m.copper);
    for(const s of sides){
      wheel(u,h,s*.529,r,.261,s,.24*dir);
      const d=s*.857;
      const heel=foot+.122;
      bar(u,h,d,.389,.39,.166,p.iron,m.iron,PI*.25);
      pin(u,h,s*1.002,.154,.144,p.copper,m.copper,'gsAxle');
      pin(u,h,s*1.128,.104,.119,p.brass,m.bronze);
      // A fork carries the axle above the running face. Both lower toes
      // turn in to meet the deck plate without passing through the rail.
      for(const j of sides){
        const toe=dir*.14+j*.276;
        carving.leaf([[u+toe,heel-.103,d,.124,.092],[u+j*.13,heel+.336,d,.094,.084],
          [u+j*.104,h-.252,d,.074,.069],[u+j*.125,h,d,.103,.071]],
          p.iron,m.iron,s>0?[[.02,.016,p.brass,m.bronze]]:[],3);
        pin(u+toe,heel,d,.075,.216);
      }
      rod([u,heel,d],[u+dir*.87,railY(u)-.253,d],.037,p.copper,m.copper);
      bar(u+dir*.87,railY(u)-.253,s*.702,.178,.163,.411,p.iron,m.iron);
      pin(u+dir*.87,railY(u)-.253,d,.057,.154,p.brass);
    }
  }

  // A high equalising arm on the longer car and separate spring cheeks
  // on the shorter one leave the gap between the roofs open to the shaft.
  function brakeGear(){
    const a=-8.094,b=-3.538;
    for(const s of sides){
      const d=s*.967;
      const arm=[[a,railY(a)+.673,d,.083,.061],[a+.691,railY(a)+.926,d,.088,.05],
        [a+2.31,railY(a+2.31)+.89,d,.041,.046],
        [b-.711,railY(b)+.941,d,.074,.057],[b,railY(b)+.769,d,.101,.063]];
      carving.leaf(arm,p.copper,m.copper,[[0,.013,p.brass,m.bronze]],6);
      pipe([[a,railY(a)+.674,d],[a+.346,railY(a)+.116,d],
        [a+1.106,railY(a)-.064,d],[b-.811,railY(b)-.031,d],
        [b-.291,railY(b)+.227,d],[b,railY(b)+.769,d]],.031,p.teak,m.cord,28);
      for(const [u,dir] of [[1.617,1],[6.369,-1]]){
        const h=railY(u),l=y+1.469;
        carving.leaf([[u,l,d,.089,.073],[u+dir*.479,l+.22,d,.084,.043],
          [u+dir*.723,h-.066,d,.039,.037],[u+dir*.598,h+.278,d,.061,.046],
          [u+dir*.441,h+.201,d,.018,.02]],p.copper,m.copper,[[.06,.012,p.brass,m.bronze]],5);
        rod([u+dir*.671,h+.155,d],[u,h+.474,d],.036,p.iron,m.iron);
        pin(u+dir*.599,h+.221,d,.087,.177,p.patina,m.verdigris,'pole');
        pin(u+dir*.599,h+.221,d+s*.087,.049,.043);
      }
    }
  }

  // Fine copper seams cross the arched staves. The lookout narrows in plan,
  // so its ridge, soffit and both eaves are all sampled on the same form.
  function canopy(a,b,v,bow=false){
    const span=b-a,segments=bow?16:32;
    function frame(t){
      const f=bow?t**3:max(0,(abs(2*t-1)-.68)/.32)**3;
      return [v+1+.201*f,bow?1.433-.632*t**1.57:1.602-.11*f];
    }
    function crown(q){
      return .408*(1-q*q)*(.814+.186*cos(q*PI));
    }
    loft(a,b,segments,(u,t)=>{
      const [h,r]=frame(t),section=[];
      for(let j=12;j>=-12;j--)section.push([r*j/12,h+crown(j/12)]);
      for(let j=-12;j<=12;j+=2)section.push([r*j/12,h+crown(j/12)-.108]);
      return section;
    },p.green,m.shingle);
    for(const s of sides){
      for(const [w,h,l,c,k,step] of [[.048,.081,-.067,p.ebony,m.inkwood,.013],
        [.057,.018,-.015,p.copper,m.copper,.025],[.041,.016,-.143,p.brass,m.bronze,.041]]){
        loft(a,b,segments,(u,t)=>{
          const [e,r]=frame(t);
          return mould(s*r,e+l,w,h);
        },c,k,step);
      }
    }
    loft(a,b,segments,(u,t)=>mould(0,frame(t)[0]+crown(0)+.023,bow?.089:.098,.061),p.iron,m.bronze,.031);
    const count=Math.ceil(span/.94);
    for(let i=0;i<=count;i++){
      const t=i/count,[e,r]=frame(t),end=i===0||i===count;
      const u=a+.027+t*(span-.054),edge=[];
      for(let j=-6;j<=6;j++)edge.push([u,e+crown(j/6)+(end?-.014:.003),j*r/6]);
      pipe(edge,end?.056:.021,end?p.brass:p.patina,end?m.bronze:m.verdigris,20,7);
      for(const s of sides){
        pin(u,e-.066,s*(r+.049),.039,.042,i%4?p.copper:p.gold);
        if(end){
          const j=i===0?-1:1;
          carving.leaf([[u-j*.722,e-.236,s*(r+.141),.044,.037],
            [u-j*.34,e-.143,s*(r+.103),.089,.061],
            [u,e-.042,s*(r+.024),.075,.048],
            [u+j*.088,e+.119,s*(r+.033),.009,.011]],p.copper,m.copper,
            [[0,.013,p.gold]],4);
        }
      }
    }
  }

  // The curved keel and the rebated strakes carry on beneath the watch cabin.
  function bilge(a,b,v,bow=false){
    const f=v-1.11;
    const offsets=t=>{
      const lift=bow?t**2:max(0,(abs(2*t-1)-.55)/.45)**2;
      return [f-.07+(bow?.167:.057)*lift,bow?1.184-.612*lift:1.362-.169*lift];
    };
    loft(a,b,26,(u,t)=>{
      const [h,r]=offsets(t);
      return [[r,h],[.962*r,h+.034],[-.962*r,h+.034],[-r,h],[-.943*r,h-.178],
        [-.8*r,h-.319],[-.54*r,h-.394],[0,h-.441],[.54*r,h-.394],
        [.8*r,h-.319],[.943*r,h-.178]];
    },p.ebony,m.ironwood);
    for(const s of sides){
      for(const [scale,shift,r,h,c,k,step] of [[1,-.059,.063,.071,p.teak,m.oak,.009],
        [1.029,-.021,.034,.02,p.brass,m.bronze,.019],[.901,-.227,.061,.041,p.copper,m.copper,.031],
        [.623,-.377,.094,.044,p.wood,m.oak,.045]]){
        loft(a,b,26,(u,t)=>{
          const [y,d]=offsets(t);
          return mould(s*d*scale,y+shift,r,h);
        },c,k,step);
      }
      if(!bow)bar((a+b)*.5,f-.499,s*.361,b-a-.736,.153,.177,p.wood,m.oak);
    }
    const n=Math.ceil((b-a)/1.247);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=a+t*(b-a),[h,r]=offsets(t);
      pipe([[u,h-.035,-r],[u,h-.202,-.921*r],[u,h-.376,-.687*r],
        [u,h-.445,0],[u,h-.376,.687*r],[u,h-.202,.921*r],[u,h-.035,r]],
        .039,p.iron,m.iron,16,7);
      for(const s of sides){
        pin(u,h-.065,s*(r+.064),.049,.045,i===1?p.patina:p.brass);
        if(!bow){
          bar(u,h-.369,s*.836,.123,.238,.149,p.wood,m.oak);
          bar(u,h-.459,s*.669,.112,.111,.619,p.iron,m.iron);
        }
      }
    }
  }

  // Top-hung screens. The bars, paper and operating stays all turn about
  // the same pin. An open screen leaves an unobstructed view of the table.
  function screen(u,v,s,w,angle,tint){
    const a=-s*angle;
    const panel=(name,q,l,b,h,d,out,c,k)=>{
      lay(name,u+q,v+.495-l*cos(a)+out*sin(angle),
        s*(1.243+l*sin(angle)+out*cos(angle)),b,h,d,c,k,0,a);
    };
    panel('box',0,.493,w-.021,.947,.026,0,tint,m.window);
    for(const j of sides){
      panel('stile',j*(.5*w-.024),.495,.047,.99,.072,.022,p.teak,m.oak);
      panel('rail',0,.493+j*.459,w,.054,.084,.026,p.wood,m.oak);
      panel('rail',0,.493+j*.326,w-.062,.031,.042,.032,p.wood,m.oak);
      const q=j*(.5*w-.104);
      rod([u+q-.067,v+.496,s*1.293],[u+q+.067,v+.496,s*1.293],.035,p.brass,m.bronze,'pin');
      if(angle){
        rod([u+q,v-.418,s*1.28],[u+q,v+.495-.848*cos(a),s*(1.243+.848*sin(angle))],
          .018,p.copper,m.copper,'pin');
      }
    }
    const lites=Math.max(3,Math.round(w/.342));
    for(let i=1;i<lites;i++){
      const q=(i/lites-.5)*(w-.057);
      panel('stile',q,.486,.023,.936,.033,.02,p.ebony,m.inkwood);
      if(i%2)panel('plate',q,.166,.081,.044,.031,.051,p.brass,m.bronze);
    }
  }

  // The pleats gather at the brass hem and pull back from the sill.
  function drape(u,v,s,w,col){
    const high=v+.564,d=s*1.142;
    const pleat=t=>d+s*(.039*sin(8*PI*t)+.019*sin(14*PI*t));
    loft(u-w/2,u+w/2,36,(q,t)=>{
      const edge=pleat(t),low=v-.47+.082*t+.024*cos(6*PI*t);
      return [[edge+.011,high],[edge-.011,high],[edge-.008,low],[edge+.008,low]];
    },col,m.linen);
    rod([u-w*.5-.043,v-.41,d],[u+w*.5+.043,v-.368,d],.036,p.brass,m.bronze);
  }

  function table(u,v,s){
    const f=v-1.11;
    bar(u,f+.73,s*.755,.713,.079,.593,p.elm);
    bar(u,f+.365,s*.755,.101,.72,.24,p.wood);
    bar(u,f+.069,s*.755,.561,.139,.349,p.ebony);
    for(const j of sides){
      const center=u+j*.654;
      bar(center,f+.468,s*.693,.477,.094,.518,p.teak);
      bar(center,f+.526,s*.693,.409,.064,.466,p.green,m.cloth);
      for(const t of sides){
        bar(center+t*.153,f+.218,s*.693,.071,.449,.404,p.wood);
        bar(center+j*.213,f+.752,s*.693+t*.194,.065,.654,.059,p.wood);
      }
      bar(center+j*.223,f+1.04,s*.693,.081,.138,.503,p.teak);
      lay('cap',u+j*.193,f+.819,s*.711,.094,.113,.094,p.china,m.crackle,0,PI);
    }
    lay('gsAxle',u,f+.818,s*.876,.162,.133,.162,p.celadon,m.crackle);
    lay('cap',u,f+.906,s*.876,.151,.053,.151,p.celadon,m.crackle);
    lay('bead',u,f+.942,s*.876,.054,.047,.054,p.brass,m.bronze);
  }

  function doors(u,v,sign){
    const f=v-1.11;
    const trim=(d,h,w,b,l,c,k)=>put(w>h?'rail':'stile',...at(u+sign*l,f+b,d),w,h,.074,c,k,0);
    for(const j of sides){
      trim(j*.828,1.99,.688,.979,0,p.wood,m.ironwood);
      trim(j*.468,2.073,.107,1.014,.042,p.teak,m.oak);
      trim(j*.219,.746,.441,.362,.008,p.ebony,m.inkwood);
      trim(j*.217,1.053,.428,1.234,.002,p.pale,m.rice);
      for(let i=0;i<3;i++)trim(j*(.049+i*.132),1.061,.026,1.236,.051,p.wood,m.oak);
      trim(j*.235,.242,.446,1.874,.009,p.wood,m.oak);
      trim(j*.111,.214,.033,.851,.103,p.brass,m.bronze);
    }
    for(const b of [.716,1.597,1.751])trim(0,.068,.957,b,.078,p.teak,m.oak);
  }

  function lamp(u,v,s){
    const d=s*1.622;
    bar(u,v+.698,s*1.455,.116,.108,.697,p.wood);
    for(const j of sides){
      // Bent bamboo ribs settle into the turned lips of the shade.
      const q=u+j*.108;
      pipe([[q,v-.024,d],[u+j*.146,v+.062,d+s*.04],[u+j*.161,v+.209,d+s*.047],
        [u+j*.144,v+.374,d+s*.038],[q,v+.452,d]],.011,p.wood,m.bamboo,14,6);
    }
    rod([u,v+.414,s*1.259],[u,v+.716,d],.027,p.copper,m.copper);
    guishiLantern(lampKit,...at(u,v+.211,d),.332,.482,.259,p.light);
  }

  // Copper staples only occur over the split boards. A short scarf of
  // newer wood breaks the continuous sill on the repaired side.
  function mend(u,v,s){
    bar(u,v-.537,s*1.351,.524,.071,.032,p.elm,m.oak,.009);
    for(const j of sides){
      const a=u+j*.169;
      bar(a,v-.539,s*1.373,.056,.127,.019,p.copper,m.copper,-j*.138);
      for(const h of [-.575,-.508])pin(a,v+h,s*1.385,.012,.018,p.brass);
    }
    const d=s*1.352;
    carving.leaf([[u-.323,v-.78,d,.003,.006],[u-.175,v-.798,d,.007,.006],
      [u-.121,v-.791,d,.005,.006],[u-.036,v-.811,d,.001,.003]],p.ebony,m.inkwood,[],2);
  }

  function cabin(a,b,v,short){
    const mid=.5*(a+b),span=b-a,f=v-1.11;
    const piers=short?[a+.31,a+1.61,a+4.005,a+5.774,b-.307]:
      [a+.342,a+1.817,a+3.546,a+5.742,a+7.61,b-.367];
    canopy(a,b,v);
    bilge(a+.072,b-.054,v);
    bar(mid,f-.037,0,span-.36,.1,2.532,p.teak);
    bar(mid,v+.936,0,span-.359,.131,2.512,p.ebony,m.inkwood);
    for(const s of sides){
      const d=s*1.235;
      bar(mid,v-.798,d,span-.459,.582,.126,p.wood,m.ironwood);
      bar(mid,v-.534,d,span-.332,.103,.228,p.teak);
      bar(mid,v-.592,s*1.339,span-.405,.028,.058,p.brass,m.bronze);
      bar(mid,v+.697,d,span-.361,.387,.132,p.ebony,m.inkwood);
      bar(mid,v+.531,d,span-.299,.102,.248,p.teak);
      bar(mid,v+.806,s*1.317,span-.379,.077,.139,p.green,m.jade);
      bar(mid,v+.763,s*1.351,span-.408,.027,.063,p.brass,m.bronze);
      for(const [i,u] of piers.entries()){
        const end=i===0||i===piers.length-1;
        bar(u,v-.061,d,end?.205:.13,2.191,.182,p.wood);
        bar(u,v+.867,s*1.337,.236,.137,.485,p.teak);
        bar(u,v+.863,s*1.581,.143,.097,.034,p.brass,m.bronze);
        bar(u,v-.867,s*1.321,end?.228:.158,.509,.105,p.iron,m.iron);
        for(const h of [-.68,-1.052])pin(u,v+h,s*1.382,.039,.037);
        if(end){
          bar(u,v+.008,s*1.339,.086,1.871,.052,p.copper,m.copper);
          pin(u,v+.385,s*1.366,.035,.033);
        }
      }
      for(let i=1;i<piers.length;i++){
        const u=(piers[i]+piers[i-1])/2,w=piers[i]-piers[i-1]-.137;
        const open=s>0?i===(short?2:3):i===(short?3:2);
        screen(u,v,s,w,open?(s>0?1.028:.753):0,
          [0xffd390,0xfbc37d,0xffd187,0xf2bc78,0xffd386][(i+(short?2:0)+(s<0?1:0))%5]);
        if(open){
          table(u,v,s);
          drape(u-w*.37,v,s,w*.251,short?p.red:p.green);
        }
        bar(u,v-.829,s*1.305,w-.132,.344,.046,i%2?p.teak:p.wood,m.oak);
        bar(u,v-.837,s*1.331,w-.228,.244,.041,i%3?p.wood:p.ebony,m.ironwood);
        bar(u,v-.843,s*1.355,.129,.129,.037,p.patina,m.verdigris,PI/4);
        pin(u,v-.843,s*1.377,.034,.027);
        if(i===1||i===piers.length-1){
          const j=i===1?-1:1;
          carving.leaf([[u+j*(w*.5-.043),v-.594,s*1.357,.042,.021],
            [u+j*.29,v-.699,s*1.358,.063,.034],[u+j*.111,v-.817,s*1.361,.017,.021]],
            p.copper,m.copper,[],3);
        }
      }
      mend(short?piers[2]+.627:piers[1]+.656,v,s);
      lamp(short?piers[1]:piers[0],v,s);
      if(s>0)lamp(piers[piers.length-1],v,s);
      doors(s<0?piers[0]:piers[piers.length-1],v,s);
    }
    for(const u of piers)bar(u,v+.902,0,.138,.138,2.72,p.teak);
  }

  function prow(a,b,v){
    canopy(a-.062,b,v,true);
    bilge(a-.121,b,v,true);
    const f=v-1.11;
    const edge=t=>1.15-.57*t*t;
    const deck=u=>(u-a)/(b-a);
    loft(a-.13,b-.042,16,(u,t)=>mould(0,f+.061*t,edge(t),.082),p.teak,m.oak);
    for(const s of sides){
      const path=(t,off)=>[a+t*(b-a),f+off+.138*t*t,s*edge(t)];
      for(const h of [.178,.483,.593,1.674,1.786]){
        const line=Array.from({length:6},(_,j)=>path(j/5,h));
        pipe(line,h===.483?.031:.053,h===.483?p.brass:p.wood,h===.483?m.bronze:m.oak,18,8);
      }
      for(const t of [.084,.471,.822,.956]){
        const base=path(t,.037),top=path(t,2.117);
        top[0]+=.116;
        rod(base,top,t===.956?.083:.064,p.teak,m.oak,'pole');
        for(const h of [.223,1.731])pin(base[0]+.057*h,base[1]+h,s*(edge(t)+.045),.065,.077);
      }
      for(let j=1;j<=9;j++)rod(path(j/10,.121),path(j/10,.525),.021,p.copper,m.copper,'pin');
      const u=a+.677,r=deck(u);
      put('plate',...at(u,v+.071,s*(edge(r)-.04)),.907,1.041,.051,p.pale,m.rice,
        yaw+s*Math.atan(1.14*r/(b-a)));
      bar(u,v-.213,s*1.143,.073,1.39,.068,p.wood,m.oak);
      rod([b-.249,f+.216,s*.733],[b-.278,v+.828,s*.189],.029,p.brass,m.bronze);
      carving.leaf([[b-1.051,f-.421,s*1.021,.067,.048],[b-.456,f-.218,s*.894,.113,.057],
        [b-.099,f+.024,s*.682,.064,.043],[b+.079,f+.219,s*.596,.014,.013]],
        p.copper,m.copper,[[.048,.013,p.gold]],5);
    }
    for(const h of [.319,.721,1.908,2.187])bar(b-.089,f+h,0,.117,.103,1.414,p.teak);
    bar(b-.247,v-.217,0,.302,.163,1.156,p.wood,m.oak);
    bar(b-.367,f+.416,0,.206,.789,.823,p.wood);
    guishiLantern(lampKit,...at(b-.09,v+.241,0),.357,.441,.315,p.light);
  }

  // Twin cheeks under the floor, with hanging axles, crank pins and basket
  // rails. The sheet metal strapping follows the hull instead of a flat box.
  function windlass(u,v,r,dir){
    const h=v-1.878;
    pin(u,h,0,.113,2.433,p.iron,m.iron,'pole');
    pin(u,h,0,.228,1.309,p.copper,m.copper,'gsAxle');
    for(let i=0;i<13;i++)pin(u,h,(i-6)*.087,.249,.077,p.teak,m.cord,'pole');
    for(const s of sides){
      const d=.763*s;
      bar(u,h+.226,d,1.132,.491,.213,p.wood,m.ironwood);
      bar(u,h+.426,s*.788,1.369,.117,.532,p.copper,m.copper);
      for(const i of sides){
        bar(u+.446*i,h+.363,d,.097,.621,.256,p.iron,m.iron,i*.18);
        pin(u+.476*i,h+.162,s*.872,.036,.053);
      }
      wheel(u,h,s*1.023,r,.172,s,.613*dir);
      pin(u,h,s*1.201,.099,.098,p.copper,m.copper);
      bar(u+.117*dir,h-.087,s*1.247,.393,.101,.063,p.iron,m.iron,-.641*dir);
      pin(u+.25*dir,h-.192,s*1.285,.039,.127,p.teak,m.oak);
    }
  }

  function hold(u,v,length){
    const h=v-2.057;
    for(const s of sides){
      bar(u,h,s*.682,length,.097,.152,p.wood,m.oak);
      bar(u,h+.232,s*.706,length+.127,.076,.085,p.teak);
      bar(u+s*(length*.5-.079),h,0,.098,.126,1.608,p.teak);
      for(const t of sides){
        const q=u+t*(length*.5-.119);
        bar(q,h+.415,s*.727,.091,.923,.113,p.iron,m.iron);
        pin(q,h+.223,s*.784,.051,.035);
        rod([q,h+.387,s*.727],[q+t*.364,h+.824,s*.786],.037,p.copper,m.copper);
      }
    }
    for(let j=-2;j<=2;j++)bar(u,h+.026,j*.247,length-.072,.064,.233,p.ebony,m.inkwood);
    for(let j=0;j<3;j++){
      const q=u+(j-1)*length*.312,w=.274*length,k=.319+(j%2)*.077;
      bar(q,h+.047+k*.5,.014,w,k,1.082,j===1?p.teak:p.wood,j===1?m.wicker:m.leather);
      for(const s of sides){
        bar(q+s*.301*w,h+.047+k*.5,.017,.068,k+.021,1.111,p.ebony,m.leather);
        bar(q+s*.301*w,h+.279,.578,.096,.073,.028,p.brass,m.bronze);
      }
    }
  }

  // Distinct lines for the traction rope, the equaliser and the loose end.
  // Belay each line with three crossing turns where it enters the fairlead.
  function line(a,b,drop,r,c,k){
    const pts=[];
    for(let i=0;i<=6;i++){
      const t=i/6;
      pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*drop*t*(1-t),
        a[2]+(b[2]-a[2])*t+.073*sin(PI*t)]);
    }
    pipe(pts,r,c,k,36,9);
    for(const [u,v,d] of [a,b]){
      bar(u,v+.123,d,.136,.389,.132,p.iron,m.iron);
      pin(u,v,d,.092,.211,p.copper,m.copper,'pole');
      for(let i=-1;i<=1;i++)lay('gsLoop',u,v+i*.026,d+.062,.167,.112,.129,p.teak,m.cord,.383*i);
    }
  }

  function pennant(u,h,d,w,len,col){
    const low=t=>h-len+.073*sin(4*t)+.035*cos(7*t)+.131*max(0,1-7*abs(t-.501));
    const wave=(t,r)=>d+.063*r*sin(9*t+2*r)+.112*r*r*sin(4*r+t);
    function cloth(t,a,b){
      const edge=(q,j)=>[wave(t,q)+j*.009,h+q*(low(t)-h)];
      const contour=[];
      for(let i=0;i<=8;i++)contour.push(edge(a+(b-a)*i/8,-1));
      for(let i=8;i>=0;i--)contour.push(edge(a+(b-a)*i/8,1));
      return contour;
    }
    loft(u-w*.5,u+w*.5,19,(q,t)=>cloth(t,0,1),col,m.cloth);
    for(const ratio of [.197,.881]){
      const points=Array.from({length:17},(_,j)=>{
        const t=j/16;
        return [u+w*(t-.5),h+ratio*(low(t)-h),wave(t,ratio)+.011];
      });
      pipe(points,.012,p.brass,m.stitch,24,6);
    }
    rod([u-w*.5-.091,h,d],[u+w*.5+.091,h,d],.037,p.wood,m.oak);
    for(const s of sides)rod([u+s*.437*w,h,d],[u+s*.313*w,h+.352,d],.023,p.copper,m.copper);
  }

  const tail=-span*.5,bow=span*.5,main=y-.281,fore=y-.091;
  track();
  cabin(tail,-.72,main,false);
  cabin(.12,7.36,fore,true);
  prow(7.36,bow,fore+.259);
  for(const [u,h,r,j] of [[-8.094,main,.33,1],[-3.538,main,.432,-1],
    [1.617,fore,.372,1],[6.369,fore,.298,-1]]){
    trolley(u,h+1.414,r,j);
  }
  brakeGear();
  windlass(-2.611,main,.456,-1);
  windlass(4.086,fore,.397,1);
  hold(-6.451,main,3.546);
  hold(5.996,fore,1.929);
  // A pair of forked drawbars and a pinned step join the two passenger decks.
  bar(-.31,y-1.34,0,1.932,.131,1.144,p.teak,m.oak,.1);
  for(const s of sides){
    bar(-.321,y-1.534,s*.786,1.815,.156,.186,p.iron,m.iron,.108);
    bar(-.367,y-1.572,s*.786,.531,.217,.254,p.copper,m.copper,.108);
    pin(-.325,y-1.563,s*.918,.083,.061);
    for(const t of sides){
      bar(-.324+.554*t,y-1.462+t*.063,s*.816,.146,.436,.229,p.iron,m.iron);
    }
    pipe([[-1.132,main+.163,s*.895],[-.784,main+.054,s*.895],[-.309,main-.057,s*.896],
      [.071,fore+.041,s*.893],[.478,fore+.163,s*.894]],.028,p.teak,m.cord,16);
  }
  line([-2.523,main-2.056,.474],[1.113,fore-1.526,.481],.631,.065,p.iron,m.iron);
  line([2.314,fore-1.593,.948],[8.627,fore-1.223,.738],1.412,.041,p.teak,m.cord);
  line([-8.077,main-2.012,-.638],[-3.052,main-1.764,-.638],.447,.05,p.copper,m.copper);
  line([-2.366,main-1.986,-.58],[4.245,fore-1.928,-.582],.93,.032,p.wood,m.cord);
  pennant(.816,fore-1.744,1.021,.532,1.461,p.green);
  pennant(1.628,fore-1.763,1.041,.394,1.075,p.red);

  carving.finish(x,0,z,yaw);
  for(const [name,{xyz,uv,idx,c,k}] of shapes){
    geo[name]=surfaceGeometry(xyz,uv,idx);
    lay(name,0,0,0,1,1,1,c,k);
  }
}
