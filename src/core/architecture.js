// Parametric surfaces for both scales. The caller supplies the coordinates
// and the unfolded UVs, which may be normalised or measured in metres.
function surfaceBuilder(T,geo,sheets){
  function surfaceGeometry(xyz,uv,idx,reflection){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    // Keep the full surface for normals, shadows and the main lens. Blurred
    // reflections can reuse the same vertices with a shorter index list.
    if(reflection?.length){
      g.setIndex(idx.concat(reflection));
      g.userData.reflectionStart=idx.length;
      g.setDrawRange(0,idx.length);
    }
    return g;
  }
  function patch(name,cols,rows,point,bothFaces=true) {
    const xyz=[],uv=[],idx=[];
    // At a hip, successive rows stop at the same diagonal. Keep the
    // original vertices and normals but omit triangles with a zero edge.
    function edge(a,b){
      const i=3*a,j=3*b;
      return xyz[i]!==xyz[j]||xyz[i+1]!==xyz[j+1]||xyz[i+2]!==xyz[j+2];
    }
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [x,y,z,u,v]=point(i/cols,j/rows);
      xyz.push(x,y,z);uv.push(u,v);
      if(i&&j){
        const k=j*(cols+1)+i,a=k-cols-2;
        if(edge(a,k-1)&&edge(k-1,k))idx.push(a,k-1,k);
        if(edge(a,a+1)&&edge(a+1,k))idx.push(a,k,a+1);
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,idx);
    if(bothFaces)sheets.add(name);
  }
  return {patch,surfaceGeometry};
}

// A single envelope for a knot and a set of loose hanks. The top is the
// attachment point. The curved outer threads follow the same knot all the
// way down to the binding, then separate under their own weight.
function silkTassel(T,geo,patch,body,threads,fine=false){
  const {PI,cos,sin}=Math;
  function hank(u,t){
    const a=u*PI*2,tip=Math.max(0,(t-.23)/.77);
    const curl=cos(7*a+.56*tip),wave=sin(5*a+1.21*tip);
    const head=.184+.107*sin(Math.min(1,t*4)*PI);
    const r=head+.219*tip+.029*wave+.065*tip*tip*curl;
    return [r*sin(a)+.17*tip*tip,-t*(.943+tip*tip*(.045*wave+.035*curl)),
      r*cos(a)+.083*tip*tip,u,1-t];
  }
  patch(body,fine?48:20,fine?12:8,hank);
  const count=fine?42:14,steps=fine?7:3;
  const xyz=[],uv=[],idx=[];
  for(let i=0;i<count;i++){
    const u=i/count,a=PI*2*u,lift=.059+.046*cos(79*a+.256);
    const length=.038+.061*sin(117*a)+.047*cos(2.831*i);
    for(let j=0;j<=steps;j++){
      const f=j/steps,t=.245+.755*f,[x,y,z]=hank(u,t);
      const spread=lift*f*f-.013*(1-f),half=(fine?.026:.044)*(1-.641*f);
      const k=xyz.length/3;
      for(const s of [-1,1]){
        xyz.push(x+spread*sin(a)+s*half*cos(a),y-length*f*f,z+spread*cos(a)-s*half*sin(a));
        uv.push(u+s*.005,1-t);
      }
      if(j)idx.push(k-2,k,k-1,k-1,k,k+1);
    }
  }
  const edge=geo[threads]=new T.BufferGeometry();
  edge.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  edge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  edge.setIndex(idx);edge.computeVertexNormals();
}

// Fine filaments fade into larger clumps as a tassel recedes. The short
// fibres on the knot catch light across the binding rather than along it.
const tasselFinish=`
      float silkFibre(vec2 uv,float grain){
        float turn=uv.x*6.283185;
        float group=turn*11.+.73*sin(turn*3.+uv.y);
        float fibres=turn*106.+.824*sin(group+uv.y)+.63*sin(9.*uv.y);
        float fine=cos(fibres)*(1.-smoothstep(1.04,3.36,fwidth(fibres)));
        float locks=cos(group)*(1.-smoothstep(.82,3.29,fwidth(group)));
        float thread=.869+.167*fine+.22*locks+.23*(grain-.5);
        float binding=1.-smoothstep(.008,.076,abs(uv.y-.758));
        return thread*(.71+.389*uv.y)*(1.-.477*binding);
      }`;

/* Shared Chinese timber construction in local metres. A detail scene owns its
   geometries, instance batches and material IDs for the lifetime of that scene. */
