// The axle runs along local X. The two skins, their embossing and the
// two halves of the cradle share the same patterns, turned through 180°.
function yanwuDrums(work){
  const {T,geo,mat,turned,sides,roundBeam,surfaceGeometry}=work;
  const {PI,sin,cos,hypot}=Math,H=1.744,turn=2*PI;
  const gilt=0xc99855,bronze=0x9b6239,copper=0x9a4930,verdigris=0x41786b;
  const oxblood=0x8d3327,ebony=0x432523,ink=0x884735;
  const skin=r=>.331-.013*(r/.67)**2;

  // The head is slightly crowned. Use the same height field for the
  // stamped ridges so their edges sink into the hide, even near the rim.
  const segments=64,xyz=[0,0,skin(0)],uv=[.5,.5],faces=[];
  for(const r of [.198,.4,.554,.662]){
    const start=xyz.length/3;
    for(let i=0;i<segments;i++){
      const t=turn*i/segments,x=r*cos(t),y=r*sin(t);
      xyz.push(x,y,skin(r));uv.push(.5+x/1.324,.5+y/1.324);
      const a=start+i,b=start+(i+1)%segments;
      if(start===1)faces.push(0,a,b);
      else faces.push(a-segments,a,b,a-segments,b,b-segments);
    }
  }
  geo.ywdHead=surfaceGeometry(xyz,uv,faces);

  // Each stroke follows a line of [x, y, half width] stations. A broad
  // crown gives the folded border a different cut from the fine petals.
  function emboss(name,draw){
    const p=[],st=[],idx=[];
    function stamp(path,angle,closed=false,broad=false){
      const c=cos(angle),s=sin(angle),n=path.length,start=p.length/3;
      const section=broad?[-1,-.58,.58,1]:[-1,0,1],w=section.length;
      for(let j=0;j<n;j++){
        const [x,y,r]=path[j];
        const prev=path[j-1]??(closed?path[n-1]:path[j]);
        const next=path[j+1]??(closed?path[0]:path[j]);
        // Bisect the corner even when a short return meets a long stem.
        const before=hypot(x-prev[0],y-prev[1])||1,after=hypot(next[0]-x,next[1]-y)||1;
        const dx=(x-prev[0])/before+(next[0]-x)/after;
        const dy=(y-prev[1])/before+(next[1]-y)/after,scale=r/hypot(dx,dy);
        const end=!closed&&(j===0||j===n-1);
        for(const t of section){
          const a=x-t*dy*scale,b=y+t*dx*scale,X=a*c-b*s,Y=b*c+a*s;
          p.push(X,Y,skin(hypot(a,b))+(end||Math.abs(t)===1?-.0018:.0055));
          st.push(.5+X/1.324,.5+Y/1.324);
        }
        if(j||closed){
          const a=start+(j+n-1)%n*w,b=start+j*w;
          for(let k=0;k<w-1;k++)idx.push(a+k,b+k,b+k+1,a+k,b+k+1,a+k+1);
        }
      }
    }
    draw(stamp);geo[name]=surfaceGeometry(p,st,idx);
  }
  emboss('ywdFold',stamp=>{
    for(const [r,w,n] of [[.107,.011,32],[.441,.012,64],[.616,.009,64]]){
      stamp(Array.from({length:n},(_,i)=>[r*cos(turn*i/n),r*sin(turn*i/n),w]),0,true);
    }
    const outline=[[.022,.177,.011],[.058,.216,.016],[.087,.269,.017],
      [.082,.303,.015],[.06,.332,.014],[.023,.361,.013]];
    const petal=[[0,.141,.009],...outline,[0,.411,.011],
      ...outline.slice().reverse().map(([x,y,w])=>[-x,y,w])];
    for(let j=0;j<8;j++)stamp(petal,j*PI/4,true);
    const hook=[[-.48,.475],[-.37,.475],[-.37,.593],[.36,.593],[.36,.478],
      [-.127,.478],[-.127,.544],[.134,.544],[.134,.511]]
      .map(([u,r])=>[sin(u*PI/8)*r,cos(u*PI/8)*r,.011]);
    for(let j=0;j<16;j++)stamp(hook,j*PI/8,false,true);
  });
  emboss('ywdBud',stamp=>{
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      stamp([[0,.19,.003],[.005,.239,.023],[0,.275,.047],[-.006,.308,.027],
        [0,.342,.003]],a,false,true);
      stamp([[0,.281,.003],[-.007,.336,.021],[0,.368,.035],[0,.414,.003]],a+PI/8);
    }
  });

  // Spun sections run from the back skin to the front. The hide tucks
  // under the rolled return of the hoop, beneath the line of brass tacks.
  function spin(name,profile,count=segments){
    turned(name,profile,count);
    // The last normal of a lathe in r160 retains the profile edge length.
    geo[name].normalizeNormals();
  }
  spin('ywdShell',[[.68,-.258],[.702,-.154],[.711,0],[.702,.154],[.68,.258]]);
  spin('ywdWaist',[[.703,-.036],[.72,-.028],[.722,.028],[.703,.036]]);
  spin('ywdHoop',[[.681,.204],[.701,.219],[.72,.252],[.716,.301],
    [.691,.335],[.666,.338],[.648,.328],[.64,.309]]);
  spin('ywdBraid',[[.713,.241],[.725,.251],[.725,.27],[.716,.279]]);
  geo.ywdTack=new T.SphereGeometry(.5,8,2,0,turn,0,PI/2);
  const grip=[[.673,-.14],[.758,-.14],[.796,-.101],[.811,0],
    [.796,.101],[.758,.14],[.673,.14]].map(([r,z])=>new T.Vector3(0,r,z));
  geo.ywdGrip=new T.TubeGeometry(new T.CatmullRomCurve3(grip),16,.019,7,false);
  spin('ywdAxle',[[.112,.652],[.137,.681],[.146,.709],[.142,.747],[.088,.761],
    [.088,.936],[.133,.944],[.136,1.01],[.111,1.036],[.065,1.046]],16);
  spin('ywdBearing',[[.129,.951],[.148,.967],[.148,1.004],[.128,1.018]],16);

  // The deep cheeks meet on the centre plane. The runners collect the
  // four curled heels, with a mortised stretcher between the two shoes.
  const cradle=courtCasting(work,'ywdCast');
  cradle.pair([[.691,.158,.219,.098,.245],[.469,.259,.196,.13,.231],
    [.332,.482,.185,.155,.224],[.352,.739,.159,.138,.187],
    [.567,1.025,.134,.119,.162],[.768,1.247,.111,.104,.137],
    [.863,1.507,.093,.092,.121],[.862,H,.078,.099,.10]],
    verdigris,mat.steel,[[0,.039,gilt],[.986,.024,0xb68146]],3);
  cradle.pair([[.671,.176,.463,.079,.095],[.895,.213,.478,.082,.102],
    [.99,.336,.465,.067,.088],[.931,.448,.437,.056,.076],
    [.796,.43,.426,.049,.067],[.769,.339,.438,.032,.053],
    [.831,.30,.441,.026,.046],[.865,.342,.432,.018,.036]],bronze,mat.gilt,[],2);
  cradle.pair([[.769,1.223,.116,.067,.094],[.934,1.39,.103,.071,.089],
    [.998,1.579,.089,.057,.075],[.974,1.772,.078,.052,.072],
    [.996,1.881,.069,.046,.066],[1.061,1.977,.044,.008,.012]],gilt,mat.gilt,[],2);

  // Leave a clear sector for each axle socket. Seat the handle ferrules
  // in the openings between the two cords of the upper ties.
  const pitch=(PI-.25)/8;
  for(const [x,y,z,yaw] of yanwuDrumStands){
    const {at,lay}=courtBay(work,x,z,yaw);
    for(const angle of [yaw,yaw+PI]){
      cradle.finish(x,y,z,angle);
      work.put('ywdHead',x,y+H,z,1,1,1,0xe1b57f,mat.hide,angle);
      work.put('ywdFold',x,y+H,z,1,1,1,ink,mat.hide,angle);
      work.put('ywdBud',x,y+H,z,1,1,1,0xc17b3d,mat.hide,angle);
    }
    lay('ywdShell',0,y+H,0,1,1,1,oxblood,mat.lacquer,0,PI/2);
    lay('ywdWaist',0,y+H,0,1,1,1,0x522927,mat.lacquer,0,PI/2);
    lay('rail',0,y+.142,0,1.374,.112,.225,oxblood,mat.lacquer);
    for(const s of sides){
      const foot=s*.671,tilt=s*2.5*pitch;
      lay('plate',foot,y+.047,0,.444,.094,1.328,ebony,mat.lacquer);
      lay('plate',foot,y+.096,0,.438,.023,1.315,bronze,mat.gilt);
      lay('plate',foot,y+.134,0,.407,.071,1.248,0x305247,mat.steel);
      lay('rail',0,y+.144,s*.112,1.168,.028,.019,gilt,mat.gilt);
      lay('ywdAxle',0,y+H,0,1,1,1,copper,mat.steel,-s*PI/2);
      lay('ywdBearing',0,y+H,0,1,1,1,gilt,mat.gilt,-s*PI/2);
      lay('bead',s*1.04,y+H,0,.116,.169,.169,bronze,mat.gilt);
      lay('ywdGrip',0,y+H,0,1,1,1,gilt,mat.gilt,tilt);
      for(const d of sides){
        lay('pole',-sin(tilt)*.712,y+H+cos(tilt)*.712,d*.14,.087,.058,.094,bronze,mat.gilt,tilt);
        lay('pin',foot,y+.171,d*.562,.088,.034,.088,gilt,mat.gilt);
      }
      lay('ywdHoop',0,y+H,0,1,1,1,0x66332b,mat.lacquer,0,s*PI/2);
      lay('ywdBraid',0,y+H,0,1,1,1,bronze,mat.gilt,0,s*PI/2);
      for(let j=0;j<20;j++){
        const a=j*turn/20;
        lay('ywdTack',.676*cos(a),y+H+.676*sin(a),s*.323,.047,.061,.047,gilt,mat.gilt,0,s*PI/2);
      }
    }
    // Both rows of V ties pull against the same eyelets. Bend the cords
    // over the crown of the staves instead of cutting through the shell.
    const tie=(a,r,d)=>at(-r*sin(a),y+H+r*cos(a),d);
    for(const half of [0,PI])for(let j=0;j<8;j++){
      const a=half+(j-3.5)*pitch;
      work.put('pin',...tie(a,.719,0),.044,.03,.059,bronze,mat.gilt,yaw,a);
      for(const s of sides)for(const d of sides){
        const mid=tie(a+d*pitch/4,.718,s*.124);
        roundBeam(tie(a,.724,s*.019),mid,.009,0xc28b5b,mat.felt);
        roundBeam(mid,tie(a+d*pitch/2,.708,s*.232),.009,0xc28b5b,mat.felt);
      }
    }
  }
}
