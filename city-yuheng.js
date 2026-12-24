// Sweep a shaped cross-section along a planar centreline. The returning
// curls taper towards the pin and the ornament follows the curve.
function bridgeCurve(t){
  const a=.688+t*1.723;
  return [10.4*Math.sin(a),10.4*Math.cos(a),.96+.151*Math.cos(t*Math.PI*2)];
}
function bridgeScroll(t){
  const a=t*5.693,r=3.617-3.16*t;
  return [r*Math.cos(a),r*Math.sin(a)+.144*(1-t),1.134-.431*t];
}
function bridgeSweep(patch,name,path,profile,repeat=1){
  patch(name,64,profile.length-1,(t,f)=>{
    const [x,y,w]=path(t),[u,v]=path(t+.0001);
    const k=w/Math.hypot(u-x,v-y);
    const [r,z,m]=profile[Math.round(f*(profile.length-1))];
    return [x+(y-v)*r*k,y+(u-x)*r*k,z,t*repeat,m??f];
  });
}
function castBridgeArch(patch){
  function moulding(name,path,half){
    // Make the large faces flat, leaving narrow curved edges on which
    // reflected light can travel uninterrupted between anchors.
    const right=[[0,.916],[.49,.938],[.761,.923],[.9,.861],[.952,.721],
      [.951,.492],[.913,.431],[.903,.368],[.958,.269],[.98,0]];
    const side=right.concat(right.slice(0,-1).reverse().map(([r,z])=>[r,-z]));
    const rim=side.concat(side.slice(0,-1).reverse().map(([r,z])=>[-r,z]));
    bridgeSweep(patch,name,path,rim.map(([r,z])=>[r*half,z]));
  }
  moulding('arcCore',bridgeCurve,.91);
  moulding('curlCore',bridgeScroll,.513);
  bridgeSweep(patch,'arcFiligree',bridgeCurve,[[-.544,.936,0],[-.361,.986,.163],
    [0,.995,.5],[.361,.986,.837],[.544,.936,1]],9);
  bridgeSweep(patch,'curlFiligree',bridgeScroll,[[-.348,.934,0],[0,.981,.5],[.348,.934,1]],7);
  function raised(name,path,offset,r){
    const ring=[];
    for(let j=0;j<=7;j++){
      const a=j*Math.PI*2/7;
      ring.push([offset+Math.sin(a)*r,1+Math.cos(a)*r]);
    }
    bridgeSweep(patch,name,path,ring);
  }
  for(const s of [-1,1]){
    raised(s>0?'arcEast':'arcWest',bridgeCurve,s*.644,.069);
    raised(s>0?'curlEast':'curlWest',bridgeScroll,s*.336,.057);
  }
  raised('arcStem',bridgeCurve,0,.048);
  // Milled channels on the intrados, visible from the foot of the bridge.
  bridgeSweep(patch,'archInlay',bridgeCurve,[[-.873,-.651,0],[-.919,-.491,.133],
    [-.896,-.388,.21],[-.913,0,.5],[-.896,.388,.79],[-.919,.491,.867],[-.873,.651,1]],9);
}
// A stamped iris has a shallow compound curve with a raised selvage.
// Use the same surface for the backing and the gold ribs on either edge.
function irisPoint(u,v){
  const width=.183+.304*Math.pow(Math.sin(Math.PI*v),.59);
  const angle=1.013*(1-v)**1.47+.087*v+(u*2-1)*width;
  const radius=.954+3.73*v-.244*(2*u-1)**2*v;
  return [radius,angle,.197*Math.sin(u*Math.PI)+.283*(1-v)+.093*u];
}
function yuhengCastings(T,geo,patch){
  castBridgeArch(patch);
  yuhengStairForms(T,geo);
  // A jamb has chased metal on both faces. Reflect the relief once in the
  // shared mesh, preserving the winding and positive instance transforms.
  for(const name of ['arcFiligree','arcStem','arcEast','arcWest','curlFiligree','curlEast','curlWest']){
    const g=geo[name],count=g.attributes.position.count;
    for(const key of ['position','normal','uv']){
      const {array,itemSize}=g.attributes[key];
      const out=new Float32Array(array.length*2);
      out.set(array);out.set(array,array.length);
      if(itemSize===3)for(let i=array.length+2;i<out.length;i+=3)out[i]*=-1;
      g.setAttribute(key,new T.BufferAttribute(out,itemSize));
    }
    const index=Array.from(g.index.array);
    g.setIndex(index.concat(index.slice().reverse().map(i=>i+count)));
  }
  patch('irisLeaf',12,19,(u,v)=>{
    const [r,a,b]=irisPoint(u,v);
    return [r*Math.sin(a),r*Math.cos(a),b,u,v];
  });
  // A forged torus has separate bevels along the inside and outside edges.
  const profile=[[.368,-.5],[.462,-.5],[.5,-.31],[.5,.25],[.478,.415],
    [.451,.5],[.389,.5],[.354,.214],[.354,-.263],[.368,-.5]];
  geo.gateRim=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),84);
  geo.moonBack=new T.CylinderGeometry(.5,.5,1,84);
}

