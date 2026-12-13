/* A sun enclosed by the wings of a vermilion bird. The drum shader
   supplies the hide relief, so the painted skin can share one colour map. */
function gateDrumSkin(T,size=1024){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const c=canvas.getContext('2d'), tau=2*Math.PI;
  const ink='#7f251b',red='#bd3c23',gold='#e8a84b',cream='#ffda92';
  c.scale(size/1024,size/1024);
  c.translate(512,512);
  c.lineCap=c.lineJoin='round';
  function ring(r,color,width,x=0,y=0){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    else {c.fillStyle=color;c.fill();}
  }
  function brush(d,color,width,edge=gold){
    const p=new Path2D(d);
    c.fillStyle=color;c.fill(p);
    if(width){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p);}
  }
  const hide=c.createRadialGradient(-31,-48,0,0,0,514);
  [[0,'#f6cc88'],[.55,'#ffdfab'],[.8,'#edbe83'],[.92,'#dda264'],[1,'#83411f']]
    .forEach(([t,color])=>hide.addColorStop(t,color));
  c.fillStyle=hide;c.fillRect(-512,-512,1024,1024);
  ring(454,ink,47);ring(453,red,31);
  for(const r of [411,421,435,471,485])ring(r,r===411?ink:gold,r===411?2:5);
  c.save();
  for(let i=0;i<48;i++){
    brush('M-30 -453 Q-15 -475 0 -457 Q14 -440 30 -453 Q13 -430 0 -449 Q-14 -465 -30 -453Z',gold);
    ring(3,cream,0,14,-459);
    c.rotate(tau/48);
  }
  c.restore();
  // Slightly faded rays sit below the longer flight feathers.
  c.save();c.globalAlpha=.19;
  for(let i=0;i<24;i++){
    brush('M-7 -122 L0 -396 L7 -122Z',red);
    c.rotate(tau/24);
  }
  c.restore();
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    brush('M66 -62 C157 -82 134 -220 233 -274 C181 -189 242 -77 87 7Z',ink,5);
    brush('M82 -30 C194 -137 165 -171 203 -222 Q176 -80 82 -30Z',gold);
    brush('M94 -6 C214 -86 199 -174 319 -200 C233 -150 270 -40 116 9Z',red,5);
    brush('M123 -5 Q227 -74 252 -143 Q215 -39 123 -5Z',cream);
    brush('M113 18 C236 -36 249 -127 369 -119 C278 -100 260 11 113 48Z',ink,5);
    brush('M136 27 Q244 -19 296 -80 Q256 -13 136 27Z',gold);
    brush('M104 60 C238 20 281 -57 385 -41 C303 -15 286 78 178 72 Q251 57 297 5 Q234 56 104 77Z',red,4);
    brush('M87 94 C240 67 283 111 376 30 C329 130 209 177 87 94Z',ink,5);
    brush('M118 100 Q229 131 303 94 Q231 152 118 100Z',gold);
    brush('M53 123 C173 112 206 239 326 175 C286 248 185 235 142 196 C173 247 257 235 237 290 C218 325 176 284 209 263 C157 280 91 218 53 123Z',red,5);
    brush('M81 150 Q126 225 205 251 Q121 238 81 150Z',cream);
    brush('M41 144 C67 222 170 252 143 353 Q133 294 57 255 Q10 226 41 144Z',ink,5);
    brush('M47 189 Q44 227 109 269 Q57 215 47 189Z',gold);
    brush('M97 -173 Q91 -257 166 -324 Q127 -281 127 -231Z',red,3);
    c.restore();
  }
  brush('M0 183 C-21 259 -64 291 0 381 C64 291 21 259 0 183Z',red,5);
  brush('M0 246 Q-22 294 0 347 Q22 294 0 246Z',gold);
  // The head turns against the rising wing, leaving the beak in silhouette.
  brush('M-60 -37 C-104 -130 36 -140 -37 -195 Q-64 -211 -125 -161 Q-111 -212 -72 -223 Q-57 -261 7 -250 Q67 -245 87 -330 Q90 -258 47 -224 Q58 -182 39 -151 C82 -184 61 -226 109 -257 Q79 -213 83 -163 Q79 -106 32 -61Z',ink,5);
  brush('M-52 -47 C-75 -133 64 -126 -16 -225 C86 -150 -36 -102 -52 -47Z',gold);
  brush('M-81 -203 Q-62 -245 -13 -228 Q-40 -238 -81 -203Z',cream);
  ring(7,gold,0,-41,-218);ring(3,ink,0,-42,-218);
  brush('M-8 -267 Q-38 -329 25 -382 Q12 -311 49 -312 Q36 -277 -8 -267Z',red,4);
  ring(114,ink,0,0,40);ring(104,gold,5,0,40);
  ring(88,red,0,0,40);ring(76,cream,4,0,40);
  c.save();c.translate(0,40);
  for(let i=0;i<8;i++){
    brush('M-9 -26 Q-14 -47 0 -71 Q15 -47 9 -26 L0 -19Z',gold);
    c.rotate(tau/8);
  }
  c.restore();
  ring(21,cream,0,0,40);
  return new T.CanvasTexture(canvas);
}

