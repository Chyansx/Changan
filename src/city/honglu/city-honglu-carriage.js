// Main drum only. Both banks of braces use the axis of the transverse wheels.
// Keep the axle stubs separate to leave a clear passage behind the inscription.
function buildHongluCarriage(work,x,deck,D,cy){
  const {PI,sin,cos,atan2,hypot}=Math,turn=PI/2;
  const {sides,put,wood,stone,brass,slate,timber,wine}=work;
  const sea=0x236359,gold=0xeab25f,leaf=0xffce70,bronze=0x935032,
    ochre=0xb47842,brick=0x963b2b,ink=0x243333,oak=0x5e3028;
  const patina=76,gilt=78,copper=79;
  const axle=deck+2.416;

  // A narrow saddle leaves a strip of daylight under the hanging rings.
  for(const [y,w,h,l,c,m] of [[6.871,10.488,.366,4.79,oak,wood],
    [7.607,8.734,1.187,3.765,timber,wood],[8.224,7.013,.206,3.818,bronze,brass],
    [8.511,4.486,.387,3.101,oak,wood],[8.739,3.884,.12,3.244,gold,brass],
    [9.196,2.682,.845,2.746,sea,patina],[9.714,3.022,.212,2.841,bronze,brass]])
    put('filet',x,y,D,w,h,l,c,m);
  put('socket',x,cy-7.54,D,3.344,.389,3.291,sea,patina);
  for(const q of sides){
    const z=D+q*1.49;
    put('shaft',x,9.138,z,1.158,.411,1.158,bronze,copper,0,0,turn);
    put('shaft',x,9.138,z+q*.214,.842,.163,.842,sea,patina,0,0,turn);
    put('bead',x,9.138,z+q*.338,.373,.377,.297,leaf,gilt);
    for(const s of sides)
      work.beam(x+s*.892,9.616,z,x+s*2.584,8.151,z,.427,oak,wood);
    work.near(x,D,d=>{
      d.put('milled',x,9.138,z+q*.296,.853,.853,1.778,gold,gilt);
      d.put('filet',x,8.722,z+q*.152,2.731,.106,.178,ochre,brass);
      for(const s of sides){
        d.beam(x+s*.857,9.614,z+q*.223,x+s*2.547,8.153,z+q*.223,.087,bronze,brass);
        d.put('courtScroll',x+s*1.36,8.722,z+q*.235,.734,.668,.131,gold,gilt,s>0?0:PI,.727);
        for(let j=0;j<3;j++){
          const t=PI/3*j;
          d.put('bead',x+s*.482*cos(t),9.138+s*.482*sin(t),z+q*.221,.094,.094,.088,leaf,gilt);
        }
      }
    });
  }

  // Retain both faces of the carved tablet and its original atlas coordinates.
  const sign=D+2.413;
  put('filet',x,deck+.141,sign,2.109,.282,.994,slate,stone);
  put('filet',x,deck+.336,sign,1.914,.131,.843,gold,brass);
  put('tablet',x,5.112,sign,1.504,2.853,.411,sea,wood);
  put('filet',x,6.537,sign,1.936,.282,.902,bronze,brass);
  for(const s of sides){
    put('shaft',x+s*.814,5.129,sign,.186,2.918,.186,ochre,brass);
    put('socket',x+s*.814,deck+.521,sign,.349,.327,.349,gold,brass);
  }
  work.near(x,sign,d=>{
    for(const q of sides){
      const a=q>0?0:PI;
      d.put('brocade',x,5.102,sign+.224*q,.796,2.531,1,0x26725a,64,a);
      for(const s of sides){
        const X=x+s*.566;
        d.put('filet',X,5.091,sign+.241*q,.142,2.689,.121,gold,brass);
        d.put('filet',X,5.091,sign+.305*q,.068,2.611,.069,bronze,brass);
        d.put('filet',x,5.103+1.326*s,sign+.241*q,1.296,.104,.118,gold,brass);
        for(let j=0;j<5;j++)d.put('bead',X,4.083+j*.515,sign+.329*q,.102,.102,.077,leaf,brass);
      }
    }
  });

  // The short joists are visible through the open back. The columns enter
  // the transverse lintels, with knee braces below the central tie beam.
  for(const q of sides){
    const C=D+q*1.974;
    put('filet',x,6.562,C,5.746,.347,.618,oak,wood);
    for(const s of sides){
      const X=x+s*2.113;
      put('shaft',X,5.129,C,.527,3.106,.527,wine,wood);
      put('socket',X,deck+.356,C,.908,.712,.908,sea,patina);
      work.beam(X,5.727,C,X-s*.845,6.462,C,.283,oak,wood);
    }
    for(let i=-3;i<=3;i++){
      const X=x+i*.918;
      put('filet',X,7.584,D+q*2.046,.55,1.287,.57,bronze,copper);
    }
    work.near(x,D,d=>{
      const yaw=q>0?0:PI;
      d.put('filet',x,6.936,D+q*2.339,4.814,.416,.238,sea,patina);
      d.put('brocade',x,6.936,D+q*2.47,4.691,.362,1,sea,8,yaw);
      d.put('tablet',x,6.618,D+q*2.573,1.779,.431,.661,bronze,copper);
      d.put('brocade',x,6.626,D+q*2.915,1.641,.362,1,gold,13,yaw);
      for(const [y,w,r] of [[6.724,10.481,2.403],[8.239,6.982,1.937],[8.518,4.472,1.551]])
        d.put('filet',x,y,D+q*r,w,.078,.127,ochre,brass);
      for(let i=-3;i<=3;i++){
        const X=x+i*.918;
        d.put('filet',X,8.127,D+q*2.214,.652,.193,.338,gold,brass);
        d.put('filet',X,7.532,D+q*2.317,.31,1.098,.078,oak,wood);
        for(const h of [7.226,7.934]){
          d.put('bead',X,h,D+q*2.374,.132,.132,.091,gold,gilt);
          d.put('milled',X,h,D+q*2.371,.172,.172,.984,bronze,brass);
        }
        for(const s of sides)
          d.put('filet',X+s*.204,7.561,D+q*2.338,.051,.956,.052,ochre,brass);
      }
      for(const s of sides){
        const X=x+s*2.113;
        for(const [y,w,h] of [[4.006,.638,.133],[5.648,.621,.172],[6.333,.722,.253]])
          d.put('collar',X,y,C,w,h,w,gold,brass);
        d.put('filet',X,6.438,C,.839,.18,.719,sea,patina);
        d.put('shaft',X,5.648,C+q*.299,.17,.179,.17,bronze,copper,0,0,turn);
      }
    });
  }

  work.near(x,D,d=>{
    for(const s of sides)d.put('filet',x+s*1.276,6.619,D,.326,.21,3.583,oak,wood);
  });

  // Local y follows the slope. Positive relief is normal to the face,
  // so the ironwork stays seated through both changes of pitch.
  function incline(q,y,z,Y,Z){
    const rise=Y-y,run=z-Z,len=hypot(rise,run),tilt=-q*atan2(run,rise);
    function place(d,id,X,t,relief,w,h,l,colour,mode=brass){
      d.put(id,X,y+t*rise+relief*run/len,D+q*(z-t*run+relief*rise/len),
        w,h,l,colour,mode,0,0,tilt);
    }
    return {len,place};
  }
  function bearer(s,q,j){
    const X=x+s*(3.031+j*1.104);
    const knee=4.98+j*.683,top=6.417+j*.732;
    const leg=incline(q,deck+.293,3.875,knee,2.804);
    const rack=incline(q,knee,2.804,top,2.112);
    const z=D+q*2.804;
    leg.place(work,'filet',X,.5,0,1.026,leg.len+.047,.467,timber,wood);
    rack.place(work,'filet',X,.5,0,.966,rack.len+.04,.453,sea,patina);
    put('filet',X,top,D+q*1.777,1.074,.241,1.268,oak,wood);
    const teeth=5+j;
    for(let k=0;k<teeth;k++){
      const t=.192+.676*k/(teeth-1);
      rack.place(work,'tablet',X,t,.289,1.012,.177,.269,k%2?bronze:ochre,brass);
    }
    work.near(X,D,d=>{
      d.put('shaft',X,knee,z,.573,1.056,.573,bronze,copper,0,turn);
      // Two boards over the dark sill leave a recessed joint down the
      // middle. The heel shoe and the top band tie them back to the pin.
      leg.place(d,'filet',X,.028,0,1.059,.239,.621,sea,patina);
      leg.place(d,'filet',X,.884,0,1.062,.112,.598,bronze,copper);
      for(const f of sides){
        leg.place(d,'tablet',X+f*.23,.469,.225,.398,leg.len*.817,.094,j===1?oak:wine,wood);
        leg.place(d,'filet',X+f*.463,.469,.224,.068,leg.len*.846,.121,ochre,brass);
        leg.place(d,'bead',X+f*.354,.046,.317,.107,.108,.092,gold,gilt);
        d.put('collar',X+f*.532,knee,z,.381,.089,.381,ochre,brass,0,-f*turn);
        d.put('bead',X+f*.574,knee,z,.083,.212,.212,gold,gilt);
      }
      d.put('filet',X,top+.084,D+q*1.801,1.089,.111,1.302,sea,patina);
      for(let k=0;k<teeth;k+=2){
        const t=.192+.676*k/(teeth-1);
        rack.place(d,'tablet',X,t,.42,.984,.144,.059,gold,gilt);
        for(const f of sides)
          rack.place(d,'bead',X+f*.358,t,.453,.101,.103,.094,k===2?bronze:leaf,k===2?copper:gilt);
      }
    });
  }
  function brake(s,q,U){
    // The brake spindle passes through the outboard cheek and the rack
    // head. A short dog bears against the teeth and pivots on a floor stay.
    const X=U+s*.657,high=7.754,Z=D+q*2.118,Y=axle+.069,z=D+q*2.661;
    const arm=incline(q,Y,2.661,high,2.118);
    const stay=incline(q,deck+.172,2.957,Y,2.661);
    put('shaft',U-s*.221,high,Z,.435,2.264,.435,bronze,copper,0,-s*turn);
    put('filet',U+s*.121,Y,D+q*2.56,1.231,.736,.29,ink,brass);
    arm.place(work,'filet',X,.5,0,.346,arm.len,.329,bronze,copper);
    stay.place(work,'filet',X,.5,0,.32,stay.len,.344,sea,patina);
    put('filet',X,deck+.129,D+q*2.957,.669,.258,.748,bronze,brass);
    work.near(X,D,d=>{
      arm.place(d,'filet',X+s*.164,.5,0,.067,arm.len*.849,.113,gold,gilt);
      stay.place(d,'filet',X+s*.149,.488,0,.065,stay.len*.869,.104,ochre,brass);
      d.put('shaft',U+.193*s,Y,z,.297,1.284,.297,bronze,brass,0,turn);
      for(const [y,v,w] of [[high,Z,.764],[Y,z,.603],[deck+.253,D+q*2.946,.473]]){
        d.put('collar',X,y,v,w,.489,w,sea,patina,0,-s*turn);
        d.put('shaft',X+s*.236,y,v,w*.738,.106,w*.738,ochre,brass,0,turn);
        d.put('bead',X+s*.303,y,v,.179,w*.431,w*.431,gold,gilt);
      }
      d.put('milled',X+s*.287,high,Z,.566,.566,1.78,gold,brass,turn);
    });
  }

  for(const s of sides){
    const U=x+s*6.18;
    // The upper and lower rails are mortised into a deep central bearing.
    // Leave the open bays on either side of the journal visible from below.
    put('filet',x+s*3.912,deck+.139,D,2.877,.278,5.154,slate,stone);
    put('filet',x+s*3.956,deck+.412,D,2.728,.356,4.272,oak,wood);
    put('filet',x+s*4.017,5.187,D,2.319,2.609,1.866,wine,wood);
    put('filet',x+s*3.939,6.518,D,2.997,.481,4.092,oak,wood);
    put('filet',x+s*4.743,7.387,D,1.449,.809,3.917,oak,wood);
    for(const q of sides){
      put('filet',x+s*4.113,deck+.117,D+q*3.438,3.398,.234,1.652,slate,stone);
      put('filet',x+s*3.785,5.114,D+q*1.647,1.784,2.517,.724,oak,wood);
      for(let j=0;j<3;j++)bearer(s,q,j);
      brake(s,q,U);
    }
    function disc(d,id,u,w,h,c,m=brass){
      d.put(id,U+s*u,axle,D,w,h,w,c,m,0,-s*turn);
    }
    disc(work,'shaft',-.913,1.411,1.351,bronze,copper);
    disc(work,'hongluDais',0,4.397,1.188,sea,patina);
    disc(work,'hongluShell',.398,4.446,1.036,sea,patina);
    disc(work,'hongluDais',.832,3.878,.253,bronze,copper);
    disc(work,'hongluDais',.944,3.391,.164,ochre,copper);
    put('milled',U+s*.947,axle,D,3.733,3.733,5.769,gold,gilt,turn);
    disc(work,'socket',1.171,1.412,.668,sea,patina);
    put('bead',U+s*1.469,axle,D,.623,.872,.872,brick,copper);
    for(let i=0;i<20;i++){
      const a=i*PI/10;
      put('filet',U,axle+2.245*cos(a),D+2.245*sin(a),1.089,.342,.471,
        i%2?ochre:bronze,brass,0,0,a);
    }
    work.near(U,D,d=>{
      disc(d,'collar',-.856,1.761,.569,sea,patina);
      disc(d,'collar',1.325,1.059,.219,ochre,brass);
      disc(d,'shaft',1.734,.471,.138,gold,gilt);
      for(const [u,w,h,c] of [[.901,4.041,2.982,ochre],[1.04,3.325,2.248,bronze],[1.087,1.405,2.11,gold]])
        d.put('milled',U+s*u,axle,D,w,w,h,c,brass,turn);
      for(let i=0;i<10;i++){
        const a=i*PI/5;
        const radial=(id,u,r,w,h,l,c,m)=>d.put(id,U+s*u,axle+r*cos(a),D+r*sin(a),w,h,l,c,m,0,0,a);
        radial('tablet',1.037,1.071,.143,.971,.321,bronze,copper);
        radial('filet',1.111,.986,.063,.627,.091,ochre,brass);
        radial('bead',1.121,1.389,.184,.242,.244,sea,patina);
        radial('bead',1.19,1.389,.112,.127,.127,leaf,gilt);
      }
      for(const q of sides){
        d.put('filet',x+s*3.785,4.118,D+q*1.647,1.849,.239,.795,sea,patina);
        d.put('filet',x+s*3.785,6.235,D+q*1.647,1.877,.178,.814,bronze,copper);
      }
    });
  }
}
