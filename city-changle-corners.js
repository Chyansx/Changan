// The north bridge still meets the original pair of towers. At the
// south bridge, the gallery floor and the two door sills share a datum.
// The high wall is on the west bank. Only its lookout projects over the
// pavement. On the other side the windowed watch room clears the bridge.
function changleBridgeEnds(work,roof,peak){
  const {box,beam,put,brass,wood,stone,sides}=work;
  const {PI}=Math;
  const joins=changleTowerJoinery(work,roof);
  const {elevation}=joins;
  const red=0x6e302c,old=0x592732,ink=0x301f2b,blue=0x253442;
  const jade=0x244046,gilt=0xab7540;
  const z=79,deck=5.812,dx=7.938,dz=5.37;
  for(const side of sides){
    const x=CHANGAN.marketX+10*side;
    box(x,deck*.475,z,dx,deck*.95,dz,ink,wood);
    for(const [y,extension,h,c] of [[.198,.982,.396,0x63525a],[.448,.836,.122,0x937359],
      [2.974,.367,.274,red],[3.13,.693,.102,gilt],[3.24,.798,.136,jade],
      [5.161,.733,.436,old],[5.354,.954,.116,gilt],[5.586,1.258,.432,blue],
      [5.793,1.277,.083,0x644129]]){
      const m=y<.53?stone:c===gilt?brass:wood;
      box(x,y,z,dx+extension,h,dz+extension,c,m);
    }
    for(let i=0;i<4;i++){
      const a=i*PI/2,f=elevation(x,z,a);
      const {at,bar,lights}=f;
      const inner=(side<0?1:3)===i;
      const r=.5*(i%2?dx:dz),w=i%2?dz:dx,n=i%2?3:4;
      const step=w/n;
      for(const H of [.782,2.752,3.517,4.838]){
        bar(0,H,r+.11,w+.274,.116,.341,red);
        bar(0,H+.073,r+.239,w+.337,.043,.122,gilt,brass);
      }
      for(let k=0;k<=n;k++){
        const u=step*k-w*.5;
        put('shaft',...at(u,2.791,r+.189),.206,4.614,.208,red,wood);
        put('socket',...at(u,.641,r+.187),.37,.343,.372,0x514754,stone);
        for(const H of [.846,2.553,4.676])
          put('collar',...at(u,H,r+.189),.241,.089,.24,gilt,brass);
        for(const h of [2.768,4.841]){
          bar(u,h,r+.209,.358,.192,.635,blue);
          bar(u,h+.117,r+.304,.473,.083,.817,red);
        }
        if(k===n)continue;
        const m=u+step*.5;
        if(k===1&&(inner||i===0)){
          // A high bronze threshold and paired studded leaves beneath
          // the upper entrance. The approach remains outside the walk.
          for(const s of sides){
            const p=m+.214*step*s;
            bar(p,1.626,r+.073,.406*step,2.253,.161,old);
            bar(p,1.193,r+.165,.323*step,.994,.092,red);
            bar(p,2.273,r+.169,.323*step,.655,.088,0xbd7744,2);
            put('milled',...at(m+.137*s,1.441,r+.242),.161,.176,.664,gilt,brass,a);
            put('bead',...at(m+.137*s,1.518,r+.229),.066,.072,.071,gilt,brass);
          }
        }else{
          lights(m,1.748,r+.056,step-.243,1.683,2,false,i+k);
          if(!inner&&i===0){
            bar(m,2.828,r+.566,.089,.121,1.218,blue);
            changleLamp(work,...at(m,2.178,r+1.017),.359,.519,k?0xe6793c:0xffce75,2.769);
          }
        }
        lights(m,4.156,r+.064,step-.28,.836,2,false,k+7);
        for(const s of sides){
          beam(...at(m+s*(step*.5-.041),4.168,r+.19),
            ...at(m+s*step*.195,4.868,r+.48),.096,red,wood);
        }
      }
    }
    // There is a closed pair of doors at each end of the upper walk.
    // The folding screens above the hinges come out to the deck edge.
    const corner=side===-1?1:3;
    const gate=elevation(x,z,corner*PI/2),r=dx*.5+.101;
    const {bar,at}=gate;
    for(const s of sides){
      const u=s*.641;
      bar(u,7.013,r+.079,1.246,2.33,.191,old);
      bar(u,6.351,r+.193,.974,.734,.094,ink);
      bar(u,7.424,r+.168,.957,1.102,.092,0xcd8044,2);
      bar(u,7.782,r+.272,1.019,.087,.134,blue);
      for(const v of [-.341,0,.341])bar(u+v,7.414,r+.247,.048,1.113,.072,red);
      // Pulls stand free of the stile. The hinge bands continue
      // across the leaves to the round-headed pins on the jamb.
      const face=corner*PI*.5;
      put('filet',...at(.178*s,6.782,r+.237),.21,.21,.058,0x653623,brass,face,PI*.25);
      put('bead',...at(.18*s,6.814,r+.288),.107,.103,.136,gilt,brass,face);
      put('milled',...at(.182*s,6.731,r+.318),.226,.233,1.943,gilt,brass,face);
      for(const dy of [.369,.946,2.109]){
        const H=5.856+dy;
        bar(s*1.147,H,r+.268,.366,.064,.066,0x795134,brass);
        put('collar',...at(s*1.328,H,r+.321),.117,.168,.117,gilt,brass);
        for(const v of [.996,1.148])
          put('bead',...at(s*v,H,r+.312),.047,.047,.033,gilt,brass,face);
      }
      for(const v of [-.486,.486]){
        bar(u+v,6.344,r+.248,.044,.789,.074,0x75382c);
        bar(u,6.344+v*.761,r+.253,1.021,.052,.062,0x893d2d);
      }
      for(const k of [-1,0,1]){
        bar(u+.249*k,6.369,r+.248,.032,.689,.057,old);
        put('filet',...at(u+.249*k,6.369,r+.283),.087,.087,.031,gilt,brass,face,PI*.25);
      }
      bar(s*1.389,7.023,r+.259,.262,2.488,.336,red);
      bar(s*1.407,8.117,r+.542,.378,.203,.981,blue);
    }
    bar(0,8.227,r+.535,3.494,.228,1.214,old);
    bar(0,8.355,r+.582,3.572,.056,1.277,gilt,brass);
    bar(0,5.883,r+.206,2.656,.103,.486,gilt,brass);
  }
  changleWestWall(work,joins,peak);
  changleWatchRoom(work,joins,roof,peak);
}