// The bridge and the full-city view share the centre and axle of each drum.
const drumStation={x:13,y:11.8,z:24,angle:.75};
function drumFrame(side,origin=0){
  const {x,y,z,angle}=drumStation;
  const yaw=-side*angle,c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(a,b,d)=>[side*x+c*a+s*d,y+b,origin+z-s*a+c*d];
  return {yaw,at};
}

function buildGateDrums(kit){
  const {T,geo,put,joinery,line,roundBeam,turned,mat}=kit;
  const {cos,sin,PI}=Math,tau=2*PI,sides=[-1,1];
  const black=0x201a23,wine=0x501320,red=0xb72f1a,scarlet=0xe4461f;
  const brass=0xd48f42,gold=0xffc45e,bronze=0x8c4829,jade=0x227577;
  const {metal,stone,timber}=mat;
  // Lathed parts are drawn along Y, then tipped over to the axle (+Z).
  turned('drumBody',[[5.38,-2.03],[5.49,-1.86],[5.65,-1.2],[5.74,-.43],
    [5.74,.43],[5.65,1.2],[5.49,1.86],[5.38,2.03]],112);
  turned('drumBelt',[[5.71,-.36],[5.765,-.34],[5.795,-.29],[5.795,.29],
    [5.765,.34],[5.71,.36]],112);
  turned('drumLip',[[5.46,1.82],[5.54,1.87],[5.54,2.01],[5.48,2.1],
    [5.34,2.13],[5.29,2.15],[4.96,2.15],[4.88,2.08],[4.88,1.96]],112);
  turned('drumBand',[[5.54,1.44],[5.64,1.47],[5.64,1.56],[5.56,1.81],
    [5.51,1.86],[5.45,1.86]],112);
  geo.drumHide=new T.CircleGeometry(4.91,128);
  geo.drumWire=new T.TorusGeometry(1,.0105,6,112);
  turned('drumSilk',[[.001,-1.54],[.26,-1.58],[.23,-1.37],[.135,-.32],
    [.17,-.23],[.15,-.14],[.075,-.09],[.062,0]],16);
  // The carved uprights rise out of the narrow plinth to hold the axle.
  const arm=new T.Shape();
  arm.moveTo(3.16,-8.49);
  arm.lineTo(4.42,-8.49);
  arm.bezierCurveTo(4.61,-5.86,6.88,-4.45,6.48,.65);
  arm.quadraticCurveTo(6.43,1.1,6.92,1.9);
  arm.bezierCurveTo(5.68,1.38,5.87,.81,5.85,.11);
  arm.bezierCurveTo(5.77,-2.66,4.15,-4.85,3.16,-5.72);
  arm.closePath();
  geo.drumArm=new T.ExtrudeGeometry(arm,{depth:1.22,curveSegments:12,
    bevelEnabled:true,bevelThickness:.04,bevelSize:.036,bevelSegments:1});
  geo.drumArm.translate(0,0,-.61);
  for(const side of sides){
    const {yaw,at:p}=drumFrame(side);
    const block=(x,y,z,w,h,d,c,k=timber,roll=0)=>joinery(...p(x,y,z),w,h,d,c,k,yaw,roll);
    const shell=(name,z,c,k=timber,back=1)=>put(name,...p(0,0,z),1,1,1,c,k,yaw+(back<0?PI:0),0,PI/2);
    const polar=(a,r,z)=>p(r*cos(a),r*sin(a),z);
    shell('drumBody',0,black);
    shell('drumBelt',0,red);
    for(const face of sides){
      shell('drumBand',0,wine,timber,face);
      shell('drumLip',0,red,timber,face);
      put('drumHide',...p(0,0,face*2.045),1,1,1,0xffffff,mat.drum,yaw+(face<0?PI:0));
      for(const [r,z,c] of [[4.92,2.12,gold],[5.36,2.139,brass],[5.52,2.008,bronze],
          [5.626,1.513,gold],[5.767,.304,brass]]){
        put('drumWire',...p(0,0,z*face),r,r,r,c,metal,yaw);
      }
      for(let i=0;i<72;i++){
        const a=tau*i/72;
        put('bead',...polar(a,5.14,2.151*face),.16,.16,.181,gold,metal,yaw);
        if(i%3===0){
          put('shield',...polar(a,5.138,2.143*face),.328,.343,.092,bronze,metal,yaw,a);
          put('shield',...polar(a,5.603,1.717*face),.151,.318,.291,brass,metal,yaw,a);
        }
      }
      // Each stretched cord follows the camber of the barrel.
      for(let i=0;i<24;i++){
        const a=tau*i/24;
        for(const sign of sides){
          line(t=>polar(a+sign*t*PI/24,5.624+.19*t-.026*t*t,face*(1.64-1.38*t)),
            5,.033,0xd79550);
        }
        put('shield',...polar(a+PI/24,5.797,.194*face),.159,.126,.178,brass,metal,yaw,a+PI/24);
      }
    }
    // The stone courses follow the bridge, the timber frame follows the drum.
    const slab=(y,w,h,d,c,k=stone)=>joinery(side*13,y,24.175,w,h,d,c,k);
    slab(2.19,8.9,.38,8.55,0x565368);
    slab(2.462,8.64,.18,8.34,0x999099);
    slab(2.78,8.34,.48,8.07,0x424154);
    slab(3.036,8.48,.097,8.23,bronze,metal);
    slab(3.21,8.73,.29,8.43,0x8e8790);
    for(const face of sides){
      joinery(side*13,2.77,24.175+face*4.035,7.997,.302,.086,0x3b4654,mat.frieze);
      joinery(side*13+face*4.17,2.77,24.175,7.64,.302,.086,0x3b4654,mat.frieze,PI/2);
      block(0,-6.25,face*.713,6.88,.474,.071,jade,mat.frieze);
      block(0,-7.29,face*.457,.31,1.37,.442,red);
      put('shield',...p(0,-7.217,face*.682),.521,.838,.129,gold,metal,yaw);
    }
    block(0,-8.19,0,9.24,.52,2.18,black);
    block(0,-8.39,0,9.49,.153,2.31,brass,metal);
    block(0,-7.92,0,9.31,.125,2.16,red);
    block(0,-6.26,0,9.82,.71,1.43,wine);
    block(0,-5.876,0,9.41,.16,1.52,brass,metal);
    for(const sign of sides){
      put('drumArm',...p(0,0,0),1,1,1,wine,timber,yaw+(sign<0?PI:0));
      for(const [y,w,h,d,c,k] of [[-7.709,1.58,.34,1.85,red,timber],
          [-7.5,1.43,.085,1.84,gold,metal],[-7.38,1.323,.165,1.58,black,timber]]){
        block(sign*3.834,y,0,w,h,d,c,k);
      }
      roundBeam(p(sign*5.62,0,0),p(sign*6.84,0,0),.398,bronze,metal,'shaft');
      roundBeam(p(sign*6.51,0,0),p(sign*6.72,0,0),.534,brass,metal,'shaft');
      for(const face of sides){
        const q=(x,y,z)=>p(sign*x,y,face*z);
        // Gilded sweep, counter-scroll and a turquoise axle boss.
        line(t=>q(3.88+2.365*sin(t*PI*.523),-6.036+6.933*t,.652),20,.061,brass,metal);
        line(t=>{
          const a=5.1*t,r=.44-.35*t;
          return q(5.25+r*cos(a),-3.99+r*sin(a),.657);
        },17,.06,gold,metal);
        put('ring',...q(6.129,0,.659),1.04,1.04,1.96,gold,metal,yaw);
        put('orb',...q(6.129,0,.655),.796,.796,.318,jade,metal,yaw);
        put('shield',...q(6.129,0,.771),.42,.72,.194,gold,metal,yaw);
        put('shield',...q(3.844,-6.256,.719),.733,.734,.132,brass,metal,yaw);
        // Open scrollwork beneath the saddle leaves the background visible.
        line(t=>{
          const a=t*PI*2.04,r=.984-.801*t;
          return q(2.24+r*cos(a),-7.177+r*sin(a),.55);
        },21,.1,bronze,metal);
        line(t=>q(2.35*(1-t),-6.622-.868*t*t,.55),10,.075,brass,metal);
        roundBeam(q(6.126,-.51,.736),q(6.126,-1.02,.741),.044,brass,metal);
        put('bead',...q(6.126,-.838,.742),.264,.369,.264,jade,metal,yaw);
        put('drumSilk',...q(6.126,-1,.744),1,1,1,scarlet,timber,yaw);
        roundBeam(q(6.126,-1.258,.744),q(6.126,-1.347,.744),.173,gold,metal,'pole');
        for(let i=-2;i<=2;i++)roundBeam(q(6.126+i*.06,-1.451,.876),
          q(6.126+i*.088,-2.64+.065*cos(i*3),.924),.022,i?red:gold);
      }
    }
  }
}