function createArchitectureKit(T,scene,materials,sector,finishGroup){
  const {sin,cos,PI,abs}=Math, TAU=2*PI;
  const geo={
    box:new T.BoxGeometry(),
    stile:chamferedBlock(T,.081,.004,.065),
    rail:chamferedBlock(T,.004,.08,.052),
    plate:chamferedBlock(T,.039,.039,.151),
    pole:new T.CylinderGeometry(.5,.5,1,12),
    shaft:new T.CylinderGeometry(.5,.508,1,40),
    boss:new T.CircleGeometry(.5,18),
    rod:new T.CylinderGeometry(.5,.5,1,6,1,true),
    pin:new T.CylinderGeometry(.5,.5,1,7),
    drum:new T.CylinderGeometry(.5,.5,1,128),
    cap:new T.CylinderGeometry(.38,.5,1,10),
    orb:new T.SphereGeometry(.5,20,12),
    bead:new T.SphereGeometry(.5,8,5),
    ember:new T.IcosahedronGeometry(.5),
    ring:new T.TorusGeometry(.5,.011,6,56),
    fine:new T.TorusGeometry(.5,.0048,5,64),
    glow:new T.PlaneGeometry(),panel:new T.PlaneGeometry(),
    shield:new T.OctahedronGeometry(.5,0)
  };
  // Only the cut leaves and parametric sheets are visible from both sides.
  const sheets=new Set(['leaves']);
  const surface=(shape,group)=>{
    const pair=materials.variants?.[group]??materials;
    return sheets.has(shape)?pair.sheet:pair.solid;
  };
  const {put,box,beam,halo,finish}=createBatches(T,scene,geo,surface,createGlowMaterial(T,.145),true,sector,finishGroup);
  const sides=[-1,1];
  const mat={timber:0,light:1,metal:2,tile:3,silk:4,paper:5,stone:6,sign:7,leaf:8,farWindow:9,
    plume:10,crystal:11,endTile:12,column:13,frieze:14,pearl:15,scale:16,fin:17,damask:18,
    facet:19,relief:20,brocade:21,paperPetal:22,flame:23,bark:24,
    carpet:25,paving:26,drum:27,masonry:28,banner:29,medallion:30,ivory:31,skyLantern:32,
    court:33,pad:34,petal:35,porcelain:36,lanternGlass:37,gateSun:38,tassel:-1};
  const red=0xac3023, vermilion=0xd54522, lacquer=0x701c19, wine=0x521821, dark=0x301629;
  const brass=0xe7a34c, bronze=0xbd702e, gold=0xffb950, lamp=0xffdd8f, jade=0x237274;
  const turquoise=0x4aa599, tiles=0x214459, pine=0x192f42, stone=0x8a8291, basalt=0x434054;
  const axis=new T.Vector3();
  function joinery(x,y,z,w,h,d,c,k=0,ry=0,rz=0){
    const profile=h>w*3?'stile':w>h*3?'rail':'plate';
    put(profile,x,y,z,w,h,d,c,k,ry,rz);
  }
  const pole=(x,y,z,r,h,c,k=0)=>put(r<.12?'pin':'pole',x,y,z,2*r,h,2*r,c,k);
  const orb=(x,y,z,r,c,k=0)=>put(r<.14?'bead':'orb',x,y,z,2*r,2*r,2*r,c,k);
  const disk=(x,y,z,r,h,c,k=0)=>put('drum',x,y,z,2*r,h,2*r,c,k);
  // Narrow rods form continuous strips. Their end caps would be hidden
  // inside the neighbouring segment, so only the side walls are needed.
  function roundBeam(A,B,r,c,k=0,shape='rod'){
    axis.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);
    const len=axis.length();
    if(len<.0001)return;
    put(shape,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,2*r,len,2*r,c,k,0,0,0,axis.normalize());
  }
  function line(fn,count,r,c,k=0,shape='rod'){
    let a=fn(0);
    for(let j=1;j<=count;j++){
      const b=fn(j/count);
      roundBeam(a,b,typeof r==='function'?r(j/count):r,c,k,shape);
      a=b;
    }
  }
  const {patch,surfaceGeometry}=surfaceBuilder(T,geo,sheets);

  // Radial ribs give the fabric lanterns their lobed profile. Separate turned
  // lips, suspension eyes, clappers and silk drops silhouette against the sky.
  patch('shade',40,10,(u,t)=>{
    const a=u*TAU,b=2*t-1;
    const r=(.237+.239*(1-b*b)**.75)*(1+.013*cos(20*a));
    return [-sin(a)*r,b*.54,cos(a)*r,u,t];
  },false);
  turned('chime',[[.035,-.34],[.1,-.368],[.132,-.414],[.138,-.533],[.155,-.577],
    [.219,-.639],[.221,-.663],[.208,-.687],[.181,-.679],[.129,-.594],[.101,-.48],[.034,-.387]].reverse(),24);
  silkTassel(T,geo,patch,'silkKnot','silkThreads');
  sheets.add('silkThreads');
  function tassel(x,y,z,d,h,c=vermilion,a=0){
    put('silkKnot',x,y,z,d,h,d,c,mat.tassel,a);
    if(d>.066)put('silkThreads',x,y,z,d,h,d,c,mat.tassel,a);
    pole(x,y-h*.232,z,d*.247,h*.064,gold,mat.metal);
  }
  function lampion(x,y,z,s,ivory=false,drop=.52){
    const rgb=ivory?0xffc260:0xf2270a;
    pole(x,y+s*.55+drop/2,z,.016*s,drop+.13*s,bronze);
    put('shade',x,y,z,s,s,s,rgb,mat.silk);
    for(const side of sides){
      pole(x,y+side*.568*s,z,.206*s,.106*s,dark);
      pole(x,y+side*.526*s,z,.27*s,.039*s,brass,mat.metal);
      pole(x,y+side*.626*s,z,.216*s,.027*s,gold,mat.metal);
      pole(x,y+side*.653*s,z,.141*s,.044*s,bronze,mat.metal);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        put('shield',x+.211*s*sin(a),y+side*.578*s,z+.211*s*cos(a),
          .053*s,.056*s,.045*s,brass,mat.metal,a);
      }
    }
    pole(x,y-.72*s,z,.024*s,.18*s,gold,mat.metal);
    put('bead',x,y-.763*s,z,.136*s,.17*s,.136*s,turquoise,mat.metal);
    tassel(x,y-.828*s,z,.196*s,.489*s,vermilion,.86*x+.39*z);
    halo(x,y,z,s*4.5,ivory?0xf7902d:0xff4813);
  }
  function pendant(x,y,z,s){
    pole(x,y-.22*s,z,.017*s,.45*s,brass,mat.metal);
    put('chime',x,y,z,s,s,s,brass,mat.metal);
    pole(x,y-.538*s,z,.146*s,.052*s,bronze,mat.metal);
    pole(x,y-.652*s,z,.225*s,.024*s,gold,mat.metal);
    put('bead',x,y-.74*s,z,.128*s,.136*s,.128*s,lamp,mat.metal);
    pole(x,y-1.08*s,z,.013*s,.68*s,brass);
    put('shield',x,y-1.448*s,z,.21*s,.41*s,.1*s,turquoise,mat.metal);
    put('bead',x,y-1.678*s,z,.086*s,.122*s,.086*s,gold,mat.metal);
  }

  // Ridge ornaments use the same curled profile for the crest and the four
  // hip terminals. Raised brass edging follows the outline of the casting.
  function castFinial(){
    const p=new T.Shape();
    p.moveTo(-.55,-.12);
    p.bezierCurveTo(.21,-.15,.69,.23,1.17,1.64);
    p.bezierCurveTo(.89,1.57,.63,1.23,.54,.99);
    p.bezierCurveTo(.51,1.13,.47,1.26,.35,1.33);
    p.bezierCurveTo(.33,1.1,.074,.74,.029,.533);
    p.bezierCurveTo(-.08,.751,-.302,.856,-.463,.768);
    p.bezierCurveTo(-.174,.625,-.341,.402,-.73,.231);
    p.quadraticCurveTo(-.71,.037,-.55,-.12);
    geo.finial=new T.ExtrudeGeometry(p,{depth:.184,curveSegments:8,bevelThickness:.043,
      bevelSize:.029,bevelSegments:2});
    geo.finial.translate(0,0,-.092);
    const path=p.getPoints(6);
    const rim=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(v.x,v.y,0)),true);
    geo.finialRim=new T.TubeGeometry(rim,74,.028,5,true);
  }
  castFinial();
  function crest(x,y,z,angle,s){
    const at=(u,v,w)=>[x+(cos(angle)*u+sin(angle)*w)*s,y+v*s,z+(-sin(angle)*u+cos(angle)*w)*s];
    put('finial',x,y,z,s,s,s,0x27545a,mat.metal,angle);
    for(const side of sides){
      put('finialRim',...at(0,0,side*.131),s,s,s,brass,mat.metal,angle);
      line(t=>{
        const a=t*PI*2.36,r=.048+t*.202;
        return at(.031+cos(a)*r,.324+sin(a)*r,side*.144);
      },24,.022*s,brass,mat.metal);
      line(t=>at(.2+.91*t,.483+.465*t+.616*t*t,.143*side),13,t=>s*(.048-.034*t),brass,mat.metal);
      for(let j=0;j<5;j++){
        const t=j/5;
        const local=.25+.51*t;
        put('shield',...at(local,.336+.372*t+.411*t*t,.145*side),
          .075*s,.178*s,.034*s,brass,mat.metal,angle,-.38);
      }
      put('bead',...at(.027,.328,side*.161),.135*s,.152*s,.092*s,turquoise,mat.metal,angle);
    }
  }

  // The roll tiles keep constant spacing in world space. Each column of the
  // tessellation stops at the diagonal hip instead of stretching to the ridge.
  function tileCourses(key,d,halfRidge,pitch,count,slope){
    const rows=Math.round(d/.31);
    patch(key,12*count,rows,(u,q)=>{
      const channel=(2*u-1)*count;
      const x=channel*pitch;
      const start=Math.max(0,(abs(x)-halfRidge)/d);
      const t=Math.min(1,Math.max(start,q));
      const span=halfRidge+d*t;
      const [,y,z]=slope(span>0?x/span:0,t);
      const cap=cos(channel*TAU);
      // A rounded cover over the joint of two shallow concave pans.
      const lift=.021+.069*Math.pow(Math.max(0,cap),.724)+.018*cap;
      return [x,y+lift,z,channel,t*rows];
    });
  }
  // Hip roof. Hips and eaves are sampled from the *same* edge curve on all
  // four sides. Short slopes meet the ends of the ridge without a gap.
  function roof(name,y,width,depth,height,rise){
    const w=width/2, d=depth/2, ridge=w-d;
    function slope(end,u,t){
      const span=end?d*t:ridge+d*t;
      const x=u*span;
      const tip=Math.pow(Math.max(0,1-(1-abs(u))*span/(d*.74)),3.25);
      const Y=height*Math.pow(1-t,1.74)+rise*(.18+.82*t*t)*tip;
      const z=end?ridge+d*t:d*t;
      return [x,Y,z,x/.244,t*depth/.64];
    }
    for(const end of [false,true]){
      const key=name+(end?'Side':'Front');
      const width=end?d:w;
      const count=Math.round(width/.245);
      const soffit=key+'Lining';
      patch(soffit,2*count,16,(u,t)=>slope(end,2*u-1,t));
      tileCourses(key,d,end?0:ridge,width/count,count,(u,t)=>slope(end,u,t));
      for(const side of sides) {
        const angle=(end?PI/2:0)+(side===1?0:PI);
        put(key,0,y,0,1,1,1,tiles,mat.tile,angle);
        put(soffit,0,y-.169,0,1,1,1,wine,mat.timber,angle);
        const at=(u,t,lift=0,out=0)=>{
          const [x,Y,Z]=slope(end,u,t);
          return [x*cos(angle)+(Z+out)*sin(angle),y+Y+lift,-x*sin(angle)+(Z+out)*cos(angle)];
        };
        for(const [lift,out,r,color,kind] of [
          [-.178,0,.113,red,0],[-.275,-.057,.051,brass,2],[-.058,.033,.047,bronze,2],
          [-.295,-.083,.014,gold,1],[-.338,-.21,.064,jade,0]
        ])line(t=>at(t*2-1,1,lift,out),34,r,color,kind);
        for(let j=-count;j<=count;j++){
          const u=j/count;
          const [x,Y,z]=at(u,1,.012,.043);
          put('pole',x,Y,z,.186,.172,.186,pine,0,angle,0,PI/2);
          put('boss',x+sin(angle)*.088,Y,z+cos(angle)*.088,.184,.184,1,bronze,mat.endTile,angle);
          if(j<count){
            const [a,b,c]=at((j+.5)/count,1,-.063,.046);
            put('shield',a,b,c,.172,.215,.074,tiles,mat.timber,angle);
          }
          if(j%2===0&&abs(u)<.93)roundBeam(at(u,1,-.338,-.17),at(u,.59,-.47),.05,red);
        }
        // Broad ridge lines and gold curling chiwen silhouettes.
        line(t=>at(1,t,.141),32,.178,0x284758);
        line(t=>at(1,t,.312),32,.036,brass,mat.metal);
        for(let i=2;i<18;i++){
          const [a,b,c]=at(1,i/18,.225);
          put('bead',a,b,c,.319,.203,.319,i%3===0?bronze:jade,mat.metal);
        }
        const [X,Y,Z]=at(1,1,.07);
        const dx=Math.sign(X),dz=Math.sign(Z);
        crest(X,Y+.112,Z,Math.atan2(-dz,dx),.92);
        for(let k=0;k<4;k++) {
          const [a,b,c]=at(1,1-k*.065,.35);
          put('shield',a,b,c,.18,.52-.062*k,.18,brass,mat.metal);
        }
        pendant(X-dx*.08,Y-.3,Z-dz*.08,1.24);
      }
    }
    for(const [offset,r,c] of [[0,.21,pine],[.222,.065,brass]]){
      line(t=>[(t*2-1)*ridge,y+height+offset+.18*rise*Math.pow(Math.max(0,1-(1-abs(t*2-1))*ridge/(d*.74)),3.25),0],32,r,c,mat.metal);
    }
    for(const s of sides){
      const base=y+height+.18*rise;
      crest(s*ridge,base+.095,0,s===1?0:PI,1.16);
    }
  }

  function turned(name,profile,segments=36){
    geo[name]=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments);
  }
  turned('foot',[[.412,0],[.426,.018],[.426,.064],[.409,.087],[.38,.096],
    [.366,.117],[.377,.134],[.373,.152],[.35,.173],[.332,.195],[.313,.201],
    [.307,.227],[.339,.257],[.339,.278],[.319,.297],[.236,.298]]);
  turned('collar',[[.227,0],[.281,.013],[.297,.041],[.294,.064],[.262,.073],
    [.252,.092],[.252,.232],[.264,.243],[.261,.261],[.227,.277]]);
  turned('moulding',[[.23,0],[.249,.005],[.253,.018],[.248,.029],[.231,.034]],32);
  const postRadius=.236;
  function post(x,z,y,h,scale=1){
    const r=postRadius*scale;
    put('shaft',x,y+h*.5,z,r*2,h,r*2,red,mat.column);
    put('foot',x,y,z,scale,scale,scale,stone,mat.stone);
    put('collar',x,y+.291*scale,z,scale,scale,scale,bronze,mat.metal);
    put('collar',x,y+h-.477*scale,z,scale,scale,scale,bronze,mat.metal,0,0,PI);
    for(const offset of [.625*scale,.698*scale,h-.82*scale,h-.912*scale]){
      put('moulding',x,y+offset,z,scale,scale,scale,brass,mat.metal);
    }
    for(const offset of [.45*scale,h-.619*scale]){
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        put('bead',x+.253*scale*sin(a),y+offset,z+.253*scale*cos(a),
          .042*scale,.041*scale,.034*scale,brass,mat.metal,a);
      }
    }
  }

  // Interlocked horizontal arms. Each tier spreads the column load further out.
  function bracket(x,z,y,angle,s){
    const local=(X,Z)=>[x+(X*cos(angle)+Z*sin(angle))*s,z+(Z*cos(angle)-X*sin(angle))*s];
    const b=(X,Y,Z,w,h,d,c,k=0)=>{
      const [a,f]=local(X,Z);box(a,y+Y*s,f,w*s,h*s,d*s,c,k,angle);
    };
    b(0,0,0,.66,.245,.68,bronze,2);
    for(let i=0;i<3;i++){
      const reach=.47+i*.28, l=i*.32;
      b(0,l+.14,l,2*reach,.19,.286,i===1?vermilion:jade);
      b(0,l+.046,l,reach*1.89,.035,.31,brass,2);
      for(const side of sides){
        const dx=side*(reach-.12);
        b(dx,l+.204,l+.095,.195,.162,.8,red);
        b(dx,l+.308,l+.36,.251,.145,.284,bronze,2);
        b(dx,l+.2,l+.504,.137,.084,.028,gold,2);
      }
      b(0,l+.205,l+.31,.24,.187,1.11,red);
      b(0,l+.22,l+.882,.225,.125,.029,brass,2);
      b(0,l+.275,l+.64,.33,.137,.31,turquoise);
    }
    const [a,h]=local(0,-.31),[c,d]=local(0,1.72);
    beam(a,y-.17*s,h,c,y+1.08*s,d,.183*s,bronze,2);
  }

  function balustrade(x,y,z,w,angle,scale=1){
    const point=(v,offset=0)=>[x+cos(angle)*v+sin(angle)*offset,z-sin(angle)*v+cos(angle)*offset];
    const count=Math.max(1,Math.round(w/(1.69*scale)));
    for(const [dy,h,d,c] of [[.17,.136,.19,red],[.69,.082,.098,brass],[.93,.122,.176,lacquer],[1.008,.032,.186,brass]]){
      joinery(x,y+dy*scale,z,w,h*scale,d*scale,c,c===brass?2:0,angle);
    }
    for(let j=0;j<=count;j++){
      const v=(j/count-.5)*w;
      const [X,Z]=point(v);
      joinery(X,y+.51*scale,Z,.169*scale,1.02*scale,.17*scale,red,0,angle);
      joinery(X,y+1.078*scale,Z,.237*scale,.114*scale,.24*scale,bronze,2,angle);
      joinery(X,y+.118*scale,Z,.222*scale,.16*scale,.217*scale,lacquer,0,angle);
      joinery(X,y+.211*scale,Z,.219*scale,.031*scale,.215*scale,brass,2,angle);
      put('bead',X,y+1.221*scale,Z,.211*scale,.271*scale,.211*scale,brass,2);
      pole(X,y+1.175*scale,Z,.11*scale,.036*scale,bronze,2);
      if(j===count)break;
      const span=w/count;
      for(const side of sides){
        const [xx,zz]=point(v+span*(.5+.284*side));
        joinery(xx,y+.443*scale,zz,.062*scale,.49*scale,.071*scale,red,0,angle);
        const [a,b]=point(v+span*(.5+.142*side));
        joinery(a,y+.46*scale,b,span*.307,.061*scale,.052*scale,lacquer,0,angle);
        joinery(a,y+.461*scale,b,span*.268,.024*scale,.065*scale,brass,2,angle);
      }
      const [xx,zz]=point(v+span*.5);
      joinery(xx,y+.46*scale,zz,.323*scale,.323*scale,.085*scale,bronze,2,angle,PI/4);
      joinery(xx,y+.46*scale,zz,.228*scale,.228*scale,.109*scale,jade,0,angle,PI/4);
      put('bead',xx,y+.46*scale,zz,.124*scale,.124*scale,.18*scale,brass,mat.metal,angle);
    }
  }

  return {T,geo,sheets,put,box,beam,halo,finish,sides,mat,red,vermilion,lacquer,wine,dark,
    brass,bronze,gold,lamp,jade,turquoise,tiles,pine,stone,basalt,joinery,pole,orb,
    disk,roundBeam,line,surfaceGeometry,patch,turned,lampion,tassel,pendant,crest,roof,
    postRadius,post,bracket,balustrade};
}

