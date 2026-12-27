// 尚方阁 • The wet court. The shell and the moon gate belong to
// buildYuheng. All the interior parts are local, including the water.
function shangfangForms(T,geo,patch,lathe){
  const {PI,sin,cos,hypot,abs}=Math,tau=2*PI;
  // Put the four joins on the diagonals of the square. The opening follows
  // the turned coping exactly, including its subdivisions at the bridges.
  patch('sfCourt',96,1,(u,v)=>{
    const a=tau*u,s=sin(a),c=cos(a);
    const r=v?21.98/Math.max(abs(s),abs(c)):12.39;
    return [r*s,0,r*c,u,v];
  });
  function turn(name,profile,n){
    geo[name]=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
  }
  const lip=[[.477,-.5],[.498,-.5],[.5,-.29],[.5,.26],[.498,.47],
    [.495,.5],[.481,.5],[.478,.43],[.476,.24],[.476,-.37],[.477,-.5]];
  lathe('sfRim',lip,[0,1,4,6,10],[0,1,2,4,6,8,10],96,[159,391],[32,48]);
  // Separate the spindle's thin bindings from the rim of the pool. If
  // batched together they would always be resolved at the pool's scale.
  lathe('sfBinding',lip,[0,1,4,6,10],[0,1,2,4,6,8,10],48,[51,214],[16,24]);
  // The receiver has a deep concave waist between the square feet of the
  // arms. The two raised flanges carry the toothed drum and its bearings.
  turn('sfReceiver',[[0,7.18],[2.83,7.18],[2.98,7.39],[2.96,7.49],[2.69,7.61],
    [2.63,7.82],[2.51,7.88],[2.43,7.98],[2.32,8.28],[2.26,8.59],[2.32,8.95],
    [2.48,9.18],[2.58,9.22],[2.61,9.32],[2.53,9.39],[2.56,9.59],[2.41,9.68],
    [2.25,9.7],[2.16,9.89],[1.68,10.02],[1.54,10.17],[1.48,10.44],
    [1.6,10.66],[1.65,10.69],[1.66,10.8],[1.42,10.88],[1.06,10.7],[0,10.58]],64);
  // One mandrel defines the stone, its openwork cage and the two collars.
  // The ribs meet under the pole caps. Leave air under the curled tips.
  const radius=t=>.5*sin(PI*t)*(1+.042*cos(PI*t));
  const meridian=Array.from({length:25},(_,i)=>[radius(i/24),-.5*cos(PI*i/24)]);
  lathe('sfNacre',meridian,[0,3,6,9,12,15,18,21,24],
    Array.from({length:13},(_,i)=>2*i),48,[23,86],[12,24]);
  // The setting hides the back of a cabochon. Only its polished dome
  // catches the light. Mount the local Y axis along the socket normal.
  lathe('sfLens',meridian.slice(11),[0,2,6,10,13],[0,1,4,6,8,10,12,13],32,[19,72],[8,16]);
  geo.sfStud=new T.SphereGeometry(.5,8,5);
  function rib(name,steps,path){
    const section=[[-1,0],[-.92,.71],[-.53,1],[.53,1],[.92,.71],[1,0]];
    patch(name,steps,section.length-1,(u,v)=>{
      const [t,a,width,rise]=path(u);
      const [edge,bevel]=section[Math.round(v*(section.length-1))];
      const r=radius(t),theta=a+edge*width/r,offset=rise+bevel*width*.57;
      const R=r+offset*sin(PI*t);
      return [R*sin(theta),-(.5+offset)*cos(PI*t),R*cos(theta),u,v];
    });
  }
  rib('sfMeridian',24,u=>{
    const q=2*u-1;
    return [.094+.812*u,.116*sin(tau*u),
      .012+.036*q**6+.016*Math.exp(-230*q*q)+.011*sin(PI*3*u)**4,.003];
  });
  for(const s of [-1,1])rib(s<0?'sfLeft':'sfRight',16,u=>{
    const curl=sin(PI*u);
    return [.099+.284*u+.018*sin(tau*u),s*(.343*curl+.077*u)+.064*curl,
      .002+.013*curl+.012*(1-u),.005+.018*curl];
  });
  // Empty wells are real bowls. The bottom returns into the inner lip
  // so a loose core sits in the dark lining instead of on a flat disc.
  lathe('sfWell',[[0,-.5],[.354,-.5],[.414,-.47],[.455,-.273],[.474,-.211],
    [.488,-.18],[.49,-.084],[.462,-.03],[.473,.214],[.495,.247],[.5,.395],
    [.484,.475],[.453,.5],[.41,.473],[.388,.396],[.376,.241],[.326,.017],
    [.202,-.184],[0,-.201]],[0,1,4,10,13,16,18],[0,1,2,5,7,9,10,12,13,15,17,18],
    40,[14,73],[10,20]);
  lathe('sfWaist',[[.491,-.5],[.514,-.5],[.525,-.399],[.524,-.26],[.513,-.21],
    [.512,.21],[.524,.26],[.525,.399],[.514,.5],[.491,.5]],
    [0,1,2,7,8,9],[0,1,2,4,5,7,8,9],48,[17,66],[12,24]);
  // A swept casting is defined in the radial plane. Each cubic specifies
  // radius, height and half-width together. Offset in the normal direction
  // so the channels retain their depth even around the tightest return.
  function casting(name,path,depth,steps){
    const n=(path.length-1)/3,rows=n*steps;
    const mould=[[-1,-.68],[-1,.68],[-.89,.96],[-.61,1],[-.49,.84],[.49,.84],
      [.61,1],[.89,.96],[1,.68],[1,-.68],[.89,-.96],[.61,-1],[.49,-.84],
      [-.49,-.84],[-.61,-1],[-.89,-.96],[-1,-.68]];
    const spine=Array.from({length:rows+1},(_,i)=>{
      const j=Math.min(n-1,Math.floor(i/steps)),t=i/steps-j,q=1-t;
      const [a,b,c,d]=path.slice(3*j,3*j+4);
      const f=k=>q**3*a[k]+3*t*q*q*b[k]+3*t*t*q*c[k]+t**3*d[k];
      const df=k=>q*q*(b[k]-a[k])+2*t*q*(c[k]-b[k])+t*t*(d[k]-c[k]);
      const dr=df(0),dh=df(1),l=hypot(dr,dh);
      return [f(0),f(1),f(2),dh/l,-dr/l];
    });
    function sweep(id,section){
      patch(id,rows,section.length-1,(u,v)=>{
        const [r,y,w,nr,ny]=spine[Math.round(u*rows)];
        const [p,q]=section[Math.round(v*(section.length-1))];
        return [depth*q,y+w*p*ny,r+w*p*nr,3*u,v];
      });
    }
    sweep(name,mould);
    // Gilt rubs bright on the two outer arrises. Leave the channel dark.
    sweep(name+'Edge',[[.69,-1.016],[.912,-.984],[1.012,-.68],[1.012,.68],[.912,.984],[.69,1.016]]);
  }
  casting('sfBow',[[3.93,7.48,.49],[3.74,8.75,.53],[2.39,9.38,.34],[2.68,10.52,.29],
    [2.98,11.7,.24],[3.88,12.49,.26],[3.03,14.02,.28],
    [2.45,15.07,.24],[1.66,14.84,.39],[1.39,15.87,.49]],.346,14);
  // Openwork vanes on the two sides of the receiver. The tips reunite,
  // leaving a clear opening all the way through each bronze plume.
  casting('sfPlume',[[3.55,7.72,.224],[4.18,9.43,.207],[6.14,9.81,.256],[6.05,12.47,.252],
    [6,13.86,.26],[5.21,14.54,.227],[5.67,15.72,.018]],.197,17);
  casting('sfBarb',[[3.55,7.72,.172],[3.63,9.69,.189],[4.67,10.16,.292],[4.83,11.93,.325],
    [4.99,13.85,.39],[5.19,14.54,.217],[5.67,15.72,.018]],.154,17);
  casting('sfBracket',[[0,0,.184],[.09,.77,.146],[.53,1.321,.11],[1.31,1.41,.112],
    [1.74,1.46,.08],[1.75,1.67,.097],[1.94,1.77,.159]],.14,7);
  // A tiled cap over the hanging spindle. The tile and the bronze roof
  // edge share their eave contour. The crown is low under the coffer.
  const eave=a=>.53*(.5+.5*cos(8*a-PI))**2;
  patch('sfTiles',384,10,(u,t)=>{
    const a=u*tau,r=1.15+2.59*t,crest=Math.max(0,cos(a*64));
    const y=1.19*(1-t)**2+eave(a)*t*t+.078*crest;
    return [sin(a)*r,y,cos(a)*r,u*14,t*3];
  });
  patch('sfEave',128,6,(u,v)=>{
    const [r,h]=[[3.44,-.235],[3.735,-.214],[3.775,-.162],[3.769,-.111],
      [3.72,-.058],[3.757,.021],[3.73,.079]][Math.round(v*6)];
    const a=tau*u;
    return [r*sin(a),eave(a)+h,r*cos(a),u*18,v];
  });
  // Paired screens at the far bank give the copperwork a closed back.
  // Hollow chamfers leave an air gap beneath the tip of each leaf.
  function leaf(u,t){
    const q=2*u-1;
    const cap=.875+.144*Math.sqrt(Math.max(0,1-q*q))+.057*q;
    return [.498*q*(.927+.073*t),t*cap,.059+.094*(1-q*q)+.047*t*t,u,t];
  }
  patch('sfScreen',16,12,leaf);
  patch('sfBorder',16,5,(u,t)=>{
    const [x,y,z]=leaf(u,.98+.02*t);
    return [x,y+.002,z+.009,u,t];
  });
  // A corrugated sheet leaves the narrow lip, thinning as it drops.
  patch('sfFall',16,16,(u,v)=>{
    const s=u*2-1;
    return [.38*s*(1-.28*v+.018*sin(v*11+4*s)),(-.148*v-1.047*v*v)*(1.+.023*sin(13*s)*v),
      .934*v+.034*sin(19*s+3*v)*v+.018*sin(8*s+9*v)*v,u,v];
  });
}

