// The fish house follows a kink in the lane. The bowed screen and its
// overhang share a chord, so the five sign drums follow the joinery.
function guishiFish(work){
  const {x,z,yaw,w,d}=guishiPlan.fish,p=guishiPaint;
  const bay=courtBay(work,x,z,yaw),{at,lay}=bay;
  const {mat,roundBeam,line,sides}=work;
  const {sin,cos,hypot,PI}=Math;
  const brown=0x5c392e,red=0x814133,rand=guishiRandom(2917);
  const front=d*.5;
  // The posts meet the rear edge of the serving bay. The interior is
  // set back a second bay so the silhouette is open below the ledge.
  lay('box',0,2.704,-.17,w,5.41,d-.56,p.wood,mat.oak);
  for(const s of sides){
    const [sx,,sz]=at(s*w*.5,0,0);
    const side=courtBay(work,sx,sz,yaw+s*PI/2);
    for(let i=0;i<4;i++){
      const u=(i-1.5)*2.04;
      side.lay('plate',u,2.51,.018,1.951,5.01,.12,i===2?p.wood:0x9b7758,mat.plaster);
      guishiWindow(work,side,u,2.895,.11,1.711,1.998,3,i%3);
      for(let j=0;j<7;j++)side.lay('stile',u+.263*(j-3),.844,.106,.259,1.527,.082,
        [p.wood,red,p.teak,p.wood][(i+j)%4],mat.ironwood);
      side.lay('rail',u,1.645,.135,2.034,.137,.183,brown,mat.oak);
    }
    for(let i=0;i<5;i++)xuanduPost(work,...at(s*w*.5,0,(i-2)*2.041),5.24,.148,brown);
    side.lay('rail',0,4.516,.19,8.314,.321,.421,p.teak,mat.oak);
    side.lay('rail',0,4.652,.427,8.426,.037,.09,p.brass,mat.bronze);
    for(const i of [-3.964,-2,0,2,3.964])guishiCorbel(work,side,i,4.716,.226,.766);
  }
  for(const i of [-4.513,-1.436,1.436,4.513]){
    lay('plate',i,1.216,front-.251,3.221,2.381,.152,p.ebony,mat.inkwood);
    for(let k=0;k<11;k++)lay('stile',i+.275*(k-5),1.231,front-.142,.27,2.344,.1,
      k%5===1?p.teak:p.wood,mat.oak);
    guishiWindow(work,bay,i,3.55,front-.162,2.77,2.134,5,i<0?1:0,2);
    lay('rail',i,.724,front-.059,3.024,.127,.144,brown,mat.oak);
  }
  for(const u of [-5.721,-3.04,-.026,2.882,5.685]){
    xuanduPost(work,...at(u,0,front-.027),5.441,.183,brown);
    guishiCorbel(work,bay,u,4.658,front+.037,.876);
  }
  lay('rail',0,.232,front-.035,w,.382,.507,p.stone,mat.ashlar);
  lay('rail',0,4.881,front+.047,w+.357,.461,.422,brown,mat.oak);
  // Tiered plaster tower behind the timber gable. Its brackets carry
  // an oil merchant's jar well clear of the second storey.
  lay('box',.84,8.985,-1.044,8.491,8.367,5.783,0xc0ad8e,mat.plaster);
  for(const u of [-3.39,-1.302,.84,2.982,5.09]){
    lay('stile',u,9.441,1.953,.247,8.02,.261,p.ebony,mat.oak);
    guishiCorbel(work,bay,u,12.641,2.052,1.16);
  }
  for(const h of [6.551,8.003,10.64,12.474,13.27]){
    lay('rail',.84,h,1.95,8.712,.171,.245,p.wood,mat.oak);
    lay('rail',.84,h+.103,2.055,8.777,.043,.144,p.teak,mat.oak);
    for(const s of sides)lay('rail',.84+4.264*s,h,-1.143,.164,.198,6.037,brown,mat.oak);
  }
  for(const u of [-2.347,-.231,1.911,4.043]){
    guishiWindow(work,bay,u,11.599,1.974,1.771,1.377,3,1);
    for(const h of [7.073,9.973])guishiCorbel(work,bay,u,h,1.952,.754);
  }
  for(const h of [7.541,10.447]){
    lay('rail',.851,h,2.382,8.62,.147,1.026,p.wood,mat.oak);
    lay('rail',.851,h+.05,2.903,8.78,.198,.188,p.ebony,mat.oak);
    lay('rail',.851,h+.121,2.991,8.853,.034,.079,p.brass,mat.bronze);
  }
  const [tx,,tz]=at(.84,0,-1.039);
  xuanduRoof(work,'FishTower',tx,13.419,tz,yaw,10.366,8.659,2.352,.927,
    {grade:1,trim:p.iron,colour:0x5f6059});
  xuanduRoof(work,'FishLeft',...at(-3.76,5.293,-.121),yaw,6.563,10.864,1.912,.332,
    {grade:1,trim:p.iron,ridge:1.034,colour:0x57534a});
  const saddle=guishiPlan.wheel;
  const socket=courtBay(work,saddle.x,saddle.z,saddle.yaw);
  for(const s of sides){
    const u=s*1.24;
    socket.lay('stile',u,5.378,-.419,.631,1.942,.675,p.wood,mat.ironwood);
    socket.lay('plate',u,6.143,-.451,.946,.266,.961,p.iron,mat.iron);
    for(const dy of [5.67,5.834,6.068])socket.lay('plate',u,dy,-.432,.74,.07,.738,
      p.copper,mat.copper);
    work.beam(...socket.at(s*2.39,4.772,.216),...socket.at(u,6.025,-.263),.381,p.wood,mat.oak);
  }
  socket.lay('rail',0,5.781,-.415,3.396,.321,.531,p.ebony,mat.oak);
  socket.lay('rail',0,6.049,-.438,3.512,.267,.563,p.copper,mat.bronze);
  // The small ledge is divided by radial posts. Straight bar segments
  // follow the bulging sill and give the lamps their changing bearings.
  const lip=t=>[2.103+3.066*t,4.313+1.414*(1.-t*t)];
  const segment=(a,b,h)=>{
    const [u,v]=lip(a),[U,V]=lip(b),mid=at((u+U)/2,h,(v+V)/2);
    const angle=yaw-Math.atan2(V-v,U-u),length=hypot(U-u,V-v);
    return {...courtBay(work,mid[0],mid[2],angle),length};
  };
  for(let i=0;i<8;i++){
    const seg=segment(i*.25-1,(i+1)*.25-1,0),b=seg.length;
    for(const [h,t,v,e,c,k]of [
      [1.759,.214,.114,.247,p.ebony,mat.inkwood],[1.902,.074,.148,.327,p.teak,mat.oak],
      [2.009,.122,.127,.226,brown,mat.oak],[2.448,.086,.165,.161,p.elm,mat.oak],
      [2.562,.037,.144,.146,p.brass,mat.bronze],[2.671,.093,.162,.213,p.wood,mat.oak],
      [3.098,.246,.142,.239,p.ebony,mat.oak],[3.283,.163,.182,.467,p.soot,mat.inkwood],
      [3.398,.064,.276,.434,p.teak,mat.oak],[3.524,.083,.194,.557,p.iron,mat.glaze]
    ])seg.lay('rail',0,h,v,b+.041,t,e,c,k);
    for(let j=0;j<4;j++)seg.lay('stile',(-.4+j*.25)*b,2.237,.119,.047,.427,.073,p.wood,mat.oak);
    const [u,D]=lip(.25*i-.873);
    for(const h of [1.783,3.235])lay('rail',u,h,(D+3.92)*.5,b+.072,.122,D-3.556,p.wood,mat.oak);
    if(i===7)continue;
    const [x,z]=lip(i*.25-.75);
    lay('stile',x,2.474,z+.081,.136,1.298,.162,p.teak,mat.oak);
    lay('plate',x,2.733,z+.081,.201,.062,.27,p.brass,mat.bronze);
    if(i%2===0)work.beam(...at(x,1.217,4.17),...at(x,1.73,z+.152),.143,p.wood,mat.oak);
  }
  // Two narrow hoops, inset porcelain fronts, thumb-worn outer rim and
  // pivot collars joining the row of hanging shop signs.
  for(let i=0;i<5;i++){
    const u=.125+1.102*i,q=(u-2.103)/3.066;
    const v=5.699-.748*q*q,h=4.198-.089*q*q;
    const [X,,Z]=at(u,h,v),angle=yaw+.431*q;
    const drum=courtBay(work,X,Z,angle),r=i===4?.429:.521;
    const rim=(name,y,d,w,t,c,k)=>drum.lay(name,0,y,d,w,t,w,c,k,0,PI/2);
    rim('gsAxle',h,0,2*r,.301,p.wood,mat.ironwood);
    rim('gsAxle',h,.158,1.847*r,.045,i===4?p.iron:0xd9ac68,mat.pottery);
    for(const side of sides){
      drum.lay('gsHoop',0,h,.157*side,2*r,2*r,1.34*r,p.copper,mat.bronze);
      drum.lay('fine',0,h,.185*side,1.811*r,1.811*r,1.57*r,p.gold,mat.gilt);
      drum.lay('pin',side*(r+.027),h,0,.129,.312,.129,p.iron,mat.iron,PI/2);
      drum.lay('box',side*.144,h-.538,0,.106,.281,.139,p.wood,mat.ironwood);
      for(const sign of sides)drum.lay('plate',side*(r+.024),h+sign*.083,0,.079,.047,.209,
        p.brass,mat.bronze);
    }
    const ochre=[0xb96c47,0xd28f59,0xe6b375,0xecc084,0x5f5145];
    drum.lay('gsCoin',0,h,.187,1.798*r,1.798*r,1,ochre[i],mat.script+i);
    drum.lay('rail',0,3.582,0,.516,.144,.553,p.iron,mat.iron);
    for(let j=0;j<10;j++){
      const a=i*.131+PI*j*.2;
      drum.lay('bead',cos(a)*r*.958,h+sin(a)*r*.958,.179,.033,.033,.026,p.gold,mat.gilt);
    }
  }
  const A=guishiPlan.oil;
  for(let i=0;i<3;i++){
    const h=7.141+i*1.363;
    roundBeam(at(4.62,h,2.031),at(4.62,h+.373,3.387),.075,p.iron,mat.iron,'pole');
    line(t=>at(4.62,h+.38+.493*sin(t*PI),3.372+1.302*t),12,.065,p.wood,mat.oak);
    roundBeam(at(4.62,h+.371,4.54),at(4.62,h+.371,4.928),.117,p.brass,mat.bronze,'pole');
  }
  // A hammered oil jar hangs by a sling over the corner of the lane.
  const J=courtBay(work,A.x,A.z,-.091);
  const lipJar=[[.28,-1.266],[.426,-1.279],[.485,-1.23],[.477,-1.127],[.542,-1.074],
    [.691,-.655],[.813,-.219],[.861,.234],[.833,.488],[.731,.721],[.513,.926],
    [.427,1.001],[.47,1.071],[.536,1.106],[.517,1.183],[.4,1.204],[.398,1.104]];
  const jar=work.geo.gsOilJar=new work.T.LatheGeometry(
    lipJar.map(([r,y])=>new work.T.Vector2(r,y)),56,-PI);
  const uv=jar.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const h=jar.attributes.position.getY(i);
    uv.setXY(i,.5+(uv.getX(i)-.5)*3.967,.5+(h+.111)/1.44);
  }
  J.lay('gsOilJar',0,A.y,0,1,1,1,0x594034,mat.script+5);
  J.lay('gsAxle',0,A.y-1.255,0,.839,.079,.839,p.ebony,mat.ironwood);
  // A folded linen bung, tied under the rolled lip. The lid bows over
  // the stopper and the two sling ropes pull into the loose edge.
  work.patch('gsStopper',57,11,(u,t)=>{
    const a=u*2*PI,v=Math.min(1,t*1.87),k=sin(v*PI*.5);
    const ripple=.58*cos(8*a)+.279*sin(13*a)+.185*cos(21*a-.846*t);
    const r=.002+.539*k+.074*t*ripple+.121*t*t*t;
    const h=1.436-.093*v-.631*Math.max(0,t-.413)*(1+.248*ripple);
    return [sin(a)*r,h,cos(a)*r,u*1.437,t];
  });
  J.lay('gsStopper',0,A.y,0,1,1,1,0x766977,mat.cloth);
  for(let i=0;i<4;i++){
    const h=1.266-i*.039;
    line(t=>{
      const a=2*PI*t,v=(1.343-h)/.631+.413,r=.552+.117*v**3+
        .072*v*(.58*cos(8*a)+.279*sin(13*a)+.185*cos(21*a-.846*v));
      return J.at(r*sin(a),A.y+h+.006*sin(4*PI*t+i),r*cos(a));
    },88,.019,i%2?p.teak:p.elm,mat.cord);
  }
  for(const s of [-1,1]){
    const r=.229;
    line(t=>J.at(s*.124+.683*r*cos(PI*t*2)+r*.243*sin(PI*t*2),A.y+1.658+.323*sin(2*PI*t),
      .241+.072*s*sin(PI*t*2)),36,.032,p.elm,mat.cord);
  }
  lay('rail',4.61,13.438,3.363,1.273,.164,.243,p.iron,mat.iron);
  for(const s of sides){
    lay('rail',4.61+.414*s,13.438,2.58,.15,.187,1.92,p.wood,mat.oak);
    work.beam(...at(4.61+.414*s,12.737,1.873),...at(4.61+.414*s,13.39,3.341),.119,p.teak,mat.oak);
  }
  for(const [v,r,h]of [[-1.23,.478,.071],[-1.107,.534,.043],[.786,.696,.072],
    [.853,.631,.031],[1.173,.541,.067],[1.283,.447,.142]]){
    J.lay('gsAxle',0,A.y+v,0,r*2,h,r*2,v>1.2?p.wood:p.brass,v>1.2?mat.oak:mat.bronze);
  }
  function jarRadius(h){
    let k=5;
    while(lipJar[k][1]<h)k++;
    const [a,v]=lipJar[k-1],[b,V]=lipJar[k];
    return a+(b-a)*(h-v)/(V-v)+.011;
  }
  for(const s of sides){
    line(t=>{
      const h=t*1.908-1.104;
      return J.at(s*jarRadius(h),A.y+h,.041);
    },21,.029,p.elm,mat.cord);
    line(t=>J.at(s*(.712*(1-t)+.296*sin(PI*t)),A.y+.744+1.162*t,.057*s),12,
      .039,p.teak,mat.cord);
    roundBeam(J.at(0,A.y+1.891,.057*s),at(4.61+s*.414,13.438,3.363),.044,p.ebony,mat.cord);
  }
  for(const s of sides){
    const a=s*1.016;
    for(let i=0;i<2;i++){
      const h=1.364*i-1.021;
      line(t=>{
        const k=h+.471*t,angle=a+s*(.094*t+.052*sin(6.283*t));
        return J.at(jarRadius(k)*sin(angle),A.y+k,jarRadius(k)*cos(angle));
      },13,.021,p.brass,mat.bronze);
    }
    const angle=a+.128;
    line(t=>{
      const k=t*1.718-.971,r=jarRadius(k);
      return J.at(r*sin(angle),A.y+k,r*cos(angle));
    },21,.016,p.teak,mat.cord);
  }
  guishiGable(work,bay);
  for(let j=0;j<3;j++){
    const [a,h,b]=at(-5.029+.927*j,3.479+.19*rand(),4.96);
    guishiLantern(work,a,h,b,.489,.568,4.93-h-.284,0xc78740,j===1);
  }
}

