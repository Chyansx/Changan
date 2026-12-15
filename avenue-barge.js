// A processional pavilion borne over the avenue. The two ends share one
// station curve, so the deck, chasing and bronze feather roots stay in
// register even at the strongly turned-up stem and stern.
function buildFestivalBarge(work){
  const {barge}=CHANGAN;
  const {sin,cos,abs,PI}=Math;
  const {put,box,beam,halo,sides,wood,brass,red,wine,timber,gold,ink}=work;
  const deck=9.86,bronze=0xa0683e,jade=0x204347;
  function station(a,r,y){
    const c=cos(a),t=r*c;
    return [r*5.68*sin(a)*(1+.374*c*c),deck+y+1.743*t**4,barge+14*t];
  }
  const section=[[0,0],[.42,.023],[.568,.072],[.638,.147],[.63,.192],
    [.727,.218],[.767,.267],[.947,.713],[.991,.749],[.994,.804],
    [.967,.833],[.972,.936],[1.008,.949],[1.008,.994],[.952,1],
    [.775,1.22],[.563,1.45],[.312,1.7],[0,2]];
  const rows=section.length-1;
  work.patch('festivalHull',96,rows,(u,v)=>{
    const [r,h]=section[Math.round(v*rows)];
    const [x,y,z]=station(2*PI*u,r,3.86*Math.min(0,h-1));
    return [x,y,z-barge,u,h];
  });
  put('festivalHull',0,0,barge,1,1,1,0x64252d,85);
  festivalFigurehead(work,barge,station);

  // A rolled gunwale and narrow, chased seams run right round the hull.
  // Each band uses the rake of the adjacent plank, not a horizontal ellipse.
  for(const [name,r,y,w,c] of [['bargeLip',1.009,-.122,.071,bronze],
      ['bargeWale',.995,-.846,.054,gold],['bargeKeel',.726,-3.029,.051,bronze]]){
    work.patch(name,96,8,(u,t)=>{
      const a=2*PI*u,b=2*PI*t;
      const [x,h,z]=station(a,r,y),lateral=w*cos(b);
      return [x+lateral*sin(a),h+w*sin(b),z-barge+lateral*cos(a),u,t];
    });
    put(name,0,0,barge,1,1,1,c,86);
  }
  // Bow lamp brackets bend back over their shade. They rotate with the
  // tangent of the rail. The section narrows towards the suspended lamp.
  work.patch('bargeCrook',10,28,(u,t)=>{
    const a=u*PI*2,w=.086-.042*t;
    const k=Math.max(0,(t-.39)/.61),angle=k*PI*.964;
    const X=.218*(1-cos(angle)),Y=Math.min(t,.39)*1.62+.22*sin(angle);
    return [X+w*cos(a)*cos(angle),Y-w*cos(a)*sin(angle),w*sin(a),u,t];
  });
  const count=48,angle=2*PI/count;
  const rail=(t,h)=>station(t,.966,h);
  for(let i=0;i<count;i++){
    const a=i*angle;
    for(const [h,w,c,k] of [[.172,.155,wine,wood],[.718,.137,timber,wood],[.81,.062,bronze,brass]])
      beam(...rail(a,h),...rail(a+angle,h),w,c,k);
    const [x,y,z]=rail(a,0);
    box(x,y+.454,z,.147,.948,.155,red,wood,a);
    box(x,y+.933,z,.235,.126,.235,bronze,brass,a);
    if(i%4===2){
      const s=Math.sign(x),yaw=s<0?0:PI;
      const d=abs(z-barge),lift=d>12?.161:d>7?.811:.262;
      put('shaft',x,y+.964+lift/2,z,.113,lift+.182,.113,bronze,brass);
      put('collar',x,y+.977+lift,z,.184,.103,.184,gold,brass);
      put('bargeCrook',x,y+lift+1,z,1,1,1,bronze,86,yaw);
      const X=x-s*.435,h=y+lift+1.236;
      put('shaft',X,h+.304,z,.039,.289,.039,timber,brass);
      bargePendant(work,X,h,z,d>7?.435:.369,0xffd796);
    }
    if(i%6===0)halo(...station(a,.53,-3.83),6.76,0x194683);
  }
  work.near(0,barge+11,d=>{
    for(let i=0;i<count;i++){
      const a=i*angle;
      for(const h of [.285,.577]){
        d.beam(...rail(a,h),...rail(a+angle,h),.036,bronze,brass);
      }
      const A=rail(a,.43),B=rail(a+angle,.43),m=A.map((v,j)=>(v+B[j])*.5);
      const yaw=Math.atan2(A[2]-B[2],B[0]-A[0]);
      d.put('filet',...m,.215,.218,.078,jade,wood,yaw,PI/4);
      d.put('ember',...m,.134,.144,.125,gold,brass,yaw);
      d.put('collar',...rail(a,.138),.261,.227,.261,bronze,brass);
      if(i%4!==2)d.put('finial',...rail(a,1.068),.132,.235,.132,gold,brass);
    }
  });

  // A recessed lotus boss is visible to pedestrians looking straight up.
  // The lowest metal tip still leaves more than five metres of open street.
  for(const [y,r,h,c,m] of [[6.03,2.093,.162,ink,wood],[5.961,1.96,.103,bronze,brass],
      [5.902,1.863,.047,0x57add8,1],[5.861,1.801,.097,jade,brass],
      [5.806,.842,.152,gold,brass],[5.749,.724,.069,ink,wood]])
    put('shaft',0,y,barge,r*2,h,r*2,c,m);
  put('bead',0,5.749,barge,1.228,.662,1.228,0x80d2e3,39);
  put('milled',0,5.724,barge,1.327,1.327,1.853,gold,brass,0,0,PI/2);
  put('milled',0,5.816,barge,3.672,3.672,2.337,bronze,brass,0,0,PI/2);
  halo(0,5.579,barge,5.752,0x268fbe);
  for(let i=0;i<16;i++){
    const a=i*PI/8,b=a+PI/16;
    put('lotusBlade',.776*sin(a),5.787,barge+.776*cos(a),.424,.954,.117,
      i%2===0?bronze:gold,brass,a,0,PI/2);
    put('lotusBlade',.704*sin(b),5.734,barge+.704*cos(b),.293,.662,.199,
      bronze,86,b,0,PI/2);
    put('ember',1.592*sin(b),5.792,barge+1.592*cos(b),.132,.128,.253,gold,brass,b);
  }
  // The side lantern houses sit on projecting timber corbels.
  for(const s of sides)for(const end of sides){
    const X=s*5.624,Z=barge+end*8.724;
    box(X,8.587,Z,1.839,.183,1.97,timber,wood);
    box(X,8.662,Z,1.906,.087,2.044,gold,brass);
    box(X,8.736,Z,1.822,.085,1.978,wine,wood);
    for(const q of sides){
      const z=Z+q*.768;
      box(s*4.973,8.464,z,3.003,.159,.176,red,wood);
      beam(s*4.122,7.913,z,s*5.709,8.474,z,.182,bronze,brass);
      for(const p of sides){
        box(X+p*.713,9.364,z,.103,1.35,.119,red,wood);
        put('collar',X+p*.713,8.895,z,.166,.174,.166,bronze,brass);
      }
      box(X,9.901,z,1.743,.197,.133,wine,wood);
    }
    put('roof',X,10.01,Z,2.406,.625,2.542,0x1a3847,3);
    box(X,10.632,Z,1.452,.085,.113,gold,brass);
    bargePendant(work,X,9.354,Z,.758,0xffcb89);
    box(X,9.931,Z,.089,.314,.093,bronze,brass);
    // Batch the four small frames with the cabin joinery.
    work.near(0,barge,d=>{
      d.put('socket',X,8.813,Z,.614,.084,.614,bronze,brass);
      // Each lantern house has a complete frame under the overhanging
      // roof. Battens sit inside the tile edge, clear of the curved tips.
      for(const p of sides){
        d.box(X+p*.713,9.923,Z,.139,.157,1.816,wine,wood);
        d.box(X+p*.846,9.993,Z,.074,.063,2.104,bronze,brass);
        d.box(X,9.993,Z+p*.941,1.963,.061,.082,bronze,brass);
        for(const q of sides){
          const x=X+p*.713,z=Z+q*.768;
          d.put('filet',x,9.758,z,.26,.114,.259,bronze,brass);
          d.put('filet',x+p*.104,9.844,z+q*.104,.211,.087,.208,red,wood);
          d.beam(x,9.815,z,x+p*.467,10.183,z+q*.487,.086,wine,wood);
          d.put('finial',x+p*.476,10.217,z+q*.495,.111,.219,.111,gold,brass);
        }
      }
    });
  }
  bargePavilion(work,barge,deck);
}