function shangfangHall(work,x,z,face){
  const {PI,sin,cos,hypot,atan2,abs}=Math,tau=2*PI,turn=PI/2,oct=PI/4;
  const {wood,brass,stone,sides}=work;
  const ink=0x182637,oak=0x512f2b,red=0x88382b,black=0x282532,blue=0x30475c,
    jade=0x226466,aqua=0x51c7cb,copper=0xb06b40,old=0x805034,gilt=0xe4b46a,
    pale=0xf7dfa8,grey=0x817a76,ivory=0xcebaa1,lit=0xffc771;
  const polar=(a,r,y)=>face(a)(0,y,r);
  function local(a,u,v,build){
    const [px,,pz]=face(a)(u,0,v);
    work.near(px,pz,build);
  }
  // Plumb lamps can either hang from an arm or stand on a socket.
  function lantern(d,[px,y,pz],w,h,yaw,hanging=false){
    const {put}=d;
    put('octBase',px,y,pz,w,h,w,lit,5,yaw);
    for(const s of sides){
      put('octBase',px,y+s*h*.498,pz,w*1.154,w*.118,w*1.154,black,brass,yaw);
      put('octBase',px,y+s*(h*.5+.081*w),pz,w*1.238,w*.065,w*1.238,gilt,brass,yaw);
    }
    for(let i=0;i<4;i++){
      const t=yaw+(i+.25)*turn;
      d.box(px+.498*w*sin(t),y,pz+.498*w*cos(t),w*.056,h,w*.058,old,brass,t);
    }
    const q=hanging?-1:1;
    put('octRoof',px,y+q*(.5*h+.233*w),pz,w*1.41,.241*w,w*1.41,jade,brass,yaw,0,hanging?PI:0);
    put('finial',px,y+q*(.5*h+.489*w),pz,w*.385,.47*w,w*.385,copper,brass,yaw,0,hanging?PI:0);
    d.halo(px,y,pz,w*4.72,0xf78837);
  }
  function casting(d,name,p,a,c){
    d.put(name,...p,1,1,1,c,brass,a);
    d.put(name+'Edge',...p,1,1,1,gilt,brass,a);
  }
  function rosette(d,p,a,w,gem=false){
    const [px,y,pz]=p;
    const at=v=>[px+sin(a)*v*w,y,pz+cos(a)*v*w];
    d.put('collar',...at(0),w,.226*w,w,copper,brass,a,0,turn);
    d.put('petalDisc',...at(.116),.827*w,.827*w,1,ink,7,a);
    if(gem){
      d.put('socket',...at(.152),.428*w,.09*w,.428*w,gilt,brass,a,0,turn);
      d.put('lip',...at(.197),.334*w,.334*w,.628*w,old,brass,a);
      d.put('sfLens',...at(.203),.286*w,.161*w,.286*w,aqua,23,a,0,turn);
    }else d.put('bead',...at(.146),.31*w,.31*w,.22*w,gilt,brass,a);
  }
  function core(d,[X,Y,Z],w,h,yaw,charged,master=false){
    const part=(name,c,m=brass,a=yaw,flip=0)=>d.put(name,X,Y,Z,w,h,w,c,m,a,0,flip);
    const at=(a,r,y=0)=>[X+sin(a)*r*w,Y+h*y,Z+cos(a)*r*w];
    part('sfNacre',charged?0x71e9ef:0x438683,charged?39:44);
    d.put('sfWaist',X,Y,Z,w,h*.081,w,old,brass,yaw);
    for(const s of sides){
      d.put('collar',X,Y+h*.461*s,Z,w*.436,h*.094,w*.436,copper,brass,yaw);
      d.put('socket',X,Y+h*.514*s,Z,w*.272,h*.063,w*.272,gilt,brass,yaw,0,s>0?0:PI);
      d.put('wire',X,Y+h*.032*s,Z,1.047*w,1.047*w,w*1.079,gilt,brass,yaw,0,turn);
    }
    for(let i=0;i<6;i++){
      const a=yaw+(i+.5)*tau/6;
      part('sfMeridian',i%2?gilt:0xbe8242,brass,a);
      for(const s of sides){
        const b=s<0?a:a+PI;
        for(const lobe of ['sfLeft','sfRight'])part(lobe,gilt,brass,b,s<0?0:PI);
      }
      d.put('tablet',...at(a,.521),.102*w,.102*w,.036*w,blue,brass,a,oct);
      d.put('sfStud',...at(a,.543),.049*w,.049*w,.026*w,gilt,brass,a);
      if(master){
        // A double run of studs holds the equatorial hoop in its chase.
        for(let j=1;j<8;j++){
          const b=a+j*tau/48;
          d.put('sfStud',...at(b,.512),.026*w,.026*w,.014*w,gilt,brass,b);
        }
      }
    }
  }
  // The receiving drum, four carrying arms and the suspended core form
  // one local group. None are submitted with the exterior silhouette.
  work.near(x,z,d=>{
    const {put,box,beam}=d;
    const disk=(y,r,h,c,m=brass)=>put('moonBack',x,y,z,r*2,h,r*2,c,m);
    const rim=(y,r,h,c,m=brass)=>put(r<3?'sfBinding':'sfRim',x,y,z,r*2,h,r*2,c,m);
    const trace=(y,r,h,c,m=brass)=>put('wire',x,y,z,r*2,r*2,h*100,c,m,0,0,turn);
    put('sfCourt',x,6.91,z,1,1,1,0xa39787,16);
    // Keep the lining continuous around the floor and above the girders.
    yuhengSlab(d,x,z,44.2,19.65,.2,ink,wood);
    for(let i=0;i<4;i++){
      const a=i*turn;
      if(i%2)box(...face(a)(0,13.12,22.08),44.27,13.129,.21,ink,wood,a);
      else yuhengWall(d,face(a),a,44.27,6.5555,19.6845,22.08,.21,ink,wood,
        i?yuhengDoors.north:yuhengDoors.south);
    }
    rim(6.768,12.531,.394,ivory,stone);
    rim(6.782,12.058,.259,jade);
    trace(6.95,12.442,.055,old);
    trace(6.913,12.978,.026,copper);
    disk(6.761,5.46,.463,blue,stone);
    disk(7.04,5.321,.152,ivory,stone);
    rim(6.945,5.505,.157,copper);
    rim(7.094,5.365,.063,old);
    trace(7.119,4.96,.039,copper);
    disk(7.187,3.812,.162,grey,stone);
    rim(7.23,3.825,.108,gilt);
    for(let i=0;i<64;i++){
      const a=i*tau/64,at=face(a);
      box(...at(0,7.122,5.091),i%4?.076:.119,.023,i%4?.159:.271,i%4?old:copper,brass,a);
      if(i%4===2)put('filet',...at(0,7.12,4.924),.168,.029,.168,jade,brass,a,0,oct);
    }

    put('sfReceiver',x,0,z,1,1,1,0x805238,33);
    for(const [y,r,h,c] of [[7.5,2.992,.126,gilt],[7.863,2.67,.081,old],
      [9.303,2.645,.142,gilt],[9.563,2.67,.102,copper],[9.748,2.392,.114,jade],
      [10.059,1.774,.107,copper],[10.758,1.69,.142,gilt]])rim(y,r,h,c);
    disk(10.803,1.26,.059,0x48c1cc,23);
    for(let i=0;i<32;i++){
      const a=tau*i/32,at=face(a);
      put('filet',...at(0,9.46,2.599),.285,.168,.238,i%4===0?gilt:old,brass,a);
      if(i%2===0){
        put('filet',...at(0,8.575,2.349),.278,1.33,.244,ink,brass,a);
        put('filet',...at(0,8.586,2.481),.084,1.089,.037,copper,brass,a);
        put('socket',...at(0,8.993,2.491),.222,.099,.222,gilt,brass,a,0,turn);
      }
    }
    // The four bent ribs leave an unobstructed view down each axis.
    for(let i=0;i<4;i++){
      const a=oct+turn*i,at=face(a);
      put('octBase',...at(0,7.338,3.857),1.541,.41,1.63,blue,stone,a);
      put('octBase',...at(0,7.569,3.857),1.442,.124,1.541,copper,brass,a);
      casting(d,'sfBow',[x,0,z],a,jade);
      rosette(d,at(0,12.65,3.64),a,.867,true);
      for(const s of sides){
        const p=at(.35*s,10.263,2.664);
        rosette(d,p,a+s*turn,.716);
        beam(...at(.32*s,9.52,2.133),...at(.32*s,10.271,2.664),.13,copper,brass);
      }
      // Tangential pin and split winding fork, seen in profile.
      const b=(i<2?turn:-turn)+(i%2?.43:-.43);
      const edge=face(b);
      for(const name of ['sfPlume','sfBarb'])casting(d,name,[x,0,z],b,name==='sfBarb'?copper:blue);
      put('octBase',...edge(0,7.59,3.56),.862,.847,.866,old,brass,b);
      for(const s of sides)rosette(d,edge(s*.183,9.327,4.295),b+s*turn,.65,true);
      beam(...edge(0,12.676,4.92),...edge(0,12.676,6.04),.089,gilt,brass);
      beam(...edge(0,12.692,5.465),...edge(0,12.184,5.465),.044,old,brass);
      lantern(d,edge(0,11.81,5.465),.361,.732,b,true);
    }
    for(let i=0;i<8;i++){
      const a=(i+.5)*oct;
      put('lotusBlade',...polar(a,1.041,10.707),.692,.961,.943,jade,brass,a);
      put('finBlade',...polar(a,1.232,10.716),.228,.976,.851,gilt,brass,a);
    }
    // Two inclined gimbals share their centre, with a clear gap to the
    // fluted stone. The inner trunnions locate a captured luminous seed.
    const cy=12.66;
    core(d,[x,cy,z],1.666,2.124,.072,true,true);
    d.halo(x,cy,z,3.16,0x47aeb6);
    for(const [r,yaw,pitch,c] of [[1.53,-.19,.115,old],[1.894,.42,-.414,gilt]]){
      put('milled',x,cy,z,r*2,r*2,5.3,c,brass,yaw,0,pitch);
      put('wire',x,cy,z,r*2-.236,r*2-.236,3.89,gilt,brass,yaw,0,pitch);
      for(let j=0;j<24;j++){
        const t=j*tau/24,p=face(yaw)(r*sin(t),cy+r*cos(t)*cos(pitch),r*cos(t)*sin(pitch));
        put('tablet',...p,j%6?.077:.198,j%6?.166:.255,.142,j%6?copper:jade,brass,yaw,-t,pitch);
        if(j%6===0)put('bead',...p,.242,.242,.228,pale,brass);
      }
    }
    for(const s of sides){
      put('socket',x,cy+s*1.198,z,.582,.231,.582,gilt,brass,0,0,s>0?0:PI);
      put('collar',x,cy+s*1.369,z,.477,.29,.477,jade,brass);
      put('shaft',x,cy+s*1.634,z,.253,.519,.253,old,brass);
      for(let i=0;i<3;i++)put('sfWaist',x,cy+s*(1.49+i*.095),z,.257,.036,.257,gilt,brass);
    }

    // The hanging spindle meets the central ceiling boss. A narrow eave
    // shelters the suspended weights; the lamps hang below its high hips.
    for(const [y,r,h,c,m] of [[14.376,.46,.74,old],[14.767,.79,.317,gilt],
      [15.016,1.22,.218,blue],[15.225,1.71,.243,copper],[15.423,2.436,.206,oak,wood],
      [15.576,2.675,.124,gilt],[16.199,1.371,1.14,jade],[16.826,1.44,.179,old],
      [16.989,1.35,.138,gilt],[17.712,.847,1.389,ink],[18.397,1.456,.237,copper],
      [18.583,2.032,.187,blue],[18.846,3.16,.371,oak,wood],[19.114,4.303,.202,ink,wood]])
      disk(y,r,h,c,m);
    put('sfTiles',x,15.7,z,1,1,1,0x345c75,18);
    put('sfEave',x,15.7,z,1,1,1,copper,brass);
    rim(18.678,3.079,.073,gilt);
    rim(19.017,4.331,.106,copper);
    for(let i=0;i<8;i++){
      const a=i*oct,b=a+oct*.5,at=face(a),hip=face(b);
      put('shaft',...at(0,17.716,.994),.171,1.372,.171,copper,brass);
      put('finial',...at(0,17.695,1.061),.223,.819,.229,gilt,brass);
      beam(...at(0,15.32,1.489),...at(0,15.569,3.58),.156,red,wood);
      for(let j=0;j<7;j++){
        const point=t=>hip(0,15.823+1.19*(1-t)**2+.53*t*t,1.15+2.59*t);
        beam(...point(j/7),...point((j+1)/7),.116,gilt,brass);
      }
      put('finial',...hip(0,16.452,3.713),.24,.55,.24,gilt,brass);
      const yp=i%2?14.71:14.978,hook=16.172,base=yp+.363;
      put('pole',...hip(0,(base+hook)/2,3.413),.049,hook-base,.049,copper,brass);
      lantern(d,hip(0,yp,3.413),.372,.705,b,true);
    }

    // Calibration desk on the front apron. Blank cores sit in sockets.
    // The middle one has travelled along its paired runners to the tray.
    for(const s of sides){
      const b=s*.68;
      put('filet',x+b,7.563,z+3.865,.27,.906,.713,red,wood);
      put('filet',x+b,7.235,z+3.865,.433,.164,.826,old,brass);
      put('filet',x+b,7.845,z+3.865,.411,.208,.863,jade,wood);
      beam(x+b,7.4,z+3.865,x+s*1.048,7.962,z+3.865,.124,copper,brass);
      beam(x+s*.292,8.652,z+2.303,x+s*.292,8.107,z+3.713,.141,copper,brass);
      beam(x+s*.39,8.716,z+2.303,x+s*.39,8.129,z+3.713,.059,gilt,brass);
      const p=face(s*.615);
      lantern(d,p(0,9.88,3.082),.492,.693,s*.615);
      beam(...p(0,9.511,3.08),...p(0,9.218,2.247),.167,old,brass);
      rosette(d,p(0,8.586,2.42),s*.615,.925,true);
    }
    put('filet',x,7.994,z+3.825,2.633,.186,1.098,oak,30);
    put('filet',x,8.079,z+3.825,2.594,.042,1.076,gilt,brass);
    put('tablet',x,8.117,z+3.825,2.478,.054,1.029,blue,wood);
    put('brocade',x,7.941,z+4.382,2.517,.135,1,ink,13);
    for(const s of sides){
      put('filet',x+s*1.228,8.147,z+3.825,.032,.021,1.012,old,brass);
      put('filet',x,8.148,z+3.825+s*.496,2.463,.019,.025,copper,brass);
    }
    for(let j=-2;j<=2;j++){
      const X=x+j*.462,empty=j===1||j===-2;
      const Z=z+3.993;
      put('sfWell',X,8.218,Z,.436,.153,.436,copper,brass);
      put('wire',X,8.208,Z,.422,.422,.814,gilt,brass,0,0,turn);
      put('wire',X,8.292,Z,.36,.36,1.903,ink,wood,0,0,turn);
      put('moonBack',X,8.204,Z,.205,.023,.205,black,wood);
      // Broad recessed feet and retaining clips take the load off the
      // lacquer. The two vacant stations expose the three locating pads.
      put('octBase',X,8.154,Z,.449,.026,.449,ink,brass);
      for(let i=0;i<3;i++){
        const a=i*tau/3;
        put('filet',X+.197*sin(a),8.191,Z+.197*cos(a),.064,.073,.049,old,brass,a);
        put('sfStud',X+.22*sin(a),8.199,Z+.22*cos(a),.031,.031,.024,gilt,brass,a);
        if(empty)put('bead',X+.111*sin(a),8.228,Z+.111*cos(a),.066,.058,.066,jade,brass);
      }
      if(!empty)core(d,[X,8.389,Z],.354,.374,j*.373,!j);
    }
    rosette(d,[x,8.891,z+2.537],0,1.033,true);
  });

  // Balustrades have clear spans. Sections are measured from post to
  // post so neither the capping nor the lower rail projects into a path.
  function rail(d,p,q,y,n,lightEnds=false){
    const [x0,,z0]=p,dx=q[0]-x0,dz=q[2]-z0,L=hypot(dx,dz),a=atan2(-dz,dx);
    const at=(t,h)=>[x0+t*dx,y+h,z0+t*dz];
    for(const [h,w,c,m] of [[.184,.147,blue,wood],[.878,.118,red,wood],[.957,.043,gilt,brass]])
      d.box(...at(.5,h),L,w,.144,c,m,a);
    for(let i=0;i<=n;i++){
      const t=i/n;
      d.put('filet',...at(t,.522),.174,1.072,.189,oak,wood,a);
      d.box(...at(t,.099),.289,.203,.295,grey,stone,a);
      d.put('octBase',...at(t,1.023),.295,.094,.299,copper,brass,a);
      if(lightEnds&&(i===0||i===n))lantern(d,at(t,1.396),.398,.578,a);
      else d.put('finial',...at(t,1.182),.206,.313,.206,gilt,brass);
      if(i===n)continue;
      for(const s of sides){
        d.box(...at((i+.5+s*.259)/n,.55),.073,.577,.074,copper,brass,a);
        d.box(...at((i+.5+s*.112)/n,.55),.06,.544,.067,old,brass,a);
      }
      d.box(...at((i+.5)/n,.553),.307,.307,.084,jade,brass,a,oct);
      d.put('bead',...at((i+.5)/n,.553),.111,.111,.14,gilt,brass,a);
    }
  }

  // Two service bridges and the broader issue bridge. The far side of
  // the pool stays open, with a pair of working spillways in the coping.
  for(const i of [0,1,-1]){
    const a=i*turn,at=face(a),w=i?2.284:4.496;
    local(a,0,8.8,d=>{
      d.box(...at(0,6.888,8.747),w,.352,7.758,oak,wood,a);
      d.box(...at(0,7.082,8.759),w-.24,.068,7.691,i?0x845949:0xbab2a2,i?30:16,a);
      for(const s of sides){
        const b=s*(w/2-.1);
        d.put('filet',...at(b,7.052,8.755),.231,.194,7.824,blue,stone,a);
        d.box(...at(b-s*.317,7.119,8.762),.067,.015,7.639,copper,brass,a);
        rail(d,at(b,0,5.246),at(b,0,12.36),7.136,4,true);
      }
      if(!i)for(let j=0;j<3;j++){
        const v=6.632+j*2.251;
        d.put('petalDisc',...at(0,7.126,v),1.49,1.49,1,ivory,17,a,0,-turn);
        d.put('wire',...at(0,7.139,v),1.523,1.523,2.667,copper,brass,a,0,turn);
      }
    });
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*oct,at=face(a);
    local(a,0,12.61,d=>{
      // Each channel empties into a set of short-lived overlapping rings.
      const drain=i===0||i===3||i===4||i===7;
      const r=12.415;
      d.put('octBase',...at(0,7.104,r),1.263,.396,1.263,blue,stone,a);
      d.put('octBase',...at(0,7.336,r),1.187,.14,1.187,old,brass,a);
      d.put('frustum',...at(0,7.631,r),.939,.454,.939,jade,brass,a);
      if(drain){
        d.put('filet',...at(0,7.736,11.926),.931,.119,1.331,copper,brass,a);
        for(const s of sides)d.put('filet',...at(s*.448,7.846,11.966),.108,.189,1.379,old,brass,a);
        d.box(...at(0,7.801,11.727),.768,.025,.943,0x38888f,31,a);
        d.put('sfFall',...at(0,7.81,11.259),1,1,1,0x89aaad,38,a+PI);
        for(let j=0;j<15;j++){
          const u=.315*sin(j*5.927),v=10.264+.138*cos(j*2.841);
          const r=.021+.009*(j%3);
          d.put('bead',...at(u,6.625+.156*Math.abs(sin(11*j)),v),r,1.7*r,r,0x80acac,15);
        }
        for(let j=0;j<3;j++){
          const size=.863+.384*j;
          d.put('wire',...at(0,6.614,10.31-.047*j),size*1.22,size,1.441,0x84b6b7,15,a,0,turn);
        }
      }
      d.put('collar',...at(0,7.889,r),.776,.126,.776,gilt,brass);
      lantern(d,at(0,8.395,r),.641,.795,a);
    });
  }

  // Set the high gilded partitions behind the mechanism. The bases sit
  // on the floor between the coping and the return of the upper gallery.
  for(const side of sides)for(let i=0;i<4;i++){
    const a=side*(1.931+.164*i),at=face(a),b=a+PI;
    const h=6.46+i*.89,r=13.923+.122*cos(i),w=1.797-.047*i;
    local(a,0,r,d=>{
      const {put,box,beam}=d;
      for(const [y,W,H,D,c,m] of [[7.07,2.118,.328,1.826,blue,stone],
          [7.312,1.947,.17,1.66,old,brass],[7.72,1.681,.719,1.432,red,wood],
          [8.1,1.911,.126,1.526,gilt,brass]]){
        put('filet',...at(0,y,r),W,H,D,c,m,a);
      }
      put('sfScreen',...at(0,8.161,r),w,h,1,i%2?0xbb7954:0xc08e59,brass,b);
      put('sfBorder',...at(0,8.161,r),w,h,1,gilt,brass,b);
      for(const s of sides){
        const u=s*(w*.478);
        const rise=h*(.902-.051*s);
        put('shaft',...at(u,8.153+rise*.5,r-.053),.089,rise,.101,gilt,brass,a);
        beam(...at(.674*s,8.116,r-.644),...at(.482*s,9.54,r-.156),.149,old,brass);
        box(...at(s*w*.281,8.169+h*.291,r-.163),.047,h*.579,.061,gilt,brass,a);
      }
      const Y=8.16+.573*h;
      put('tablet',...at(0,Y,r-.19),w*.495,w*.495,.114,jade,brass,b,oct);
      rosette(d,at(0,Y,r-.29),b,.727);
      put('brocade',...at(0,8.776,r-.19),.74,1.067,ink,8,b);
      lantern(d,at(0,8.538,r-.736),.346,.528,b);
    });
  }
  const floor=6.91,deck=12.53,edge=15.6,pitch=7.8;
  function landing(d,a,u0,u1,v0,v1){
    const at=face(a),w=u1-u0,l=v1-v0;
    d.box(...at((u0+u1)*.5,deck-.213,(v0+v1)*.5),w,.426,l,0x80513e,30,a);
  }
  // The stair well cuts completely through the side deck. Its upper
  // landing belongs to the back gallery. Rise and going meet it exactly.
  function staircase(d,a,sign){
    const at=face(a),run=10.36,n=29,rise=deck-floor,go=run/n,step=rise/n;
    const flight=(t,h,v)=>at(sign*(4.84+run*t),floor+rise*t+h,v);
    landing(d,a,-15.2,15.2,15.2,18.06);
    landing(d,a,-15.2,15.2,20.986,21.966);
    landing(d,a,sign>0?-15.2:-4.84,sign>0?4.84:15.2,18.06,20.986);
    for(let j=0;j<n;j++){
      d.box(...flight((j+.5)/n,-step*.05,19.525),go+.007,step*1.1,2.916,oak,wood,a);
      d.box(...flight(j/n,step-.035,19.525),.055,.068,2.916,copper,brass,a);
    }
    for(const v of [18.138,20.906]){
      d.beam(...flight(0,-.106,v),...flight(1,-.106,v),.276,red,wood);
      d.beam(...flight(0,1.069,v),...flight(1,1.069,v),.117,copper,brass);
      for(let j=0;j<=8;j++)d.box(...flight(j/8,.533,v),.105,1.177,.105,blue,wood,a);
      rail(d,flight(0,0,v===18.138?17.915:21.123),flight(1,0,v===18.138?17.915:21.123),deck,5);
    }
    rail(d,at(sign*4.657,0,17.919),at(sign*4.657,0,21.114),deck,2);
  }

  function post(d,a,u,front){
    const at=face(a),p=h=>at(u,h,edge);
    d.put('shaft',...p(12.827),.664,11.741,.664,red,wood);
    for(const [h,w,t,c,m] of [[7.047,1.342,.254,grey,stone],[7.246,1.13,.177,ivory,stone],
      [7.413,.934,.157,copper,brass],[7.591,.817,.245,jade,brass],[7.801,.774,.141,gilt,brass],
      [10.087,.781,.124,copper,brass],[12.785,.941,.479,blue,brass],[13.079,.784,.104,gilt,brass],
      [16.552,.816,.181,old,brass],[16.703,.823,.101,gilt,brass]])
      d.put('octBase',...p(h),w,t,w,c,m,a);
    for(const y of [11.982,18.392]){
      for(const s of sides){
        if(front&&abs(u+s*pitch)===0)continue;
        casting(d,'sfBracket',p(y-1.981),a+s*turn,jade);
      }
      d.put('filet',...p(y-.321),.961,.334,.991,jade,wood,a);
      d.put('filet',...p(y-.121),1.292,.224,1.184,copper,brass,a);
      d.put('filet',...p(y+.051),1.757,.229,.912,oak,wood,a);
      rosette(d,at(u,y-.261,edge-.514),a+PI,.573);
    }
    // A pair of narrow ribbons break up the repeated columns.
    if(abs(u)===pitch){
      d.put('silkBanner',...at(u,17.974,14.968),1.239,3.941,1.491,0x1d515b,43,a+PI);
      d.put('pole',...at(u,18.008,14.966),.133,1.636,.133,copper,brass,a,turn);
      for(const s of sides){
        d.beam(...at(u+s*.556,18.006,14.971),...at(u+s*.556,18.376,15.54),.071,old,brass);
        d.put('bead',...at(u+s*.821,18.01,14.968),.168,.169,.171,gilt,brass);
      }
    }
  }
  function windowBay(d,a,u,w,warm,door){
    const at=face(a);
    for(const [y,h] of [[9.832,3.144],[15.516,3.527]]){
      if(door&&y<deck)continue;
      // Paper is set behind both the vertical muntins and the lower
      // sill. The upper tinted panes read through the open arcade.
      d.box(...at(u,y,21.869),w-.43,h,.164,warm?0xffc278:0x87cbd6,2,a);
      for(const s of sides){
        d.box(...at(u+s*(w*.5-.096),y,21.721),.213,h+.447,.468,ink,wood,a);
        d.box(...at(u,y+s*(h*.5+.079),21.712),w-.256,.192,.414,oak,wood,a);
        d.box(...at(u+s*w*.264,y,21.722),.121,h,.183,red,wood,a);
      }
      d.box(...at(u,y+h*.282,21.694),w-.443,.116,.196,jade,wood,a);
      d.box(...at(u,y-h*.5+.033,21.542),w-.35,.071,.169,copper,brass,a);
      rosette(d,at(u,y+h*.28,21.521),a+PI,.452);
      d.box(...at(u,y-h*.5-.653,21.815),w-.324,.953,.299,jade,wood,a);
      d.put('brocade',...at(u,y-h*.5-.656,21.657),w-.583,.611,1,blue,8,a+PI);
    }
  }
  // The front gallery stops at each side of the moon gate.
  for(let i=0;i<4;i++){
    const a=turn*i,at=face(a),front=i===0;
    local(a,0,18.8,d=>{
      if(i%2)staircase(d,a,i===1?1:-1);
      else if(front)for(const s of sides)landing(d,a,s>0?pitch:-21.96,s>0?21.96:-pitch,15.2,21.966);
      else landing(d,a,-21.96,21.96,15.2,21.966);
      for(let j=-2;j<2;j++){
        const u=(j+.5)*pitch;
        if(!front||j!==0)post(d,a,j*pitch,front);
        if(front&&abs(u)<pitch)continue;
        for(const y of [deck-.658,18.528]){
          d.box(...at(u,y,edge),pitch,.581,.789,oak,wood,a);
          d.box(...at(u,y-.263,edge-.361),pitch,.074,.174,copper,brass,a);
          d.put('brocade',...at(u,y+.059,edge-.405),pitch-.518,.361,1,jade,13,a+PI);
          for(let q=-2;q<=2;q++){
            // Keep the stairwell open right up to its header.
            const x=u+q*1.491;
            const crossing=i===1&&y>deck&&-x>yuhengWell.back-.11&&-x<yuhengWell.front+.11;
            const depth=crossing?yuhengWell.left-edge:y>deck||!(i%2)||((i===1?1:-1)*u<0)?6.238:2.421;
            d.box(...at(x,y+.152,edge+depth*.5),.219,.271,depth,jade,wood,a);
          }
        }
        rail(d,at(u-pitch*.5+.37,0,edge-.227),at(u+pitch*.5-.37,0,edge-.227),deck,4);
        const h=(j+i)%2?14.966:10.27;
        const top=h>deck?18.34:11.695;
        d.box(...at(u,top,15.161),.197,.164,1.692,old,brass,a);
        d.put('pole',...at(u,(top+h+.594)*.5,14.457),.058,top-h-.488,.058,copper,brass);
        lantern(d,at(u,h,14.457),.612,1.106,a,true);
      }
      for(let j=-4;j<4;j++){
        if(front&&abs(j+.5)<2)continue;
        windowBay(d,a,(j+.5)*5.329,5.329,abs(j+.5)===3.5||(j+i)%5===0,i===2&&abs(j+.5)<1);
      }
      if(front){
        // The fixed iris stays between the pedestrian leaves. The back
        // reveal lines up with both apertures in the outer stonework.
        yuhengWall(d,at,a,15.169,6.971,18.027,21.8,.286,0xb6a486,stone,yuhengDoors.south);
        for(const [r,v,c,m] of [[5.376,21.571,old,brass],[5.099,21.471,jade,wood],[4.72,21.374,blue,brass]])
          d.put('moonBack',...at(0,12.34,v),2*r,.141,2*r,c,m,a,0,-turn);
        for(let k=0;k<8;k++){
          d.put('irisLeaf',...at(0,12.34,21.251),.951,.951,.571,k%2?jade:blue,14,PI,k*oct);
          const t=k*oct;
          rosette(d,at(4.887*sin(t),12.34+4.887*cos(t),21.304),PI,.327);
        }
        rosette(d,at(0,12.34,20.949),PI,2.692,true);
        for(const s of sides){
          rail(d,at(7.912*s,0,15.989),at(7.912*s,0,21.343),deck,3);
          d.box(...at(s*9.036,12.491,21.768),2.983,10.991,.377,oak,wood,a);
          d.put('silkBanner',...at(s*9.036,16.81,21.389),2.057,6.862,1.458,jade,43,PI);
          d.put('pole',...at(s*9.036,16.846,21.389),.121,2.39,.121,copper,brass,0,turn);
          for(const q of sides)
            d.beam(...at(s*9.036+q*1.105,16.846,21.389),...at(s*9.036+q*1.105,16.846,21.654),.094,old,brass);
        }
      }
    });
  }
  // Intake bench on the west bank. An open case, empty wells and tied
  // packets show how the cores go from the mechanism into consignments.
  const benchAngle=-.55,bench=face(benchAngle);
  local(benchAngle,0,13.88,d=>{
    const at=(u,y,v)=>bench(u,y,13.88+v);
    const slab=(u,y,v,w,h,l,c,m=wood,rx=0)=>d.put('filet',...at(u,y,v),w,h,l,c,m,benchAngle,0,rx);
    slab(0,7.866,0,4.574,.155,1.421,oak,30);
    slab(0,7.767,0,4.482,.064,1.373,copper,brass);
    for(const s of sides){
      for(const q of sides){
        slab(s*1.879,7.321,q*.491,.179,.845,.181,red);
        slab(s*1.879,7.006,q*.491,.247,.139,.245,old,brass);
        d.beam(...at(s*1.878,7.422,q*.489),...at(s*1.511,7.748,q*.489),.112,red,wood);
      }
      slab(0,7.577,s*.493,3.822,.272,.141,blue);
      d.put('brocade',...at(0,7.577,s*.57),3.514,.207,1,ink,8,benchAngle+(s<0?PI:0));
      slab(1.687,8.099,s*.312,.543,.293,.53,jade);
      slab(1.687,8.254,s*.312,.565,.064,.549,old,brass);
      slab(1.687,8.104,s*.312,.085,.386,.569,red);
    }
    slab(-.384,7.991,0,2.093,.094,1.092,old,brass);
    slab(-.384,8.044,0,2.041,.054,1.034,0x322435);
    slab(-.384,8.481,-.648,2.096,.956,.113,jade,wood,-.252);
    d.put('brocade',...at(-.384,8.485,-.579),1.977,.817,1,ink,13,benchAngle,0,-.252);
    slab(-.384,8.933,-.762,2.126,.056,.123,copper,brass,-.252);
    for(const s of sides){
      slab(-.384+s*1.002,8.115,0,.089,.236,1.076,red);
      slab(-.384,8.114,s*.5,1.924,.229,.082,red);
      slab(-.384+s*.691,8.142,.549,.143,.188,.042,gilt,brass);
      for(let j=0;j<4;j++){
        const u=-1.078+.46*j;
        d.put('sfWell',...at(u,8.127,s*.23),.407,.145,.407,copper,brass);
        if(s<0&&j!==2||s>0&&j===0){
          core(d,at(u,8.273,s*.23),.327,.348,benchAngle+.494*j,false);
        }
      }
    }
    d.put('socket',...at(-1.841,8.014,.032),.402,.144,.402,copper,brass);
    lantern(d,at(-1.841,8.385,.032),.356,.543,benchAngle);
  });

  // The stepped coffer rises between the girders, with lattice ribs
  // radiating towards the hanging motor rather than a flat lit ceiling.
  work.near(x,z,d=>{
    yuhengSlab(d,x,z,43.936,19.271,.184,0x392930,30);
    for(const [r,y,h,c,m] of [[12.061,19.115,.341,oak,wood],[11.639,18.978,.113,copper,brass],
      [9.794,19.164,.263,blue,wood],[7.086,19.102,.238,old,brass]])
      d.put('sfRim',x,y,z,r*2,h,r*2,c,m);
    for(let k=0;k<32;k++){
      const a=k*tau/32,at=face(a),big=k%4===0;
      d.box(...at(0,19.163,7.888),big?.29:.137,.226,7.818,big?copper:jade,big?brass:wood,a);
      if(big){
        d.box(...at(0,18.963,3.695),1.252,.184,.347,blue,wood,a);
        d.put('brocade',...at(0,18.844,3.695),1.123,.534,1,ink,13,a,0,turn);
      }
    }
    for(let k=0;k<4;k++){
      const a=k*turn,at=face(a);
      d.box(...at(0,18.892,13.853),28.081,.498,.596,red,wood,a);
      d.beam(...at(0,19.039,11.538),...at(0,18.746,15.538),.379,jade,wood);
      d.beam(...at(8.27,19.03,8.27),...at(15.417,18.513,15.419),.418,jade,wood);
    }
  });
}

