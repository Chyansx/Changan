// World-space reconstruction. North is -Z. Distances are fitted to the aerial view,
// not surveyed dimensions. The east-side location of the market is an assumption.
const CHANGAN = {
  marketX: 70,
  southGate: 248,
  barge: 147,
  plaza: 0,
  palaceGate: -220,
  platform: -338,
  palace: -455,
  aerial: [64,55,160,.24,-Math.atan(130/680),2*Math.atan(263/680)*180/Math.PI]
};

// The tower is also visible when looking south from inside the palace gate.
function avenueLandmarks({put,box,beam,halo,rand}){
  const {sin,cos,PI}=Math;
  const both=[-1,1], gold=0xefad56, fire=0xffd884, red=0x892d23,
        bronze=0x98512f, ivory=0xf2c596, ink=0x1b1b32, green=0x142638,
        timberColor=0x421e29;
  const drum=(x,y,z,r,h,color,mode=0)=>put('pole',x,y,z,2*r,h,2*r,color,mode);
  function ring(x,y,z,r,c){
    put('hoop',x,y,z,2*r,2*r,1.6,c,1,0,0,PI/2);
  }
  function pylon(x,z,w,h) {
    put('skirt',x,h/2,z,w,h,w,0x6a3830);
    // The tower rises from a ten-sided battered pier. Carry the ribs
    // around the back so it reads from the lane and the aerial return.
    const radius=t=>w*(.5-.29*t);
    for(let k=0;k<10;k++){
      const a=k*PI/5;
      const point=t=>[x+radius(t)*sin(a),h*t,z+radius(t)*cos(a)];
      beam(...point(.018),...point(.974),w*.033,k%2?bronze:timberColor);
      if(k%2===0)beam(...point(.586),...point(.827),w*.035,gold,1);
    }
    for(const t of [.168,.571,.837,.947]){
      drum(x,h*t,z,radius(t)+w*.037,w*.061,ink);
      drum(x,h*t+w*.035,z,radius(t)+w*.045,w*.017,bronze);
    }
    drum(x,h*.896,z,radius(.896)+w*.011,w*.137,0xc46732,2);
    for(const n of [-1,1]){
      box(x,h+n*.75,z,w*.9,.85,w*.9,ink);
      box(x,h+n*.75+.44,z,w*.95,.09,w*.95,fire,1);
    }
    box(x,h+1.6,z,w*.69,3.4,w*.69,0x68362d);
    put('tile',x,h+3.2,z,w*1.3,w*.22,w*1.3,green,3);
  }

  function silk(x,z,h,X,Z,H,width) {
    // Narrow facets follow a suspended curve. The gold hem is a separate thread.
    const point=(t,edge)=>{
      const wave=sin(t*PI);
      return [x+(X-x)*t+(edge*width+.7*sin(t*8))*wave,
        h+(H-h)*t-9*wave+edge*wave*.74,z+(Z-z)*t+edge*width*wave*.72];
    };
    for(let n=0;n<24;n++){
      const t=n/24,u=(n+1)/24;
      for(let j=-3;j<=3;j++){
        const e=j/3;
        beam(...point(t,e),...point(u,e),.16+width*.39*sin(PI*u),
          [0x426598,0x3268a5,0x4299d1,0x609cd6,0x408ac6,0x426eae,0x285481][j+3],1);
      }
      beam(...point(t,1),...point(u,1),.09,fire,1);
    }
  }

  function tianshu(x,z) {
    drum(x,1,z,24,2,0x743222);
    for(const r of [15,18,23])ring(x,2.15,z,r,fire);
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      const petal=(r,h,len,w,c,tilt)=>put('ball',x+r*cos(a),h,z+r*sin(a),w,len,w*.47,c,1,-a,tilt);
      petal(13,8.6,15.5,3.84,i%2?0xffbd43:0xffefb1,-.94);
      petal(10,9.4,12.5,4.2,i%2?0x873119:0xdb6e2a,-.84);
      const X=x+cos(a)*19,Z=z+sin(a)*19;
      drum(X,3,Z,.52,5.5,bronze);
      halo(X,5,Z,10,0xfb871a);
    }
    drum(x,10,z,10.2,9,0x421d25);
    drum(x,17,z,7.4,10,red);
    for(const y of [11,12,14,20.5,22,24,41,43,49,51,55]){
      const r=y<15?10.6:y<25?8.3:y<48?6.8:5.4;
      drum(x,y,z,r,1.35,0x4e2231);
      ring(x,y+.67,z,r,gold);
    }
    put('skirt',x,33,z,12,20,12,0x542d30);
    drum(x,48,z,4.7,13,0x432437);
    for(const y of [12,19,23.5,42,48,53.3]){
      const w=y<28?18:12;
      box(x,y,z,w,1.05,w,ink,0,PI/4);
      box(x,y+.53,z,w+.06,.11,w+.06,fire,1,PI/4);
    }
    for(let i=0;i<10;i++){
      const a=i*PI/5;
      const X=cos(a),Z=sin(a);
      beam(x+X*6.5,24,z+Z*6.5,x+X*3.3,43,z+Z*3.3,1,bronze);
      beam(x+X*6.92,24,z+Z*6.92,x+X*3.6,43,z+Z*3.6,.27,gold,1);
      box(x+X*7.6,17,z+Z*7.6,1,3,.5,lightColor(i),1,-a);
      box(x+X*4.72,46,z+Z*4.72,1.13,2.82,.87,lightColor(i),1,-a);
    }
    for(const side of both)for(const back of both){
      const X=x+side*32,Z=z+back*22;
      put('skirt',X,12,Z,2.6,24,2.6,bronze);
      beam(X,0,Z+1.2,X,25,Z+.58,.25,gold,1);
      drum(X,24,Z,1.55,1.14,red);
      put('ball',X,25,Z,1.34,3.54,1.34,fire,1);
      silk(x,z,42,X,Z,24,back===1?1.72:1.1);
      box(X,16,Z,3.4,15,.16,0x56203a);
      for(const e of both){
        box(X+e*1.62,16,Z,.11,15,.22,gold,1);
        for(let j=0;j<3;j++)drum(X+e*2,22-j*1.6,Z,.34,.92,fire,1);
      }
      box(X,24,Z,5,.36,.54,bronze);
    }
    // A crown of light rising above the mast.
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      const r=k%2?4.1:6.4;
      put('ball',x+r*cos(a),k%2?62:59.7,z+r*sin(a),3.6,k%2?14:12,5.7,
        k%2?0x38b6fb:0x4895e9,1,-a,k%2?-.51:-1.06);
      for(let j=0;j<40;j++){
        const t=PI*j/20, rr=5.7*(1-cos(t));
        const X=x+cos(a)*rr+sin(a)*3*sin(t);
        const Z=z+sin(a)*rr-cos(a)*3*sin(t);
        const Y=55+rr*(k%2?1.45:.97)+1.5*sin(t);
        const size=.19+rand()*.51;
        put('box',X,Y,Z,size,size,size,0xc6ffff,1,a,t);
        if(j%5===0)halo(X,Y,Z,3.75,0x398eff);
      }
    }
    halo(x,57,z,33,0x97e5ff);halo(x,58,z,17,0xaeeaff);
    halo(x,7,z+14,38,0xfc7e1e);
  }
  function lightColor(i){return i%2?fire:0xff7324}
  return {both,gold,fire,red,bronze,ivory,ink,green,timberColor,drum,ring,pylon,tianshu,lightColor};
}