function bargePendant(d,x,y,z,w,paper){
  d.put('bead',x,y,z,w,1.346*w,w,paper,5);
  for(const s of d.sides){
    d.put('collar',x,y+s*w*.627,z,.661*w,.133*w,.661*w,d.timber,d.wood);
    d.put('shaft',x,y+s*w*.704,z,.527*w,.071*w,.527*w,d.gold,d.brass);
  }
  d.halo(x,y,z,w*3.326,0xf58d2c);
}

// Two floors, an upper lookout and a recessed central porch. The floor
// beams and roof brackets turn the corners instead of ending at the facade.
function bargePavilion(work,z,deck){
  const {put,box,beam,patch,sides,red,wood,wine,brass,gold,timber,ink}=work;
  const {PI,sin,cos,abs}=Math;
  const centre=z-2.438,bronze=0xa66d43,lacquer=0xb62e24,green=0x183744;
  const floor=14.234;
  // Layered silk hangs by the upper corners. The lower hem sags farther
  // and sits slightly in front of the lining; edge stitching follows it.
  patch('bargeDrape',48,19,(u,v)=>{
    const x=2*u-1,k=1-v,sag=sin(PI*u),weight=.198+.802*sag;
    const fold=5.5*PI*k+1.34*x*x;
    return [.5*x,-k*(.223+.61*sag)-.177*sag+.032*weight*sin(fold),
      (.164+.126*k)*sag+.064*weight*cos(fold)+.033*k*sin(37*u),u,v];
  });
  for(const q of sides)patch(q<0?'bargePortCurtain':'bargeStarboardCurtain',32,28,(u,t)=>{
    const k=1-t,w=sin(k*PI),fold=6*PI*u+.379*sin(5*t);
    return [-q*u*(1-.829*k+.106*w),-k*(1-.155*u*u),
      .079*sin(fold)+.052*cos(2*fold)*w+.201*w*(1.-u),u,t];
  });
  // The forward gable has its ridge on the centreline. This closed
  // elevation is inset from the projecting tile noses.
  const pitch=(r,v=0)=>(1-r)**1.54+.215*r**4+.083*v**4*r**2;
  patch('bargeGable',32,4,(u,t)=>
    [.5-u,t*(.035+pitch(abs(u*2-1))),0,u,t]);
  patch('bargePorchTiles',40,10,(u,v)=>{
    const q=2*u-1,r=abs(q);
    return [q*.5,pitch(r,v),v-.5,u,v];
  });
  patch('bargeGableTrim',48,6,(u,t)=>{
    const r=abs(2*u-1);
    return [.5-u,.035+pitch(r)-.077+.046*t,.031*sin(PI*t),u,t];
  });
  // Curled crest feathers are closed around a central ridge. Their tips
  // bend back inwards, leaving the space above the centre socket open.
  patch('bargeCrest',16,20,(u,t)=>{
    const k=PI*(2*u-1),s=t===1?0:sin(PI*t),lobe=sin(k);
    const line=.54*sin(1.97*t)+.133*s*t;
    return [.49*s**.736*lobe+line,t,
      .16*cos(k)*s*(1.3-.673*abs(lobe))+.24*t*t+.082*lobe*lobe*s,u,t];
  });
  // The lower room stands on a real sill. The plan narrows at the stern,
  // leaving a clear run along the bulwark on both sides of the cabin.
  for(const [y,w,h,d,c,m] of [[deck+.053,9.23,.262,8.615,wine,wood],
       [10.051,9.44,.127,8.841,bronze,brass],[10.219,8.961,.269,8.252,red,wood],
       [10.411,9.215,.129,8.429,gold,brass],[13.794,9.313,.273,8.552,timber,wood],
       [13.961,10.367,.171,9.09,red,wood],[14.107,10.707,.133,9.485,bronze,brass],
       [floor,10.642,.192,9.428,wine,wood],[floor+.105,10.7,.068,9.491,gold,brass]])
    box(0,y,centre,w,h,d,c,m);
  box(0,12.026,centre,8.22,3.46,7.724,wine,wood);
  box(0,11.866,centre,8.298,2.078,7.812,0xffae5b,2);
  box(0,15.691,centre,8.015,2.861,7.106,timber,wood);
  box(0,15.704,centre,8.099,1.873,7.198,0xffb950,2);
  // The upper band remains dark between the two roof silhouettes.
  box(0,18.451,centre,7.865,1.752,5.243,wine,wood);
  box(0,18.431,centre,7.91,.661,5.298,0xbc6538,2);
  for(const s of sides){
    const a=s>0?0:PI;
    const face=centre+s*4.143,porch=centre+s*4.579;
    // Broader lateral wings carry the paired window galleries above
    // the ship's waist. Their small roofs do not cover the red centre bay.
    box(s*4.603,11.718,centre,1.006,2.729,6.908,timber,wood);
    box(s*4.684,11.813,centre,1.018,1.856,6.941,0xffaf52,2);
    box(s*4.617,10.31,centre,1.614,.217,7.413,red,wood);
    box(s*4.63,10.452,centre,1.698,.081,7.496,gold,brass);
    for(const t of sides){
      const q=centre+t*3.577;
      put('roof',s*4.669,12.93,q-t*.068,3.649,.832,3.239,green,3);
      box(s*4.669,12.818,q-t*.068,3.056,.219,2.802,red,wood);
      box(s*4.657,13.769,q-t*.071,2.166,.112,.147,bronze,brass);
      box(s*4.649,11.679,q+t*.018,1.793,2.342,.168,0xffbb69,87);
      for(const i of [-1,0,1]){
        box(s*4.648+.81*i,11.683,q+.138*t,.122,2.56,.134,red,wood);
      }
      for(const v of [10.787,12.515])box(s*4.649,v,q+t*.129,1.749,.139,.135,bronze,brass);
    }
    for(const j of [-3,-2,-1,0,1,2,3]){
      const X=j*1.315;
      for(const [y,Y,d] of [[10.34,13.798,3.942],[floor+.119,17.23,3.713]]){
        put('shaft',X,(y+Y)*.5,centre+s*d,.216,Y-y,.216,red,wood);
        for(const h of [y+.176,Y-.296])put('collar',X,h,centre+s*d,.286,.187,.286,bronze,brass);
      }
    }
    for(const i of [-2,-1,0,1,2]){
      const X=s*5.232,D=centre+i*1.58;
      put('shaft',X,11.746,D,.162,2.634,.162,red,wood);
      put('shaft',s*4.125,15.73,D,.167,2.972,.167,red,wood);
      if(abs(i)===1){
        box(X,11.753,D,.107,1.518,1.039,0xffc16f,87);
        box(s*4.097,15.674,D,.097,1.633,1.193,0xf5a44e,87);
      }
    }
    // A red recessed door and two warm, openwork screens. Raised pilasters
    // carry the balcony and leave the centre clear when seen over the bow.
    box(0,11.956,face,4.759,3.416,.286,0x84242a,wood);
    box(0,12.066,face+s*.162,4.412,3.138,.095,0x95292a,88);
    box(0,15.678,centre+s*3.768,3.768,2.683,.261,0x44202a,wood);
    box(0,15.666,centre+s*3.932,3.58,2.422,.097,0x612024,88);
    for(const q of sides){
      const X=q*2.366;
      put('shaft',X,11.966,porch,.282,3.608,.282,lacquer,wood);
      for(const y of [10.297,10.683,13.388])put('socket',X,y,porch,.399,.196,.399,bronze,brass);
      for(const k of [0,1]){
        const x=q*(2.443+k*1.106);
        box(x,15.663,centre+s*3.744,1.039,1.861,.158,0xffbd6d,87);
        box(x,15.663,centre+s*3.853,.069,1.914,.061,wine,wood);
      }
      put(q*s<0?'bargePortCurtain':'bargeStarboardCurtain',q*2.296,13.616,porch+s*.17,
          2.306,3.216,.845,0x9a1f27,9,a);
      put('bargeDrape',q*1.164,13.681,porch+s*.324,2.344,1.138,.874,0xba2928,41,a);
      put('bargeDrape',q*1.28,16.975,porch+s*.697,2.582,1.196,.991,0xbe2724,41,a);
      put('bargeDrape',q*3.804,17.02,porch+s*.154,2.46,.863,.724,0x9f2324,41,a);
      put('shaft',q*2.53,15.846,porch+s*.709,.203,2.822,.203,red,wood);
      for(const y of [14.607,16.682])put('collar',q*2.53,y,porch+s*.709,.299,.189,.299,gold,brass);
    }
    box(0,13.642,porch+s*.122,5.387,.189,.565,red,wood);
    box(0,16.964,porch+s*.663,5.657,.194,.267,lacquer,wood);
    box(0,14.159,porch+s*.317,5.874,.378,1.204,wine,wood);
    box(0,14.349,porch+s*.324,5.937,.106,1.234,gold,brass);
    for(const j of [-3,-2,-1,0,1,2,3]){
      const X=j*1.633;
      const base=abs(j)<2?4.948:4.296;
      for(let i=0;i<3;i++){
        const D=centre+s*(base+.225*i),w=.41+.281*i;
        put('filet',X,13.437+i*.201,D,w,.196,.764+.21*i,i===1?red:wine,wood);
        box(X,13.458+i*.201,D+s*(.39+.105*i),.81*w,.072,.054,gold,brass);
      }
    }
    // The top balcony follows the projecting porch in plan.
    const f=centre+s*5.482;
    for(const t of [-1,0,1]){
      const w=t===0?5.854:2.348,X=t*4.073,D=t===0?f:centre+s*4.658;
      for(const y of [14.515,14.983]){
        box(X,y,D,w,.121,.135,red,wood);
        box(X,y+.073,D,w+.016,.037,.147,gold,brass);
      }
      const n=t===0?4:2;
      for(let i=0;i<=n;i++){
        const u=X+w*(i/n-.5);
        put('filet',u,14.819,D,.146,.957,.159,lacquer,wood);
        put('finial',u,15.378,D,.142,.222,.142,bronze,brass);
      }
      for(let i=0;i<n;i++){
        const at=k=>[X+w*((i+.5+.5*k)/n-.5),14.58+.287*(1-k*k),D];
        for(let j=-3;j<3;j++)beam(...at(j/3),...at((j+1)/3),.052,bronze,brass);
      }
    }
    for(const q of sides)for(const y of [14.515,14.983])
      box(q*2.91,y,centre+s*5.063,.117,.116,.857,red,wood);
    for(const y of [14.511,14.984]){
      box(s*5.149,y,centre,.114,.125,9.356,red,wood);
      box(s*5.149,y+.076,centre,.132,.036,9.364,gold,brass);
    }
    for(let j=-3;j<=3;j++){
      const Z=centre+j*1.286;
      box(s*5.149,14.809,Z,.156,.924,.155,red,wood);
      put('collar',s*5.149,15.265,Z,.18,.115,.18,gold,brass);
    }
    const front=centre+s*5.691;
    put('bargeGable',0,17.113,front-s*.176,6.622,1.452,1,timber,wood,a);
    put('bargePorchTiles',0,17.117,front-s*1.056,6.761,1.556,2.237,green,3,a);
    box(0,17.046,front-s*.621,6.395,.22,1.202,wine,wood);
    box(0,17.104,front+s*.014,6.419,.079,.103,bronze,brass);
    for(const t of sides){
      const edge=k=>[t*3.377*k,17.125+1.556*pitch(k,1),front+s*.047];
      for(let i=0;i<10;i++)beam(...edge(i/10),...edge((i+1)/10),.105,bronze,brass);
    }
  }
  // A flight of shallow steps approaches the reception porch from the bow.
  for(let j=0;j<4;j++){
    const D=centre+4.42+j*.321,h=.601-j*.124;
    box(0,deck+.5*h,D,4.619,h,.331,wine,wood);
    box(0,deck+h,D+.159,4.697,.049,.056,gold,brass);
  }
  bargeEaves(work,centre,17.208,12.24,1.893,10.319,false);
  bargeEaves(work,centre,19.177,9.991,1.897,7.347,true);
  put('shaft',0,21.374,centre,.173,.592,.173,bronze,brass);
  put('collar',0,21.245,centre,.581,.23,.581,gold,brass);
  put('socket',0,21.473,centre,.68,.34,.68,green,brass);
  for(const s of sides)for(let i=0;i<4;i++){
    // Yaw already mirrors the tilt. An extra sign here folds both fans
    // to one side of the ridge when viewed from the street.
    const h=1.541-i*.201;
    put('bargeCrest',s*(.132+i*.031),21.308,centre,.426,h,.572,
      i%2?bronze:gold,86,s<0?PI:0,-.113-i*.296);
  }
  put('finial',0,21.966,centre,.442,.827,.442,gold,brass);
  put('bead',0,21.83,centre,.429,.383,.429,0x449291,23);
  work.near(0,centre,d=>bargeJoinery(d,centre));
}