// The pool lies above the river. Its camera reflects about the local
// water level, so the moving image follows the gallery and not the sky.
function shangfangPool(T,mirror,noise,grain){
  const surface=new T.ShaderMaterial({
    uniforms:{reflection:{value:mirror.texture},size:{value:new T.Vector2()},grain:{value:grain}},
    vertexShader:`
      varying vec3 P;
      void main(){
        vec4 q=modelMatrix*vec4(position,1.);
        P=q.xyz;
        gl_Position=projectionMatrix*viewMatrix*q;
      }`,
    fragmentShader:noise+`
      uniform vec2 size;
      uniform sampler2D reflection;
      varying vec3 P;
      void main(){
        // Four spillways land on either side of the two principal axes.
        vec2 p=P.xz-vec2(448.,-249.);
        vec2 d=abs(p)-vec2(3.938,9.515);
        float l=length(d);
        float radius=length(p);
        vec2 w=mat2(.893,.45,-.45,.893)*p;
        float a=noise(w*vec2(2.03,6.31))-.5;
        float b=noise(w.yx*vec2(1.13,5.23))-.5;
        vec2 ripple=vec2(a,b);
        float wind=noise(w*vec2(.392,1.43));
        float beat=cos(l*22.+a*.748);
        float foam=exp(-1.41*l);
        float fall=exp(-.687*l);
        vec2 rings=d*sign(p)/max(.038,l)*beat*fall;
        vec2 slope=.029*ripple+.097*rings;
        vec3 V=normalize(cameraPosition-P);
        float grazing=pow(1.-max(0.,dot(V,normalize(vec3(slope.x,1.,slope.y)))),3.);
        vec2 uv=gl_FragCoord.xy/size;
        uv.y=1.-uv.y;
        uv+=vec2(.338,.491)*slope;
        vec2 blur=vec2(.00077,.00196);
        vec3 image=texture2D(reflection,uv).rgb*.58
          +.21*(texture2D(reflection,uv+blur).rgb+texture2D(reflection,uv-blur).rgb);
        float border=smoothstep(5.4,6.84,radius)*(1.-smoothstep(10.59,12.28,radius));
        vec3 water=vec3(.006,.041,.049)*(.362+.667*wind)*(.274+.726*border);
        float caustic=pow(1.-abs(noise(w*3.7+ripple)-.5),9.);
        water+=vec3(.004,.019,.017)*caustic*border;
        vec3 reflected=.49*image*image;
        vec3 light=water*(1.-.7*grazing)+reflected*(.439+.523*grazing);
        light+=foam*vec3(.092,.184,.176)*(.488+.417*beat+.578*a);
        gl_FragColor=vec4(sqrt(max(vec3(0.),light)/.49),1.);
      }`
  });
  const pool=new T.Mesh(new T.CircleGeometry(12.26,96),surface);
  pool.position.set(448,6.61,-249);
  return pool;
}
