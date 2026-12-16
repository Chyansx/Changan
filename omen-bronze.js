// The front face of a dial is in the XY plane. The holes between the
// spokes, the open side of the cradle and the slot around the axle are real.
function omenBronze(work){
  const {T,geo,mat,patch,put,turned,sides}=work;
  const {PI,sin,cos,round}=Math,tau=2*PI;
  const gold=0xffcf72,pale=0xffdb98,copper=0xb47442,tarnish=0x724329;
  const iron=0x30323a,enamel=0x2b5760;
  const {gilt,steel,china}=mat;
  const bevel=[[.728,-.098],[.942,-.104],[.995,-.071],[1,.057],[.953,.096],
    [.888,.097],[.862,.086],[.791,.086],[.773,.099],[.726,.093],[.709,.057],[.709,-.062],[.728,-.098]];
  turned('omenHoop',bevel,52);
  turned('omenBezel',[[.704,-.091],[.923,-.093],[1,-.059],[1,.066],[.946,.098],
    [.726,.098],[.704,.051],[.704,-.091]],18);
  turned('omenRim',[[.916,-.046],[.975,-.046],[.998,-.022],[1,.019],[.987,.042],
    [.944,.048],[.927,.034],[.923,-.012],[.916,-.046]],44);
  turned('omenHub',[[0,-.135],[.38,-.135],[.46,-.091],[.462,.087],[.398,.16],
    [.372,.16],[.354,.087],[.319,.086],[.279,.062],[0,.062]],28);
  const curl=t=>{
    const a=t*PI*1.827,r=.372-.321*t;
    return [.121+r*sin(a),.429-r*cos(a),.062*(1-.623*t)+.061*sin(PI*t)**4];
  };
  // Mill both edges of the five curling vanes, leaving a recessed web.
  const section=[[-1,-.518],[-1,.519],[-.774,.81],[-.55,.83],[-.416,.58],
    [.422,.58],[.566,.82],[.77,.82],[1,.494],[1,-.502],[.799,-.774],[-.771,-.774],[-1,-.518]];
  bridgeSweep(patch,'omenScroll',curl,section.map(([u,v])=>[u,v*.095]));
  function cast(name,shape,depth,bevel,segments=8){
    const block=geo[name]=new T.ExtrudeGeometry(shape,{curveSegments:segments,depth,
      bevelSegments:2,bevelThickness:bevel,bevelSize:bevel});
    block.translate(0,0,-depth*.5);
    return block;
  }
  // Both faces share one open wheel. Two recessed stays pick up the
  // spindle at the back. The front has four clear windows to the daylight.
  const blade=new T.Shape();
  blade.moveTo(-.026,.094);
  blade.bezierCurveTo(-.018,.158,-.024,.237,-.047,.277);
  blade.lineTo(.042,.277);
  blade.bezierCurveTo(.018,.23,.014,.177,.031,.094);
  blade.closePath();
  cast('omenSpoke',blade,.037,.003,7);
  const vane=new T.Shape();
  vane.moveTo(0,.146);vane.quadraticCurveTo(.008,.193,.015,.223);
  vane.lineTo(0,.25);vane.lineTo(-.015,.223);vane.quadraticCurveTo(-.008,.194,0,.146);
  cast('omenSpokeRidge',vane,.047,.0018,4);
  turned('omenDialCore',[[.22,-.024],[.295,-.025],[.308,-.019],[.312,.018],
    [.302,.028],[.251,.028],[.244,.021],[.23,.021],[.221,.016],[.22,-.024]],64);
  const hubSide=[[.143,.021],[.131,.027],[.126,.042],[.112,.05],[.109,.071],[.098,.079],[0,.079]];
  turned('omenAxle',[...hubSide.map(([r,z])=>[r,-z]).reverse(),...hubSide],48);
  const teeth=[[-.5,.294],[-.268,.294],[-.211,.309],[-.081,.361],[.106,.361],[.214,.306],[.267,.294]];
  patch('omenTeeth',12*teeth.length,8,(u,v)=>{
    const j=round(u*12*teeth.length),[d,r]=teeth[j%teeth.length];
    const a=(Math.floor(j/teeth.length)+d)*tau/12;
    const [t,z]=[[.281,-.017],[.287,-.023],[r-.004,-.023],[r,-.017],[r,.017],
      [r-.004,.023],[.287,.023],[.281,.017],[.281,-.017]][round(v*8)];
    return [t*cos(a),t*sin(a),z,u,v];
  });

  // Cast the open jacket as a continuous folded profile. The rolled
  // lips, blackened seams and the fine key lines follow the same curve
  // as the cheeks, even at the tapered, slightly flared tips.
  const sweep=5.269;
  function jacket(u,f,h){
    const a=.532+u*sweep,low=.5-.5*sin(a);
    const r=.43+.024*sin(2*a+.27)-.018*Math.pow(u,9);
    const width=.148-.067*(u**14+(1-u)**14)+.019*low;
    return [(r+width*f)*cos(a),(.962*r+width*f)*sin(a)-.019,h,u,f];
  }
  const cheek=[[0,-.276],[0,.276],[.025,.301],[.079,.315],[.139,.315],[.161,.308],
    [.192,.309],[.211,.317],[.829,.317],[.863,.308],[.889,.308],[.908,.316],
    [.955,.314],[1,.297],[1,.195],[.949,.176],[.949,.137],[.977,.119],[.977,-.119],
    [.949,-.137],[.949,-.176],[1,-.195],[1,-.297],[.955,-.314],[.908,-.316],
    [.889,-.308],[.863,-.308],[.829,-.317],[.211,-.317],[.192,-.309],
    [.161,-.308],[.139,-.315],[.079,-.315],[.025,-.301],[0,-.276]];
  patch('omenCrescent',80,cheek.length-1,(u,v)=>jacket(u,...cheek[round(v*(cheek.length-1))]));
  const edge=[0,1].map(e=>{
    const shape=new T.Shape(cheek.map(([f,h])=>new T.Vector2(f,h)));
    const face=new T.ShapeGeometry(shape);
    const attr=face.attributes.position,uv=face.attributes.uv;
    for(let i=0;i<attr.count;i++){
      const v=attr.getX(i),w=attr.getY(i);
      attr.setXYZ(i,...jacket(e,v,w));uv.setXY(i,v,w+.5);
    }
    face.computeVertexNormals();
    const name='omenCheekEnd'+e;
    geo[name]=face;work.sheets.add(name);
    return name;
  });
  const fluting=[[.11,.313],[.14,.319],[.14,.323],[.117,.325],[.096,.32],[.11,.313]];
  patch('omenBinding',70,fluting.length-1,(u,v)=>jacket(u,...fluting[round(v*(fluting.length-1))]));
  // Distinct front and reverse castings avoid a reversed local UV frame.
  patch('omenReverse',70,fluting.length-1,(u,v)=>{
    const [f,h]=fluting[round(v*(fluting.length-1))];
    return jacket(u,f,-h);
  });

  function badge(x,y,z,r,angle=0,style='scroll'){
    const sa=sin(angle),ca=cos(angle);
    const at=(u,v,d)=>[x+r*(u*ca+d*sa),y+v*r,z+r*(d*ca-u*sa)];
    function face(id,f,size,h,c,m=gilt){
      put(id,...at(0,0,f),size*r,h*r,size*r,c,m,angle,0,PI/2);
    }
    function disk(f,size,h,c,m=gilt){
      face('pole',f,size,h,c,m);
    }
    const fine=style!=='small';
    face('omenHoop',-.026,1,.961,copper);
    face('omenRim',.061,.978,.717,pale);
    face('omenRim',.094,.775,.626,gold);
    if(fine)face('omenRim',-.114,.941,.74,0xd7a276);
    const n=5;
    for(let i=0;i<n;i++){
      const b=tau*i/n+.12;
      const s=r;
      if(fine)put('omenScroll',...at(0,0,.003),s,s,s,gold,gilt,angle,b);
      else put('plate',...at(-.49*sin(b),.49*cos(b),0),.134*s,.627*s,.108*s,copper,gilt,angle,b);
      if(fine){
        put('bead',...at(-.83*sin(b),.83*cos(b),.062),.11*s,.11*s,.095*s,pale,gilt,angle);
        put('bead',...at(.094*cos(b)-.392*sin(b),.094*sin(b)+.392*cos(b),.032),
          .091*s,.091*s,.142*s,pale,gilt,angle);
      }
    }
    const hub=.501;
    disk(-.12,hub*.566,.313,tarnish);
    face('omenHub',.006,hub,1,copper);
    disk(.106,.534*hub,.089,iron,steel);
    if(fine){
      face('omenRim',.095,.304*hub,.386,gold);
      disk(.163,.419*hub,.056,enamel,china);
      put('bead',...at(0,0,.193),.22*r*hub,.22*r*hub,.082*r,pale,gilt,angle);
    }
  }

  function cradle(x,y,z,s){
    const a=s>0?0:PI;
    const part=(name,c,k=gilt)=>put(name,x,y,z,1,1,1,c,k,a);
    part('omenCrescent',0xb98f69,mat.cast);
    for(const name of edge)part(name,0x8c593c);
    for(const name of ['omenBinding','omenReverse'])part(name,0xe1ba78);
    const spin=(id,d,size,h,c,k=gilt,side=1)=>put(id,x,y,z+d*side,size,h,size,c,k,0,0,side*PI/2);
    part('omenTeeth',0xdeb267);
    spin('omenDialCore',0,1,1,0x65462f,steel);
    spin('omenAxle',0,1,1,0x9e6443);
    spin('shaft',-.027,.146,.253,iron,steel);
    for(const k of sides){
      spin('omenRim',.029,.274,.163,0x765237,gilt,k);
      spin('omenRim',.032,.304,.216,0xe9bc6d,mat.calibre,k);
      spin('omenRim',.028,.226,.114,0xb99666,gilt,k);
      spin('omenRim',.046,.127,.195,0xe2a854,gilt,k);
      spin('omenRim',.077,.1,.224,0xf4cd7e,gilt,k);
      spin('shaft',.087,.163,.034,0x423635,steel,k);
      spin('omenRim',.106,.078,.107,0xb48d57,gilt,k);
      spin('pole',.107,.107,.037,0x28565d,china,k);
      spin('omenBezel',.121,.057,.095,0xc89550,gilt,k);
      put('bead',x,y,z+.125*k,.064,.064,.021,0xe3ca87,gilt);
      // Fluted rivets and broad clamps pin the two covers to the shell.
      for(const u of [.066,.29,.484,.689,.907,.977]){
        const [X,Y]=jacket(u,.49,0);
        put('pin',x+s*X,y+Y,z+.317*k,.045,.014,.045,0x553c2a,steel,0,0,PI/2);
        put('bead',x+s*X,y+Y,z+.325*k,.029,.029,.012,gold,gilt);
      }
      for(let i=0;i<12;i++){
        const b=tau*(i+.5)/12;
        put('bead',x+.274*sin(b),y+.274*cos(b),z+k*.034,.012,.012,.018,0xd3ac73,gilt);
      }
    }
    for(let j=0;j<4;j++){
      const b=PI*(.25+.5*j);
      put('omenSpoke',x,y,z,1,1,1,0x864c34,gilt,0,b);
      put('omenSpokeRidge',x,y,z,1,1,1,0xc3914e,gilt,0,b);
    }
    for(const sign of sides){
      const c=sign*Math.SQRT1_2;
      const point=r=>[x-s*r*Math.SQRT1_2,y+c*r,z-.138];
      work.roundBeam(point(.043),point(.487),.018,0x6e4b38,steel,'pole');
      put('plate',...point(.428),.078,.084,.142,0xb58b4f,gilt,0,sign*s*PI/4);
    }
  }
  return {badge,cradle,cast};
}