// Rotate a group of timber members about a vertical line. The builder
// still receives world positions, so the same spatial batching applies.
function turnTimber(kit,x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(X,y,Z)=>[x+(X-x)*c+(Z-z)*s,y,z+(Z-z)*c-(X-x)*s];
  function put(shape,X,y,Z,w,h,d,color,kind,yaw=0,roll,pitch){
    kit.put(shape,...at(X,y,Z),w,h,d,color,kind,yaw+angle,roll,pitch);
  }
  const box=(...args)=>put('box',...args);
  const beam=(X,y,Z,u,v,t,...rest)=>kit.beam(...at(X,y,Z),...at(u,v,t),...rest);
  return {put,box,beam};
}

// Reuse a single set of four curved slopes on the distant parapets and
// towers. The width of the ridge, eave and side hips meet at the same seam.
function createHipRoofs(kit){
  const {patch,mat,red,brass,tiles,wine}=kit;
  const {abs,PI}=Math;
  for(const end of [false,true]){
    patch(end?'hipWing':'hipFront',20,6,(u,v)=>{
      const x=(u-.5)*(end?v:.53+.47*v);
      const y=(1.-v)**1.8+.349*(abs(u-.5)*2)**4*(.16+.84*v*v);
      const z=end?.265+.235*v:.5*v;
      return [x,y,z,u*(end?39:59),v*21];
    });
  }
  return function roof(x,y,z,w,d,h,detail=true,angle=0){
    const {put,box,beam}=angle?turnTimber(kit,x,z,angle):kit;
    for(const s of [-1,1]){
      // X of the short slope maps to global Z.
      const turn=s===1?0:PI;
      put('hipFront',x,y,z,w,h,d,tiles,mat.tile,turn);
      put('hipWing',x,y,z,d,h,w,tiles,mat.tile,turn+PI/2);
      if(detail){
        for(const across of [true,false]){
          const eave=t=>{
            const Y=y+h*.349*t**4;
            return across?[x+t*w*.5,Y,z+s*d*.5]:[x+s*w*.5,Y,z+t*d*.5];
          };
          for(let j=0;j<8;j++){
            const a=eave(-1+j*.25),b=eave(-.75+j*.25);
            beam(...a,...b,.071*h,brass,mat.metal);
            a[1]-=.109*h;b[1]-=.109*h;
            beam(...a,...b,.166*h,wine);
          }
        }
        for(const k of [-1,1]){
          const X=x+s*w*.5,Z=z+k*d*.5;
          beam(x+s*w*.265,y+h*1.043,z,x+s*w*.383,y+h*.496,z+k*d*.25,.088*h,brass,mat.metal);
          beam(x+s*w*.383,y+h*.496,z+k*d*.25,X,y+h*.39,Z,.093*h,brass,mat.metal);
          beam(X-s*.053*h,y+h*.35,Z,X+s*.191*h,y+h*.708,Z+k*h*.15,.135*h,brass,mat.metal);
        }
        beam(x+s*w*.264,y+h*1.043,z,x+s*(w*.265+h*.22),y+h*1.37,z,h*.174,brass,mat.metal);
      }
    }
    box(x,y-.208*h,z,w*.884,.38*h,d*.86,wine);
    box(x,y-.281*h,z,w*.87,.083*h,d*.869,red);
    box(x,y+h*1.013,z,w*.538,h*.103,h*.124,brass,mat.metal);
  };
}