// The island, its two bridges and the north court share the original city datum.
// Distances along a face are measured from its centre, +v pointing outwards.
function buildYuheng(work){
  const {PI,sin,cos}=Math,turn=PI/2,x=448,z=-249;
  const {sides,wood,stone,brass,ink,slate,rock,wine,tile,jade,amber,cyan}=work;
  const iron=0x2e3e50,bronze=0x995a40,verdigris=0x347478,deep=0x153740,
    copper=0xbb7445,gilt=0xeab96c,pale=0xffdb94,oak=0x482831;
  const face=a=>(u,h,v)=>[x+u*cos(a)+v*sin(a),h,z-u*sin(a)+v*cos(a)];

  // Curved bronze jambs support their own saddle roofs and brackets.
  function bridgeArch(){
    const Z=-154;
    for(const s of sides){
      const X=x+s*10,yaw=s<0?PI:0,ax=x+3*s;
      for(const [y,w,h,d,c,m] of [[0,5.6,1.82,6.4,slate,stone],[1.82,4.9,.49,5.9,rock,stone],
        [2.31,4.2,1.25,4.76,iron,stone],[3.56,4.52,.34,5.04,copper,brass],
        [3.9,3.49,.89,3.92,deep,brass],[18.64,6.38,.51,5.22,bronze,brass],
        [19.15,5.84,1.69,4.83,oak,wood],[19.42,5.95,1.05,4.92,0xf5b764,2],
        [20.84,7.48,.46,6.65,deep,wood]])
        work.level(X,y,Z,w,h,d,c,m);
      work.put('roof',X,21.3,Z,10.6,3.8,10,0x30515c,3);
      work.box(X,25.09,Z,6.44,.26,.39,copper,brass);
      work.put('arcCore',ax,12,Z,1,1,1.268,0x7d513d,brass,yaw);
      for(const [cy,rx] of [[7.531,PI],[16.168,0]])
        work.put('curlCore',x+9.48*s,cy,Z,1,1,.841,0x724630,brass,yaw,0,rx);
      work.near(X,Z,d=>{
        const {put,box,beam}=d;
        const pin=(px,py,pz,r,q,c=deep)=>{
          put('collar',px,py,pz,r,.286*r,r,copper,brass,0,0,q*turn);
          put('petalDisc',px,py,pz+q*.148*r,r*.897,r*.897,1,c,7,q>0?0:PI);
          put('wire',px,py,pz+q*.162*r,.791*r,.791*r,1.9*r,gilt,brass);
          put('bead',px,py,pz+q*.189*r,.287*r,.286*r,.171*r,gilt,brass);
        };
        put('archInlay',ax,12,Z,1,1,1.26,0x31575c,8,yaw);
        for(const [name,dz,c,m] of [['arcWest',1.156,gilt,brass],['arcEast',1.15,copper,brass],
          ['arcStem',1.336,gilt,brass],['arcFiligree',1.321,deep,8]])
          put(name,ax,12,Z,1,1,dz,c,m,yaw);
        for(const q of sides){
          const front=q>0?0:PI;
          for(let i=0;i<9;i++){
            const t=(i+.5)/9,[u,h]=bridgeCurve(t);
            const a=.688+1.723*t,px=ax+s*u,py=12+h;
            put('tablet',px,py,Z+q*1.315,.848,.848,.187,bronze,brass,0,PI/4-s*a);
            pin(px,py,Z+q*1.478,.719,q);
            for(const side of sides){
              const [bx,by]=bridgeCurve(t+.039*side);
              put('bead',ax+s*bx,12+by,Z+q*1.358,.157,.155,.118,gilt,brass);
            }
          }
          for(const h of [3.22,4.468,18.776,19.133,20.791,21.236]){
            const w=h<5?4.45:h<20?6.74:7.74;
            put('filet',X,h,Z+q*(h<5?2.415:h<20?2.66:3.345),w,.132,.228,gilt,brass);
          }
          put('brocade',X,3.027,Z+q*2.391,4.027,.863,1,deep,8,front);
          put('brocade',X,4.253,Z+q*1.971,3.391,.617,1,deep,13,front);
          put('brocade',X,18.875,Z+q*2.621,6.277,.409,1,oak,8,front);
          for(let k=-2;k<=2;k++){
            const px=X+1.327*k;
            put('filet',px,20,Z+q*2.53,.208,1.8,.245,bronze,brass);
            for(let i=0;i<3;i++){
              put('filet',px,20.477+i*.236,Z+q*(2.651+i*.392),.421+i*.147,.214,
                1.787+i*.371,i%2?verdigris:oak,wood);
            }
            for(const u of sides)
              beam(px,19.893,Z+q*2.48,px+u*.54,20.911,Z+q*3.741,.196,copper,brass);
            put('socket',px,20.848,Z+q*4.692,.371,.312,.371,gilt,brass,0,0,q*turn);
          }
          for(let i=0;i<26;i++){
            const u=(i+.5)/13-1,dy=21.302+1.216*Math.abs(u)**5;
            const px=X+5.3*u;
            beam(X+u*3.589,20.841,Z+q*2.89,px,dy-.116,Z+q*5.047,.224,oak,wood);
            put('socket',px,dy,Z+q*5.063,.394,.247,.394,copper,brass,0,0,q*turn);
          }
          for(const t of sides){
            const p=(f,h)=>[X+t*(3.07+2.23*f),21.3+3.8*((1-f)**2+.32*f**3)+h,Z+q*5*f];
            for(let j=0;j<9;j++){
              beam(...p(j/9,.03),...p((j+1)/9,.03),.27,deep,brass);
              beam(...p(j/9,.197),...p((j+1)/9,.197),.085,gilt,brass);
            }
            put('finBlade',...p(1,.08),.592,1.09,.78,copper,brass,Math.atan2(t,q),0,.37);
          }
        }
        for(const [cy,rx,k] of [[7.531,PI,-1],[16.168,0,1]]){
          const center=x+s*9.48;
          put('curlFiligree',center,cy,Z,1,1,.882,0x264550,11,yaw,0,rx);
          for(const name of ['curlEast','curlWest'])
            put(name,center,cy,Z,1,1,.828,gilt,brass,yaw,0,rx);
          const [tx,ty]=bridgeScroll(1),px=center+tx*s,py=cy+ty*k;
          put('shaft',px,py,Z,1.618,1.701,1.618,deep,brass,0,0,turn);
          for(const q of sides){
            pin(px,py,Z+q*.959,1.392,q);
            for(let j=0;j<12;j++){
              const t=j*PI/6;
              put('bead',px+.731*sin(t),py+.731*cos(t),Z+q*.879,.079,.079,.067,copper,brass);
            }
          }
        }
        // A spindle inside a pierced bronze cage. Turned end pieces
        // retain the softened shoulders at walking distance.
        put('shaft',X,14.728,Z,.082,2.866,.082,gilt,brass);
        for(let i=0;i<5;i++)put('bead',X,13.863+i*.316,Z,.139,.208,.135,copper,brass);
        put('sfNacre',X,11.862,Z,1.018,1.761,1.018,0x49b9c7,23);
        for(const q of sides){
          put('collar',X,11.86+q*.786,Z,.993,.334,.993,copper,brass);
          put('finial',X,11.86+q*1.231,Z,.719,.856,.719,gilt,brass,0,0,q>0?0:PI);
        }
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          const curve=t=>{
            const r=.41+.233*sin(t*PI);
            return [X+r*sin(a),11.044+t*1.631,Z+r*cos(a)];
          };
          for(let k=0;k<5;k++)beam(...curve(k/5),...curve((k+1)/5),.061,gilt,brass);
          put('bead',...curve(.5),.129,.136,.126,bronze,brass);
        }
        d.halo(X,11.861,Z,3.42,0x2cbac7);
      });
    }
  }

  function approach(){
    const post=16.39/2-.29;
    work.deck(x,-131,x,-215,16.39,2.27,ink,false);
    work.deck(x,-284,x,-310,14.3,2.27,ink);
    for(const s of sides){
      const X=x+s*post;
      work.box(x+s*5.93,2.316,-173,.55,.103,84,deep,brass);
      work.box(x+s*5.93,2.374,-173,.107,.043,84,0x357e87,1);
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
        // Slabs are laid between a pair of brass drains, with a worn
        // circular paving stone where the chains of the gate cross.
        box(x,2.281,start-14,8.113,.03,27.998,0x847d79,16);
        for(const s of sides){
          for(const [u,w,col] of [[3.663,.037,bronze],[3.844,.078,copper],[4.003,.041,deep]])
            box(x+s*u,2.298,start-14,w,.026,28,col,brass);
          for(let j=0;j<8;j++){
            const pz=start-1.75-3.5*j;
            put('brocade',x+s*4.767,2.323,pz,1.217,3.362,1,0x8c8077,11,0,0,-turn);
            put('filet',x+s*4.769,2.325,pz,.583,.034,.583,deep,brass,PI/4);
            put('petalDisc',x+s*4.769,2.354,pz,.517,.518,1,bronze,7,0,0,-turn);
          }
          // The carved skirt drops below the railing and breaks up
          // the long reflection cast by the otherwise straight deck.
          const outside=x+s*8.202;
          for(const [y,w,c] of [[1.11,.194,iron],[1.395,.121,copper],[2.032,.184,deep],[2.231,.124,gilt]])
            put('filet',outside,y,start-14,.213,w,28,c,brass);
          for(let j=0;j<14;j++){
            const pz=start-1-j*2;
            put('tablet',outside,1.711,pz,.11,.524,1.973,deep,brass);
            put('brocade',outside+s*.067,1.711,pz,1.864,.403,1,iron,13,s*turn);
            put('filet',outside+s*.074,1.677,pz+.952,.187,.891,.131,copper,brass);
          }
        }
        const cz=start-14;
        put('moonBack',x,2.301,cz,5.707,.022,5.707,0x64595a,stone);
        put('petalDisc',x,2.329,cz,5.435,5.435,1,0x96887b,17,0,0,-turn);
        for(const [r,col] of [[1.907,bronze],[2.382,iron],[2.57,copper],[2.79,gilt]])
          put('wire',x,2.332,cz,r*2,r*2,2.38,col,brass,0,0,turn);
        for(let j=0;j<32;j++){
          const a=j*PI/16;
          put('filet',x+2.48*sin(a),2.334,cz+2.48*cos(a),.128,.021,.122,copper,brass,a+PI/4);
        }
        for(const s of sides){
          const X=x+s*post;
          for(const [off,w,y,h,c] of [[5.58,.09,2.31,.072,gilt],[6.28,.09,2.31,.072,gilt],
            [7.43,.19,2.34,.14,bronze],[7.9,.29,2.64,.09,copper],[7.9,.08,3.29,.13,gilt]])
            box(x+s*off,y,start-14,w,h,28,c,brass);
          for(let i=0;i<16;i++){
            const Z=start-(i+.5)*1.75;
            box(x+s*4.73,2.287,Z,1.35,.042,1.715,i%3?0x625b5b:0x615e61,stone);
            box(x+s*6.84,2.292,Z,.89,.048,1.715,iron,stone);
            put('filet',x+s*6.84,2.327,Z,.337,.05,.337,copper,brass,PI/4);
            put('bead',x+s*6.84,2.361,Z,.134,.057,.144,iron,brass);
          }
          for(let i=0;i<(run===2?9:8);i++){
            const Z=start-i*3.5;
            if(i%4)box(X,3.13,Z,.29,1.23,.29,deep,wood);
            for(const y of [2.71,3.58])box(X,y,Z,.56,.18,.56,copper,brass);
            if(i%8){
              box(X,3.78,Z,.48,.12,.48,gilt,brass);
              put('collar',X,3.886,Z,.444,.161,.444,bronze,brass);
              put('finial',X,4.179,Z,.392,.612,.392,copper,brass);
              for(const q of sides){
                put('tablet',X,3.156,Z+q*.182,.183,.649,.108,bronze,brass);
                put('bead',X,3.376,Z+q*.245,.081,.084,.057,gilt,brass);
              }
            }else{
              const lift=i===8?2.25:0;
              cityLampFrame(detail,X,5.204+lift,Z);
              put('finial',X,6.94+lift,Z,.435,.774,.435,gilt,brass);
              put('tablet',X,4.034+lift,Z,.66,.203,.66,copper,brass);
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
            put('socket',X,3,mid,.412,.29,.412,verdigris,brass,s*turn,0,-turn);
            put('petalDisc',X-.163*s,3,mid,.241,.242,1,iron,7,-s*turn);
            for(const y of [2.827,3.467])box(X,y,mid,.098,.073,3.326,bronze,brass);
          }
          for(const Z of [-133,-160,-191,-207]){
            if(Z>start||Z<=start-28)continue;
            const px=x+s*17;
            for(const [y,r,h,c,m] of [[1.8,2.55,.34,rock,stone],[2.16,1.59,.51,iron,stone],
              [2.54,1.16,.28,copper,brass],[3.63,.54,1.94,slate,stone],
              [4.64,.84,.33,bronze,brass],[5.07,.96,.22,gilt,brass]])
              disc(px,y,Z,r,h,c,m);
            cityLampFrame(detail,px,5.83,Z);
            put('finial',px,8.256,Z,.654,1.048,.654,gilt,brass);
            for(const y of [2.841,4.321])
              put('collar',px,y,Z,1.251,.243,1.251,copper,brass);
            for(let i=0;i<8;i++){
              const a=i*PI/4;
              put('lotusBlade',px+.464*sin(a),4.198,Z+.464*cos(a),.448,.958,.636,copper,brass,a,0,.554);
              put('brocade',px+.551*sin(a),3.571,Z+.551*cos(a),.401,1.237,1,deep,14,a);
            }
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
      for(const s of sides)
        work.level(x+4.841*s,2.49,Z,5.138,.11+(i+1)*.26,depth+.018,i%5===4?0x968079:0x826e73,stone);
    }
    const y=4.61,Z=front-run/2;
    work.box(x,y-.297,Z,4.763,.574,length+.13,0x898389,stone,0,0,grade);
    work.box(x,y,Z,4.27,.313,length+.13,0xc9bdab,stone,0,0,grade);
    for(const s of sides){
      work.box(x+s*2.22,y,Z,.34,.423,length+.2,0xe0ccb3,stone,0,0,grade);
      work.box(x+s*7.39,y+.24,Z,.71,.83,length+.5,slate,stone,0,0,grade);
    }
    work.near(x,Z,detail=>{
      const {box,put,beam}=detail;
      const relief=(u,v,d)=>[x+u,y-v*sin(grade)+d*cos(grade),Z+v*cos(grade)+d*sin(grade)];
      const ivory=0xc9b59f,ash=0x998985;
      // Three flights, with a lowered rain groove below the nose of
      // every step. Joints alternate instead of running up all the stairs.
      for(let i=0;i<15;i++){
        const height=2.60+(i+1)*.26,depth=i%5===4?.96:.56;
        const edge=front-.56*i-.40*Math.floor(i/5);
        for(const s of sides){
          const cx=x+4.761*s;
          put('filet',cx,height-.031,edge+.013,4.786,.091,.148,i%5===4?ivory:ash,stone);
          box(cx,height-.121,edge+.018,4.713,.027,.033,0x544654,stone);
          const pitch=4.786/(i%2===0?3:4);
          for(let j=0;j<(i%2===0?3:4);j++)
            put('filet',x+s*(2.374+pitch*(j+.5)),height,edge-depth*.5,pitch-.022,.062,
              depth-.01,(i+j)%3?0xb6aa9e:0xa79c95,stone);
        }
      }
      for(let k=0;k<3;k++){
        const v=(k-1)*length/3;
        put('tablet',...relief(0,v,.165),3.987,.069,length/3-.054,0xd8ccbb,stone,0,0,grade);
        put('brocade',...relief(0,v,.206),3.159,3.159,1,0xbdae96,17,0,0,grade-turn);
        for(const r of [1.144,1.469]){
          put('wire',...relief(0,v,.214),r*2,r*2,2.63,k===1?copper:ash,stone,0,0,grade-turn);
        }
        for(let j=0;j<12;j++){
          const a=j*PI/6;
          put('bead',...relief(1.275*sin(a),v-1.275*cos(a),.225),.079,.067,.079,ivory,stone);
        }
        for(const s of sides)for(const q of sides){
          const stem=f=>relief(s*(1.677-.563*f),v+q*(1.174+.358*Math.sin(f*1.71)),.22);
          for(let j=0;j<5;j++)beam(...stem(j/5),...stem((j+1)/5),.066,ivory,stone);
          put('filet',...relief(1.636*s,v+q*1.469,.227),.164,.048,.164,ash,stone,PI/4,0,grade);
        }
      }
      for(const s of sides){
        for(const [u,h,w,c] of [[1.916,.211,.065,ash],[2.27,.246,.071,copper],
          [7.4,.682,.49,ivory],[7.4,.741,.211,copper]])
          put('filet',...relief(s*u,0,h),w,.075,length,c,c===ivory?stone:brass,0,0,grade);
        for(let i=0;i<10;i++){
          const v=(i-4.5)*1.027;
          put('tablet',...relief(s*7.387,v,.982),.242,.479,.893,ash,stone,0,0,grade);
          put('brocade',...relief(s*7.253,v,.972),.883,.423,1,ivory,8,-s*turn,-s*grade);
        }
        for(const h of [1.276,1.872,1.964])
          put('filet',...relief(s*7.392,0,h),h>1.9?.171:.301,.11,length,
            h>1.9?gilt:bronze,brass,0,0,grade);
        for(let i=0;i<=12;i++){
          const v=4.874-i*.8123;
          const [px,py,pz]=relief(7.39*s,v,1.137);
          if(i%4){
            box(px,py+.293,pz,.149,1.18,.149,bronze,brass);
            for(const h of [.048,.511])put('collar',px,py+h,pz,.251,.117,.251,copper,brass);
          }else{
            put('tablet',px,py,pz,.723,2.061,.723,ash,stone);
            for(const [h,w,c,m] of [[-.629,.879,iron,stone],[-.431,.882,copper,brass],
              [.754,.914,iron,stone],[.917,1.015,copper,brass],[1.082,.771,ivory,stone]])
              put('filet',px,py+h,pz,w,.166,w,c,m);
            put('finial',px,py+1.577,pz,.581,.848,.581,gilt,brass);
            put('brocade',px,py+.176,pz+.365,.516,.942,1,bronze,14);
          }
        }
        const X=x+10.63*s;
        for(const [h,w,c,m] of [[2.582,7.992,ash,stone],[2.89,7.744,iron,stone],
          [5.461,7.546,iron,stone],[5.732,7.675,ivory,stone],[6.244,7.865,copper,brass]])
          put('filet',X,h,-215.173,w,.189,.397,c,m);
        for(const u of [-2.777,0,2.777]){
          const a=X+u;
          put('tablet',a,4.212,-215.101,.584,2.744,.443,ash,stone);
          put('brocade',a,4.333,-214.872,.356,2.008,1,bronze,14);
          for(const h of [3.174,5.236])put('filet',a,h,-215.049,.78,.293,.736,iron,stone);
        }
        for(const u of [-1.365,1.365]){
          put('tablet',X+u,4.154,-215.106,2.122,2.156,.262,ivory,stone);
          put('brocade',X+u,4.154,-214.957,2.123,2.136,1,ivory,17);
        }
        // Lamps on the upper landing, below the pivots of the door.
        for(const n of [-1,1]){
          const X=x+s*(n===1?4.08:5.773),Z=n===1?-219.887:-211.728;
          const foot=n===1?6.535:3.177;
          const h=n===1?2.17:1.12;
          put('socket',X,foot+.242,Z,.892,.477,.892,iron,stone);
          box(X,foot+h*.56,Z,.283,h,.283,bronze,brass);
          put('pole',X,foot+h+.368,Z,.614,.981,.614,0xffcc87,5);
          for(const k of sides)put('collar',X,foot+h+.37+k*.52,Z,.749,.132,.749,gilt,brass);
          put('finial',X,foot+h+1.214,Z,.418,.461,.418,copper,brass);
          for(let i=0;i<6;i++){
            const a=i*PI/3;
            box(X+.313*sin(a),foot+h+.396,Z+.313*cos(a),.047,1.064,.047,deep,brass,a);
          }
          detail.halo(X,foot+h+.361,Z,4.081,0xff9832);
        }
      }
    });
  }

  function moonGate(){
    const Y=12.339,Z=-222.82,ivory=0xe4d9c1,shell=0x90afb8,shadow=0x28303e;
    const polar=(r,a,v)=>[x+r*sin(a),Y+r*cos(a),Z+v];
    const chalk=0xd0c5b1;
    // An inset stone wall, a dark outer race and a glazed blue recess
    // behind the petals. Each circular casting sits on a separate step.
    yuhengWall(work,face(0),0,17.388,6.4185,19.1895,24.999,3.261,chalk,stone,yuhengDoors.south);
    for(const [r,v,h,c,m] of [[5.798,.523,.32,bronze,brass],[5.58,.717,.14,iron,brass],
      [5.203,.811,.155,copper,brass],[4.99,.922,.192,deep,wood],
      [4.61,1.049,.136,0x40697e,brass],[1.42,1.67,.527,deep,brass],
      [1.21,1.975,.182,copper,brass],[.96,2.117,.179,verdigris,brass]])
      work.put('moonBack',x,Y,Z+v,2*r,h,2*r,c,m,0,0,turn);
    for(const [r,v,w,c] of [[5.683,.701,4.9,gilt],[5.314,.846,4.2,bronze],
      [5.041,.989,4.6,gilt],[4.78,1.12,3.2,verdigris],[1.293,2.045,2.1,gilt]])
      work.ring(x,Y,Z+v,r,c,brass,0,w);
    // The smaller awning nests under the main eave.
    work.put('roof',x,19.083,Z+.331,21.44,1.287,10.348,0x245863,3);
    work.box(x,18.75,Z+1.13,18.67,.527,5.78,oak,wood);
    work.box(x,18.414,Z+1.342,18.93,.148,5.93,copper,brass);
    for(const s of sides){
      const px=x+8.128*s;
      work.put('shaft',px,12.592,Z+.871,.876,12.364,.876,0x652525,wood);
      for(const [py,w,h,c,m] of [[6.908,1.755,.891,slate,stone],[7.597,1.364,.548,ivory,stone],
        [7.981,1.277,.218,copper,brass],[17.723,1.307,.583,deep,brass],
        [18.12,1.794,.32,bronze,brass]])
        work.put('tablet',px,py,Z+.925,w,h,w,c,m);
      const X=x+10.63*s;
      for(const [h,w,d,c,m] of [[6.904,4.13,.632,chalk,stone],[7.429,3.723,.417,iron,stone],
        [7.772,3.871,.284,copper,brass],[8.369,2.714,.912,deep,brass],
        [8.932,2.968,.247,gilt,brass],[9.358,3.683,.633,bronze,brass]])
        work.put('octBase',X,h,-218.44,w,d,w,c,m);
      work.put('finial',X,10.826,-218.44,1.962,2.68,1.962,0x8de9ee,23);
    }
    work.near(x,Z,d=>{
      const {put,beam,box}=d;
      put('gateRim',x,Y,Z+1.912,3.601,.127,3.601,copper,brass,0,0,turn);
      function band(r,v,w,c,m=brass,depth=.17){
        put('milled',x,Y,Z+v,r*2,r*2,depth/.034,c,m);
        if(w)put('wire',x,Y,Z+v+.627*depth,r*2-w,r*2-w,3,copper,brass);
      }
      for(const [r,v,w,c,m] of [[5.861,.541,.068,iron],[5.463,.856,.249,copper],
        [4.963,1.146,.148,0x3e2e30],[4.764,1.308,.298,bronze],
        [4.497,1.315,.12,gilt],[1.623,1.943,.057,bronze],[1.347,2.149,.072,gilt],
        [1.04,2.268,.189,bronze]])band(r,v,w,c,m);
      for(let j=0;j<64;j++){
        const a=j*PI/32;
        put('tablet',...polar(5.338,a,.935),.443,.376,.074,j%2?deep:iron,brass,0,-a);
        put('bead',...polar(5.339,a,.994),.103,.105,.074,gilt,brass);
        if(j%2===0){
          put('filet',...polar(4.883,a,1.174),.145,.26,.152,copper,brass,0,-a);
          put('socket',...polar(4.873,a,1.348),.173,.13,.173,gilt,brass,0,0,turn);
        }
      }
      // A swept petal terminates in a hinge. Ribs use the same polar
      // coordinates as the shell to follow its camber all the way in.
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        const leaf=(u,t,dz=0)=>{
          const [radius,angle,depth]=irisPoint(u,t);
          return polar(radius,a+angle,1.232+depth+dz);
        };
        put('irisLeaf',x,Y,Z+1.232,1,1,1,j%2?0x437f7d:0x55758d,14,0,-a);
        for(const u of [.041,.883,.974]){
          for(let k=0;k<15;k++){
            const t=k/15,side=u>.95;
            beam(...leaf(u,t,.036),...leaf(u,(k+1)/15,.036),
              side?.131:u<.1?.064:.048,side?copper:gilt,brass);
          }
        }
        for(let k=0;k<9;k++)beam(...leaf(k/9,.993,.023),...leaf((k+1)/9,.993,.023),.096,copper,brass);
        const pin=leaf(.496,.88,.134);
        put('collar',...pin,.669,.257,.669,bronze,brass,0,0,turn);
        put('petalDisc',pin[0],pin[1],pin[2]+.143,.538,.538,1,deep,7,0,-a);
        put('bead',pin[0],pin[1],pin[2]+.19,.173,.159,.11,pale,brass);
        for(let k=1;k<=5;k++)
          put('bead',...leaf(.766,.13+k*.113,.042),.084,.092,.068,gilt,brass);
        // Outboard pivoting arms form a second, counter-wound iris.
        const tip=polar(5.108,a+.07,1.614),hinge=polar(4.151,a+.437,1.741);
        const joint=polar(3.798,a+.958,1.821);
        beam(...tip,...hinge,.176,gilt,brass);
        beam(...hinge,...joint,.164,copper,brass);
        beam(...joint,...polar(3.87,a+1.15,1.79),.112,gilt,brass);
        for(const p of [tip,hinge,joint]){
          put('socket',...p,.373,.286,.373,gilt,brass,0,0,turn);
          put('bead',p[0],p[1],p[2]+.161,.147,.152,.107,deep,brass);
        }
        for(const [r,v,c] of [[2.256,1.971,copper],[4.294,1.963,0x448e8d]]){
          const step=PI/4;
          beam(...polar(r,a,v),...polar(r,a+step,v),.086,c,brass);
        }
      }
      for(let i=0;i<16;i++){
        const a=i*PI/8;
        put('tablet',...polar(1.171,a,2.148),.212,.342,.193,gilt,brass,0,PI/4-a);
        put('bead',...polar(1.176,a,2.268),.122,.122,.091,deep,brass);
      }
      put('petalDisc',x,Y,Z+2.23,1.909,1.909,1,deep,12);
      put('lip',x,Y,Z+2.348,1.009,1.009,1.714,gilt,brass);
      put('sfNacre',x,Y,Z+2.329,.923,.921,.363,0x60d2bd,23);
      d.halo(x,Y,Z+2.451,3.581,0x3bd3c8);

      for(const s of sides){
        const px=x+8.128*s;
        for(const h of [7.921,8.19,8.541,16.753,17.313,17.554,18.233]){
          put('collar',px,h,Z+.87,1.055,.142,1.055,h>9?copper:gilt,brass);
        }
        for(const v of [-.29,.29]){
          beam(px+v,8.366,Z+1.214,px+v,17.313,Z+1.214,.055,gilt,brass);
        }
        // The upper spandrels flank the mechanism. The lower scrolls
        // turn inwards above the new openings, clear of the jambs.
        for(const q of sides){
          const mark=(u,v,out=.496)=>q>0?[x+s*(7.513-u),Y+5.807-v,Z+out]:
            [x+s*(7.513-.447*u),9.618+.623*v,Z+out];
          for(const [dy,thick,col] of [[0,.17,bronze],[.214,.073,gilt]]){
            beam(...mark(.02,dy),...mark(3.437,dy),thick,col,brass);
            beam(...mark(.02,dy),...mark(.02,3.042),thick,col,brass);
          }
          const w=q>0?1.624:.784;
          put('petalDisc',...mark(1.214,1.123,.516),w,w,1,0x614636,7);
          put('socket',...mark(1.214,1.123,.573),.29,.193,.29,gilt,brass,0,0,turn);
          for(const j of [0,1]){
            const scroll=t=>{
              const a=t*PI*1.963,r=.816-.689*t;
              const u=r*cos(a),v=r*sin(a);
              return j?mark(1.879+v,.976+u,.526):mark(.986+u,1.996+v,.526);
            };
            for(let k=0;k<15;k++)beam(...scroll(k/15),...scroll((k+1)/15),.094,bronze,brass);
          }
        }
        for(let j=0;j<4;j++){
          const h=17.746+j*.311;
          put('filet',px,h,Z+1.3+j*.421,1.19+j*.404,.288,1.026+j*.814,
            j%2?verdigris:oak,wood);
          for(const k of sides)
            put('tablet',px+k*(.513+j*.193),h+.151,Z+1.68+j*.41,.381,.36,.624,bronze,brass);
        }
        beam(px,16.29,Z+1.12,px,18.674,Z+4.63,.295,deep,wood);
        beam(px,16.497,Z+1.11,px,18.665,Z+4.21,.106,gilt,brass);
        // Caged lanterns tucked under the awning light the carved corners.
        const lx=x+s*6.764,lz=Z+3.333;
        box(lx,17.961,lz,.064,1.628,.064,gilt,brass);
        put('pole',lx,16.475,lz,.948,1.547,.948,0xffc67c,5);
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          put('filet',lx+.471*sin(a),16.466,lz+.471*cos(a),.051,1.569,.057,bronze,brass,a);
        }
        for(const q of sides)put('collar',lx,16.456+q*.818,lz,1.078,.227,1.078,copper,brass);
        put('finial',lx,15.129,lz,.243,.664,.243,gilt,brass,0,0,PI);
        d.halo(lx,16.46,lz,4.755,0xec8737);
        const X=x+10.63*s,cz=-218.44;
        for(const [h,r,w,col] of [[7.186,1.91,.171,gilt],[7.618,2.04,.107,bronze],
          [8.114,1.37,.102,gilt],[8.656,1.494,.113,gilt],[9.32,1.857,.171,copper],
          [9.663,2.12,.178,gilt],[9.828,1.714,.101,deep]])
          put('milled',X,h,cz,2*r,2*r,w/.034,col,brass,0,0,turn);
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          put('brocade',X+1.265*sin(a),8.391,cz+1.265*cos(a),1.026,.787,1,deep,8,a);
          put('filet',X+1.489*sin(a+PI/8),8.395,cz+1.489*cos(a+PI/8),
            .149,.856,.189,copper,brass,a+PI/8);
        }
        // Three whorls grow from one socket. Thinner ribs pick out the
        // edge of every leaf without using an outline pass.
        for(const [count,r,h,w,lean,slant,offset,surface] of [
          [12,1.32,1.657,1.199,1.591,1.077,.5,0xa47641],
          [10,1.104,2.287,1.331,1.14,.531,0,0xd3b269],
          [8,.679,2.53,1.078,.749,.201,.5,0xf2d284]
        ])for(let i=0;i<count;i++){
          const a=(i+offset)*2*PI/count,px=X+r*sin(a),pz=cz+r*cos(a);
          const py=9.546+(.5-offset)*.133;
          put('lotusBlade',px,py,pz,w,h,lean,surface,brass,a,0,slant);
          put('lotusBlade',px+.043*sin(a),py+.02,pz+.043*cos(a),w*.723,h*.946,lean*.924,
            i%2?0x397d81:deep,14,a,0,slant);
          const vein=t=>{
            const bow=(1.06*t*t-.24*t-.205*sin(PI*t))*lean;
            const rise=h*t*cos(slant)-bow*sin(slant),out=h*t*sin(slant)+bow*cos(slant);
            return [px+out*sin(a),py+rise+.036,pz+out*cos(a)];
          };
          for(let k=0;k<5;k++)beam(...vein(k/5),...vein((k+1)/5),.051,pale,brass);
          put('bead',...vein(1),.133,.117,.133,gilt,brass);
        }
        for(let j=0;j<7;j++){
          const a=j*2*PI/7;
          put('lotusBlade',X+.382*sin(a),10.398,cz+.382*cos(a),.679,1.947,.496,
            j%2?shell:ivory,22,a,0,.132);
        }
        d.halo(X,11.72,cz,5.361,0x39cabf);
        for(const q of sides){
          d.put('pole',X+q*1.098,9.803,cz+1.152,.467,.341,.467,0xf7bd63,5);
        }
      }
      // Bracket ends and individual antefixes follow the curved fascia.
      const lip=u=>19.083+.413*Math.abs(u)**5;
      for(let j=0;j<50;j++){
        const u=(j+.5)/25-1,X=x+10.72*u;
        const dy=lip(u);
        put('filet',X,dy-.148,Z+5.478,.39,.299,.283,j%2?deep:verdigris,wood);
        put('socket',X,dy+.017,Z+5.592,.341,.288,.341,bronze,brass,0,0,turn);
        put('petalDisc',X,dy+.017,Z+5.742,.232,.232,1,copper,7);
        beam(X,dy-.207,Z+5.439,x+u*8.667,18.769,Z+3.23,.213,oak,wood);
      }
      for(const s of sides){
        const hip=t=>[x+s*(6.218+4.502*t),19.214+1.287*((1-t)**2+.32*t**3),Z+.331+5.174*t];
        for(let j=0;j<10;j++)beam(...hip(j*.1),...hip((j+1)*.1),.276,verdigris,brass);
        put('finBlade',...hip(1),.852,1.21,1.552,copper,brass,s*.841,0,.25);
        for(let i=0;i<7;i++){
          const u=s*(3.316+i*.872);
          put('tablet',x+u,18.685,Z+4.381,.652,.388,.713,bronze,brass);
          put('petalDisc',x+u,18.685,Z+4.746,.319,.319,1,deep,7);
        }
      }
      put('tablet',x,18.287,Z+5.443,5.963,1.786,.377,copper,brass);
      put('brocade',x,18.287,Z+5.639,5.745,1.62,1,ink,19);
      for(const s of sides)
        put('filet',x+s*2.772,18.289,Z+5.284,.717,2.025,.342,deep,brass,0,s*.172);
    });
  }

  // Follow the actual ten-sided stone drums. A single run occupies the
  // tangent between its two vertices. Leave both bridge landings open.
  function embankment(){
    function faceAt(i,r,d,phase=0,offset=0){
      const pt=k=>[x+r*sin(phase+k*PI/5),z+offset+d*cos(phase+k*PI/5)];
      const [ax,az]=pt(i),[bx,bz]=pt(i+1);
      return work.span(ax,az,bx,bz);
    }
    for(let i=0;i<10;i++){
      const outside=faceAt(i,39,39),[px,,pz]=outside.at(outside.L*.5,0);
      work.near(px,pz,d=>{
        const {put,box}=d;
        function ashlar(line,y,h,course){
          const {L,at,a}=line,n=Math.ceil(L/3.17),gap=L/n;
          const shift=course%2?.5:0;
          for(let j=0;j<n+shift;j++){
            const l=Math.max(0,(j-shift)*gap),r=Math.min(L,(j+1-shift)*gap);
            const c=[0x826f69,0x76676a,0x7a7072,0x918082][(i+j*7+course)%4];
            put('filet',...at((l+r)*.5,y,.038),r-l-.03,h-.023,.273,c,stone,a);
          }
        }
        function course(line,y,height,width,col,m=stone){
          put('filet',...line.at(line.L*.5,y,.132),line.L+.171,height,width,col,m,line.a);
        }
        for(let k=0;k<3;k++)ashlar(outside,.408+k*.647,.644,k);
        for(const [h,H,w,c] of [[.168,.313,.642,iron],[2.061,.206,.524,slate],[2.362,.328,.716,rock]])
          course(outside,h,H,w,c);
        const ledge=faceAt(i,36,33,PI/10,-2.8),cap=faceAt(i,33,32,PI/10,-4);
        for(let k=0;k<2;k++)ashlar(ledge,3.074+k*.771,.751,k);
        for(const [h,H,w,col] of [[2.658,.214,.555,slate],[4.313,.193,.391,iron],[4.462,.161,.571,copper]])
          course(ledge,h,H,w,col);
        for(const [h,H,w,col] of [[4.693,.417,.593,iron],[5.003,.122,.644,copper],
          [5.874,.233,.534,slate],[6.156,.324,.734,0xa99485],[6.423,.181,.872,0xc59555]])
          course(cap,h,H,w,col);
        for(let j=0;j<7;j++)put('brocade',...cap.at((j+.5)*cap.L/7,5.461,.084),
          cap.L/7-.137,.721,1,iron,13,cap.a);
        for(const line of [outside,ledge,cap]){
          const {a,at,L}=line;
          const y=line===outside?2.51:line===ledge?4.542:6.488;
          const start=line===outside?.294:.153;
          const segments=Math.ceil(L/3.051),pitch=L/segments;
          const open=t=>{
            const [X,,Z]=at(t,y);
            if(Z>z+20)return Math.abs(X-x)<(line===outside?9.051:15.471);
            return Z<z-25&&Math.abs(X-x)<8.064;
          };
          for(let j=0;j<segments;j++){
            const u=j*pitch;
            if(open(u)||open(u+pitch))continue;
            const where=(f,h)=>at(u+pitch*f,y+h,start);
            for(const [h,w,c,m] of [[.14,.321,rock,stone],[.488,.116,bronze,brass],
              [1.216,.137,oak,wood],[1.319,.069,copper,brass]])
              put('filet',...where(.5,h),pitch+.14,w,.212,c,m,a);
            for(const f of [0,.5]){
              box(...where(f,.771),.224,1.476,.222,iron,wood,a);
              put('collar',...where(f,1.409),.337,.198,.337,copper,brass);
              put('finial',...where(f,1.65),.246,.345,.246,gilt,brass);
            }
            for(const f of [.25,.75]){
              put('filet',...where(f,.857),.478,.481,.093,bronze,brass,a,PI/4);
              put('filet',...where(f,.851),.327,.336,.119,slate,stone,a,PI/4);
            }
            if(j===segments-1||open(u+2*pitch))
              box(...where(1,.805),.229,1.493,.222,iron,wood,a);
          }
        }
        const {L,at,a}=outside;
        // A projecting scupper and a pair of small hammered collars at
        // each bevel catch a sharp horizontal reflection on the water.
        for(const t of [.23,.77]){
          put('tablet',...at(t*L,1.687,.219),.944,.538,.623,slate,stone,a);
          put('socket',...at(t*L,1.659,.576),.423,.318,.423,copper,brass,a,0,turn);
          put('shaft',...at(t*L,1.651,.755),.191,.127,.191,ink,stone,a,0,turn);
        }
      });
    }
  }

  function mainHall(){
    // Width, footing, eave, roof rise, half-bays, window centre, height, tint.
    const tiers=yuhengStoreys;
    // A corbelled collar carries the wide third storey above the
    // narrower waist. Its lower struts emerge from the preceding roof.
    for(const [w,y,h,c,m] of [[39.8,27,2.28,deep,wood],[46.5,28.78,.74,oak,wood],
      [51.7,29.24,.54,bronze,brass],[56.12,29.69,.56,iron,wood],[56.32,30.23,.17,gilt,brass]])
      yuhengSlab(work,x,z,w,y,h,c,m);
    tiers.forEach(([w,base,top,rise,n,wy,wh,tint],floor)=>{
      const r=w/2,pitch=r/n,eave=w*.69;
      if(floor)yuhengSlab(work,x,z,w,base,top-base,iron,wood);
      else{
        const thickness=r-22.08;
        for(const s of sides)work.level(x+s*(r-thickness/2),base,z,thickness,top-base,44.16,iron,wood);
        for(const a of [0,PI])yuhengWall(work,face(a),a,w,base,top,r-thickness/2,
          thickness,iron,wood,a?yuhengDoors.north:yuhengDoors.south);
      }
      yuhengSlab(work,x,z,w*1.155,top-.87,.86,oak,wood);
      yuhengSlab(work,x,z,w*1.19,top-.19,.28,bronze,brass);
      work.put('eastStair'+floor+'Lining',x,top,z,eave*2,rise,eave*2,0x162e42,3);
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
        if(floor===2){
          const d=27.68;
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
          // Start the concealed east hips at the edge of the well. The
          // cast crest and copper spline must follow the cut in the tiles.
          const {right,back,front}=yuhengWell;
          const clear=sideX<0?0:Math.min(((right+.24)/eave-.58)/.42,
            ((sideZ>0?front:-back)+.24)/eave);
          for(let j=0;j<5;j++){
            const start=Math.max(j/5,clear),end=(j+1)/5;
            if(start>=end)continue;
            beam(...hip(start,.11),...hip(end,.11),.37,verdigris,brass);
            beam(...hip(start,.32),...hip(end,.32),.107,gilt,brass);
          }
          const tip=hip(1,.18);
          beam(...tip,tip[0]+sideX*.81,tip[1]+1.41,tip[2]+sideZ*.81,.37,copper,brass);
          put('ember',tip[0]+sideX*.81,tip[1]+1.48,tip[2]+sideZ*.81,.44,1.02,.44,gilt,brass);
          const lampX=tip[0]-.91*sideX,lampZ=tip[2]-.91*sideZ;
          box(lampX,tip[1]-1.2,lampZ,.09,2.29,.09,copper,brass);
          put('pole',lampX,tip[1]-2.88,lampZ,1.06,1.58,1.06,amber,5);
          for(const q of sides)box(lampX,tip[1]-2.88+q*.81,lampZ,1.28,.21,1.28,copper,brass);
          put('finial',lampX,tip[1]-4.18,lampZ,.487,.993,.487,gilt,brass,0,0,PI);
          for(let i=0;i<6;i++){
            const a=i*PI/3;
            box(lampX+.543*sin(a),tip[1]-2.88,lampZ+.543*cos(a),.054,1.634,.053,copper,brass,a);
          }
          halo(lampX,tip[1]-2.88,lampZ,6,0xe36819);
          for(const q of sides){
            const side=(q>0?corner:corner+1)%4,a=side*turn,at=face(a);
            const portal=!floor&&!side;
            function member(u,y,v,width,height,depth,c,m=wood){
              box(...at(q*u,y,v),width,height,depth,c,m,a);
            }
            // Rafter tails track the exact upward sweep of the hip mesh.
            const trim=t=>at(q*eave*t,top+.32*rise*t**5-.04,eave+.071);
            const count=n*6;
            for(let j=0;j<count;j++){
              const t=(j+.5)/count,u=t*eave,h=top+.32*rise*t**5;
              beam(...at(q*u*.846,top-.64,r*1.13),...at(q*u,h-.21,eave-.13),.259,oak,wood);
              member(u,h-.19,eave+.091,.233,.24,.14,copper,brass);
              put('socket',...at(q*u,h-.032,eave+.164),.342,.218,.342,bronze,brass,a,0,turn);
              if(j%2)beam(...trim((j-1)/count),...trim((j+1)/count),.099,gilt,brass);
            }
            for(let j=0;j<n;j++){
              if(portal&&j<2)continue;
              const u=(j+.5)*pitch,post=(q>0?j:j+1)*pitch;
              member(u,wy-wh*.5+.09,r+.38,pitch-.34,.13,.16,gilt,brass);
              member(u,wy+wh*.26,r+.4,pitch-.31,.137,.21,deep);
              for(const d of sides)member(u+d*pitch*.175,wy,r+.38,.111,wh,.19,oak);
              member(u,wy+wh*.26,r+.49,.732,.734,.149,bronze,brass);
              put('petalDisc',...at(q*u,wy+wh*.26,r+.589),.621,.621,1,iron,7,a);
              put('bead',...at(q*u,wy+wh*.26,r+.616),.182,.18,.137,gilt,brass,a);
              const windowTop=wy+wh*.5;
              for(const t of sides){
                member(u+t*pitch*.329,wy,r+.373,.069,wh,.184,deep);
                member(u+t*pitch*.374,windowTop-.233,r+.424,.063,.54,.201,copper,brass);
                member(u+t*pitch*.31,windowTop-.441,r+.438,.681,.059,.189,bronze,brass);
              }
              member(u,windowTop-.085,r+.48,pitch-.271,.083,.217,copper,brass);
              if(floor!==1&&!(floor===0&&side===2&&j===0)){
                const panel=wy-wh*.5-base-.626;
                put('tablet',...at(q*u,base+.386+panel*.5,r+.118),pitch-.387,panel,.348,deep,wood,a);
                put('brocade',...at(q*u,base+.386+panel*.5,r+.301),pitch-.632,panel*.803,1,iron,8,a);
                for(const offset of [.312,panel+.425])
                  member(u,base+offset,r+.326,pitch-.251,.135,.214,copper,brass);
              }
              member(post,(base+top)/2,r+1.18,.17,top-base-1.01,.14,copper,brass);
              for(const y of [base+1.04,wy-wh*.5-.17,top-1.97])
                member(post,y,r+.67,1.11,.27,1.28,copper,brass);
              member(post,top-1.71,r+1.72,1.39,.49,2.41,deep);
              member(post,top-1.33,r+2.59,2.48,.44,2.39,verdigris);
              member(post,top-1.24,r+3.79,1.07,.28,.2,gilt,brass);
              put('brocade',...at(q*u,top-1.631,r+.821),pitch-.255,.395,1,iron,13,a);
              put('filet',...at(q*post,top-1.982,r+1.671),1.49,.263,1.521,bronze,brass,a);
              put('socket',...at(q*post,top-2.196,r+1.506),.678,.367,.678,gilt,brass,a,0,turn);
              for(const d of sides){
                beam(...at(q*post,top-2.86,r+1.07),...at(q*post+d*1.14,top-1.39,r+3.62),.29,bronze,brass);
              }
              beam(...at(q*post,top-1.56,r+2.84),...at(q*post*1.09,top-.26,eave-.47),.49,oak,wood);
              if(floor===1){
                const v=post*1.23;
                beam(...at(q*post,27.67,r+.53),...at(q*v,29.85,27.25),.61,deep,brass);
                beam(...at(q*post,28.02,r+.64),...at(q*v,30.03,27.6),.16,gilt,brass);
              }
              if(floor===2){
                const d=27.68;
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

  approach();
  island();
  embankment();
  mainHall();
  // The inlaid landing, two side aisles and stair are on the same datum
  // as the street. Only the reflecting pool has its own water level.
  work.interior([x-21.98,6.61,z-21.98],[x+21.98,19.65,z+21.98],
    inside=>shangfangHall(inside,x,z,face),shangfangPool);
  moonGate();
  yuhengThresholds(work,x,z,face);
  yuhengNorthWalk(work,x,z);
  yuhengAscent(work,x,z);
  buildKiteTower(work,x,z,face);

  const rand=work.random(7523),forest=[0x263e44,0x203240,0x305453,0x263849];
  // The two wings now face each other between the receiving courts.
  // Their old footprints belong to the western observatory and east hall.
  for(const X of [434,471]){
    work.building(X,0,-337,22,20,3,0,tile,iron,0xaeecf1,5.32);
    work.copse(rand,X-10,-377,X+10,-373,12,10,forest);
    const bank=X<x?371:531;
    work.copse(rand,bank-3,-302,bank+3,-279,8,8,forest);
  }
  for(const X of [434,471])work.building(X,0,-360,22,20,2,0,jade,wine,amber);
  work.gallery(442,-337,463,-337,0,7.12,jade);
}
