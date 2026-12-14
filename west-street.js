/* The shops are set back beyond a row of demountable booths. Leave the
   gaps between the houses open to the alleys and the upper railway. */
function buildWestStreet(kit,shop){
  const {mat,put,box,beam,roundBeam,line,joinery,patch,sides}=kit;
  const {frame,lamp,column,board,coin,scrollRoof,roof,swag,
    red,wine,blush,ebony,cedar,brown,teal,cream,gilt,brass,bronze,coal,stone}=shop;
  const {metal,cloth,lattice,block}=mat;
  const {PI,sin,abs}=Math;
  const floor=westPlan.street;

  function house(side,z,width,height,sign,trade,c,grand=false){
    const a=-side*PI/2,w=width,half=w*.5,foot=grand?13.99:14.766;
    const p=frame(side*foot,floor,z,a);
    const member=(x,y,d,u,h,v,color,k=0)=>box(...p(x,y,d),u,h,v,color,k,a);
    member(0,.214,-3,w+.36,.462,13.58,stone,block);
    member(0,.488,-3,w+.11,.168,13.028,coal,block);
    member(0,(height+.374)/2,-4.841,w-.3,height-.311,9.589,grand?0x98432b:0xcc925f,mat.lime);
    member(0,2.218,.051,w-.518,3.219,.165,ebony);
    member(0,4.954,1.201,w+.461,.372,3.688,wine);
    member(0,5.177,1.201,w+.794,.148,3.768,brass,metal);
    member(0,5.343,1.201,w+.584,.238,3.524,teal,mat.frieze);
    // Stepped back wall and short return facing the goods lane. The bay
    // width is shared with the front colonnade, as on a through shop.
    const n=grand?4:3,bay=(w-.858)/n;
    const rear=-9.641;
    member(0,1.011,rear,w-.286,.93,.277,0x796c64,block);
    member(0,4.658,rear,w-.086,.356,.447,brown);
    member(0,height-.791,rear,w-.019,.522,.537,0x602b25);
    for(let i=0;i<=n;i++){
      const x=(i-n/2)*bay;
      member(x,height*.5,rear,.274,height,.341,0x582926);
      if(i===n)continue;
      const u=x+bay*.5;
      member(u,height-2.561,rear-.071,bay*.754,2.148,.213,ebony);
      member(u,height-2.541,rear-.192,bay*.708,1.861,.091,0xac9166,lattice);
      member(u,height-2.541,rear-.279,.107,1.999,.121,ebony);
      member(u,height-3.712,rear-.19,bay*.806,.145,.572,wine);
      const gate=i===Math.floor(n/2);
      member(u,gate?2.166:2.976,rear-.127,bay*.741,gate?3.192:1.346,.147,
        gate?brown:0x9f7d58,gate?mat.board:lattice);
      if(gate){
        member(u,2.246,rear-.224,.107,3.091,.138,ebony);
        for(const d of [1.167,2.971])member(u,d,rear-.263,bay*.746,.116,.121,bronze,metal);
        for(const s of sides)put('bead',...p(u+s*.217,2.18,rear-.345),.151,.157,.181,brass,metal);
      }
    }
    for(const s of sides){
      const x=(half-.197)*s;
      member(x,height-1.461,-4.92,.214,.468,9.469,brown);
      for(const v of [-2.074,-4.737,-7.4]){
        member(x,height-2.862,v,.19,1.426,1.996,0x713a2d);
        member(x+.08*s,height-2.862,v,.181,1.213,1.673,0xb9986c,lattice);
      }
      member(x,4.656,-4.92,.19,.343,9.539,wine);
    }
    if(height>9.061){
      member(0,4.967,rear-.315,w,.227,1.405,0x324e56,mat.patina);
      member(0,5.137,rear-.717,w+.107,.097,.557,teal,mat.patina);
      for(const s of sides){
        member(s*1.957,3.966,rear-.623,.105,1.796,.111,ebony);
        lamp(...p(s*2.184,3.976,rear-.974),.407,.616,0xf09636,.547);
      }
    }
    for(let i=0;i<=n;i++){
      const x=(i-n/2)*bay;
      column(...p(x,.427,2.547),4.49,.394,c===teal?wine:red);
      const [X,,Z]=p(x,0,2.547);
      kit.bracket(X,Z,floor+3.823,a,.736);
      column(...p(x,5.26,.226),height-5.201,.315,red);
      if(i===n)continue;
      const u=x+bay/2;
      member(u,2.58,.201,bay-.17,2.297,.125,cream,lattice);
      member(u,1.164,.295,bay-.236,1.073,.384,teal,mat.frieze);
      member(u,1.786,.379,bay-.063,.131,.413,cedar);
      member(u,3.707,.321,bay,.219,.302,bronze,metal);
      member(u,height*.5+2.924,.111,bay-.148,height-6.026,.092,cream,lattice);
      member(u,height-.192,.21,bay,.487,.385,c,mat.frieze);
      for(const t of [-1,0,1]){
        member(u+t*bay*.232,2.714,.319,.086,1.926,.127,brown);
        member(u+t*bay*.249,height*.5+2.95,.189,.083,height-5.891,.131,wine);
      }
      if(i%2===0)swag(...p(u,4.816,2.911),bay,.911,a,grand?blush:red);
      lamp(...p(x+.368,3.32,2.784),.481,.78,0xffaf4d,1.081);
    }
    member(0,height-.359,.639,w+.321,.217,1.311,wine);
    member(0,height-.247,.689,w+.627,.131,1.541,brass,metal);
    const tile=side<0?(grand?0x374a52:0x394551):(grand?0x234e50:0x344453);
    roof(...p(0,height+.444,-4.336),w+2.042,13.531,grand?3.121:2.878,grand,a,
      grand?'hallRoof':'shopRoof',tile);
    // A second pitched hood faces the street. The coin signs stand above
    // the leading edge on stepped poles, independent of the deep hip roof.
    const hood=grand?height-1.188:5.784;
    scrollRoof(...p(0,hood,1.644),w+.691,5.763,grand?2.429:1.891,a,c,grand);
    board(sign,...p(0,grand?6.653:4.329,3.57),grand?5.287:4.653,grand?1.887:1.178,a);
    for(const t of sides){
      member(t*1.379,grand?7.566:4.979,3.307,.243,1.679,.452,wine);
      const x=(half-.868)*t;
      member(x,hood-.739,3.071,.17,.249,4.61,bronze,metal);
      member(x,hood-.739,4.997,.281,.386,.394,gilt,metal);
      if(grand||t===side){
        const y=hood-.961,high=grand?2.317:1.957;
        board(trade,...p(x,y-high*.5,5.146),.868,high,a-.314*side);
        for(const k of sides)roundBeam(p(x+k*.293,y,5.081),p(x+k*.293,y+.265,5.081),.027,brass,metal);
        kit.tassel(...p(x,y-high+.012,5.146),.137,.411,red,a);
      }
      if(!grand)continue;
      const u=2.126*t;
      member(u,hood+1.683,2.168,.097,3.442,.272,brass,metal);
      coin([17,18,19,16,20,22][trade-8]??23,...p(u,hood+3.059,2.471),2.24,a);
      swag(...p(half*.491*t,hood-.194,4.269),half-.12,1.457,a,blush);
      const hook=(half-1.921)*t;
      roundBeam(p(hook,hood+.062,4.118),p(hook,hood-.118,4.968),.042,bronze,metal);
      put('bead',...p(hook,hood-.118,4.968),.138,.145,.138,gilt,metal);
      lamp(...p(hook,hood-1.153,4.968),.763,1.211,0xffc359,.444);
    }
    if(grand){
      for(const t of sides){
        const x=half*.543*t;
        member(x,5.652,2.841,half-.981,.131,.136,wine);
        for(let i=-4;i<=4;i++)member(x+i*.631,5.316,2.803,.091,.736,.097,brass,metal);
      }
    }
  }
  for(const row of [
    [-1,13.6,13.714,8.243,7,27,0x335466],[-1,29.2,14.422,11.688,2,11,teal,true],
    [-1,46.936,16.176,10.276,4,10,0x277d70,true],[-1,63.31,13.54,8.861,3,13,0x293f5a],
    [1,15.147,13.759,10.164,6,11,0x3f6e68],[1,32.615,16.716,9.426,3,8,0x277872,true],
    [1,51.631,16.828,12.579,5,9,0x2d806f,true],[1,69.398,14.441,8.183,31,30,0x444d63]
  ])house(...row);

  // Two sloping lengths of cloth are tensioned over a ridge pole. Folded
  // edges, a stitched valance and the support rods follow the same path.
  // Sample the actual ridge and use exactly the same edge vertices for both
  // pieces. Only the unsupported cloth can sag. The beams stay straight.
  function awning(u,t){
    const front=t>=.5,v=abs(2*t-1),span=sin(PI*u);
    const z=-1.217+v*(front?2.125:-1.783);
    const slack=span*(.128*sin(PI*v)+.038*v*v);
    const pull=sin(17*PI*u+.63*t)+.56*sin(11*PI*u-1.73*t);
    const y=.986-.903*v-slack*(1-.283*pull);
    return [u-.5,y,z,u,.47+v*(front?.53:-.47)];
  }
  const cuts=60;
  patch('stallCover',cuts,16,awning);
  patch('stallHem',cuts,8,(u,v)=>{
    const [x,y,z]=awning(u,1),drape=abs(sin(5*PI*u))**.815;
    const fold=sin(17*PI*u+.90*v)+.49*sin(27*PI*u-1.87*v);
    const drop=.165+.213*drape+.027*sin(3*PI*u)+.012*fold;
    return [x,y-v*drop,z+v*(.032+.054*fold+.027*drape*v),u,v];
  });
  const traders=[];
  const types=[
    [['tea',11,teal],['silk',9,red],['spice',8,0xc78028],['porcelain',10,0x326581],['fruit',12,blush]],
    [['spice',8,blush],['fruit',12,0x256c66],['porcelain',10,red],['silk',9,0xe1371e],['tea',11,0x486475]]
  ];
  for(const side of sides)for(const [i,z] of westPlan.stalls.entries()){
    const [kind,sign,c]=types[side>0?1:0][i];
    const a=-side*PI/2;
    const p=frame(side*8.003,floor,z,a);
    const w=kind==='silk'?5.446:kind==='fruit'?4.127:4.793;
    const top=kind==='tea'?3.151:kind==='silk'?3.608:kind==='spice'?3.032:3.38;
    const shopBox=(u,h,v,W,H,D,color,k=0)=>joinery(...p(u,h,v),W,H,D,color,k,a);
    traders.push({p,a,w,kind});
    for(const t of sides){
      // Braced timber counters, with the stock behind the seller.
      for(const d of [.324,-.412]){
        shopBox(t*(w/2-.48),.473,d,.131,.933,.124,brown);
        shopBox(t*(w/2-.48),.13,d,.158,.173,.155,bronze,metal);
      }
      shopBox(0,.297,t*.392-.051,w-.7,.111,.093,cedar);
      shopBox(0,.752,t*.394-.049,w-.686,.174,.102,ebony);
      const u=(w*.5+.013)*t;
      for(const d of [-2.643,.617]){
        put('pin',...p(u,top*.5,d),.121,top+.146,.121,cedar);
        for(const y of [.227,top-.612,top-.112])put('pin',...p(u,y,d),.17,.177,.17,brass,metal);
        beam(...p(u,top-.735,d),...p(u-.592*t,top,d),.074,brown);
      }
      shopBox(u,top,-1.096,.157,.102,3.925,ebony);
      if(kind!=='fruit'){
        for(const d of [-2.976,.876]){
          beam(...p(u,top,d),...p(u,top+.856,-1.218),.114,brown);
        }
      }
      lamp(...p(u-t*.436,top-.673,.617),.399,.596,kind==='porcelain'?0xffc792:0xff9c2d,.361);
    }
    shopBox(0,.912,-.114,w-.419,.153,1.243,cedar,mat.board);
    shopBox(0,.611,.476,w-.641,.632,.057,c,mat.weave);
    shopBox(0,.276,.476,w-.659,.053,.079,gilt,metal);
    shopBox(0,.821,.481,w-.521,.091,.093,brass,metal);
    shopBox(0,.993,-.017,w-.63,.025,.94,kind==='porcelain'?0x3f3945:c,mat.weave);
    if(kind==='porcelain'||kind==='silk'){
      for(const t of sides)shopBox(t*(w*.5-.284),1.36,-2.48,.103,2.721,.168,ebony);
      for(const h of [.478,1.273,2.072])shopBox(0,h,-2.387,w-.369,.085,.672,brown,mat.board);
    }
    shopBox(0,top,.617,w+.541,.102,.119,wine);
    shopBox(0,top,-2.643,w+.541,.107,.12,wine);
    if(kind==='fruit'){
      westParasol(kit,shop,p,top,c,a);
    }else{
      shopBox(0,top+.862,-1.217,w+.583,.165,.145,cedar);
      for(const name of ['stallCover','stallHem'])put(name,...p(0,top,0),w+.448,1,1,c,cloth,a);
      for(const t of sides){
        const u=t*(w/2+.204);
        put('shield',...p(u,top+1.012,-1.21),.179,.584,.187,gilt,metal);
        line(v=>{
          const [,h,z]=awning(t>0?1:0,v);
          return p(u,top+h,z);
        },2,.031,gilt,metal);
      }
    }
    const x=(w*.5+.169)*side;
    board(sign,...p(x,top-1.072,.752),.539,1.177,a-.583*side);
    put('bead',...p(x,top-.322,.718),.131,.277,.116,gilt,metal);
    roundBeam(p(x,top-.541,.711),p(x,top,.711),.024,bronze,metal);
    kit.tassel(...p(x,top-1.663,.752),.12,.413,blush,a);
  }

  // Forked lantern posts and ribbons on the outer side of the channels.
  for(const side of sides){
    const posts=[];
    for(const [i,z] of [20.4,37.356,54.158,62.714].entries()){
      const x=side*(i===3?7.967:7.426),h=(i===3?10.043:6.002+.62*(i%2))+.569*side;
      put('pole',x,h*.5,z,.191,h,.191,0x6a3023);
      for(const y of [h-.11,h-.681,1.183,.411]){
        put('pole',x,y,z,.321,.132,.321,brass,metal);
      }
      put('postCollar',x,floor,z,.613,1.269,.613,coal,block);
      put('shield',x,h+.37,z,.364,1.297,.393,gilt,metal);
      for(const t of sides){
        line(q=>[x,h-.667+.519*q+.313*sin(q*PI*1.406),z+1.73*q*t],12,.078,teal,metal);
        put('bead',x,h-.449,z+1.731*t,.17,.206,.189,gilt,metal);
        lamp(x,h-1.423,z+t*1.731,.598,.837,0xffab42,.554);
      }
      posts.push([x,h-.191,z]);
    }
    for(let i=0;i<posts.length-1;i++){
      const [x,y,z]=posts[i],[X,Y,Z]=posts[i+1];
      line(t=>[x+t*(X-x),y+(Y-y)*t-1.227*sin(PI*t),z+(Z-z)*t],19,.019,bronze,metal);
      for(let j=1;j<7;j++){
        const t=j/7;
        lamp(x+t*(X-x),y+(Y-y)*t-1.227*sin(PI*t)-.387,z+(Z-z)*t,.349,.487,j%3?0xff993a:0xffe59e,.157);
      }
    }
  }
  return traders;
}

function westParasol(kit,shop,p,h,c,a){
  const {mat,put,patch,geo,line}=kit;
  const {brass,brown,gilt}=shop;
  const {PI,cos,sin}=Math;
  const point=(t,v)=>{
    const b=t*2*PI,r=v*(2.749-.029*cos(24*b));
    return [r*sin(b),.897-.871*v**1.713+.044*v*cos(24*b),r*cos(b)];
  };
  if(!geo.parasol)patch('parasol',96,8,(t,v)=>[...point(t,v),t,v]);
  const z=-1.092;
  put('parasol',...p(0,h,z),1,1,1,c,mat.shadeSilk,a);
  put('pole',...p(0,h*.5+.45,z),.111,h+.921,.111,brown);
  put('bead',...p(0,h+.952,z),.22,.331,.22,gilt,mat.metal);
  for(let i=0;i<24;i++){
    line(v=>{
      const [x,y,q]=point(i/24,v);
      return p(x,y+h-.029,q+z);
    },5,.021,brass,mat.metal);
  }
}
