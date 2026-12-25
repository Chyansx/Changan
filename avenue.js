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

// Footprints shared by the archive map and the full-scale south gate.
const mingdeTowers=[48,133,174];
const mingdePavilions=[[26,24],[51,33],[76,42]];
const mingdeDeck={north:-25.5,south:73.5,width:21,height:.32};
const mingdeBank={opening:17.25,level:1.2195,porch:2.155};
const mingdeMoorings=[26,47,109,144,175].map(x=>[x,51+(x%3-1)*5]);

// The four approaches to the lotus fit inside the existing rim. The
// inclines stop on the same gallery, just outside the row of lanterns.
const lotusCourt={toe:24.38,head:21.416,width:6.17,level:2.358,landing:21.55,walk:22.44,inner:19.35};
function lotusPoint(i,r){
  const t=(i%32)*Math.PI/16;
  return [r*Math.cos(t),CHANGAN.plaza+r*Math.sin(t)];
}
function lotusPedestal(T){
  const {PI,sin,cos,asin}=Math;
  const slot=(lotusCourt.width-.015)/(2*lotusCourt.toe),a=asin(slot);
  const outline=new T.Shape();
  for(let j=0;j<4;j++){
    const t=j*PI/2;
    const point=(r,u,start=false)=>{
      const x=(r*cos(t)-u*sin(t))*.5,y=(r*sin(t)+u*cos(t))*.5;
      if(start)outline.moveTo(x,y);else outline.lineTo(x,y);
    };
    point(.902,-slot,j===0);
    point(.902,slot);
    point(cos(a),slot);
    for(let i=1;i<8;i++)point(cos(i*PI/16),sin(i*PI/16));
    point(slot,cos(a));
  }
  outline.closePath();
  const solid=new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false});
  return solid.translate(0,0,-.5).rotateX(-PI/2);
}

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
    const tier=(y,r,h,c,k,form='shaft')=>put(form,x,y,z,2*r,h,2*r,c,k);
    for(const [y,r,h,c,k] of [[1,24,2,0x6b2930,wood],[.25,24.38,.5,ink,wood],
      [1.76,24.28,.296,gold,brass],[2.177,23.77,.362,0x672532,wood]])
      tier(y,r,h,c,k,kit.plan?'lotusBase':'shaft');
    tier(2.62,18.36,.671,bronze,brass);
    tier(3.01,16.968,.341,wine,wood);
    // The folded petals have pointed roots. Seat them in a stepped
    // collar and carry the central shaft down to the platform.
    tier(3.21,9.28,.171,bronze,brass);
    tier(4.384,6.57,2.566,ink,wood);
    for(const [h,r] of [[3.4,7.15],[3.63,6.87],[4.87,7.78],[5.32,9.139]])
      tier(h,r,.273,bronze,brass);
    for(const [y,r] of [[3.035,17.431],[3.276,15]])ring(x,y,z,r,fire);
    if(kit.plan){
      const {toe,head,width,level}=lotusCourt;
      const {stoneSteps}=wardWorkshop(kit);
      for(let k=0;k<4;k++){
        const a=PI*k/2;
        const at=(r,y=0,d=0)=>[x+r*cos(a)-d*sin(a),y,z+r*sin(a)+d*cos(a)];
        const [X,,Z]=at(toe),[U,,V]=at(head);
        stoneSteps(X,Z,U,V,0,level-.005,width,11);
        // Stop the bronze stringers short of both the inner walk and
        // the public way around the base. No rail crosses the last tread.
        for(const s of both){
          const d=s*(width*.5-.145);
          beam(...at(toe-.26,.356,d),...at(head+.781,2.295,d),.213,bronze,brass);
          beam(...at(toe-.27,.51,d),...at(head+.779,2.449,d),.089,gold,brass);
        }
        put('lotusRim',x,2.413,z,45.82,45.82,1.6,fire,1,a,0,PI/2);
      }
      // A pierced fascia between the stair mouths. Lay the diagonals
      // on the chords of the drum so they never cross the outer walkway.
      kit.near(x,z,d=>{
        const half=PI/32,R=24*cos(half)+.038;
        for(let i=0;i<32;i++){
          if(i%8===0||i%8===7)continue;
          const a=(i+.5)*PI/16;
          const at=(u,h)=>[x+R*cos(a)-u*sin(a),h,z+R*sin(a)+u*cos(a)];
          for(let j=-2;j<=2;j++){
            const u=j*.936;
            for(const s of both)d.beam(...at(u-s*.45,.556),...at(u+s*.45,1.596),.075,0xb67846,brass);
            d.put('facet',...at(u,1.073),.192,.442,.263,bronze,brass,-a);
          }
        }
      });
    }else ring(x,2.413,z,22.91,fire);
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      petal(a,6.91,3.21,5.395,17.42,i%2?0xdb5424:0xe68a26,.89);
      petal(a+PI/16,5.55,4.301,5.65,13.7,i%2?0x9b2823:0xd14619,.694);
      const r=i%4?20.76:20.38;
      const X=x+cos(a)*r,Z=z+sin(a)*r;
      drum(X,3.046,Z,.613,1.392,wine,wood);
      for(const y of [2.584,3.67])drum(X,y,Z,.684,.161,bronze,brass);
      drum(X,4.482,Z,.37,1.496,fire,1);
      put('ember',X,5.493,Z,.881,1.46,.881,gold,brass);
      halo(X,4.386,Z,6.94,0xe56015);
      kit.near?.(X,Z,d=>{
        for(const h of [3.812,5.148])d.put('pole',X,h,Z,.921,.146,.921,ink,wood);
        for(let j=0;j<10;j++){
          const b=PI*j/5,u=cos(b),v=sin(b);
          if(j%2)d.box(X+u*.377,4.49,Z+v*.377,.052,1.253,.044,bronze,brass,-b);
          d.box(X+u*.592,3.113,Z+v*.592,.054,.91,.047,bronze,brass,-b);
          d.put('facet',X+u*.607,3.109,Z+v*.607,.093,.357,.176,gold,brass,-b);
        }
      });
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
  const {both,gold,fire,red,bronze,ivory,ink,green,timberColor,drum,pylon,tianshu,lightColor,jade,wine}=landmarks;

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

  // Only the archival relief needs a flat roof list. In the full city the
  // south gate shares the projection, shadow and release rules of the barge.
  function gateFootprints(z){
    for(const s of both){
      for(const x of mingdeTowers)hall(s*x,18,z,18,1,false);
      roof(s*17,24,z,16,4.5,27);
      for(let i=0;i<18;i++)roof(s*(24+i*10),2.2,z+9,10.35,1.4,5);
      for(const [x,d] of mingdePavilions)hall(s*x,2,z+d,16,1,false);
    }
    roof(0,22.8,z+8,25,3.6,19);
    hall(0,24,z,37,2,true);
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
          // The luminous strip follows a low kerb. Only the lamp bases
          // rise above it, leaving a clear way to the galleries in each bay.
          box(x,.061,z,2,.136,spacing,0x785850,kit.stone);
          box(x,.142,z,.757,.03,spacing,bronze,brass);
          box(x,.162,z,.257,.017,spacing,fire,1);
          box(x,.596,z,1.347,.872,1.347,0x5e363c,wood);
          box(x,1.059,z,1.393,.108,1.393,bronze,brass);
          box(x,1.131,z,1.024,.061,1.024,fire,1);
        }
        for(const dx of junction?[]:[0,-5]){
          const X=x+s*dx;
          box(X,1.72,z,.21,3.44,.21,wine,wood);
          box(X,.349,z,.678,.688,.678,ink,plaster);
          box(X,.753,z,.776,.151,.776,bronze,brass);
          drum(X,3.8,z,.42,1.18,fire,5);
          for(const h of [3.19,4.424])box(X,h,z,.957,.144,.957,timberColor,wood);
          halo(X,3.9,z,4.869,0x9b451a);
          kit.near?.(X,z,d=>{
            for(let j=0;j<5;j++){
              const a=j*PI*.4;
              d.box(X+sin(a)*.418,3.8,z+cos(a)*.418,.043,1.174,.051,timberColor,wood,a);
            }
            for(const h of [3.274,4.339])d.put('pole',X,h,z,.882,.051,.882,bronze,brass);
            for(const h of [2.017,2.813,3.041])d.box(X,h,z,.291,.081,.29,bronze,brass);
            const w=dx?1.041:1.652;
            d.box(X,dx?.084:.224,z,w,.197,w,ink,d.stone);
            d.box(X,dx?.241:.424,z,w*.78,.043,w*.78,bronze,brass);
          });
        }
        // Retire the blockout spectators without shifting the seeded
        // lanterns, fish and festival canopy later in the same builder.
        for(let j=0;j<22*3;j++)rand();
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
    if(!kit.landmark)gateFootprints(southGate);
    // The archive asks for roof footprints only.
    if(kit.landmark)kit.landmark(buildFestivalBarge);
    else hall(0,9.999,barge-2.438,11.674,2,true);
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
        const station=-123+j*17;
        if(abs(station+85)<10||abs(station-79)<10)continue;
        // Keep the shop front in line. The back of the first bay used
        // to run through the retaining wall and out over the water.
        const depth=kit.plan&&j===0?9:14,z=station+7-depth/2;
        const x=39*side, h=rand()*4+3;
        box(x,h*.5,z,19,h,depth,ink);
        box(x,h*.8,z,19.16,1,depth+.15,0xf59041,2);
        put('tile',x,h,z,21,2,depth+1,green,3);
        const front=station+7;
        box(x,1,front,20,2,1,bronze);
        box(x,2,front,20,.14,1,gold,1);
        for(const s of both){
          box(x+s*8,h*.5,front+.3,.48,h,.48,bronze);
          box(x+s*8,h*.66,front+.7,1.08,1.3,.58,fire,1);
          halo(x+s*8,h*.66,front+1,4,0xff7029);
        }
      }
      for(let k=0;k<13;k++){
        const x=side*(28+k*21);
        const wall=(a,b)=>{
          const X=side*(a+b)/2;
          box(X,1,-127,b-a,2,4,0x551d2b);
          box(X,2,-127,b-a,.12,4,fire,1);
        };
        if(kit.plan)bankSections(abs(x)-10.4,abs(x)+10.4,palaceWharf.south,palaceWharf.width/2,wall);
        else wall(abs(x)-10.4,abs(x)+10.4);
        for(let j=0;j<3;j++){
          const X=x+j*5;
          if(kit.plan&&(abs(X)<palaceWharf.south[0]||
            palaceWharf.south.some(u=>abs(abs(X)-u)<palaceWharf.width*.5+1.14)))continue;
          if(kit.near){
            box(X,2.393,-127,.54,.681,.54,timberColor,wood);
            box(X,3.261,-127,.947,1.028,.947,0xffbf77,5);
            box(X,4.007,-127,1.34,.251,1.34,ink,wood);
            kit.near(X,-127,d=>cityLampFrame(d,X,3.261,-127));
          }else box(X,3,-127,.95,1.38,.95,fire,1);
          halo(X,3.2,-127,6.8,0xff9326);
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
        // The full city builds both market towers with their street.
        if(kit.plan&&x===127&&z===119)continue;
        pylon(x,z,15,30);
        hall(x,33,z,19,2,true);
      }
    }
    if(!kit.plan){
      pylon(101,85,16,31);
      hall(101,35,85,22,2,true);
    }
    fish(-17,29,84,3.4,1);
    if(!kit.plan)fish(85,22,74,2.7,-1);
    for(let i=0;i<320;i++){
      const x=rand()*390-195,z=rand()*415-310,y=6+rand()**2*53;
      const h=skyLanternHeight(x,y,z);
      put('box',x,h,z,.47,.78,.47,fire,5);
      halo(x,h,z,4,0xff740e);
    }
  }
  road();
  // The city has the measured bridge and palace. The small inlaid map
  // in the archive still needs the compact model.
  if(!kit.plan)buildAvenueCourt(kit,landmarks);
  wards();
}
