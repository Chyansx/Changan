// X spans a face and Z is its apothem. Posts, ridge beams, slates and
// the return of every rafter share the very same section.
const kiteEaves=[
  {name:'gallery',y:45.62,r:24.64,neck:14.65,rise:3.82,lip:1.62,rows:20,tiles:40},
  {name:'canopy',y:56.24,r:21.76,neck:9.89,rise:4.69,lip:1.83,rows:24,tiles:36}
];
const kiteFacet=Math.tan(Math.PI/8);
// Distances from the centreline, levels and tip-to-tip spans of the two
// moving courses. The raised lantern in the interior shares this pattern.
function kiteShutters(i){
  const odd=i%2;
  const panels=[
    [8.554,66.98+odd*1.52,7.921],
    [i%3===0?12.91:8.072,74.801+odd*1.57+(i%3===0?2.103:0),7.48]
  ];
  if(i===1||i===4||i===7)panels.push([9.648,82.522,4.34]);
  return panels;
}
function kiteSlope(roof,u,t){
  const z=roof.neck+(roof.r-roof.neck)*t;
  const lift=roof.lip*(.144+.856*t*t)*Math.abs(u)**4.4;
  return [u*z*kiteFacet,roof.rise*(1-t)**1.82+lift,z];
}
function buildKiteRoofs(patch){
  for(const roof of kiteEaves){
    const {name,tiles,rows,r,neck}=roof;
    patch(name+'Lining',26,10,(u,t)=>[...kiteSlope(roof,2*u-1,t),u,t]);
    // Hold the barrel tiles at a fixed pitch and cut them at the hips.
    // At the eave each of the tile crests meets a separate cast end cap.
    patch(name+'Tiles',tiles*6,rows,(u,f)=>{
      const x=(2*u-1)*r*kiteFacet,s=u*tiles;
      const t=Math.max(f,(Math.abs(x)/kiteFacet-neck)/(r-neck));
      const z=neck+(r-neck)*t;
      const [,y]=kiteSlope(roof,x/(z*kiteFacet),t);
      const c=Math.cos(2*Math.PI*s);
      const h=.021+.042*c+.086*Math.pow(Math.max(0,c),.67);
      return [x,y+h,z,s,t*rows];
    });
  }
}

