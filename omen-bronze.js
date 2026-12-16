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
  const blade=new T.Shape();
  blade.moveTo(0,.196);
  blade.bezierCurveTo(-.099,.339,-.032,.674,.186,.881);
  blade.bezierCurveTo(.337,.889,.378,.876,.412,.788);
  blade.bezierCurveTo(.209,.745,.134,.649,.204,.503);
  blade.quadraticCurveTo(.113,.499,.192,.294);
  blade.lineTo(0,.196);
  function cast(name,shape,depth,bevel,segments=8){
    const block=geo[name]=new T.ExtrudeGeometry(shape,{curveSegments:segments,depth,
      bevelSegments:2,bevelThickness:bevel,bevelSize:bevel});
    block.translate(0,0,-depth*.5);
    return block;
  }
  cast('omenSpoke',blade,.122,.013);
  // A broad, hollow C-section collects the wheel pins. One pattern is
  // turned over for the other side, along with its channels and cover plates.
  const crescent=new T.Shape();
  crescent.moveTo(.523,.303);
  crescent.bezierCurveTo(.272,.635,-.286,.612,-.495,.264);
  crescent.bezierCurveTo(-.784,-.252,-.337,-.788,.248,-.596);
  crescent.quadraticCurveTo(.507,-.499,.528,-.237);
  crescent.lineTo(.468,-.228);
  crescent.bezierCurveTo(.267,-.56,-.381,-.56,-.421,-.066);
  crescent.bezierCurveTo(-.466,.417,.073,.61,.443,.276);
  crescent.lineTo(.523,.303);
  // Merge the lighting normals along the rolled face only. Keep both
  // shoulder bevels sharp where they turn into the flat cheek plates.
  const casting=cast('omenCrescent',crescent,.642,.0095,32);
  const {position,normal}=casting.attributes,rolls=new Map();
  for(let i=0;i<position.count;i++){
    if(Math.abs(normal.getZ(i))>.001)continue;
    const x=position.getX(i),y=position.getY(i);
    const key=round(x*1e5)+','+round(y*1e5);
    const n=new T.Vector3().fromBufferAttribute(normal,i);
    const same=rolls.get(key)??[];
    let strip=same.find(q=>q.first.dot(n)>.967);
    if(!strip){
      strip={first:n,total:new T.Vector3(),indices:[]};
      same.push(strip);rolls.set(key,same);
    }
    strip.total.add(n);strip.indices.push(i);
  }
  for(const profiles of rolls.values())for(const {total,indices} of profiles){
    total.normalize();
    for(const i of indices)normal.setXYZ(i,total.x,total.y,total.z);
  }
  bridgeSweep(patch,'omenCradleLip',t=>{
    const a=.722+t*4.97;
    return [.51*cos(a)-.012,.536*sin(a)-.053,.005+.014*sin(PI*t)];
  },[[-1,-.009],[-1,0],[-.54,.008],[.645,.008],[1,0],[1,-.009],[-1,-.009]]);
  const teeth=[[-.5,.847],[-.322,.847],[-.224,.924],[-.139,1],[.145,1],[.279,.85],[.334,.847]];
  patch('omenTeeth',14*teeth.length,8,(u,v)=>{
    const j=round(u*14*teeth.length),[d,r]=teeth[j%teeth.length],a=(Math.floor(j/teeth.length)+d)*tau/14;
    const [t,z]=[[.723,-.047],[.749,-.077],[r-.018,-.077],[r,-.046],[r,.049],
      [r-.019,.081],[.748,.081],[.723,.049],[.723,-.047]][round(v*8)];
    return [t*cos(a),t*sin(a),z,u,v];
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
    const wheel=style==='wheel',fine=style!=='small';
    const k=wheel?.829:1;
    if(wheel)put('omenTeeth',x,y,z,r,r,r,copper,gilt,angle);
    face('omenHoop',-.026,k,.961,copper);
    face('omenRim',.061,k*.978,.717,pale);
    face('omenRim',.094,k*.775,.626,gold);
    if(fine)face('omenRim',-.114,k*.941,.74,0xd7a276);
    const n=wheel?4:5;
    for(let i=0;i<n;i++){
      const b=tau*i/n+(.12+(wheel?.591:0));
      const s=k*r;
      if(fine)put(wheel?'omenSpoke':'omenScroll',...at(0,0,.003),s,s,s,wheel?copper:gold,gilt,angle,b);
      else put('plate',...at(-k*.49*sin(b),k*.49*cos(b),0),.134*s,.627*s,.108*s,copper,gilt,angle,b);
      if(fine){
        put('bead',...at(-k*.83*sin(b),k*.83*cos(b),.062),.11*s,.11*s,.095*s,pale,gilt,angle);
        if(!wheel)put('bead',...at(.094*cos(b)-.392*sin(b),.094*sin(b)+.392*cos(b),.032),
          .091*s,.091*s,.142*s,pale,gilt,angle);
      }
    }
    const hub=wheel?.808:.501;
    disk(-.12,hub*.566,.313,tarnish);
    face('omenHub',.006,hub,1,wheel?gold:copper);
    disk(.106,.534*hub,.089,iron,steel);
    if(fine){
      face('omenRim',.095,.304*hub,.386,gold);
      disk(.163,.419*hub,.056,enamel,china);
      put('bead',...at(0,0,.193),.22*r*hub,.22*r*hub,.082*r,pale,gilt,angle);
    }
  }

  function cradle(x,y,z,s){
    const a=s>0?0:PI;
    put('omenCrescent',x,y,z,1,1,1,0xc39361,gilt,a);
    put('pole',x,y,z,.097,.547,.097,0x82664a,steel,0,0,PI/2);
    for(const k of sides){
      const q=k>0?0:PI;
      put('omenCradleLip',x,y,z+k*.325,1,1,1,0xe1a160,gilt,a);
      badge(x,y,z+.247*k,.369,q,'wheel');
      // A pin belongs to the closed half of the cradle. Keep the throat
      // open to the windows, with a turned collar at each journal.
      for(const slope of [1.04,2.007]){
        const axis=-s*slope;
        const stud=(r,d,h,c)=>put('pin',x+r*sin(axis),y+r*cos(axis),z+k*.213,d,h,d,c,gilt,0,-axis);
        stud(.388,.039,.167,0xe0b068);
        stud(.397,.068,.031,copper);
      }
    }
  }
  return {badge,cradle,cast};
}
