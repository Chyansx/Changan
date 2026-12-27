// The pivot, crosshead and sounding plates are laid out in the rail's frame.
// Positive d faces the audience. Both blows land on the concave brass faces.
function yanwuChimes(work){
  const {T,geo,mat,put,turned,roundBeam,line,surfaceGeometry,sides}=work;
  const {at,lay,yaw}=yanwuLoge(work);
  const {sin,cos,sqrt,PI,abs}=Math,tau=2*PI;
  const wood=0x5d2920,red=0x712e24,black=0x302a29,iron=0x353a38;
  const pine=0x234941,jade=0x3d685a,blue=0x517563;
  const bronze=0x88603a,brass=0xb38950,gold=0xd5ad6c;
  const rod=(a,b,r,c,k=mat.steel,name='pole')=>roundBeam(at(...a),at(...b),r,c,k,name);
  const boss=(p,r,c=brass,k=mat.gilt)=>lay('bead',...p,r,r,r,c,k);
  function spin(name,profile,n=36){
    turned('ywc'+name,profile,n);
    return 'ywc'+name;
  }

  // A return on the rim joins the two skins. Each chased band starts on
  // the last station of the previous skin, leaving no stacked discs.
  const plates=[
    ['Bowl',0xbc8040,mat.gilt,[[.008,.076],[.049,.073],[.073,.059],[.086,.041],[.103,.031],
      [.146,.027],[.159,.022],[.177,.017],[.23,.009],[.246,.009],[.25,.006],[.272,.004],
      [.32,-.004],[.342,-.004],[.354,-.009]]],
    ['Lip',red,mat.lacquer,[[.354,-.009],[.376,-.013],[.393,-.01],[.4,-.004],
      [.402,.003],[.4,.015],[.394,.021],[.383,.028],[.365,.029],[.357,.023]]],
    ['Back',0x616d57,mat.steel,[[.357,.023],[.34,.027],[.311,.029],[.287,.033],[.271,.037]]],
    ['Braid',brass,mat.gilt,[[.271,.037],[.264,.044],[.258,.045],[.249,.043],[.243,.041]]],
    ['Patina',jade,mat.steel,[[.243,.041],[.223,.048],[.197,.052],[.165,.056],[.141,.061],[.127,.068]]],
    ['BossRim',brass,mat.gilt,[[.127,.068],[.123,.074],[.114,.078],[.109,.077]]],
    ['Boss',pine,mat.steel,[[.109,.077],[.097,.087],[.084,.108],[.066,.121],[.037,.13],[.01,.131]]],
    ['Catch',iron,mat.steel,[[.021,.038],[.034,.044],[.036,.058],[.03,.069],[.028,.137],
      [.037,.144],[.038,.155],[.028,.16]]]
  ];
  for(const [name,,,profile] of plates)spin(name,profile,name==='Catch'?24:80);
  // Shallow variations from planishing stop at the two machined seams.
  for(const name of ['Back','Patina']){
    const g=geo['ywc'+name],p=g.attributes.position,rows=p.count/81;
    for(let i=0;i<p.count;i++){
      const a=tau*Math.floor(i/rows)/80,t=(i%rows)/(rows-1);
      const dent=.00125*sin(PI*t)*(sin(13*a+t*3)+.61*cos(24*a-7*t));
      p.setY(i,p.getY(i)+dent);
    }
    g.computeVertexNormals();
  }
  for(const [side,u,h,d,a] of [[-1,1.269,1.475,.56,.63],[1,1.572,1.583,.496,.62]]){
    const pin=t=>[u+side*cos(a)*t,h,d-side*sin(a)*t];
    for(const [name,c,k] of plates)put('ywc'+name,...at(u,h,d),1,1,1,c,k,yaw+a,-side*PI/2);
    rod(pin(.019),pin(.194),.021,bronze,mat.gilt);
    boss(pin(.025),.044,gold);
    boss(pin(.173),.062,iron,mat.steel);
    if(side<0){
      rod(pin(.173),[1.206,1.58,.936],.018,bronze,mat.gilt);
      rod(pin(.173),[1.141,1.501,.728],.029,pine);
    }else rod(pin(.173),pin(.342),.036,iron);
  }

  // The foot is wider on the striking side. Bronze shoes under the
  // runners bear on the floor, leaving a gap beneath the mortised frame.
  const U=1.829,D=.465;
  for(const s of sides){
    const u=U+s*.231;
    for(const j of sides){
      const d=D+j*.212;
      lay('plate',u,.018,d,.117,.036,.13,bronze,mat.gilt);
      lay('stile',u,.061,d,.103,.08,.113,wood,mat.lacquer);
      lay('plate',u,.095,d,.12,.021,.131,iron,mat.steel);
    }
    lay('rail',u,.116,D,.128,.071,.569,red,mat.lacquer);
    for(const j of sides)boss([u,.12,D+j*.285],.032);
  }
  for(const [h,w,r,z,c,k] of [[.171,.675,.067,.575,wood,mat.lacquer],[.209,.64,.019,.548,brass,mat.gilt],
    [.23,.604,.034,.513,iron,mat.steel],[.267,.566,.048,.482,pine,mat.lacquer]]){
    lay('plate',U,h,D,w,r,z,c,k);
  }
  const stand=(name,p,c,k)=>lay(spin(name,p),U+.018,0,D,1,1,1,c,k);
  stand('Dais',[[.242,.285],[.251,.302],[.243,.319],[.221,.325],[.209,.348],[.212,.372],
    [.218,.385],[.215,.402],[.184,.418],[.164,.454]],bronze,mat.gilt);
  stand('Plinth',[[.178,.424],[.186,.45],[.164,.493],[.148,.568],[.131,.77],[.119,1.076],
    [.128,1.237],[.148,1.353],[.154,1.406],[.143,1.46],[.125,1.493]],pine,mat.lacquer);
  stand('Collar',[[.157,.531],[.162,.542],[.16,.562],[.15,.577],[.145,.604],[.144,.622]],brass,mat.gilt);
  stand('Head',[[.127,1.333],[.15,1.336],[.162,1.35],[.167,1.377],[.16,1.419],[.147,1.461],
    [.129,1.501],[.119,1.547],[.119,1.62],[.131,1.694],[.121,1.741],[.041,1.761]],jade,mat.steel);
  lay('shaft',U+.018,1.756,D,.096,.029,.096,bronze,mat.gilt);
  lay('orb',U+.018,1.768,D,.078,.043,.078,iron,mat.steel);
  for(const [h,w,r,c] of [[.365,.429,.016,pine],[.485,.351,.012,brass],[1.365,.338,.024,brass],
    [1.394,.334,.009,bronze],[1.716,.282,.021,bronze]]){
    lay('shaft',U+.018,h,D,w,r,w,c,mat.gilt);
  }
  for(let i=0;i<8;i++){
    const a=PI*i/4;
    for(const [r,h] of [[.213,.351],[.153,1.433]])boss([U+.018+r*sin(a),h,D+r*cos(a)],.025);
  }
  const base=courtCasting(work,'ywcStand');
  // Knee braces on both cheeks have through pins at their lower ends.
  for(const side of sides){
    base.pair([[.231,.282,side*.164,.041,.045],[.203,.35,side*.141,.041,.038],
      [.134,.444,side*.106,.027,.035],[.112,.549,side*.081,.013,.022]],jade,mat.steel,
      [[0,.004,brass]],3);
    base.pair([[.087,.604,side*.104,.038,.019],[.076,.742,side*.103,.028,.021],
      [.048,.96,side*.109,.014,.017],[.021,1.107,side*.115,.004,.009]],blue,mat.steel,
      [[0,.003,brass]],3);
    for(const j of sides){
      const u=U+.231*j;
      rod([u,.311,D+side*.124],[u,.311,D+side*.205],.022,iron);
      boss([u,.311,D+side*.208],.026);
    }
  }
  base.finish(...at(U,0,D),yaw);

  // The short axle sits outside the swept radius of the nearer dish.
  // The arm turns on the axle, then steps back to the left-hand spindle.
  const bracket=courtCasting(work,'ywcLink');
  bracket.leaf([[1.886,1.392,.507,.064,.073],[1.937,1.573,.573,.082,.08],
    [1.926,1.738,.686,.089,.073],[1.881,1.834,.782,.103,.085],
    [1.789,1.866,.846,.068,.058]],pine,mat.lacquer,[[-.76,.006,brass],[.76,.006,brass]],4);
  bracket.leaf([[1.792,1.606,.57,.047,.048],[1.815,1.756,.656,.049,.048],
    [1.854,1.841,.74,.058,.068],[1.819,1.856,.86,.032,.054]],jade,mat.steel,[[0,.005,brass]],4);
  bracket.leaf([[1.816,1.845,.819,.071,.065],[1.95,1.868,.812,.062,.064],
    [2.019,1.881,.802,.045,.053],[2.075,1.871,.81,.018,.036]],jade,mat.steel,
    [[-.76,.004,brass],[.77,.004,brass]],3);
  bracket.leaf([[1.181,1.568,.936,.017,.019],[1.224,1.588,.936,.031,.023],
    [1.308,1.624,.936,.022,.021],[1.667,1.788,.936,.024,.021],
    [1.756,1.835,.936,.034,.024],[1.798,1.855,.936,.03,.024]],0x68472f,mat.lacquer,
    [[-.79,.0035,brass],[.8,.0035,bronze]],3);
  bracket.finish(...at(0,0,0),yaw);
  for(const [u,h,r,start] of [[1.798,1.855,.068,.819],[1.206,1.58,.033,.895]]){
    const axle=(a,b,w,c,k)=>rod([u,h,a],[u,h,b],w*r,c,k,'shaft');
    axle(start,.917,1,pine,mat.steel);
    axle(.895,.909,1.047,brass,mat.gilt);
    axle(.914,.961,.64,iron,mat.steel);
    axle(.959,.969,.49,bronze,mat.gilt);
    axle(.966,.975,.282,iron,mat.steel);
    for(let j=0;j<8;j++){
      const a=PI*j/4;
      boss([u+.836*r*cos(a),h+.836*r*sin(a),.916],.217*r);
    }
  }
  // Twin prongs and two swept ears have separate gilt returns, visible
  // from outside the balustrade as well as over the audience's shoulder.
  const crest=courtCasting(work,'ywcCrest'),x=1.702,z=.819;
  rod([1.825,1.857,.862],[x,1.99,z],.062,iron,mat.steel,'shaft');
  lay(spin('Crown',[[.045,1.914],[.072,1.921],[.087,1.947],[.085,1.974],[.073,1.994],
    [.069,2.073],[.06,2.166],[.051,2.232],[.039,2.256],[.006,2.264]]),x,0,z,1,1,1,pine,mat.steel);
  crest.pair([[.019,2.15,0,.033,.047],[.028,2.229,0,.029,.041],
    [.036,2.278,-.007,.019,.032],[.02,2.303,-.011,.008,.018]],jade,mat.steel,[[.72,.0035,gold]]);
  crest.pair([[.045,1.987,.003,.021,.023],[.107,2.024,-.009,.014,.018],
    [.153,2.077,-.026,.015,.019],[.184,2.145,-.038,.014,.021],[.19,2.196,-.042,.007,.015]],
    jade,mat.steel,[[-.76,.0035,brass],[.66,.0035,gold]]);
  for(const s of sides){
    crest.pair([[.013,1.999,.063*s,.009,.009],[.043,2.026,.053*s,.019,.01],
      [.033,2.058,.059*s,.011,.008],[.018,2.079,.066*s,.003,.004]],brass,mat.gilt,[],3);
    crest.pair([[.051,2.034,.042*s,.007,.006],[.051,2.101,.039*s,.006,.005],
      [.034,2.182,.043*s,.003,.004]],bronze,mat.gilt,[],3);
    boss([x,2.027,z+s*.068],.022,gold);
    rod([x,1.967,z],[x,1.967,z+s*.095],.035,bronze,mat.gilt);
    rod([x,1.967,z+s*.089],[x,1.967,z+s*.102],.027,iron);
    boss([x,1.967,z+s*.102],.021);
    line(t=>at(x+.076*cos(t*PI),1.987+.021*sin(t*PI),z+s*.071*sin(t*PI)),13,.004,brass,mat.gilt);
  }
  crest.finish(...at(x,0,z),yaw);

  // Two hollow caps share their zigzag openings with the woven strips.
  // Latitude is measured as a fraction of height, not as a polar angle.
  // Offsets are along the ellipsoid normal, so the rolled lips and tracery
  // retain their actual thickness even where the copper turns underneath.
  const X=1.683,Y=3.38,Z=.992,tilt=.17,phase=-.126;
  function bellPoint(x,y,z){
    return [X+x*cos(tilt)-y*sin(tilt),Y+y*cos(tilt)+x*sin(tilt),Z+z];
  }
  function shell(a,v,r=0){
    const l=sqrt(1-v*v),u=sin(a)*l,w=cos(a)*l;
    const nx=u/.255,ny=v/.177,nz=w/.213,b=r/Math.hypot(nx,ny,nz);
    return [.255*u+b*nx,.177*v+b*ny,.213*w+b*nz];
  }
  // Wrap the first dimension without duplicating seam vertices. All of
  // the ridges of the same finish share one surface and one draw call.
  const metalwork=new Map();
  function sweep(c,k,n,m,point,flip=false){
    const name='ywcLattice'+k+'_'+c.toString(16);
    if(!metalwork.has(name))metalwork.set(name,{p:[],uv:[],faces:[],c,k});
    const {p,uv,faces}=metalwork.get(name);
    for(let i=0;i<=m;i++){
      const row=p.length/3;
      for(let j=0;j<n;j++){
        p.push(...point(j,i/m,i));uv.push(j/n,i/m);
        if(!i)continue;
        const a=row+j,b=row+(j+1)%n;
        if(flip)faces.push(a-n,a,b,b,b-n,a-n);
        else faces.push(a-n,b-n,b,b,a,a-n);
      }
    }
  }
  const pitch=PI/4,opening=.56;
  for(const s of sides){
    function course(c,k,rows){
      sweep(c,k,96,rows.length-1,(j,t,i)=>{
        const a=phase+tau*j/96,v=opening*abs(j%24-12)/12;
        const [edge,r]=rows[i];
        return shell(a,s*(typeof edge==='function'?edge(v):edge),r);
      },s<0);
    }
    const edge=v=>v+.014,rim=v=>v+.057,inset=v=>v+.096;
    // The inside and the outside turn into one another at the window.
    course(0x604633,mat.steel,[[.961,-.016],[.903,-.016],[.802,-.016],[.7,-.016],
      [v=>.4+.45*v,-.016],[v=>.194+.73*v,-.016],[edge,-.016],[v=>v,-.011],[v=>v,-.003]]);
    course(brass,mat.gilt,[[v=>v,-.003],[v=>v+.009,.004],[v=>v+.027,.007],
      [v=>v+.041,.007],[rim,.003]]);
    course(0x906b44,mat.steel,[[rim,.003],[v=>v+.075,.001],[inset,.006]]);
    course(0xad8857,mat.gilt,[[inset,.006],[v=>v+.112,.006],[v=>v+.127,0],
      [v=>.227+.856*v,0],[v=>.374+.64*v,0],[v=>.494+.505*v,0],[v=>.701+.227*v,0],
      [.867,0],[.917,0],[.953,0],[.961,-.016]]);
    // Chased leaves open out in pairs below and above each intersection.
    for(let j=0;j<4;j++){
      const a=phase+(2*j+1)*pitch;
      for(const wing of sides){
        for(const outer of [true,false]){
          sweep(outer?bronze:brass,mat.gilt,8,13,(i,t)=>{
            const f=tau*i/8,e=sin(PI*t),r=.007+.061*e;
            const az=a+wing*(.015+.537*t);
            const v=(outer?.53:.386)+.275*t-.102*e+r*cos(f);
            return shell(az,s*v,.012*e*sin(f)-.002);
          },s*wing<0);
        }
      }
      for(const [da,v,r] of [[-.157,.301,.014],[.157,.301,.014],[0,.189,.017]]){
        const p=b=>bellPoint(...shell(a+da,s*v,b));
        rod(p(-.007),p(.006),r,brass,mat.gilt);
        rod(p(.005),p(.008),r*.784,iron);
        boss(p(.007),1.113*r,bronze);
      }
    }
  }

  // Each panel contains a 3 by 3 open diamond grille. The two sets of
  // half-lapped ribs alternate at the crossings and seat inside the lips.
  const section=[[-.05,-.012],[.05,-.012],[.059,-.009],[.059,.001],
    [.045,.004],[0,.006],[-.045,.004],[-.059,.001],[-.059,-.009]];
  for(let j=0;j<4;j++){
    const a=phase+2*j*pitch;
    for(const direction of sides){
      for(const index of [1,2]){
        function strip(t,offset,r){
          const u=1.09*t-.045,v=index/3+offset;
          const seat=.29+.71*Math.min(1,18*t,18*(1-t));
          const lift=.0038*direction*cos(3*PI*u+PI*index);
          return shell(a+direction*(u-v)*pitch,(u+v-1)*opening,seat*(r+lift)-(1-seat)*.005);
        }
        sweep(0x92704b,mat.steel,section.length,18,(i,t)=>strip(t,...section[i]),direction<0);
        sweep(brass,mat.gilt,6,18,(i,t)=>strip(t,.016*cos(tau*i/6),.005+.003*sin(tau*i/6)),direction<0);
      }
    }
    const p=r=>bellPoint(...shell(a+pitch,0,r));
    rod(p(-.015),p(.011),.023,bronze,mat.gilt);
    rod(p(.009),p(.014),.018,pine);
    boss(p(.015),.021,gold);
  }
  for(const [name,{p,uv,faces,c,k}] of metalwork){
    geo[name]=surfaceGeometry(p,uv,faces);
    lay(name,X,Y,Z,1,1,1,c,k,tilt);
  }

  // Spun bosses close both polar openings. The top eye and back stay
  // carry the tilted casting together, leaving the bottom boss exposed.
  const cover=spin('Bud',[[.006,.143],[.054,.143],[.082,.159],[.093,.165],
    [.094,.171],[.089,.175],[.077,.176],[.07,.174],[.062,.181],[.037,.186],[.006,.187]],48);
  for(const side of sides){
    lay(cover,X,Y,Z,1,1,1,brass,mat.gilt,tilt+(side<0?PI:0));
    const onAxis=t=>bellPoint(0,side*t,0);
    rod(onAxis(.136),onAxis(.193),.026,bronze,mat.gilt,'shaft');
    boss(onAxis(.191),.031);
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      boss(bellPoint(.082*cos(a),side*.176,.082*sin(a)),.009,gold);
    }
  }
  geo.ywcEye=new T.TorusGeometry(.026,.006,7,24);
  function hanger(u,d,heavy){
    const r=heavy?.044:.032;
    lay('plate',u,4.206,d,3.28*r,.021,2.44*r,iron,mat.steel);
    for(const s of sides)boss([u+s*1.164*r,4.195,d],.014);
    lay('pole',u,4.178,d,r*1.54,.052,r*1.54,bronze,mat.gilt);
    lay('pole',u,4.156,d,r*1.86,.014,r*1.86,iron,mat.steel);
  }
  const hook=bellPoint(0,.193,0),post=hook[0];
  hanger(post,Z,true);
  rod(hook,[post,3.581,Z],.015,iron);
  lay('ywcEye',post,3.604,Z,1,1,1,iron,mat.steel);
  put('ywcEye',...at(post,3.643,Z),1,1,1,bronze,mat.gilt,yaw+PI/2);
  rod([post,3.664,Z],[post,4.172,Z],.009,iron);
  rod([post,3.66,Z],[post,3.704,Z],.016,bronze,mat.gilt);
  const stay=bellPoint(...shell(PI-.443,.793));
  rod(stay,[post,3.675,Z],.008,iron);
  boss(stay,.036,bronze);

  // The leather-wrapped striker is free on its own waxed cord.
  const hammer=1.346,depth=1.019;
  hanger(hammer,depth,false);
  rod([hammer,3.371,depth],[hammer,4.174,depth],.0037,black,mat.felt);
  lay('orb',hammer,3.289,depth,.151,.158,.15,0x765030,mat.hide);
  lay(spin('Ferrule',[[.042,3.35],[.044,3.357],[.036,3.364],[.023,3.368],
    [.013,3.374],[.011,3.386],[.005,3.39]],24),hammer,0,depth,1,1,1,bronze,mat.gilt);
  lay('pole',hammer,3.38,depth,.026,.008,.026,black,mat.felt);
  lay('ring',hammer,3.246,depth,.126,.126,.197,bronze,mat.gilt,0,PI/2);
}