function guishiGable(work,bay){
  const {mat,patch,sides}=work,p=guishiPaint,{at,lay}=bay;
  const {cos,sin,PI}=Math;
  const c=.738,tip=5.132,apex=7.075;
  // Salvaged tiles run down the two unequal slopes. Coordinates in
  // tile widths and courses keep the lap spacing constant on the rake.
  for(const s of sides){
    const span=s<0?3.12:5.465,key=s<0?'gsPitchShort':'gsPitchLong';
    const surface=(t,k,under=0)=>{
      const row=t*span,x=c+s*row;
      const h=apex-2.171*t*(1.412-.412*t)+.145*k+.19*k**3;
      return [x,h+under,tip-k*9.326];
    };
    for(const soffit of [0,1]){
      const name=key+(soffit?'Under':'');
      patch(name,soffit?10:29,soffit?12:174,(u,v)=>{
        const k=s===1?v:1-v;
        const roll=cos(k*58*PI);
        const tile=soffit?-.238:.057*Math.max(0,roll)**.652+.023*roll;
        return [...surface(u,k,tile),k*29,u*span/.329];
      });
      lay(name,0,0,0,1,1,1,soffit?p.wood:0x625e54,soffit?mat.oak:mat.glaze);
    }
    for(const v of [.0,.072,.118,.218,1.]){
      work.line(t=>at(...surface(t,v,-.289)),12,.109,p.wood,mat.oak,'pin');
      for(const h of [-.137,-.017])work.line(t=>at(...surface(t,v,h)),14,.081,
        v===0?p.iron:p.teak,mat.inkwood);
    }
    const count=Math.ceil(span/.34);
    for(let j=0;j<count;j++){
      const [x,y,z]=surface((j+.46)/count,0,-.153);
      lay('pin',x,y,z+.101,.244,.173,.244,p.teak,mat.oak,0,PI/2);
      lay('gsLoop',x,y,z+.193,.189,.189,.191,p.brass,mat.bronze);
    }
    for(let j=0;j<29;j++){
      const [x,y,z]=surface(1,j/29,-.108);
      work.put('pin',...at(x,y,z),.148,.237,.148,p.iron,mat.bronze,
        Math.atan2(at(c+s*span,0,0)[0]-at(c,0,0)[0],at(c+s*span,0,0)[2]-at(c,0,0)[2]),0,PI/2);
    }
    for(let i=0;i<15;i++){
      const u=(i+.5)/15,[x,h]=surface(u,0,-.346);
      if(h<=4.49)continue;
      lay('stile',x,(h+4.476)/2,4.86,span/15-.004,h-4.476,.217,i%4===0?p.wood:brownWood(i),mat.oak);
    }
  }
  function brownWood(i){return [0x5a382c,0x52382d,0x714836][i%3]}
  for(const [h,width]of [[4.582,8.277],[4.791,7.106],[5.447,4.9],[5.628,4.031]])
    lay('rail',1.731,h,5.019,width,.137,.188,p.wood,mat.oak);
  guishiLoftScreen(work,bay);
  const h=apex-.089;
  lay('gsAxle',c,h,5.151,.724,.139,.724,p.ebony,mat.inkwood,0,PI/2);
  for(const r of [.633,.769])lay('gsHoop',c,h,5.247,r,r,.82,p.brass,mat.bronze);
  for(let j=0;j<6;j++)lay('rail',c+.137*sin(PI*j/3),h+.137*cos(PI*j/3),5.253,.043,.283,.053,p.brass,mat.bronze,-PI*j/3);
}

