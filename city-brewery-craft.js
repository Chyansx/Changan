// Turned and folded shapes for the quay. The user sees the front of the
// pottery at the middle of its UV strip, away from the lathe seam.
function breweryForms(T,geo,patch,lathe){
  const {PI,sin,cos}=Math,turn=2*PI;
  const turned=(id,profile,segments)=>geo[id]=new T.LatheGeometry(
    profile.map(p=>new T.Vector2(...p)),segments);
  lathe('wineJar',[[0,0],[.217,0],[.234,.021],[.233,.06],[.211,.073],
    [.235,.121],[.303,.248],[.355,.417],[.36,.526],[.343,.61],[.297,.685],
    [.219,.743],[.141,.771],[.123,.789],[.124,.849],[.164,.858],[.164,.893],
    [.133,.912],[0,.912]],[0,1,8,13,18],[0,1,5,7,9,11,13,15,16,18],32);
  lathe('wineFlask',[[0,0],[.19,0],[.196,.034],[.175,.063],[.199,.116],
    [.312,.163],[.374,.237],[.38,.366],[.346,.419],[.261,.478],[.139,.521],
    [.113,.592],[.121,.689],[.131,.727],[.126,.844],[.159,.859],[.16,.895],
    [.118,.911],[0,.911]],[0,1,7,10,18],[0,1,4,6,7,9,10,12,15,16,18],32);
  lathe('wineCrock',[[0,0],[.217,0],[.241,.029],[.221,.067],[.234,.09],
    [.289,.164],[.31,.283],[.333,.411],[.35,.563],[.354,.619],[.329,.668],
    [.271,.713],[.181,.759],[.128,.789],[.124,.849],[.164,.858],[.164,.893],
    [.133,.912],[0,.912]],[0,1,9,13,18],[0,1,5,8,9,11,13,15,16,18],32);
  lathe('wineCup',[[0,0],[.187,0],[.196,.073],[.161,.103],[.266,.156],
    [.388,.239],[.459,.365],[.497,.543],[.479,.556],[.454,.526],[.421,.37],
    [.364,.276],[.218,.184],[.124,.148],[0,.146]],[0,1,5,7,14],[0,1,4,6,7,9,11,14],32);
  lathe('wineLight',[[0,-.5],[.287,-.5],[.351,-.48],[.427,-.412],[.468,-.331],
    [.49,-.204],[.5,0],[.49,.204],[.468,.331],[.427,.412],[.351,.48],[.287,.5],[0,.5]],
    [0,1,6,11,12],[0,1,3,5,7,9,11,12]);
  // The convex edge and stamped face read separately. Reserve the deeply
  // turned shoulders of a socket for the larger pieces seen at eye level.
  geo.tileCap=new T.CylinderGeometry(.429,.5,1,12);
  // A loose square of fabric is cinched just below the rolled collar.
  function seal(name,radius,height){
    const n=radius.length-1;
    patch(name,32,n,(u,v)=>{
      const a=u*turn,i=Math.round(v*n);
      const fold=sin(9*a+.45*cos(3*a)),corner=.5+.5*sin(4*a+.51);
      const lower=Math.max(0,(i-4)/(n-4));
      const r=radius[i]+.008*fold*v+lower*(.035*fold+.017*corner);
      const y=height[i]-(.015+.09*corner+.018*fold)*lower**2;
      return [r*sin(a),y,r*cos(a),u,v];
    });
  }
  seal('wineSeal',[.001,.127,.183,.189,.162,.21,.257,.298,.337],
    [.946,.945,.928,.884,.845,.824,.791,.752,.728]);
  seal('flaskSeal',[.001,.124,.174,.182,.162,.176,.196,.193,.187],
    [.945,.941,.924,.886,.845,.822,.788,.749,.714]);
  // The wheel's rim is solid through its full width. The pair of lips
  // holds inset bands, with the darker wooden tread visible between them.
  turned('wagonTyre',[[.845,-.097],[.864,-.146],[.914,-.163],[.953,-.157],
    [.982,-.136],[1,-.099],[1,.099],[.982,.136],[.953,.157],[.914,.163],
    [.864,.146],[.845,.097],[.84,0],[.845,-.097]],52);
  // A swept leaf forks out of the nave.
  // Round over the outer two arrises to catch a highlight as the eye moves.
  const section=[[-1,-.024],[-1,.032],[-.72,.058],[0,.066],[.76,.05],
    [1,.026],[1,-.022],[0,-.051],[-1,-.024]];
  function point(t){
    const r=.256+.628*t,phi=.108+.769*(1-(1-t)**2)-.212*t**4;
    return [sin(phi)*r,cos(phi)*r];
  }
  function spoke(name,bead){
    patch(name,19,bead?2:section.length-1,(t,k)=>{
      const [x,y]=point(t),[X,Y]=point(t+.0001);
      const [m,z]=bead?[(k-.5)*.429-.31,.067+.014*sin(k*PI)]:section[Math.round(k*8)];
      const r=m*(.039+.057*(1-t)**3+.018*t**4)/Math.hypot(X-x,Y-y);
      return [x+(Y-y)*r,y-(X-x)*r,z,t,k];
    });
  }
  spoke('wagonSpoke',false);
  spoke('wagonVein',true);
  patch('wagonFork',13,6,(t,k)=>{
    const v=2*k*PI,r=.376+.501*t,phi=.341-.189*t-.202*t*t+.318*t*t*t;
    const w=.028*(1-.36*t);
    return [sin(phi)*r+cos(phi)*w*sin(v),cos(phi)*r-sin(phi)*w*sin(v),
      -.02+.046*cos(v),t,k];
  });
  patch('wineCurtain',16,10,(u,t)=>{
    const p=u*2-1,hem=.807+.193*Math.sqrt(Math.max(0,1-p*p))+.023*sin(u*26.3);
    return [u-.5,-t*hem,.052*sin(u*PI*5+.519*t)+.081*t*t-.017*p*p+.011*sin(u*42.+t),u,1-t*hem];
  });
}

