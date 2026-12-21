// Two timber needles socket into the back face of gsCogSpine. Their
// other ends sit on a crosshead above the two feet on the north quay.
function guishiBelfry(work){
  const {T,geo,mat:m,sides,put,turned,surfaceGeometry}=work,p=guishiPaint;
  const {cos,sin,abs,PI,max,min}=Math;
  const X=-15.392,Z=-26.32,key='gsWatchbar',rand=guishiRandom(5207);
  const bay=courtBay(work,X,Z,0),{at,lay}=bay;
  const runner=(u,y,z,w,h,d,f)=>put('rail',...at(u,y,z),d,h,w,...f,PI/2);
  const oak=[p.wood,m.oak],warm=[p.teak,m.oak],end=[0x906549,m.oak],
    brown=[0x5a392c,m.ironwood],dark=[p.ebony,m.inkwood],iron=[0x443a35,m.iron],
    shoe=[0x735542,m.bronze],worn=[0x987044,m.bronze],tile=[0x545353,m.glaze];
  const brace=(a,b,w,finish=brown)=>work.beam(...at(...a),...at(...b),w,...finish);
  const turnedPart=(name,pts,n)=>{
    turned(key+name,pts,n);
    geo[key+name].normalizeNormals();
  };
  const porch=[0,1,2,3].map(i=>courtBay(work,X,Z,i*PI/2));
  const aft=-2.55,feet=[-1.855,-.423];
  for(const u of feet){
    lay('plate',u,.104,aft,.606,.208,.612,p.stone,m.ashlar);
    lay('plate',u,.236,aft,.521,.092,.524,p.ash,m.ashlar);
    lay('shaft',u,2.411,aft,.373,4.223,.373,...brown);
    lay('foot',u,.269,aft,.59,.63,.59,p.stone,m.ashlar);
    lay('collar',u,.446,aft,.79,.836,.79,...iron);
    for(const y of [.772,.884,3.575,4.088]){
      lay('pole',u,y,aft,.404,y>4?.127:.052,.404,...shoe);
      for(const s of sides)lay('pin',u,y,aft+s*.202,.032,.024,.032,...worn,0,PI/2);
    }
    lay('plate',u,4.324,aft,.494,.24,.453,...oak);
    lay('plate',u,4.424,aft,.572,.106,.54,...warm);
  }
  lay('rail',-.73,4.658,aft,3.126,.39,.404,...oak);
  lay('rail',-.834,4.889,aft,3.328,.137,.537,...warm);
  for(const [i,u]of feet.entries()){
    const s=i?-1:1;
    brace([u,3.539,aft],[u+s*.587,4.593,aft],.163,oak);
    brace([u,3.621,aft],[i?.703:-.54,5.048,-1.272],.206);
    lay('plate',u,3.627,aft+.174,.21,.286,.086,...iron);
    lay('pin',u,3.628,aft+.222,.073,.075,.073,...shoe,0,PI/2);
  }
  // The face of the stone is turned by -.075 rad. Vary the tenon
  // lengths so the ends of the beams stop within the first stone bed.
  for(const [i,u]of [-.538,.722].entries()){
    const tip=i?3.248:3.156,root=-2.818,seat=tip-.396;
    runner(u,5.123,(tip+root)/2,.312,.406,tip-root,brown);
    for(const z of [seat,-2.445,-1.44,.026,1.514]){
      lay('plate',u,5.095,z,.34,.401,.127,...iron);
      lay('pin',u,4.887,z,.088,.048,.088,...shoe);
    }
    lay('plate',u,4.941,seat,.476,.681,.345,...iron);
    lay('plate',u,4.627,seat,.521,.096,.453,...shoe);
    brace([u,4.596,seat],[u,5.069,1.911],.191,oak);
    for(const s of sides)lay('pin',u+s*.148,4.789,seat-.19,.06,.09,.06,...worn,0,PI/2);
    // West end repair. Two straps and a timber fishplate bridge the split.
    if(!i){
      runner(u-.168,5.072,-.714,.067,.214,1.025,end);
      for(const d of [-1.124,-.313]){
        lay('plate',u-.021,5.093,d,.397,.391,.078,...iron);
        lay('pin',u-.219,5.071,d,.057,.085,.057,...worn,PI/2);
      }
    }
  }
  for(const d of [-1.52,-.774,0,.774,1.52]){
    lay('rail',-.312,5.423,d,3.027,.249,.246,...oak);
    lay('rail',0,5.582,d,3.577,.14,.204,d===-.774?end[0]:warm[0],m.oak);
    for(const s of sides)lay('plate',s*1.781,5.577,d,.043,.125,.178,...brown);
  }
  for(const s of sides){
    runner(s*1.51,5.625,0,.205,.198,3.56,brown);
    lay('rail',0,5.635,s*1.683,3.621,.203,.149,...oak);
    for(const d of [-1.517,1.517]){
      brace([s<0?-.545:.724,4.977,d],[s<0?-1.479:1.04,5.429,d],.163);
      lay('plate',s*1.471,5.561,d,.16,.216,.306,...iron);
      lay('pin',s*1.469,5.553,d,.078,.328,.078,...shoe,0,PI/2);
    }
  }
  // A shut access hatch fits between two joists. Its short planks
  // have their own cut edges, hinge leaves and a lifting ring below.
  for(let i=0;i<13;i++){
    const d=(i-6)*.247,colour=[0x6a4839,0x76513f,0x644233,0x855944][i%4];
    const plank=(u,w,c=colour)=>lay('gsBoard'+(i%2),u,5.686,d,w,.119,.242,c,m.oak);
    if(i===7||i===8){
      plank(-1.555,.303);plank(-1.057,.671,i===7?0x825c40:0x805038);plank(.498,2.411);
    }else plank(0,3.413);
  }
  for(const u of [-1.273,-.849]){
    runner(u,5.607,.373,.07,.062,.481,warm);
    runner(u,5.571,.25,.041,.039,.249,iron);
    lay('pin',u,5.557,.321,.032,.048,.032,...shoe);
    lay('plate',u,5.518,.117,.091,.135,.071,...iron);
    lay('pole',u,5.566,.139,.067,.126,.067,...iron,PI/2);
  }
  lay('plate',-1.071,5.609,.511,.136,.092,.116,...iron);
  lay('gsLoop',-1.071,5.507,.511,.163,.173,.204,...shoe);

  // The forked arms are sawn from solid stock. The scoop underneath
  // leaves thicker seats at the timber keys and a small lip at each end.
  const arm=new T.Shape();
  arm.moveTo(-.5,.4);
  arm.lineTo(.5,.4);arm.lineTo(.495,.006);arm.lineTo(.412,-.057);
  arm.quadraticCurveTo(.371,-.42,.194,-.425);
  arm.lineTo(-.194,-.425);
  arm.quadraticCurveTo(-.371,-.42,-.412,-.057);
  arm.lineTo(-.495,.006);arm.closePath();
  const carved=geo[key+'Fork']=new T.ExtrudeGeometry(arm,{depth:.91,
    bevelThickness:.045,bevelSize:.014,bevelSegments:1,curveSegments:3});
  carved.translate(0,0,-.455);
  function bracket(face,u,h,r,scale){
    const place=(shape,x,y,z,w,t,d,f)=>face.lay(shape,u+x*scale,h+y*scale,r+z*scale,
      w*scale,t*scale,d*scale,...f);
    place('plate',0,0,0,.276,.159,.299,oak);
    place('plate',0,.224,.151,.149,.153,.176,oak);
    for(let i=0;i<2;i++){
      const reach=.152+.207*i,H=.098+i*.173,W=.489+.165*i;
      place('plate',0,H,reach-.054,.123,.119,.624,brown);
      place(key+'Fork',0,H+.05,reach,W,.144,.139,i?warm:oak);
      for(const s of sides)
        place('plate',s*(W*.5-.064),H+.138,reach,.108,.103,.188,end);
      place('plate',0,H,reach+.257,.095,.086,.029,end);
    }
    place('rail',0,.418,.359,.826,.09,.166,oak);
  }
  // Recessed plaster aprons and open lights below the bell floor.
  // The two windy faces have sliding shutters on the inner tracks.
  // Opposing members use the same bed. The crossing pair is set
  // four millimetres higher at the lap, including the return rails.
  const framing=(face,j)=>(shape,u,y,...args)=>face.lay(shape,u,y+(j%2)*.004,...args);
  const sill=5.728;
  for(const [j,face]of porch.entries()){
    const piece=framing(face,j);
    const r=1.472;
    piece('shaft',-r,6.531,r,.221,1.652,.221,...brown);
    piece('pole',-r,sill+.133,r,.244,.193,.244,...iron);
    for(const y of [5.964,7.011])piece('pole',-r,y,r,.235,.034,.235,...shoe);
    piece('rail',0,5.845,r,3.16,.172,.222,...oak);
    piece('rail',0,6.353,r,3.032,.121,.203,...warm);
    piece('rail',0,6.444,r+.032,2.869,.071,.199,...oak);
    piece('rail',0,7.133,r,3.214,.168,.218,...brown);
    piece('rail',0,7.249,r+.066,3.275,.076,.209,...warm);
    for(const s of sides){
      const u=s*.489;
      piece('stile',u,6.487,r,.136,1.284,.158,...oak);
      bracket(face,u,7.183,r,.929);
    }
    for(let k=-1;k<=1;k++){
      const x=k*.979;
      piece('plate',x,6.107,r-.045,.939,.433,.121,k===1?0xb7a286:0xc9b495,m.plaster);
      piece('rail',x,6.014,r+.026,.924,.043,.035,...warm);
      if(j>1&&k!==0){
        piece('plate',x,6.764,r-.03,.88,.624,.086,0xb79e7a,m.rice);
        for(let l=-2;l<=2;l++)piece('stile',x+l*.153,6.755,r+.042,.032,.626,.04,...brown);
        piece('rail',x,6.886,r+.061,.892,.036,.041,...warm);
      }else{
        piece(key+'Fork',x,7.009,r,.885,.156,.132,...oak,PI);
        for(const s of sides){
          piece('stile',x+s*.337,6.787,r,.05,.654,.07,...warm);
          piece('plate',x+s*.341,6.514,r,.086,.092,.098,...brown);
        }
      }
    }
    // A diagonal cantilever at each corner takes both return purlins.
    const [x,,z]=face.at(-r,0,r);
    const diagonal=courtBay(work,x,z,(j-.5)*PI/2);
    bracket(diagonal,0,7.173,0,1.053);
    piece('rail',0,7.577,1.807,3.728,.143,.152,...brown);
    piece('rail',0,7.704,1.341,2.936,.335,.165,...oak);
    piece('rail',0,7.945,1.265,2.735,.223,.201,...brown);
  }

  // The upper watch floor stands inside the lower hipped skirt. Its
  // open rails keep light passing behind the hanging bronze vessel.
  for(let i=0;i<9;i++)
    lay('rail',0,8.054,(i-4)*.277,2.489,.117,.274,i===3?0x95684a:p.teak,m.oak);
  for(const [j,face]of porch.entries()){
    const piece=framing(face,j);
    const r=1.032;
    piece('rail',0,8.091,1.237,2.565,.163,.126,...oak);
    piece('rail',0,8.174,1.246,2.567,.045,.147,...warm);
    piece('shaft',-r,8.971,r,.175,1.772,.175,...brown);
    piece('pole',-r,8.241,r,.207,.183,.207,...dark);
    for(const y of [8.351,9.483])piece('pole',-r,y,r,.194,.047,.194,...shoe);
    piece('rail',0,9.692,r,2.317,.165,.172,...oak);
    piece('rail',0,9.792,r+.04,2.392,.069,.154,...warm);
    piece('rail',0,9.926,1.332,2.813,.153,.163,...brown);
    const [x,,z]=face.at(-r,0,r);
    bracket(courtBay(work,x,z,(j-.5)*PI/2),0,9.589,0,.958);
    bracket(face,0,9.603,r,.778);
    for(const [h,t,b,f]of [[8.286,.103,.119,oak],[8.628,.052,.059,warm],[8.833,.097,.092,oak]]){
      piece('rail',0,h,1.163,2.36,t,b,...f);
    }
    for(let i=-2;i<=1;i++){
      const u=i*.569;
      piece('stile',u,8.545,1.163,.09,.826,.091,...brown);
      piece('plate',u,8.939,1.163,.114,.072,.126,...warm);
      piece('pin',u,8.83,1.213,.034,.029,.034,...shoe,0,PI/2);
      for(const s of sides)
        piece('stile',u+.284+s*.115,8.467,1.16,.038,.317,.055,...oak);
    }
    for(const s of sides){
      const offset=s*.768;
      piece('plate',offset,9.581,r,.529,.099,.149,...brown);
      piece('rail',offset,9.483,r,.533,.085,.103,...warm,s*.508);
    }
  }

  // The crown lug loops through a second eye let into the crossbeam.
  lay('rail',0,10.038,0,2.419,.202,.232,...brown);
  for(const s of sides)runner(s*.763,10.033,0,.162,.183,2.388,oak);
  lay('plate',0,9.959,0,.292,.195,.254,...iron);
  lay('gsLoop',0,9.906,0,.265,.255,.339,...shoe);
  put('gsLoop',...at(0,9.694,0),.236,.227,.259,...worn,PI/2);
  // A true return runs up inside the sound bow. The striker sits
  // just clear of the casting and hangs on a pair of fibre slings.
  turnedPart('Bell',[[.039,9.492],[.149,9.469],[.203,9.365],[.253,9.089],
    [.298,8.95],[.347,8.879],[.376,8.861],[.399,8.861],[.42,8.876],[.423,8.913],
    [.401,8.941],[.366,8.953],[.329,9.045],[.288,9.219],[.275,9.245],[.289,9.263],
    [.284,9.285],[.267,9.293],[.241,9.492],[.223,9.543],[.134,9.607],
    [.071,9.636],[.038,9.629],[.039,9.492]],40);
  lay(key+'Bell',0,0,0,1,1,1,0x6a5139,m.bronze);
  lay('pole',0,9.579,0,.124,.147,.124,...shoe);
  for(let i=0;i<12;i++){
    const a=PI*i/6;
    for(const y of [9.342,9.414]){
      const r=.266-(y-9.342)*.15;
      put('bead',...at(sin(a)*r,y,cos(a)*r),.045,.042,.032,...worn,a);
    }
  }
  lay('pole',.492,9.042,.305,.178,1.036,.178,...warm,0,PI/2);
  for(const d of [-.118,.711]){
    lay('pole',.492,9.042,d,.193,.083,.193,...shoe,0,PI/2);
    for(const s of sides)
      work.roundBeam(at(.492+s*.077,9.047,d),at(.74,10.011,d),.014,p.elm,m.cord,'pin');
  }

  // A single hip function sets the tiles, boarded soffit, flying rafters
  // and diagonal ribs. Four rotations share each buffer. Tile pitch is
  // measured across the building, so rolls stop at a hip without fanning.
  const pools=new Map();
  function buffer(name,finish){
    if(!pools.has(name))pools.set(name,{xyz:[],uv:[],idx:[],finish});
    return pools.get(name);
  }
  const clay=buffer('Pans',tile),lining=buffer('Boards',brown),
    runners=buffer('Rafters',warm),ridge=buffer('Ribs',[0x514b44,m.shingle]);
  function strip({xyz,uv,idx},n,rows,sample,reverse=false){
    for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
      const [x,y,z,u,v]=sample(2*i/n-1,j/rows),k=xyz.length/3;
      xyz.push(x,y,z);uv.push(u,v);
      if(!i||!j)continue;
      const a=k-n-2;
      if(reverse)idx.push(a,k,a+1,a,k-1,k);
      else idx.push(a,a+1,k,a,k,k-1);
    }
  }
  // Sweep a closed section, then close both cut ends with separate
  // vertices to preserve the hard edge between long grain and end grain.
  const square=[[-.82,-1],[.82,-1],[1,-.77],[1,.85],[.82,1],[-.82,1],[-1,.85],[-1,-.77]];
  const roll=[[-1,-.69],[-.92,-1],[.92,-1],[1,-.69],[.874,.39],[.57,.832],
    [.153,1],[-.153,1],[-.57,.832],[-.874,.39]];
  function sweep({xyz,uv,idx},n,sample,profile=square){
    const len=profile.length,base=xyz.length/3;
    const path=Array.from({length:n+1},(_,i)=>sample(i/n));
    for(let i=0;i<=n;i++){
      const [x,y,z,w,h]=path[i],k=xyz.length/3;
      const step=new T.Vector3().fromArray(path[min(n,i+1)])
        .sub(new T.Vector3().fromArray(path[max(0,i-1)])).normalize();
      const right=new T.Vector3(step.z,0,-step.x).normalize();
      const up=new T.Vector3().crossVectors(step,right);
      for(const [j,[a,b]]of profile.entries()){
        xyz.push(x+a*w*right.x+b*h*up.x,y+b*h*up.y,z+a*w*right.z+b*h*up.z);
        uv.push(i/n,j/len);
        if(i){
          const c=k+j,d=k+(j+1)%len;
          idx.push(c-len,d-len,c,c,d-len,d);
        }
      }
    }
    for(const i of [0,n]){
      const centre=xyz.length/3;
      xyz.push(...path[i].slice(0,3));uv.push(.5,.5);
      for(let j=0;j<len;j++){
        const a=3*(base+i*len+j),b=centre+1+j,c=centre+1+(j+1)%len;
        xyz.push(xyz[a],xyz[a+1],xyz[a+2]);uv.push(.5+.5*profile[j][0],.5+.5*profile[j][1]);
        if(i)idx.push(centre,b,c);else idx.push(centre,c,b);
      }
    }
  }

  turnedPart('PanEnd',[[.004,-.027],[.059,-.027],[.067,-.018],[.067,.014],
    [.059,.022],[.044,.019],[.012,.025],[.004,-.027]],10);
  const frost=courtCasting(work,key+'Terminal');
  function eave(outer,inner,y,rise,lift,count,rows,upper){
    const step=2*outer/count;
    function pt(u,t){
      const f=1-t,d=outer*f+inner*t;
      const h=y+rise*t*(.337+.663*t)+lift*abs(u)**4.38*f**2.67
        -.021*(1-u*u)*f*cos(u*3.67+.1);
      return [u*d,h,d];
    }
    function pan(u,t){
      const [x,h,d]=pt(u,t),course=x/step,rib=cos(2*PI*course);
      return [x,h+.012+.008*rib+.041*max(0,rib)**.67,d,course,t*(outer-inner)/.274];
    }
    const n=count*6;
    strip(clay,n,rows,pan);
    strip(lining,n,4,(u,t)=>{
      const [x,h,d]=pt(u,t);
      return [x,h-.11,d,x,d];
    },true);
    strip(lining,n,1,(u,t)=>{
      const [x,h,d]=pt(u,0);
      return [x,t?h-.11:pan(u,0)[1],d,x,t];
    },true);
    strip(lining,n,1,(u,t)=>{
      const [x,h,d]=pt(u,1);
      return [x,t?h-.11:pan(u,1)[1],d,x,t];
    });
    sweep(runners,22,t=>{
      const [x,h,d]=pt(2*t-1,0);
      return [x,h-.116,d-.019,.041,.046];
    });
    for(let i=1;i<count;i++){
      const u=i*2/count-1,[x,h,d]=pt(u,0);
      const tint=rand()<.11?0x766858:0x544e47;
      for(const face of porch)
        face.lay(key+'PanEnd',x,h-.011,d+.021,1,1,1,tint,m.shingle,0,PI/2);
      sweep(runners,4,t=>{
        const [u0,H,v]=pt(u,t*(upper?.506:.87));
        return [u0,H-.146,v,.044,.052];
      });
    }
    // A ridge of half-round caps and its dark backing timber carry
    // through the upturned corner. The snout curls back into the ridge.
    sweep(ridge,14,t=>{
      const [x,h,z]=pt(1,1-t);
      return [x,h+.087,z,.092-.031*(1-t),.098-.035*(1-t)];
    },roll);
    sweep(runners,9,t=>{
      const [x,h,z]=pt(1,t);
      return [x,h-.142,z,.097,.083];
    });
    const h=y+lift,r=outer;
    const tail=[[r-.246,h-.048,r-.246,.074,.073],[r-.109,h+.052,r-.109,.091,.095],
      [r+.019,h+.151,r+.019,.086,.093],[r+.125,h+.279,r+.125,.039,.037],
      [r+.162,h+.316,r+.162,.005,.006]];
    frost.leaf(tail,0x514b44,m.shingle,[],3);
    frost.leaf([[r-.182,h,r-.182,.082,.064],[r-.208,h+.15,r-.208,.073,.072],
      [r-.143,h+.228,r-.143,.059,.069],[r-.058,h+.191,r-.058,.037,.041],
      [r-.027,h+.177,r-.027,.013,.019]],0x62584a,m.shingle,[],3);
    for(const face of porch){
      face.lay('bead',r-.115,h+.248,r-.188,.033,.031,.033,...worn);
      face.lay('bead',r-.189,h+.248,r-.116,.033,.031,.033,...worn);
    }
  }
  eave(2.225,1.165,7.752,.358,.301,16,8,false);
  eave(1.784,.093,9.988,.676,.278,14,11,true);
  for(const [name,{xyz,uv,idx,finish}]of pools){
    geo[key+name]=surfaceGeometry(xyz,uv,idx);
    for(const face of porch)face.lay(key+name,0,0,0,1,1,1,...finish);
  }
  for(let j=0;j<4;j++)frost.finish(X,0,Z,j*PI/2);

  // The collar laps all four slopes. A weathered bronze bud seals
  // the square opening above the short crown post.
  lay('pole',0,10.373,0,.189,.667,.189,...brown);
  turnedPart('Cap',[[.061,-.075],[.217,-.071],[.244,-.05],[.248,-.017],
    [.19,.017],[.132,.038],[.159,.075],[.131,.106],[.073,.141],
    [.068,.19],[.113,.228],[.116,.275],[.066,.344],[.012,.427],
    [.008,.242],[.061,-.075]],24);
  lay(key+'Cap',0,10.664,0,1,1,1,...shoe);
}
