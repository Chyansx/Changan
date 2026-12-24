// Heights are the tops of the real paving. The lower walk passes under
// the crest of each bridge. Only the two stair landings join those levels.
const stageBanks={deck:2.465,walk:1.63,gallery:1.76,landing:4.30,
  inner:27.15,hall:32,outer:55,north:-38,cross:28,courts:[-30,34],passages:[-38,-30,1,28,34],
  berths:[[0,-53,-40.12,'reed'],[-15,39,30.7,'cabin'],[15,39,30.7,'bow']]};

function waterfrontJoinery(work){
  const {box,put,beam,halo,span,near,sides,wood,brass}=work;
  const {ceil,hypot,PI}=Math;
  const lacquer=0x6d2926,cinnabar=0x8e392b,beamEnd=0x40252b,shade=0x31252c;
  const gilt=0xc79356,bronze=0x996036,blue=0x235052,ash=0x9e8a7e,slate=0x50454d;
  const board=[0x794433,0x754235,0x814936,0x713f31,0x794637];
  // Six-sided silk lamps with a dark roof, thin ribs and collars on the
  // post. Keep the low lights below the sight line across the lotus.
  function light(u,y,v){
    const peg=(name,h,w,d,c,m)=>put(name,u,y+h,v,w,d,w,c,m);
    peg('pole',-.39,.138,.81,beamEnd,wood);
    peg('honey',-.73,.261,.135,gilt,brass);
    peg('honey',-.355,.62,.092,bronze,brass);
    peg('honey',0,.556,.659,0xffae57,5);
    peg('skirt',.397,.824,.171,blue,brass);
    peg('honey',.326,.796,.041,gilt,brass);
    peg('bead',.539,.128,.168,gilt,brass);
    halo(u,y,v,3.24,0xf1691b);
    near(u,v,({box,put})=>{
      for(let i=0;i<6;i++){
        const a=i*PI/3;
        box(u+.273*Math.sin(a),y,v+.273*Math.cos(a),.035,.681,.035,beamEnd,wood,a);
      }
      for(const side of sides)put('honey',u,y+side*.268,v,.578,.026,.578,gilt,brass);
    });
  }
  function rail(a,y,b,A,Y,B,bays=ceil(hypot(A-a,B-b)/2.8),joint=false){
    const at=(t,h=0)=>[a+(A-a)*t,y+(Y-y)*t+h,b+(B-b)*t];
    for(const [h,d,c,m] of [[.127,.188,lacquer,wood],[.346,.074,bronze,brass],
        [.901,.124,beamEnd,wood],[.976,.038,gilt,brass]])
      beam(...at(0,h),...at(1,h),d,c,m);
    for(let i=joint?1:0;i<=bays;i++){
      const t=i/bays;
      box(...at(t,.501),.16,1.076,.16,cinnabar,wood);
      box(...at(t,.117),.235,.231,.235,shade,wood);
      put('skirt',...at(t,1.068),.287,.154,.287,gilt,brass);
    }
    near((a+A)*.5,(b+B)*.5,d=>{
      for(let j=0;j<bays;j++){
        const beamAt=(s,t)=>d.beam(...at((j+s)/bays,.356),...at((j+t)/bays,.891),.05,bronze,brass);
        for(const u of [.16,.84])d.box(...at((j+u)/bays,.626),.05,.546,.05,cinnabar,wood);
        beamAt(.29,.71);beamAt(.71,.29);
        d.box(...at((j+.5)/bays,.623),.126,.126,.126,blue,wood,0,PI*.25);
        d.box(...at(j/bays,.986),.196,.061,.196,gilt,brass);
      }
    });
  }
  function steps(a,y,b,A,Y,B,w,n){
    const {at,L,a:angle}=span(a,b,A,B);
    const run=L/n,h=(y-Y)/n;
    for(let j=0;j<n;j++){
      const t=(j+.5)*run,top=y-(j+1)*h;
      box(...at(t,top-.437),run+.007,.782,w,beamEnd,wood,angle);
      box(...at(t,top-.025),run-.003,.05,w+.045,board[j%5],wood,angle);
      box(...at(t+run*.5-.032,top-.021),.048,.049,w-.105,bronze,brass,angle);
    }
    for(const s of sides){
      const v=s*(w*.5-.136);
      const [u,,r]=at(0,0,v),[U,,R]=at(L,0,v);
      rail(u,y,r,U,Y,R,ceil(n/4));
      beam(...at(0,y-.68,v),...at(L,Y-.68,v),.32,shade,wood);
    }
  }
  return {light,rail,steps,lacquer,cinnabar,beamEnd,shade,gilt,bronze,blue,ash,slate,board};
}