function breweryStock(work){
  const {PI,sin,cos}=Math,turn=PI/2;
  const {sides,timber,wood,brass,ink,amber,gold,red,jade,wine}=work;
  const dark=0x302432,tea=0x653624,ruby=0x98241c,brassLeaf=0xd89e50,
    patina=0x235455,lip=0xbb7641;
  const frame=(x,z,a)=>(u,y,v=0)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
  function lamp(d,x,y,z,r,c=amber){
    const h=1.29*r;
    d.put('wineLight',x,y,z,r,h,r,c,5);
    for(const s of sides){
      d.put('collar',x,y+s*.502*h,z,.663*r,.132*r,.663*r,dark,wood);
      d.put('collar',x,y+s*.552*h,z,.574*r,.061*r,.574*r,brassLeaf,brass);
    }
    d.put('socket',x,y-.623*h,z,.322*r,.186*r,.322*r,lip,brass,0,0,PI);
    d.put('bead',x,y-.769*h,z,.169*r,.224*r,.169*r,patina,15);
    d.put('skirt',x,y-.98*h,z,.164*r,.417*r,.164*r,ruby,wood);
    d.halo(x,y,z,r*3.67,c===0xffdfa4?0xff9023:0xf86a13);
  }
  function jar(d,x,y,z,s,c,a=0,style=0){
    const wide=style===1?1.136:style===2?.816:1,w=s*wide;
    d.put(style===2?'wineFlask':style===1?'wineCrock':'wineJar',x,y,z,w,s,w,c,
      style===2?26:style===1?25:24,a-PI);
    d.put(style===2?'flaskSeal':'wineSeal',x,y,z,w,s,w,style===1?patina:style===2?tea:ruby,27,a);
    d.put('shaft',x,y+.846*s,z,.36*w,.043*s,.36*w,brassLeaf,brass);
    // A short cord holds the tally, turned towards the counter.
    const p=frame(x,z,a);
    if(s>.53&&style!==2){
      d.beam(...p(0,y+.857*s,.171*w),...p(.016*w,y+.767*s,.393*w),.013*s,brassLeaf,brass);
      d.beam(...p(.016*w,y+.767*s,.393*w),...p(.056*w,y+.593*s,.362*w),.014*s,brassLeaf,brass);
      d.put('tablet',...p(.052*w,y+.552*s,.362*w),.118*w,.179*s,.036*w,
        style===1?ruby:patina,wood,a,.142);
      d.put('brocade',...p(.052*w,y+.552*s,.384*w),.104*w,.112*s,1,dark,7,a,.142);
    }
  }
  function cup(d,x,y,z,w,filled=true){
    d.put('wineCup',x,y,z,w,w,w,0xc8c59d,15);
    d.put('wire',x,y+w*.541,z,w*.971,w*.971,1.7*w,brassLeaf,brass,0,0,turn);
    if(filled)d.put('petalDisc',x,y+w*.396,z,w*.851,w*.851,1,0x964b16,15,0,0,-turn);
  }
  function plaque(d,at,u,y,v,w,title,a){
    const h=w*.28125;
    d.put('tablet',...at(u,y,v),w+.14,h+.146,.218,tea,wood,a);
    d.put('tablet',...at(u,y,v+.094),w+.061,h+.054,.089,brassLeaf,brass,a);
    d.put('brocade',...at(u,y,v+.143),w,h,1,ink,title,a);
    for(const side of sides)for(const k of sides){
      d.put('bead',...at(u+side*(w*.5+.014),y+k*(h*.5+.013),v+.136),.052,.052,.039,gold,brass,a);
    }
  }
  // Follow the same four slopes and lifted hip as city.hip. Rafter ends,
  // antefixes and the ridge all sit on the roof instead of a flat cornice.
  function eaves(d,x,y,z,w,h,depth,a){
    const at=frame(x,z,a);
    for(const k of sides){
      const px=k*w*.29;
      d.put('finBlade',...at(px,y+h-.037),.279,.433,.329,lip,brass,a+k*turn,0,.118);
      d.put('collar',...at(px,y+h),.293,.342,.293,brassLeaf,brass,a,turn);
    }
    d.put('filet',x,y+h,z,.603*w,.142,.23,tea,brass,a);
    d.put('filet',x,y+h+.082,z,.594*w,.087,.204,brassLeaf,brass,a);
    for(const k of sides)for(const q of sides){
      const tip=t=>at(q*w*(.29+.21*t),y+h*((1-t)**2+.32*t**3)+.026,k*.5*depth*t);
      for(let i=0;i<7;i++)d.beam(...tip(i/7),...tip((i+1)/7),.123,patina,brass);
      d.beam(...tip(1),...at(q*.52*w,y+.49*h,k*.518*depth),.094,brassLeaf,brass);
    }
    for(const k of sides)for(const r of [0,1]){
      const half=(r?depth:w)/2,reach=(r?w:depth)/2;
      const roof=frame(x,z,a+r*turn+(k<0?PI:0));
      const angle=a+r*turn+(k<0?PI:0);
      const count=2*Math.ceil(half/.275),pitch=half*2/count;
      const eave=t=>y+.32*h*Math.abs(t)**5;
      for(let i=0;i<count;i++){
        const t=(i+.5)/count*2-1,f=eave(t),u=t*half;
        const start=r?reach-.142*w:.338*depth;
        d.beam(...roof(u*.867,y-.182,start),...roof(u,f-.091,reach),.102,timber,wood);
        d.put('tileCap',...roof(u,f-.063,reach+.057),pitch*.735,.127,pitch*.735,
          i%3?patina:lip,brass,angle,0,turn);
        d.put('petalDisc',...roof(u,f-.063,reach+.127),pitch*.52,pitch*.52,1,dark,7,angle);
      }
      for(let i=-7;i<7;i++){
        const f=i/7,g=(i+1)/7;
        d.beam(...roof(f*half,eave(f)-.107,reach-.034),...roof(g*half,eave(g)-.107,reach-.034),
          .167,timber,wood);
        d.beam(...roof(f*half,eave(f)+.014,reach),...roof(g*half,eave(g)+.014,reach),
          .081,brassLeaf,brass);
      }
    }
  }
  function bracket(d,x,y,z,a,s){
    const p=frame(x,z,a);
    for(let i=0;i<3;i++){
      const h=y-s*(.71-.269*i);
      d.box(...p(0,h,i*.164*s),s*(.54+.39*i),s*.247,s*(.7+.195*i),[red,jade,wine][i],wood,a);
      d.box(...p(0,h,(.36+i*.262)*s),s*(.34+.12*i),s*.124,.06,brassLeaf,brass,a);
    }
    for(const side of sides)d.beam(...p(0,y-.93*s),...p(side*.77*s,y-.14*s,.44*s),.124*s,red,wood);
  }
  // Set the paper back from the split frame. The unlit shutters keep
  // separate wood grain and reveal the depth of the jambs from the street.
  function lattice(d,x,y,z,w,h,a,c,open=true){
    const p=frame(x,z,a);
    const bar=(u,v,t,b,H,l,colour)=>d.box(...p(u,y+v,t),b,H,l,colour,wood,a);
    bar(0,0,0,w,h,.1,dark);
    if(open){
      d.put('brocade',...p(0,y,.062),w*.932,h*.926,1,c,2,a);
      for(let i=-1;i<=1;i++)bar(w*.243*i,0,.109,.041,h,.063,tea);
      for(const k of sides){
        bar(0,k*h*.312,.129,w,.061,.071,tea);
        bar(0,k*h*.403,.129,w,.036,.067,tea);
      }
    }else{
      for(let i=-1;i<=1;i++)bar(i*w*.318,0,.057,w*.305,h*.884,.107,i?tea:0x764129);
      for(const k of sides)bar(0,k*h*.329,.116,w,.094,.087,dark);
      d.put('brocade',...p(0,y,.117),w*.71,Math.min(w*.71,h*.58),1,patina,7,a);
    }
    for(const k of sides)bar(0,k*h*.477,.071,w+.08,.121,.167,ruby);
  }
  return {frame,jar,cup,lamp,plaque,eaves,bracket,lattice};
}