function createTreeBranches({T,geo,mat,put,surfaceGeometry}){
  const {sin,cos,PI}=Math,TAU=PI*2;
  // Sweep bark around a moving tangent frame, with shared rings along each
  // limb. The entire pair of trees is submitted as one draw in each pass.
  const wood={xyz:[],uv:[],idx:[]};
  function limb(start,control,end,r){
    const [a,b,c]=[start,control,end].map(p=>new T.Vector3(...p));
    const path=new T.QuadraticBezierCurve3(a,b,c);
    const major=r>.225,steps=major?18:r>.104?7:3,count=major?18:7;
    const frames=path.computeFrenetFrames(steps,false),centres=path.getSpacedPoints(steps);
    const len=path.getLength(),p=new T.Vector3();
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      const radius=r*(.382+.649*(1-t)+.142*(1-t)**8);
      for(let j=0;j<=count;j++){
        const theta=j/count*TAU,k=wood.xyz.length/3;
        const size=radius*(1+.078*cos(theta*5-t*3)+.086*sin(theta*3+t*7));
        p.copy(centres[i]).addScaledVector(frames.normals[i],size*cos(theta))
          .addScaledVector(frames.binormals[i],size*sin(theta));
        wood.xyz.push(p.x,p.y,p.z);
        wood.uv.push(j/count*TAU*r,t*len);
        if(i&&j)wood.idx.push(k-count-2,k-count-1,k,k-count-2,k,k-1);
      }
    }
    return path;
  }
  function finish(color=0x5f332c){
    geo.wood=surfaceGeometry(wood.xyz,wood.uv,wood.idx);
    put('wood',0,0,0,1,1,1,color,mat.bark);
  }
  return {limb,finish};
}

