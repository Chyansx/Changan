// A carved display table with an illuminated ink landscape, bronze stand
// and small plum specimen. The viewer approaches from the north (-Z).
function buildArchiveDesk(kit,shop,random){
  const {put,box,joinery,line,turned,patch,roundBeam,pole,halo,mat,sides}=kit;
  const {ink,brass,bronze,gold,blue,wood,lantern}=shop;
  const {brushed,iron}=mat;
  const {deskZ:z}=archivePlan;
  const {sin,cos,PI,sqrt}=Math,tau=2*PI;
  const y=1.073;
  const black=0x241e29,red=0x842d22,porcelain=0x82d1c7,sky=0x43d9f9;
  for(const [h,W,H,D,c,k] of [[-.184,6.73,.231,1.383,ink,iron],[-.12,6.906,.037,1.522,brass,brushed],
    [-.063,7.014,.124,1.608,wood,mat.timber],[-.014,6.902,.027,1.547,black,iron]]){
    joinery(0,y+h,z,W,H,D,c,k);
  }
  for(const s of sides){
    for(const t of sides){
      const x=s*3.121,Z=z+t*.579;
      joinery(x,.437,Z,.276,.86,.275,wood,iron);
      for(const [h,w,b,c] of [[.074,.382,.139,blue],[.169,.343,.051,brass],[.717,.304,.063,bronze]]){
        joinery(x,h,Z,w,b,w,c,c===blue?iron:brushed);
      }
      joinery(x,.408,Z+.138*t,.031,.391,.021,brass,brushed);
      for(let j=0;j<3;j++){
        const pt=u=>[x-s*(.084+.811*u),.532+.264*sin(PI*u*.5)-.077*j*(1-u),Z+t*(.067+.023*j)];
        line(pt,14,.026,bronze,brushed);
      }
      put('shield',x,.646,Z+t*.145,.114,.212,.044,brass,brushed);
    }
    box(0,y+.003,z+s*.741,6.897,.008,.017,brass,brushed);
    box(3.395*s,y+.003,z,.019,.008,1.463,brass,brushed);
    joinery(3.123*s,.283,z,.136,.141,1.137,black,iron);
    joinery(0,y-.198,z+s*.703,6.468,.027,.037,brass,brushed);
    lantern(3.099*s,y,z+.287,.787,0,.182);
  }
  // Four short bronze feet support a black lacquer saddle.
  for(const s of sides){
    const X=s*.513;
    joinery(X,y+.047,z,.241,.096,.688,bronze,brushed);
    joinery(X,y+.112,z,.179,.052,.621,black,iron);
    for(const d of sides){
      const grip=t=>[X+s*.194*t,y+.13+.462*t,z+d*(.042+.176*t*t)];
      line(grip,11,.024,bronze,brushed);
      put('bead',...grip(1),.068,.079,.063,gold,brushed);
    }
  }
  joinery(0,y+.154,z,1.543,.106,.236,black,iron);
  joinery(0,y+.204,z,1.576,.032,.241,brass,brushed);
  // A warped cut edge is defined by the same contour as the luminous
  // chips peeling away from the silk. No transparency sorting is needed.
  const scroll=(u,v)=>{
    const lower=.156+.113*sin(13*u)+.044*cos(31*u)+.038*sin(99*u);
    const upper=1.997-.096*sin(8*u)-.137*u+.031*sin(87*u);
    const h=lower+(upper-lower)*v;
    return [1.536*(u-.5)+.024*sin(4*h),y+.251+h,.106*(u-.5)+z+.044*cos(4*h-.78)+.053*sin(7*u)];
  };
  patch('cloudScroll',97,48,(u,v)=>[...scroll(u,v),u,v]);
  put('cloudScroll',0,0,0,1,1,1,0xffb794,mat.ink);
  for(const u of [0,1]){
    line(v=>scroll(u,v),33,.014,brass,brushed);
    for(const t of [.23,.756]){
      const [X,H,Z]=scroll(u,t);
      put('shield',X,H,Z,.093,.184,.036,gold,brushed);
    }
  }
  for(let j=0;j<1037;j++){
    const up=j%4===1,u=random(),v=up?1:0;
    const [X,H,Z]=scroll(u,v);
    const s=.009+.064*random()**2,d=random()**1.841;
    put('ember',X+.432*(random()-.5)*d,H+(up?.311:-.428)*d,Z+.66*(random()-.5)*d,
      s,s*(.769+.813*random()),s,random()<.21?0xc6f9ff:sky,mat.glacier,j*.147,.753*j);
  }
  halo(0,y+.541,z,3.266,0x28d1ff);
  // Embossed fan fragments are double-sided. Their frame, studs and ribs
  // still cast a shadow through the gaps below the hanging landscape.
  const panel=(t,r)=>{
    const a=(-.777+1.615*t)*PI;
    return [-1.83+r*.663*sin(a),y+.072+r*.791*cos(a)+.557,z+.138+.143*r*sin(a)];
  };
  patch('moonShell',63,9,(u,v)=>[...panel(u,v),u,v]);
  put('moonShell',0,0,0,1,1,1,porcelain,mat.prism);
  for(const r of [1,.941,.872,.246])line(t=>panel(t,r),60,r>.99?.023:.009,r>.88?bronze:gold,brushed);
  for(let j=0;j<27;j++){
    const a=j/26;
    roundBeam(panel(a,.057),panel(a,.872),.009,brass,brushed);
    put('bead',...panel(a,.908),.041,.047,.059,gold,brushed);
  }
  joinery(-1.83,y+.037,z+.157,1.016,.074,.484,ink,iron);
  for(const d of sides)joinery(-1.83+.251*d,y+.176,z+.154,.146,.289,.273,bronze,brushed);
  // A scalloped inlay and two tracks of brass studs follow the fan ribs.
  for(const r of [.513,.774]){
    line(t=>panel(t,r+.032*cos(t*tau*13)),164,.0078,gold,brushed);
  }
  for(let j=0;j<13;j++){
    const t=(j+.5)/13;
    put('shield',...panel(t,.645),.061,.101,.061,brass,brushed,0,(.777-1.615*t)*PI);
  }
  halo(-1.83,y+.712,z,1.794,0x229cc4);

  // Branching celadon specimen, five petals per blossom and a rim of
  // unglazed clay under the foot of the bowl.
  turned('archiveVase',[[.002,.003],[.146,0],[.162,.018],[.152,.051],[.224,.075],
    [.292,.158],[.267,.243],[.188,.294],[.151,.321],[.149,.36],[.175,.379],
    [.172,.402],[.143,.397],[.122,.361],[.137,.305],[.021,.182]],42);
  const tree=1.732;
  put('archiveVase',tree,y,z+.031,1,1,1,0x247478,mat.prism);
  put('ring',tree,y+.399,z+.031,.339,.339,.414,brass,brushed,0,0,PI/2);
  for(const [h,r] of [[.059,.186],[.082,.239],[.257,.256],[.281,.21],[.342,.151]]){
    put('fine',tree,y+h,z+.031,2*r,2*r,.893,gold,brushed,0,0,PI/2);
  }
  for(let j=0;j<19;j++){
    const a=tau*j/19;
    put('shield',tree+.279*sin(a),y+.179,z+.031+.279*cos(a),.061,.151,.032,brass,brushed,a);
    put('bead',tree+.291*sin(a),y+.179,z+.031+.291*cos(a),.028,.038,.026,porcelain,mat.prism,a);
  }
  pole(tree,y+.359,z+.031,.119,.021,ink,iron);
  const branch=t=>[tree+.489*t-.128*sin(6.87*t),y+.295+t*1.18,z+.094*cos(t*6.14)];
  line(branch,22,t=>.054-.029*t,0x835439,brushed);
  line(t=>{
    const [x,h,Z]=branch(t);return [x-.023,h,Z-.033];
  },22,.01,sky,mat.glacier);
  for(let j=0;j<13;j++){
    const start=branch(.18+.817*j/13);
    const a=j*2.39,r=.292+.396*random();
    const stem=t=>[start[0]+r*sin(a)*t,start[1]+.433*t*t-.117*t,start[2]+.472*cos(a)*t];
    line(stem,8,t=>.021-.014*t,0x926845,brushed);
    for(const t of [.59,.881,1]){
      const [x,h,Z]=stem(t),s=.034+.102*random();
      for(let k=0;k<5;k++){
        const b=tau*k/5;
        put('bead',x+.323*s*sin(b),h+.296*s*cos(b),Z+.174*s*cos(b),
          s*.477,s*.739,s*.237,j%3?0xff9b89:0xffdeab,mat.bloom,.721*sin(a),-b,.241*sin(j));
      }
      put('ember',x,h,Z-.046*s,s*.382,s*.391,s*.356,gold,mat.trace);
    }
  }
  for(let j=0;j<189;j++){
    const t=random(),[x,h,Z]=branch(t),a=tau*random(),r=.552*sqrt(random());
    const s=random()*.021+.005;
    put('ember',x+sin(a)*r,h+random()*.427,Z+cos(a)*r,s,s,s,sky,mat.glacier,a);
  }
  halo(tree,y+.628,z,1.937,0x34aeda);
  // Closed thread-bound registry, rolled folios and a brass paperweight.
  for(const side of sides){
    for(let i=0;i<4;i++){
      const a=.147*sin(i*4+side),x=side*2.747,Z=z-.339,h=y+.039+i*.067;
      joinery(x,h,Z,.737,.062,.469,0xe1c998,mat.page,a);
      for(const s of sides){
        box(x,h+.031*s,Z,.761,.009,.478,i===3?red:blue,iron,a);
      }
      for(let j=-2;j<=2;j++){
        const u=.315*side,v=.081*j;
        put('bead',x+u*cos(a)+v*sin(a),h+.032,Z-u*sin(a)+v*cos(a),.061,.033,.014,
          gold,brushed,a);
      }
      if(i===3){
        box(x,h+.041,Z,.325,.012,.133,0xd7bb88,mat.page,a);
        for(let j=-1;j<=1;j++){
          put('panel',x-j*.084*cos(a),h+.048,Z+j*.084*sin(a),.084,.089,1,
            archiveLetters.indexOf('案牘庫'[j+1])<<16,mat.sealInk,a,0,-PI/2);
        }
      }
    }
    for(let j=0;j<3;j++){
      const X=side*(1.103+.143*j),Z=z-.543+.027*cos(j);
      put('pole',X,y+.066,Z,.126,.36,.126,0xd1ac76,mat.page,.043,0,PI/2);
      put('pole',X,y+.066,Z,.132,.041,.132,red,mat.cord,.043,0,PI/2);
      put('bead',X,y+.066,Z-.18,.049,.051,.034,gold,brushed);
    }
  }
  put('plate',0,y+.013,z-.478,.542,.024,.189,0x527376,mat.prism,-.108);
  put('shield',0,y+.057,z-.478,.291,.146,.143,gold,brushed,-.108);
}