// The sales side faces the public walk. The steps fold between the wheel
// hubs and the draw bars point along the edge of the tasting pavilion.
function breweryCart(work,stock){
  const {frame,jar,cup,lamp,plaque,eaves,bracket}=stock;
  const {PI,sin,cos}=Math,turn=PI/2;
  const {sides,wood,brass,timber,wine,jade,tile}=work;
  const gold=0xd09342,leaf=0xf4ca76,patina=0x286267,light=0xffce76,
    lacquer=0x653322,tea=0x402027,bronze=0x935131;
  const x=-451.35,z=115.6,a=-1.14,at=frame(x,z,a);
  const r=1.187,cy=2.22+r,ey=7.021;
  const columns=[-3.219,-.887,.887,3.219];
  work.box(x,3.592,z,7.289,.367,2.858,timber,wood,a);
  work.box(...at(0,5.294,-1.227),6.96,2.999,.21,tea,wood,a);
  for(const k of sides){
    work.box(...at(k*2.198,4.121),2.746,.927,2.594,jade,wood,a);
    work.box(...at(3.316*k,5.459),.152,2.256,2.48,wine,wood,a);
    for(const q of sides){
      work.put('shaft',...at(k*3.263,5.317,q*1.233),.226,3.37,.226,lacquer,wood);
      work.put('wagonTyre',...at(k*2.387,cy,q*1.633),r,r,r,timber,wood,a,0,turn);
    }
  }
  work.put('roof',x,ey,z,8.86,1.327,4.69,tile,3,a);
  work.near(x,z,d=>{
    const {put,beam}=d;
    const bar=(u,y,v,w,h,l,c,m=wood)=>put('filet',...at(u,y,v),w,h,l,c,m,a);
    const panel=(u,y,v,w,h,c,m)=>put('brocade',...at(u,y,v),w,h,1,c,m,a);
    function wheel(u,k){
      const v=k*1.633,Y=a+(k>0?0:PI),centre=at(u,cy,v);
      const p=(s,h,n)=>at(u+s*k,cy+h,v+n*k);
      const disc=(t,thick,D,c,s='collar')=>put(s,...p(0,0,t),D,thick,D,c,brass,Y,0,turn);
      // Both sides of the mortise remain visible behind the stair.
      for(const side of sides){
        put('milled',...p(0,0,side*r*.152),r*1.965,r*1.965,1.51,gold,brass,Y);
        put('milled',...p(0,0,side*r*.124),r*1.762,r*1.762,1.45,bronze,brass,Y);
      }
      put('milled',...centre,2.02*r,2.02*r,2.667,bronze,brass,Y);
      put('wire',...p(0,0,.203),r*1.867,r*1.867,2.7,leaf,brass,Y);
      for(let i=0;i<8;i++){
        const b=i*PI/4;
        put('wagonSpoke',...centre,r,r,r,i%2?0x946037:0xad6933,brass,Y,-b);
        put('wagonVein',...centre,r,r,r,leaf,brass,Y,-b);
        put('wagonFork',...centre,r,r,r,bronze,brass,Y,-b);
        // Rivets stand above alternating fish plates between the spokes.
        const t=b+.665,pt=(dist,off)=>p(dist*sin(t),dist*cos(t),off);
        put('tablet',...pt(.913*r,.19),.135,.129,.037,patina,brass,Y,-t+PI/4);
        put('bead',...pt(.913*r,.231),.081,.081,.058,leaf,brass,Y);
        put('bead',...p(1.091*sin(t+.38),1.091*cos(t+.38),.203),.049,.049,.048,gold,brass,Y);
      }
      disc(0,.337,.886,tea,'shaft');
      disc(.145,.155,.836,bronze);
      disc(.22,.097,.741,gold);
      put('petalDisc',...p(0,0,.276),.692,.692,1,jade,7,Y);
      disc(.282,.171,.423,gold,'socket');
      disc(.368,.08,.269,bronze,'octBase');
      put('bead',...p(0,0,.399),.172,.172,.111,patina,15,Y);
    }
    for(const k of sides){
      const u=k*2.387;
      put('shaft',...at(u,cy,0),.277,3.82,.277,bronze,brass,a,0,turn);
      for(const q of sides){
        wheel(u,q);
        bar(u,cy-.036,q*1.228,.619,.346,.339,tea);
        bar(u,cy-.124,q*1.249,.283,.361,.37,gold,brass);
        bar(k*2.187,4.212,q*1.347,2.803,.668,.105,lacquer);
        const U=k*2.187;
        put('brocade',...at(U,4.251,q*1.397),2.739,.59,1,wine,11,q>0?a:a+PI);
      }
      bar(0,3.725,1.382*k,7.318,.147,.195,bronze,brass);
      bar(0,3.845,1.399*k,7.355,.076,.134,gold,brass);
      bar(0,3.254,k*.868,7.234,.35,.289,tea);
      for(const t of [-1,1]){
        beam(...at(t*.18,3.365,k*.91),...at(2.843*t,3.723,k*.91),.113,gold,brass);
        put('socket',...at(3.632*t,3.252,k*.87),.326,.326,.326,gold,brass,a,-t*turn);
      }
      beam(...at(3.369,3.651,k*.812),...at(4.914,3.079,k*.812),.147,lacquer,wood);
      put('socket',...at(4.896,3.081,k*.812),.192,.263,.192,gold,brass,a,-turn-.323);
    }
    // Fold-out treads, side strings and a hinged pair of handrails.
    for(let j=0;j<8;j++){
      const u=j/7,v=1.45+u*1.802,h=3.724-u*1.411;
      bar(0,h,v,1.597,.114,.293,lacquer);
      bar(0,h+.026,v+.14,1.613,.044,.044,gold,brass);
      bar(0,h+.059,v,.716,.017,.285,0x7a2827);
      for(const k of sides){
        bar(k*.346,h+.072,v,.017,.012,.289,leaf,brass);
        put('bead',...at(k*.779,h-.02,v+.153),.083,.072,.052,leaf,brass,a);
      }
    }
    for(const k of sides){
      const s=k*.839;
      beam(...at(s,3.657,1.277),...at(s,2.278,3.247),.144,tea,wood);
      beam(...at(s,4.631,1.343),...at(s,3.262,3.247),.088,bronze,brass);
      beam(...at(s,4.662,1.343),...at(s,3.293,3.247),.044,leaf,brass);
      for(let j=0;j<4;j++){
        const v=1.36+j*.628,h=3.716-j*.467;
        bar(s,h+.422,v,.092,1.032,.094,j%3?tea:patina);
        for(const dy of [.114,.796])put('collar',...at(s,h+dy,v),.156,.096,.156,gold,brass);
        if(j%3===0)put('finial',...at(s,h+1.069,v),.204,.336,.204,gold,brass);
      }
    }
    // Three depths of stock. The small cups sit forward of the nearest
    // jars, leaving a clear line from the stair to the light at the rear.
    for(const k of sides){
      const u=k*2.166;
      bar(u,4.633,.014,2.752,.157,2.944,tea);
      bar(u,4.74,.062,2.781,.077,2.927,bronze);
      bar(u,4.683,1.538,2.81,.109,.071,gold,brass);
      panel(u,4.637,1.581,2.67,.123,wine,13);
      for(let j=0;j<4;j++){
        const U=k*(1.141+j*.616);
        const glazes=k<0?[0x24504d,0xc3c4ad,0x713834,0x204154]:[0xa69670,0x233d44,0x5b3a22,0x2f5642];
        jar(d,...at(U,4.79,.855),[.774,.579,.932,.641][j],glazes[j],a+.052*(2-j),j%3);
        jar(d,...at(U,4.781,.04),.546+j*.057,glazes[(j+2)%4],a,(j+1)%3);
        jar(d,...at(U,5.568,-.665),.49+j*.059,glazes[3-j],a,2);
        if(j<3)cup(d,...at(U+k*.278,4.79,1.282),.231,j!==2);
      }
      bar(u,5.502,-.709,2.632,.119,.886,lacquer);
      bar(u,5.527,-.234,2.658,.055,.072,gold,brass);
      for(const t of [1.595,2.747]){
        bar(t*k,5.57,-1.109,1.086,1.896,.128,tea);
        panel(t*k,5.699,-1.039,.921,1.543,light,2);
        for(let j=-1;j<=1;j++)bar((t+j*.266)*k,5.679,-1.012,.029,1.748,.061,tea);
      }
      // The hinged shutters are open; their handles face outwards.
      for(const t of [.926,3.041]){
        bar(k*t,5.659,-.791,.159,1.753,.796,tea);
        bar(k*t,5.558,-.374,.106,1.575,.093,gold,brass);
        for(const y of [4.999,6.302])bar(k*t,y,-.723,.198,.08,.797,bronze,brass);
      }
      const vp=a+turn*k;
      put('brocade',...at(k*3.416,5.548),2.112,1.69,1,light,2,vp);
      for(let i=-3;i<=3;i++)bar(k*3.447,5.608,i*.298,.077,1.863,.056,tea);
      for(const y of [4.783,5.007,6.181,6.337])bar(k*3.478,y,0,.087,.08,2.209,bronze);
      put('wineCurtain',...at(k*3.566,6.38),1.148,1.39,.7,patina,9,vp);
      bar(3.554*k,6.382,0,.137,.082,1.346,gold,brass);
      // Drawers of stoppers and tally sticks, with recessed finger pulls.
      for(let i=-1;i<=1;i++){
        const v=.843*i;
        bar(k*3.602,4.189,v,.131,.613,.798,tea);
        put('brocade',...at(3.676*k,4.193,v),.739,.462,1,patina,11,vp);
        put('socket',...at(3.701*k,4.241,v),.174,.103,.174,gold,brass,vp,0,turn);
        put('lip',...at(3.778*k,4.131,v),.17,.198,.213,bronze,brass,vp);
      }
      bar(3.579*k,3.871,0,.239,.117,2.731,gold,brass);
      // A pair of smaller lamps lights the serving front from the eave,
      // leaving the empty space behind the stair in shade.
      bar(k*.923,6.158,1.588,.114,.091,.846,tea);
      put('shaft',...at(k*.923,6.069,1.938),.043,.226,.043,gold,brass);
      lamp(d,...at(k*.923,5.667,1.938),.409,0xffbb57);
      bar(k*2.166,4.773,.819,2.36,.019,1.157,patina);
      put('brocade',...at(k*2.166,4.785,.823),2.281,1.042,1,tea,8,a,0,-turn);
    }
    bar(0,3.815,-.046,1.775,.142,2.886,lacquer);
    for(let i=-2;i<=2;i++){
      bar(i*.342,3.883,.113,.325,.038,2.492,i%2?lacquer:tea);
    }
    for(const s of sides){
      bar(0,3.737,.655+s*.703,1.566,.3,.183,tea);
      bar(0,3.658,.727+s*.703,1.571,.065,.077,bronze,brass);
    }
    panel(0,5.145,-1.106,1.539,2.093,light,2);
    panel(0,4.22,-1.027,1.484,.599,wine,11);
    bar(0,4.924,-.801,1.638,.111,.58,tea);
    put('wineCurtain',...at(0,6.349,-.518),1.499,.826,1,0x9e3e2b,10,a);
    for(let i=-1;i<=1;i++)cup(d,...at(i*.367,4.979,-.699),.294,false);
    for(const k of sides)for(const u of columns){
      if(Math.abs(u)<1)put('shaft',...at(u,5.205,1.23*k),.126,2.934,.126,lacquer,wood);
      for(const y of [3.889,4.657,4.831,6.149,6.438]){
        const D=(Math.abs(u)>1?.272:.194)*(y>6.4?1.26:1);
        put('collar',...at(u,y,k*1.233),D,.103,D,gold,brass);
      }
      bracket(d,...at(u,6.922,k*1.274),a+(k<0?PI:0),.628);
    }
    bar(0,ey-.146,0,7.489,.265,3.191,tea);
    for(let i=-8;i<=8;i++)
      bar(i*.416,6.714,0,.129,.133,3.718,i%3?lacquer:patina);
    for(const k of sides){
      bar(0,6.742,k*1.721,7.814,.293,.217,lacquer);
      bar(0,6.89,k*1.787,7.931,.069,.164,gold,brass);
      put('brocade',...at(0,6.724,k*1.834),7.661,.199,1,jade,8,a+(k<0?PI:0));
      for(const q of sides){
        const u=3.547*q,v=1.984*k;
        bar(u,6.885,v,.286,.232,.672,lacquer);
        put('shaft',...at(u,6.579,v),.047,.591,.047,gold,brass);
        lamp(d,...at(u,5.874,v),.584,light);
        for(let j=0;j<2;j++){
          const U=(1.49+j*1.139)*q;
          put('wineCurtain',...at(U,6.563,1.494*k),1.102,.633,.861,
            j?0x20565c:patina,j?10:9,a+(k<0?PI:0));
        }
      }
      bar(0,6.563,k*1.498,6.581,.068,.091,gold,brass);
    }
    put('wineCurtain',...at(0,6.559,1.477),1.731,.462,.829,0x8f2e24,9,a);
    eaves(d,x,ey,z,8.86,1.327,4.69,a);
    for(const k of sides){
      bar(1.201*k,8.179,.6,.126,1.109,.179,tea);
      beam(...at(k*1.201,8.072,-.673),...at(k*1.201,8.582,.504),.079,bronze,brass);
      put('finial',...at(k*1.69,9.008,.681),.209,.344,.209,leaf,brass);
    }
    plaque(d,at,0,8.503,.656,3.392,20,a);
  });
}
