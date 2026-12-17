// The return screens frame the head of the hall, clear of the two small
// lamps on the step behind them. Each translucent field has a curved rail,
// a backing, and a continuous brass lip let into both sides of the timber.
function jingweiWings(work){
  const {T,geo,mat,put,sides,patch}=work;
  const {steel,gilt,lacquer,stoneHall:stone}=mat;
  const p=jingweiPlan,{head:x,wingTip:toe,wingOuter:heel,wingZ:z}=p;
  const black=0x302730,oak=0x5b3931,dark=0x30212a,slate=0x494754;
  const copper=0xaa7340,gold=0xd6ac61;
  const rim=courtCasting(work,'jwWingRim');
  const shell=courtCasting(work,'jwWingShoe');
  const inset=(key,shape,d,r)=>{
    const g=geo[key]=new T.ExtrudeGeometry(shape,
      {depth:d-2*r,curveSegments:12,bevelSize:r,bevelThickness:r,bevelSegments:1});
    g.translate(0,0,r-d/2);
    return g;
  };
  function field(inner,outer,y,h){
    const sh=new T.Shape();
    sh.moveTo(inner,y);
    sh.lineTo(inner,h-1.826);
    sh.bezierCurveTo(inner,h-.942,outer-.796,h-.655,outer-.044,h);
    sh.quadraticCurveTo(outer,h+.031,outer,h-.041);
    sh.lineTo(outer,y);
    sh.closePath();
    return sh;
  }
  // A return lines up with its back post. Leave the two square
  // lamps on the diagonal treads visible from the entrance between them.
  const jamb=3.485,inner=jamb+.106,outer=5.104;
  inset('jwReturn',field(jamb,5.206,.514,8.35),.233,.024);
  const brocade=inset('jwWingTextile',field(inner,outer,.662,8.126),.046,.008);
  const pos=brocade.attributes.position,uv=brocade.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-inner)/(outer-inner),(pos.getY(i)-.662)/7.464);
  function shoe(left,right,y,h){
    const sh=new T.Shape();
    sh.moveTo(left,y);
    sh.quadraticCurveTo(left+.163,h*.482,left+.623,h*.564);
    sh.bezierCurveTo(left+1.089,h*.711,right-.647,h*.752,right-.037,h);
    sh.lineTo(right,h-.051);
    sh.lineTo(right,y);
    sh.closePath();
    return sh;
  }
  inset('jwShoe',shoe(toe,heel,.039,1.665),.661,.037);
  inset('jwShoeField',shoe(toe+.193,heel-.127,.209,1.386),.053,.009);
  for(const s of sides){
    rim.leaf([[jamb+.067,.793,s*.122,.016,.009],[jamb+.067,6.422,s*.122,.026,.021],
      [3.651,6.886,s*.122,.027,.02],[3.879,7.287,s*.122,.023,.02],
      [4.561,7.801,s*.122,.024,.021],[5.131,8.226,s*.122,.027,.021]],
      copper,gilt,[[0,.007,gold]],6);
    shell.leaf([[toe-.021,.023,s*.28,.024,.061],[toe+.146,.477,s*.28,.043,.063],
      [toe+.607,.916,s*.285,.046,.069],[toe+1.148,1.118,s*.285,.046,.066],
      [4.529,1.312,s*.286,.047,.069],[5.119,1.494,s*.29,.045,.071],
      [heel-.035,1.652,s*.294,.029,.071]],s<0?copper:gold,gilt,[],4);
  }
  for(const s of sides){
    const turn=s<0?Math.PI:0;
    put('jwReturn',x,0,z,1,1,1,dark,lacquer,turn);
    put('jwShoe',x,0,z,1,1,1,slate,stone,turn);
    rim.finish(x,0,z,turn);
    shell.finish(x,0,z,turn);
    put('rail',x+s*((toe+heel)/2+.166),.067,z,heel-toe-.226,.137,.742,black,stone);
    put('rail',x+s*((toe+heel)/2+.18),.144,z,heel-toe-.338,.052,.708,copper,gilt);
    put('stile',x+s*5.212,4.811,z,.167,8.822,.306,oak,lacquer);
    for(const y of [1.761,7.87,8.163,9.109]){
      put('plate',x+s*5.212,y,z,.218,.079,.341,copper,gilt);
    }
    for(const hand of sides){
      put('jwWingTextile',x,0,z+.127*hand,1,1,1,0xcaac75,mat.curtain,turn);
      put('jwShoeField',x,0,z+.344*hand,1,1,1,0x353039,steel,turn);
      put('stile',x+s*5.212,5.226,z+.157*hand,.029,7.576,.021,copper,gilt);
    }
    // A bronze upright with a narrow glazed lantern frames the mural.
    const u=p.head+s*2.519,v=p.back+.343;
    put('stile',u,4.024,v,.059,5.911,.077,gold,gilt);
    for(const y of [1.241,6.813,7.976]){
      put('plate',u,y,v-.119,.191,.107,.319,copper,gilt);
    }
    put('box',u,7.396,v,.323,1.102,.282,0xffdb94,mat.lamp);
    for(const j of sides)for(const k of sides){
      put('stile',u+.164*j,7.396,v+.142*k,.033,1.144,.031,black,steel);
    }
    for(const y of [6.821,7.972]){
      put('plate',u,y,v,.428,.071,.382,oak,lacquer);
      put('plate',u,y+.034,v,.429,.026,.389,gold,gilt);
    }
  }

  // Dark hanging valances behind the free-standing panels. Their bias cut
  // is carried right around the return, with a cord at the lower corner.
  for(const s of sides){
    const name='jwValance'+s,h=9.231,w=3.866;
    const edge=(u,v)=>{
      const f=1-v,t=u*u*(3-2*u);
      const bottom=6.378-2.197*t-.137*Math.sin(Math.PI*u);
      const y=bottom+(h-bottom)*v;
      const d=.096*Math.sin(22*u+f*.79)+.048*Math.sin(43.2*u+.747*f);
      return [p.head+s*(2.743+w*u),y,p.back+.395+d*(.24+.76*f),u,v];
    };
    patch(name,46,16,edge);
    put(name,0,0,0,1,1,1,0x642e2d,mat.shade);
    work.line(u=>edge(u,0).slice(0,3),46,.022,copper,gilt);
    const [X,Y,Z]=edge(.229,0);
    put('pin',X,Y-.707,Z,.019,1.463,.019,copper,gilt);
    put('silkKnot',X,Y-1.414,Z,.169,.557,.169,0x472e2c,mat.tassel);
    put('silkThreads',X,Y-1.414,Z,.169,.557,.169,0x292533,mat.tassel);
    put('pole',X,Y-1.476,Z,.104,.118,.104,copper,gilt);
    put('pole',X,Y-1.364,Z,.076,.117,.076,black,steel);
  }
}
