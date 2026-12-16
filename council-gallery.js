// The light comes through the lower register on the west. Both sets of
// screens sit behind the posts, leaving a separate walk below the eaves.
function councilGallery(work,f,side){
  const {put,patch,mat,sides,geo,turned}=work;
  const {column,rail,corbel,tassel,lamp,piece,pine,oak,green,ink,brass,honey,iron}=f;
  const {gilt,steel,lacquer,china}=mat;
  const {wall,front,bench,entry,gables}=councilPlan;
  const {PI,sin,cos,abs,sqrt}=Math;
  const face=-side*PI/2,x=side*wall,postX=side*10.363;
  const posts=[bench,-7.127,-4.394,-2.14,.35,2.37,4.17,6.477,8.846,11.92,14.56,17.31,front];
  const east=side>0,bottom=z=>z>11.7?entry:councilPlan.side;
  const edge=0xb3854b,dark=0x392822,moss=0x45543b;
  const deep=0x354536,slate=0x4f5341,bone=0xf1be6e;

  if(!geo.gallerySilk){
    // A short split blind: a rounded lower corner, two hem bindings and
    // a central draw cord. The valance is thin enough to see the bars behind.
    const hem=u=>-.48-.826*sqrt(Math.max(.001,1-(2*u-1)**4));
    const silk=(u,v)=>[u-.5,hem(u)*v,.088*sin(u*PI)*v+.023*sin(u*PI*8+.65)*(.17+.83*v),u,1-v];
    patch('gallerySilk',28,8,silk);
    patch('galleryBinding',28,4,(u,v)=>{
      const [x,y,z]=silk(u,1);
      return [x,y+.113*v,z+.018+.015*sin(PI*v),u,v];
    });
    patch('galleryBraid',28,1,(u,v)=>{
      const [x,y,z]=silk(u,1);
      return [x,y+.049+.016*v,z+.036,u,v];
    });
    patch('galleryPaper',1,1,(u,v)=>[u-.5,v-.5,0,u,v]);
    // Recessed discs and two concentric rings. The central stalk and
    // expanding veins are real fretwork in front of the window paper.
    turned('galleryRound',[[.463,.013],[.463,-.012],[.51,-.012],[.508,.014],
      [.495,.021],[.47,.021],[.463,.013]],36);
    patch('galleryFeather',12,4,(u,v)=>{
      const t=sin(u*PI);
      return [(v-.5)*(.11*t+.001)+.09*t,.44*u,.015*t*sin(v*PI),u,v];
    });
    const wave=u=>.503*(1-abs(u-.5)*2)**2+.046*cos(4*PI*u);
    // A pitched crest in the otherwise continuous green fascia. Each
    // course returns into the balcony, including the carved soffit.
    patch('galleryRidge',32,9,(u,v)=>{
      const [y,z]=[[-.35,-.954],[-.35,-.218],[-.29,-.12],[-.275,.012],[-.243,.012],
        [-.077,.091],[-.022,.104],[.023,.065],[.027,-.954],[-.35,-.954]][Math.round(v*9)];
      return [(u-.5)*3.108,wave(u)+y,z,u,v];
    });
    patch('galleryCoping',32,4,(u,v)=>{
      const [y,z]=[[-.113,.093],[-.076,.132],[-.044,.135],[.007,.06],[.007,-.19]][Math.round(v*4)];
      return [(u-.5)*3.112,wave(u)+y,z,u,v];
    });
    patch('galleryGold',32,2,(u,v)=>[(u-.5)*3.115,wave(u)-.164+.035*v,.063+.02*sin(PI*v),u,v]);
    patch('galleryRelief',30,1,(u,v)=>[(u-.5)*3.088,-.513+(.209+wave(u))*v,-.108,u,v]);
  }
  function medallion(piece,w){
    const {part,line}=piece;
    const diameter=Math.min(1.51,w*.79),scale=diameter/1.51;
    part('galleryRound',0,0,0,diameter,1,diameter,oak,lacquer,0,0,PI/2);
    part('galleryRound',0,0,.012,diameter*.923,.773,diameter*.923,brass,gilt,0,0,PI/2);
    const branch=(u,v,d=.027)=>[u*scale,v*scale,d];
    for(const sign of sides){
      const arm=(t,v)=>branch(sign*t,v,.029);
      for(const [a,b,k,d]of [[arm(0,-.68),arm(.173,-.307),.041,brass],
        [arm(.173,-.307),arm(.422,-.024),.034,oak],
        [arm(.422,-.024),arm(.483,.449),.028,oak],
        [arm(.316,-.154),arm(.691,.008),.03,oak],
        [arm(.478,.232),arm(.152,.471),.024,brass],
        [arm(.152,.471),arm(.038,.703),.028,oak]]){
        line(a,b,k*scale,d,d===oak?lacquer:gilt);
      }
      for(const [u,v,a]of [[.165,-.331,.994],[.396,-.043,-.518],[.469,.283,-1.607]]){
        part('galleryFeather',sign*u*scale,v*scale,.038,scale,scale,1,
          0x39786b,china,sign>0?0:PI,-a);
      }
    }
    part('plate',0,-.29*scale,.043,.213*scale,.214*scale,.046,brass,gilt,0,PI/4);
    part('shield',0,-.29*scale,.072,.214*scale,.247*scale,.061,0x558c7b,china);
  }
  function windowBay(a,b,j){
    const z=(a+b)/2,len=b-a,level=bottom(z),height=5.845-level;
    const local=piece(x,level,z,face);
    const {part,block,strip,point}=local;
    const s=level>1.4?-.08:0;
    const floor=.342,head=height-.231,opening=head-floor;
    const darkSash=east&&j>2&&j<9;
    // Let daylight pass between the opaque muntins. Only the east has
    // solid shutters behind its translucent inner screens.
    if(darkSash)block(0,height*.5,-.172,len+.038,height+.2,.153,0x78432c,lacquer);
    part('galleryPaper',0,(head+floor)*.5,-.031,len+.005,opening+.061,1,
      darkSash?0xa56547:0xf2d09b,darkSash?mat.shutter:mat.vellum);
    block(0,.105,-.007,len,.704,.246,oak);
    block(0,head+.145,0,len,.314,.268,ink);
    const n=len<1.43?2:len>2.62?6:4;
    for(let i=0;i<n;i++){
      const u=len*(i/n-.5),wide=i===0||i===n/2;
      block(u,(floor+head)/2,.018,wide?.076:.026,opening+.067,wide?.135:.057,wide?pine:oak);
      if(wide&&i>0&&i<n)block(u,(floor+head)/2,.088,.013,opening+.066,.011,brass,gilt);
    }
    for(let i=0;i<=12;i++){
      const v=floor+i*opening/12,thick=i%4===0;
      block(0,v,thick?.042:.018,len,thick?.059:.026,thick?.117:.061,thick?pine:oak);
      if(i===4||i===0)strip(0,v+.039,.1,len,.016,.026,brass,gilt);
    }
    for(const k of sides){
      strip(k*len*.244,.199,.121,len*.441,.225,.042,ink);
      strip(k*len*.244,.184,.149,len*.424,.172,.024,pine);
      block(k*len*.244,.194,.163,len*.25,.017,.014,brass,gilt);
    }
    if(len>1.46){
      medallion(piece(...point(0,1.713+s,.13),face),len-.386);
      block(0,1.697+s,.112,.073,.859,.095,oak);
      for(const sign of sides){
        block(0,1.713+s+sign*Math.min(1.51,(len-.386)*.79)*.483,.109,.081,.093,.078,brass,gilt);
      }
    }
    // Above the lower shutters is a second timber-framed landing,
    // narrower and darker than the bay below.
    const upper=piece(x,7.446,z,face);
    upper.block(0,3.579,-.131,len,7.527,.187,0x574132);
    upper.part('panel',0,2.618,-.045,len-.06,5.082,1,east?0x8e6140:0x9d7656,mat.shutter);
    for(let i=1;i<6;i++){
      const u=(i/6-.5)*len;
      upper.block(u,2.682,.01,i===3?.114:.045,5.559,.083,ink);
    }
    for(let i=0;i<=9;i++){
      upper.block(0,.384+i*.539,.021,len,i%3===0?.138:.063,.15,oak);
    }
    for(const k of sides)upper.block(.315*k*len,5.769,.039,len*.342,.719,.105,0x493226);
    if(len>1.41){
      for(const tier of [0,1]){
        const px=side*(tier?9.061:9.384),y=tier?12.357:6.026;
        const {part,block,point}=piece(px,y,z,face,tier?.877:1);
        const w=(len-.19)/(tier?.877:1);
        part('gallerySilk',0,0,0,w,1,1,0xab8154,mat.curtain);
        part('galleryBinding',0,0,0,w,1,1,deep,lacquer);
        part('galleryBraid',0,0,0,w,1,1,0xba8946,gilt);
        block(0,-.631,.112,.033,1.372,.044,ink);
        for(const sign of sides){
          block(.498*w*sign,-.23,.014,.056,.512,.061,moss);
          block(.479*w*sign,-.457,.056,.132,.156,.083,brass,gilt,0,.241*sign);
        }
        block(0,-.041,0,w+.082,.092,.134,oak);
        tassel(...point(0,-1.261,.095),.143,tier?.557:.723);
      }
    }
  }
  for(let j=0;j<posts.length-1;j++)windowBay(posts[j],posts[j+1],j);
  for(let j=0;j<posts.length;j++){
    const z=posts[j],level=bottom(z);
    column(postX,z,level,5.966,j===0||j===posts.length-1?.775:.902);
    corbel(postX,5.356,z,face,.917);
    column(side*9.926,z,7.224,12.64,.937);
    corbel(side*9.926,11.809,z,face,.975);
    if(j===2||j===5||j===8||j===10){
      lamp(side*9.969,level,z+.282,1.202,face);
    }
  }
  function gable(z){
    const {part,block}=piece(side*9.119,7.456,z,face);
    part('galleryRidge',0,0,0,1,1,1,moss);
    part('galleryCoping',0,0,0,1,1,1,iron,steel);
    part('galleryGold',0,0,0,1,1,1,brass,gilt);
    part('galleryRelief',0,0,0,1,1,1,pine);
    for(let j=-8;j<=8;j++){
      const u=j/17+.5,v=.503*(1-abs(u-.5)*2)**2+.046*cos(4*PI*u);
      block(j*.182,v-.352,-.178,.11,.105,.311,edge,gilt);
      block(j*.182,v-.452,-.226,.137,.097,.311,pine);
    }
    for(const [u,v,r]of [[-1.531,.028,.13],[1.531,.028,.13],[0,.522,.169],[0,-.089,.134]]){
      part('pole',u,v,-.044,2*r,.411,2*r,ink,steel,0,0,PI/2);
      part('pole',u,v,.152,1.825*r,.054,1.825*r,edge,gilt,0,0,PI/2);
      part('pole',u,v,.18,1.56*r,.039,1.56*r,dark,steel,0,0,PI/2);
      for(let j=0;j<4;j++){
        const a=PI*(.5*j+.25);
        part('bead',u+.427*r*cos(a),v+.427*r*sin(a),.199,r*.628,r*.473,.037,honey,gilt,0,a);
      }
      part('pin',u,v,.207,.036,.033,.036,honey,gilt,0,0,PI/2);
    }
    part('plate',0,.672,.081,.145,.187,.146,brass,gilt,0,PI/4);
    for(const s of sides){
      block(s*.826,-.44,-.093,1.397,.158,.175,green,china);
      block(s*.826,-.437,.006,1.276,.029,.041,brass,gilt);
    }
  }
  for(let j=0;j<gables.length-1;j++){
    const a=gables[j],b=gables[j+1],length=b-a,z=.5*(a+b);
    const {block,part}=piece(x,0,z,face);
    for(const [h,w,d,c,m]of [[5.806,.206,.852,oak],[5.981,.131,1.534,pine],
      [6.165,.297,1.768,ink],[6.256,.106,1.812,edge,gilt],[6.471,.374,1.757,oak],
      [6.635,.109,1.823,brass,gilt],[6.79,.229,1.756,moss],[6.915,.108,1.79,edge,gilt],
      [7.111,.349,1.629,oak],[7.329,.148,1.663,0x895139,mat.boards],
      [12.493,.311,2.201,oak],[12.699,.167,2.346,edge,gilt],
      [12.931,.404,2.411,0x59382b],[13.178,.133,2.459,pine],
      [13.549,.733,1.913,ink],[14.168,.506,2.416,oak]]){
      block(0,h,d*.5-.047,length,w,d,c,m);
    }
    const n=Math.round(length/.251);
    for(let k=0;k<n;k++){
      const u=(k+.5)*length/n-length*.5;
      block(u,6.091,1.052,.124,.217,1.366,pine);
      block(u,6.091,1.736,.114,.139,.06,brass,gilt);
      block(u,12.682,1.579,.147,.179,1.634,0x714632);
      if(k%3!==0)continue;
      part('plate',u,6.462,1.733,.137,.132,.047,edge,gilt,0,PI/4);
      part('plate',u,6.46,1.756,.072,.082,.018,moss,china,0,PI/4);
    }
    rail(side*9.427,7.401,z,length-.163,Math.max(2,Math.round(length/1.16)),face,1.154);
    if(length>4)gable(z);
  }

  // This high bay is supported from the east wall. Its two hangers and
  // inset coffered underside are visible in front of the distant stonework.
  if(east){
    const low=-7.96,high=-4.785,mid=.5*(low+high),reach=6.521,depth=wall-reach;
    const {block,part}=piece((wall+reach)*.5,0,mid);
    const span=high-low;
    for(const [h,w,t,b,c,m] of [[5.769,.349,-.09,-.133,ink],[5.96,.086,.068,.054,brass,gilt],
      [6.185,.427,-.093,-.066,oak],[6.487,.177,.026,.02,pine],[6.647,.119,.049,.081,edge,gilt],
      [6.985,.567,-.027,-.034,ink],[7.26,.114,.036,.059,pine]]){
      block(0,h,0,depth+t,w,span+b,c,m);
    }
    block(0,5.576,0,depth-.252,.098,span-.232,0x8a5132);
    for(let i=0;i<=6;i++){
      const a=(i/6-.5)*(depth-.233);
      block(a,5.524,0,.136,.167,span,pine);
      block(a,5.563,span*.5,.134,.174,.119,edge,gilt);
    }
    for(let i=0;i<5;i++)block(0,5.481,(i/4-.5)*(span-.258),depth,.149,.104,i%2?ink:oak);
    for(const z of [high-.154,low+.154]){
      put('shaft',reach+.115,9.754,z,.143,9.329,.143,0x503b2d,steel);
      put('pole',reach+.115,5.16,z,.201,.431,.201,brass,gilt);
      put('cap',reach+.115,4.9,z,.256,.221,.256,iron,steel);
      tassel(reach+.115,4.807,z,.112,.921);
      column(reach+1.205,z,7.322,12.56,1.088);
      corbel(reach+1.205,11.689,z,-PI/2,1.099);
      const {block}=piece(reach+2.137,0,z);
      block(0,12.531,0,4.504,.273,.358,oak);
      block(0,12.717,0,4.653,.116,.382,brass,gilt);
    }
    rail(reach+.121,7.318,mid,span-.287,3,-PI*.5,1.777);
    for(const z of [high-.156,low+.156])rail(reach+1.387,7.318,z,2.209,2,0,1.777);
    for(let j=0;j<=7;j++){
      const u=(j/7-.5)*(depth-.377);
      part('plate',u,6.21,span*.5-.01,.475,.317,.089,dark);
      part('plate',u,6.21,span*.5+.043,.379,.237,.037,edge,gilt);
      part('plate',u,6.21,span*.5+.068,.339,.196,.021,0x7b4231);
      part('shield',u,6.21,span*.5+.092,.083,.078,.043,bone,gilt);
    }
    // The outer cup is lit. On the other two, the rim catches the
    // reflected flame on the black oil just below the lip.
    const hanger=5.322;
    block(0,hanger,0,depth-.326,.088,.098,ink);
    for(const s of sides)block(s*(depth*.5-.21),5.445,0,.096,.394,.131,brass,gilt);
    turned('galleryBowl',[[0,0],[.134,.022],[.207,.057],[.381,.141],[.464,.247],[.433,.271],
      [.408,.227],[.344,.186],[.213,.129],[0,.123]],20);
    for(const [u,on] of [[-1.189,false],[.04,false],[.896,true]]){
      const h=on?4.703:4.446,k=on?1.159:.718;
      block(u,.5*(h+hanger),0,.079,hanger+.097-h,.091,iron,steel);
      part('cap',u,h-.043,0,.14,.115,.149,brass,gilt);
      part('pole',u,h+.225,0,.13,.107,.134,honey,gilt);
      part('galleryBowl',u,h,0,k,.951,k,0x964d27,steel);
      part('orb',u,h+.189,0,.562*k,.139,.556*k,on?0xffbc56:0x493328,on?mat.lamp:steel);
      if(on)for(const s of sides){
        const a=u+.208*s,b=.061-s*.102;
        part('pin',a,h+.259,b,.034,.096,.034,ink,steel);
        part('bead',a,h+.339,b,.09,.158,.082,0xffe19b,mat.lamp);
        part('shield',a+.009*s,h+.438,b,.061,.223,.058,0xffd375,mat.lamp,0,-.124*s);
      }
    }
  }
}