function buildStageBanks(work){
  const {x,z}=citySites.byId.get('pavilion');
  const {deck,walk,gallery,landing,inner,hall,outer,north,cross,courts,passages}=stageBanks;
  const {box,put,beam,near,sides,wood,stone,brass}=work;
  const {abs,ceil,PI,sqrt}=Math;
  const {light,rail,steps,lacquer,cinnabar,beamEnd,shade,gilt,bronze,blue,ash,slate,board}=waterfrontJoinery(work);
  function approach(){
    // Scribe the northern ends of the boards against the round stage.
    // The visible brass ring laps the joint by a hand's width.
    const edge=z+10.92,r=6.64,pitch=.29;
    for(let i=-19;i<=19;i++){
      const u=i*pitch,w=abs(u)+pitch*.5;
      const end=w<4.54?edge+sqrt(r*r-w*w)-.14:(w-4.5)*4.14-.29;
      box(x+u,deck-.182,(end+5.6)/2,pitch+.001,.362,5.6-end+.014,board[(i+20)%5],wood);
    }
    box(x,deck-.523,30.8,11.6,.936,50.4,slate,stone);
    // Break the long approach into staggered paired runs, with a fine
    // reveal down the joint instead of a coplanar board on the paving.
    for(const s of sides){
      const edge=x+5.5*s;
      for(let i=0;i<120;i++){
        const a=i%2?1.13:-1.13;
        box(x+(a+5.798*s)/2,deck-.027,5.81+i*.42,5.793-s*a,.054,.411,
          board[(i*3+s+1)%5],wood);
      }
      for(const [u,w,c,m] of [[4.995,.263,lacquer,wood],[4.816,.039,gilt,brass],[5.17,.045,bronze,brass]]){
        box(x+s*u,deck+.006,30.799,w,.014,50.38,c,m);
      }
      const v=x+s*4.347;
      rail(v,deck,-1.92,v,deck,.07,1);
      rail(v,deck,.07,edge,deck,5.6,3,true);
      rail(edge,deck,5.6,edge,deck,cross-2.552,8,true);
      rail(edge,deck,cross+2.552,edge,deck,56,10);
      for(const Z of [15.524,25.448,30.552,43.276,56])light(edge,deck+1.61,Z);
      const X=u=>x+s*u;
      steps(X(5.8),deck,cross,X(8.6),walk,cross,5.4,5);
      // A transverse walk comes flush to both stair and lower colonnade.
      const width=inner-2.05-8.6;
      box(X(8.6+width*.5),walk-.34,cross,width+.006,.68,5.4,slate,stone);
      const front=cross+2.564;
      rail(X(8.6),walk,cross-2.564,X(inner-1.98),walk,cross-2.564,6,true);
      rail(X(8.6),walk,front,X(13.82),walk,front,2,true);
      rail(X(16.18),walk,front,X(inner-1.98),walk,front,3);
      near(X(16),cross,d=>{
        for(let j=0;j<40;j++)d.box(X(8.6+(j+.5)*width/40),walk+.008,cross,
          width/40-.01,.017,5.27,board[j%5],wood);
      });
      for(const u of [10.1,17.8,24.6])for(const t of sides){
        put('pole',X(u),.587,cross+t*2.15,.494,1.53,.494,slate,stone);
        if(u===17.8)light(X(u),walk+1.63,cross+t*2.554);
      }
    }
    for(const v of [-.19,3.6,5.61]){
      const w=v<0?8.98:v<5?10.78:11.62;
      box(x,deck-.432,v,w,.248,.317,beamEnd,wood);
      for(const s of sides)put('pole',x+s*(w*.5-.477),.882,v,.372,2.133,.372,slate,stone);
    }
  }
  function bridgehead(s){
    const X=u=>x+s*u,U=X(hall),roof=landing+3.67;
    const posts=[30.195,33.85];
    // The seat of the tenth bay is on the upper landing. Carry the
    // bridge across the lower path on piers outside its walking width.
    box(X(32.39),landing-.396,z,4.673,.677,7.002,beamEnd,wood);
    for(let j=0;j<16;j++)box(X(32.39),landing-.032,z+(j-7.5)*7/16,4.68,.064,.431,board[j%5],wood);
    for(const q of sides){
      const v=z+q*3.5;
      steps(U,landing,v,U,gallery,z+q*10,3.903,14);
      for(const u of posts){
        put('pole',X(u),1.99,z+q*2.853,.53,4.106,.53,slate,stone);
        put('pole',X(u),landing+1.793,z+q*2.853,.342,3.61,.342,lacquer,wood);
        for(const [h,w,b,c,m] of [[.146,.52,.298,ash,stone],[.319,.544,.063,bronze,brass],
          [.397,.397,.09,blue,wood],[2.989,.413,.086,gilt,brass],[3.213,.586,.32,blue,wood]]){
          box(X(u),landing+h,z+q*2.853,w,b,w,c,m);
        }
        beam(X(u),landing+2.63,z+q*2.84,X(u),roof-.341,z+q*1.858,.197,lacquer,wood);
        beam(X(u),landing+2.71,z+q*2.84,U,roof-.33,z+q*2.84,.197,cinnabar,wood);
      }
      box(U,roof-.238,z+q*2.853,5.69,.346,.306,blue,wood);
      box(U,roof-.423,z+q*2.853,5.71,.049,.323,gilt,brass);
      const v2=z+q*3.309;
      box(U,roof-.304,v2,.062,.621,.062,bronze,brass);
      passageLantern(work,U,roof-.971,v2,.507,0xffb863,bronze);
    }
    for(const u of posts){
      box(X(u),roof-.271,z,.315,.306,7.94,beamEnd,wood);
      box(X(u),roof-.443,z,.246,.051,7.96,gilt,brass);
    }
    rail(X(34.32),landing,z-3.45,X(34.32),landing,z+3.45,4);
    box(X(31.62),roof-.062,z,5.44,.16,7.89,shade,wood);
    put('roof',X(31.62),roof,z,9.83,2.027,6.97,0x1c323b,3,PI/2);
    box(X(31.62),roof+2.066,z,.26,.213,5.83,blue,wood);
    box(X(31.62),roof+2.185,z,.203,.059,5.86,gilt,brass);
    near(U,z,d=>{
      // Rafter ends, bracket arms and a ridge following the sprung hip.
      for(let i=-12;i<=12;i++)d.box(X(31.62),roof-.112,z+i*.327,6.549,.193,.125,lacquer,wood);
      for(const q of sides){
        for(const side of sides){
          const u=X(31.62+side*3.48);
          for(let j=0;j<8;j++){
            const corner=t=>[X(31.62+side*t*3.48),roof+.033+2.027*((1-t)**2+.32*t**3),z+q*(2.851+2.064*t)];
            d.beam(...corner(j/8),...corner((j+1)/8),.104,bronze,brass);
          }
          d.put('spire',u,roof+1.035,z+q*4.91,.193,.746,.193,gilt,brass);
        }
        for(const a of posts)for(const [h,w,b,c] of [[.552,.72,.094,bronze],[.404,.944,.117,cinnabar],[.246,1.18,.094,gilt]])
          d.box(X(a),roof-h,z+q*2.853,w,b,w*.66,c,wood);
      }
    });
  }
  function colonnades(s){
    const X=u=>x+s*u,U=X(hall),W=X(outer),V=X(inner);
    const opening=t=>t===cross?5.13:4.06;
    function wing(u,a,b,innerGaps,outerGaps){
      const openings=(gaps,side)=>gaps.filter(t=>t>a&&t<b).map(t=>[side,t-a,opening(t)]);
      const gaps=[...openings(innerGaps,s),...openings(outerGaps,-s)];
      work.gallery(u,a,u,b,gallery-.56,5.6,work.jade,gaps);
      // Each pier occupies the end of a rail, clear of the turning
      // space. Tie the long headers across the openings overhead.
      for(const [side,t,w] of gaps)for(const q of sides){
        const X=u-side*2.335,Z=a+t+q*(w*.5-.175);
        box(X,3.52,Z,.216,3.61,.236,lacquer,wood);
        box(X,1.941,Z,.364,.385,.386,ash,stone);
        box(X,2.146,Z,.323,.063,.329,bronze,brass);
      }
      near(u,(a+b)/2,d=>{
        const n=ceil((b-a)/20)*3,dz=(b-a)/n,mid=(a+b)/2;
        for(const side of sides){
          d.box(u+side*1.972,gallery+.004,mid,.176,.016,b-a,bronze,brass);
          d.box(u+side*1.827,gallery+.004,mid,.033,.015,b-a,beamEnd,wood);
        }
        for(let i=0;i<=n;i++){
          const v=a+dz*i;
          d.box(u,5.239,v,5.414,.302,.222,beamEnd,wood);
          d.box(u,5.113,v,4.638,.096,.264,blue,wood);
          d.box(u,5.057,v,4.382,.034,.218,gilt,brass);
          for(const side of sides){
            d.beam(u+side*2.247,4.575,v,u+side*1.576,5.198,v,.144,lacquer,wood);
            d.box(u+side*2.171,5.032,v,.668,.216,.445,blue,wood);
          }
          if(i===n)break;
          d.box(u,5.202,v+dz/2,5.34,.311,.126,shade,wood);
          d.box(u,gallery+.004,v+dz/2,3.62,.014,.052,bronze,brass);
          if(i%2===0)passageLantern(d,u,4.654,v+dz*.5,.469,0xffab54,bronze);
        }
      });
    }
    wing(U,-48,z-10,passages,courts);
    wing(U,z+10,40,passages,courts);
    wing(W,-48,40,courts,[]);
    for(const Z of courts)work.deck(X(hall+2.8),Z,X(outer-2.8),Z,4.06,gallery-.011,lacquer,false);
    work.deck(V,-44,V,44,4.1,walk-.005,lacquer,false,
      [[s,cross+44,5.7],[s,north+44,4.55],...passages.map(t=>[-s,t+44,opening(t)])]);
    for(const u of [U,W])for(const Z of [-47.84,39.84])rail(u-2.36,gallery,Z,u+2.36,gallery,Z,2);
    rail(V-1.79,walk,-43.83,V+1.79,walk,-43.83,2);
    steps(V,walk,44,V,0,54,4.1,10);
  }
  // Retaining walls sit underneath all four paths around the upper
  // reflecting pool. The northern crossing closes the circuit on foot.
  const half=inner-2.05;
  box(x,.601,cross,2*half,1.228,.94,slate,stone);
  box(x,.739,north,2*half,1.607,4.24,slate,stone);
  box(x,walk-.042,north,half*2,.084,4.29,ash,stone);
  for(const s of sides){
    const b=north+s*1.93;
    if(s>0)rail(x-half,walk,b,x+half,walk,b,18);
    else for(const t of sides)rail(x+t*1.18,walk,b,x+t*half,walk,b,9);
    for(let j=-3;j<=3;j++)if(j)light(x+half*j/4.5,walk+1.61,b);
  }
  for(const [i,[u,v,start]] of stageBanks.berths.entries())
    wardFerry(work,x+u,v,i,walk,start,start+.4*Math.sign(v-start));
  approach();
  for(const s of sides){colonnades(s);bridgehead(s)}
}
