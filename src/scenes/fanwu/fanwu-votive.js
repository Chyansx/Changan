// Both stands share their fittings. Heights are measured from the pavement,
// including the wick and the raised floor inside each shallow drip pan.
function fanwuVotive(work){
  const {T,geo,mat,put,halo,sides,surfaceGeometry}=work;
  const {sin,cos,PI}=Math;
  const bronze=0x735036,brass=0xb18a50,gold=0xe3b970,teal=0x255047;
  const iron=0x232a2b,ebony=0x291d1d,wine=0x54231e,red=0x763327;
  const {votive,altar}=fanwuPlan;
  const hall=courtBay(work,votive.x,votive.z,0);
  const west=courtBay(work,altar.x,altar.z,PI/2);

  // A single shared vertex at each pole keeps the underside and the point
  // closed. Use the vertical fraction of the flame for the hot inner colour.
  function vessel(name,n,profile,deform){
    const pos=[],uv=[],idx=[];
    let prev;
    for(const [r,y,t] of profile){
      const k=pos.length/3;
      for(let j=0;j<(r?n:1);j++){
        const angle=2*PI*j/n,x=r*sin(angle),z=r*cos(angle);
        pos.push(...(deform?deform(x,y,z,angle):[x,y,z]));
        uv.push(r?j/n:.5,t);
      }
      if(prev!==undefined)for(let j=0;j<n;j++){
        const q=(j+1)%n;
        if(k-prev===1)idx.push(prev,k+q,k+j);
        else if(!r)idx.push(prev+j,prev+q,k);
        else idx.push(prev+j,prev+q,k+q,prev+j,k+q,k+j);
      }
      prev=k;
    }
    geo[name]=surfaceGeometry(pos,uv,idx);
  }
  vessel('fwWaxFlame',9,[[0,-.5,0],[.328,-.406,.094],[.49,-.254,.246],
    [.46,-.076,.424],[.309,.104,.604],[.116,.335,.835],[0,.5,1]],
    (x,y,z)=>[x+.59*y*(y+.5),y,z+.063*sin((y+.5)*PI*2)]);
  vessel('fwWaxBody',11,[[0,0,0],[.462,0,0],[.499,.053,.053],[.494,.79,.79],
    [.492,.953,.953],[.43,.982,.982],[.327,.942,.942],[.219,.914,.914],[0,.914,.914]],
    (x,y,z,a)=>{
      const s=1+.024*sin(3*a+y)+.016*sin(5*a-y);
      const sag=y>.92?.033*cos(a+.8)+.026*sin(a*3+.19)+.012*cos(a*5):0;
      return [x*s,y+sag,z*s];
    });
  vessel('fwWaxDrop',6,[[0,0,0],[.48,.081,.081],[.386,.23,.23],
    [.241,.45,.45],[.47,.925,.925],[0,1,1]]);
  vessel('fwWaxPan',10,[[0,0,0],[.319,0,0],[.368,.006,.2],[.482,.017,.57],
    [.5,.028,.93],[.467,.03,1],[.413,.018,.6],[.353,.014,.47],[0,.014,.47]]);
  function candle({at,lay},u,top,d,centre,i){
    const size=.067+.009*cos(1.83*i),height=.072+.023*sin(2.1*i);
    const base=top+.014,h=(centre-base-height*.5-.01)/.914;
    lay('fwWaxPan',u,top,d,.123,1,.123,i%4?bronze:brass,mat.gilt);
    const col=[0xfce5b6,0xfff1cd,0xf4d9ac,0xffeec4][i%4];
    const turn=2.395*i;
    put('fwWaxBody',...at(u,base,d),size,h,size,col,mat.candle,turn);
    for(let j=0;j<(i%3?1:2);j++){
      const a=turn+j*2.06,r=size*.479,fall=h*(.34+.147*sin(4*i+j));
      lay('fwWaxDrop',u+r*sin(a),base+h*.931-fall,d+r*cos(a),
        .017,fall,.018,0xffedc9,mat.candle);
    }
    lay('pin',u,base+.914*h+.003,d,.006,.027,.006,0x3e2b20,mat.ink);
    const w=.041+.008*cos(.91*i);
    put('fwWaxFlame',...at(u,centre,d),w,height,w*.92,i%3?0xffe598:0xffefb8,mat.flame,turn);
  }

  // Clip the corners and project a shallow bow at the front of the tray.
  // Scale the finished bevel to the plan, so even the lip fits the footprint.
  const outline=new T.Shape([[-.5,-.426],[-.463,-.5],[.463,-.5],[.5,-.426],
    [.5,.273],[.459,.365],[.338,.435],[.134,.5],[-.134,.5],[-.338,.435],
    [-.459,.365],[-.5,.273]].map(([x,z])=>new T.Vector2(x,-z)));
  const tray=new T.ExtrudeGeometry(outline,{depth:.91,bevelSize:.005,bevelThickness:.045,bevelSegments:1});
  tray.rotateX(-PI/2).center();
  const bounds=tray.boundingBox.getSize(new T.Vector3());
  geo.fwWaxTray=tray.scale(1/bounds.x,1/bounds.y,1/bounds.z);

  function ledge({lay},profile,w,rear,front,top,colour){
    const d=front-rear;
    for(const [offset,h,inset,c,m] of [
      [.076,.057,.066,iron,mat.steel],[.048,.019,.011,brass,mat.gilt],
      [.026,.032,0,colour,mat.lacquer],[.006,.012,.039,bronze,mat.steel]
    ])lay(profile,0,top-offset,(rear+front)/2,w-inset,h,d-inset,c,m);
  }
  // Recessed panels carry each step. The horizontal gilded fillets return
  // along the shoulders and the keys cover the ends of the upright joints.
  function rise({lay},w,rear,front,base,top,tint,finish,count){
    const h=top-base,y=base+h/2;
    lay('plate',0,y,(front+rear)/2,w,h,front-rear,ebony,mat.blackwood);
    const span=(w-.12)/count;
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*span;
      lay('plate',u,y,front,span-.046,h*.822,.044,tint,finish);
      lay('rail',u,y,front+.02,span-.123,h*.591,.027,iron,mat.steel);
      lay('shield',u,y,front+.039,h*.43,h*.48,.054,brass,mat.gilt);
    }
    for(const s of sides){
      lay('rail',0,y+s*h*.407,front+.022,w-.137,.014,.036,bronze,mat.gilt);
      lay('plate',s*(w/2-.062),y,front-.015,.105,h*.887,.119,bronze,mat.steel);
      lay('shield',s*(w/2-.062),y,front+.045,.068,h*.51,.042,gold,mat.gilt);
    }
  }

  // The front and rear feet share the same arched frame. All four shoes
  // sit beyond the drum's stone plinth, leaving the gap below the rails open.
  const {lay}=hall;
  const frame=courtCasting(work,'fwWaxKnee');
  frame.pair([[1.154,.159,0,.099,.095],[1.097,.373,0,.082,.076],
    [1.19,.76,0,.063,.067],[1.287,1.035,0,.077,.081],
    [1.268,1.28,0,.088,.087],[1.159,1.522,0,.095,.095]],
    iron,mat.steel,[[.492,.009,brass],[-.47,.008,bronze]],3);
  frame.pair([[1.253,1.086,0,.056,.057],[1.15,1.285,0,.047,.063],
    [.964,1.395,0,.06,.078],[.706,1.429,0,.041,.066],[.52,1.536,0,.039,.047]],
    teal,mat.jadePaint,[[0,.009,brass]],3);
  for(const d of [-.167,.392]){
    frame.finish(...hall.at(0,0,d));
    lay('rail',0,1.553,d,2.881,.163,.224,wine,mat.lacquer);
    lay('rail',0,1.478,d,2.812,.027,.227,bronze,mat.gilt);
    for(const s of sides){
      const u=s*1.154;
      for(const [y,h,w,c,m] of [[.039,.078,.337,iron,mat.steel],[.095,.039,.312,bronze,mat.gilt],
        [.153,.089,.25,teal,mat.jadePaint],[.209,.036,.244,brass,mat.gilt],
        [1.476,.128,.291,iron,mat.steel],[1.428,.028,.301,brass,mat.gilt]]){
        lay('plate',u,y,d,w,h,w,c,m);
      }
      lay('shield',s*1.266,1.102,d+.076,.103,.184,.071,brass,mat.gilt);
    }
  }
  for(const s of sides){
    lay('plate',s*1.153,.148,.11,.173,.094,.601,ebony,mat.blackwood);
    lay('plate',s*1.159,1.535,.108,.212,.174,.958,ebony,mat.blackwood);
  }
  for(const [y,h,w,d,c,m] of [[1.615,.081,3.089,1.322,teal,mat.jadePaint],
    [1.658,.024,3.157,1.385,bronze,mat.gilt],[1.75,.164,3.216,1.422,wine,mat.lacquer],
    [1.82,.021,3.229,1.443,brass,mat.gilt]]){
    lay('fwWaxTray',0,y,0,w,h,d,c,m);
  }
  const first=1.929,second=2.249,third=2.392;
  ledge(hall,'fwWaxTray',votive.w,-votive.d/2,votive.d/2,first,red);
  rise(hall,2.824,-.694,.077,first,second-.085,wine,mat.lacquer,4);
  ledge(hall,'fwWaxTray',2.978,-.754,.214,second,red);
  rise(hall,1.925,-.663,-.337,second,third-.078,teal,mat.jadePaint,3);
  ledge(hall,'fwWaxTray',2.131,-.737,-.235,third,wine);

  // Two opposing tendrils grow out of the centre boss. The metal follows
  // the change of depth of the apron all the way to the end fittings.
  const scroll=courtCasting(work,'fwWaxScroll');
  scroll.pair([[.078,1.758,.711,.014,.021],[.26,1.72,.711,.022,.018],
    [.476,1.744,.696,.018,.018],[.672,1.795,.661,.013,.014],
    [.879,1.787,.631,.011,.012],[1.078,1.738,.612,.023,.019],
    [1.273,1.761,.559,.012,.017]],bronze,mat.gilt,[[0,.004,gold]],3);
  scroll.finish(...hall.at(0,0,0));
  lay('plate',0,1.744,.72,.194,.194,.06,bronze,mat.steel,PI/4);
  lay('plate',0,1.744,.755,.143,.143,.037,teal,mat.jadePaint,PI/4);
  lay('bead',0,1.744,.77,.069,.069,.039,gold,mat.gilt);
  for(const s of sides){
    for(const u of [.689,1.292]){
      const d=u<1?.67:.559;
      lay('plate',u*s,1.74,d,.102,.195,.065,bronze,mat.gilt);
      lay('shield',u*s,1.745,d+.038,.075,.123,.052,gold,mat.gilt);
    }
  }
  // Stagger the two rows so the shorter wicks are visible from the aisle.
  let number=0;
  function cluster(x,d,top,centre,n){
    for(let j=0;j<2*n-1;j++){
      const i=number++,u=x+.071*(j-n+1);
      const z=d+(j%2?.072:-.072)+.006*cos(i*3.74);
      candle(hall,u,top,z,centre+.027*sin(i*2.23)+(j%2?-.026:.009),i);
    }
    halo(...hall.at(x,centre,d),.15*n,0xff8627);
  }
  cluster(-1.093,.439,first,2.079,6);
  cluster(.932,.408,first,2.087,9);
  cluster(.785,-.054,second,2.404,7);
  cluster(-.398,-.493,third,2.549,5);

  // The west stand has short tenoned feet and a full-width plinth. Each
  // successive step leaves a clear strip of level wood for the next row.
  for(const u of [-1.931,0,1.931])for(const d of [-.487,.487]){
    west.lay('plate',u,.048,d,.311,.096,.285,iron,mat.steel);
    west.lay('plate',u,.106,d,.274,.038,.253,bronze,mat.gilt);
    west.lay('stile',u,.185,d,.223,.158,.184,ebony,mat.blackwood);
  }
  west.lay('plate',0,.237,0,altar.w-.187,.082,altar.d-.176,iron,mat.steel);
  let base=.268;
  for(const [top,front,width] of [[.636,altar.d/2,altar.w],[1.068,.263,altar.w-.088],
    [1.474,-.193,altar.w-.184]]){
    rise(west,width-.16,-.673,front-.077,base,top-.087,teal,mat.steel,5);
    ledge(west,'rail',width,-altar.d/2,front,top,ebony);
    base=top;
  }
  for(const [top,d,y,spots] of [
    [.636,.479,.841,[.023,.313,.605,.899]],
    [1.068,.009,1.277,[-.197,.108,.458,.748]],
    [1.474,-.501,1.664,[.012,.309,.589]]
  ]){
    for(const u of spots){
      candle(west,u,top,d+.016*sin(number),y+.023*cos(3.21*number),number);
      number++;
    }
    halo(...west.at((spots[0]+spots[spots.length-1])/2,y,d),.83,0xff8c39);
  }
}
