// Eight-sided foot lanterns and pier pendants. All levels are measured
// from the centre passage. Only the two folded paper skins emit light.
function jingweiLamps(work){
  const {T,geo,mat,put,surfaceGeometry,roundBeam}=work;
  const {sin,cos,PI}=Math,quarter=PI/2;
  const ink=0x302b32,iron=0x443938,ebony=0x422928,bronze=0x93643c;
  const gold=0xc39859,edge=0xdab776,slate=0x494048;

  // Fold a profile around an octagon. Thin corner flats catch the grazing
  // light. The third coordinate lifts the corners of the hood and its hem
  // together. Close each end at the axis without zero-area triangles.
  function octagon(name,profile){
    const xyz=[],uv=[],faces=[],rim=[];
    const roof=profile.some(row=>row[2]);
    for(let i=0;i<8;i++){
      const a=i*PI/4,c=cos(a),s=sin(a);
      for(const f of roof?[-.963,-.54,0,.54,.963]:[-.963,.963]){
        const u=f*sin(PI/8),v=cos(PI/8);
        rim.push([v*s+u*c,v*c-u*s,f*f,(i+.5+f*.5)/8]);
      }
    }
    for(let i=0;i<rim.length;i++){
      for(let j=1;j<profile.length;j++){
        const k=xyz.length/3,lower=profile[j-1],upper=profile[j];
        for(const [r,h,kick=0] of [lower,upper]){
          for(let t=0;t<=(r?1:0);t++){
            const [x,z,f,u]=rim[(i+t)%rim.length];
            xyz.push(r*x,h+kick*f,r*z);
            uv.push(i+t===rim.length?u+1:u,h);
          }
        }
        if(!lower[0])faces.push(k,k+2,k+1);
        else{
          faces.push(k,k+1,k+2);
          if(upper[0])faces.push(k+1,k+3,k+2);
        }
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,faces);
  }
  // Flat battens at the folds, with a slight belly between each pair.
  // Normalised dimensions let the lighting pass read the actual diameter
  // and height off the instance, including through the open iron cage.
  function paper(name,sides){
    work.patch(name,sides*4,8,(u,v)=>{
      const i=Math.floor(u*sides),t=u*sides-i,a=-2*PI*i/sides,b=a-2*PI/sides;
      const r=.5+.011*sin(PI*t)*sin(PI*v);
      return [r*((1-t)*sin(a)+t*sin(b)),v-.5,r*((1-t)*cos(a)+t*cos(b)),u,v];
    },false);
  }
  paper('jwAislePaper',8);
  paper('jwPendantPaper',12);

  octagon('jwLampHood',[[0,.014],[.339,.014],[.471,.004,.014],[.516,0,.023],
    [.523,.037,.023],[.514,.048,.023],[.425,.079,.014],[.278,.147,.008],
    [.167,.225],[.141,.249],[0,.249]]);
  octagon('jwLampHem',[[.48,.008,.018],[.52,-.003,.023],[.533,.006,.023],
    [.534,.024,.023],[.522,.03,.023],[.487,.031,.018]]);
  octagon('jwLampButton',[[0,.234],[.136,.234],[.146,.245],[.146,.265],
    [.126,.278],[.108,.28],[.1,.307],[.089,.316],[0,.316]]);
  function hood(x,y,z,w,d){
    put('jwLampHood',x,y,z,w,1,d,ink,mat.steel);
    put('jwLampHem',x,y,z,w,1,d,gold,mat.gilt);
    put('jwLampButton',x,y,z,1,1,1,edge,mat.gilt);
    put('pole',x,y+.289,z,.218,.019,.218,bronze,mat.gilt);
  }

  octagon('jwLampPlinth',[[0,.2],[.417,.2],[.467,.222],[.482,.245],
    [.486,.289],[.521,.405],[.548,.423],[.548,.468],[.528,.491],
    [.445,.702],[.425,.729],[.408,.735],[0,.735]]);
  octagon('jwLampNeck',[[0,.73],[.367,.73],[.369,.774],[.342,.806],
    [.329,.863],[.329,1.053],[.347,1.072],[.347,1.106],[.314,1.123],[0,1.123]]);
  octagon('jwLampBand',[[0,0],[.468,0],[.5,.19],[.5,.737],[.481,1],[0,1]]);
  const foot=courtCasting(work,'jwLampFoot');
  foot.leaf([[.375,.338,0,.058,.069],[.439,.256,0,.055,.063],
    [.464,.169,0,.039,.049],[.512,.086,0,.042,.049],[.528,.049,0,.047,.05]],
    iron,mat.steel,[],3);
  for(const [x,z] of jingweiPlan.sentries){
    put('jwLampPlinth',x,0,z,1,1,1,slate,mat.stoneHall);
    put('jwLampNeck',x,0,z,1,1,1,iron,mat.steel);
    for(const [h,w,r,c] of [[.228,.952,.025,bronze],[.432,1.116,.035,gold],
      [.718,.892,.053,edge],[.79,.723,.022,bronze],[1.079,.717,.021,gold]]){
      put('jwLampBand',x,h,z,w,r,w,c,mat.gilt);
    }
    for(let j=0;j<4;j++){
      const a=PI/4+j*quarter,c=cos(a),s=-sin(a);
      foot.finish(x,0,z,a);
      put('plate',x+.532*c,.034,z+.532*s,.122,.068,.115,gold,mat.gilt,a);
      put('plate',x+.526*c,.078,z+.526*s,.107,.033,.104,bronze,mat.gilt,a);
      put('stile',x+.5*c,.478,z+.5*s,.049,.119,.078,iron,mat.steel,a);
      put('bead',x+.527*c,.473,z+.527*s,.036,.049,.049,gold,mat.gilt,a);
    }
    // A removable lamp cup sits inside the fixed outer frame.
    put('pole',x,1.151,z,.405,.081,.405,ebony,mat.lacquer);
    put('jwAislePaper',x,1.602,z,.349,.848,.349,0xdab684,mat.aisleLamp);
    for(const y of [1.185,2.025]){
      put('jwLampBand',x,y-.013,z,.405,.027,.405,bronze,mat.gilt);
    }
    put('jwLampBand',x,2.034,z,.636,.081,.636,ebony,mat.lacquer);
    for(let j=0;j<8;j++){
      const a=PI/8+j*PI/4,u=x+.262*sin(a),v=z+.262*cos(a);
      put('stile',u,1.608,v,.028,1.008,.038,ink,mat.steel,a);
      for(const h of [1.151,2.012]){
        put('stile',u,h,v,.047,.094,.055,j%2?bronze:gold,mat.gilt,a);
      }
    }
    hood(x,2.144,z,1.017,1.017);
    put('jwLampBand',x,2.102,z,.666,.067,.666,iron,mat.steel);
  }

  // The shoe, pierced elbow and lifting eye are on a common radial axis.
  // Positive local X always points away from the pier.
  const arm=courtCasting(work,'jwLampBracket');
  arm.leaf([[-.436,7.539,0,.056,.067],[-.335,7.588,0,.05,.058],
    [-.265,7.703,0,.034,.045],[-.123,7.785,0,.043,.063]],
    iron,mat.steel,[[0,.008,gold]],4);
  arm.leaf([[-.123,7.84,0,.071,.089],[.091,7.854,0,.087,.089],
    [.199,7.954,0,.057,.058],[.287,8.018,0,.012,.021]],
    bronze,mat.gilt,[],4);
  geo.jwLampEye=new T.TorusGeometry(.062,.014,7,20);

  octagon('jwLampHeel',[[0,0],[.086,0],[.097,.014],[.061,.062],[.062,.085],
    [.088,.103],[.076,.125],[.054,.151],[.06,.213],[.128,.278],[.145,.289],[0,.289]]);
  const guard=courtCasting(work,'jwLampGuard');
  guard.leaf([[.036,5.282,0,.027,.023],[.137,5.349,0,.023,.021],
    [.307,5.479,0,.024,.02],[.363,5.586,0,.028,.023],
    [.371,5.785,0,.018,.02],[.371,6.704,0,.018,.02],
    [.37,6.978,0,.023,.021],[.34,7.156,0,.034,.03]],
    ink,mat.steel,[[0,.005,gold]],3);
  for(const [px,pz] of jingweiPlan.piers){
    const dir=-Math.sign(px),x=px+dir*1.053,z=pz+.218,yaw=dir<0?PI:0;
    const mount=(shape,u,y,w,h,d,c,k)=>put(shape,x+dir*u,y,z,w,h,d,c,k,yaw);
    mount('stile',-.479,7.738,.193,.609,.284,ebony,mat.lacquer);
    mount('plate',-.382,7.743,.039,.532,.232,iron,mat.steel);
    for(const y of [7.471,7.981]){
      mount('rail',-.448,y,.201,.06,.313,gold,mat.gilt);
      mount('bead',-.342,y,.055,.051,.056,edge,mat.gilt);
    }
    mount('plate',-.459,8.041,.19,.052,.299,bronze,mat.gilt);
    mount('rail',-.18,7.845,.68,.122,.159,ebony,mat.lacquer);
    mount('rail',-.194,7.896,.533,.026,.172,gold,mat.gilt);
    arm.finish(x,0,z,yaw);
    mount('pole',0,7.767,.107,.098,.107,bronze,mat.gilt);
    mount('pole',0,7.689,.04,.096,.04,ink,mat.steel);
    mount('jwLampEye',0,7.602,1,1,1,iron,mat.steel);
    mount('pole',0,7.511,.043,.099,.043,iron,mat.steel);
    // Trim the pier-facing eave clear of the column shoulder.
    hood(x,7.158,z,.918,1.083);
    put('jwLampHeel',x,5.184,z,1,1,1,iron,mat.steel);
    put('pole',x,5.269,z,.163,.028,.163,gold,mat.gilt);
    put('pole',x,6.891,z,.044,.612,.044,iron,mat.steel);
    put('jwPendantPaper',x,6.035,z,.26,1.082,.26,0xffdc92,mat.lamp);
    for(const h of [5.451,6.556]){
      put('jwLampBand',x,h,z,.346,.065,.346,iron,mat.steel);
      put('pole',x,h+.029,z,.338,.017,.338,gold,mat.gilt);
    }
    for(let j=0;j<4;j++){
      const a=j*quarter,b=a+.253;
      guard.finish(x,0,z,b);
      put('stile',x+.346*cos(b),7.129,z-.346*sin(b),.074,.12,.064,bronze,mat.gilt,b);
      // The four forks meet the top ferrule at its diagonal corners.
      const pt=(u,y,r)=>[x+u*cos(a)+r*sin(a),y,z-u*sin(a)+r*cos(a)];
      put('stile',...pt(0,5.921,.137),.026,.85,.025,ink,mat.steel,a);
      for(const side of [-1,1]){
        roundBeam(pt(0,6.33,.137),pt(.103*side,6.573,.107),.013,iron,mat.steel,'pin');
      }
    }
  }
}