// Fascias are sampled on the very same curve as the hip roof in city.js.
// Soffit boards and small rafter tails only appear at inspection distance.
function bargeEaves(d,z,y,w,h,depth,crown){
  const {wood,brass,red,wine,timber,sides}=d;
  const {abs}=Math;
  const bronze=0xa8693c,teal=0x234349,leaf=0xd69d51;
  d.put('roof',0,y,z,w,h,depth,0x123440,3);
  d.box(0,y-.106,z,w*.896,.221,depth*.873,wine,wood);
  d.box(0,y-.246,z,w*.812,.129,depth*.802,red,wood);
  if(crown){
    d.box(0,y+h,z,w*.621,.141,.218,bronze,brass);
    d.box(0,y+h+.071,z,w*.603,.071,.173,teal,wood);
  }
  const face=(s,t)=>[w*t*.5,y+.32*h*abs(t)**5,z+s*depth*.497];
  const edge=(s,t)=>[s*w*.499,y+.32*h*abs(t)**5,z+t*depth*.5];
  for(const s of sides){
    for(const F of [face,edge])for(let j=-6;j<6;j++){
      d.beam(...F(s,j/6),...F(s,(j+1)/6),.133,bronze,brass);
    }
    for(const q of sides){
      const hip=t=>[w*s*(.29+.21*t),y+.05+h*((1-t)**2+.32*t**3),z+depth*.5*q*t];
      for(let j=0;j<8;j++)d.beam(...hip(j/8),...hip((j+1)/8),.129,teal,wood);
      const [X,Y,Z]=hip(1);
      d.beam(X,Y,Z,X+.113*s,Y+.203,Z+.078*q,.082,bronze,brass);
      if(crown&&q>0)d.beam(X*.609,y+h,z,X*.67,y+h+.36,z,.113,leaf,brass);
      if(!crown)d.put('finial',X+.112*s,Y+.238,Z+.059*q,.11,.263,.11,leaf,brass);
    }
    for(const i of [-3,-2,-1,0,1,2,3]){
      if(!crown&&abs(i)<2)continue;
      const X=i*w*.126,Z=z+s*depth*.406;
      for(let j=0;j<3;j++){
        const u=.357+.201*j;
        d.put('filet',X,y-.774+.211*j,Z+s*(j*.178-.032),u,.206,.532+.156*j,
          [wine,bronze,red][j],j===1?brass:wood);
        d.box(X,y-.779+.21*j,Z+s*(.244+.257*j),u*.743,.081,.081,leaf,brass);
      }
      if(i%2!==0){
        const t=crown?.243:.295;
        d.box(X,y-.394,Z+s*.48,.048,.802,.051,bronze,brass);
        bargePendant(d,X,y-.886,Z+s*.48,t,0xffbd68);
      }
    }
    for(const i of [-2,-1,0,1,2]){
      const v=z+i*depth*.184;
      d.box(w*s*.408,y-.426,v,.839,.299,.341,timber,wood);
      d.box(w*s*.436,y-.34,v,.808,.164,.493,bronze,brass);
      if(i%2===0)bargePendant(d,w*s*.454,y-.608,v,.278,0xffbd67);
    }
  }
  d.near(0,z,detail=>{
    for(const s of sides){
      for(const F of [face,edge]){
        const n=F===face?17:13;
        for(let j=-n;j<n;j++){
          const t=(j+.5)/n,[X,Y,Z]=F(s,t);
          const x=X*(F===face?.925:.86),v=z+(Z-z)*(F===face?.86:.931);
          detail.beam(X,Y-.108,Z,x,y-.178+.59*(Y-y),v,.092,red,wood);
          detail.box(X,Y-.102,Z,F===face?.142:.123,.094,F===face?.123:.142,leaf,brass);
        }
      }
      for(const j of [-2,-1,1,2]){
        const u=j*1.395;
        if(crown){
          detail.box(u,y-.693,z+s*2.717,.193,1.213,.174,red,wood);
          detail.put('collar',u,y-.413,z+s*2.717,.249,.166,.249,bronze,brass);
        }
      }
    }
  });
}

