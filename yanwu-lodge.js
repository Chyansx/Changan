// Carved flat work for the rails and lintel. Each cut passes through
// the full board. An edge bevel catches the raking sun from the field.
function yanwuCarving(work,key,points,depth,bevel=.004){
  const {geo,T}=work;
  const outline=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)));
  const g=new T.ExtrudeGeometry(outline,{depth:depth-2*bevel,bevelSegments:1,
    bevelSize:bevel,bevelThickness:bevel});
  g.translate(0,0,bevel-depth/2);
  geo[key]=g;
}

function yanwuLodge(work){
  const {mat,put,sides,turned}=work;
  const {at,lay,yaw}=yanwuLoge(work);
  const {west,east,rail}=yanwuPlan.lodge;
  const {PI}=Math;
  const dark=0x451f1c,cinnabar=0x96432d,wood=0x81321e,red=0x742f22;
  const bronze=0xba814a,gold=0xf5c270,iron=0x3e3027,green=0x35524a;
  const lacquer=mat.lacquer,gilt=mat.gilt;
  const panel=(...args)=>lay('plate',...args);
  const beam=(...args)=>lay('rail',...args);
  const stud=(...args)=>lay('stile',...args);
  const floor=(west+4.38)*.5,width=4.38-west;
  panel(floor,-.219,3.126,width+.45,.336,7.383,dark,lacquer);
  lay('box',floor,-.041,3.321,width+.153,.094,6.998,0x522f26,lacquer);
  panel(floor,.011,3.247,width-.312,.038,6.149,green,mat.felt);
  for(const s of sides){
    beam(floor,.031,3.247+s*3.018,width-.358,.013,.067,0x847047,mat.felt);
    stud(floor+s*(width*.5-.226),.03,3.247,.036,.014,5.972,bronze,mat.felt);
  }
  // The railing is tenoned between the posts. The slot under each
  // handrail opens through to the street, including under the finials.
  turned('ywRailPeach',[[.034,0],[.073,.007],[.074,.023],[.053,.035],
    [.042,.051],[.074,.06],[.093,.079],[.096,.098],[.079,.12],[.047,.138],
    [.036,.146],[.047,.151],[.046,.164],[.031,.176],[.008,.184]],36);
  yanwuCarving(work,'ywRailKnee',[[0,0],[.121,0],[.122,.027],[.083,.04],
    [.054,.067],[.052,.101],[.073,.153],[.104,.172],[.104,.193],[.196,.213],
    [.237,.248],[.241,.285],[.072,.285],[.028,.24],[0,.202]],.069);
  const posts=[west+.082,-2.688,0,east,4.259];
  for(const [j,u] of posts.entries()){
    if(j===1||j===2){
      stud(u,.519,0,.225,1.038,.256,wood,lacquer);
      panel(u,1.034,0,.286,.069,.297,cinnabar,lacquer);
      for(const d of sides){
        stud(u,.513,d*.13,.146,.984,.026,0x5e2e1f,lacquer);
        for(const s of sides)stud(u+s*.079,.527,d*.138,.013,.983,.013,bronze,gilt);
      }
      panel(u,1.077,0,.248,.033,.262,bronze,gilt);
      panel(u,1.103,0,.195,.024,.219,gold,gilt);
      lay('ywRailPeach',u,1.114,0,.934,.783,.934,gold,gilt);
    }
    if(!j)continue;
    const prev=posts[j-1],len=u-prev-.176,mid=(prev+u)*.5;
    panel(mid,.387,0,len,.766,.143,dark,lacquer);
    for(const d of sides){
      panel(mid,.405,d*.076,len-.14,.487,.025,red,lacquer);
      beam(mid,.662,d*.083,len-.081,.024,.042,bronze,gilt);
    }
    for(const [h,v,t,c] of [[.101,.142,.216,wood],[.695,.091,.175,wood],
      [.756,.069,.19,cinnabar],[rail-.058,.121,.216,cinnabar]]){
      beam(mid,h,0,len,v,t,c,lacquer);
    }
    beam(mid,rail-.125,0,len,.018,.153,0x412524,lacquer);
    const n=j===3?1:2;
    for(let i=1;i<=n;i++){
      const a=prev+(u-prev)*i/(n+1);
      stud(a,.856,0,.072,.246,.107,bronze,gilt);
      for(const side of sides)put('ywRailKnee',...at(a,.759,0),1,.832,1,gold,gilt,
        yaw+(side<0?PI:0));
    }
  }
  // The ochre lip projects below the inset dark silk valance.
  const fascia=[[-5.963,3.919],[-4.763,3.887],[-2.253,3.797],[-1.95,3.823],
    [-1.671,3.946],[-1.401,3.994],[-.918,4.014],[-.641,3.974],[-.298,3.851],
    [.146,3.873],[2.256,3.909]];
  yanwuCarving(work,'ywScarf',fascia.concat([[2.256,4.573],[-5.963,4.573]]),.217,.008);
  lay('ywScarf',0,0,.347,1,1,1,wood,lacquer);
  yanwuCarving(work,'ywApron',fascia.concat([...fascia].reverse().map(([a,h])=>[a,h+.06])),.029);
  lay('ywApron',0,0,.463,1,1,1,0xc45c31,lacquer);
  beam(-1.884,4.499,.447,8.118,.103,.096,dark,lacquer);
  // A pierced meander across the lintel is backed with lime plaster.
  for(let i=0;i<5;i++){
    const u=-4.986+i*1.536;
    panel(u,4.251,.46,1.451,.431,.039,0xb38a5f,mat.plaster);
    for(const d of sides){
      for(const [a,b,w,h] of [[.085,.029,.147,.238],[.291,.124,.315,.059],
        [.43,.075,.061,.126],[.427,-.019,.348,.052],[.565,.065,.057,.154],
        [.554,.141,.266,.058],[.322,-.109,.413,.066],[.621,-.078,.063,.133]]){
        lay('box',u+d*a,4.251+b,.493,w,h,.066,wood,lacquer);
      }
    }
  }
  panel(floor,4.892,3.045,width+.67,.185,7.936,0x57251b,lacquer);
  for(const d of [.992,3.736,6.463]){
    beam(floor,4.499,d,width+.33,.574,.264,dark,lacquer);
    beam(floor,4.245,d+.119,width+.31,.056,.031,bronze,gilt);
  }
  for(let i=0;i<=17;i++){
    lay('box',west+i*width/17,4.714,3.083,.165,.211,7.713,wood,lacquer);
  }
  // A real pillar divides the broad view from the narrow side opening.
  for(const u of [west,east,4.265]){
    lay('shaft',u,2.385,0,.318,4.775,.318,wood,lacquer);
    panel(u,.118,0,.442,.251,.421,0x65504a,mat.stoneHall);
    for(const h of [.292,.381,4.019,4.31]){
      lay('shaft',u,h,0,.363,.067,.363,h<1?iron:bronze,h<1?mat.steel:gilt);
    }
    panel(u,4.432,0,.564,.258,.53,dark,lacquer);
  }
  // The small return on the left separates the lower pipe from the mat.
  const front=-3.158,end=2.198;
  for(const [h,w,c] of [[.176,.192,bronze],[.624,.091,bronze],[.719,.087,gold]]){
    beam((west+front)*.5,h,end,front-west,w,.131,c,gilt);
    panel(front,h,end-.154,.115,w,.346,c,gilt);
  }
  for(const u of [west+.361,front-.104,front]){
    const d=u===front?end-.243:end;
    stud(u,.421,d,.14,.839,.147,0x69573a,mat.gilt);
    panel(u,.848,d,.183,.068,.186,bronze,gilt);
  }
  panel((west+front)*.5,.364,end,front-west,.489,.076,0x482525,lacquer);
  // The back wall and the alcove on the east close the two bays.
  panel(floor,2.278,6.867,width+.215,4.635,.245,0x9c6a4e,mat.plaster);
  for(let i=0;i<=8;i++){
    const u=west+(width-.1)*i/8;
    stud(u,2.204,6.672,.165,4.413,.218,wood,lacquer);
    if(i===8)break;
    const m=u+(width-.1)/16;
    panel(m,2.605,6.715,1.171,2.516,.127,0x724332,mat.lacquer);
    panel(m,2.61,6.642,.964,2.29,.032,0xdfb889,mat.window);
    for(const s of [-1,0,1])stud(m+.247*s,2.61,6.606,.037,2.346,.072,wood,lacquer);
    for(let k=0;k<8;k++)beam(m,1.559+.299*k,6.613,1.012,.037,.056,wood,lacquer);
  }
  for(const h of [.165,1.182,1.358,3.896,4.047])beam(floor,h,6.646,width,.124,.229,red,lacquer);
  // One open bay faces the gallery landing. The original octagonal
  // window on the opposite wall and the view through the blinds stay put.
  const {door:[a,b]}=yanwuPlan.access;
  for(const h of [.199,1.689,1.814,4.123,4.34])panel(west,h,3.35,.17,.091,6.93,red,lacquer);
  for(const [l,r] of [[-.109,a],[b,6.877]]){
    const d=(l+r)*.5;
    lay('box',4.426,2.312,d,.212,4.635,r-l,dark,lacquer);
    for(const h of [.199,1.689,1.814,4.123,4.34])panel(4.32,h,d,.17,.091,r-l,red,lacquer);
  }
  lay('box',4.426,3.732,(a+b)*.5,.212,1.783,b-a,dark,lacquer);
  for(const d of [a,b]){
    stud(4.395,1.371,d,.324,2.766,.193,red,lacquer);
    panel(4.395,.163,d,.389,.326,.228,0x726157,mat.stoneHall);
    panel(4.395,2.656,d,.348,.087,.218,bronze,gilt);
  }
  panel(4.396,2.805,(a+b)*.5,.394,.222,b-a+.296,red,lacquer);
  panel(4.396,2.711,(a+b)*.5,.415,.031,b-a+.252,bronze,gilt);
}