// The high shoulder blocks the sky behind the raised arm of the bearer.
// A strip of lit latticework runs behind the deep stone piers. The four
// closely spaced eaves turn the end of that strip towards the crossing.
function changleWestWall(work,{elevation,wallPier,groove,room},peak){
  const {put,box,beam,sides,wood,brass,stone}=work;
  const {PI}=Math;
  const x=CHANGAN.marketX-10,z=79;
  const dusk=0x383346,slate=0x504352,shadow=0x252133,woodred=0x6c2b30;
  const lead=0x25303f,brassLeaf=0xad7641;
  const low=5.83,high=11.528;
  box(x,.5*(low+high),z,8.012,high-low,5.284,dusk,stone);
  for(const [y,r,h,c] of [[6.112,.287,.475,lead],[6.373,.314,.078,slate],
    [7.962,.471,.286,shadow],[8.128,.516,.061,brassLeaf],
    [9.621,.396,.297,woodred],[9.882,.861,.274,lead],[10.053,.943,.079,slate],
    [11.336,1.126,.387,lead]]){
    // The inner return must leave a doorway from the bridge.
    const over=y<8.143?0:r;
    box(x-.25*(r-over),y,z,8.038+.5*(r+over),h,5.296+r,c,c===brassLeaf?brass:stone);
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2,f=elevation(x,z,a),{bar,at}=f;
    const n=i%2?3:5,w=i%2?5.284:8.012,r=i%2?4.006:2.642;
    for(let j=0;j<n;j++){
      const span=w/n,mid=(j+.5)*span-w*.5;
      const deep=i===0||i===1;
      const sill=8.267;
      bar(mid,8.887,r+.104,span-.079,1.27,.253,shadow);
      bar(mid,8.901,r+.237,span-.347,1.091,.066,j%3?0xf3ab68:0x884e38,2);
      for(const s of sides)bar(mid+s*(span*.5-.154),8.919,r+.279,.146,1.358,.236,woodred);
      if(deep){
        for(let k=-1;k<=1;k++)
          bar(mid+.183*span*k,8.854,r+.314,.041,1.193,.069,lead);
        for(const k of [.33,.73,.88])bar(mid,sill+k,r+.369,span-.194,.044,.069,lead);
        bar(mid,9.482,r+.367,span+.083,.087,.424,brassLeaf,brass);
        if(j%2===1)bar(mid,9.199,r+.393,span-.234,.507,.117,0x634135,66);
      }
      if(i!==1){
        bar(mid,7.132,r+.049,span-.372,1.44,.163,j%2?slate:dusk,stone);
        bar(mid,7.152,r+.128,.042,1.388,.058,shadow,stone);
      }
    }
    for(let j=0;j<=n;j++){
      const u=w*(j/n-.5),broad=j===0||j===n||i===0&&j===4;
      const r0=broad?.487:.197;
      if(i!==1||Math.abs(u)>1.71){
        bar(u,8.421,r+.174,r0,5.126,broad?.558:.316,lead,stone);
        bar(u,7.126,r+.284,r0+.134,2.562,broad?.453:.254,shadow,stone);
        const head=at(u,8.313,r+.316);
        put('socket',...head,r0+.254,.366,r0+.24,woodred,wood);
      }
      bar(u,10.291,r+.24,r0+.113,1.96,.595,lead,stone);
      bar(u,9.662,r+.452,r0+.257,.181,.634,woodred);
      bar(u,9.779,r+.636,r0+.267,.059,.413,brassLeaf,brass);
      if(broad){
        f.bracket(u,9.782,r+.418,.522,1.387,.968,lead);
        if(i!==1)bar(u,7.281,r+.581,.082,2.103,.084,slate,stone);
      }
    }
    if(i!==1)for(const s of sides){
      const u=s*w*.411;
      bar(u,9.971,r+.792,.143,.115,1.312,lead);
      for(let j=0;j<2;j++)
        changleLamp(work,...at(u,9.655-.327*j,r+1.21),.208,.268,0xffc569,9.927-j*.422);
    }
  }
  wallPier(x-.48,z-.372,11.418,15.597,7.071,4.177);
  const neck=elevation(x-.48,z-.372,0);
  for(const side of sides){
    groove(neck,side*1.847,11.622,2.164,.928,3.821,side);
    neck.bar(side*3.214,13.236,2.143,.311,3.757,.297,lead);
  }
  room(x-.48,z-.372,15.607,6.865,4.114,2.225,1,1.385);
  // The wing rests on two gilded knee braces at the wall.
  const join=elevation(64.001,80.824,PI/2);
  for(const q of [-.635,.244]){
    join.bracket(q,6.323,.19,.261,1.244,2.523,lead);
    join.bar(q,7.62,1.329,.231,.144,2.631,woodred);
  }
  box(65.21,7.665,81.036,3.112,.153,1.498,lead,wood);
  for(let k=0;k<4;k++){
    const X=65.249+.074*k,Z=80.74-.013*k;
    const floor=7.711+k*.582;
    const W=3.111+k*.014,D=1.69;
    const face=elevation(X,Z,0),end=elevation(X,Z,PI/2);
    box(X,floor+.259,Z,W,.55,D,woodred,wood);
    for(const [f,L,r,n] of [[face,W,.845,4],[end,D,W*.5,2]]){
      for(let j=0;j<n;j++){
        const u=L*((j+.5)/n-.5);
        f.bar(u,floor+.234,r+.022,L/n-.063,.378,.123,shadow);
        f.bar(u,floor+.246,r+.086,L/n-.143,.286,.037,(j+k)%3?0x753d32:0xffae5b,2);
        f.bar(u-.039,floor+.251,r+.143,.046,.364,.068,lead);
      }
      for(const [H,dh,c] of [[.046,.064,lead],[.433,.064,woodred],[.483,.037,brassLeaf]])
        f.bar(0,floor+H,r+.207,L+.447,dh,.457,c,c===brassLeaf?brass:wood);
    }
    // The upper lip projects furthest. Small pairs of hanging lights
    // lead the eye up the four lifted tips in the street view.
    const W0=4.672+k*.083,D0=2.388+.014*k;
    const Y=floor+.554;
    peak(X,Y,Z,W0,k===3?.554:.251,D0,0,false);
    for(const [u,v] of [[.47,.446],[.444,-.422]]){
      const U=X+W0*u,V=Z+v*D0;
      beam(X+W*.5-.071,Y-.174,Z+v*D,U,Y-.024,V,.068,woodred,wood);
      put('milled',U,Y-.118,V,.109,.127,.63,brassLeaf,brass,0);
      changleLamp(work,U,Y-.243,V,.133,.154,0xffd687,Y-.015);
      put('bead',U,Y-.391,V,.083,.104,.077,0xffcb78,5);
    }
  }
}

