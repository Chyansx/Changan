// World-space reconstruction. North is -Z. Distances are fitted to the aerial view,
// not surveyed dimensions. The east-side location of the market is an assumption.
const CHANGAN = {
  marketX: 70,
  // Fit the street plan at about 1:4 to the existing 36–40 m facade gap.
  // Only the horizontal layout uses historical ratios. The festival stays
  // at the original scale with its own seed and sight lines.
  southGate: 1035,
  festivalEnd: 248,
  barge: 147,
  plaza: 0,
  lampSpacing: 6,
  get firstLampZ(){return this.palaceGate+94},
  palaceGate: -220,
  platform: -338,
  palace: -455,
  aerial: [64,55,160,.24,-Math.atan(130/680),2*Math.atan(263/680)*180/Math.PI]
};

// Keep the overhead lanterns clear of the ceremonial approach and bridge.
function skyLanternHeight(x,y,z){
  return Math.abs(x)<12&&z< -82?y+30:y;
}

// The tower is also visible when looking south from inside the palace gate.
function avenueLandmarks(kit){
  const {put,box,beam,halo,rand,patch,mat}=kit;
  const wood=mat?.timber??kit.wood,brass=mat?.metal??kit.brass;
  const {sin,cos,PI}=Math;
  const both=[-1,1], gold=0xefad56, fire=0xffd884, red=0x892d23,
        bronze=0x98512f, ivory=0xf2c596, ink=0x1b1b32, green=0x142638,
        timberColor=0x421e29,jade=0x28515a,wine=0x581e29;
  const drum=(x,y,z,r,h,color,mode=0)=>put('pole',x,y,z,2*r,h,2*r,color,mode);
  function ring(x,y,z,r,c){
    put('hoop',x,y,z,2*r,2*r,1.6,c,1,0,0,PI/2);
  }
  function lantern(x,y,z,s){
    box(x,y+s*.85,z,.084*s,.86*s,.084*s,bronze,brass);
    put('pole',x,y,z,.83*s,1.07*s,.83*s,fire,5);
    for(const d of both)box(x,y+d*.59*s,z,.826*s,.151*s,.826*s,timberColor,wood);
    box(x,y-.941*s,z,.136*s,.602*s,.136*s,red);
    halo(x,y,z+s*.51,5.11*s,0xff7526);
  }

  // Staggered beam ends step out under each eave. Reuse the city's box
  // batches for all the small members, even on the larger buildings.
  function bracket(x,y,z,s){
    for(let j=0;j<3;j++){
      const w=s*(.83+.48*j);
      box(x,y+s*j*.39,z+s*j*.34,w,s*.325,s*(.68+.21*j),[red,jade,wine][j],wood);
      box(x,y+s*j*.39,z+s*(.38+j*.445),w*.54,s*.175,s*.14,j===1?gold:bronze,brass);
    }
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
    box(x,h+1.6,z,w*.69,3.4,w*.69,wine,wood);
    box(x,h+2.051,z,w*.696,1.834,w*.696,0xe89143,2);
    box(x,h+3.063,z,w*.872,.282,w*.872,ink,wood);
    for(const s of both){
      for(const t of both)box(x+t*w*.348,h+2.114,z+s*w*.348,w*.051,2.14,w*.051,red,wood);
      box(x,h+2.114,z+s*w*.35,.144,2.14,.136,red,wood);
      box(x+s*w*.35,h+2.114,z,.136,2.14,.144,red,wood);
    }
    put('tile',x,h+3.2,z,w*1.3,w*.22,w*1.3,green,3);
  }

  function silk(x,z,h,X,Z,H,width) {
    if(!patch)return;
    const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
    const name='brocade'+(dx>0?'East':'West')+(dz>0?'South':'North');
    patch(name,12,28,(u,t)=>{
      const e=u*2-1,wave=sin(t*PI);
      const off=e*width*(.46+.79*wave)+.772*sin(t*8)*wave;
      const fold=(.218*sin(6*PI*u+4.1*t)+.593*e+.28*e*e)*wave;
      return [dx*t-dz*off/len,h+(H-h)*t-9*wave+fold,dz*t+dx*off/len,u,t];
    });
    put(name,x,0,z,1,1,1,0x3e86ce,mat?.light??2);
  }

  function tianshu(x,z) {
    // The embossed centre and both folded edges are part of one closed
    // section. Each ring alters the length, tint and angle of that section.
    patch?.('festivalPetal',16,10,(u,t)=>{
      const a=(u*2-.5)*PI,cross=sin(a);
      const span=Math.pow(Math.abs(sin(PI*t)),.764)*(.741+.388*t);
      const spine=.101*(1.-Math.abs(cross))**3;
      const fold=.251*sin(PI*t)-.172*t*t;
      const r=fold+span*(.103*cos(a)+spine-.231*cross*cross);
      return [r,t,.5*span*cross,.5+.5*cross,t];
    });
    const petal=(a,r,y,width,len,c,angle)=>
      put('festivalPetal',x+r*cos(a),y,z+r*sin(a),width,len,width,c,1,-a,-angle);
    const tier=(y,r,h,c,k)=>put('shaft',x,y,z,2*r,h,2*r,c,k);
    tier(1,24,2,0x6b2930,wood);
    for(const [y,r,h,c,k] of [[.25,24.38,.5,ink,wood],[1.76,24.28,.296,gold,brass],
      [2.177,23.77,.362,0x672532,wood],[2.62,18.36,.671,bronze,brass],[3.01,16.968,.341,wine,wood]])
      tier(y,r,h,c,k);
    for(const [y,r] of [[2.413,22.91],[3.035,17.431],[3.276,15]])ring(x,y,z,r,fire);
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      petal(a,6.91,3.21,5.395,17.42,i%2?0xdb5424:0xe68a26,.89);
      petal(a+PI/16,5.55,4.301,5.65,13.7,i%2?0x9b2823:0xd14619,.694);
      const X=x+cos(a)*20.76,Z=z+sin(a)*20.76;
      drum(X,3.046,Z,.613,1.392,wine,wood);
      for(const y of [2.584,3.67])drum(X,y,Z,.684,.161,bronze,brass);
      drum(X,4.482,Z,.37,1.496,fire,1);
      put('ember',X,5.493,Z,.881,1.46,.881,gold,brass);
      halo(X,4.386,Z,6.94,0xe56015);
    }
    tier(10,10.2,9,0x421d25,wood);
    tier(17,7.4,10,red,wood);
    for(const y of [11,12,14,20.5,22,24,41,43,49,51,55]){
      const r=y<15?10.6:y<25?8.3:y<48?6.8:5.4;
      tier(y,r,1.35,0x4e2231,wood);
      tier(y+.381,r+.128,.158,bronze,brass);
      ring(x,y+.67,z,r,gold);
    }
    put('skirt',x,33,z,12,20,12,0x542d30,wood);
    tier(48,4.7,13,0x432437,wood);
    for(const y of [12,19,23.5,42,48,53.3]){
      const w=y<28?18:12;
      box(x,y,z,w,1.05,w,ink,wood,PI/4);
      box(x,y+.53,z,w+.06,.11,w+.06,bronze,brass,PI/4);
      for(let j=0;j<4;j++){
        const a=j*PI/2;
        const X=x+w*.693*cos(a),Z=z+w*.693*sin(a);
        put('ember',X,y+.486,Z,.574,1.791,.574,gold,brass);
        if(j%2===0)halo(X,y+.397,Z,3.267,0xee871c);
      }
    }
    // Recessed panels between the ten ribs catch a narrow gilded border.
    for(let i=0;i<10;i++){
      const a=i*PI/5;
      const X=cos(a),Z=sin(a);
      const radial=(r,h,side=0)=>[x+X*r-Z*side,h,z+Z*r+X*side];
      beam(...radial(6.479,24),...radial(3.319,43),1,bronze,brass);
      beam(...radial(6.978,24),...radial(3.764,43),.207,gold,1);
      for(const s of both)beam(...radial(6.607,24,s*.374),...radial(3.41,43,s*.374),.154,wine,wood);
      for(const [j,y,r] of [[0,17,7.6],[1,46,4.72]]){
        box(...radial(r,y),.57,3.087,1.846,j?wine:jade,wood,-a);
        box(...radial(r+.314,y),.163,2.576,1.21,lightColor(i),1,-a);
        for(const d of both){
          box(...radial(r+.397,y,.608*d),.211,2.994,.109,bronze,brass,-a);
          box(...radial(r+.297,y+1.36*d),.619,.237,2.178,bronze,brass,-a);
        }
        put('ember',...radial(r+.445,y),.286,1.189,.783,gold,brass,-a);
        beam(...radial(r+1.643,y+1.911),...radial(r-.172,y+.657),.343,wine,wood);
      }
      for(const [y,r] of [[19.78,7.943],[24.84,7.53],[43.77,5.863],[50.12,5.269]]){
        box(...radial(r,y),1.16,.754,2.31,jade,wood,-a);
        box(...radial(r+.425,y+.48),1.431,.192,2.78,bronze,brass,-a);
        box(...radial(r+.668,y),.247,.36,.822,gold,brass,-a);
        beam(...radial(r-.91,y-1.349),...radial(r+.286,y),.49,wine,wood);
      }
      for(const y of [26.79,32.76,38.56]){
        const r=6.724-(y-24)*.166;
        put('ember',...radial(r,y),1.037,2.493,1.763,bronze,brass,-a);
        put('ember',...radial(r+.371,y),.61,1.423,.942,i%2?jade:gold,brass,-a);
      }
    }
    for(const side of both)for(const back of both){
      const X=x+side*32,Z=z+back*22;
      put('skirt',X,12,Z,2.6,24,2.6,bronze);
      beam(X,0,Z+1.2,X,25,Z+.58,.25,gold,1);
      drum(X,24,Z,1.55,1.14,red);
      put('ember',X,25,Z,1.34,3.54,1.34,fire,1);
      silk(x,z,42,X,Z,24,back===1?1.72:1.1);
      box(X,16,Z,3.4,15,.16,0x56203a,wood);
      for(const e of both){
        box(X+e*1.62,16,Z,.11,15,.22,gold,1);
        for(let j=0;j<3;j++)drum(X+e*2,22-j*1.6,Z,.34,.92,fire,1);
        for(const [w,c] of [[2.26,bronze],[1.769,ink],[.899,gold]])
          box(X,17.49,Z+e*(.53-w*.152),w,w,.173,c,brass,0,PI/4);
        for(const j of [0,1])beam(X+e*2.436,24+j*.21,Z,X+e*3.129,24.59+j*.21,Z,.187,bronze,brass);
      }
      box(X,24,Z,5,.36,.54,bronze);
    }
    // Rising glass petals and eight streams of pinlights.
    for(let j=0;j<10;j++){
      const a=j*PI/5;
      petal(a,1.321,55.38,6.187,12.28,j%2?0x408fe1:0x446ceb,.989);
      petal(a+PI/10,1.088,55.19,5.127,14.639,j%2?0x44baf9:0x5ddcfc,.397);
    }
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      for(let j=0;j<40;j++){
        const t=PI*j/20, rr=5.7*(1-cos(t));
        const X=x+cos(a)*rr+sin(a)*3*sin(t);
        const Z=z+sin(a)*rr-cos(a)*3*sin(t);
        const Y=55+rr*(k%2?1.45:.97)+1.5*sin(t);
        const size=.19+rand()*.51;
        put('ember',X,Y,Z,size*.926,size*1.467,size*.926,0xc6ffff,1,a,t);
        if(j%5===0)halo(X,Y,Z,3.75,0x398eff);
      }
    }
    halo(x,57,z,33,0x67affe);halo(x,61,z,18,0x4fc5ff);
    halo(x,7,z+14,35,0xb65c1a);
  }
  function lightColor(i){return i%2?fire:0xff7324}
  return {both,gold,fire,red,bronze,ivory,ink,green,timberColor,drum,pylon,tianshu,lightColor,lantern,bracket,jade,wine};
}