function createWaterLilies({patch,turned,mat,put,halo,gold}){
  const {sin,cos,PI}=Math,tau=PI*2,metal=mat.metal;
  // Each leaf has a split margin, a shallow funnel and fluted radial veins.
  // Cluster sizes vary with depth, keeping open patches for reflections.
  patch('lotusPad',22,3,(u,v)=>{
    const a=.135+u*(tau-.214),r=v*(.962+.062*sin(5*a)+.044*cos(8*a));
    return [sin(a)*r,.067+.091*v*v+.035*v*sin(7*a),cos(a)*r,u,v];
  });
  patch('reed',4,6,(u,v)=>{
    const d=2*u-1;
    return [d*(.028+.084*sin(PI*v)**.79)*(1.-v**4),v*(1.16-.078*d*d),v*v*.587-.072*d*d,u,v];
  });
  patch('lotusWing',6,7,(u,v)=>{
    const k=u*2-1,width=.339*Math.max(0,sin(PI*v**1.114))**.697;
    return [k*width,v*.973+.076*k*k*sin(PI*v),.079+.56*v*v+.212*sin(PI*v)-.134*k*k*sin(PI*v),u,v];
  });
  turned('seedHead',[[0,0],[.124,.039],[.201,.236],[.156,.269],[.001,.271]],10);
  function blossom(x,y,z,w,lit){
    for(let layer=0;layer<3;layer++){
      const n=[8,7,5][layer];
      const b=[1.,.83,.675][layer]*w;
      for(let j=0;j<n;j++){
        const a=tau*(j+.454*layer)/n,r=.129*w;
        put('lotusWing',x+r*sin(a),y+.14*w*layer,z+r*cos(a),
          b,b*(layer===0?.849:1.12),b,
          lit?layer===0?0x48fdda:0xffd575:layer===0?0xf05966:0xffb9a9,
          lit?mat.paperPetal:mat.petal,a,0,[.689,.214,-.219][layer]);
      }
    }
    put('seedHead',x,y+.375*w,z,.937*w,w,.937*w,lit?gold:0xf9a436,lit?mat.light:metal);
    if(lit){
      put('bead',x,y+.69*w,z,.547*w,.831*w,.547*w,0xffca56,mat.light);
      halo(x,y+.57*w,z,4.77*w,0xff9d32);
    }else{
      for(let j=0;j<9;j++){
        const a=tau*j/9;
        put('bead',x+.183*w*sin(a),y+.689*w,z+.183*w*cos(a),
          .074*w,.205*w,.074*w,0xffb029,mat.petal,a,0,.28);
      }
    }
  }
  return blossom;
}

