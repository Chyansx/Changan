// A cast jumping carp above a ten-light wheel. Distances are in metres in
// the post's frame. Only the fittings invisible at street scale are deferred.
function changleFishStandard(work,X,Z,angle){
  const {T,wood,stone,brass}=work;
  const {PI,cos,sin,abs}=Math,tau=2*PI;
  const bronze=0xad6a3b,gilt=0xe6ac58,patina=0x38605d,ink=0x252b37,
    lacquer=0x682f29,celadon=0x509184,iron=0x53382d;
  // A radial fitting can share this frame with a vertical or tilted casting.
  function place(kit,name,x,y,z,w,h,d,c,m=brass,a=0,roll=0,pitch=0){
    kit.put(name,X+x*cos(angle)+z*sin(angle),y,Z-x*sin(angle)+z*cos(angle),
      w,h,d,c,m,angle+a,roll,pitch);
  }
  function radial(kit,a,r,y,name,w,h,d,c,m=brass,roll=0,pitch=0){
    place(kit,name,r*sin(a),y,r*cos(a),w,h,d,c,m,a,roll,pitch);
  }
  const turned=(name,y,w,h,c,m=brass)=>place(work,name,0,y,0,w,h,w,c,m);

  // A section is a closed ring f(azimuth,station,radius multiplier). The
  // two centre rows cap each independent solid. surfaceBuilder skips the
  // zero edges between them, keeping all the chased lines in one batch.
  function cast(name,cols,parts){
    const rings=[];
    for(const [count,section] of parts){
      rings.push(()=>section(0,0,0));
      for(let j=0;j<=count;j++)rings.push(a=>section(a,j/count,1));
      rings.push(()=>section(0,1,0));
    }
    const last=rings.length-1;
    work.patch(name,cols,last,(u,v)=>[...rings[Math.round(v*last)](u*tau),u,v],false);
  }
  // Transport the cross-section along the curve. Long whiskers twist back
  // in depth, so a fixed screen-plane extrusion would collapse at a turn.
  function wire(parts,n,path,radius){
    const points=Array.from({length:n+1},(_,i)=>new T.Vector3(...path(i/n)));
    let axis=new T.Vector3(0,1,0);
    const frames=points.map((p,i)=>{
      const tangent=new T.Vector3().subVectors(points[Math.min(n,i+1)],points[Math.max(0,i-1)]).normalize();
      if(abs(tangent.dot(axis))>.98)axis=abs(tangent.x)<.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
      const side=new T.Vector3().crossVectors(tangent,axis).normalize();
      axis=new T.Vector3().crossVectors(side,tangent);
      return [p,axis,side,typeof radius==='number'?radius:radius(i/n)];
    });
    parts.push([n,(a,t,k)=>{
      const [p,v,w,r]=frames[Math.round(t*n)];
      return p.clone().addScaledVector(v,k*r*cos(a)).addScaledVector(w,-k*r*sin(a)).toArray();
    }]);
  }
  function curl(parts,n,points,radius){
    const arc=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    wire(parts,n,t=>arc.getPoint(t).toArray(),radius);
  }

  // The centreline swings away behind the cheek, then bends back through
  // the tailstock. Each station carries x, lift, lateral shift and the
  // two semi-axes. All applied metal follows this same oval section.
  const size=.674,seat=7.166,height=seat+.462*size;
  // Everything attached to the carp, including the eye rims and whiskers,
  // scales about the saddle on the wheel. Keep the post in real metres.
  function casting(name,x,y,z,w,h,d,c,m=brass,a=0,pitch=0){
    place(work,name,x*size,height+y*size,z*size,w*size,h*size,d*size,c,m,a,0,pitch);
  }
  const stations=[
    [-1.276,.282,.197,.084,.111],[-1.17,.238,.173,.189,.181],
    [-1.012,.188,.124,.289,.235],[-.8,.118,.06,.369,.271],
    [-.551,.044,-.012,.413,.288],[-.28,-.021,-.073,.401,.259],
    [0,-.071,-.105,.343,.212],[.25,-.092,-.09,.235,.152],
    [.46,-.052,-.044,.153,.1],[.61,.015,0,.112,.071],[.68,.055,.041,.102,.058]
  ];
  function skin(t,a,r=0,k=1){
    const i=Math.min(9,Math.floor(t)),f=t-i;
    const [x,y,z,h,w]=stations[i].map((b,j)=>{
      const a=stations[Math.max(0,i-1)][j],c=stations[i+1][j],d=stations[Math.min(10,i+2)][j];
      return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
    });
    const v=k*(h+r)*sin(a),s=k*(w+r)*cos(a);
    return [x+v*(.33-.0059*t*t)+s*(.237-.0056*t*t),y+v,z+s];
  }
  const crown=(name,c)=>casting(name,0,0,0,1,1,1,c);
  cast('changleKoiCarp',36,[[40,(a,t,k)=>skin(10*t,a,0,k)]]);
  crown('changleKoiCarp',0x9b552e);
  const trim=[],fins=[];
  // A shaped, lacquered dorsal panel. Its lower edges converge behind
  // the last scale, with a rolled seam hiding the thickness of the lip.
  function panel(u,t,lift=0){
    const a=PI*.5+(2*u-1)*(1.18+.45*sin(PI*t)-.74*t**4);
    return skin(3.23+.42*cos(2*a)+5.36*t,a,.014+lift);
  }
  work.patch('changleKoiMantle',24,24,(u,t)=>[...panel(u,t),u,t],false);
  crown('changleKoiMantle',patina);
  for(const u of [0,1])wire(trim,22,t=>panel(u,t),.016);
  for(const t of [0,1])wire(trim,24,u=>panel(u,t),.016);
  for(const t of [8.94,9.73])wire(trim,18,u=>skin(t,tau*u,.004),.014);

  // Repoussé fins. Each ray describes a swept oval, bowed across the web
  // and pinched along the outer edge. The caudal lobes split in mid-air.
  function fin(name,n,profile){
    function shape(a,t,k=1){
      const [x,y,z,dx,dy,w]=profile(t);
      const v=sin(a)*k,b=cos(a)*k;
      return [x+dx*v,y+dy*v,z+w*b*(1+.12*cos(4*PI*v))];
    }
    fins.push([n,shape]);
    wire(trim,n,t=>shape(PI*.5,t),t=>.013-.008*t);
    if(name!=='dorsal')for(const edge of [0,PI])
      wire(trim,n,t=>shape(edge,t),t=>.009-.005*t);
  }
  for(const s of [-1,1]){
    fin('tail',16,t=>{
      const arc=sin(PI*t),w=.007+.051*(1-t)+.123*arc**.79;
      return s>0?
        [.602+.713*t-.056*arc,.025+.392*t+.099*arc,.026+.172*arc+.055*t,
         -.73*w,.72*w,.041*(1-t)+.028*arc+.004]:
        [.602+.821*t+.043*arc,-.016+.191*t-.042*arc,.019+.123*arc-.055*t,
         -.32*w,.9*w,.037*(1-t)+.021*arc+.004];
    });
    const [x,y,z]=skin(3.38,s>0?-.36:PI+.36);
    fin('pectoral',12,t=>{
      const arc=sin(PI*t),w=.004+.065*(1-t)+.104*arc;
      return [x+.591*t,y-.354*t-.038*arc,z+s*(.211*arc+.063*t),
        .49*w,.86*w,.024*(1-t)+.035*arc+.004];
    });
    // Small scallops stop well clear of the eye, cheek and tail ferrule.
    for(let j=0;j<2;j++)for(let i=0;i<4-j;i++){
      wire(trim,7,u=>{
        const t=3.99+.42*j+i*.86+.39*sin(PI*u);
        const a=.243+.51*j+.51*u;
        return skin(t,s>0?a:PI-a,.016);
      },.008);
    }
    curl(trim,24,[[-1.265,.257,.197+s*.11],[-1.39,.182,.211+s*.185],
      [-1.366,.057,.19+s*.275],[-1.184,-.023,.149+s*.295],
      [-1.042,.025,.137+s*.278],[-1.067,.087,.148+s*.262]],t=>.019-.013*t);
  }
  fin('dorsal',20,t=>{
    const arc=sin(PI*t);
    const [x,y,z]=skin(3.69+4.44*t,PI*.5);
    const h=.012+.134*arc**.74*(1.31-.79*t+.105*cos(6*PI*t));
    return [x+.073*arc,y+h-.011,z-.061*arc,.073*arc,h,.012+.031*arc];
  });
  cast('changleKoiFins',14,fins);
  crown('changleKoiFins',0x9c4529);
  cast('changleKoiChasing',6,trim);
  crown('changleKoiChasing',gilt);

  const mouth=-PI/2+.23;
  casting('lip',-1.283,.285,.199,.26,.209,.435,gilt,brass,mouth,-.304);
  casting('bead',-1.286,.286,.199,.216,.156,.026,0x361e22,brass,mouth,-.304);
  for(const s of [-1,1]){
    const [x,y,z]=skin(2.19,s>0?.223:PI-.223,.007);
    const yaw=s>0?-.463:PI+.081;
    // Eyes are low cabochons set into a soldered bezel, never luminous.
    for(const [name,r,w,h,d,c,m] of [
      ['bead',0,.206,.166,.081,iron,brass],['lip',.032,.178,.154,.369,gilt,brass],
      ['bead',.033,.132,.115,.063,0x2d433e,23],['bead',.059,.066,.074,.023,ink,brass]
    ])casting(name,x+r*sin(yaw),y,z+r*cos(yaw),w,h,d,c,m,yaw,-.15);
  }

  // A continuous timber post rises through the stone shoe, past both
  // flared rails, to the hub. The paired cloud feet also brace the rail
  // when mounted upside down beneath its lower collar.
  turned('octBase',.081,1.53,.162,0x65535a,stone);
  turned('frustum',.233,1.49,.15,0x90796d,stone);
  turned('octBase',.318,1.237,.041,iron);
  turned('frustum',.418,1.273,.171,0x826a64,stone);
  turned('collar',.532,1.096,.095,bronze);
  turned('socket',.686,1.073,.247,patina);
  const hem=4.514,neck=5.63,rail=hem-.569;
  turned('shaft',3.744,.341,6.057,lacquer,wood);
  for(const y of [.858,1.068,rail-.228,rail])
    turned('collar',y,.584,.162,y<1||y>3?bronze:patina);
  turned('socket',rail+.13,1.089,.178,iron);
  const foot=[];
  curl(foot,28,[[0,1.52,.167],[0,1.294,.298],[0,1.091,.486],[0,.823,.509],
    [0,.704,.351],[0,.804,.262],[0,.918,.335],[0,.864,.41]],t=>.047-.024*t);
  curl(foot,18,[[0,.844,.508],[0,.955,.565],[0,1.119,.544],[0,1.273,.422],
    [0,1.325,.461],[0,1.281,.517]],t=>.027-.014*t);
  cast('changleKoiCloud',8,foot);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    radial(work,a,.211,rail*.5+.422,'pole',.058,rail-1.163,.058,bronze);
    if(i%2===0){
      radial(work,a,0,0,'changleKoiCloud',1,1,1,bronze);
      radial(work,a,0,rail+.871,'changleKoiCloud',1,1,1,bronze,brass,PI);
    }else{
      radial(work,a,.256,.575,'lotusBlade',.266,.374,.187,bronze);
    }
  }

  // Six copper staves splay out from a narrow neck, with hammered ribs
  // between the ochre panels. The lower edge rests on the second socket.
  turned('octBase',hem-.099,1.392,.144,bronze);
  turned('shaft',hem-.031,1.318,.051,gilt);
  turned('socket',hem-.241,1.177,.219,patina);
  turned('shaft',neck+.01,1.069,.043,gilt);
  turned('socket',neck+.119,.987,.162,patina);
  const staves=6,spread=PI/staves;
  function panelPoint(t,u){
    const edge=2*u-1,r=.408+.143*t**1.76;
    const convex=.028*(1.-edge*edge)*sin(PI*t);
    return [edge*r*Math.tan(spread),neck-(neck-hem)*t,r+convex];
  }
  work.patch('changleKoiStave',8,12,(u,t)=>[...panelPoint(t,u),u,t]);
  const reeds=[];
  for(const u of [.036,.964])wire(reeds,14,t=>panelPoint(t,u),.019);
  for(const t of [.031,.967])wire(reeds,8,u=>panelPoint(t,u),.014);
  cast('changleKoiReeds',8,reeds);
  for(let i=0;i<staves;i++){
    const a=i*2*spread;
    radial(work,a,0,0,'changleKoiStave',1,1,1,i%2?0xb07d32:0xc39841,106);
    radial(work,a,0,0,'changleKoiReeds',1,1,1,bronze);
    for(const t of [.077,.924]){
      const [u,y,v]=panelPoint(t,.089);
      place(work,'bead',u*cos(a)+v*sin(a),y,v*cos(a)-u*sin(a),.061,.056,.059,gilt);
    }
  }
  // Pierced flower clasps sit on the two ends of a through-pin. The petals
  // share a turned centre, while the outer scrolls stand clear of the silk.
  const bloom=[];
  wire(bloom,90,t=>{
    const a=tau*t,r=.266+.081*cos(5*a)-.015*cos(10*a);
    return [r*sin(a),r*cos(a),.022*sin(5*a)];
  },.021);
  for(let i=0;i<5;i++){
    const a=(i+.5)*tau/5;
    wire(bloom,10,t=>{
      const r=.092+.103*t,b=a-.49*(1-t)**2;
      return [r*sin(b),r*cos(b),.013*sin(PI*t)];
    },.017);
  }
  cast('changleKoiBloom',8,bloom);
  const turn=.849,heightOfPin=5.423;
  place(work,'pole',0,heightOfPin,0,.119,1.287,.116,bronze,brass,turn,0,PI/2);
  for(const a of [turn,turn+PI]){
    radial(work,a,.571,heightOfPin,'changleKoiBloom',1.517,1.517,1.517,gilt);
    radial(work,a,.596,heightOfPin,'bead',.427,.427,.138,iron);
    radial(work,a,.64,heightOfPin,'lip',.421,.421,.621,bronze);
    radial(work,a,.684,heightOfPin,'milled',.331,.331,.831,gilt);
    radial(work,a,.699,heightOfPin,'bead',.258,.258,.109,celadon,23);
    radial(work,a,.765,heightOfPin,'milled',.159,.159,.568,bronze);
  }

  // Use a unit mesh like the other paper lanterns. The light field reads
  // the instance width, so a ring of small lanterns has ten short throws.
  const shadeWidth=.28,shadeHeight=.506;
  work.patch('changleKoiShade',32,12,(u,t)=>{
    const a=-tau*u,b=2*t-1;
    const r=(.117+.023*(1-b*b)**.43)*(1+.023*cos(8*a))/shadeWidth;
    return [r*sin(a),.5*b,r*cos(a),u,t];
  },false);
  const lamps=10,orbit=.517,lampY=6.472;
  turned('collar',neck+.265,.464,.186,patina);
  turned('collar',6.38,.49,.193,bronze);
  turned('shaft',6.841,1.357,.092,iron);
  turned('shaft',6.885,1.381,.042,gilt);
  turned('shaft',6.915,1.372,.05,patina);
  function canopy(a,t){
    const r=.188+.491*t;
    return [r*sin(a),6.927+.168*(1-t)**1.56+.021*(cos(lamps*a)-1)*sin(PI*t),r*cos(a)];
  }
  work.patch('changleKoiCanopy',80,10,(u,t)=>[...canopy(tau*u,t),u,t],false);
  place(work,'changleKoiCanopy',0,0,0,1,1,1,patina);
  const rib=[];
  wire(rib,13,t=>canopy(0,t),.016);
  curl(rib,14,[[0,6.388,.191],[0,6.531,.232],[0,6.706,.299],[0,6.802,.384]],.032);
  cast('changleKoiRib',6,rib);
  for(let i=0;i<lamps;i++){
    const a=tau*i/lamps;
    radial(work,a,0,0,'changleKoiRib',1,1,1,bronze);
    radial(work,a,orbit,6.768,'pole',.052,.16,.052,bronze);
    radial(work,a,orbit,lampY,'changleKoiShade',shadeWidth,shadeHeight,shadeWidth,i%2?0xffd950:0xffee84,5);
    for(const s of [-1,1])
      radial(work,a,orbit,lampY+s*.253,'collar',.256,.069,.256,iron);
    radial(work,a,orbit,6.185,'finial',.113,.166,.113,bronze,brass,PI);
    radial(work,a,orbit,6.128,'collar',.067,.045,.067,gilt);
    radial(work,a,orbit,6.113,'wineTassel',.067,.117,.078,0x9a4329,42);
  }
  turned('socket',7.129,.593,.162,bronze);
  turned('collar',7.219,.387,.21,patina);
  for(let i=0;i<8;i++)
    radial(work,i*PI/4,.125,7.117,'lotusBlade',.148,.263,.157,gilt);

  work.near(X,Z,d=>{
    // The shoe's bronze keys sit across the joints in the stone. The
    // recessed timber, pins and reeds are visible through the cloud feet.
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      radial(d,a,.706,.086,'filet',.262,.074,.022,bronze);
      for(const s of [-1,1])
        place(d,'bead',.094*s*cos(a)+.719*sin(a),.086,
          .719*cos(a)-.094*s*sin(a),.031,.031,.019,gilt,brass,a);
      for(const y of [1.149,rail-.307])
        radial(d,a,.211,y,'collar',.083,.078,.083,gilt);
      const b=a+PI/8;
      radial(d,b,.171,rail*.5+.422,'filet',.022,rail-1.494,.012,bronze);
      for(const y of [1.208,rail-.365])radial(d,b,.178,y,'bead',.046,.052,.026,gilt);
    }
    for(const [y,w] of [[.573,1.042],[.927,.556],[rail+.085,1.081],[neck+.062,1.094]])
      place(d,'milled',0,y,0,w,w,.847,gilt,brass,0,0,PI/2);
    for(let i=0;i<lamps;i++){
      const a=tau*i/lamps;
      radial(d,a,.68,6.904,'bead',.074,.068,.058,gilt);
      radial(d,a,orbit,6.789,'socket',.132,.081,.132,gilt,brass,PI);
      radial(d,a,orbit,6.221,'shaft',.186,.025,.186,bronze);
      radial(d,a,orbit,6.113,'wineThreads',.067,.117,.078,0xe19a45,42);
      for(const s of [-1,1])
        radial(d,a,orbit,lampY+s*.193,'milled',.269,.269,.422,bronze,brass,0,PI/2);
    }
  });
}