function buildAvenue(kit) {
  const {put,box,beam,halo,hall,roof,fish,rand,wood,plaster,brass}=kit;
  const {barge,plaza,marketX,festivalEnd}=CHANGAN;
  const southGate=kit.southGate??CHANGAN.southGate;
  const {sin,cos,PI,abs}=Math;
  const landmarks=avenueLandmarks(kit);
  const {both,gold,fire,red,bronze,ivory,ink,green,timberColor,drum,pylon,tianshu,lightColor,lantern,bracket,jade,wine}=landmarks;

  const lanternTowers=[59,132,195,-69,-133];
  // Keep a clear recess around the ten-sided towers. Shorten only the
  // depth of these bays so their backs still meet the side lane.
  function gallery(s,z,index) {
    const floors=abs(z)<65?2:2+(index%3===0?2:index%2);
    const recess=lanternTowers.some(Z=>abs(Z-z)<10.5);
    const depth=recess?.653:1;
    const x=s*(recess?25.82:23+index%3);
    const inward=d=>x-s*d*depth;
    const edge=inward(7),ridge=inward(1.4);
    for(let j=0;j<floors;j++){
      const y=j*4.2;
      box(x,y+2,z,9*depth,4.12,11.6,j%2?timberColor:0x713022,wood);
      box(inward(4.5),y+2,z,.21,2.51,10.8,index%3?fire:0xe98644,2);
      box(x,y+2,z,8.7*depth,2,11.65,gold,2);
      box(inward(1),y+.12,z,12.8*depth,.3,12,timberColor,wood);
      for(let i=-2;i<=2;i++) {
        const Z=z+i*2.55;
        box(edge,y+2.05,Z,.24,4.1,.24,red,wood);
        box(edge,y+3.65,Z,.75,.45,.7,bronze,brass);
        if(i%2){
          drum(edge-s*.63,y+3,Z,.47,1.05,lightColor(index),5);
          box(edge-s*.63,y+2.17,Z,.074,.69,.074,red);
          halo(edge-s*.7,y+3,Z,4.5,0xd15a17);
        }
      }
      if(j){
        for(let i=-6;i<=6;i++)box(edge,y+.59,z+i*.9,.1,.91,.1,red);
        box(edge,y+1.1,z,.28,.16,11.9,gold);
      }
      const crown=j===floors-1;
      put('tile',ridge,y+4.13,z,13,crown?2.9:1.15,14.2*depth,green,3,PI/2);
      box(inward(8.136),y+4.014,z,.226,.228,9.378,wine,wood);
      box(inward(8.31),y+3.941,z,.109,.074,9.486,bronze,brass);
      if(crown){
        box(ridge,y+7.12,z,.31,.268,7.781,bronze,brass);
        for(const d of both)beam(ridge,y+7.167,z+d*3.761,ridge,y+7.614,z+d*4.243,.227,gold,brass);
      }
    }
  }

  function southernGate(){
    const z=southGate;
    const ash=0x686077,iron=0x302b40;
    for(const s of both){
      // A dark wall walk between the two parapets. Only the narrow
      // fillets and the lamps catch the light, not the entire capstone.
      box(113*s,7,z,194,14,12,0x494058,plaster);
      for(const [h,d,t,c] of [[1.1,13.51,2.2,iron],[2.23,13.67,.24,ash],
        [12.57,12.58,.316,iron],[13.01,13.76,.426,ash],[13.63,14,.27,bronze],[14,14.19,.48,iron]]){
        box(113*s,h,z,194,t,d,c,plaster);
      }
      for(const d of both){
        box(113*s,14.67,z+d*6.46,194,.83,1.13,wine,wood);
        box(113*s,15.18,z+d*6.46,194,.19,1.27,bronze,brass);
      }
      for(let i=0;i<25;i++){
        const x=(22+7.68*i)*s;
        box(x,7.02,z+6.047,.535,12.33,.437,iron,plaster);
        box(x,14.67,z+6.47,1.14,2.86,1.29,red,wood);
        box(x,16.086,z+6.47,1.484,.217,1.57,bronze,brass);
        if(i%2===0)lantern(x,16.87,z+6.51,1.164);
      }
      for(const dx of [48,92,133,174]){
        const x=s*dx;
        box(x,9,z,14,18,19,0x544357,plaster);
        for(const dy of [2.74,15.67,17.32]){
          box(x,dy,z,14.41,.86,19.4,iron,plaster);
          box(x,dy+.39,z,14.88,.208,19.7,bronze,brass);
        }
        for(const k of both)box(x+k*6.17,9,z+9.59,.71,15.25,.566,0x382432,wood);
        box(x,10.04,z+9.774,3.21,14.44,.23,red,wood);
        for(const k of both)box(x+k*1.38,10.04,z+9.91,.082,14.44,.062,gold,brass);
        box(x,11.58,z+9.947,1.441,1.441,.136,bronze,brass,0,PI/4);
        hall(x,18,z,18,1,false);
      }
      box(16*s,12,z,13,24,21,0x5f4653,plaster);
      box(10*s,11,z,2,22,22,red,wood);
      for(const dx of [10.17,13.62,18.87,21.98]){
        const x=s*dx;
        box(x,12.1,z+10.714,.883,23.78,1.28,wine,wood);
        for(const h of [1.13,2.84,16.57,18.23,21.49])box(x,h,z+10.724,1.11,.28,1.494,bronze,brass);
        bracket(x,22.36,z+11.986,1.59);
      }
      for(const h of [2.18,17.52,21.47,23.297]){
        box(s*16.1,h,z,13.89,.59,22.12,iron,wood);
        box(s*16.1,h+.34,z,14.15,.136,22.43,bronze,brass);
      }
      // Pair of suspended, split-tail hangings with a diamond clasp.
      box(16.21*s,11.42,z+11.528,4.21,17.31,.226,0x932121,wood);
      for(const k of both){
        const x=s*16.21+k*1.919;
        box(x,11.48,z+11.661,.141,17.22,.086,gold,brass);
        box(s*16.21+k*1.104,2.199,z+11.523,2.021,2.06,.225,red,wood,0,PI/4);
        box(16.21*s,12.58+k*2.72,z+11.73,.758,.758,.164,gold,brass,0,PI/4);
        box(16.21*s,12.58+k*4.1,z+11.754,.077,1.965,.081,gold,brass);
      }
      for(const [w,d,c] of [[2.662,11.713,gold],[2.379,11.84,wine],[1.87,11.95,jade],[1.11,12.047,gold]])
        box(16.21*s,12.58,z+d,w,w,.14,c,brass,0,PI/4);
      box(16.21*s,20.24,z+11.71,5.419,.375,.54,bronze,brass);
      lantern(21.81*s,18.59,z+12.761,1.826);
      roof(17*s,24,z,16,4.5,27);
      halo(9*s,8,z+13,14,0xb75317);
      for(const d of [-7.84,0,7.84]){
        const u=9.09*s;
        box(u,8.37,z+d,1.124,16.74,1.218,red,wood);
        for(const y of [1.41,12.654,14.319])box(u,y,z+d,1.374,.354,1.488,bronze,brass);
        for(const h of [11.84,13.656])beam(u,h,z+d,s*5.522,16.761,z+d,1.06,red,wood);
        lantern(7.57*s,9.961,z+d,1.917);
      }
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
        box(x,1.928,Z,17.32,.266,15.78,ink,plaster);
        for(const k of [-2,-1,0,1,2]){
          box(x+k*3.51,3.97,Z+6.746,.358,4.11,.428,red,wood);
          bracket(x+k*3.51,5.25,Z+6.768,.691);
          if(k%2)lantern(x+k*3.51,4.031,Z+7.59,.912);
        }
      }
    }
    box(0,20,z,30,7,17,timberColor,wood);
    box(0,22,z,30,1.6,17.2,fire,2);
    for(const [h,w,d,c] of [[16.778,24.26,21.083,jade],[17.473,24.7,21.38,red],
      [18.14,25.148,21.79,bronze],[22.328,25.33,22.15,wine]])
      box(0,h,z,w,.457,d,c,wood);
    for(let i=-4;i<=4;i++){
      const x=i*2.746;
      box(x,20.252,z+10.146,.422,4.23,.911,red,wood);
      bracket(x,21.393,z+13.219,1.468);
      box(i*1.87,16.083,z,.414,.665,19.631,red,wood);
    }
    for(const i of [-2,-1,0,1,2])box(0,15.654,z+i*4.12,17.77,.289,.514,bronze,brass);
    box(0,19.762,z+11.19,11.126,3.46,.774,bronze,brass);
    put('plaque',0,19.762,z+11.61,10.824,3.19,1,0xffffff,avenuePaint.south);
    roof(0,22.8,z+8,25,3.6,19);
    hall(0,24,z,37,2,true);
    for(const j of [-3,-2,2,3]){
      const x=j*3.684;
      box(x,22.71,z+15.49,.168,1.946,.181,bronze,brass);
      lantern(x,20.719,z+15.49,1.237);
    }
    put('casing',0,.16,z+24,21,.32,99,0x9b8b81,avenuePaint.road);
    for(const s of both){
      box(s*7,.343,z+25,.29,.071,94,bronze,brass);
      for(let j=0;j<6;j++){
        const d=z+13.5+j*10.67;
        box(s*9,.537,d,1.76,.413,8.89,wine,wood);
        box(s*9,.81,d,1.82,.11,8.987,bronze,brass);
        box(s*9,1.44,d,.174,.166,9.548,red,wood);
        for(const tz of [-4.36,0,4.36]){
          box(s*9,1.244,d+tz,.27,.984,.27,wine,wood);
          box(s*9,1.749,d+tz,.354,.182,.354,bronze,brass);
        }
      }
    }
  }

  function lanternBarge(){
    // The upper strakes, deck and rail follow the same rising sheer. The
    // underside closes at the keel and has a narrow band of blue light.
    const deck=9.86;
    function station(a,r,y){
      const c=cos(a),t=r*c;
      return [r*5.68*sin(a)*(1+.374*c*c),deck+y+1.743*t**4,barge+14*t];
    }
    const section=[[0,0],[.42,.023],[.568,.072],[.638,.147],[.63,.192],
      [.727,.218],[.767,.267],[.947,.713],[.991,.749],[.994,.804],
      [.967,.833],[.972,.936],[1.008,.949],[1.008,.994],[.952,1],
      [.775,1.22],[.563,1.45],[.312,1.7],[0,2]];
    const rows=section.length-1;
    kit.patch?.('festivalHull',72,rows,(u,v)=>{
      const [r,h]=section[Math.round(v*rows)];
      const [x,y,z]=station(2*PI*u,r,3.86*Math.min(0,h-1));
      return [x,y,z-barge,u,h];
    });
    put('festivalHull',0,0,barge,1,1,1,0x612230,3);
    // A pair of chased bronze scrolls folds out from a turquoise drop.
    kit.patch?.('prowScroll',42,9,(u,t)=>{
      const a=(u-.5)*2.283,b=Math.abs(2*u-1),wave=sin(PI*b);
      const [x,y,z]=station(a,1.018+.052*sin(PI*t)*wave,0);
      const top=.628+.53*wave+1.486*b**8;
      const bottom=-1.092+1.279*b+.837*b**4+.248*sin(PI*2*b);
      return [x,y+bottom+(top-bottom)*t,z-barge+.047*sin(PI*4*t),t,u];
    });
    for(const s of both){
      put('prowScroll',0,0,barge,1,1,1,0xb96f37,4,s>0?0:PI);
      for(const [d,w,h,c,k] of [[14.48,2.198,4.696,bronze,brass],[14.712,1.67,3.652,jade,wood],
        [14.986,.989,2.039,gold,brass],[15.187,.611,1.359,0x8cded3,1]])
        put('ember',0,11.31,barge+s*d,w,h,.722,c,k);
      halo(0,11.42,barge+15.679*s,3.798,0x468cba);
    }
    const count=48,angle=2*PI/count;
    const rail=(t,h)=>station(t,.966,h);
    for(let i=0;i<count;i++){
      const a=i*angle;
      for(const [h,w,c,k] of [[.193,.164,wine,wood],[.74,.126,timberColor,wood],[.817,.061,bronze,brass]])
        beam(...rail(a,h),...rail(a+angle,h),w,c,k);
      const [x,y,z]=rail(a,0);
      box(x,y+.468,z,.146,.951,.147,red,wood,a);
      box(x,y+.936,z,.245,.131,.246,bronze,brass,a);
      if(i%4===2){
        const r=abs(z-barge)<5 ? .719 : 1;
        const foot=y+1.178,mid=foot+.357*r;
        drum(x,y+1.073,z,.166,.287,wine,wood);
        box(x,mid,z,.473*r,.713*r,.473*r,0xffc16a,5,a);
        for(const t of both)box(x,mid+t*.363*r,z,.661*r,.105,.661*r,wine,wood,a);
        for(const t of both)for(const b of both){
          const X=x+.239*r*(t*cos(a)+b*sin(a)),Z=z+.239*r*(b*cos(a)-t*sin(a));
          box(X,mid,Z,.043,.729*r,.043,bronze,brass,a);
        }
        put('ember',x,foot+.75*r,z,.393,.536,.393,bronze,brass);
        halo(x,mid,z,2.848*r,0xcd5b17);
      }
      if(i%6===0)halo(...station(a,.53,-3.83),6.76,0x194683);
    }
    hall(0,deck+.139,barge-2.438,11.674,2,true);
    // Shaded, gold-edged silk between the forward posts of the pavilion.
    kit.patch?.('bargeDrape',8,20,(u,t)=>{
      const sag=sin(PI*t);
      return [t-.5,-.346*u-.71*sag+.052*sin(15.708*u)*sag,
        .17*sag+.047*cos(15.708*u),u,t];
    });
    for(const s of both){
      const z=barge+2.471;
      put('bargeDrape',s*1.847,12.652,z,3.716,1,1,0xad1f1b,2);
      for(const x of [s*3.69,s*4.948]){
        box(x,11.271,z,.214,2.673,.239,red,wood);
        bracket(x,12.169,z,.515);
        for(const h of [10.316,11.99])box(x,h,z,.306,.211,.324,bronze,brass);
      }
      for(let j=0;j<3;j++){
        const Z=barge+4.516+j*1.864;
        box(s*2.838,10.007,Z,.197,.148,1.879,bronze,brass);
        box(s*2.981,10.057,Z,.086,.143,1.872,jade,wood);
      }
    }
    for(const h of [12.473,12.663])box(0,h,barge+2.382,9.937,.149,.18,wine,wood);
    for(let j=-2;j<=2;j++){
      const z=barge+2.761+j*.382;
      box(0,10.083-j*.047,z,5.53,.386-j*.077,.388,wine,wood);
      box(0,10.244-j*.086,z+.194,5.57,.043,.047,bronze,brass);
    }
  }

  function road(){
    const crossings=kit.plan?.streets??[];
    for(const s of both){
      const spacing=CHANGAN.lampSpacing;
      for(let z=CHANGAN.firstLampZ;z<festivalEnd-8;z+=spacing){
        if(abs(z)<31)continue;
        const x=s*13;
        // Leave both cross streets open, including the full width of their
        // junctions. Still sample each position to keep the original seed.
        const junction=crossings.some(Z=>abs(z-Z)<7);
        if(!junction){
          box(x,.52,z,2,1.06,spacing,0x5e363c);
          box(x,1.08,z,1,.09,spacing,fire,1);
        }
        for(const dx of junction?[]:[0,-5]){
          const X=x+s*dx;
          box(X,1.72,z,.21,3.44,.21,wine,wood);
          box(X,.349,z,.678,.688,.678,ink,plaster);
          box(X,.753,z,.776,.151,.776,bronze,brass);
          drum(X,3.8,z,.42,1.18,fire,5);
          for(const h of [3.19,4.424])box(X,h,z,.957,.144,.957,timberColor,wood);
          halo(X,3.9,z,4.869,0x9b451a);
        }
        for(let j=0;j<22;j++){
          const X=s*(8.6+rand()*3.55),Z=z+rand()*spacing;
          const h=1.4+rand()*.58;
          if(crossings.some(v=>abs(v-Z)<4.6))continue;
          put('skirt',X,h*.45,Z,.69,h*.9,.69,[ink,red,bronze,ivory][j%4]);
          box(X,h,Z,.33,.32,.33,j%3?bronze:fire,j%3?0:1);
        }
      }
      for(let i=0;i<29;i++){
        const z=-120+12*i;
        if(abs(z)<40||abs(z+85)<8||abs(z-79)<9)continue;
        gallery(s,z,i+(s>0?1:0));
      }
      for(const z of lanternTowers){
        const x=16*s;
        pylon(x,z,5.5,17);
        drum(x,14.91,z,3.076,3.107,wine,wood);
        drum(x,15.113,z,3.179,1.827,0xffb764,2);
        for(const [h,r,t,c] of [[13.09,2.471,.273,bronze],[13.368,3.369,.487,jade],
          [13.728,3.49,.199,bronze],[14.113,3.229,.234,red],[16.073,3.409,.218,bronze],
          [16.433,3.511,.452,wine],[16.831,3.646,.154,bronze]])drum(x,h,z,r,t,c,wood);
        for(let k=0;k<10;k++){
          const a=k*PI/5;
          const at=(r,h)=>[x+sin(a)*r,h,z+cos(a)*r];
          box(...at(3.116,15.17),.312,2.483,.295,red,wood,a);
          box(...at(3.24,15.834),.662,.224,.511,jade,wood,a);
          beam(...at(1.937,11.422),...at(3.164,13.302),.324,bronze,brass);
          if(k%2===0)box(...at(3.417,15.877),.217,.151,.253,gold,1,a);
        }
      }
    }
    tianshu(0,plaza);
    southernGate();
    lanternBarge();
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
          const w=18+rand()*4,depth=17+rand()*4,y=2.4+rand()*5;
          const lit=rand()>.5;
          const rows=rand()>.52?2:1;
          const caps=Array.from({length:rows},()=>rand()>.82);
          const upper=rand()>.83&&i>1,glow=rand()>.68;
          // The archive relief samples the older inner city. Only the full
          // scene reserves the outer plots for the named wards and canals.
          if(kit.plan&&abs(x)>=kit.plan.inner)continue;
          const d=kit.plan&&(z===66||(x>0&&x<115&&z===-102))?Math.min(16,depth):depth;
          box(x,y*.5,z,w,y,d,lit?0x544053:0x342b42,plaster);
          box(x,y*.734,z,w+.19,1.41,d+.19,lit?0xe99b54:0x9d5950,2);
          if(i<7){
            box(x,y*.734-.739,z,w+.476,.178,d+.53,timberColor,wood);
            box(x,y-.127,z,w+.897,.292,d+.763,red,wood);
          }
          for(let k=0;k<rows;k++){
            const Z=z+(k-.5*(rows-1))*d/rows;
            put('tile',x,y,Z,w+1.45,2.15,d/rows+1.6,green,3);
            const capped=caps[k];
            if(capped||i<6)box(x,y+2.217,Z,w*.605,.176,.234,capped?bronze:ink,brass);
          }
          if(upper)hall(x,y+2,z,12,2,false);
          if(glow)halo(x,y,z+d*.54,10,0xe55c16);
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
      // The outer court now has formal yards in place of the random skyline.
      for(let j=0;j<9;j++) {
        const x=side*(130+rand()*215),z=-290-rand()*275,w=10+rand()*15,h=15+rand()*27;
        if(!kit.plan)pylon(x,z,w,h);
      }
      for(let j=0;j<4;j++){
        const z=-292-42*j;
        for(let i=0;i<9;i++){
          const x=side*(115+26*i);
          if(j>1 && i<2)continue;
          if(kit.plan&&(j===2||j===1&&i>=2||i===8))continue;
          // Reserve the entire plot, not just the slender shaft. The roof
          // over each adjacent bay must clear the plinth and its stair.
          if(kit.plan&&festivalTowers.some(t=>abs(x-t.x)<26&&abs(z-t.z)<32))continue;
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
      const h=skyLanternHeight(x,y,z);
      put('box',x,h,z,.47,.78,.47,fire,5);
      halo(x,h,z,4,0xff740e);
    }
  }
  road();
  buildAvenueCourt(kit,landmarks);
  wards();
}
