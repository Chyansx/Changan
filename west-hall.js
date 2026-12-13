// The central flight leads to a cross-platform, with the tram line kept
// entirely behind the passenger edge. The tea house faces the other way.
function buildMarketSquare(kit,shop){
  const {box,put,roundBeam,joinery,mat,sides}=kit;
  const {gilt,brass,red,wine,teal,ebony,stone,coal,cream,bronze,lamp}=shop;
  const {street:y,drain:r,ditch:d,stalls,steps}=westPlan;
  const {metal,slab,block}=mat;
  const h=westHeight(0),floor=westHeight(66);
  const road=r-d/2,curb=r+d/2;
  // The stones are proud of the water by the height of the kerb. A
  // separate row of bridging slabs lines up with each merchant's stall.
  box(0,-.494,34,620,.36,620,0x948070,slab);
  box(0,y-.219,39.5,road*2,.438,43.4,0xb5a28f,slab);
  box(0,y-.219,-47.2,296,.438,130,0xb6a18c,slab);
  box(0,y-.219,109.1,296,.438,95.8,0xb6a18c,slab);
  for(const s of sides){
    box(s*(curb+63),y-.221,39.5,126,.442,43.4,0xb09984,slab);
    for(const x of [r-.49,r+.49]){
      box(x*s,y-.104,39.5,.291,.221,43.46,0x8b837d,block);
      box(x*s,y+.008,39.5,.062,.016,43.46,bronze,metal);
    }
    box(s*5.177,y+.002,39.5,43.5,.015,.259,0x845842,mat.frieze,Math.PI/2);
    for(const z of stalls){
      for(let i=-2;i<=2;i++){
        joinery(s*r,y-.061,z+i*.627,1.512,.182,.609,0xb2a18e,block);
      }
      for(const t of sides){
        for(let i=-3;i<=3;i++){
          box(s*r,y-.03,z+t*(2.15+i*.118),.698,.066,.051,0x524137,metal);
        }
      }
    }
  }

  function stairs({top,bottom,count,rise,width}){
    const dz=(top-bottom)/count;
    const at=(i,x,lift=0)=>[x,y+i*rise+lift,bottom+i*dz];
    const board=top>bottom;
    for(let i=1;i<=count;i++){
      const Y=y+rise*i,Z=bottom+(i-.5)*dz;
      box(0,Y-.177,Z,width,.354,Math.abs(dz)+.003,board?0x85503c:0xc0ac92,board?mat.board:block);
      box(0,Y-.034,Z-.478*dz,width+.018,.064,.049,board?brass:0xe6ca95,board?metal:block);
      if(!board){
        box(0,Y+.006,Z,3.626,.016,Math.abs(dz)+.002,0xa8231b,mat.weave);
        box(0,Y-rise/2,Z-.517*dz,3.626,rise,.023,wine,mat.weave);
        for(const s of sides)box(s*1.671,Y+.017,Z,.067,.009,Math.abs(dz),gilt,metal);
      }
    }
    const run=Math.abs(top-bottom),cy=(top+bottom)/2,total=count*rise;
    // A thick sloping stringer and trim close the flight from the sides.
    box(0,y+total*.5-.441,cy,width+.012,.759,Math.hypot(run,total),board?ebony:stone,
      board?0:block,0,0,-Math.atan(total/(top-bottom)));
    for(const s of sides){
      const x=width*.5*s;
      const p=(i,lift)=>at(i,x,lift);
      for(const offset of [-.238,.025,.444,1.04]){
        const r=offset<.1?.163:.085;
        roundBeam(p(0,offset),p(count,offset),r,offset===.444?brass:board?wine:red,offset===.444?metal:0,'pole');
      }
      roundBeam(p(0,1.093),p(count,1.093),.039,gilt,metal);
      for(let i=0;i<=count;i+=2){
        const main=i%4===0;
        const w=main?.244:.081;
        box(...p(i,.503),w,1.136,w,main?wine:teal);
        if(main){
          for(const [dy,W,H,c,k] of [[.109,.415,.136,stone,block],[.204,.341,.055,brass,metal],
            [1.118,.336,.127,red,0],[1.204,.376,.064,gilt,metal]]){
            box(...p(i,dy),W,H,W,c,k);
          }
          put('bead',...p(i,1.332),.18,.241,.18,brass,metal);
          if(i%12===0)lamp(...p(i,1.766),.412,.482,0xffc365,0);
        }
      }
      // The triangular cheek rests on the square and meets the stair slab.
      for(let i=0;i<count;i+=2){
        const H=Math.max(.08,rise*(i+.9)-.192);
        box(s*(width*.5-.26),y+H/2,bottom+(i+1)*dz,.514,H,2*Math.abs(dz)+.003,
          board?ebony:0x988876,board?0:block);
      }
    }
  }
  for(const step of steps)stairs(step);

  // The upper deck has room to walk east past the passenger cabin.
  const deckX=4.3,deckW=28.4;
  box(deckX,h-.32,0,deckW,.632,13.6,0x674238,mat.board);
  box(deckX,h-.762,0,deckW+.393,.273,14.072,red);
  box(deckX,h-.913,0,deckW+.508,.104,14.183,brass,metal);
  for(const s of sides){
    box(deckX,h+.001,2.245*s,deckW,.052,.143,brass,metal);
    box(deckX,h-.025,6.61*s,deckW,.061,.273,coal,block);
    for(const x of [-9.54,-5.39,0,5.39,9.54,13.82,18.11]){
      shop.column(x,y,s*5.358,h-y-.71,1.023,red);
      kit.bracket(x,5.358*s,h-1.88,s>0?0:Math.PI,.873);
    }
    box(s*7.018,2.71,1.562,5.576,5.142,7.34,0xc4a374,mat.lime);
    box(s*7.018,2.737,5.271,4.12,3.638,.107,0xffdba6,mat.lattice);
    for(let j=-2;j<=2;j++)box(s*7.018+j*.891,2.76,5.442,.128,3.721,.13,wine);
    shop.swag(s*7.018,5.109,5.74,4.137,1.036);
    kit.balustrade(s<0?-9.79:18.27,h,4.364,4.519,Math.PI/2,.84);
    kit.balustrade(s*(s<0?6.89:11.19),h,6.502,s<0?5.41:13.847,0,.885);
  }
  // Tea room and its continuous balcony. The north face opens at the stairs.
  box(0,floor/2-.17,70.21,19.94,floor-.34,10.94,0xb77752,mat.lime);
  box(0,floor-.24,69.97,20.28,.48,11.14,0x83513d,mat.board);
  for(const side of sides){
    kit.balustrade(side*6.37,floor,64.637,6.83,0,.843);
    for(const x of [4.91,9.46])for(const z of [64.851,73.076]){
      shop.column(side*x,floor,z,5.569,.47,wine);
      kit.bracket(side*x,z,floor+4.461,Math.PI,.757);
    }
    box(side*9.801,floor+2.276,69.52,.253,4.571,8.99,0xc7ad8f,mat.lime);
    box(side*9.639,floor+2.326,69.577,.077,3.119,7.66,cream,mat.lattice);
    for(let k=-1;k<=1;k++)box(9.51*side,floor+2.276,69.52+k*2.276,.163,4.56,.177,wine);
  }
  box(0,floor+2.276,73.475,20.01,4.56,.434,0x9d482d);
  for(let j=-3;j<=3;j++){
    box(j*2.689,floor+2.376,73.173,2.484,3.354,.143,cream,mat.lattice);
    box(j*2.689,floor+2.378,73.066,.121,3.364,.085,wine);
    box(j*2.689,floor+2.296,72.992,2.586,.163,.13,ebony);
  }
  shop.board(6,0,floor+4.117,72.722,2.631,.957,Math.PI);
  box(0,floor+4.84,69.292,19.937,.284,10.47,ebony,mat.board);
  for(let j=-13;j<=13;j++)box(.703*j,floor+4.58,69.049,.169,.267,10.669,j%3===0?wine:0x793626);
  box(0,floor+4.242,64.62,20.164,.593,.54,red);
  box(0,floor+3.912,64.62,20.264,.091,.658,brass,metal);
  shop.roof(0,floor+5.636,69.44,23.428,14.841,3.368,true,0,'hallRoof');
  for(const s of sides){
    lamp(3.871*s,floor+2.799,64.72,.729,.889,0xff9441,.703);
    shop.swag(5.57*s,floor+4.29,64.911,7.94,1.332,Math.PI,0x812319);
    shop.board(s>0?28:27,5.62*s,floor+1.983,64.171,.893,2.264);
  }
}