function buildAvenue(kit) {
  const {put,box,beam,halo,hall,roof,fish,rand,wood,stone,plaster,brass}=kit;
  const {southGate,barge,plaza,palaceGate,platform,palace,marketX}=CHANGAN;
  const {sin,cos,PI,abs}=Math;
  const {both,gold,fire,red,bronze,ivory,ink,green,timberColor,drum,ring,pylon,tianshu,lightColor}=avenueLandmarks(kit);

  // The two long sides are open to the lane at different levels.
  function gallery(s,z,index) {
    const floors=abs(z)<65?2:2+(index%3===0?2:index%2);
    const x=s*(23+index%3);
    for(let j=0;j<floors;j++){
      const y=j*4.2;
      const edge=x-s*7;
      box(x,y+2,z,9,4.12,11.6,j%2?timberColor:0x713022,wood);
      box(x-s*4.5,y+2,z,.21,2.51,10.8,index%3?fire:0xe98644,2);
      box(x,y+2,z,8.7,2,11.65,gold,2);
      box(x-s,y+.12,z,12.8,.3,12,timberColor,wood);
      for(let i=-2;i<=2;i++) {
        const Z=z+i*2.55;
        box(edge,y+2.05,Z,.24,4.1,.24,red,wood);
        box(edge,y+3.65,Z,.75,.45,.7,bronze,brass);
        if(i%2){
          drum(edge-s*.63,y+3,Z,.47,1.05,lightColor(index),1);
          box(edge-s*.63,y+2.17,Z,.074,.69,.074,red);
          halo(edge-s*.7,y+3,Z,4.5,0xd15a17);
        }
      }
      if(j){
        for(let i=-6;i<=6;i++)box(edge,y+.59,z+i*.9,.1,.91,.1,red);
        box(edge,y+1.1,z,.28,.16,11.9,gold);
      }
      put('tile',x-s*1.4,y+4.13,z,13,j===floors-1?2.9:1.15,14.2,green,3,PI/2);
    }
  }

  function southernGate(){
    const z=southGate;
    for(const s of both){
      box(113*s,7,z,194,14,12,0x403450);
      for(let j=0;j<3;j++){
        box(113*s,13+j,z,195,.38,13+j,bronze);
        box(113*s,13.45+j,z,195,.13,13+j,gold,1);
      }
      for(let i=0;i<14;i++)box((29+12*i)*s,15.8,z,1.2,3,10,red);
      for(const dx of [48,92,133,174]){
        box(s*dx,9,z,14,18,19,0x572835);
        hall(s*dx,18,z,18,1,false);
      }
      box(16*s,12,z,13,24,21,0x54283a);
      box(10*s,11,z,2,22,22,red);
      for(const dx of [10,14,18,22])box(dx*s,13,z+10.58,.33,26,.54,gold);
      box(s*16,13,z+11,5.1,19,.4,0xa4261a);
      for(let j=0;j<4;j++)box(s*16,15+j*1.4,z+11.35,1.25,1.25,.3,gold,1,0,PI/4);
      roof(17*s,24,z,16,4.5,27);
      halo(9*s,8,z+13,15);
      for(const dz of [20,35,50]){
        box(s*9,1,z+dz,2,2,2,bronze);
        drum(s*9,2.9,z+dz,.62,1.8,fire,1);
        halo(s*9,3,z+dz,7);
      }
      for(let i=0;i<18;i++){
        const x=s*(24+10*i);
        box(x,1.1,z+9,9.8,2.2,4,0x4d3437);
        put('tile',x,2.2,z+9,10.35,1.4,5,green,3);
        drum(x,1.4,z+11.4,.45,1.6,gold,1);
        halo(x,1.5,z+11.4,5);
      }
      for(let i=0;i<3;i++){
        const x=s*(26+25*i),Z=z+24+i*9;
        box(x,1,Z,15,2,13,0x573737);
        hall(x,2,Z,16,1,false);
        box(x,1.15,Z+7,13,.56,.13,fire,2);
      }
    }
    box(0,20,z,30,7,17,timberColor);
    box(0,22,z,30,1.6,17.2,fire,2);
    roof(0,22.8,z+8,25,3.6,19);
    hall(0,24,z,37,2,true);
    for(const s of both){
      for(let i=0;i<5;i++){
        const x=s*(3+i*4.6);
        box(x,24,z+12,.28,3.1,.28,red);
        drum(x,21.8,z+12,.49,1.35,fire,1);
        halo(x,21.8,z+12,4.6,0xe4560d);
      }
    }
    box(0,.16,z+24,21,.32,99,0x66494b);
    for(const s of both)box(s*7,.35,z+25,.29,.07,94,gold,1);
  }

  // The ceremonial drums stand upright on separate trestles before the inner gate.
  function gateDrums(){
    const z=palaceGate+24;
    for(const s of both){
      const x=s*13,y=11.8,a=-s*.75;
      box(x,3.4,z,9,2.8,9,0x633034);
      for(const d of both) {
        beam(x+3*d*cos(a),4,z-3*d*sin(a),x+3*d*cos(a),10,z-3*d*sin(a),.74,red);
        box(x,5+d*.52,z,10.6,.38,7.1,bronze);
      }
      put('pole',x,y,z,11.3,4,11.3,0x481827,0,a,0,PI/2);
      for(const d of both){
        const X=x+sin(a)*2.04*d,Z=z+cos(a)*2.04*d;
        put('pole',X,y,Z,10.6,.16,10.6,0xe9b065,0,a,0,PI/2);
        for(const diam of [3,8.9,10.7])put('hoop',X+sin(a)*.12*d,y,Z+cos(a)*.12*d,diam,diam,2,bronze,0,a);
        for(let i=0;i<8;i++){
          const t=i*PI*.25;
          put('ball',X+2.86*cos(t)*cos(a)+sin(a)*.105*d,y+2.86*sin(t),Z-2.86*cos(t)*sin(a)+cos(a)*.105*d,
            1.13,2.5,.1,bronze,0,a,t-PI/2);
        }
        for(let i=0;i<24;i++){
          const t=i*PI/12;
          put('ball',X+4.96*cos(t)*cos(a),y+4.96*sin(t),Z-4.96*cos(t)*sin(a),.33,.33,.33,gold,1);
        }
      }
    }
  }

  function lanternBarge(){
    // Profile the raised bow and stern in sections around the open deck.
    const stations=34;
    function skin(t,s,h){
      const width=5.64*Math.sqrt(Math.max(0,1-t**4));
      return [s*width*(.61+.39*h),6.3+3.45*h+3.8*t**4,barge+14*t];
    }
    for(const s of both){
      for(let i=0;i<stations;i++){
        const t=2*i/stations-1,u=2*(i+1)/stations-1;
        for(let j=0;j<=8;j++){
          const trim=j===8||j===1;
          beam(...skin(t,s,j/8),...skin(u,s,j/8),.52,trim?gold:j===3?0x3e758b:0x8d201d,trim?1:0);
        }
        for(const h of [1.16,1.39])beam(...skin(t,s,h),...skin(u,s,h),.128,bronze);
        if(i%2===0)beam(...skin(t,s,1),...skin(t,s,1.41),.18,gold);
        if(i%4===1){
          const [x,y,z]=skin(t,s,1.55);
          drum(x,y,z,.35,.89,fire,1);
          halo(x,y,z,4,0xf77816);
        }
      }
      for(let i=-2;i<=2;i++){
        const a=i*.28;
        put('ball',s*(2.85+1.5*a),12+a,barge+10,1.12,.29,6.6,gold,1,-s*.73,0,-.32+a*.28);
      }
    }
    for(let i=-13;i<=13;i++){
      const t=i/14;
      const [w,y,z]=skin(t,1,1);
      box(0,y-.22,z,2*w,.43,1.12,0x73261c);
      box(0,6.22+3.8*t**4,z,1.24*w,.58,1.1,0x285d86);
      if(i%3===0)halo(0,5.9,z,8,0x123882);
    }
    hall(0,10,barge-3,10.5,2,true);
    for(let i=-3;i<=3;i++){
      box(i*1.14,12,barge+1.47,.16,4,.22,red);
      drum(i*1.14,13,barge+1.96,.21,.68,fire,1);
    }
    for(const s of both){
      beam(0,13,barge+14,s*2.9,14.7,barge+10,.27,gold,1);
      beam(0,10,barge+14,s*2.9,14.7,barge+10,.23,gold,1);
    }
    for(const s of both){
      box(3*s,11,barge+4,.21,3,.21,bronze);
      drum(3*s,12.8,barge+4,.42,1.34,fire,1);
      halo(3*s,12.8,barge+4,4);
    }
  }

  function road(){
    for(const s of both){
      const end=southGate;
      for(let z=palaceGate+94;z<end-8;z+=6){
        if(abs(z)<31)continue;
        const x=s*13;
        box(x,.52,z,2,1.06,6,0x5e363c);
        box(x,1.08,z,1,.09,6,fire,1);
        for(const dx of [0,-5]){
          const X=x+s*dx;
          box(X,1.72,z,.21,3.44,.21,bronze);
          drum(X,3.8,z,.42,1.18,fire,1);
          halo(X,3.9,z,5,0xa44317);
        }
        for(let j=0;j<22;j++){
          const X=s*(8.6+rand()*3.55),Z=z+rand()*6;
          const h=1.4+rand()*.58;
          put('skirt',X,h*.45,Z,.69,h*.9,.69,[ink,red,bronze,ivory][j%4]);
          box(X,h,Z,.33,.32,.33,j%3?bronze:fire,j%3?0:1);
        }
      }
      for(let i=0;i<29;i++){
        const z=-120+12*i;
        if(abs(z)<40||abs(z+85)<8||abs(z-79)<9)continue;
        gallery(s,z,i+(s>0?1:0));
      }
      for(const z of [59,132,195,-69,-133]){
        pylon(16*s,z,5.5,17);
        drum(16*s,15,z,3.45,3.5,red);
        ring(16*s,16.8,z,3.46,fire);
      }
      for(const z of [-85,79]){
        box(0,.04,z,370,.08,6,0x754b39);
        for(let x=17;x<180;x+=3.5)box(s*x,.72,z+3,.18,.44,.47,fire,1);
      }
    }
    tianshu(0,plaza);
    southernGate();
    gateDrums();
    lanternBarge();
  }


  function palaceComplex(){
    // The waterway separates the lower wards from the raised royal precinct.
    const z=palaceGate;
    box(0,1,z+32,33,2,122,0x9a7461,stone);
    for(let j=0;j<60;j++)box(0,2.01,z-28+2*j,32,.03,.048,ink);
    for(const s of both){
      const x=14*s;
      box(x,11,z,13,22,20,0xb07d56,plaster);
      box(x,24,z,7.8,12,15,red,wood);
      for(let j=0;j<5;j++)box(x+s*(j-2)*1.9,13,z+10,.37,19,.41,gold,1);
      for(const y of [20,23,30]){
        box(x,y,z,17,2,22,timberColor);
        box(x,y+1,z,17,.24,22,fire,1);
      }
      box(s*16,2.2,z+32,1.1,2,122,red);
      box(s*16,3.22,z+32,1.36,.26,122,fire,1);
      box(s*11,2.05,z+32,.36,.07,122,gold,1);
      for(let j=0;j<16;j++){
        box(s*16,4.3,z-23+j*7.4,.83,2,.83,gold,1);
        halo(s*16,5,z-23+j*7.4,9,0xf78324);
      }
      box(s*166,4,-255,295,8,10,0x663442);
      for(const dx of [56,132,204,282])hall(dx*s,8,-255,26,2,false);
      for(const q of [-1,1]){
        box(s*185,1.1,-188+q*61,333,2.2,2,0x593333);
        box(s*185,2.23,-188+q*61,333,.11,2,gold,1);
      }
      halo(x*.7,10,z+14,24,0xff982b);
    }
    box(0,32,z,44,5,17,red);
    box(0,32,z,45,1.4,17.5,fire,2);
    roof(0,35,z,48,5.5,25);
    roof(0,40,z,32,4,19);

    const p=platform;
    box(0,1,(z+p)*.5,30,2,z-p,0x97694d);
    for(let n=0;n<25;n++){
      const h=2+n*.47;
      box(0,h*.5,p+84-n*1.6,35,h,1.65,0x8f6559);
      box(0,h,p+84-n*1.6,35,.08,.19,fire,1);
    }
    drum(0,6.7,p,58,13.4,0x854333);
    for(const r of [29,44,56])ring(0,13.6,p,r,fire);
    for(let n=0;n<19;n++){
      const h=13.5+n*.42;
      box(0,h*.5,p-34-n*2.8,45,h,2.84,0xad6f56);
      box(0,h,p-34-n*2.8,45,.18,.36,fire,1);
    }
    // A broad overhanging palace, with a much narrower illuminated base.
    const Z=palace;
    box(0,9,Z,284,18,141,0x612d33);
    box(0,19,Z,283,2,138,0xcb8750);
    box(0,58,Z,48,78,47,ivory);
    for(const s of both){
      pylon(76*s,Z,29,61);
      box(s*42,42,Z-24,33,45,33,0x712c2f);
      for(let j=0;j<5;j++){
        const x=s*(6+j*4.8);
        box(x,58,Z+25,1.9,75,4,bronze);
        box(x,56,Z+27,1.1,71,1.6,fire,1);
        beam(x,64,Z+24,s*(j*5+35),22,Z+49,4,j%2?bronze:ivory);
        beam(x,70,Z+24,s*(j*6+24),98,Z+30,3.4,ivory);
      }
      for(let n=0;n<5;n++){
        box(92*s,20+n*2,Z+14,72-n*4,2.3,82,0x692936);
        box(92*s,21+n*2,Z+14,73-n*4,.36,83,gold,1);
      }
      halo(17*s,32,Z+46,73,0xa85d29);
    }
    for(let n=0;n<4;n++){
      box(0,93+n*2.6,Z,98+9*n,3,63+n*4,0x623740);
      box(0,94+n*2.6,Z,99+9*n,.31,64+n*4,fire,1);
    }
    roof(0,103,Z,137,10,87);
    for(let n=0;n<3;n++){
      const w=[75,64,45][n], y=110+n*12;
      box(0,y+3,Z,w*.79,8,45,red);
      box(0,y+3,Z,w*.8,2.6,46,gold,2);
      roof(0,y+7,Z,w,6,w*.76);
    }
    halo(0,28,Z+51,88,0xb25a22);
    for(const s of both){
      beam(0,77,Z+29,s*14,59,Z+29,1.86,bronze);
      beam(0,35,Z+29,s*14,59,Z+29,1.86,bronze);
      for(let n=0;n<4;n++){
        const x=s*(6+n*5.4);
        beam(x,88,Z+28,x+s*20,99,Z+32,2,timberColor);
      }
    }
    box(0,34,Z+29,14,27,4,timberColor);
    box(0,32,Z+32,11,24,1,gold,2);
    roof(0,46,Z+33,23,3,13);
    for(const s of both)for(const x of [195,280,360]) {
      hall(s*x,0,Z+rand()*118,44,3,false);
    }
  }

  function wards(){
    // Small compounds have their own set-backs and lanes. Keep water, ceremonial
    // space, the existing street and high-level sight lines clear.
    for(const side of both){
      for(let i=0;i<14;i++){
        const x=side*(27+24*i);
        for(let j=0;j<16;j++){
          const z=-150+j*24;
          if(i===0||z<-114)continue;
          if(abs(x-marketX)<32&&abs(z)<95)continue;
          if(abs(x-96)<16&&abs(z-87)<21)continue;
          if(abs(z+86)<12||abs(z-80)<12)continue;
          const w=18+rand()*4,d=17+rand()*4,y=2.4+rand()*5;
          box(x,y*.5,z,w,y,d,0x35243a,plaster);
          box(x,y*.78,z,w+.12,1,d+.12,rand()>.5?0xbf6033:0x763b2b,2);
          const rows=rand()>.52?2:1;
          for(let k=0;k<rows;k++){
            const Z=z+(k-.5*(rows-1))*d/rows;
            put('tile',x,y,Z,w+1.45,2.15,d/rows+1.6,green,3);
            if(rand()>.82)box(x,y+.48,Z+d/rows*.5,w,.19,.55,gold,1);
          }
          if(rand()>.83&&i>1)hall(x,y+2,z,12,2,false);
          if(rand()>.68)halo(x,y,z+d*.54,10,0xe55c16);
        }
      }
      // Smaller frontage along the two branches of the processional route.
      for(let j=0;j<15;j++){
        const z=-123+j*17;
        if(abs(z+85)<10||abs(z-79)<10)continue;
        const x=39*side, h=rand()*4+3;
        box(x,h*.5,z,19,h,14,ink);
        box(x,h*.8,z,19.16,1,14.15,0xf59041,2);
        put('tile',x,h,z,21,2,15,green,3);
        box(x,1,z+7,20,2,1,bronze);
        box(x,2,z+7,20,.14,1,gold,1);
        for(const s of both){
          box(x+s*8,h*.5,z+7.3,.48,h,.48,bronze);
          box(x+s*8,h*.66,z+7.7,1.08,1.3,.58,fire,1);
          halo(x+s*8,h*.66,z+8,4,0xff7029);
        }
      }
      for(let k=0;k<13;k++){
        const x=side*(28+k*21);
        box(x,1,-127,20.8,2,4,0x551d2b);
        box(x,2,-127,20.8,.12,4,fire,1);
        for(let j=0;j<3;j++){
          const X=x+j*5;
          box(X,3,-127,.95,1.38,.95,fire,1);
          halo(X,3,-127,9,0xff9326);
        }
        if(k%2===0)hall(x,1,-280,20,2,false);
      }
      for(let j=0;j<9;j++) {
        const x=side*(130+rand()*215);
        pylon(x,-290-rand()*275,10+rand()*15,15+rand()*27);
      }
      for(let j=0;j<4;j++){
        const z=-292-42*j;
        for(let i=0;i<9;i++){
          const x=side*(115+26*i);
          if(j>1 && i<2)continue;
          const height=6+12*Math.abs(sin(x*.39+z));
          box(x,height*.5,z,23,height,25,0x31263a);
          box(x,height-2,z,23.1,1.3,25.1,gold,2);
          put('tile',x,height,z,27,4,30,green,3);
        }
      }
      for(const z of [-122,-40,119]){
        const x=side*(z===-40?109:127);
        pylon(x,z,15,30);
        hall(x,33,z,19,2,true);
      }
    }
    // A foreground eave at the right margin gives the aerial view a frame.
    pylon(101,85,16,31);
    hall(101,35,85,22,2,true);
    fish(-17,29,84,3.4,1);
    fish(85,22,74,2.7,-1);
    for(let i=0;i<320;i++){
      const x=rand()*390-195,z=rand()*415-310,y=6+rand()**2*53;
      put('box',x,y,z,.47,.78,.47,fire,1);
      halo(x,y,z,4,0xff740e);
    }
  }
  road();
  palaceComplex();
  wards();
}