/* One grove is baked to a single wood batch. Leaf and stone clusters
   are shared, even between trees on opposite banks. */
function buildWatersideGrove(kit,random,trees,leafCount=145){
  const {T,geo,mat,put,lampion,surfaceGeometry}=kit;
  const {sin,cos,sqrt}=Math,TAU=Math.PI*2;
  // Leaves are scattered once into a small branch-sized cluster. The outline
  // is actual geometry, not an alpha card, and works in the water pass too.
  function leaves(){
    const xyz=[],uv=[],idx=[];
    const lobes=[[0,-.853,-.157],[-1,-.275,.135],[-.452,.021,.096],[-.86,.916,-.199],
      [-.247,.491,-.026],[0,1.397,-.32],[.243,.466,.052],[.88,.938,-.185],
      [.484,.087,.092],[1.01,-.266,.156]];
    const bud=[[0,-.87,0],[-.671,0,.11],[0,1.116,-.34],[.671,0,.11]];
    for(let i=0;i<leafCount;i++){
      const angle=random()*TAU,distance=sqrt(random());
      const size=.056+random()*.125,weight=.584+random()*.542;
      const x=cos(angle)*distance,y=(random()-.5)*.679-distance*.331,z=sin(angle)*distance;
      const a=random()*TAU,tilt=1.427*(random()-.48);
      const k=xyz.length/3,leaf=size>.109?lobes:bud;
      for(const [v,u,h] of leaf){
        xyz.push(x+size*(cos(a)*v+sin(a)*u),y+size*(h+u*tilt+v*.398*sin(3*a)),z+size*(-sin(a)*v+cos(a)*u));
        uv.push(weight*(.893+.199*u),.5+y);
      }
      for(let j=2;j<leaf.length;j++)idx.push(k,k+j-1,k+j);
    }
    geo.leaves=surfaceGeometry(xyz,uv,idx);
    geo.rock=new T.DodecahedronGeometry(.5,1);
    const rock=geo.rock.attributes.position;
    for(let i=0;i<rock.count;i++){
      const x=rock.getX(i),y=rock.getY(i),z=rock.getZ(i);
      const r=.91+.177*cos(x*13.74+z*9.37)+.146*sin(y*13.2+z*5.);
      rock.setXYZ(i,r*x,r*y,r*z);
    }
    geo.rock.computeVertexNormals();
  }
  leaves();
  const {limb,finish}=createTreeBranches(kit);
  function maple(x,z,s,lean,y=0){
    const hues=[0xc72724,0xdb3c27,0x8c1931,0xe54b1a,0xac2824,0xfc7130];
    const tree=(u,v,w)=>[x+s*lean*u,y+s*v,z+s*w];
    const branch=(a,b,c,r)=>limb(a,b,c,r*s);
    for(let i=0;i<17;i++){
      const a=i*2.4,r=random()*2.76;
      const u=r*sin(a),v=r*cos(a);
      put('rock',...tree(u,.233,v),s*(1.5+random()*1.9),s*(2.4-.31*r),
        s*(1.55+random()),i%3?0x423344:0x272940,mat.stone,a,random()*.52,random());
    }
    const trunk=branch(tree(0,.7,0),tree(-1.5,3.8,.6),tree(1.66,7.14,-.635),.627);
    const right=branch(trunk.getPoint(.34).toArray(),tree(1.13,3.47,.379),tree(2.88,5.74,1.16),.342);
    const left=branch(trunk.getPoint(.51).toArray(),tree(-.76,5.786,-.131),tree(-2.92,6.623,-.998),.318);
    for(let j=0;j<7;j++){
      const u=cos(j*2.7),v=sin(j*2.7);
      branch(tree(-.376,2.22,.135),tree(.144*u,1.07,v*.68),tree(2.254*u,.624,v*2.18),.264);
    }
    for(let i=0;i<17;i++){
      const a=i*2.394,d=1.1+random()*3.81;
      const ux=d*sin(a),uy=9.88-d*.915+random(),uz=d*cos(a)*.72;
      const fork=ux< -1.6?left:ux>1.41&&uz>-.52?right:trunk;
      const t=.568+.414*(.5+.5*sin(i*11.22+.5));
      const start=fork.getPoint(t).toArray();
      const elbow=tree(ux*.76,uy-1.88,uz*.55),tip=tree(ux,uy-.19,uz);
      branch(start,elbow,tip,.177-(t-.568)*.122);
      for(let j=0;j<5;j++){
        const b=j*2.4+i;
        const U=ux+cos(b)*1.295,V=uy+random()*1.74-.65,W=uz+sin(b)*1.249;
        const end=tree(U,V,W);
        branch(tip,tree((U+ux)/2,uy+.19,(uz+W)/2),end,.055);
        const w=s*(.846+random()*.963);
        const color=hues[Math.floor(random()*hues.length)];
        put('leaves',...end,w,w*.701,w*.856,color,mat.leaf,b,(random()-.5)*.345);
      }
      if(i%5===0){
        const [X,Y,Z]=tip;
        lampion(X,Y-1.446*s,Z,.507*s,i===5,1.27*s);
      }
    }
    for(let i=0;i<9;i++){
      const a=i*.707;
      put('leaves',...tree(2.13*cos(a),1.08,2.06*sin(a)),s*1.2,s*1.16,s*1.35,
        i%2?0x315355:0x196260,mat.leaf,a);
    }
  }
  for(const tree of trees)maple(...tree);
  finish();
}
