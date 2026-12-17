// The box over the western arcade is carried by two through ties. The
// octagonal opening stays in the original partition, a bay east of the light.
function yanwuSpandrel(work){
  const {T,geo,mat,put,patch,sides,roundBeam}=work;
  const {at,lay,yaw}=yanwuLoge(work);
  const {west}=yanwuPlan.lodge;
  const {PI,sin,cos}=Math,turn=yaw+PI/2;
  const ox=0x53261f,red=0x7d3525,umber=0x3f241f,ink=0x282425;
  const brass=0x93623a,gold=0xc29760,celadon=0x3c5049;
  const {lacquer,gilt,steel}=mat;
  const side=(key,u,h,d,w,b,t,color,kind,roll=0)=>
    put(key,...at(u,h,d),w,b,t,color,kind,turn,roll);
  const join=west-.206,span=2.157,outer=join-span,centre=join-span/2;
  const front=.173,back=2.943,mid=(front+back)/2;
  const tie=(h,d,b,t,c)=>lay('rail',centre+.084,h,d,span+.432,b,t,c,lacquer);

  // The adjoining gallery stops a bay short of this window. Run each
  // joist through its last pier and brace the exposed end from below.
  for(const d of [front,mid,back]){
    lay('rail',centre+.584,-.181,d,span+1.559,.377,.287,umber,lacquer);
    lay('plate',outer-.112,-.174,d,.138,.303,.349,ox,lacquer);
    lay('plate',outer-.183,-.174,d,.057,.127,.144,brass,gilt);
    const dx=1.794,dy=.838;
    lay('rail',join-.59,-.666,d,Math.hypot(dx,dy),.242,.176,red,lacquer,-Math.atan2(dy,dx));
  }
  side('rail',outer,-.242,mid,3.257,.261,.243,red,lacquer);
  side('rail',outer-.089,4.804,mid,3.352,.166,.428,umber,lacquer);
  side('rail',outer-.228,4.839,mid,3.48,.073,.267,celadon,mat.glaze);
  lay('box',centre+.094,4.892,mid,span+.662,.183,3.315,celadon,mat.glaze);

  // The ties meet the partition's posts at sill and eave height. The
  // lower pair carry the floor boards and the upper pair carry the roof.
  lay('box',centre,.079,mid,span+.196,.158,3.046,umber,lacquer);
  lay('box',centre,4.732,mid,span+.235,.129,3.062,ox,lacquer);
  for(const d of [front,back]){
    tie(.217,d,.286,.266,ox);
    tie(4.361,d,.356,.25,umber);
    tie(4.602,d,.142,.296,red);
    for(const u of [outer,join]){
      lay('stile',u,2.273,d,.207,4.378,.202,red,lacquer);
      lay('plate',u,.337,d,.246,.151,.249,umber,lacquer);
      lay('plate',u,4.089,d,.293,.214,.279,ox,lacquer);
      lay('plate',u,4.198,d,.327,.042,.298,brass,gilt);
      lay('box',u,4.34,d,.112,.129,.308,0x985737,mat.woodEnd);
    }
    for(const [h,b,t] of [[.539,.104,.177],[1.488,.166,.201],[3.984,.167,.189]]){
      lay('rail',centre,h,d,span-.128,b,t,red,lacquer);
    }
    lay('plate',centre,.893,d,span-.16,1.128,.104,0x693126,lacquer);
    lay('box',centre,4.089,d,span-.17,.253,.091,ox,lacquer);
  }
  lay('box',centre,2.72,back,span-.151,2.506,.086,0xad7753,mat.plaster);
  for(const u of [outer,join]){
    for(const [h,b,t] of [[.235,.262,.245],[4.319,.268,.268],[4.595,.173,.206]]){
      side('rail',u,h,mid,2.953,b,t,ox,lacquer);
    }
  }
  for(const d of [.792,1.49,2.195])tie(4.561,d,.236,.127,red);

  // A warm plaster reveal behind the gong. The two open returns meet at
  // the south-west post. The tall lights are clear below the lattice heads.
  for(const [h,b,t] of [[.478,.138,.172],[1.515,.16,.201],[3.91,.132,.179],[4.098,.177,.167]]){
    side('rail',outer,h,mid,2.775,b,t,red,lacquer);
  }
  side('plate',outer,.904,mid,2.674,1.147,.111,0x713421,lacquer);
  side('box',outer,2.722,1.036,1.62,2.307,.09,0xb87a5d,mat.plaster);
  side('box',outer+.046,2.723,1.582,.465,2.301,.071,0x807467,mat.plaster);
  for(const d of [1.328,1.848]){
    side('stile',outer,2.729,d,.108,2.37,.187,ox,lacquer);
  }
  function grille(w,light){
    light('rail',0,3.396,w,.077,.136,ox,lacquer);
    light('rail',0,3.478,w,.034,.092,brass,gilt);
    light('rail',0,3.739,w,.036,.089,red,lacquer);
    for(let i=1;i<6;i++){
      const a=w*(i-3)/6;
      if(i%2)light('box',a,3.672,.027,.497,.069,red,lacquer);
      else light('stile',a,2.739,.037,2.366,.052,ox,lacquer);
    }
  }

  grille(span-.181,(key,a,h,...p)=>lay(key,centre+a,h,front,...p));
  grille(.942,(key,a,h,...p)=>side(key,outer,h,2.347-a,...p));

  // Pull the short curtain to the end of its rod. The gathers narrow
  // beneath the tie, then fan out again along the turned-up free hem.
  const clothU=outer+.351,rodH=3.98;
  roundBeam(at(clothU,rodH,.133),at(clothU,rodH,1.747),.026,umber,lacquer,'pole');
  for(const d of [.201,1.684]){
    lay('rail',outer+.172,rodH,d,.419,.083,.073,ox,lacquer);
    lay('bead',clothU,rodH,d,.082,.084,.093,brass,gilt);
  }
  const hem=s=>2.48+.937*(1-(1-s)**3)+.052*sin(PI*s*2);
  function drape(s,t){
    const bunch=Math.exp(-((t-.203)**2)*29),lift=s*s*(3-2*s);
    const bottom=hem(s),h=bottom+(rodH-bottom)*t;
    const d=.208+s*1.408-.113*bunch*(1-lift)+.074*(1-t)*(1-s);
    const f=PI*(s*12+.214*sin(4*s+3.46*t));
    const u=(.038*sin(f)+.015*cos(2*f)+.083*sin(PI*t))*(1-.64*bunch*(1-lift));
    return [-d,h,u,s,t];
  }
  patch('ywsnFold',42,17,drape);
  patch('ywsnHem',42,2,(s,t)=>{
    const [x,h,z]=drape(s,.019+.036*t);
    return [x,h,z+.008,s,t];
  });
  for(const [name,c] of [['ywsnFold',0xa65535],['ywsnHem',0xd39b5c]]){
    side(name,clothU,0,0,1,1,1,c,mat.felt);
  }
  for(let i=0;i<=6;i++){
    const [x,h,z]=drape(i/6,1);
    side('plate',clothU+z,h-.017,-x,.053,.105,.068,brass,gilt);
  }
  const loop=t=>{
    const s=.161*t,x=hem(s);
    const [a,h,z]=drape(s,(2.917+.179*t-x)/(rodH-x));
    return at(clothU+z+.011,h,-a);
  };
  work.line(loop,12,.014,brass,gilt);
  roundBeam(loop(0),at(clothU,2.908,front),.014,brass,gilt,'pin');
  roundBeam(loop(1),at(outer,3.126,.529),.014,brass,gilt,'pin');
  side('plate',outer+.073,3.126,.529,.081,.099,.085,brass,gilt);
  put('bead',...loop(1),.06,.085,.064,brass,gilt,yaw);

  // The upper mitres carry carved knees. A second, narrower step and
  // a cast vein turn down the diagonal, clear of the octagonal rebate.
  const knee=[[0,0],[.566,0],[.562,-.065],[.481,-.086],[.437,-.137],
    [.394,-.141],[.377,-.119],[.323,-.154],[.263,-.234],[.225,-.267],
    [.177,-.273],[.148,-.32],[.125,-.419],[.08,-.462],[.061,-.546],[0,-.55]];
  yanwuCarving(work,'ywsnKnee',knee,.111,.008);
  const midD=1.473;
  const cut=courtCasting(work,'ywsnK');
  for(const s of sides){
    const d=midD+s*1.295;
    const corner=(offset,size,thick,c)=>put('ywsnKnee',...at(west+offset,4.114,d),
      size,size,thick,c,lacquer,turn+(s<0?PI:0));
    corner(-.016,1.076,1.049,umber);
    corner(.092,1,1,red);
    corner(.157,.799,.342,ox);
    corner(-.246,.891,.851,red);
    for(const [x,y] of [[.096,-.068],[.267,-.048],[.047,-.297]]){
      put('pin',...at(west+.127,4.114+y,d-s*x),.036,.123,.036,brass,gilt,turn,0,PI/2);
      side('bead',west+.186,4.114+y,d-s*x,.036,.037,.027,gold,gilt);
    }
    const vein=(path,c,metal,edges=[],z=.176)=>cut.leaf(path.map(([x,y,w])=>
      [s*(x-1.295),4.114+y,z,w,.011]),c,metal,edges,2);
    vein([[.049,-.494,.002],[.065,-.425,.007],[.096,-.389,.009],
      [.123,-.298,.006],[.177,-.245,.009],[.217,-.241,.011],
      [.275,-.172,.006],[.343,-.12,.007],[.389,-.096,.011],
      [.426,-.109,.007],[.473,-.062,.006],[.529,-.043,.002]],brass,gilt,[],.148);
    vein([[.062,-.369,.003],[.093,-.226,.036],[.17,-.119,.053],
      [.267,-.095,.026],[.369,-.046,.003]],celadon,steel,[[0,.005,gold]]);
    vein([[.117,-.201,.007],[.088,-.146,.017],[.099,-.117,.012],
      [.127,-.127,.007],[.12,-.143,.003]],brass,gilt);
    vein([[.164,-.147,.004],[.214,-.155,.017],[.245,-.145,.012],
      [.272,-.128,.003]],gold,gilt);
  }
  cut.finish(...at(west,0,midD),turn);

  // The cross beam enters the long dark lintel. Its face turns through
  // ninety degrees at the mortise and the old brass line follows the arris.
  const beamFace=west+.257;
  side('rail',west+.157,4.377,midD,2.862,.393,.205,ink,lacquer);
  for(const [h,b,t,c,k] of [[4.201,.091,.156,umber,lacquer],[4.222,.014,.171,brass,gilt],
    [4.526,.083,.162,ox,lacquer],[4.493,.012,.166,brass,gilt]]){
    side('rail',west+.216,h,midD,2.875,b,t,c,k);
  }
  lay('rail',-4.698,4.422,1.138,2.075,.396,.118,ink,lacquer);
  for(const [h,b,t,c,k] of [[4.236,.071,.149,umber,lacquer],[4.258,.013,.162,brass,gilt],
    [4.559,.081,.151,ox,lacquer],[4.527,.012,.166,brass,gilt]]){
    lay('rail',-4.704,h,1.146,2.082,b,t,c,k);
  }

  // Cut the dark facing all the way to its backing. The same spline
  // guides the narrower gold strip down inside each rounded channel.
  function cloud(id,u,h,d,angle,stretch){
    const face=new T.Shape(),w=.474*stretch,b=.121;
    face.moveTo(-w,-b);face.lineTo(w,-b);face.lineTo(w,b);face.lineTo(-w,b);
    face.closePath();
    const inlay=courtCasting(work,id);
    function groove(points,c){
      const path=points.map(([x,y,r])=>[x*stretch,y,.009,r,.007]);
      const curve=new T.CatmullRomCurve3(path.map(([x,y])=>new T.Vector3(x,y,0)),false,'catmullrom',.379);
      const left=[],right=[],last=path.length-1;
      for(let j=0;j<=last*3;j++){
        const f=j/(3*last),v=curve.getPoint(f),a=curve.getTangent(f);
        const i=Math.min(last-1,Math.floor(j/3)),t=j/3-i;
        const r=path[i][3]*(1-t)+path[i+1][3]*t+.006;
        left.push(new T.Vector2(v.x+a.y*r,v.y-a.x*r));
        right.push(new T.Vector2(v.x-a.y*r,v.y+a.x*r));
      }
      face.holes.push(new T.Path(left.concat(right.reverse())));
      inlay.leaf(path,c,gilt,[],3);
    }
    groove([[-.431,-.058,.002],[-.275,-.03,.012],[-.161,.018,.009],
      [-.049,.011,.014],[.077,-.036,.016],[.159,-.037,.014],[.207,.016,.011],
      [.188,.069,.012],[.139,.083,.01],[.101,.054,.008],[.117,.02,.006],[.15,.033,.003]],gold);
    groove([[-.343,-.082,.002],[-.173,-.045,.011],[-.09,-.049,.008],
      [.029,-.081,.006],[.121,-.084,.002]],brass);
    groove([[.179,-.082,.002],[.256,-.011,.012],[.332,.023,.009],
      [.395,.003,.012],[.44,-.047,.002]],gold);
    if(stretch>1){
      groove([[-.287,.033,.001],[-.222,.077,.009],[-.157,.08,.011],
        [-.099,.062,.007],[-.038,.077,.002]],brass);
      groove([[.234,.053,.002],[.305,.084,.008],[.369,.067,.002]],brass);
    }
    const key=id+'Face';
    geo[key]=new T.ExtrudeGeometry(face,{depth:.021,bevelSize:.0025,
      bevelThickness:.0025,bevelSegments:1});
    put(key,...at(u,h,d),1,1,1,ink,lacquer,angle);
    inlay.finish(...at(u,h,d),angle);
  }
  cloud('ywsnWave',beamFace,4.36,2.184,turn,.99);
  cloud('ywsnCrest',-4.673,4.386,1.195,yaw,1.931);

  for(const u of [-5.633,-3.701]){
    lay('stile',u,4.406,1.176,.092,.429,.113,umber,lacquer);
    lay('stile',u,4.406,1.236,.014,.386,.017,brass,gilt);
    lay('plate',u,4.382,1.241,.088,.088,.023,red,lacquer,PI/4);
    lay('bead',u,4.382,1.257,.047,.046,.023,gold,gilt);
  }

  // The head of the middle tie is keyed into the deep fascia. Two
  // hanging lobes flank the projecting end grain and its bronze wedge.
  const head=[[-.236,.161],[.236,.161],[.209,.09],[.151,.053],[.103,-.026],
    [.09,-.101],[.041,-.131],[0,-.17],[-.041,-.131],[-.09,-.101],
    [-.103,-.026],[-.151,.053],[-.209,.09]];
  yanwuCarving(work,'ywsnHead',head,.189,.009);
  side('ywsnHead',beamFace+.059,4.519,midD,1,1,1,umber,lacquer);
  side('ywsnHead',beamFace+.161,4.529,midD,.86,.852,.172,ink,steel);
  side('plate',beamFace+.199,4.617,midD,.384,.112,.123,ox,lacquer);
  side('rail',beamFace+.244,4.569,midD,.385,.017,.041,brass,gilt);
  side('plate',beamFace+.225,4.647,midD,.194,.154,.139,0x71412c,mat.woodEnd);
  side('plate',beamFace+.298,4.642,midD,.066,.071,.023,brass,gilt,PI/4);
  const sprig=courtCasting(work,'ywsnBud');
  sprig.pair([[.002,-.116,0,.005,.009],[.042,-.067,0,.012,.008],
    [.063,-.012,0,.011,.008],[.091,.011,0,.007,.008],[.141,.037,0,.003,.008]],gold,gilt,[],3);
  sprig.pair([[.007,-.083,0,.003,.011],[.021,-.016,0,.016,.012],
    [.049,.023,0,.003,.008]],brass,gilt,[],3);
  sprig.pair([[.012,-.129,0,.002,.006],[.058,-.098,0,.006,.007],
    [.079,-.048,0,.003,.006],[.109,.002,0,.005,.006],[.158,.02,0,.002,.006]],brass,gilt,[],2);
  sprig.finish(...at(beamFace+.178,4.529,midD),turn);
}