// A coopered, projecting upper bay above the five sign drums. The
// narrow staves are cut along the two pitches of the gable. The two
// braced ends carry a bowed apron above a recessed, ventilated sill.
function guishiLoftScreen(work,bay){
  const {at,lay}=bay,{mat,sides,beam,line}=work,p=guishiPaint;
  const {sin,cos,hypot,atan2,PI}=Math;
  const top=u=>6.411-.164*u-.589*u*u;
  const point=u=>[1.174+1.528*u,5.113+1.216*(1.-u*u)];
  const rand=guishiRandom(81498);
  const stations=20;
  for(let j=0;j<stations;j++){
    const u=j*2/stations-1,U=u+2/stations,t=(u+U)*.5;
    const [x,z]=point(u),[X,Z]=point(U),h=top(t),length=hypot(X-x,Z-z);
    const [cx,,cz]=at((x+X)/2,0,(z+Z)/2);
    const panel=courtBay(work,cx,cz,guishiPlan.fish.yaw-atan2(Z-z,X-x));
    const shade=[0x724b38,0x704531,0x5c382c,0x674031,0x634331][Math.floor(rand()*5)];
    const foot=5.091+.188*(1-t*t);
    panel.lay('stile',0,(h+foot)/2,0,length-.004,h-foot+.009,.092,shade,mat.oak);
    for(const [y,depth,r,finish,tint]of [[foot-.047,.115,.126,mat.ironwood,p.ebony],
      [foot+.039,.07,.029,mat.bronze,p.copper]]){
      panel.lay('rail',0,y,depth*.304,length+.024,r,depth,tint,finish);
    }
    if(j%2===0){
      panel.lay('pin',0,foot+.031,.108,.042,.054,.042,p.iron,mat.iron,0,PI/2);
      const [x,z]=point(t);
      lay('pin',x,top(t)-.019,z+.186,.048,.077,.048,p.brass,mat.bronze,0,PI/2);
    }
    if(j%4===0){
      const pos=point(u);
      lay('stile',pos[0],(top(u)+foot)/2,pos[1],.104,top(u)-foot+.16,.135,p.wood,mat.oak);
    }
    const [a,d]=point(t);
    beam(...at(a,5.039,4.879),...at(a,foot-.094,d+.03),.124,p.wood,mat.ironwood);
    if(j%3===0)beam(...at(.74,6.206,4.819),...at(a,h-.051,d),.132,p.teak,mat.oak);
  }
  // A small tiled canopy covers the projecting staves. The flashings
  // are continuous across the changes in height of the cut board ends.
  const drip=(u,v)=>{
    const [x,z]=point(u);
    const y=top(u)+.117+.241*(1-v)+.068*(1-v)**3;
    const roll=cos(12*PI*u);
    return [x,y+.027*Math.max(0,roll)+.011*roll,4.717+(z+.216-4.717)*v];
  };
  work.patch('gsShopCap',96,8,(t,v)=>[...drip(2*t-1,v),t*12,v*4]);
  work.patch('gsShopLip',96,3,(t,v)=>{
    const u=t*2-1,[x,y,z]=drip(u,1);
    return [x,y+v*(top(u)-.153-y),z-.038*v,t,v];
  });
  work.patch('gsShopUnder',48,6,(t,v)=>{
    const u=t*2-1,[x,,z]=drip(u,1);
    return [x,top(u)-.153+.271*v,z-.038-v*(z-4.755),t,v];
  });
  lay('gsShopCap',0,0,0,1,1,1,0x585453,mat.glaze);
  lay('gsShopLip',0,0,0,1,1,1,p.wood,mat.ironwood);
  lay('gsShopUnder',0,0,0,1,1,1,p.ebony,mat.oak);
  for(const [h,r,c,k]of [[.083,.022,p.brass,mat.bronze],[-.086,.041,p.ebony,mat.ironwood],
    [-.153,.024,p.copper,mat.bronze]]){
    line(t=>{
      const u=t*2-1,[x,z]=point(u);
      return at(x,top(u)+h,z+.201+h*.116);
    },42,r,c,k);
  }
  for(const s of sides){
    const x=1.174+s*1.451;
    lay('plate',x,5.021,5.153,.386,.267,.535,p.wood,mat.oak);
    beam(...at(x,4.757,4.839),...at(x-s*1.112,5.194,6.207),.153,p.teak,mat.ironwood);
    beam(...at(x,4.922,4.889),...at(x-s*.632,5.226,5.928),.117,p.wood,mat.ironwood);
    for(let i=0;i<4;i++){
      const v=i/3,t=s*(.241+.181*v);
      const [u,d]=point(t);
      beam(...at(u,5.188,4.857),...at(u,5.236-.116*v,d),.071,p.teak,mat.oak);
    }
    const [sx,z]=point(s);
    const length=z+.182-4.734;
    lay('rail',sx,top(s)+.129,4.734+.5*length,.068,.282,length*1.149,
      p.wood,mat.ironwood,0,.466);
  }
  // The pierced flower set into the centre is fastened through the
  // staves. Each copper strap returns to the small iron pin at its root.
  lay('gsLoop',1.173,5.807,6.403,.601,.601,.377,p.iron,mat.bronze);
  for(let i=0;i<8;i++){
    const a=PI*i/4;
    lay('plate',1.173+.179*sin(a),5.807+.179*cos(a),6.412,.073,.194,.036,p.teak,mat.oak,-a);
    lay('pin',1.173+.241*sin(a),5.807+.241*cos(a),6.441,.034,.044,.034,p.brass,mat.bronze,0,PI/2);
  }
  lay('gsAxle',1.173,5.807,6.396,.207,.161,.207,p.brass,mat.bronze,0,PI/2);
}
