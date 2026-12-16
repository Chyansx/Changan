// The rug, chair, foot table and desk share the landing's centre line.
// Local heights for all the joinery start at the top of the pile.
function jingweiBench(work){
  const {T,geo,put,turned,sides,mat,surfaceGeometry}=work;
  const {head:x,high,clerkTop:top,clerkZ:z,fore,daisHalf,daisWide,bevel}=jingweiPlan;
  const {sin,cos,hypot,PI}=Math;
  const floor=high+.016,h=top-floor;
  const black=0x2d1f24,wood=0x442729,red=0x61362e,bronze=0x79502e,gold=0xb88a51;
  const lay=(name,X,Y,Z,color,kind=mat.lacquer,yaw=0)=>put(name,x+X,floor+Y,Z,1,1,1,color,kind,yaw);
  const bar=(X,Y,Z,w,t,d,color,kind=mat.lacquer,yaw=0)=>
    put('rail',x+X,floor+Y,Z,w,t,d,color,kind,yaw);

  // Section loops run up from the base. Keep separate cap normals so the
  // broad faces stay flat under glancing light, even at a rolled edge.
  function loft(name,sections,uv=([u,,v])=>[u,v],caps=true){
    const xyz=[],tex=[],faces=[],n=sections[0].length;
    function vertex(p){xyz.push(...p);tex.push(...uv(p));}
    for(const row of sections){
      const k=xyz.length/3;
      row.forEach(vertex);
      if(k)for(let i=0;i<n;i++){
        const a=k+i,b=k+(i+1)%n;
        faces.push(a-n,b-n,b,a-n,b,a);
      }
    }
    if(caps)for(const row of [sections[0].slice().reverse(),sections.at(-1)]){
      const k=xyz.length/3;
      row.forEach(vertex);
      for(let j=2;j<n;j++)faces.push(k,k+j-1,k+j);
    }
    geo[name]=surfaceGeometry(xyz,tex,faces);
  }

  // Offset each sloping cut along its normal. The binding then stays an
  // even width through the two changes of angle at each front corner.
  const front=fore-.169-z,rear=-23.6-z,half=2.295,nose=daisHalf+.06;
  const slope=bevel/(daisWide-daisHalf),diag=hypot(1,slope);
  function hem([inset,y]){
    const a=half-inset,b=nose-inset*(diag-1)/slope;
    const corner=front-(half-nose)*slope-inset*(diag-slope);
    return [[-a,y,rear+inset],[-a,y,corner],[-b,y,front-inset],
      [b,y,front-inset],[a,y,corner],[a,y,rear+inset]];
  }
  const rugUV=([X,,Z])=>[.5+X/(2*half),(Z-rear)/(front-rear)];
  loft('jwClerkRug',[[.006,-.0006],[.004,.011],[.011,.016]].map(hem),rugUV);
  loft('jwClerkSelvage',[[.01,.001],[.003,.001],[0,.006],[0,.013],
    [.004,.018],[.012,.019],[.019,.018],[.023,.015]].map(hem),rugUV,false);
  put('jwClerkRug',x,high,z,1,1,1,0xffffff,mat.rug);
  put('jwClerkSelvage',x,high,z,1,1,1,0x854039,mat.felt);

  // Each leg has a level shoe and a shoulder cut to the same rake as
  // its twin. The near and far pairs share geometry after a half turn.
  function oval(cx,y,cz,a,b,power){
    const curve=v=>Math.sign(v)*Math.abs(v)**power;
    return Array.from({length:24},(_,j)=>{
      const t=j*PI/12;
      return [cx+a*curve(sin(t)),y,cz+b*curve(cos(t))];
    });
  }
  const rake=(u,y,r)=>oval(1.37+.17*(1-y/.71),y,u*(.303+.069*(1-y/.71)),r,r*.94,.41);
  for(const u of sides){
    const suffix=u>0?'Near':'Far';
    loft('jwClerkLeg'+suffix,[[.019,.025],[.057,.024],[.085,.022],[.25,.025],
      [.53,.032],[.565,.038],[.595,.039],[.707,.039],[h-.051,.042]].map(([y,r])=>rake(u,y,r)));
    loft('jwClerkShoe'+suffix,[[0,.026],[.006,.029],[.03,.029],[.036,.027]].map(([y,r])=>rake(u,y,r)));
    for(const s of sides){
      const yaw=s<0?PI:0;
      lay('jwClerkLeg'+suffix,0,0,z,wood,mat.lacquer,yaw);
      lay('jwClerkShoe'+suffix,0,0,z,bronze,mat.gilt,yaw);
    }
  }

  // Scalloped spandrels are cut into one continuous apron on each side.
  const apron=new T.Shape();
  apron.moveTo(-1.386,.717);
  apron.lineTo(-1.386,.493);
  apron.bezierCurveTo(-1.265,.514,-1.333,.617,-1.131,.619);
  apron.bezierCurveTo(-1.05,.617,-1.019,.659,-.885,.655);
  apron.lineTo(-.261,.655);
  apron.bezierCurveTo(-.143,.655,-.14,.623,0,.604);
  apron.bezierCurveTo(.14,.623,.143,.655,.261,.655);
  apron.lineTo(.885,.655);
  apron.bezierCurveTo(1.019,.659,1.05,.617,1.131,.619);
  apron.bezierCurveTo(1.333,.617,1.265,.514,1.386,.493);
  apron.lineTo(1.386,.717);
  apron.closePath();
  geo.jwClerkApron=new T.ExtrudeGeometry(apron,{depth:.043,curveSegments:9,
    bevelThickness:.004,bevelSize:.004,bevelSegments:2}).translate(0,0,-.0215);
  const trim=courtCasting(work,'jwClerkInlay');
  trim.pair([[.012,.633,.025,.004,.002],[.066,.654,.025,.008,.003],
    [.13,.662,.025,.004,.002],[.216,.672,.025,.001,.002]],gold,mat.gilt);
  trim.pair([[.997,.667,.025,.001,.002],[1.107,.642,.025,.004,.002],
    [1.207,.635,.025,.006,.003],[1.3,.593,.025,.003,.002],[1.34,.546,.025,.001,.002]],bronze,mat.gilt);
  geo.jwClerkSlab=chamferedBlock(T,.0024,.135,.0095);
  put('jwClerkSlab',x,top-.029,z,3.67,.058,.914,wood,mat.lacquer);
  bar(0,h-.069,z,3.573,.027,.852,black);
  for(const s of sides){
    const angle=s>0?0:PI;
    lay('jwClerkApron',0,0,z+s*.314,wood,mat.lacquer,angle);
    trim.finish(x,floor,z+s*.314,angle);
    bar(0,h-.042,z+s*.457,3.641,.006,.003,bronze,mat.gilt);
    bar(s*1.835,h-.042,z,.884,.006,.003,bronze,mat.gilt,PI/2);
    bar(s*1.37,.668,z,.794,.085,.081,black,mat.lacquer,PI/2);
    for(const y of [.128,.193]){
      const dx=1.37+.17*(1-y/.71);
      bar(s*dx,y,z,2*(.303+.069*(1-y/.71)),.026,.03,wood,mat.lacquer,PI/2);
    }
    for(const t of sides)put('bead',x+s*1.389,floor+.636,z+t*.349,.018,.018,.011,bronze,mat.gilt);
  }

  // Bronze oil wells. The luminous surface is a unit solid so the light
  // collector reads the actual mouth diameter from the instance matrix.
  turned('jwClerkBasin',[[.028,-.0004],[.093,-.0004],[.099,.004],[.098,.013],[.087,.018],
    [.066,.02],[.046,.029],[.043,.044],[.05,.053],[.073,.056],[.108,.066],
    [.137,.086],[.153,.108],[.16,.116],[.16,.123],[.157,.13],[.15,.131],
    [.145,.127],[.14,.117],[.119,.101],[.085,.089],[.025,.081]],40);
  turned('jwClerkLip',[[.154,.112],[.161,.116],[.162,.121],[.16,.125],[.156,.128]],40);
  turned('jwClerkBead',[[.043,.031],[.05,.034],[.051,.039],[.044,.042]],32);
  // This Three.js build leaves the terminal lathe normal at profile scale.
  for(const name of ['jwClerkBasin','jwClerkLip','jwClerkBead'])geo[name].normalizeNormals();
  geo.jwClerkCup=new T.CylinderGeometry(.5,.48,1,40);
  for(const s of sides){
    const X=x+s*1.49,Z=z+.056;
    put('jwClerkBasin',X,top,Z,1,1,1,0x705038,mat.steel);
    put('jwClerkLip',X,top,Z,1,1,1,gold,mat.gilt);
    put('jwClerkBead',X,top,Z,1,1,1,bronze,mat.gilt);
    put('jwClerkCup',X,top+.113,Z,.286,.016,.286,0xffdb87,mat.lamp);
  }

  // Low foot table in front of the desk. A continuous lower stretcher
  // catches the bowed feet, with a brass escutcheon over the centre tenon.
  const footZ=z+.699;
  bar(0,.353,footZ,1.321,.05,.444,black);
  bar(0,.38,footZ,1.295,.017,.427,wood);
  const feet=courtCasting(work,'jwClerkFoot');
  for(const s of sides){
    const end=s*.169;
    bar(0,.024,footZ+end,1.307,.048,.067,black);
    bar(0,.306,footZ+end,1.193,.067,.056,wood);
    bar(s*.606,.023,footZ,.356,.042,.071,black,mat.lacquer,PI/2);
    bar(s*.57,.302,footZ,.337,.064,.059,wood,mat.lacquer,PI/2);
    feet.pair([[.605,.039,end,.036,.03],[.587,.085,end,.029,.026],
      [.604,.198,end,.024,.025],[.587,.279,end,.034,.029],
      [.555,.337,end,.043,.032]],wood,mat.lacquer);
    feet.pair([[.264,.326,end,.016,.02],[.417,.286,end,.023,.02],
      [.493,.263,end,.022,.02],[.572,.189,end,.016,.02]],wood,mat.lacquer);
    put('stile',x,floor+.171,footZ+end,.101,.267,.059,black,mat.lacquer);
    for(const dy of [.062,.25])bar(0,dy,footZ+end,.157,.036,.068,wood);
    bar(0,.31,footZ+s*.2,.211,.052,.012,bronze,mat.gilt);
    bar(0,.311,footZ+s*.207,.151,.032,.006,gold,mat.gilt);
    for(const t of sides)put('bead',x+t*.087,floor+.31,footZ+s*.207,.012,.012,.008,gold,mat.gilt);
  }
  feet.finish(x,floor,footZ);

  // The ends of the continuous horseshoe rail sit over the front posts.
  // Curve the splat forwards at the waist, then back into the crest.
  const chair=-22.99;
  const bow=[[.389,.719,.296],[.414,.736,.166],[.421,.769,-.061],
    [.394,.86,-.243],[.332,.996,-.326],[.203,1.079,-.374],[0,1.102,-.389]];
  const path=new T.CatmullRomCurve3([...bow,...bow.slice(0,-1).reverse().map(([a,b,c])=>[-a,b,c])]
    .map(p=>new T.Vector3(...p)));
  geo.jwClerkYoke=new T.TubeGeometry(path,84,.036,16,false);
  lay('jwClerkYoke',0,0,chair,black);
  const rails=courtCasting(work,'jwClerkSeat');
  for(const s of sides){
    bar(0,.349,chair+s*.264,.696,.069,.043,wood);
    bar(s*.342,.349,chair,.527,.065,.044,wood,mat.lacquer,PI/2);
    bar(s*.357,.141,chair,.57,.031,.034,black,mat.lacquer,PI/2);
    bar(0,s>0?.104:.181,chair+s*.278,.715,.033,.036,black);
    for(const t of sides){
      put('stile',x+s*.356,floor+.192,chair+t*.278,.059,.384,.059,black,mat.lacquer);
      put('stile',x+s*.356,floor+.016,chair+t*.278,.061,.032,.061,bronze,mat.gilt);
      put('bead',x+s*.356,floor+.35,chair+t*.308,.015,.015,.009,bronze,mat.gilt);
    }
    put('orb',x+s*.389,floor+.719,chair+.296,.076,.076,.08,black,mat.lacquer);
  }
  rails.pair([[.356,.402,.278,.029,.028],[.348,.545,.251,.022,.023],
    [.368,.649,.249,.024,.023],[.39,.716,.258,.03,.027]],wood,mat.lacquer);
  rails.pair([[.356,.398,-.278,.031,.029],[.333,.606,-.291,.025,.026],
    [.327,.799,-.303,.023,.025],[.338,.992,-.325,.028,.026]],black,mat.lacquer);
  rails.pair([[.346,.401,-.057,.029,.024],[.365,.602,-.065,.017,.019],
    [.415,.762,-.069,.026,.023]],wood,mat.lacquer);
  rails.pair([[.144,.37,.268,.012,.017],[.252,.322,.268,.018,.02],
    [.302,.283,.268,.014,.019],[.346,.208,.268,.016,.018]],wood,mat.lacquer);
  rails.pair([[.213,.418,-.287,.017,.017],[.187,.69,-.299,.014,.015],
    [.194,.905,-.343,.013,.015],[.216,1.07,-.371,.019,.018]],wood,mat.lacquer);
  loft('jwClerkSplat',[[.399,-.273,.107],[.457,-.272,.098],[.551,-.258,.082],
    [.667,-.265,.076],[.818,-.307,.082],[.957,-.355,.105],[1.092,-.381,.138]]
    .map(([y,d,w])=>oval(0,y,d,w,.023,.48)));
  lay('jwClerkSplat',0,0,chair,wood);
  rails.pair([[.005,.905,-.314,.002,.003],[.034,.945,-.328,.009,.003],
    [.043,.987,-.338,.006,.003],[.005,1.032,-.347,.003,.003]],bronze,mat.gilt);
  rails.finish(x,floor,chair);

  bar(0,.384,chair,.85,.047,.694,black);
  bar(0,.41,chair,.835,.016,.679,red);
  loft('jwClerkPad',[[.416,.295,.221],[.424,.315,.243],[.447,.323,.251],
    [.471,.316,.242],[.481,.276,.207],[.486,.199,.156],[.482,.107,.079]]
    .map(([y,a,b])=>oval(0,y,.034,a,b,.42)));
  loft('jwClerkPiping',[[.443,.318,.247],[.446,.326,.254],[.45,.326,.254],[.453,.318,.247]]
    .map(([y,a,b])=>oval(0,y,.034,a,b,.42)),undefined,false);
  lay('jwClerkPad',0,0,chair,0x793633,mat.felt);
  lay('jwClerkPiping',0,0,chair,0xba8452,mat.felt);
}