function bargeJoinery(d,z){
  const {wood,brass,sides,gold,wine,timber,red}=d;
  const {PI,cos,sin}=Math,bronze=0xa77143;
  for(const s of sides){
    const front=z+s*4.371,upper=z+s*4.01;
    // A shallow relief on the gable, under the shadow of the bargeboard.
    const gable=z+s*5.515,face=s>0?0:PI;
    d.put('bargeGableTrim',0,17.113,gable+s*.006,6.622,1.452,1,bronze,86,face);
    d.put('filet',0,17.239,gable+s*.027,6.577,.112,.096,red,wood);
    d.box(0,17.317,gable+s*.036,6.511,.041,.065,bronze,brass);
    d.put('milled',0,17.753,gable+s*.036,.695,.695,1.429,bronze,brass);
    d.put('socket',0,17.753,gable+s*.071,.326,.172,.326,gold,brass,face,0,PI/2);
    d.put('bead',0,17.753,gable+s*.139,.194,.194,.116,0x3e8d86,23);
    for(let i=0;i<10;i++){
      const angle=i*PI/5;
      d.put('finBlade',s*.109*sin(angle),17.753+.109*cos(angle),gable+s*.021,
        .13,.215,.098,i%2?gold:bronze,86,face,-angle);
    }
    for(const q of sides)for(let i=0;i<3;i++){
      d.put('finBlade',q*.339,17.414+.164*i,gable+s*.021,
        .143,1.462-.371*i,.096,i===1?gold:bronze,86,face,-s*q*(PI/2+.074*i));
    }
    for(const [Y,D,r] of [[12.038,front,.562],[15.654,upper,.396]]){
      d.put('milled',0,Y,D,r*2,r*2,1.05,gold,brass);
      d.put('wire',0,Y,D,r*1.82,r*1.82,1.34,bronze,brass);
      d.put('ember',0,Y,D,.58*r,1.137*r,.111,gold,brass);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        d.put('filet',sin(a)*r*.712,Y+cos(a)*r*.712,D,.17*r,.295*r,.068,bronze,brass,0,-a);
      }
    }
    for(const i of [-3,-2,-1,0,1,2,3]){
      const D=z+i*1.143;
      d.box(s*5.102,10.492,D,.616,.103,.188,bronze,brass);
      d.beam(s*4.383,9.994,D,s*5.132,10.385,D,.145,wine,wood);
      d.put('filet',s*4.074,15.776,D,.149,1.894,.097,red,wood);
      d.box(s*4.039,16.692,D,.339,.157,.443,wine,wood);
    }
    for(const q of sides){
      const X=q*2.366;
      const a=s===1?0:PI;
      d.box(X,12.104,z+s*4.696,.123,2.65,.102,0xfcc66f,5);
      for(const u of [10.816,13.421])d.put('collar',X,u,z+s*4.679,.216,.169,.213,bronze,brass);
      // Drapery tiebacks, braid and a separate pair of heavy tassels.
      for(const [u,y,v] of [[2.235,13.524,4.891],[2.528,16.931,5.412]]){
        const D=z+s*v;
        d.put('milled',u*q,y,D,.289,.289,1.131,gold,brass,a);
        d.put('bead',u*q,y,D,.169,.172,.169,0xbd6333,brass);
        d.put('shaft',u*q,y-.517,D,.055,.941,.055,gold,brass);
        d.put('frustum',u*q,y-1.119,D,.151,.37,.149,0xb53421,66);
        d.put('collar',u*q,y-.919,D,.129,.11,.129,gold,brass);
      }
      const U=q*4.591,D=z+s*5.028;
      d.box(U,12.291,D,.052,1.122,.054,timber,wood);
      bargePendant(d,U,11.565,D,.464,0xffcc7a);
      d.put('finial',U,11.098,D,.118,.322,.119,gold,brass,0,PI);
      for(const j of [0,1]){
        const x=q*(2.443+j*1.106);
        for(const r of [.687,.593]){
          d.put('milled',x,15.712,z+s*3.897,r,r,.517,bronze,brass,a);
        }
        for(const t of sides)d.box(x,15.716+.786*t,z+s*3.873,1.044,.042,.054,bronze,brass);
      }
    }
    for(const i of [-1,0,1]){
      const X=i*1.661;
      for(let j=0;j<3;j++){
        d.box(X,16.804+.095*j,z+s*(5.379+.118*j),.23+.137*j,.079,.513,red,wood);
      }
    }
  }
}
// The side boards are laid in rising courses. Across the deck the same
// wood runs fore and aft. Keep every joint fixed to the timber as the
// observer moves and filter fine lines when they recede.
function bargeFinishes(){
  return `
    vec3 hull=P-vec3(0.,0.,${CHANGAN.barge.toFixed(2)});
    if(mode==85.){
      bool deck=st.y>=1.;
      vec2 board=deck?hull.zx:st*vec2(63.,3.86);
      vec2 cell=board*vec2(.217,deck?2.84:3.47);
      float row=floor(cell.y),seedRow=hash(vec2(row,.72));
      cell.x+=seedRow;
      vec2 px=fwidth(cell);
      vec2 joints=abs(fract(cell)-.5);
      vec2 seam=smoothstep(vec2(.494,.458)-.28*px,vec2(.5)+.2*px,joints)
         *(1.-smoothstep(vec2(.115),vec2(.56),px));
      float crack=max(seam.y,seam.x*.758);
      vec2 uv=board*vec2(.486,1.17)+seedRow;
      vec4 grain=texture(marketMaps,vec3(uv,1.));
      vec4 lacquer=texture(marketMaps,vec3(uv*.639,2.));
      float shine=smoothstep(.311,.514,lacquer.r+.029*grainFine);
      float patina=smoothstep(.35,.59,aged*.42+lacquer.g*.27+grain.g*.27);
      float jointShadow=1.-.736*crack;
      vec3 wood=deck?vec3(.263,.084,.039):mix(albedo,vec3(.014,.061,.067),step(.81,st.y));
      float edge=1.-smoothstep(.03,.128,abs(st.y-.175));
      albedo=wood*mix(.89,1.162,seedRow)*(.33+2.78*grain.r+.126*grainFine+.196*shine);
      albedo=mix(albedo,vec3(.137,.076,.031),patina*.227);
      rough=.573-.142*shine+.207*crack+.084*aged;
      N=relief(N,uv,((grain.ba-.5)*1.23+(lacquer.ba-.5)*.78)*scale);
      cavity=jointShadow;
      if(!deck){
        float dh=clamp(fwidth(st.y),.0003,.051);
        float line=1.-smoothstep(.002,.006+dh,abs(st.y-.822));
        float gold=1.-smoothstep(.003,.009+dh,abs(st.y-.684));
        float turn=abs(fract(st.x*26.)-.5);
        float path=abs(abs(st.y-.498)-.129+.246*turn);
        float braid=(1.-smoothstep(.009,.015+dh,abs(path-.022)))*
          (1.-smoothstep(.008,.033,fwidth(st.x)));
        float gild=max(gold,.51*braid);
        albedo=mix(albedo,vec3(.437,.182,.049)*(.73+.47*grainFine),gild);
        metal=.78*gild;
        emission+=vec3(.024,.149,.38)*(line+edge*.34);
      }
    }else if(mode==86.){
      // Hammered fields scatter the light more than the rolled lip.
      // Let the rubbed bronze pick up the two bands from the cabin
      // lights and the hull, retaining the pitted oxide in the recesses.
      vec3 alloyColor=albedo;
      float alloy=paint.r-paint.b;
      foundryFinish(aged,grainFine,scale,albedo,N,rough,metal);
      float lip=smoothstep(.358,.463,alloy);
      float rubbed=clamp(.795-.529*aged+.239*lip+.174*grainFine,0.,1.);
      rough=clamp(rough*.743+.241-.134*lip,.289,.782);
      albedo=mix(albedo,alloyColor,.271*rubbed);
      vec3 R=reflect(-V,N);
      float nv=sat(dot(V,N)),rim=pow(1.-nv,3.);
      float skyline=exp2(-sq(R.y-.617)*(2.8+31.*rubbed));
      float lanterns=exp2(-sq(R.y-.016)*(3.42+42.*rubbed));
      float bands=exp2(-sq(R.y+.397)*(1.46+183.*rubbed));
      float sheltered=smoothstep(7.,11.8,P.y);
      emission+=albedo*vec3(.342,.477,.821)*skyline*mix(.113,.51,sheltered)*rubbed;
      emission+=albedo*vec3(.29,.187,.106)*lanterns*abs(R.x)*(.16+.53*sheltered);
      emission+=vec3(.005,.028,.083)*bands*(.413+.729*rim);
      emission+=vec3(.067,.099,.154)*rim*rubbed;
    }else if(mode==87.){
      // The central circle and the two side lobes are cut from lacquered
      // lattice. Paper shows through the openings, with a darker reveal.
      vec2 u=(st-.5)*extent;
      vec2 edge=min(st,1.-st)*extent;
      float width=max(fwidth(u.x),fwidth(u.y));
      vec2 bay=vec2(abs(u.x),u.y);
      float circle=abs(length(u-vec2(0.,.084))-.316);
      float leaf=abs(length(bay-vec2(.364,.133))-.165);
      float bead=abs(length(bay-vec2(.398,.271))-.074);
      float rim=min(min(circle,leaf),bead);
      float posts=min(abs(bay.x-.419),abs(bay.x-.512));
      float apron=abs(u.y+.306);
      float tooth=abs(fract(u.x*6.1)-.5)/6.1;
      float cut=min(min(posts,apron),min(rim,max(tooth,u.y+.306)));
      float fret=1.-smoothstep(.012,.022+width*.63,cut);
      float shade=smoothstep(.011,.164,min(edge.x,edge.y));
      float pulp=.924+.32*grainFine+.151*(aged-.5);
      float paperLight=(.372+.974*shade)*pulp*(1.-.376*st.y);
      emission=albedo*paperLight*(1.-.927*fret);
      albedo=mix(albedo*.173,vec3(.171,.052,.025),fret);
      rough=.707-.236*fret;
    }else if(mode==88.){
      timberFinish(scale,albedo,N,rough);
      vec2 u=st-.5,edge=min(st,1.-st);
      float w=clamp(fwidth(st.y),.0003,.042);
      float joint=min(edge.y,min(edge.x,abs(u.x)));
      vec2 a=vec2(abs(u.x),u.y);
      float r=length(a);
      float theta=atan(a.y,a.x+.0001);
      float petal=abs(r-.221-.034*cos(8.*theta));
      float frame=abs(min(edge.x,edge.y)-.045);
      float gold=1.-smoothstep(.002,.004+w,min(frame,petal));
      albedo=mix(albedo,vec3(.546,.268,.064),gold);
      cavity=.262+.738*smoothstep(.002,.009+w,joint);
      metal=.63*gold;
    }
    // Light scattered off the open front gallery, and cold reflected
    // light near the lotus on the underside of the floating hull.
    vec3 front=vec3(hull.x,hull.y-13.84,abs(hull.z+2.438)-4.751)*vec3(.179,.237,.479);
    vec3 under=vec3(hull.x,hull.y-5.59,hull.z)*vec3(.163,.347,.095);
    float cabin=exp2(-dot(front,front)),pool=exp2(-dot(under,under));
    emission+=albedo*(1.-metal*.67)*vec3(1.,.498,.216)*cabin*(.29+.25*abs(N.z));
    emission+=(albedo+.039)*vec3(.166,.467,1.438)*pool*(.56-.43*N.y);
  `;
}
