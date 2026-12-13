// The island, its two bridges and the north court share the original city datum.
// Distances along a face are measured from its centre, +v pointing outwards.
function buildYuheng(work){
  const {PI,sin,cos}=Math,turn=PI/2,x=448,z=-249;
  const {sides,wood,stone,brass,ink,slate,rock,wine,tile,jade,amber,cyan}=work;
  const iron=0x2e3e50,bronze=0x995a40,verdigris=0x347478,deep=0x153740,
    copper=0xbb7445,gilt=0xeab96c,pale=0xffdb94,oak=0x482831,ivory=0xe5dbbd;
  const face=a=>(u,h,v)=>[x+u*cos(a)+v*sin(a),h,z-u*sin(a)+v*cos(a)];

  // A pair of saddle roofs on curved bronze jambs. Each ribbon follows the
  // same chords, so its two gilded lips are visible in either direction.
  function bridgeArch(){
    const Z=-154;
    for(const s of sides){
      const X=x+s*10;
      for(const [y,w,h,d,c,m] of [[0,5.6,1.82,6.4,slate,stone],[1.82,4.9,.49,5.9,rock,stone],
        [2.31,4.2,1.25,4.76,iron,stone],[3.56,4.52,.34,5.04,copper,brass],
        [3.9,3.49,.89,3.92,deep,brass],[18.64,6.38,.51,5.22,bronze,brass],
        [19.15,5.84,1.69,4.83,oak,wood],[19.42,5.95,1.05,4.92,0xf5b764,2],
        [20.84,7.48,.46,6.65,deep,wood]])
        work.level(X,y,Z,w,h,d,c,m);
      work.put('roof',X,21.3,Z,10.6,3.8,10,jade,3);
      work.box(X,25.09,Z,6.44,.26,.39,copper,brass);
      const curve=(a,r)=>[x+s*(3+r*sin(a)),12+r*cos(a)];
      const segments=20,step=1.8/segments;
      function ribbon(kit,r,width,depth,dz,c){
        for(let j=0;j<segments;j++){
          const a=.64+(j+.5)*step,[px,py]=curve(a,r*cos(step/2));
          kit.box(px,py,Z+dz,2*(r+width*.5)*sin(step/2)+.015,width,depth,c,brass,0,-s*a);
        }
      }
      ribbon(work,10.4,1.78,2.38,0,bronze);
      work.near(X,Z,detail=>{
        const {put,box,beam,halo}=detail;
        ribbon(detail,9.49,.16,2.51,0,gilt);
        ribbon(detail,11.31,.16,2.51,0,gilt);
        for(const q of sides){
          ribbon(detail,10.4,1.14,.15,q*1.24,deep);
          ribbon(detail,10.4,.61,.12,q*1.33,verdigris);
          for(let k=0;k<=6;k++){
            const a=.79+k*.24,[px,py]=curve(a,10.39);
            box(px,py,Z+q*1.41,.76,.76,.15,copper,brass,0,PI/4-s*a);
            put('ember',px,py,Z+q*1.5,.48,.81,.31,pale,1,0,-s*a);
          }
          for(const h of [3.27,4.42,19.07,20.79,21.23]){
            const w=h<5?4.45:h<20?6.74:7.74;
            box(X,h,Z+q*(h<5?2.39:h<20?2.61:3.34),w,.13,.24,gilt,brass);
          }
          for(let k=-2;k<=2;k++){
            const px=X+1.36*k;
            box(px,20,Z+q*2.53,.21,1.8,.29,bronze,brass);
            box(px,20.89,Z+q*3.49,.48,.41,2.86,oak,wood);
            beam(px,20.18,Z+q*2.47,px,21.01,Z+q*4.14,.27,copper,brass);
            box(px,20.93,Z+q*4.9,.39,.32,.14,gilt,brass);
          }
          for(const t of sides){
            const p=(f,h)=>[X+t*(3.07+2.23*f),21.3+3.8*((1-f)**2+.32*f**3)+h,Z+q*5*f];
            for(let j=0;j<5;j++)beam(...p(j/5,.03),...p((j+1)/5,.03),.18,copper,brass);
            beam(...p(1,.02),X+t*5.67,23.18,Z+q*5.39,.22,gilt,brass);
          }
        }
        // Inturned lower curl and counter-curve above the hanging jewel.
        for(const [cy,direction] of [[7.38,-1],[15.97,1]]){
          const scroll=(t,dz)=>{
            const a=t*5.56,r=3.65-3.09*t;
            return [x+s*(9.48+r*cos(a)),cy+direction*(r*sin(a)+(1-t)*.15),Z+dz];
          };
          for(let j=0;j<22;j++){
            const stroke=(dz,w,c)=>beam(...scroll(j/22,dz),...scroll((j+1)/22,dz),w,c,brass);
            stroke(0,.85,bronze);
            for(const q of sides)stroke(q*.423,.175,gilt);
          }
          const [px,py]=scroll(1,0);
          put('pole',px,py,Z,1.41,1.11,1.41,deep,brass,0,0,turn);
          for(const q of sides)put('ember',px,py,Z+q*.58,.88,1.09,.28,gilt,brass);
        }
        box(X,14.31,Z,.072,2.26,.072,copper,brass);
        put('ember',X,11.86,Z,1.62,3.06,1.62,gilt,brass);
        put('pole',X,11.85,Z,1.07,1.52,1.07,cyan,1);
        halo(X,11.85,Z,5,0x329eb5);
      });
    }
  }

  function approach(){
    const post=16.39/2-.29;
    work.deck(x,-131,x,-215,16.39,2.27,ink,false);
    work.deck(x,-284,x,-315,14.3,2.27,ink);
    for(const s of sides){
      const X=x+s*post;
      work.box(x+s*5.93,2.316,-173,.55,.103,84,deep,brass);
      work.box(x+s*5.93,2.374,-173,.24,.046,84,cyan,1);
      work.box(X,1.64,-173,.83,.64,84,iron,stone);
      for(let i=0;i<=6;i++){
        const Z=-131-14*i;
        work.disc(X,1,Z,1.33,2,slate,stone);
        if(i%2===0){
          const lift=i===6?2.25:0;
          work.lamp(X,2.59+lift,Z,2.92);
          work.put('roof',X,5.97+lift,Z,2.17,.79,2.17,jade,3);
        }
      }
      for(const Z of [-133,-160,-191,-207]){
        const px=x+s*17;
        work.disc(px,1,Z,2.46,2,slate,stone);
        work.lamp(px,2,Z,4.28,cyan);
        work.put('roof',px,6.81,Z,3.25,1.31,3.25,jade,3);
      }
    }
    // Short stretches keep the stonemasonry and balustrades local.
    for(let run=0;run<3;run++){
      const start=-131-run*28;
      work.near(x,start-14,detail=>{
        const {put,box,beam,disc}=detail;
        for(const s of sides){
          const X=x+s*post;
          for(const [off,w,y,h,c] of [[5.58,.09,2.31,.072,gilt],[6.28,.09,2.31,.072,gilt],
            [7.43,.19,2.34,.14,bronze],[7.9,.29,2.64,.09,copper],[7.9,.08,3.29,.13,gilt]])
            box(x+s*off,y,start-14,w,h,28,c,brass);
          for(let i=0;i<16;i++){
            const Z=start-(i+.5)*1.75;
            box(x+s*4.73,2.287,Z,1.35,.042,1.715,i%3?0x645563:0x6d5f69,stone);
            box(x+s*6.84,2.292,Z,.89,.048,1.715,iron,stone);
            box(x+s*6.84,2.324,Z,.35,.05,.35,copper,brass,PI/4);
          }
          for(let i=0;i<(run===2?9:8);i++){
            const Z=start-i*3.5;
            if(i%4)box(X,3.13,Z,.29,1.23,.29,deep,wood);
            for(const y of [2.71,3.58])box(X,y,Z,.56,.18,.56,copper,brass);
            if(i%8){
              box(X,3.78,Z,.48,.12,.48,gilt,brass);
              put('ember',X,4.01,Z,.42,.59,.42,copper,brass);
            }else{
              const lift=i===8?2.25:0;
              for(const y of [4.51,5.78])box(X,y+lift,Z,1.24,.13,1.24,gilt,brass);
              for(const u of sides)for(const v of sides)
                box(X+u*.49,5.17+lift,Z+v*.49,.085,1.3,.085,bronze,brass);
              put('ember',X,6.81+lift,Z,.41,.69,.41,gilt,brass);
            }
            if(i===8)break;
            const mid=Z-1.75;
            // Opposed scrolls terminate at a pierced lozenge.
            for(const q of sides){
              beam(X,2.69,mid+q*1.5,X,3.25,mid+q*.97,.101,gilt,brass);
              beam(X,3.25,mid+q*.97,X,2.94,mid+q*.66,.105,bronze,brass);
              beam(X,2.94,mid+q*.66,X,2.94,mid+q*.41,.09,gilt,brass);
              for(const t of sides)beam(X,3,mid+q*.45,X,3+t*.31,mid,.096,gilt,brass);
            }
            put('ember',X,3,mid,.23,.41,.48,verdigris,brass);
          }
          for(const Z of [-133,-160,-191,-207]){
            if(Z>start||Z<=start-28)continue;
            const px=x+s*17;
            for(const [y,r,h,c,m] of [[1.8,2.55,.34,rock,stone],[2.16,1.59,.51,iron,stone],
              [2.54,1.16,.28,copper,brass],[3.63,.54,1.94,slate,stone],
              [4.64,.84,.33,bronze,brass],[5.07,.96,.22,gilt,brass]])
              disc(px,y,Z,r,h,c,m);
            for(const q of sides)for(const t of sides)
              box(px+q*.51,5.81,Z+t*.51,.101,1.61,.101,copper,brass);
            put('ember',px,8.21,Z,.61,1.17,.61,gilt,brass);
          }
        }
      });
    }
    bridgeArch();
  }

  function island(){
    // Set the two upper landings back from the foot of the stairs. A flat
    // face across the approach keeps all three flights above the stonework.
    work.disc(x,1.3,z,39,2.6,slate,stone);
    for(const [y,r,h,d,dz,c,m] of [[2.48,39.14,.22,39.14,0,rock,stone],
      [3.51,36,1.94,33,-2.8,rock,stone],[4.43,36.27,.24,33.21,-2.8,iron,stone],
      [5.46,33,2.04,32,-4,iron,stone],[6.39,33.32,.21,32.24,-4,bronze,brass]])
      work.put('pole',x,y,z+dz,r*2,h,d*2,c,m,y<2.6?0:PI/10);
    work.level(x,2.22,-212.74,16.41,.37,5.92,rock,stone);
    work.level(x,5.74,z,49.46,.74,49.46,slate,stone);
    for(const s of sides)for(const q of sides){
      work.disc(x+s*22.44,4.09,z+q*22.44,3.77,3.49,iron,stone);
      work.disc(x+s*22.44,5.69,z+q*22.44,3.96,.32,copper,brass);
    }
    for(const s of sides){
      const X=x+10.63*s;
      work.level(x+s*7.905,2.48,-215,1.38,2.4,1.32,iron,stone);
      work.level(X,2.45,-219.57,7.38,3.77,8.79,slate,stone);
      work.level(X,6.16,-219.57,7.67,.34,8.96,rock,stone);
      work.level(X,6.47,-219.56,7.72,.11,9.07,copper,brass);
    }
    work.level(x,4.31,-222.21,15.4,2.19,4.23,rock,stone);
    const front=-210.6,run=9.6,grade=Math.atan(3.9/run),length=Math.hypot(3.9,run);
    for(let i=0;i<15;i++){
      const depth=i%5===4?.96:.56;
      const Z=front-i*.56-Math.floor(i/5)*.4-depth*.5;
      work.level(x,2.49,Z,14.81,.11+(i+1)*.26,depth+.018,i%5===4?0x968079:0x826e73,stone);
    }
    const y=4.89,Z=front-run/2;
    work.box(x,y,Z,4.27,.29,length+.13,iron,stone,0,0,grade);
    for(const s of sides){
      work.box(x+s*2.22,y,Z,.34,.43,length+.2,rock,stone,0,0,grade);
      work.box(x+s*7.39,y+.24,Z,.71,.83,length+.5,slate,stone,0,0,grade);
    }
    work.near(x,Z,detail=>{
      const {box,beam,put}=detail;
      const relief=(u,v,d)=>[x+u,y-v*sin(grade)+d*cos(grade),Z+v*cos(grade)+d*sin(grade)];
      for(const s of sides){
        for(const [u,h,w,c] of [[1.89,.16,.093,gilt],[2.26,.23,.12,bronze],[7.4,.69,.36,copper]])
          box(...relief(s*u,0,h),w,.081,length,c,brass,0,0,grade);
        for(const v of [-4.85,-1.64,1.64,4.85]){
          const [px,py,pz]=relief(7.39*s,v,.72);
          box(px,py,pz,.92,1.52,.92,iron,stone);
          box(px,py+.64,pz,1.04,.22,1.04,gilt,brass);
          put('ember',px,py+.98,pz,.76,.97,.76,copper,brass);
        }
        for(const step of [0,1,2]){
          const v=3.26*(step-1);
          for(const q of sides){
            beam(...relief(s*1.72,v+q*1.4,.17),...relief(s*.58,v+q*1.4,.17),.078,copper,brass);
            beam(...relief(s*1.72,v+q*1.4,.17),...relief(s*1.72,v+q*.52,.17),.078,copper,brass);
          }
        }
      }
      for(const v of [-3.26,0,3.26]){
        put('hoop',...relief(0,v,.176),2.43,2.43,1.67,gilt,brass,0,0,grade-turn);
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          put('ember',...relief(.7*sin(a),v-.7*cos(a),.18),.47,.93,.14,
            j%2?verdigris:copper,brass,0,-a,grade-turn);
        }
      }
    });
  }

  function moonGate(){
    const Y=12.61,Z=-222.73;
    const polar=(r,a,v)=>[x+r*sin(a),Y+r*cos(a),Z+v];
    // Nested castings project in front of the lintel. The bronze petals
    // turn together around the jade spindle; the gate is shown at rest.
    work.box(x,Y,-224.27,16.48,12.45,2.98,deep,wood);
    for(const [v,r,h,c] of [[.07,6.82,.71,bronze],[.51,6.5,.31,iron],
      [.72,5.76,.29,deep],[1.28,1.94,.62,bronze],[1.65,1.58,.27,verdigris],
      [1.91,.95,.35,gilt],[2.14,.66,.22,deep]])
      work.put('shaft',x,Y,Z+v,2*r,h,2*r,c,brass,0,0,turn);
    for(const [r,v,c] of [[6.54,.49,gilt],[5.79,.82,copper],[5.52,.91,cyan],
      [1.98,1.63,gilt],[1.48,1.82,pale]])
      work.ring(x,Y,Z+v,r,c,c===cyan?1:brass,0,6.9);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      work.put('ember',...polar(3.54,a-.2,1.06),2.22,4.47,.59,
        j%2?0x994637:0xb5683d,brass,0,-a-.19);
      work.beam(...polar(1.78,a-.64,1.4),...polar(5.48,a,1.28),.17,gilt,brass);
    }
    work.put('ember',x,Y,Z+2.31,.81,1.24,.32,cyan,1);
    work.halo(x,Y,Z+2.43,6.4,0x17aeb6);
    for(const s of sides){
      const X=x+s*10.63;
      for(const [h,w,d,c,m] of [[7.06,3.84,.96,iron,stone],[7.6,4.02,.19,copper,brass],
        [8.25,2.29,1.15,deep,brass],[8.9,2.76,.24,gilt,brass]])
        work.put('honey',X,h,-218.44,w,d,w,c,m);
      work.put('skirt',X,9.41,-218.44,4.11,1.02,4.11,bronze,brass,0,0,PI);
      for(let j=0;j<9;j++){
        const a=2*PI*j/9;
        work.put('ember',X+1.47*sin(a),10.51,-218.44+1.47*cos(a),
          1.44,3.42,1.09,gilt,brass,a,0,.95);
      }
      work.put('ember',X,11.24,-218.44,1.89,3.65,1.89,cyan,1);
      work.halo(X,11.45,-218.44,9,0x32bdce);
    }
    work.near(x,Z,detail=>{
      const {put,box,beam,disc}=detail;
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        for(const [r,b,w,h,v,c] of [[6.13,0,.76,.76,.74,bronze],[6.13,0,.42,.42,.83,gilt],
          [3.61,-.2,.71,2.87,1.37,deep],[3.71,-.2,.31,2.19,1.43,copper],
          [1.25,0,.24,.42,1.92,pale]])
          put('ember',...polar(r,a+b,v),w,h,.16,c,brass,0,-a+(r>2&&r<5?-.19:0));
        for(const q of sides){
          const b=a+q*.168;
          beam(...polar(5.94,a,.75),...polar(6.31,b,.75),.098,gilt,brass);
          beam(...polar(6.31,b,.75),...polar(6.01,a+q*PI/12,.75),.105,copper,brass);
        }
        put('honey',...polar(5.26,a,1.34),.37,.12,.37,gilt,brass,0,0,turn);
      }
      for(const s of sides){
        const X=x+s*10.63,px=x+s*7.43;
        box(px,12.75,Z+.11,.91,12.67,1.39,bronze,brass);
        box(px,12.75,Z+.87,.58,11.64,.17,deep,brass);
        box(px,12.75,Z+.99,.096,10.97,.09,gilt,brass);
        for(const h of [7.31,8.44,16.66,18.52]){
          box(px,h,Z+.35,1.37,.51,1.6,iron,wood);
          box(px,h+.17,Z+.34,1.54,.13,1.81,gilt,brass);
        }
        for(const sign of sides){
          const py=Y+sign*4.75;
          beam(px,py+sign*1.19,Z+.97,x+s*4.65,py+sign*1.25,Z+.97,.29,copper,brass);
          beam(px,py-sign*1.21,Z+.97,x+s*4.65,py+sign*1.25,Z+.97,.26,gilt,brass);
          put('ember',x+s*6.46,py+sign*.23,Z+1.14,.91,1.41,.44,verdigris,brass);
        }
        disc(X,9.94,-218.44,2.04,.19,verdigris,brass);
        for(let j=0;j<9;j++){
          const a=(j+.5)*2*PI/9;
          put('ember',X+sin(a),10.85,-218.44+cos(a),.96,2.86,.94,pale,brass,a,0,.49);
          put('ember',X+1.84*sin(a),9.78,-218.44+1.84*cos(a),.58,1.82,.65,
            verdigris,brass,a,0,1.14);
        }
      }
    });
  }

  function mainHall(){
    // Width, footing, eave, roof rise, half-bays, window centre, height, tint.
    const tiers=[
      [47,6.43,20.52,3.36,5,13.12,6.84,0x92dfde],
      [41,20.49,27.62,2.34,4,24.06,3.33,0xe6b974],
      [52,29.94,39.65,4.16,5,34.61,4.93,0x8ed7d9],
      [34,44.04,52.27,3.68,4,48.28,3.75,0xa1ded2]
    ];
    // A solid, corbelled collar carries the wide third storey above the
    // narrower waist. Its lower struts emerge from the preceding roof.
    for(const [w,y,h,c,m] of [[39.8,27,2.28,deep,wood],[46.5,28.78,.74,oak,wood],
      [51.7,29.24,.54,bronze,brass],[56.12,29.69,.56,iron,wood],[56.32,30.23,.17,gilt,brass],
      [38.8,39.4,4.79,iron,wood],[43.54,44,.73,ink,wood],[43.8,44.68,.13,copper,brass]])
      work.level(x,y,z,w,h,w,c,m);
    tiers.forEach(([w,base,top,rise,n,wy,wh,tint],floor)=>{
      const r=w/2,pitch=r/n,eave=w*.69;
      work.level(x,base,z,w,top-base,w,iron,wood);
      work.level(x,top-.87,z,w*1.155,.86,w*1.155,oak,wood);
      work.level(x,top-.19,z,w*1.19,.28,w*1.19,bronze,brass);
      work.put('roof',x,top,z,eave*2,rise,eave*2,0x162e42,3);
      for(let side=0;side<4;side++){
        const a=side*turn,at=face(a),portal=side===0&&floor===0;
        const edge=t=>at(eave*t,top+.32*rise*Math.abs(t)**5-.14,eave-.14);
        for(const q of sides){
          work.beam(...edge(0),...edge(.66*q),.36,deep,wood);
          work.beam(...edge(.66*q),...edge(.87*q),.36,deep,wood);
          work.beam(...edge(.87*q),...edge(q),.36,bronze,brass);
        }
        for(let k=-n;k<n;k++){
          const u=k*pitch;
          if(!portal||Math.abs(k+.5)>2){
            const colour=(floor===0||floor===2)&&(k===-n||k===n-1)?0xffcb86:tint;
            work.box(...at(u+pitch*.5,wy,r+.13),pitch-.35,wh,.35,colour,2,a);
          }
          if(portal&&Math.abs(k)<2)continue;
          work.level(...at(u,base,r+.62),.79,top-base-.77,1.04,deep,wood,a);
          work.box(...at(u,top-1.23,r+1.41),2.04,.81,2.92,bronze,brass,a);
        }
        for(const [y,h,c,m] of [[wy-wh*.5-.18,.4,bronze,brass],[wy+wh*.5+.13,.35,oak,wood],
          [top-1.64,.46,verdigris,wood]])
          work.box(...at(0,y,r+.43),w+.94,h,.74,c,m,a);
        if(floor===2||floor===3){
          const d=floor===2?27.68:20.96;
          for(const h of [.83,2.07])work.box(...at(0,base+h,d),2*d+.25,.24,.25,copper,brass,a);
          for(let i=-n;i<n;i++)work.box(...at(i*d/n,base+1.33,d),.36,1.91,.36,bronze,brass,a);
        }
      }
    });

    // A single corner owns two half-facades and the hip between them.
    for(let corner=0;corner<4;corner++){
      const [cx,,cz]=face(corner*turn)(18,0,18);
      work.near(cx,cz,detail=>{
        const {box,put,beam,halo}=detail;
        tiers.forEach(([w,base,top,rise,n,wy,wh],floor)=>{
          const r=w/2,pitch=r/n,eave=w*.69,sideX=corner<2?1:-1,sideZ=corner===0||corner===3?1:-1;
          const hip=(t,dy)=>[x+sideX*eave*(.58+.42*t),top+rise*((1-t)**2+.32*t**3)+dy,z+sideZ*eave*t];
          for(let j=0;j<5;j++){
            beam(...hip(j/5,.11),...hip((j+1)/5,.11),.37,verdigris,brass);
            beam(...hip(j/5,.32),...hip((j+1)/5,.32),.107,gilt,brass);
          }
          const tip=hip(1,.18);
          beam(...tip,tip[0]+sideX*.81,tip[1]+1.41,tip[2]+sideZ*.81,.37,copper,brass);
          put('ember',tip[0]+sideX*.81,tip[1]+1.48,tip[2]+sideZ*.81,.44,1.02,.44,gilt,brass);
          const lampX=tip[0]-.91*sideX,lampZ=tip[2]-.91*sideZ;
          box(lampX,tip[1]-1.2,lampZ,.09,2.29,.09,copper,brass);
          put('pole',lampX,tip[1]-2.88,lampZ,1.06,1.58,1.06,amber,5);
          for(const q of sides)box(lampX,tip[1]-2.88+q*.81,lampZ,1.28,.21,1.28,copper,brass);
          put('ember',lampX,tip[1]-4.18,lampZ,.39,.97,.39,gilt,brass);
          halo(lampX,tip[1]-2.88,lampZ,6,0xe36819);
          for(const q of sides){
            const side=(q>0?corner:corner+1)%4,a=side*turn,at=face(a);
            const portal=!floor&&!side;
            function member(u,y,v,width,height,depth,c,m=wood){
              box(...at(q*u,y,v),width,height,depth,c,m,a);
            }
            // Rafter tails track the exact upward sweep of the hip mesh.
            const trim=t=>at(q*eave*t,top+.32*rise*t**5-.04,eave+.071);
            const count=n*4;
            for(let j=0;j<count;j++){
              const t=(j+.5)/count,u=t*eave,h=top+.32*rise*t**5;
              beam(...at(q*u*.846,top-.64,r*1.13),...at(q*u,h-.21,eave-.13),.259,oak,wood);
              member(u,h-.19,eave+.091,.233,.24,.14,copper,brass);
              if(j%2)beam(...trim((j-1)/count),...trim((j+1)/count),.099,gilt,brass);
            }
            for(let j=0;j<n;j++){
              if(portal&&j<2)continue;
              const u=(j+.5)*pitch,post=(q>0?j:j+1)*pitch;
              member(u,wy-wh*.5+.09,r+.38,pitch-.34,.13,.16,gilt,brass);
              member(u,wy+wh*.26,r+.4,pitch-.31,.137,.21,deep);
              for(const d of sides)member(u+d*pitch*.175,wy,r+.38,.111,wh,.19,oak);
              member(u,wy+wh*.26,r+.49,.76,.76,.12,copper,brass);
              put('ember',...at(q*u,wy+wh*.26,r+.58),.51,.66,.2,pale,brass,a);
              member(post,(base+top)/2,r+1.18,.17,top-base-1.01,.14,copper,brass);
              for(const y of [base+1.04,wy-wh*.5-.17,top-1.97])
                member(post,y,r+.67,1.11,.27,1.28,copper,brass);
              member(post,top-1.71,r+1.72,1.39,.49,2.41,deep);
              member(post,top-1.33,r+2.59,2.48,.44,2.39,verdigris);
              member(post,top-1.24,r+3.79,1.07,.28,.2,gilt,brass);
              for(const d of sides){
                beam(...at(q*post,top-2.86,r+1.07),...at(q*post+d*1.14,top-1.39,r+3.62),.29,bronze,brass);
              }
              beam(...at(q*post,top-1.56,r+2.84),...at(q*post*1.09,top-.26,eave-.47),.49,oak,wood);
              if(floor===1){
                const v=post*1.23;
                beam(...at(q*post,27.67,r+.53),...at(q*v,29.85,27.25),.61,deep,brass);
                beam(...at(q*post,28.02,r+.64),...at(q*v,30.03,27.6),.16,gilt,brass);
              }
              if(floor===2||floor===3){
                const d=floor===2?27.68:20.96;
                for(const offset of [.25,.5,.75])
                  member((j+offset)*d/n,base+1.46,d,.141,1.22,.15,verdigris,brass);
                put('ember',...at(q*post*d/r,base+2.32,d),.39,.66,.39,gilt,brass,a);
              }
            }
          }
        });
      });
    }
  }

  function kiteTower(){
    // Four intersecting strips end exactly at the eight faces of the drum.
    // Small offsets between the radial plates separate their overlapping tops.
    for(const [y,r,h,c] of [[55.36,16.7,.95,ink],[56.08,16.36,.54,gilt],
      [56.76,15.99,.87,bronze],[70.81,7.73,27.29,iron],[83.97,8.18,.54,gilt]]){
      for(let k=0;k<4;k++)
        work.box(x,y+k*.013,z,2*r*sin(PI/8),h,2*r*cos(PI/8),c,brass,k*PI/4);
    }
    function shutters(draw){
      for(let i=0;i<8;i++){
        const a=i*PI/4,at=face(a);
        for(let row=0;row<2;row++){
          const raised=row===1&&i%3===0;
          const r=(row?10.52:12.2)+(raised?6.3:0);
          const y=62.96+row*10.44+(i%2)*1.69+(raised?5.32:0);
          draw(at,a,r,y,row?9.2:10.71,row);
        }
      }
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4,at=face(a);
      work.level(...at(0,57.12,7.18),.44,26.75,.4,cyan,1,a);
      for(const s of sides)
        work.level(...at(s*1.86,57.1,7.24),.53,26.33,.43,gilt,brass,a);
      work.put('ember',...at(0,85+(i%2)*3,7),3,13,4,gilt,brass,a,0,.13);
      for(const y of [57.51,59.22])work.box(...at(0,y,14.42),12.19,.29,.32,copper,brass,a);
      for(const u of [-5.99,-2.95,0,2.95])
        work.level(...at(u,57.2,14.42),.39,2.22,.38,deep,brass,a);
    }
    shutters((at,a,r,y,w,row)=>{
      for(const s of sides){
        work.beam(...at(s*1.86,y-2.2,7.2),...at(s*1.86,y,r-.61),.39,gilt,brass);
        work.beam(...at(s*1.86,y+2.2,7.21),...at(s*1.86,y,r-.61),.61,bronze,brass);
      }
      for(const [offset,size,h,c] of [[0,1,1.29,bronze],[.68,.96,.16,gilt],
        [.81,.89,.16,row?0x692f2b:0x803529],[.961,.36,.29,verdigris],[1.143,.219,.13,gilt]])
        work.put('honey',...at(0,y,r+offset),w*size,h,w*size,c,brass,a,0,turn);
    });
    work.put('ember',x,88,z,7,17,7,cyan,1);
    work.halo(x,88,z,43,0x3dd4ef);

    work.near(x,z,detail=>{
      const {put,box,beam}=detail;
      shutters((at,a,r,y,w)=>{
        for(const s of sides){
          const u=s*1.86;
          for(const t of sides){
            box(...at(u,y+t*2.2,7.58),.93,1.57,.62,verdigris,brass,a);
            put('pole',...at(u,y+t*2.2,7.89),.57,.24,.57,gilt,brass,a,0,turn);
          }
          beam(...at(u,y,7.29),...at(u,y,r-.68),.28,verdigris,brass);
          put('honey',...at(u,y,r-.85),.93,.7,.93,copper,brass,a,0,turn);
        }
        const pt=(t,d,v=1)=>at(w*d*sin(t),y+w*d*cos(t),r+v);
        for(let k=0;k<6;k++){
          const t=k*PI/3;
          beam(...pt(t,.14),...pt(t,.427),.149,gilt,brass);
          beam(...pt(t,.323),...pt(t+PI/3,.323),.13,copper,brass);
          for(const s of sides){
            beam(...pt(t,.394),...pt(t+s*PI/6,.29),.114,gilt,brass);
            beam(...pt(t,.303),...pt(t+s*PI/6,.171),.124,bronze,brass);
          }
          put('ember',...pt(t,.334,1.07),.39,.54,.31,cyan,1,a,-t);
          put('ember',...pt(t+PI/6,.233,.938),.93,.82,.18,deep,brass,a,-t-PI/6);
        }
        put('honey',...at(0,y,r+1.235),w*.162,.12,w*.162,deep,brass,a,0,turn);
        put('ember',...at(0,y,r+1.39),w*.101,w*.133,.48,gilt,brass,a);
      });
      for(let i=0;i<8;i++){
        const a=i*PI/4,at=face(a),corner=a+PI/8,post=face(corner);
        // The suspension rod is outside the returning panels. Short ivory
        // pennants hang over the edge and frame the shadow beneath the eave.
        for(const [h,v,w,d,c] of [[55.22,15.51,13.09,.26,verdigris],[56.65,14.94,12.47,.21,gilt],
          [59.39,14.42,12.24,.13,gilt],[83.11,7.38,6.25,.24,copper]])
          box(...at(0,h,v),w,d,.24,c,brass,a);
        box(...post(0,57.51,15.88),.69,5.22,.71,bronze,brass,corner);
        box(...post(0,59.55,15.88),1.14,.34,1.13,gilt,brass,corner);
        put('ember',...post(0,60.48,15.88),.82,1.84,.83,cyan,1,corner);
        beam(...post(0,56.95,15.71),...post(0,56.25,20.63),.31,bronze,brass);
        beam(...post(0,55.42,15.97),...post(0,56.25,20.13),.23,gilt,brass);
        box(...post(0,56.25,20.46),2.72,.16,.18,gilt,brass,corner);
        // The roof lies higher at its east and west hips.
        const reach=Math.abs(sin(corner))>.8?2.23:3.21;
        box(...post(0,56.2-reach/2,20.47),1.93,reach,.094,ivory,1,corner);
        for(const s of sides){
          box(...post(s*.85,56.2-reach/2,20.54),.09,reach,.056,copper,brass,corner);
          box(...post(s*.48,56.2-reach,20.47),.69,.69,.091,ivory,1,corner,PI/4);
          beam(...at(s*1.73,83.36,7.1),...at(0,85.39,7.08),.24,verdigris,brass);
          box(...at(s*1.86,70.65,7.5),.26,25.16,.21,0x57bea5,1,a);
        }
        put('ember',...post(0,55.06,20.57),.91,1.34,.07,verdigris,brass,corner);
        put('ember',...post(0,55.06,20.62),.47,.79,.06,gilt,brass,corner);
      }
    });
  }

  approach();
  island();
  mainHall();
  moonGate();
  kiteTower();

  const rand=work.random(7523),forest=[0x263e44,0x203240,0x305453,0x263849];
  for(const X of [392,508]){
    work.building(X,0,-331,29,25,3,0,tile,iron,0xaeecf1,5.32);
    work.copse(rand,X-11,-374,X+11,-352,12,12,forest);
    work.copse(rand,X-11,-300,X+11,-281,8,8,forest);
  }
  for(const X of [423,472])work.building(X,0,-358,29,20,2,0,jade,wine,amber);
  work.gallery(407,-337,490,-337,0,7.12,jade);
}