function buildWestExchange(kit,shop){
  const {mat,box,put,patch,line,beam,roundBeam,joinery,bracket,sides}=kit;
  const {sin,cos,PI}=Math,tau=2*PI;
  const {metal,lattice}=mat;
  const {ebony,red,wine,teal,cream,gilt,brass,bronze,lamp,board,column,roof}=shop;
  const deck=westHeight(0),eave=14.61;
  // The four sides enclose a real open berth. The wheel and upper stories
  // rest on this truss. The outboard end of the platform stays in the sun.
  for(const s of sides){
    for(const j of [-2,-1,1,2]){
      const x=j*3.795,z=4.176*s;
      column(x,deck,z,eave-deck-.347,.734);
      bracket(x,z,eave-1.56,s>0?0:PI,1.065);
      beam(x,eave-2.38,z,x-Math.sign(j)*1.497,eave-.737,z,.244,wine);
    }
    for(const [dy,h,w,d,c,k] of [[-.547,.536,17.428,.668,wine,0],[-.235,.19,18.932,.946,brass,metal],
      [-1.192,.796,15.314,.395,teal,mat.frieze]]){
      box(0,eave+dy,s*4.213,w,h,d,c,k);
    }
    for(const x of [-6.96,-4.491,4.491,6.96])lamp(x,eave-2.765,s*4.876,.726,1.04,0xffbe60,.697);
    for(const t of sides)shop.swag(t*5.676,eave-1.057,s*4.89,3.67,1.257);
    board(0,0,12.919,4.837*s,4.446,1.712,s>0?0:PI);
    // Inlaid arch, pendant at the keystone and a pair of cloud brackets.
    for(const [r,h,c,k] of [[.199,0,red,0],[.069,.233,gilt,metal],[.052,-.248,brass,metal]]){
      line(t=>[(t-.5)*7.618,10.572+1.744*sin(PI*t)**.575+h,4.659*s],36,r,c,k);
    }
  }
  roof(0,eave,0,21.262,13.846,3.515,true,0,'hallRoof');
  // Two facades sandwich an amber dial. Layered stepped ribs lead the eye
  // from the railway to the two galleries and the silk sun wheel.
  const y=21.762;
  box(0,20.664,0,10.066,10.047,8.257,0x811e17);
  for(const s of sides){
    for(const x of [-4.831,4.831])column(x,16.1,s*4.098,9.672,.639,red);
    for(const z of [2.527,-2.527])box(s*5.099,21.235,z,.291,7.998,1.879,cream,lattice);
    for(const k of sides){
      const z=s*4.22;
      for(let i=0;i<4;i++){
        const x=(3.267+.433*i)*k;
        box(x,21.425,z,.223,8.153,.257,i%2?brass:teal,i%2?metal:0);
      }
      for(let j=0;j<3;j++){
        const a=k*(.621+.237*j);
        const start=[1.19*k,17.434+.171*j,s*4.365];
        const end=[4.08*k,21.241-.664*j,s*4.365];
        const middle=[1.347*k,19.238,s*4.365];
        line(t=>[start[0]*(1-t)**2+2*middle[0]*t*(1-t)+end[0]*t*t,
          start[1]*(1-t)**2+2*middle[1]*t*(1-t)+end[1]*t*t,start[2]],14,.077,brass,metal);
        put('shield',...end,.248,.717,.209,gilt,metal,0,-a);
      }
    }
    const z=s*4.379;
    put('drum',0,y,z,6.386,.482,6.386,ebony,0,0,0,PI/2);
    put('boss',0,y,z+.267*s,5.71,5.71,1,0xffbe60,mat.sun,s>0?0:PI);
    for(const r of [3.211,3.061,2.822,2.706,1.981]){
      put('ring',0,y,z+.301*s,r*2,r*2,r*2,r>3.1?bronze:brass,metal);
    }
    for(let i=0;i<24;i++){
      const a=tau*i/24,x=sin(a),b=cos(a);
      put('shield',x*2.391,y+b*2.391,z+.391*s,i%2?.179:.292,i%2?.437:.637,.184,gilt,metal,0,-a);
      if(i%2===0)put('bead',x*3.178,y+b*3.178,z+.394*s,.176,.176,.176,gilt,metal);
    }
    for(const j of sides)for(let i=0;i<5;i++){
      const r=.891+i*.208;
      line(t=>[j*r*(.031+1.003*t-.18*t*t),y+r*(-.177+.126*i+.836*t-.271*sin(PI*t)),
        z+s*.398],12,t=>.056+.041*sin(PI*t),brass,metal);
    }
    put('shield',0,y,z+.452*s,.731,2.831,.418,teal,metal);
    put('orb',0,y+.02,z+.65*s,.42,.579,.42,cream,mat.ware);
  }

  for(const [H,w,h,d,c,k] of [[25.26,11.514,.311,9.117,wine,0],[25.512,12.14,.189,9.628,brass,metal],
    [26.411,10.45,1.792,8.74,cream,lattice],[27.209,12.643,.324,9.851,wine,0],
    [27.433,13.037,.21,10.134,teal,metal]]){
    box(0,H,0,w,h,d,c,k);
  }
  for(const side of sides){
    for(let i=-4;i<=4;i++){
      const x=1.298*i;
      box(x,26.417,side*4.451,.224,1.851,.35,red);
      if(i%2===0)bracket(x,side*4.565,26.932,side>0?0:PI,.674);
    }
    for(const d of sides){
      const x=d*6.478;
      joinery(x,22.543,side*3.483,.304,10.131,.4,red);
      box(x,22.48,side*3.494,.147,10.28,.531,brass,metal);
      lamp(x,24.359,side*3.933,.549,1.773,0xff9136,1.729);
      for(const h of [19.12,22.37,25.61])beam(x,h,side*3.483,d*5.061,h-1.226,side*3.483,.291,teal);
    }
  }
  roof(0,28.02,0,17.382,13.874,3.481,true,0,'hallRoof',0x255361);
  for(const s of sides){
    for(const k of sides){
      line(t=>[s*(7.594+2.91*t),28.64+.548*t+1.84*t*t,6.731*k],16,t=>.257-.163*t,teal,metal);
      line(t=>[s*(7.594+2.91*t),28.927+.548*t+1.84*t*t,6.731*k],16,.059,gilt,metal);
      put('shield',10.497*s,31.114,6.731*k,.297,.973,.452,brass,metal,0,-s*.427);
      kit.pendant(8.291*s,29.127,6.604*k,1.337);
    }
  }

  // A fan of lacquered brass reeds around a pleated red silk disc.
  const cy=32.247,R=5.334;
  patch('sunPleats',144,8,(u,v)=>{
    const a=u*tau,r=.791+v*(R-.791);
    return [sin(a)*r,cos(a)*r,.096*cos(36*a)*(.217+v),u,v];
  });
  put('sunPleats',0,cy,0,1,1,1,0xe5461d,mat.fan);
  for(const r of [1.916,4.788,5.341])put('ring',0,cy,0,r*2,r*2,r*2,brass,metal);
  for(let i=0;i<36;i++){
    const a=i*tau/36,pt=(r,z)=>[r*sin(a),cy+r*cos(a),z];
    const end=i%3===0?5.753:R+.151;
    roundBeam(pt(1.811,.166),pt(end,.166),i%3===0?.083:.047,gilt,metal);
    if(i%3===0)put('shield',...pt(end,.166),.269,.691,.164,gilt,metal,0,-a);
  }
  for(const s of sides){
    put('boss',0,cy,.202*s,3.911,3.911,1,gilt,mat.sun,s>0?0:PI);
    put('orb',0,cy,.42*s,1.961,1.965,.737,gilt,metal);
  }
}
