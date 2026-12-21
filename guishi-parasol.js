// A wayside water seller. The long spokes shade the south and east.
// The cut on the west follows the rake of the adjoining flight.
function guishiParasol(work){
  const {T,geo,mat,surfaceGeometry,sides}=work,p=guishiPaint;
  const {PI,sin,cos,hypot,min,max,floor,abs}=Math,tau=2*PI;
  const X=1.281,Z=-48.75,{lay,at}=courtBay(work,X,Z,0);
  const local=xuanduLocalKit(work,at,0),{put,roundBeam}=local;
  const rand=guishiRandom(723561);
  const mix=(a,b,t)=>a+(b-a)*t;
  const between=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const shift=([x,y,z],h)=>[x,y+h,z];
  const hemp=0x9a7958,thread=0x9e9277,hide=0x593e32;
  const dark=0x2d3b49,indigo=0x374b5e,faded=0x485c6b;
  const bronze=0x95653f,iron=0x494444;
  const dowel=(a,b,r,c=hemp,m=mat.bamboo)=>roundBeam(a,b,r,c,m,'pole');

  // Retain a hard normal at each turned edge. A material can take many
  // separate cuts, including the lining and bindings under the vent.
  const cuts=new Map();
  function stock(name,color,kind){
    const part={xyz:[],uv:[],idx:[],color,kind};
    cuts.set('gsParasol'+name,part);
    return part;
  }
  const gores=[stock('Indigo',indigo,mat.cloth),stock('Weathered',0x415469,mat.cloth),
    stock('Blue',0x3c5061,mat.cloth),stock('Ink',0x314455,mat.cloth)];
  const lining=stock('Lining',0x574e46,mat.cloth),binding=stock('Binding',dark,mat.stitch);
  const mend=stock('Darn',faded,mat.cloth),twill=stock('Twill',0x766f61,mat.stitch);
  const flax=stock('Lashing',hemp,mat.cord),cane=stock('Cane',0x8c694d,mat.bamboo);
  const ferric=stock('Forged',iron,mat.iron),alloy=stock('Bronze',bronze,mat.bronze);
  const copper=stock('Spun',0xad704b,mat.copper),umber=stock('Clay',0x864f3c,mat.pottery);

  // The winding is along the second coordinate, then across the cut.
  function grid(part,n,m,point,flip=false){
    const {xyz,uv,idx}=part;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,u=i/n,v=j/m]=point(i,j),b=xyz.length/3,a=b-n-2;
      xyz.push(x,y,z);uv.push(u,v);
      if(!i||!j)continue;
      if(flip)idx.push(a,b,b-1,a,a+1,b);
      else idx.push(a,b-1,b,a,b,a+1);
    }
  }

  // Closed sections around a spine, with a single vertex at each cap.
  // Turning a vessel and drawing a flexible cord use the same rings.
  function rings(part,count,n,point,caps){
    const {xyz,uv,idx}=part,base=xyz.length/3;
    for(let j=0;j<count;j++){
      const row=xyz.length/3;
      for(let i=0;i<n;i++){
        const a=row+i,b=row+(i+1)%n;
        xyz.push(...point(j,tau*i/n));uv.push(i/n,j/(count-1));
        if(j)idx.push(a-n,b-n,b,a-n,b,a);
      }
    }
    if(!caps)return;
    for(const j of [0,count-1]){
      const mid=xyz.length/3;
      xyz.push(...caps(j));uv.push(.5,j/(count-1));
      for(let i=0;i<n;i++){
        const a=base+j*n+i,b=base+j*n+(i+1)%n;
        if(j)idx.push(mid,a,b);else idx.push(mid,b,a);
      }
    }
  }
  function spin(part,x,y,z,profile,n=28){
    rings(part,profile.length,n,(j,a)=>{
      const [r,h]=profile[j];
      return [x+r*sin(a),y+h,z+r*cos(a)];
    },j=>[x,y+profile[j][1],z]);
  }
  function bend(part,steps,fn,r,n=7){
    const nodes=Array.from({length:steps+1},(_,j)=>new T.Vector3(...fn(j/steps,j)));
    const side=new T.Vector3(0,1,0),axis=new T.Vector3(),other=axis.clone();
    const frames=nodes.map((v,j)=>{
      axis.subVectors(nodes[min(j+1,steps)],nodes[max(0,j-1)]).normalize();
      if(abs(axis.dot(side))>.997)side.set(1,0,0);
      other.crossVectors(axis,side).normalize();
      side.crossVectors(other,axis).normalize();
      const f=typeof r==='function'?r(j/steps):r;
      return [side.clone().multiplyScalar(f),other.clone().multiplyScalar(f)];
    });
    rings(part,nodes.length,n,(j,a)=>{
      const [u,v]=frames[j];
      return nodes[j].clone().addScaledVector(u,cos(a)).addScaledVector(v,sin(a)).toArray();
    },j=>nodes[j].toArray());
  }
  function hoop(x,y,z,d,tint,k=mat.bronze,thick=.3){
    put('gsHoop',x,y,z,d,d,thick,tint,k,0,0,PI/2);
  }

  // Stations are measured from the pin, not the centroid of the sail.
  // Shortened north-east spokes keep the ends off the stone stair.
  const stations=[
    [-.01,2.96,2.401],[.95,2.93,2.17],[1.71,3.008,1.694],[2.28,2.98,1.056],
    [2.489,2.974,.34],[2.268,2.947,-.22],[2.055,2.952,-.838],[1.794,2.921,-1.69],
    [.98,2.937,-2.324],[.08,2.988,-2.5],[-.77,3.024,-2.25],[-1.25,2.99,-1.71],
    [-1.076,3.04,-.93],[-.852,3.035,-.022],[-.568,3.015,.889],[-.334,2.987,1.721]
  ];
  const arms=stations.map(([x,h,z],i)=>{
    const l=hypot(x,z),dx=x/l,dz=z/l;
    // The scarfed bamboo flexes slightly under cloth tension.
    function ridge(t){
      const bow=sin(PI*t),skew=bow*.013*sin(i*3.916);
      return [x*t+dz*skew,mix(3.779,h,t)-bow*(.038*l+.011*sin(i)),z*t-dx*skew];
    }
    const spar=t=>shift(ridge(t),-.046+.014*t);
    const reach=.627+.031*cos(i*3.1);
    const heel=[dx*.095,2.428+.014*sin(i),dz*.095];
    return {ridge,spar,l,dx,dz,reach,heel,joint:spar(reach)};
  });
  const sequence=[1,0,2,1,3,2,0,2,3,0,1,3,2,0,1,0];
  const edge=[0,.019,.046,.09,.158,.225,.296,.367,.431,.5,.568,.636,.704,.775,.84,.91,.957,.981,1];
  function sail(i,hood){
    const a=arms[i],b=arms[(i+1)%arms.length],phase=i*2.173;
    const cols=hood?10:edge.length-1,rows=hood?9:28;
    const loose=.052+.046*(.5+.5*cos(phase));
    const radius=(arm,t)=>hood?mix(.112/arm.l,.348,t):mix(.228,1,t);
    function point(k,j,h=0){
      const q=hood?k/cols:edge[k],t=j/rows;
      const A=a.ridge(radius(a,t)),B=b.ridge(radius(b,t));
      const [x,y,z]=between(A,B,q),w=4*q*(1-q);
      const stress=sin(q*18.4+phase+1.91*t)+.43*sin(35*q-3.34*t+phase);
      const fold=.021*stress*sin(PI*t)+.018*cos(q*17+2.17*t+phase);
      const sag=w*(loose+fold),weight=hood?.27:.24+.76*t;
      const cut=1-.019*w*t**6*(1+.43*sin(19*q+phase));
      const curl=.017*w*t**8*sin(27*q+phase);
      const height=hood?.119-.026*t:0;
      return [x*cut,y+height-weight*sag+curl+h,z*cut];
    }
    const face=hood?gores[i%3===0?2:0]:gores[sequence[i]];
    const v=j=>j/rows*(hood?.61:1.83),u=k=>hood?k*.036:edge[k];
    const thickness=hood?.009:.011;
    grid(face,cols,rows,(k,j)=>[...point(k,j),u(k),v(j)]);
    grid(lining,cols,rows,(k,j)=>[...point(k,j,-thickness),u(k),v(j)],true);
    for(const j of [0,rows])
      grid(twill,cols,1,(k,e)=>point(k,j,-e*thickness),j===0);
    // Folded piping on the overlap. Its face terminates inside the cloth.
    for(const side of [0,1]){
      grid(binding,2,rows,(k,j)=>point((side?cols-2:0)+k,j,k===1?.008:-.002));
    }
    bend(binding,rows,(_,j)=>point(0,j,.003),hood?.0075:.011);
    bend(twill,cols,(_,k)=>point(k,rows,-.004),hood?.009:.012);
    grid(hood?binding:mend,cols,2,(k,j)=>point(k,rows-2+j,[-.002,.007,.002][j]));
    if(hood)return;
    // Faded bast thread skips occasional stitches. Short loops hang
    // from a pulled corner where the cut edge has lost its binding.
    for(let j=1;j<cols-1;j++){
      const A=point(j,rows-1,.008),B=point(j+1,rows-1,.008);
      if(rand()>.16)roundBeam(between(A,B,.086),between(A,B,.68+.17*rand()),
        .003,thread,mat.stitch,'pin');
    }
    if(i%4!==2){
      const atEdge=3+floor(9*rand());
      for(let k=0;k<3;k++){
        const [x,y,z]=point(atEdge+k,rows),d=.026+.075*rand();
        bend(twill,5,t=>[x+.015*t*sin(6*t+i),y-d*t,z+.012*t*cos(5.2*t+k)],.0026,5);
      }
    }
    // Both layers of a repair are registered to the underlying triangles.
    const repair=[[0,6,6,5,4],[2,4,13,5,5],[5,7,21,6,3],[8,3,10,5,5],[14,9,16,5,6]]
      .find(row=>row[0]===i);
    if(!repair)return;
    const [,x,z,w,d]=repair;
    const patch=(k,j,h=.006)=>point(x+k,z+j,h);
    grid(i%2?binding:mend,w,d,(k,j)=>patch(k,j));
    for(const l of [0,1]){
      bend(twill,w,(_,k)=>patch(k,l*d,.004),.0042,5);
      bend(twill,d,(_,j)=>patch(l*w,j,.004),.0042,5);
      for(let j=0;j<d;j++){
        const A=between(patch(l*w-1,j),patch(l*w,j),.78);
        const B=between(patch(l*w,j),patch(l*w+1,j),.26);
        roundBeam(A,B,.0034,thread,mat.stitch,'pin');
      }
    }
  }

  // The runner bears on an oak pin. A fork beneath each scarf resists
  // bending. Above the inner cut a short spacer supports the rain hood.
  for(const [i,arm]of arms.entries()){
    const {l,spar,ridge,dx,dz,reach,heel,joint}=arm;
    sail(i,false);sail(i,true);
    const root=.114/l,end=1+.031/l;
    bend(cane,16,t=>spar(mix(root,end,t)),t=>.033-.014*t,9);
    dowel(heel,joint,.0215,p.teak);
    dowel(spar(.29),shift(ridge(.29),.088),.014,p.wood,mat.ironwood);
    bend(cane,7,t=>shift(ridge(mix(.103/l,.349,t)),.099-.026*t),.013,7);
    function wrap(t,r,turns){
      const run=turns*.012/l;
      bend(flax,turns*9,q=>{
        const a=tau*q*turns,[x,y,z]=spar(t+run*(q-.5));
        return [x+dz*r*cos(a),y+r*sin(a),z-dx*r*cos(a)];
      },.0058,5);
    }
    wrap(reach,.027,3);wrap(.977,.022,2);
    const tip=spar(end);
    put('bead',...tip,.046,.048,.045,hide,mat.leather);
    dowel(shift(tip,.001),ridge(1),.01,hemp,mat.cord);
    if(i%3===0){
      const [x,y,z]=tip;
      bend(flax,8,t=>[x+dx*.021*t+.013*dz*sin(5*t),y-t*(.074+.014*i/3),
        z+dz*.021*t-.013*dx*sin(5*t)],.005);
    }
    if(i%2===0){
      const start=shift(ridge(.339),.095),eye=shift(ridge(.592),.01);
      bend(flax,10,t=>shift(between(start,eye,t),-.022*sin(PI*t)),.008);
      for(const q of [start,eye])
        put('gsLoop',...q,.054,.047,.064,bronze,mat.bronze,Math.atan2(-dz,dx));
    }
  }
  put('shaft',0,1.871,0,.147,3.742,.147,p.wood,mat.ironwood);
  put('foot',0,0,0,.512,.607,.512,p.stone,mat.ashlar);
  for(const [y,h,r,c,k]of [[.178,.133,.107,iron,mat.iron],[.298,.066,.084,p.copper,mat.copper],
    [2.414,.159,.133,p.ebony,mat.ironwood],[3.64,.232,.161,p.wood,mat.oak]]){
    put('gsAxle',0,y,0,2*r,h,2*r,c,k);
    for(const s of sides)put('gsBuckle',0,y+.397*s*h,0,2.067*r,.117,2.067*r,bronze,mat.bronze);
  }
  dowel([-.173,2.287,0],[.173,2.287,0],.022,p.teak,mat.oak);
  put('gsAxle',0,2.325,0,.181,.04,.181,p.iron,mat.iron);
  // A spun cap covers the mast end. Rivets hold down the segmented
  // washer. The lashing ends in a loop and two cut strands on one side.
  spin(ferric,0,0,0,[[.076,3.722],[.165,3.752],[.21,3.79],[.211,3.81],
    [.186,3.821],[.168,3.841],[.118,3.86],[.107,3.873],[.098,3.902],
    [.073,3.911],[.059,3.927],[.041,3.94],[.019,3.944]],40);
  hoop(0,3.813,0,.397,0x617069,mat.verdigris,.243);
  for(let j=0;j<8;j++){
    const a=tau*j/8+.233;
    put('bead',.143*sin(a),3.853,.143*cos(a),.024,.019,.024,bronze,mat.bronze);
  }
  bend(flax,63,t=>{
    const a=tau*3*t,r=.119-.011*t;
    return [r*sin(a),3.865+.033*t,r*cos(a)];
  },.007);
  bend(flax,26,t=>[.068*sin(tau*t),3.897-.029*sin(PI*t)+.014*sin(tau*t),
    .111+.145*sin(PI*t)],.009);
  for(const s of sides){
    bend(flax,16,t=>[s*(.035*t+.016*sin(7*t)),3.891-.197*t+.017*sin(6*t),
      .115+.332*t+.036*sin(PI*t)],.0078);
  }

  // The open counter sits east of the mast. The raised slatted tray lets
  // water drain into the recessed pan. Narrow tenons show at the ends.
  const tableX=.833,top=.893;
  const board=(i,x,y,z,w,h,d)=>lay('gsCounter'+[1,3,4][i%3],x,y-.5*h,z,w,h,d,
    [0x78543e,0x865b42,0x79513b,0x906949][i%4],mat.plank);
  const rail=(x,y,z,w,h,d,c=p.wood,k=mat.oak)=>lay('rail',x,y,z,w,h,d,c,k);
  function leg(x,z,h){
    lay('stile',x,h*.5,z,.073,h,.074,p.teak,mat.oak);
    lay('plate',x,.044,z,.087,.088,.089,p.iron,mat.iron);
    lay('plate',x,.11,z,.082,.021,.081,p.ebony,mat.ironwood);
  }
  for(const s of sides){
    const x=tableX+s*.566;
    for(const d of sides){
      const z=-.058+d*.365;
      leg(x,z,.843);
      local.beam(x,.546,z,x-s*.222,.791,z,.046,p.wood,mat.oak);
      lay('pin',x,.752,z+d*.036,.023,.032,.023,bronze,mat.bronze,0,PI/2);
    }
    for(const h of [.181,.768]){
      rail(x,h,-.058,.061,.092,.843,p.wood,mat.ironwood);
      rail(tableX,h,-.058+s*.365,1.211,.107,.068,p.wood,mat.ironwood);
    }
  }
  for(let i=0;i<4;i++){
    const z=-.058+.223*(i-1.5);
    board(i,tableX,top,z,1.307,.073,.22);
    board(3-i,tableX,.272,-.058+.161*(i-1.5),1.121,.054,.158);
    for(const s of sides)lay('pin',tableX+s*.563,top-.004,z,.012,.014,.012,iron,mat.iron);
  }
  // Two turned supports on the back of the counter carry a drying rail.
  for(const x of [.278,1.399]){
    lay('stile',x,1.23,-.464,.066,1.016,.063,p.wood,mat.ironwood);
    lay('plate',x,.983,-.464,.078,.073,.076,p.iron,mat.iron);
    dowel([x,1.473,-.461],[x,1.656,-.231],.018,p.teak,mat.oak);
    rail(x,1.65,-.362,.058,.056,.348,p.teak);
  }
  dowel([.182,1.65,-.219],[1.488,1.65,-.219],.025,p.elm);
  board(2,tableX,1.383,-.361,1.253,.041,.242);
  for(const x of [.278,1.399])
    local.beam(x,1.171,-.456,x,1.358,-.266,.034,p.teak,mat.oak);
  for(const [x,w]of [[.75,.734],[1.3,.184]]){
    rail(x,1.449,-.265,w,.025,.023,p.ebony);
    for(const s of sides)lay('stile',x+s*(w/2-.021),1.414,-.265,.019,.099,.022,p.teak,mat.oak);
  }

  const trayX=.655,trayZ=.107,trayY=top+.045;
  lay('plate',trayX,top+.011,trayZ,.809,.026,.441,p.ebony,mat.ironwood);
  for(const s of sides){
    rail(trayX,top+.035,trayZ+s*.223,.837,.056,.029,p.copper,mat.copper);
    rail(trayX+s*.404,top+.034,trayZ,.029,.064,.434,p.wood,mat.ironwood);
  }
  for(let i=0;i<10;i++)lay('gsCounter'+i%3,trayX,trayY-.012,trayZ+(i-4.5)*.041,.785,.024,.036,
    i%3?p.teak:p.wood,mat.bamboo);
  // Wheel-thrown bowls. The underside is recessed inside the foot,
  // the inside wall narrows below a flared lip. Tea stops short of it.
  work.turned('gsParasolBowl',[[.128,.074],[.197,.057],[.204,0],[.236,0],[.244,.113],
    [.305,.186],[.384,.369],[.45,.624],[.482,.819],[.504,.956],
    [.499,.995],[.486,1],[.467,.974],[.451,.839],[.413,.661],
    [.366,.47],[.307,.321],[.239,.239],[.122,.202]],48);
  geo.gsParasolBowl.normalizeNormals();
  // A meniscus turns the last few millimetres of tea up to the
  // inner glaze. Use the same angular stations as the inside of the
  // bowl so there is no slit at grazing angles.
  const tea=[0,.753,0],liquidUV=[.5,.5],liquidFaces=[];
  for(const [r,h]of [[.391,.753],[.42,.754],[.429,.759],[.435,.771],[.442,.796]]){
    const start=tea.length/3;
    for(let i=0;i<48;i++){
      const a=i*tau/48,u=r*sin(a),d=r*cos(a);
      const j=start+i,k=start+(i+1)%48;
      tea.push(u,h,d);liquidUV.push(.5+u,.5+d);
      if(start===1)liquidFaces.push(0,j,k);
      else liquidFaces.push(j-48,j,k,k,k-48,j-48);
    }
  }
  geo.gsTeaSurface=surfaceGeometry(tea,liquidUV,liquidFaces);
  function cup(x,y,z,w,h,tint,full){
    lay('gsParasolBowl',x,y,z,w,h,w,tint,mat.cup);
    lay('gsAxle',x,y+h*.14,z,.281*w,.134*h,.281*w,tint,mat.crackle);
    if(full)lay('gsTeaSurface',x,y,z,w,h,w,0x773711,mat.tea);
  }
  for(const [i,[x,z,w,h,tint]]of [
    [.398,.201,.154,.081,0xb6b8a3],[.605,.172,.177,.09,0x98afa7],
    [.858,.149,.143,.078,0xcac5af],[.443,-.008,.132,.071,0x839d98],
    [.731,-.027,.149,.076,0xaab6a7]
  ].entries())cup(x,trayY,z,w,h,tint,i<3);
  for(const [x,w]of [[.457,.131],[.642,.145],[.838,.14],[1.257,.137]])
    cup(x,1.382,-.367,w,.074+.013*rand(),x<.7?0x7d9486:0xb3b6a7,false);

  // The towel wraps over a rod. The two sides of the cloth separate
  // below the bend, with a heavier, darker fold at the damp free end.
  const towel=stock('Towel',0x70827a,mat.cloth),N=23,M=24;
  dowel([1.051,.862,.437],[1.493,.862,.437],.017,p.elm);
  for(const x of [1.093,1.454])rail(x,.856,.397,.034,.049,.119,iron,mat.iron);
  function rag(k,j,b=0){
    const u=k/N,v=max(0,(j-10)/14),back=max(0,1-j/5);
    const a=PI*min(1,max(0,(j-5)/5)),r=.019-b;
    const wave=sin(u*18+v*1.6)+.4*sin(u*37-2.1*v)+.28*cos(54*u);
    const hem=.354+.037*sin(4*u)+.013*wave;
    return [1.125+.296*u-.037*v*v+.006*(v+back)*wave,
      .862+r*sin(a)-.169*back-hem*v,
      .437-r*cos(a)+.022*(v+.197*back)*wave+.029*v,u*.293,j*.023];
  }
  grid(towel,N,M,(i,j)=>rag(i,j));
  grid(towel,N,M,(i,j)=>rag(i,j,.004),true);
  for(const s of [0,1]){
    grid(towel,1,M,(e,j)=>rag(s*N,j,e*.004),!s);
    grid(towel,N,1,(i,e)=>rag(i,s*M,e*.004),!s);
  }
  for(const j of [M-2,M])bend(twill,N,(_,k)=>rag(k,j),.004,5);
  for(const k of [3,5,6,9,16,19,20]){
    const [x,y,z]=rag(k,M);
    roundBeam([x,y,z],[x+.009*sin(k),y-.016-.029*rand(),z+.007],.0023,thread,mat.stitch,'pin');
  }

  // Grey glazed water jar and a split-reed ladle sit on the lower shelf.
  const celadon=stock('AshGlaze',0x779186,mat.crackle);
  function pitcher(x,y,z,s){
    const profile=[[.058,0],[.082,0],[.089,.021],[.129,.097],[.136,.16],
      [.123,.207],[.092,.241],[.067,.257],[.062,.279],[.065,.299],
      [.076,.306],[.073,.316],[.064,.318],[.055,.302],[.052,.268],
      [.078,.237],[.114,.207],[.126,.157],[.115,.103],[.078,.033],[.043,.026]];
    spin(celadon,x,y,z,profile.map(([r,h])=>[r*s,h*s]),30);
    bend(celadon,21,t=>[x-s*(.071+.12*sin(PI*t)+.042*t),y+s*(.275-.173*t+.028*sin(PI*t)),z],
      t=>s*(.011+.012*(2*t-1)**2),9);
    hoop(x,y+.278*s,z,.127*s,0x697568,mat.jade,.16*s);
    lay('gsAxle',x,y+s*.183,z,.244*s,.018*s,.244*s,0x35463d,mat.water);
  }
  pitcher(.582,.27,-.034,1.294);
  pitcher(1.228,top,-.151,.836);
  const ladle=[.599,.553,-.023];
  dowel(ladle,[.69,.776,.042],.012,p.elm);
  lay('gsLoop',.688,.769,.041,.049,.058,.052,hemp,mat.cord);
  spin(cane,1.116,.271,.006,[[.076,0],[.132,0],[.146,.025],[.152,.221],
    [.149,.244],[.13,.244],[.12,.042],[.083,.035]]);
  for(const h of [.319,.467])hoop(1.116,h,.006,.301,hide,mat.leather);
  for(let i=0;i<5;i++){
    const a=tau*i/5,r=.065+.018*rand(),h=.608+.077*rand();
    const A=[1.116+r*cos(a),.302,.006+r*sin(a)],B=[1.116+1.45*r*cos(a),h,.006+1.45*r*sin(a)];
    dowel(A,B,.008,i%2?p.teak:p.elm);
    lay('bead',...B,.032,.065,.016,p.elm,mat.bamboo,a);
  }

  // A terracotta firebox over a stone slab. Leave a real opening at
  // the south face. The rebates around it expose the full liner depth.
  const fx=-.43,fz=-.099;
  const fire=(x,y,z)=>[fx+x,y,fz+z];
  lay('plate',fx,.035,fz,.543,.07,.558,0x73655a,mat.ashlar);
  spin(umber,fx,0,fz,[[.142,.068],[.221,.068],[.239,.091],[.239,.123],
    [.218,.148],[.213,.181],[.168,.181],[.121,.158]],32);
  const wall=[[.213,.178],[.216,.293],[.215,.428],[.207,.51],
    [.195,.575],[.201,.593],[.224,.614],[.223,.642],[.206,.658],
    [.177,.653],[.168,.621],[.16,.532],[.175,.424],[.181,.299],[.173,.178],[.213,.178]];
  function casing(i,j){
    const [r,h]=wall[j],rise=min(1,max(0,(h-.345)/.09));
    const a=.528*(1-.18*rise),b=a+(tau-2*a)*i/34;
    return fire(r*sin(b),h,r*cos(b));
  }
  grid(umber,34,wall.length-1,casing,true);
  // Only the lower wall is cut away. The arch is a continuous segment
  // that ties the two cheeks back into the external and internal rings.
  const head=wall.slice(2,13);
  function bridge(i,j){
    const [r,h]=head[j],angle=.528*(1-.18*min(1,max(0,(h-.345)/.09)));
    const a=angle*(i/4-1),vault=sin(PI*i/8);
    return fire(r*sin(a),h+(j===0||j===head.length-1?.043*vault:0),r*cos(a));
  }
  grid(umber,8,head.length-1,bridge,true);
  grid(umber,8,1,(k,e)=>bridge(k,e?head.length-1:0));
  for(const s of sides){
    grid(umber,1,2,(e,j)=>{
      const idx=e?14-j:j;
      return j===2?bridge(s<0?0:8,e?head.length-1:0):casing(s<0?34:0,idx);
    },s<0);
  }
  for(const [dy,w]of [[.13,.463],[.531,.409],[.615,.442]])
    hoop(fx,dy,fz,w,iron,mat.iron,.353);
  lay('gsAxle',fx,.193,fz,.345,.033,.345,p.soot,mat.coal);
  for(let j=0;j<7;j++){
    const x=(j-3)*.042,d=.181*cos(x*4.8);
    dowel(fire(x,.485,-d),fire(x,.485,d),.011,iron,mat.iron);
  }
  for(const h of [.219,.504]){
    for(let i=0;i<23;i++){
      const a=i*2.412,r=.145*Math.sqrt(i/23);
      const glowing=(i+floor(13*h))%4===0;
      lay('ember',...fire(r*cos(a),h+.012*rand(),r*sin(a)),
        .061+.037*rand(),.063,.073,glowing?0xc36338:0x43332b,
        glowing?mat.emberHot:mat.coal,a,.413,.59*rand());
    }
  }
  for(const s of sides){
    dowel(fire(-s*.065,.241,-.056),fire(s*.052,.239,.312),.026,p.wood,mat.ironwood);
    dowel(fire(s*.046,.275,.084),fire(s*.042,.249,.247),.014,p.soot,mat.coal);
  }

  // Copper kettle in an iron trivet. The hollow spout turns back on
  // itself at the lip. The bail pivots on the two riveted cheek plates.
  const base=.705,kettle=(x,h,z)=>fire(x,base+h,z);
  for(let j=0;j<3;j++){
    const a=tau*j/3+PI;
    dowel(fire(.196*sin(a),.626,.196*cos(a)),fire(.111*sin(a),base+.006,.111*cos(a)),
      .021,iron,mat.iron);
  }
  spin(copper,fx,base,fz,[[.047,.002],[.108,0],[.135,.011],[.17,.041],
    [.186,.073],[.195,.12],[.195,.149],[.186,.177],[.166,.2],[.145,.219],
    [.111,.239],[.108,.254],[.116,.259],[.117,.271],[.109,.276],
    [.101,.271],[.099,.234],[.151,.202],[.18,.169],[.186,.109],
    [.151,.039],[.108,.014],[.061,.012]],42);
  spin(alloy,fx,base,fz,[[.043,.266],[.091,.264],[.122,.273],[.12,.282],
    [.094,.284],[.072,.299],[.043,.306],[.031,.312],[.014,.313]],36);
  hoop(fx,base+.194,fz,.35,bronze,mat.bronze,.192);
  hoop(fx,base+.066,fz,.368,0x645040,mat.bronze,.228);
  lay('gsAxle',...kettle(0,.325,0),.029,.039,.029,p.copper,mat.copper);
  lay('bead',...kettle(0,.347,0),.068,.042,.068,p.ebony,mat.ironwood);
  const spout=[[.147,.096,.058],[.199,.116,.048],[.218,.135,.04],
    [.24,.177,.034],[.253,.219,.029],[.27,.259,.025],[.292,.285,.025],
    [.318,.297,.03],[.322,.301,.031],[.323,.302,.026],[.313,.298,.021],
    [.287,.284,.018],[.263,.255,.019],[.246,.212,.021],[.223,.164,.028],[.178,.122,.043]];
  rings(copper,spout.length,20,(j,a)=>{
    const [r,y,w]=spout[j],angle=.25+.87*sin(PI*min(j,15-j)/8);
    const d=r-w*cos(a)*sin(angle),h=y+w*cos(a)*cos(angle);
    return kettle(.84*d-.543*sin(a)*w,h,.543*d+.84*sin(a)*w);
  });
  const bail=t=>kettle(-.211*cos(PI*t),.191+.309*sin(PI*t)**.818,.037*cos(PI*t));
  bend(ferric,36,bail,.012,10);
  bend(cane,16,t=>bail(.302+.396*t),.018,10);
  for(const s of sides){
    const A=kettle(.147*s,.191,-s*.032),B=kettle(.221*s,.191,-s*.039);
    dowel(A,B,.023,bronze,mat.bronze);
    lay('bead',...B,.019,.052,.051,p.copper,mat.copper);
    lay('gsLoop',...bail(s<0?0:1),.064,.069,.11,p.iron,mat.iron,PI/2+.174);
    bend(flax,24,t=>{
      const q=.5+s*(.145+.035*t),[x,y,z]=bail(q),a=t*tau*4;
      return [x,y+.018*cos(a),z+.018*sin(a)];
    },.0035,5);
  }

  // A low rack keeps the kindling dry, clear of the service gap behind
  // the table. The carrying ties run under the split wood on both sides.
  const back=-1.944,rackX=.069;
  for(const s of sides){
    const x=rackX+.616*s;
    for(const d of sides)leg(x,back+d*.193,.608);
    for(const h of [.134,.53])rail(x,h,back,.058,.068,.476,p.teak);
    rail(rackX,.119,back+s*.188,1.289,.085,.066,p.wood);
    local.beam(x,.553,back-.196,x-s*.627,.192,back-.196,.048,p.wood,mat.oak);
  }
  for(const i of [0,1])board(i,rackX,.21,back+(i-.5)*.436,1.193,.053,.426);
  for(let j=0;j<4;j++){
    for(let i=0;i<5-j;i++){
      const r=.052+.009*rand(),x=.059*(j+2*i-4),y=.26+.095*j,len=.825+.206*rand();
      const f=back+x+.002*rand();
      const a=[rackX-.46,y,f],b=[rackX+len-.46,y+.019*(rand()-.5),f+.022*(rand()-.5)];
      dowel(a,b,r,i%2?p.wood:p.ebony,mat.oak);
      for(const s of sides){
        const q=s<0?a:b;
        dowel(q,[q[0]+s*.005,q[1],q[2]],r*.852,p.elm,mat.endgrain);
      }
    }
  }
  for(const s of sides){
    bend(flax,24,t=>{
      const a=tau*t;
      return [rackX+.277*s+.011*t,.354+.204*cos(a),back+.293*sin(a)*(1-.323*cos(a))];
    },.009);
  }
  // One small work lamp is suspended directly from the eastern stay.
  const dropPoint=between(arms[3].heel,arms[3].joint,.716);
  const [u,h,d]=dropPoint;
  guishiLantern(work,...at(u,2.082,d),.254,.306,h-2.235,0xe6b574,true);
  put('pole',u,1.882,d,.049,.022,.049,hide,mat.cord);
  put('gsLoop',...dropPoint,.066,.079,.094,p.iron,mat.iron);
  for(const [name,{xyz,uv,idx,color,kind}]of cuts){
    geo[name]=surfaceGeometry(xyz,uv,idx);
    lay(name,0,0,0,1,1,1,color,kind);
  }
}