// Two smaller storeys are set into the west corner of the opposite
// building. From the crossing one sees across both of the lit faces.
function changleWatchRoom(work,{elevation},roof,peak){
  const {box,put,beam,wood,brass,stone,sides}=work;
  const {PI}=Math;
  const dark=0x2e2938,jade=0x203b47,red=0x7e3129,gilt=0xc78946;
  const x=CHANGAN.marketX+10,z=79;
  box(x,7.235,z,7.977,2.83,5.247,dark,stone);
  for(let i=0;i<4;i++){
    const {bar,at,lights}=elevation(x,z,i*PI/2);
    const w=i%2?5.247:7.977,r=i%2?3.989:2.624;
    if(i!==3){
      lights(0,7.078,r+.072,w-.349,1.558,i%2?5:8,false,i+4);
      for(const h of [6.091,8.146])bar(0,h,r+.31,w+.27,.196,.438,jade);
      for(const s of [-1,0,1]){
        const u=w*.475*s;
        put('shaft',...at(u,7.216,r+.336),.221,2.695,.221,red,wood);
        bar(u,8.322,r+.472,.376,.229,.953,jade);
        bar(u,8.489,r+.63,.472,.101,1.322,red);
        beam(...at(u,7.698,r+.341),...at(u,8.312,r+.901),.109,red,wood);
      }
    }
    bar(0,8.543,r+.432,w+1.377,.178,1.182,dark);
    bar(0,8.635,r+.531,w+1.449,.057,1.212,gilt,brass);
  }
  roof(x+.369,8.697,z,9.909,1.356,7.747,0,true,work);
  // Recess the feet into the main tiled skirt and return each shutter
  // around the corners. The upper frame is slightly narrower.
  const X=77.651,Z=78.831;
  box(X,9.114,Z,3.177,1.173,3.056,0x3b2b35,wood);
  for(let i=0;i<4;i++){
    const {bar,at}=elevation(X,Z,PI*.5*i),off=i%2?1.589:1.528;
    for(const [h,c] of [[8.813,dark],[9.328,red],[9.435,jade]]){
      bar(0,h,off+.048,3.296,.101,.178,c);
      bar(0,h+.056,off+.121,3.321,.015,.046,gilt,brass);
    }
    for(let k=-3;k<=3;k++){
      const u=k*.471;
      bar(u,9.111,off+.036,.091,.564,.146,red);
      put('filet',...at(u,9.123,off+.132),.129,.129,.046,gilt,brass,PI*.5*i,PI*.25);
      if(k===3)continue;
      bar(u+.236,9.117,off+.018,.312,.151,.046,0xab5730,2);
      bar(u+.236,9.117,off+.068,.049,.188,.058,dark);
    }
  }
  for(const upper of [false,true]){
    const base=upper?11.165:9.594,Y=upper?12.477:10.913;
    const span=upper?2.504:2.715,h=Y-base;
    box(X,.5*(base+Y),Z,span,h,span,dark,wood);
    box(X,base+.052,Z,span+.486,.249,span+.486,jade,wood);
    box(X,base+.189,Z,span+.558,.061,span+.558,gilt,brass);
    for(let i=0;i<4;i++){
      const a=i*PI*.5,{bar,at}=elevation(X,Z,a);
      const count=4,off=span*.5,step=span/count;
      for(let j=0;j<=count;j++){
        const u=step*j-off;
        put('pole',...at(u,base+h*.528,off+.146),.093,h*.949,.092,red,wood);
        bar(u,Y-.113,off+.297,.146,.123,.602,jade);
        bar(u,Y-.036,off+.346,.194,.043,.608,gilt,brass);
        if(j===count)continue;
        bar(u+step*.5,base+h*.572,off+.071,step-.136,h*.457,.151,j%3?0xffd48c:0xe3844a,2);
        bar(u+step*.5,Y-.406,off+.174,step+.019,.042,.066,red);
        if(upper)bar(u+step*.5,base+.357,off+.167,step-.107,.144,.131,red);
      }
      for(const s of sides){
        const u=s*(off+.128);
        beam(...at(u,base+.476,off+.131),...at(u,Y-.169,off+.434),.056,red,wood);
      }
    }
    const d=upper?3.692:4.028;
    peak(X,Y,Z,d,upper?1.143:.477,d,upper?.201:0);
    for(const s of sides)for(const q of sides)
      changleLamp(work,X+s*d*.413,Y-.226,Z+q*d*.419,.186,.267,0xffb86b,Y+.024);
  }
}
