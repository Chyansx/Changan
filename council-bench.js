// The back bench is staggered in depth as well as elevation. Short
// flights behind the two scribes lead up to the flanking galleries.
function councilBench(work,f){
  const {T,put,mat,joinery,turned,sides,patch,line}=work;
  const {gilt,steel,lacquer,china}=mat;
  const {PI,sin,cos}=Math;
  const {piece,rail,pine,oak,ink,green,brass,honey}=f;
  const {head,back,bench,wall}=councilPlan;
  const cutL=-2.204,cutR=3.426,level=2.471;
  const sea=0x416446,leaf=0xb8b066,teal=0x68c5bc;
  function base(l,r,b,t,y,top,color){
    put('box',.5*(l+r),.5*y,.5*(b+t),r-l,y,t-b,color,lacquer);
    put('box',.5*(l+r),y+.5*(top-y),.5*(b+t),r-l+.009,top-y,t-b+.008,0xa8754c,mat.boards);
  }
  base(cutL,cutR,-11.402,bench,.508,.592,oak);
  base(cutL,cutR,back,-11.405,.942,head,oak);
  base(-2.168,2.168,back,-12.572,3.017,3.116,ink);
  // Three treads at the foot of the tall chair. A second pair of
  // flights is recessed behind the parapet rather than blocking the view.
  for(let j=0;j<3;j++){
    const z=-10.513-.301*j;
    const y=.592+(head-.592)*(j+1)/3;
    // The last step opens beneath the two low points of the casting.
    const tread=(x,w)=>{
      put('box',x,(y+.512)*.5,z-.15,w,y-.512,.301,oak,lacquer);
      put('rail',x,y-.024,z-.13,w+.031,.05,.333,0xb6824f,mat.boards);
      put('rail',x,y-.041,z+.049,w+.023,.018,.031,brass,gilt);
      const count=Math.round(w/.829);
      for(let i=0;i<count;i++){
        const q=x+w*((i+.5)/count-.5);
        put('rail',q,y-.085,z+.023,w/count-.046,.079,.061,ink,lacquer);
        put('rail',q,y-.086,z+.056,w/count-.138,.057,.01,0xc48442,gilt);
        put('shield',q,y-.086,z+.062,.061,.061,.014,honey,gilt);
      }
    };
    if(j<2)tread(.453-.151*j,3.215+.302*j);
    else{
      tread(-1.253,1.005);
      tread(1.436,1.254);
    }
  }
  turned('benchCup',[[.001,.016],[.046,.016],[.056,.007],[.052,0],[.063,.002],[.06,.025],
    [.083,.042],[.085,.077],[.078,.086],[.074,.082],[.066,.041],[.044,.022],[.001,.022]],12);
  turned('benchEye',[[.22,-.07],[.48,-.07],[.49,0],[.38,.068],[.3,.04],[.22,.04],[.22,-.07]],16);
  const crest=(u,y,z,k=1)=>{
    put('benchEye',u,y,z,.289*k,.352*k,.318*k,brass,gilt,0,0,PI/2);
    put('pole',u,y,z+.003*k,.174*k,.043*k,.158*k,ink,steel,0,0,PI/2);
    put('benchEye',u,y,z+.031*k,.162*k,.169*k,.169*k,teal,mat.aqua,0,0,PI/2);
    put('bead',u,y,z+.037*k,.07*k,.072*k,.041*k,honey,gilt);
  };
  // The copper edge of the pierced lower frieze rises in three uneven
  // hills. The strokes on the painted screen pass behind the solid edge.
  const profile=u=>.25+.379*sin(PI*u)**2+.104*sin(3.73*PI*u+.331)+.052*cos(7.8*PI*u);
  patch('benchHill',42,5,(u,t)=>{
    const [v,d]=[[0,-.032],[0,.041],[.935,.043],[1,.027],[1,-.037],[0,-.032]][Math.round(t*5)];
    return [u-.5,v*profile(u),d,u,v];
  });
  patch('benchRidge',42,2,(u,v)=>[u-.5,profile(u)-.04+.044*v,.044-.021*v*v,u,v]);
  function setDesk(cx,y,z,i){
    const dir=i%2?1:-1;
    for(let j=0;j<(i%3)+1;j++){
      put('plate',cx+.277*dir,y+.02+j*.041,z+.055,.31,.042,.213,j%2?sea:0x733228,lacquer,.08*j);
      put('box',cx+.277*dir,y+.02+j*.041,z+.062,.283,.026,.218,0xd9b47c,mat.paper,.08*j);
    }
    put('benchCup',cx-.407*dir,y-.002,z+.063,1,1,1,i%2?0xbec8ac:green,china);
    put('pole',cx-.407*dir,y+.053,z+.063,.147,.007,.147,0x804018,china);
    put('box',cx-.057*dir,y+.003,z-.131,.337,.008,.219,0xefdaab,mat.ink,.092*dir);
    put('pin',cx-.057*dir,y+.013,z-.176,.015,.264,.015,0x402b25,lacquer,.171,PI/2);
  }
  for(const [l,r,n,sign]of [[-wall+.092,cutL,6,-1],[cutR,wall-.865,5,1]]){
    const length=r-l,mid=(l+r)*.5,interval=length/n;
    // The left return turns through a quarter circle before reaching
    // the screen. Leave its landing clear of the three judges' places.
    const turn=-10.256,end=-11.165;
    const gallery=(a,b,z1,z2)=>base(a,b,z1,z2,level-.117,level,0x684331);
    if(sign<0){
      gallery(l,r,turn,bench);
      gallery(l,r-1.18,end,turn);
      gallery(l,r,back,end);
    }else gallery(l,wall,back,bench);
    const face=bench+.038;
    for(const [h,width,d,c,m]of [[.089,.222,.191,ink,lacquer],[.24,.109,.204,brass,gilt],
      [1.056,.165,.175,ink,lacquer],[1.159,.077,.196,brass,gilt],
      [2.579,.082,.226,ink,lacquer],[2.663,.041,.236,brass,gilt],
      [2.995,.083,.243,0x986134,lacquer],[3.083,.131,.388,pine,lacquer],
      [3.184,.087,.773,0x9c6136,lacquer]]){
      joinery(mid,h,face,length+.08,width,d,c,m);
    }
    for(let j=0;j<=n;j++){
      const x=l+j*interval;
      put('stile',x,1.708,face,.122,2.733,.163,pine,lacquer);
      put('stile',x,2.487,face+.133,.137,1.131,.06,green,china);
      put('shield',x,1.924,face+.127,.195,.247,.148,sea,china);
      put('shield',x,1.901,face+.196,.068,.093,.042,honey,gilt);
      for(const k of [-1,1]){
        put('stile',x+.065*k,2.454,face+.164,.012,1.004,.013,brass,gilt);
        put('plate',x+k*.062,2.965,face+.13,.069,.212,.081,brass,gilt,0,-k*.683);
      }
      if(j===n)continue;
      const u=x+interval*.5;
      put('panel',u,1.901,face+.005,interval-.066,1.426,1,0xbf9d6e,mat.scroll);
      const high=.867+.267*sin(j*1.613+sign);
      put('benchHill',u,1.166,face+.056,interval-.011,high,1,sea,lacquer);
      put('benchRidge',u,1.166,face+.056,interval-.011,high,1,leaf,gilt);
      put('box',u,2.817,face-.027,interval-.107,.311,.064,ink,lacquer);
      crest(u,2.809,face+.06,.955);
      for(const k of sides){
        put('rail',u+k*interval*.277,2.819,face+.037,interval*.338,.053,.084,pine,lacquer);
        put('plate',u+k*interval*.289,2.819,face+.09,.094,.094,.041,brass,gilt,0,PI/4);
        put('bead',u+k*interval*.289,2.819,face+.116,.046,.046,.018,teal,mat.aqua);
        put('plate',u+k*interval*.372,2.927,face+.025,interval*.119,.12,.088,green,china);
      }
      // A matching set of writing trays and folded cushions for the back row.
      put('plate',u,level+.068,bench-.877,.872,.141,.812,0x59614a,mat.felt);
      setDesk(u,3.228,face-.098,j);
      for(const a of sides)put('plate',u+a*.433,2.845,bench-.309,.156,.71,.201,oak,lacquer);
    }
    rail(mid,level,back+.482,length-.191,n,PI,1.222);
    const side=sign<0?r-.116:l+.116;
    if(sign<0){
      rail(side,level,-9.404,1.624,2,PI/2,1.034);
      rail(side,level,-11.923,1.389,2,PI/2,1.034);
      for(const z of [turn+.052,end-.052])rail(cutL-.652,level,z,1.061,1,0,.926);
    }else rail(side,level,-10.137,2.972,3,PI/2,1.034);
    // The tail of the two galleries steps back to the speaker's chair.
    const x=sign<0?r+.447:l-.453;
    for(let i=0;i<10;i++){
      const y=.592+(level-.592)*(i+1)/10;
      if(sign<0&&i>=6){
        const u=r-(i-5.5)*.295;
        put('box',u,y*.5,(turn+end)/2,.295,y,turn-end,oak,lacquer);
        put('rail',u+.014,y-.019,(turn+end)/2,turn-end,.046,.318,0x955b36,lacquer,PI/2);
      }else{
        const run=sign<0?.25:.29;
        const z=sign<0?turn+run*(5.5-i):bench-.6-run*(i+.5);
        put('box',x,y*.5,z,.902,y,run,oak,lacquer);
        put('rail',x,y-.019,z+.015,.922,.046,run+.036,0x955b36,lacquer);
      }
    }
    if(sign<0){
      const turnLevel=.592+.6*(level-.592);
      base(cutL,cutL+.888,end,turn,turnLevel-.086,turnLevel,oak);
    }else gallery(x-.457,l,-12.836,bench-3.5);
    // A short flight at the back reaches the three high seats.
    if(sign>0){
      const width=cutR-2.168;
      for(let i=0;i<4;i++){
        const u=cutR-width*(i+.5)/4,y=level+(3.116-level)*(i+1)/4;
        put('box',u,y*.5,-13.459,width/4,y,1.246,oak,lacquer);
        put('rail',u+.013,y-.019,-13.459,1.242,.043,width/4+.033,pine,mat.boards,PI/2);
      }
    }else rail(-2.167,3.116,-13.453,1.665,2,PI/2,.884);
    joinery(x-sign*.431,1.141,bench-.353,.085,1.118,.438,oak,lacquer);
    joinery(x-sign*.431,1.698,bench-.35,.135,.094,.473,brass,gilt);
    const a=sign<0?cutL:cutR;
    joinery(a,2.116,bench-.241,.266,1.926,.316,green,lacquer);
    joinery(a,2.92,bench-.143,.329,.265,.429,pine,lacquer);
    joinery(a,3.158,bench-.137,.452,.109,.56,brass,gilt);
  }
  for(const x of [-1.32,0,1.32]){
    put('plate',x,3.185,-13.119,.941,.146,.864,green,mat.felt);
    put('plate',x,3.24,-13.119,.912,.051,.842,0xb59251,mat.felt);
  }
  // Paired writing stations in the hollow below the wheel.
  // A long raised tendril turns over the wash of distant hills. Three
  // strokes share a root and taper separately at the curled tips.
  const vines=[
    [[-.406,-.113,3],[-.319,-.067,12],[-.18,-.041,16],[-.033,.041,12],
      [.127,.077,18],[.219,.133,10],[.332,.115,16],[.348,.044,12],[.251,.022,9],[.244,.077,6],[.303,.079,3]],
    [[-.324,-.069,7],[-.242,.022,13],[-.238,.097,11],[-.288,.113,7],[-.304,.071,3]],
    [[-.235,.027,7],[-.163,.1,17],[-.074,.108,7],[-.135,.044,13],[-.201,.019,3]],
    [[.176,.103,8],[.074,.059,13],[.033,-.042,17],[.109,-.121,9],
      [.204,-.103,13],[.19,-.046,9],[.142,-.058,6],[.153,-.082,3]],
    [[.04,-.033,7],[-.041,-.087,16],[-.127,-.114,4],[-.083,-.069,13],[.019,-.012,4]],
    [[.186,-.05,6],[.265,-.027,15],[.346,-.066,5],[.288,-.076,9],[.205,-.057,3]]
  ].map(points=>new T.CatmullRomCurve3(points.map(([u,v,w])=>new T.Vector3(u,v,w*.001))));
  for(const s of sides){
    const x=.578*s,y=.592;
    const {part}=piece(x,y,bench+.048);
    part('plate',0,.233,0,1.136,.473,.628,oak);
    part('plate',0,.244,.313,1.028,.406,.048,brass,gilt);
    part('box',0,.244,.337,.989,.384,.013,0xc49c62,mat.scroll);
    for(const q of sides)part('stile',q*.528,.227,.34,.052,.475,.048,honey,gilt);
    for(const q of sides){
      part('rail',0,.243+q*.173,.345,.982,.016,.009,honey,gilt);
      part('stile',q*.474,.242,.345,.017,.357,.01,honey,gilt);
      for(const v of sides){
        part('plate',q*.442,.243+v*.147,.353,.06,.053,.017,brass,gilt);
        part('shield',q*.441,.243+v*.146,.362,.032,.036,.014,ink,steel);
      }
    }
    for(const [i,vine]of vines.entries()){
      const point=t=>{
        const p=vine.getPoint(t);
        return [x+p.x,y+.244+p.y,bench+.392];
      };
      line(point,(vine.points.length-1)*4,t=>vine.getPoint(t).z,i%3===2?green:0x834421,steel);
      if(i%3===0)line(t=>{
        const [u,v,w]=point(t);
        return [u,v,w+vine.getPoint(t).z*.91];
      },(vine.points.length-1)*4,.0025,honey,gilt);
    }
    part('rail',0,.489,.008,1.154,.073,.743,0x99542b);
    part('rail',0,.51,.376,1.141,.024,.036,honey,gilt);
    part('plate',0,.074,-.844,.922,.156,.82,green,mat.felt);
    setDesk(x,y+.526,bench,s>0?3:2);
  }
}