function buildKiteTower(work,x,z,face){
  const facet=kiteFacet;
  const {PI,sin,cos}=Math,turn=PI/2,arc=PI/4;
  const {sides,brass,wood,stone}=work;
  const dark=0x191e29,rust=0x8c492e,red=0x872e23,brown=0x51262a,
    aqua=0x286266,teal=0x173f4d,brassDark=0x864931,gilt=0xefbd75,
    copper=0xb97746,gunmetal=0x334557,steel=0x5d7982,cold=0x4dbee0,
    light=0xffcb80,ivory=0xf1e6c9;
  // The skirts are dimensioned by apothem, the unit drum by circumradius.
  function drum(draw,y,r,h,tint,mat=brass,name='octBase'){
    const w=2*r/cos(arc*.5);
    if(y<45.5)name='stairDrum';
    else if(y>55&&y<86.2)name=name==='frustum'?'kiteNeck':'kiteBand';
    draw.put(name,x,y,z,w,h,w,tint,mat);
  }
  for(const p of [
    [42.14,20.16,5.97,teal,wood],[43.714,20.344,.66,gunmetal,brass],[44.121,20.51,.189,copper],[44.67,20.52,.892,brown,wood],[45.19,21.06,.37,rust],[45.41,21.32,.16,gilt],
    [47.12,15.52,4.28,gunmetal,wood],[49.17,16.13,.38,brown,wood],
    [49.44,16.27,.21,copper],[49.62,16.18,.19,0x9d8781,stone],
    [55.39,16.37,.57,brown,wood],
    [55.7,17.29,.21,copper],[56.04,18.06,.53,teal,wood],
    [58.19,10.15,4.77,dark,brass],[60.76,10.29,.69,brown,wood],
    [61.15,10.55,.19,copper],[61.52,10.48,.64,teal,brass],[61.92,10.77,.22,gilt],
    [62.29,10.61,.54,rust,brass,'frustum']
  ])drum(work,...p);

  function dressRoof(d,roof,at,a,index,entry){
    const {name,y,r,lip,tiles}=roof;
    const {put,beam}=d;
    const stair=entry&&!index,tail=stair?4.49:5.31;
    put(stair?'stairGalleryTiles':name+'Tiles',x,y,z,1,1,1,0x475e73,18,a);
    const edge=(u,dy,out=0)=>at(u*r*facet,y+lip*Math.abs(u)**4.4+dy,r+out);
    const hip=(t,dy,out=0)=>{
      const [u,h,v]=kiteSlope(roof,1,t);
      return at(u+out*facet,y+h+dy,v+out);
    };
    for(let i=0;i<12;i++){
      const t=i/12,v=(i+1)/12;
      const height=f=>.29+.46*f**6;
      beam(...hip(t,.19),...hip(v,.19),.58,teal,brass);
      beam(...hip(t,height(t)+.22),...hip(v,height(v)+.22),.31,steel,brass);
      beam(...hip(t,height(t)+.418),...hip(v,height(v)+.418),.111,gilt,brass);
      if(i>=8)put('collar',...hip(t,.55),.49,.33,.49,copper,brass);
    }
    const tip=a+arc*.5,p=face(tip),radius=r/cos(arc*.5);
    // Raised wing tips with a central spline and paired bronze vanes.
    for(const side of sides){
      put('finBlade',...p(side*.167,y+lip+.1,radius-.54),.56,2.06,1.69,
        side===1?copper:steel,brass,tip,-side*.05,.107);
    }
    beam(...hip(.95,.65),...hip(1,1.01,.15),.27,copper,brass);
    put('finial',...hip(1,1.22,.18),.434,.998,.434,gilt,brass);
    const pitch=r*facet*2/tiles;
    for(let j=0;j<tiles;j++){
      const b=j*2/tiles-1,u=b+1/tiles;
      for(const [drop,w,col,layer] of [[-.32,.438,brown,wood],[-.587,.134,copper,brass],
        [-.097,.17,teal,wood]])beam(...edge(b,drop,-.17),...edge(b+2/tiles,drop,-.17),w,col,layer);
      beam(...edge(u,-.387,-.38),...at(u*(r-tail)*facet,y-.63+(u**4)*lip*.43,r-tail),
        .249,j%2?brassDark:teal,wood);
      put('filet',...edge(u,-.338,.041),pitch*.59,.302,.16,j%2?copper:aqua,brass,a);
      // The round antefix overlaps the scalloped drip tile below it.
      put('socket',...edge(b,.016,-.016),pitch*.746,.45,pitch*.746,0xbda16e,brass,a,0,turn);
      put('petalDisc',...edge(b,.016,.211),pitch*.519,pitch*.519,1,0x634635,7,a);
      put('filet',...edge(u,-.127,.141),pitch*.44,pitch*.434,.098,0x845838,brass,a,PI/4);
      put('bead',...edge(u,-.127,.195),.074,.074,.052,gilt,brass,a);
    }
    // Eaves sit on successive short, offset arms rather than a flat box.
    const depth=index===1?15.19:stair?20.32:19.71,w=depth*facet*2;
    for(let i=0;i<9;i++){
      const t=i/4.5-1,u=depth*facet*t;
      const arm=(dy,dv,width,h,len,c,m=wood)=>
        put('filet',...at(u,y+dy,depth+dv),width,h,len,c,m,a);
      arm(-1.26,.26,.88,.47,.94,aqua);
      arm(-1.04,.67,1.38,.26,1.67,red);
      arm(-.812,1.13,.69,.267,1.29,teal);
      arm(-.65,1.66,1.66,.172,.772,copper,brass);
      arm(-.407,2.08,.59,.33,.74,brassDark);
      for(const s of sides){
        beam(...at(u,y-1.23,depth+.72),...at(u+.672*s,y-.71,depth+1.37),.198,copper,brass);
        put('filet',...at(u+.623*s,y-.697,depth+1.34),.27,.269,.491,aqua,wood,a);
      }
      beam(...at(u,y-1.41,depth+.21),...edge(t,-.49,-.56),.25,teal,wood);
    }
    put('brocade',...at(0,y-1.576,depth+.12),w,.768,1,red,8,a);
  }

  const glass=13.27,gate=1.34;
  // The east opening is continuous through the ring, window and rails.
  function course(d,shape,at,a,y,r,length,height,depth,c,m,open){
    if(!open)d.put(shape,...at(0,y,r),length,height,depth,c,m,a);
    else for(const s of sides)
      d.put(shape,...at(s*(length/2+gate)/2,y,r),length/2-gate,height,depth,c,m,a);
  }
  function gallery(d,at,a,entry){
    const {put,box,beam}=d;
    const postR=15.19,half=postR*facet;
    // The lower ring intersects the square pavilion roof at different
    // heights on the north and east faces. Keep the outer fillets continuous.
    for(const [h,w,r,c,m] of [[42.87,.28,20.26,copper,brass],[43.35,.61,20.397,teal,8],
      [43.836,.138,20.548,gilt,brass],[44.22,.373,20.651,brown,wood]]){
      if(m===8)put('brocade',...at(0,h,r),2*r*facet,w,1,c,m,a);
      else put('filet',...at(0,h,r),2*r*facet,w,.16,c,m,a);
    }
    for(let j=-6;j<6;j++){
      const u=20.33*facet*j/6;
      put('filet',...at(u,43.499,20.478),.169,.954,.277,brassDark,brass,a);
      put('bead',...at(u,43.64,20.633),.139,.127,.091,gilt,brass,a);
    }
    for(const [h,r,tint] of [[49.926,16.11,brassDark],[50.251,16.11,copper],
      [50.864,16.11,brown],[50.987,16.11,gilt],[54.477,postR,red],[54.71,postR,copper]]){
      course(d,'filet',at,a,h,r,2*r*facet+.074,h===50.987?.082:.136,.174,tint,brass,entry&&h<53.61);
    }
    for(let i=0;i<16;i++){
      const u=16.11*facet*(i/8-1),major=i%4===0;
      if(entry&&Math.abs(u)<gate)continue;
      put('filet',...at(u,50.36,16.11),major?.244:.098,major?1.54:1.19,major?.244:.088,brown,wood,a);
      if(major){
        for(const y of [49.898,50.44,51.08])
          put('collar',...at(u,y,16.11),.393,.163,.393,copper,brass,a);
        put('finial',...at(u,51.39,16.11),.321,.574,.321,gilt,brass,a);
      }else put('filet',...at(u,50.586,16.11),.207,.214,.123,copper,brass,a,PI/4);
    }
    for(let i=0;i<4;i++){
      const u=half*(i*.5-1),swing=half*.5;
      for(const t of entry&&!u?[-1.57,1.57]:[u]){
        put('shaft',...at(t,52.2,postR),.425,5.11,.425,0x712b27,wood);
        for(const [y,w,h,c,m] of [[49.922,.777,.366,0xb9a598,stone],[50.264,.52,.348,teal,brass],
          [50.476,.526,.099,gilt,brass],[53.969,.577,.361,copper,brass],[54.298,.86,.26,aqua,wood]])
          put('collar',...at(t,y,postR),w,h,w,c,m,a);
        for(const s of sides)beam(...at(t,53.737,postR),...at(t+s*.77,54.647,postR),.2,teal,wood);
      }
      if(i%2===0){
        const r=entry?20.96:18.61,w=2.676,h=3.363,b=(u+swing/2)*r/postR;
        put('shaft',...at(b,54.87,r),.101,w+.61,.101,copper,brass,a,turn);
        put('silkBanner',...at(b,54.828,r),w,h,w,ivory,43,a);
        for(const s of sides){
          const offset=s*(w*.46);
          if(entry)beam(...at(b+offset,55.784,r-1.84),...at(b+offset,55.658,r),.124,teal,wood);
          box(...at(b+offset,55.23,r),.064,.89,.061,gilt,brass,a);
          put('bead',...at(b+s*(w*.5+.26),54.87,r),.212,.212,.212,gilt,brass);
        }
        const [dx,dy,dz]=hangingBanner(.5,1);
        const tip=y=>at(b+w*dx,54.828+h*dy+y,r+w*dz);
        put('bead',...tip(-.047),.152,.19,.152,copper,brass);
        put('collar',...tip(-.149),.139,.052,.139,gilt,brass);
        for(const shape of ['wineTassel','wineThreads'])
          put(shape,...tip(-.158),.154,.415,.154,0xa53927,42,a);
      }else{
        const u1=(u+swing*.5)*1.08;
        const r=entry?20.95:16.45;
        if(entry)beam(...at(u1,55.131,r-1.84),...at(u1,55.089,r),.134,teal,wood);
        box(...at(u1,54.581,r),.043,1.072,.043,copper,brass,a);
        put('pole',...at(u1,53.678,r),.583,.748,.583,light,5,a);
        for(const s of sides)
          put('collar',...at(u1,53.678+s*.397,r),.66,.13,.66,teal,brass,a);
        put('finial',...at(u1,53.09,r),.218,.389,.218,copper,brass,a);
      }
    }
    for(let i=-10;i<=10;i++){
      const u=i*.49;
      if(!entry||Math.abs(u)>gate)box(...at(u,52.06,glass+.142),i%5?.062:.152,4.67,.169,brown,wood,a);
    }
    for(const y of [50.5,51.817,52.278,53.55,53.943])
      course(d,'box',at,a,y,glass+.164,10.72,.084,.154,teal,wood,entry&&y<53.61);
    for(let j=-1;j<=1;j++)put('brocade',...at(3.042*j,49.236,16.14),2.911,.244,1,teal,13,a);
  }

  for(let i=0;i<8;i++){
    const a=i*arc,at=face(a),entry=i===2;
    for(const roof of kiteEaves){
      const name=entry&&roof===kiteEaves[0]?'stairGalleryLining':roof.name+'Lining';
      work.put(name,x,roof.y-.22,z,1,1,1,0x243745,3,a);
    }
    course(work,'box',at,a,52.44,glass-.132,2*glass*facet,5.55,.194,dark,wood,entry);
    if(entry)work.box(...at(0,54.4,glass-.132),2*gate,1.571,.194,dark,wood,a);
    const gap=entry?gate:.036;
    for(const s of sides)work.box(...at(s*(5.35+gap)/2,52.17,glass),5.35-gap,4.5,.141,
      (i+(s>0))%3===0?0xffcb76:0x92cec9,2,a);
    for(const u of entry?[-1,1]:[-1,0,1])work.put('pole',...at(15.19*facet*u,52.24,15.19),.583,5.18,.583,brown,wood,a);
    const [X,,Z]=at(0,0,17);
    work.near(X,Z,d=>{
      kiteEaves.forEach((roof,k)=>dressRoof(d,roof,at,a,k,entry));
      gallery(d,at,a,entry);
    });
  }

  // Permanent silhouettes. The rail beds are narrow enough for the leaves
  // to return in staggered pairs. Each hinge is part of its own carriage.
  for(const p of [
    [62.77,8.44,.73,gunmetal],[63.23,8.08,.28,copper],[63.61,7.31,.57,teal],
    [72.14,5.69,17.45,gunmetal],[81.41,5.72,1.22,brassDark],
    [84.02,5.54,4.24,gunmetal,brass,'frustum'],
    [86.23,4.71,.52,teal],[86.64,4.86,.31,copper],
    [88.13,4.57,2.76,gunmetal,brass,'octRoof'],
    [89.77,2.89,.65,copper],[91.13,2.73,2.15,teal,brass,'octRoof'],
    [92.51,1.76,.78,brassDark],[93.71,1.59,1.72,gunmetal,brass,'frustum'],
    [94.67,1.44,.29,gilt]
  ])drum(work,...p);
  work.put('finial',x,96.51,z,2.63,3.4,2.63,0x3194ad,1);
  work.put('spire',x,98.6,z,.79,3.34,.79,copper,brass);
  work.halo(x,96.53,z,11.2,0x1ac6ef);

  function shutter(d,at,a,r,y,w){
    const {put,beam}=d;
    const panel=(h,s,th,tint,mat=brass)=>put('honey',...at(0,y,r+h),w*s,th,w*s,tint,mat,a,0,turn);
    panel(0,.997,.218,brassDark);
    panel(.138,.949,.081,copper);
    panel(.211,.917,.072,red,wood);
    put('hexSeal',...at(0,y,r+.253),w*.906,w*.906,1,0x923d2d,6,a);
    const point=(t,l,h)=>at(w*l*sin(t),y+w*l*cos(t),r+h);
    for(let i=0;i<6;i++){
      const t=i*PI/3,end=t+PI/3;
      for(const [offset,dist,c,b] of [[.09,.496,gunmetal,.113],[.185,.481,gilt,.068],
        [.264,.454,copper,.051],[.265,.421,0xf4bd69,.028]])
        beam(...point(t,dist,offset),...point(end,dist,offset),b,c,brass);
      const px=(u,v,h)=>at(w*(u*cos(t)+v*sin(t)),y+w*(v*cos(t)-u*sin(t)),r+h);
      put('socket',...px(0,.453,.246),.244,.151,.244,gilt,brass,a,0,turn);
      for(const s of sides){
        beam(...px(0,.419,.281),...px(s*.036,.377,.285),.05,gilt,brass);
        beam(...px(s*.036,.377,.285),...px(s*.117,.354,.28),.051,gilt,brass);
      }
      put('bead',...px(0,.393,.284),.152,.152,.059,0x38858b,brass,a);
    }
    put('collar',...at(0,y,r+.284),.817,.176,.817,copper,brass,a,0,turn);
    put('petalDisc',...at(0,y,r+.379),.682,.682,1,teal,7,a);
    put('bead',...at(0,y,r+.41),.261,.261,.158,gilt,brass,a);
    // Seen from behind an open panel: ribs fan out from a circular
    // mounting plate. Two split bearings slide on each return arm.
    const back=r-.355;
    for(const [rim,size,dz,tint] of [['milled',w*.66,0,brassDark],['wire',w*.574,-.03,gilt],
      ['milled',w*.386,-.07,copper]])
      put(rim,...at(0,y,back+dz),size,size,.873,tint,brass,a);
    put('petalDisc',...at(0,y,back-.094),w*.368,w*.368,1,gunmetal,12,a+PI);
    put('shaft',...at(0,y,back-.186),w*.197,.208,w*.197,teal,brass,a,0,turn);
    for(let i=0;i<6;i++){
      const t=i*PI/3;
      beam(...point(t,.173,-.417),...point(t,.46,-.419),.137,teal,brass);
      beam(...point(t,.46,-.394),...point(t+PI/3,.46,-.394),.127,copper,brass);
      put('socket',...point(t,.438,-.487),.34,.151,.34,gilt,brass,a,0,-turn);
    }
    for(const s of sides){
      const u=s*Math.min(.96,w*.115);
      put('filet',...at(u,y,6.18),.393,2.23,.494,teal,brass,a);
      put('filet',...at(u,y,r-.386),.337,1.74,.489,rust,brass,a);
      for(const v of sides){
        const p=at(u,y+v*.795,6.29),q=at(u,y+v*.51,r-.423);
        beam(...p,...q,.183,copper,brass);
        beam(...at(u,y+v*.501,6.263),...at(u,y+v*.261,r-.43),.092,steel,brass);
        for(const pin of [p,q]){
          put('collar',...pin,.483,.728,.483,gilt,brass,a,turn);
          put('shaft',...pin,.231,.889,.231,teal,brass,a,turn);
        }
      }
    }
  }

  function cage(d,at,a,i){
    const {put,beam}=d;
    const corner=face(a+arc/2);
    const rail=(u,h,v,w,H,l,c,m=brass)=>put('filet',...at(u,h,v),w,H,l,c,m,a);
    // Bronze rim around the throat of the chamber, with a pair of stacked
    // friezes and regularly spaced mortises under the lip.
    for(const [y,h,r,col,m] of [[60.956,.167,10.39,gilt,brass],[61.521,.553,10.57,brown,13],
      [61.863,.072,10.79,gilt,brass],[62.208,.327,10.19,teal,brass],[62.514,.138,8.96,copper,brass],
      [63.686,.423,7.39,gunmetal,8],[80.98,.18,5.78,copper,brass],
      [81.42,.512,5.787,brown,8],[81.791,.131,5.773,gilt,brass],
      [86.07,.121,4.97,gilt,brass],[86.67,.167,4.971,teal,brass],
      [89.853,.29,2.949,brassDark,13],[92.33,.083,1.803,gilt,brass]]){
      if(m>=6)put('brocade',...at(0,y,r),2*r*facet,h,1,col,m,a);
      else rail(0,y,r,2*r*facet,h,.133,col,m);
    }
    // Recessed oil cups along the outer track throw warm light back
    // across the dark plates. The brass hood conceals the bare flame.
    for(const u of [-3.43,0,3.43]){
      rail(u,62.491,9.241,.947,.324,.738,teal);
      put('pole',...at(u,62.759,9.214),.633,.307,.633,0xffb65f,5);
      put('collar',...at(u,62.939,9.214),.759,.152,.759,brassDark,brass);
      put('bead',...at(u,63.032,9.214),.147,.154,.147,gilt,brass);
    }
    for(let k=-8;k<=8;k++){
      const u=k*.51;
      rail(u,61.275,10.553,.211,.297,.266,k%2?copper:gilt);
      put('bead',...at(u,61.306,10.703),.082,.082,.073,gunmetal,brass,a);
    }
    for(const s of sides){
      for(const [u,r,w,col] of [[.947,5.918,.579,dark],[1.118,6.188,.105,gilt],
        [.784,6.173,.169,copper],[2.166,5.722,.224,rust]])
        rail(s*u,72.467,r,w,17.73,.35,col);
      rail(.523*s,72.491,6.086,.081,17.63,.097,cold,1);
      for(let j=0;j<8;j++){
        rail(1.672*s,64.687+j*2.18,5.72,.657,1.941,.215,steel);
        rail(1.674*s,64.004+j*2.18,5.866,.59,.058,.079,copper);
      }
      for(const y of [63.801,67.371,71.446,74.873,78.914]){
        rail(1.987*s,y,5.857,.613,.508,.39,gunmetal);
        put('collar',...at(1.971*s,y,6.089),.377,.143,.377,gilt,brass,a,0,turn);
      }
    }
    for(let j=0;j<3;j++){
      const y=81.98+j*1.44;
      for(const s of sides){
        const v=5.721-.327*j;
        put('filet',...at(s*.893,y+.578,v-.194),1.657,1.13,.29,j%2?teal:gunmetal,brass,a,0,-.216);
        beam(...at(s*1.727,y+.937,v-.239),...at(0,y+.049,v+.032),.119,copper,brass);
        if(j===1)beam(...at(s*1.667,y+.791,v-.176),...at(0,y-.09,v+.056),.041,cold,1);
      }
    }
    for(const s of sides){
      const p=(u,h,v)=>corner(u*s,h,v);
      for(const [a0,b,c,e] of [[64,6.29,81,6.29],[81,6.29,86.77,5.29],
        [86.77,5.29,89.79,3.16],[89.79,3.16,92.38,1.88],[92.38,1.88,94.47,1.52]]){
        beam(...p(.212,a0,b),...p(.212,c,e),.317,gunmetal,brass);
        beam(...p(.108,a0,b+.21),...p(.108,c,e+.21),.076,copper,brass);
        beam(...p(.039,a0,b+.18),...p(.039,c,e+.18),.063,cold,1);
      }
    }
    // Projecting feathers catch a cool rim. Their roots are pinned into
    // the casing by transverse saddles, never balanced on the end point.
    const high=i%2===0;
    put('finBlade',...corner(0,76.27,6.335),1.636,high?12.98:9.84,1.661,
      steel,brass,a+arc/2,0,-.096);
    put('finBlade',...corner(0,76.63,6.436),.823,high?12.66:9.521,1.704,
      teal,14,a+arc/2,0,-.091);
    for(const [y,r,v] of [[78.34,6.28,1.64],[83.624,6.029,1.312],[86.529,5.421,.918]]){
      put('filet',...corner(0,y,r),v,.259,.718,brassDark,brass,a+arc/2);
      put('socket',...corner(0,y,r+.392),.301,.254,.301,gilt,brass,a+arc/2,0,turn);
    }
    const k=at;
    for(const s of sides){
      const q=s*1.752;
      beam(...k(q,86.711,4.842),...k(.797*s,89.772,2.914),.214,copper,brass);
      beam(...k(.797*s,89.772,2.914),...k(.411*s,92.451,1.63),.111,steel,brass);
      beam(...k(.411*s,92.451,1.63),...k(0,94.669,1.361),.076,gilt,brass);
    }
    put('finBlade',...at(0,93.078,1.577),.88,4.583,.79,teal,brass,a,0,-.172);
    put('finBlade',...at(0,93.261,1.623),.461,4.361,.86,copper,brass,a,0,-.161);
    rail(0,79.068,5.726,.357,3.439,.124,0x387f8b,1);
  }

  for(let i=0;i<8;i++){
    const a=i*arc,at=face(a);
    work.box(...at(0,72.079,5.78),.297,17.74,.172,0x318793,1,a);
    work.put('finBlade',...at(0,80.136,5.87),2.12,5.36,1.45,0x365664,brass,a,0,-.198);
    const panels=kiteShutters(i);
    for(const [r,y,w] of panels){
      work.put('honey',...at(0,y,r-.169),w,.341,w,rust,brass,a,0,turn);
      work.box(...at(0,y,(5.7+r)/2),.52,.521,r-5.7,steel,brass,a);
    }
    const [X,,Z]=at(0,0,11);
    work.near(X,Z,d=>{
      cage(d,at,a,i);
      for(const panel of panels)shutter(d,at,a,...panel);
    });
  }
}
