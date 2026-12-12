/* The detail view inherits the stations of the original avenue. Stairs
   and the eye following them use the same rise, run and landing heights. */
const gateAxis={
  terrace:CHANGAN.platform-CHANGAN.palaceGate,
  palace:CHANGAN.palace-CHANGAN.palaceGate,
  foot:-34,landing:-74,deck:2,rise:11.6
};
function gateFloor(z){
  const {foot,landing,deck,rise}=gateAxis;
  return deck+rise*Math.max(0,Math.min(1,(foot-z)/(foot-landing)));
}

function buildGatePrecinct(kit,roof,riverLight){
  const {T,geo,put,box,beam,halo,mat,patch,pole,disk,roundBeam,line,joinery,lampion,
    sides,red,lacquer,wine,brass,bronze,gold,tiles,pine,basalt}=kit;
  const {PI,sin,cos,abs}=Math,tau=PI*2;
  const {terrace, palace,foot,landing,deck,rise}=gateAxis;
  const {masonry,metal,light,stone,frieze,paving,ivory,farWindow}=mat;
  const pearl=0xffe6b7,sand=0xcab49d,grey=0xA9a0a0,cream=0xfde4af;
  const top=deck+rise;
  let seed=1097;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const run=(a,b,base,width,height,c,k=0)=>box(0,base-height*.5,(a+b)/2,width,height,abs(a-b),c,k);

  function road(a,b){
    run(a,b,deck-.051,33,7.95,basalt,masonry);
    for(const s of sides){
      for(let i=0;i<5;i++){
        const step=2.364;
        for(let z=a;z<b;z+=3.07){
          const span=Math.min(3.07,b-z);
          box(s*(4.68+step*(i+.5)),1.96,z+span*.5,step-.012,.08,span-.011,i%2?grey:sand,paving);
        }
      }
      box(s*4.34,1.99,(a+b)/2,.68,.049,b-a,pine,paving);
      for(const x of [4.048,4.154,4.555,4.632]){
        box(s*x,2.013,(a+b)/2,x===4.048?.066:.028,.019,b-a,brass,metal);
      }
    }
    run(a,b,2.,8,.083,basalt,stone);
    run(a,b,2.036,8,.036,0xa62319,mat.carpet);
  }
  road(foot,11);
  road(93,167);
  // The river continues through all five vaults to the flanking quays.
  for(const s of sides){
    box(s*161.25,-1.98,-74.51,289.5,7.941,147.2,basalt,masonry);
    box(s*161.25,-1.98,182.99,289.5,7.941,180,sand,masonry);
    for(const z of [-.72,93.39]){
      const x=s*157.54;
      for(const [y,h,w,c,k] of [[-.69,6.198,1.798,grey,masonry],[.74,.24,1.987,basalt,stone],
        [1.84,.363,2.58,sand,stone],[2.132,.247,1.34,pine,frieze]]){
        box(x,y,z,281.97,h,w,c,k);
      }
      for(let j=0;j<17;j++){
        const u=s*(19.86+j*9.03);
        box(u,2.73,z,.613,1.619,.736,lacquer);
        box(u,3.609,z,.771,.192,.859,brass,metal);
        put('bead',u,4.038,z,.622,.95,.626,0xff9638,light);
        halo(u,4.046,z,5.7,0xff7116);
      }
      for(const y of [2.67,3.39])box(x,y,z,281.94,.173,.196,red);
    }
  }
  // Short block ends join the dry deck to the actual start of the vaults.
  for(const z of [11.5,92.5])box(0,-2.107,z,30.542,7.068,1.,basalt,masonry);
  function lanternStand(x,y,z,s,detailed=false){
    const pos=(dy)=>[x,y+dy*s,z];
    box(...pos(.33),.959*s,.66*s,.959*s,grey,stone);
    box(...pos(.69),1.14*s,.15*s,1.14*s,brass,metal);
    pole(...pos(1.59),.162*s,1.88*s,lacquer);
    for(const j of [1.,2.34,2.571,4.379]){
      pole(...pos(j),s*(j>2.5?.71:.247),s*.129,bronze,metal);
    }
    put('cap',...pos(4.72),1.882*s,.704*s,1.882*s,tiles);
    put('shield',...pos(5.212),s*.369,s*.72,s*.369,gold,metal);
    if(detailed)lampion(...pos(3.503),1.382*s,true,.207*s);
    else {
      put('bead',...pos(3.5),1.23*s,1.838*s,1.23*s,0xff9637,light);
      halo(...pos(3.5),7.319*s,0xff6114);
    }
  }

  function stairs(a,b,y,r,w,n){
    // Riser faces sit just below the projecting bullnose of each tread.
    const span=(a-b)/n,riser=r/n;
    for(let j=0;j<n;j++){
      const z=a-(j+.5)*span,h=y+riser*(j+1);
      box(0,h*.5-.148,z,w,h+.086,span+.009,sand,masonry);
      box(0,h-.052,z,w+.028,.102,span-.001,j%5?grey:sand,paving);
      box(0,h-.032,z+span*.5,w,.067,.103,pearl,stone);
      const width=w*.163;
      box(0,h+.015,z,2*width,.03,span+.002,0xa82917,mat.carpet);
      // Carry the procession cloth over the nose of the step and down
      // the riser. At pedestrian height only the latter is visible.
      box(0,h-.49*riser,z+span*.5+.061,2*width,riser+.041,.026,0xbf311d);
      for(const s of sides){
        box(s*(width+.168),h-.49*riser,z+span*.5+.058,.316,riser+.027,.05,brass,metal);
        box(s*(width+.168),h+.023,z,.316,.044,span+.005,brass,metal);
      }
    }
    const slope=Math.atan(r/(a-b)),length=Math.hypot(a-b,r);
    for(const s of sides){
      const x=s*(w/2-.77);
      for(const [dy,width,h,c,k] of [[.11,1.73,.736,sand,stone],[.487,1.85,.175,pearl,stone],
        [1.33,.268,.186,red,0],[2.16,.386,.291,lacquer,0],[2.32,.303,.068,brass,metal]]){
        put('box',x,y+r*.5+dy,(a+b)/2,width,h,length,c,k,0,0,slope);
      }
      for(let i=0;i<=8;i++){
        const t=i/8,z=a+(b-a)*t,h=y+r*t;
        box(x,h+1.247,z,.58,2.463,.58,red);
        box(x,h+2.51,z,.77,.184,.773,brass,metal);
        put('bead',x,h+2.83,z,.514,.768,.514,gold,metal);
        if(i%2===0)lanternStand(x+s*1.843,h-.136,z,.934);
      }
    }
  }

  function platform(){
    stairs(foot,landing,deck,rise,35,48);
    for(const s of sides){
      for(let j=0;j<3;j++)lanternStand(s*13.86,deck,-14.17-j*8.45,1.286,true);
      for(const y of [2.4,3.06,3.98])box(s*15.846,y,-22.284,.389,.274,23.231,red);
      for(let j=0;j<7;j++)box(s*15.847,3.027,-11.3-j*3.617,.478,2.13,.478,lacquer);
      for(let j=0;j<5;j++){
        const x=s*(19.71+j*4.04),z=foot-16.37-j*3.36;
        box(x,3.62+j*.779,z,4.539,6.55+j*1.57,28-j*2.79,basalt,masonry);
        box(x,6.907+j*1.565,z,4.735,.24,28.489-j*2.79,brass,metal);
      }
    }
    // Cut the approach into the circular terrace so its drum cannot block
    // the top steps. Local +Y of the shape becomes north after rotation.
    const r=58,half=17.61,start=Math.asin(half/r);
    const ring=new T.Shape();
    ring.moveTo(half,terrace-landing);
    for(let i=0;i<=112;i++){
      const a=start+i/112*(tau-2*start);
      ring.lineTo(r*sin(a),-r*cos(a));
    }
    ring.lineTo(-half,terrace-landing);
    ring.closePath();
    geo.plinth=new T.ExtrudeGeometry(ring,{depth:top+2,bevelEnabled:false});
    put('plinth',0,-2,terrace,1,1,1,sand,masonry,0,0,-PI/2);
    for(const [y,R,h,c,k] of [[5.7,58.11,.369,lacquer,0],[11.57,58.13,.557,red,0],
      [12.63,58.26,.172,gold,metal],[13.514,58.41,.258,pearl,stone],
      [14.55,57.936,.236,red,0],[15.39,57.994,.128,brass,metal]]){
      line(t=>{
        const a=start+t*(tau-2*start);
        return [R*sin(a),y,terrace+R*cos(a)];
      },78,h/2,c,k);
    }
    for(let j=0;j<=48;j++){
      const a=start+j/48*(tau-2*start);
      const x=r*sin(a),z=terrace+r*cos(a);
      if(z<terrace&&abs(x)<24)continue;
      box(x,14.59,z,.48,1.98,.48,red,0,a);
      if(j%3===0)lanternStand(x,top,z,1.092);
    }
    disk(0,top+.012,terrace,43.801,.031,0x983a2c,stone);
    // Crescent pools flank the central red paving. White and gold curbs
    // return to the procession path on each side of the circular landing.
    const startAngle=.445;
    const arc=(t,r,s)=>[s*sin(startAngle+t*(PI-2*startAngle))*r,top+.071,terrace+r*cos(startAngle+t*(PI-2*startAngle))];
    for(const s of sides){
      const key=s===1?'eastPool':'westPool';
      patch(key,58,1,(t,v)=>[...arc(t,44.613+10.33*v,s),t*7.,v]);
      put(key,0,0,0,1,1,1,0x20adb5,mat.courtPool);
      for(const r of [44.39,55.14]){
        line(t=>arc(t,r,s),64,.347,pearl,stone);
        line(t=>arc(t,r+.509,s),64,.109,brass,metal);
      }
      for(let j=0;j<=17;j++){
        const [x,y,z]=arc(j/17,44.34,s);
        box(x,y+.662,z,.538,1.484,.538,lacquer);
        box(x,y+1.474,z,.692,.163,.69,brass,metal);
        put('bead',x,y+1.771,z,.459,.611,.459,cream,light);
        if(j===0)continue;
        for(const dy of [.721,1.368]){
          const A=arc((j-1)/17,44.34,s),B=arc(j/17,44.34,s);
          A[1]+=dy;B[1]+=dy;
          roundBeam(A,B,.132,red);
        }
      }
      for(const t of [0,1])roundBeam(arc(t,44.65,s),arc(t,55.13,s),.329,cream,stone);
    }
    for(const [r,c] of [[43.72,bronze],[42.73,pearl],[37.46,brass],[32.516,pearl],[23.35,gold]]){
      put('fine',0,top+.139,terrace,r*2,r*2,2,c,metal,0,0,PI/2);
    }
    geo.courtInlay=new T.CircleGeometry(.5,96);
    put('courtInlay',0,top+.044,terrace,85.37,85.37,1,0xb94121,mat.court,0,0,-PI/2);
    stairs(terrace-34,terrace-87,top+.05,7.9,45,54);
  }

  // Sweep an actual bevelled profile through the facade, with open sky
  // between the carved wings and the inner hall.
  function throneHall(){
    const z=palace;
    box(0,9.997,z-18.7,284,20.,95.8,wine,masonry);
    box(0,20.735,z-18.7,286.7,1.561,97.877,0xe6ba83,stone);
    for(const s of sides){
      box(s*85.942,9.38,z+44.62,124.93,18.73,48.28,lacquer,masonry);
      for(let j=0;j<6;j++){
        box(s*91.,19.12+j*2.12,z+39.5-j,129-j*6.9,2.386,56.2-j*2.64,lacquer);
        box(s*91.,20.258+j*2.12,z+39.5-j,129.13-j*6.9,.251,56.51-j*2.64,gold,light);
      }
    }
    // Three round-headed portals cut into the continuous base.
    const gate=new T.Shape();
    gate.moveTo(-29.,21.5);
    for(let i=0;i<3;i++){
      const r=i===1?5.87:3.964,x=(i-1)*11.183,base=i===1?35.13:31.74;
      gate.lineTo(x-r,21.5);
      for(let n=0;n<=20;n++){
        const a=PI*n/20;
        gate.lineTo(x-r*cos(a),base+r*sin(a));
      }
      gate.lineTo(x+r,21.5);
      halo(x,27.4,z+32,42.3,0xf67312);
    }
    gate.lineTo(29.,21.5);gate.lineTo(29.,94.17);gate.lineTo(-29.,94.17);gate.closePath();
    geo.hallScreen=new T.ExtrudeGeometry(gate,{depth:8.13,bevelEnabled:true,bevelSegments:2,
      bevelSize:.417,bevelThickness:.311});
    put('hallScreen',0,0,z+19.78,1,1,1,0xc39c7f,ivory);
    box(0,57.306,z-4.4,55.4,72.67,45.75,wine);
    const curves=[
      ['feather',p=>{
        p.moveTo(9,21);p.bezierCurveTo(26,31,17,52,23,72);
        p.bezierCurveTo(24,85,34,83,38,91);
        p.bezierCurveTo(33,89,30,91,31,94);
        p.bezierCurveTo(44,94,46,87,38,81);
        p.bezierCurveTo(28,77,29,59,28,54);
        p.bezierCurveTo(29,43,44,31,42,21);
        p.bezierCurveTo(30,37,29,37,26,44);
        p.bezierCurveTo(23,34,27,27,28,21);
        p.lineTo(18,21);p.bezierCurveTo(25,36,24,54,25,66);
        p.bezierCurveTo(20,51,28,37,9,21);
      }],
      ['scroll',p=>{
        p.moveTo(29,63);p.bezierCurveTo(44,52,38,46,50,41);
        p.bezierCurveTo(58,37,65,32,68,22);
        p.bezierCurveTo(61,25,54,30,49,31);
        p.bezierCurveTo(53,28,53,24,54,21);
        p.lineTo(48,21);p.bezierCurveTo(50,38,25,38,30,59);
        p.bezierCurveTo(34,46,41,43,43,43);
        p.bezierCurveTo(32,55,38,54,29,63);
      }],
      ['crown',p=>{
        p.moveTo(.66,85);p.bezierCurveTo(1,79,14.4,84,16.4,87.6);
        p.bezierCurveTo(15,84.2,6.2,83.1,4.5,88.1);
        p.bezierCurveTo(8.4,85.2,17.1,87.8,17.9,94.4);
        p.bezierCurveTo(25.5,87.9,14.6,78.4,9.1,79.7);
        p.bezierCurveTo(7.8,80.1,3.9,81.4,.66,85);
      }]
    ];
    for(const [key,draw] of curves){
      const profile=new T.Shape();draw(profile);profile.closePath();
      geo[key]=new T.ExtrudeGeometry(profile,{depth:3.57,curveSegments:12,bevelSegments:2,bevelThickness:.43,bevelSize:.53});
    }
    for(const s of sides){
      const a=s>0?0:PI;
      for(const [key,offset] of [['feather',33],['scroll',37.8],['crown',40.6]]){
        put(key,0,0,z+offset-s*1.79,1,1,1,cream,ivory,a);
      }
      for(const x of [19.4,24.1]){
        box(s*x,66.,z+29.89,3.51,47.,3.34,pearl,ivory);
        box(s*x,66.,z+31.769,.382,47.,.612,brass,metal);
        put('shield',x*s,88.47,z+32.05,4.983,9.872,1.64,gold,ivory);
        for(let j=0;j<3;j++){
          box(x*s,90.62+j*1.451,z+30.16,5.4+j*2.84,1.14,5.437,brass,metal);
        }
      }
      // A folded, pointed arch and its distinctive connected lower tails.
      const pts=[[0,80.86],[14.937,66.1],[14.937,52.95],[13.78,46.6],[9.2,41.36],[1.,35.32]];
      for(let j=1;j<pts.length;j++){
        for(const [dz,dx,w,c,k] of [[31.38,0,4.14,cream,ivory],[33.42,0,.531,gold,metal],[31.39,-2.16,.639,bronze,metal]]){
          const A=([x,y])=>[s*(x+dx),y,z+dz];
          beam(...A(pts[j-1]),...A(pts[j]),w,c,k);
        }
      }
      box(s*40.3,49.,z-27.3,34.78,60.19,40.3,lacquer);
      box(s*40.3,78.61,z-27.3,38.46,1.03,41.67,gold,metal);
      roof(s*40.3,80.7,z-27.3,47.2,45.83,5.33);
    }
    // A recessed, pointed field separates the white-gold tilted ribs from
    // the upper palace. Bronze ribbons are raised from the face to cast seams.
    const recess=new T.Shape();
    recess.moveTo(0,37.1);
    recess.bezierCurveTo(9.1,41.6,14.,43.4,14.51,52.);
    recess.lineTo(14.51,66.6);recess.lineTo(0,80.79);recess.lineTo(-14.51,66.6);
    recess.lineTo(-14.51,52.);
    recess.bezierCurveTo(-14.,43.4,-9.1,41.6,0,37.1);
    geo.hallRecess=new T.ExtrudeGeometry(recess,{depth:.81,bevelSize:.14,bevelThickness:.16,bevelSegments:1});
    put('hallRecess',0,0,z+28.34,1,1,1,0x5c2e28,metal);
    for(let i=0;i<3;i++){
      const x=(i-1)*11.183,r=i===1?5.87:3.964,h=i===1?35.13:31.74;
      const arch=(u,dy=0)=>[x-r*cos(u*PI),h+r*sin(u*PI)+dy,z+28.41];
      line(t=>arch(t),26,.371,bronze,metal);
      line(t=>arch(t,.639),26,.197,cream,ivory);
      for(const k of sides){
        const X=x+r*k;
        box(X,(h+21.54)*.5,z+28.414,.67,h-21.52,.959,bronze,metal);
        box(X,(h+21.54)*.5,z+28.941,.136,h-21.52,.214,gold,light);
        for(const y of [22.321,h-.876])box(X,y,z+28.567,1.225,1.478,1.089,gold,metal);
        for(let j=0;j<4;j++){
          const U=x+k*(.126+j*.232)*r;
          box(U,28.943,z+21.463,.156,14.836,.207,bronze,metal);
        }
      }
      // The lower portals stand back in shadow. Lamps on the threshold pick
      // out their depth from the centre of the processional road.
      box(x,30.,z+21.128,r*2.06,18.09,.41,0x391526);
      for(const y of [21.87,26.66,31.59])box(x,y,z+21.71,r*2.02,.315,.161,bronze,metal);
      box(x,28.66,z+21.8,.134,14.632,.22,0xffbf64,light);
      put('boss',x,29.59,z+21.96,r*1.007,r*1.007,1,brass,mat.medallion);
      for(let k=-2;k<=2;k++)put('shield',x+.761*k,h+r+.814-.204*k*k,z+28.812,
        .746,2.78-.727*abs(k),.531,brass,metal);
    }
    for(const s of sides){
      // Thin ascending gilded lines echo the two curves of the stylised
      // wings without filling the gaps between them.
      const path=(list,w,c,k=metal)=>{
        const curve=new T.CatmullRomCurve3(list.map(([x,y,d])=>new T.Vector3(x*s,y,z+d)));
        line(t=>curve.getPoint(t).toArray(),18,w,c,k,'pin');
      };
      path([[49.3,22.3,40.67],[44.1,33.2,40.67],[36.74,39.36,40.67],[32.16,47.32,40.67],
        [31.61,55.12,40.67]],.516,bronze);
      path([[66.37,23.43,40.5],[55.1,32.76,40.5],[46.72,36.93,40.5],
        [38.93,42.54,40.5],[29.74,60.1,40.5]],.326,gold);
      path([[18.1,22.47,35.53],[22.48,37.68,35.53],[21.17,54.76,35.53],
        [23.73,72.91,35.53],[31.73,84.57,35.53]],.563,bronze);
      path([[26.5,24.68,35.41],[23.74,39.79,35.41],[26.3,64.,35.41],
        [31.316,79.51,35.41],[39.02,87.47,35.41],[36.84,91.72,35.41]],.283,gold,light);
      path([[.66,85.,42.55],[6.163,84.82,42.55],[13.53,84.257,42.55],
        [18.48,89.11,42.55],[18.678,92.379,42.55]],.279,bronze);
      for(const [x,y,w,h,d] of [[28.21,56.4,2.4,44.687,36.046],[19.03,65.71,1.68,41.,33.639],
        [17.837,62.13,.59,42.06,33.916],[24.31,66.71,.72,35.56,35.38]]){
        box(s*x,y,z+d,w,h,.798,bronze,metal);
        box(s*x,y,z+d+.44,w*.22,h*.936,.282,gold,ivory);
        put('shield',x*s,y+.38*h,z+d+.722,w*2.1,w*4.16,1.136,cream,ivory);
      }
      // The nested points visually join the lintels over the three arches.
      for(const [x,bottom,middle,peak,d,w,c,k] of [
        [14.19,40.73,66.62,80.76,33.62,.516,bronze,metal],
        [12.22,41.9,65.31,77.487,33.41,.258,gold,light],
        [8.731,41.46,57.74,73.68,32.69,.492,cream,ivory],
        [5.472,47.14,57.83,68.21,33.71,.287,brass,metal]
      ]){
        const v=[x*s,middle,z+d];
        beam(...v,0,peak,z+d,w,c,k);
        const dx=x>10?x*.54:0;
        beam(...v,dx*s,bottom,z+d,w,c,k);
      }
      for(let j=0;j<8;j++){
        const x=s*(1.72+j*2.77);
        joinery(x,92.09,z+33.05,1.477,6.77,2.238,lacquer);
        joinery(x,92.09,z+34.25,.23,5.91,.375,brass,metal);
      }
      for(let i=0;i<5;i++){
        const x=s*(23.047+i*6.06);
        for(let j=0;j<4;j++){
          const y=88.07+2.316*j,z0=z+29.5+2.378*j;
          box(x,y,z0,2.8+j*1.094,1.417,4.79+j*.449,j%2?0x483443:lacquer);
          box(x,y-.69,z0+1.671,2.63+j*1.1,.246,1.978,brass,metal);
          box(x,y,z0+2.62+j*.236,.901,.781,.31,j%2?gold:bronze,j%2?light:metal);
        }
      }
    }
    put('shield',0,81.07,z+34.692,4.27,7.71,3.23,bronze,metal);
    put('shield',0,81.03,z+36.5,2.5,4.93,1.91,pearl,ivory);
    put('boss',0,86.31,z+36.84,5.18,5.18,1,brass,mat.medallion);
    put('shield',0,56.7,z+30.85,19.57,33.22,3.987,0xeeb152,ivory);
    put('shield',0,56.7,z+32.97,12.47,23.04,2.34,cream,ivory);
    put('shield',0,57.77,z+34.61,3.91,11.61,2.91,gold,light);
    halo(0,57,z+34,28.,0xffab35);
    halo(0,25,z+52,103,0xff7722);
    // One dramatically overhanging platform carries the upper palace.
    for(let j=0;j<5;j++){
      const w=94.+j*9.17,h=92.3+j*2.11,d=62.97+j*4.16;
      box(0,h,z,w,2.59,d,j%2?wine:lacquer);
      box(0,h+.56,z,w+.67,.394,d+.81,j%2?gold:cream,j%2?light:ivory);
      for(const s of sides)for(let n=0;n<4;n++){
        const x=s*(29.073+n*7.657);
        box(x,h-.72,z+d/2,3.13,2.27,5.72,bronze,metal);
      }
    }
    roof(0,103.4,z,137,87,10);
    for(let j=0;j<3;j++){
      const w=[75,64,45][j],y=110+j*12;
      box(0,y+2.689,z,w*.817,8.1,w*.57,red);
      box(0,y+3.161,z,w*.819,3.706,w*.578,0xffb564,farWindow);
      for(let n=-4;n<=4;n++)box(w*.096*n,y+3.07,z+w*.291,.922,7.37,1.28,lacquer);
      roof(0,y+7.129,z,w,.76*w,6.33);
    }
  }

  function lookout(x,y,z,w,levels,detail){
    const d=w*.685;
    box(x,y+.012*w,z,w*.944,.078*w,d*.986,pine);
    for(let j=0;j<levels;j++){
      const u=w*(1-.151*j),h=u*.239,v=d*(1.-j*.169);
      box(x,y+h*.513,z,u*.826,h,v*.843,j%2?wine:lacquer);
      for(const s of sides){
        box(x,y+h*.514,z+s*v*.423,u*.766,h*.52,.229,0xffa555,farWindow);
        box(x+s*u*.416,y+h*.514,z,.241,h*.52,v*.778,0xffab51,farWindow);
        if(detail)for(let i=-3;i<=3;i++){
          const px=x+i*u*.131;
          box(px,y+h*.5,z+s*v*.442,u*.023,h,v*.041,red);
          if(i%2===0){
            const lz=z+s*v*.469;
            put('bead',px,y+h*.33,lz,u*.036,u*.06,u*.036,0xff6725,light);
            halo(px,y+h*.32,lz,u*.25,0xff5013);
          }
        }
      }
      roof(x,y+h,z,u,v,u*.157,detail);
      y+=h+u*.108;
    }
  }
  function watchtower(x,z,h,w,detail=false){
    const r=w*.24;
    box(x,h*.412,z,r*2,h*.838,r*2,0x795657,masonry);
    for(const s of sides){
      for(const f of sides){
        const X=x+s*r,Z=z+f*r;
        box(X,h*.44,Z,r*.369,h*.872,r*.364,sand,stone);
        box(X,h*.43,Z+f*r*.214,r*.057,h*.78,r*.068,brass,metal);
        beam(X,h*.59,Z,x+s*w*.408,h*.836,z+f*w*.277,r*.285,lacquer);
        beam(X,h*.646,Z,x+s*w*.438,h*.861,z+f*w*.269,r*.134,brass,metal);
      }
      if(detail){
        const px=x+s*r*.87;
        for(const f of sides){
          const X=x+s*r*.98,Z=z+f*r*1.077;
          beam(X,h*.743,Z,x+s*r*.418,h*.63,Z,.661,brass,metal);
          beam(x+s*r*.418,h*.63,Z,x+s*r*.418,h*.322,Z,.534,bronze,metal);
          put('shield',x+s*r*.418,h*.486,Z,.958,2.817,1.362,gold,light);
        }
        put('shield',x,h*.616,z+s*r*1.046,w*.214,h*.214,1.057,brass,metal);
        put('shield',x,h*.616,z+s*r*1.073,w*.16,h*.146,1.125,pine,metal);
        put('shield',x,h*.616,z+s*r*1.187,w*.057,h*.059,1.278,0x7eadbc,light);
        for(const k of [0,1]){
          const X=px+s*2.83*k;
          box(X,h*.582,z+r*1.341,1.497,h*.349,.22,k?0xd88b36:red);
          put('shield',X,h*.403,z+r*1.341,1.56,3.4,.369,gold,metal);
        }
      }
    }
    for(let j=0;j<3;j++){
      box(x,h*.811+j*.037*w,z,w*(.654+.119*j),w*.042,w*(.474+.079*j),lacquer);
      box(x,h*.811+(.017+.037*j)*w,z,w*(.674+.119*j),w*.009,w*(.487+.079*j),j===2?gold:brass,j===2?light:metal);
    }
    lookout(x,h*.811+.105*w,z,w,detail?2:1,detail);
  }
  function banks(){
    for(const s of sides){
      // Near wings, then a second wall at the station of the city model.
      for(const f of sides){
        const Z=f>0?-.96:-34.98;
        const width=f>0?33.81:248.;
        const x=s*(width/2+19.64),y=f>0?16.88:8.006;
        box(x,(y-3.5)/2,Z,width,y+3.5,9.5,sand,masonry);
        box(x,y-.57,Z,width+.51,.63,9.72,brass,metal);
        box(x,y-.078,Z,width+.66,.52,10.44,wine);
        box(x,y+1.117,Z,width,.632,9.88,lacquer);
        box(x,y+1.731,Z,width,.176,10.03,brass,metal);
        const step=f>0?7.11:16.52;
        for(let j=0;j<width/step;j++){
          const u=s*(23.73+j*step);
          box(u,y+1.172,Z+4.85,.69,2.63,.78,red);
          if(f>0)lampion(u,y-2.569,Z+5.849,1.489,true,1.732);
          else {
            put('bead',u,y+3.113,Z+4.85,1.06,1.64,1.06,0xff8533,light);
            halo(u,y+3.16,Z+4.85,8.5,0xff7014);
          }
        }
      }
      for(const [x,w,h,z] of [[33.,17.1,18.,-1],[52.1,22.64,16.63,-2.24],[83.74,24.62,11.67,-4.39]]){
        box(s*x,(h-4.)/2,z,w*.83,h+4.,12.59,sand,masonry);
        lookout(s*x,h,z,w,2,true);
      }
      for(const x of [56,132,204,282])lookout(s*x,8.,-35,26,2,x<140);
      for(const [x,z,h,w] of [[76,palace,88,37],[57,-83,67,28],[101,-119,53,21],
        [92,-22,58,23],[115,122,62,28],[165,-16,69,32],[113,palace+61,61,31]]){
        watchtower(s*x,z,h,w,x<110);
      }
      for(let j=0;j<4;j++){
        const x=s*(40.882+j*19.233),z=102.3+j*4.03;
        lookout(x,2.07,z,19.6+j*3.2,2,true);
      }
      for(const z of [109,127,145,163]){
        lanternStand(14.81*s,deck,z,1.17);
      }
      // Lanterns and rooflines recede in overlapping rows on both banks.
      for(let j=0;j<4;j++)for(let i=0;i<9;i++){
        const width=16.7+rand()*13.;
        const x=s*(29.8+i*24+rand()*7.83);
        const z=128.+j*25.321+rand()*10;
        const h=1.91+rand()*6.59;
        box(x,h*.47,z,width*.791,h,width*.479,0x413142);
        lookout(x,h,z,width,1+(rand()>.58?1:0),false);
        const X=s*(56.+i*22.91+rand()*4.92);
        const Z=-58.-j*28.744-rand()*9.7;
        lookout(X,1.83,Z,width,1+(rand()>.31?1:0),false);
      }
      // At the southern end of this local view the avenue converges on a
      // remote, flower-crowned festival tower rather than an empty horizon.
      const X=s*17.27;
      box(X,18.36,208,5.245,37.45,6.938,bronze,metal);
      box(X,18.68,204.46,.69,36.52,.471,gold,light);
      roof(X,39.31,208,19.,16.,3.67);
    }
    const plaza=CHANGAN.plaza-CHANGAN.palaceGate;
    run(167,253,deck-.27,37.,8.,sand,masonry);
    geo.ball=new T.SphereGeometry(.5,12,10);
    geo.skirt=new T.CylinderGeometry(.21,.5,1,10);
    geo.hoop=new T.TorusGeometry(.5,.018,6,48);
    avenueLandmarks({...kit,rand}).tianshu(0,plaza);
  }

  function festival(){
    // Small paper boats drifting in clusters in the moat. The shader uses
    // their actual positions to put the warm halo and ripples on the water.
    for(const s of sides)for(let j=0;j<53;j++){
      const x=s*(18.01+rand()**1.4*39.),z=9.67+rand()*79.;
      const r=.246+rand()*.386,y=-3.971;
      const red=j%3===2;
      put('cap',x,y+r*.117,z,r*1.41,.28*r,r*1.41,bronze,metal,0,0,PI);
      put('bead',x,y+.567*r,z,.973*r,1.12*r,.973*r,red?0xff5021:0xffbb4a,light);
      for(let k=0;k<6;k++){
        const a=k*PI/3;
        put('shield',x+sin(a)*.486*r,y+.468*r,z+cos(a)*.486*r,
          .711*r,.965*r,.162*r,red?0xff5826:0xffad3b,light,a,0,.504);
      }
      halo(x,y+.55*r,z,6.*r,0xff6719);
      riverLight(x,z,r,red);
    }
    patch('paperSky',18,5,(u,t)=>{
      const a=u*tau,r=.379+.124*t+.047*sin(t*PI);
      return [-sin(a)*r,(t-.5)*1.284,cos(a)*r,u,t];
    });
    for(let j=0;j<338;j++){
      const a=rand()*tau,d=66.+rand()*138.;
      const x=sin(a)*d,y=13.7+rand()**2*81.+9.5*cos(a*6),z=cos(a)*d-30.;
      if((abs(x)<18.&&y<37.)||z>51.&&z<139.&&abs(x)<54.)continue;
      // Keep a little open sky around the moon in the bridge view.
      if(z<108.&&Math.hypot(x/(108-z)-.489,(y-4.22)/(108-z)-.536)<.118)continue;
      const s=.324+rand()**2*1.134;
      const c=j%4===0?0xf65d1a:0xffb953;
      if(d<102.){
        put('paperSky',x,y,z,s,s,s,c,mat.skyLantern);
        for(const f of sides){
          const r=f>0?1.021:.781;
          put('pin',x,y+f*.631*s,z,r*s,s*.033,r*s,bronze,metal);
        }
      }else put('cap',x,y,z,s,1.284*s,s,c,light,0,0,PI);
      put('bead',x,y-s*.546,z,.45*s,.452*s,.45*s,0xffc765,light);
      halo(x,y,z,7.49*s,0xff5e12);
    }
    // A sweep of lights leads the eye above the eaves, clear of the moon.
    for(let j=0;j<97;j++){
      const u=j/96,x=-110.+u*181.6,z=-51.+23.*sin(u*5.94)+rand()*19.;
      const y=39.36+23.59*u-12.7*sin(7.17*u)+8.03*(rand()-.5);
      const s=.168+.502*rand()**3;
      put('cap',x,y,z,s,1.286*s,s,j%4?0xffaf34:0xff6231,light,0,0,PI);
      halo(x,y,z,7.5*s,0xff7c23);
    }
    for(let j=0;j<168;j++){
      const x=(rand()-.5)*38.,lift=rand()**2*26.,z=rand()*65.-38.;
      // Let the motes clear the eye even at the first stair risers.
      const y=gateFloor(z)+3.63+lift;
      const r=.019+rand()*.057;
      put('shield',x,y,z,r,r*1.493,.015,0xffcf74,light,rand()*PI,rand()*PI);
      halo(x,y,z,r*12.43,0xff7b13);
    }
  }
  function quays(){
    // Terraced landings descend to the water at each shoulder. The lower
    // stones remain below the waterline as the lanterns cast their light.
    for(const s of sides){
      for(let j=0;j<8;j++){
        const h=1.628-j*.719,span=28.739-j*1.847;
        const x=s*(22.943+span*.5),z=5.672+j*.769;
        box(x,h-3.747,z,span,7.25,2.108,basalt,masonry);
        box(x,h,z,span+.261,.272,2.237,grey,paving);
        box(x,h-.152,z+1.096,span,.084,.158,bronze,metal);
      }
      for(const i of [0,1,2]){
        const x=s*(28.3+13.694*i);
        const w=i===2?9.7:7.74;
        box(x,-1.333,6.61,w,6.632,4.801,basalt,masonry);
        for(const [h,t,d,c,k] of [[.51,.186,4.985,grey,stone],[1.616,.233,5.151,sand,stone],
          [1.836,.162,5.094,brass,metal],[2.079,.316,5.466,cream,stone]]){
          box(x,h,6.617,w+.271,t,d,c,k);
        }
        for(const f of sides)lanternStand(x+f*w*.381,2.23,8.369,.733);
      }
      for(let j=0;j<4;j++){
        const x=s*(26.716+j*7.37);
        box(x,10.203,4.113,.876,13.75,.933,lacquer);
        box(x,10.091,4.598,.14,13.53,.143,brass,metal);
        for(const h of [3.61,14.457,15.478]){
          box(x,h,4.126,1.188,.419,1.026,bronze,metal);
        }
      }
      // The bailey retains a dark water line behind the maple branches.
      box(64.33*s,-2.457,4.426,80.721,4.457,2.67,basalt,masonry);
      box(64.33*s,-.178,4.426,80.868,.428,2.966,sand,stone);
      for(const u of [25.6,34.,45.7,56.,72.4]){
        const x=s*u,y=2.12,z=93.71,w=7.31;
        box(x,.471,z,w,2.83,3.33,basalt,masonry);
        box(x,y,z,w+.19,.381,3.56,pearl,stone);
      }
    }
    buildWatersideGrove(kit,rand,[
      [-28.47,6.28,1.259,-1,1.489],[28.39,6.151,1.36,1,1.461],
      [-41.967,6.33,1.481,1,1.41],[42.006,6.37,1.289,-1,1.464],
      [-25.7,94.62,1.204,-1,1.52],[25.91,94.09,1.473,1,1.52],
      [-21.731,-21.47,1.294,-1,1.517],[22.246,-23.384,1.19,1,1.493]
    ],46);
  }

  // The skyline uses a single folded roof for the outer wards. The
  // intervening water, roof tiers and distant ridges keep their parallax.
  function skyline(){
    patch('outerRoof',16,3,(u,t)=>{
      const a=(u+.125)*tau,dx=cos(a),dz=sin(a);
      const r=.5/Math.max(abs(dx),abs(dz));
      const p=2.*r*Math.min(abs(dx),abs(dz));
      return [t*dx*r,(1.-t)**1.8+.46*t*t*p**3,t*dz*r,u*26.,t*7.];
    });
    function ward(x,z,w,h,towers){
      const d=w*(.589+.408*rand());
      box(x,h*.5-2.,z,w*.79,h+4.,d*.79,0x412834);
      for(let k=0;k<towers;k++){
        const scale=1.-.13*k;
        const s=w*scale,b=d*scale;
        const floor=h+k*w*.226;
        box(x,floor,z,s*.791,s*.174,b*.791,0x672931);
        box(x,floor+.024*s,z,s*.796,s*.081,b*.796,k%2?0xff9a47:0xe6a261,farWindow);
        put('outerRoof',x,floor+.12*s,z,s,.179*s,b,tiles,mat.tile);
      }
    }
    for(const side of sides){
      // Dense, low roofs at the foot of the palace, taller city blocks
      // at the back against the mist. Leave the central platform open.
      for(let i=0;i<12;i++){
        const x=side*(47.+i*23.046);
        ward(x,-286.-rand()*29.,29.76+rand()*10.7,25.+rand()*44.,2+Math.floor(rand()*3));
        if(i<4)continue;
        for(let j=0;j<3;j++){
          ward(x+rand()*3.21,-164.-j*31.-rand()*4.75,21.+rand()*9.73,9.55+rand()*25.,1+Math.floor(rand()*3));
        }
      }
      for(let j=0;j<4;j++)for(let i=0;i<10;i++){
        ward(side*(236.+j*24.263),-129.+i*23.89+rand()*16,20.+rand()*9.61,
          9.73+rand()*36.+j*5.82,1+Math.floor(rand()*3));
      }
      for(const [x,z,h,w] of [[142,-206,63,28],[181,-224,36,22],[196,-178,53,27],
        [246,-203,56,29],[137,-285,88,32]]){
        watchtower(side*x,z,h,w);
      }
    }
  }
  platform();throneHall();banks();festival();quays();skyline();
}
