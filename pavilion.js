/* Local metres, water at y=0. The public facade and the stage face +Z.
   Only generated while the waterside view is active. */
function createPavilion(T,scene){
  const {sin,cos,PI,abs,hypot,sqrt}=Math, TAU=2*PI;
  function sequence(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  const random=sequence(19271);
  const optics=pavilionOptics(T);
  const bridgeBays=18,bridgeLights=[];
  const crossing=t=>[12.147+32.4*t,1.36+1.9*sin(t*PI)**2];
  // Reflect the same row across the two sides of the lake in the shader.
  for(let i=1;i<bridgeBays;i+=3){
    const [x,y]=crossing(i/bridgeBays);
    bridgeLights.push(new T.Vector3(x,y+2.519,2.15));
  }
  const {solid,sheet,water,mirror,textures,registerLamp}=watersideMaterials(T,scene,optics,bridgeLights);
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
  const surface=shape=>sheets.has(shape)?sheet:solid;
  const {put,box,beam,halo,finish}=createBatches(T,scene,geo,surface,createGlowMaterial(T,.145),true);
  const sides=[-1,1];
  const mat={timber:0,light:1,metal:2,tile:3,silk:4,paper:5,stone:6,sign:7,leaf:8,farWindow:9,
    plume:10,crystal:11,endTile:12,column:13,frieze:14,pearl:15,scale:16,fin:17,damask:18,
    facet:19,relief:20,brocade:21,paperPetal:22,flame:23,bark:24};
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
  function surfaceGeometry(xyz,uv,idx){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    return g;
  }
  // Surface patches have metre-based UVs for the overlapping ceramic rows.
  function patch(name,cols,rows,point,bothFaces=true) {
    const xyz=[],uv=[],idx=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [x,y,z,u,v]=point(i/cols,j/rows);
      xyz.push(x,y,z);uv.push(u,v);
      const k=j*(cols+1)+i;
      if(i&&j)idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
    }
    geo[name]=surfaceGeometry(xyz,uv,idx);
    if(bothFaces)sheets.add(name);
  }

  // Radial ribs give the fabric lanterns their lobed profile. Separate turned
  // lips, suspension eyes, clappers and silk drops silhouette against the sky.
  patch('shade',40,10,(u,t)=>{
    const a=u*TAU,b=2*t-1;
    const r=(.237+.239*(1-b*b)**.75)*(1+.013*cos(20*a));
    return [-sin(a)*r,b*.54,cos(a)*r,u,t];
  },false);
  turned('chime',[[.035,-.34],[.1,-.368],[.132,-.414],[.138,-.533],[.155,-.577],
    [.219,-.639],[.221,-.663],[.208,-.687],[.181,-.679],[.129,-.594],[.101,-.48],[.034,-.387]].reverse(),24);
  turned('silkKnot',[[.046,0],[.071,.036],[.065,.055],[.047,.069],[.051,.099],
    [.061,.124],[.092,.431],[.085,.453],[0,.421]],12);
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
    put('silkKnot',x,y-.828*s,z,s,s,s,vermilion,mat.timber,0,0,PI);
    pole(x,y-.926*s,z,.061*s,.043*s,gold,mat.metal);
    for(let j=-2;j<=2;j++)pole(x+j*.033*s,y-1.154*s,z,.011*s,(.31+.036*cos(j*4))*s,red);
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


  function quatrefoil(){
    const flower=new T.Shape(),hole=new T.Path();
    for(let i=0;i<=36;i++){
      const a=i*TAU/36,r=.369+.125*cos(4*a),inner=r-.066;
      const op=i?'lineTo':'moveTo';
      flower[op](r*sin(a),r*cos(a));
      hole[op](-inner*sin(a),inner*cos(a));
    }
    flower.holes.push(hole);
    geo.quatrefoil=new T.ExtrudeGeometry(flower,{depth:1,bevelEnabled:false});
  }
  quatrefoil();
  // A bay is built in its own horizontal frame. The inset paper and raised
  // lattice are separate so that the mullions have depth in the arcade view.
  function windowBay(x,z,base,w,h,angle,lit,variant,postRow){
    const arcade=angle===0&&base<2;
    const capture=arcade&&x===w/2?optics.lattice.beginBay(z+.089,base,w,h,postRow,postRadius):null;
    const pane=(u,y,d,width,height,depth,c,k=0,twist=0)=>{
      capture?.(u,y,width,height,twist,k===mat.paper);
      const member=arcade&&(k===mat.timber||k===mat.metal)?joinery:box;
      member(x+cos(angle)*u+sin(angle)*d,base+y,z-sin(angle)*u+cos(angle)*d,
        width,height,depth,c,k,angle,twist);
    };
    const pitch=w/4;
    const sill=h*.29, crown=h*.85, glass=crown-sill, mid=(crown+sill)*.5;
    pane(0,h/2,-.12,w,h,.22,wine);
    for(let j=0;j<4;j++){
      const u=(j-1.5)*pitch;
      const tint=[0xffb35a,0xf78a39,0xe28035,0xffc366,0xffad4a][(j+variant)%5];
      pane(u,mid,.002,pitch-.06,glass,.042,lit?tint:jade,lit?mat.paper:0);
      pane(u,h*.913,.005,pitch-.08,.098*h,.036,lit?0xff9737:pine,lit?mat.paper:0);
      for(const side of sides){
        pane(u+side*pitch*.43,mid,.037,.037,glass,.046,dark);
        pane(u+side*pitch*.24,mid,.05,.031,glass,.052,lacquer);
        pane(u+side*pitch*.277,mid,.047,.017,glass,.038,bronze,mat.metal);
        pane(u+side*pitch*.22,h*.913,.044,.056,.11*h,.053,wine);
        for(const t of [.34,.41])pane(u,mid+side*t*glass,.063,pitch,.034,.045,lacquer);
      }
      pane(u,mid,.058,.04,.506*glass,.049,lacquer);
      for(const vy of [-1,0,1]){
        pane(u,mid+vy*.242*glass,.085,pitch*.359,pitch*.359,.041,lacquer,0,PI/4);
        pane(u,mid+vy*.242*glass,.11,pitch*.25,pitch*.25,.034,
          vy===0?bronze:tint,vy===0?mat.metal:mat.paper,PI/4);
      }
      if(arcade){
        const X=x+u,Y=base+mid,Z=z+.137;
        put('boss',X,Y,Z,.197,.197,1,brass,mat.endTile);
        put('bead',X,Y,Z+.009,.068,.068,.049,turquoise,mat.metal);
        for(const s of sides){
          const y=Y+s*.242*glass;
          put('quatrefoil',X,y,Z-.011,.319,.319,.014,bronze,mat.metal);
          for(const d of sides){
            const a=s*PI/4;
            pane(u+d*.297*pitch,mid+s*.362*glass,.103,.161,.022,.041,brass,2,d*a);
            put('bead',X+d*.24*pitch,Y+s*.41*glass,Z-.032,.056,.056,.041,brass,2);
          }
        }
      }
      pane(u,sill*.49,.012,pitch*.88,sill*.78,.092,red);
      pane(u,sill*.49,.066,pitch*.72,sill*.67,.025,bronze,mat.metal);
      pane(u,sill*.49,.089,pitch*.67,sill*.64,.034,lacquer,mat.frieze);
      pane(u,sill*.49,.121,.214,.214,.055,brass,mat.metal,PI/4);
      pane(u,sill*.49,.155,.148,.148,.03,jade,0,PI/4);
      pane(u-pitch/2,h*.5,.059,.079,h,.141,lacquer);
    }
    for(const y of [.09,sill,crown,h-.09]){
      pane(0,y,.084,w,.119,.2,red);
      pane(0,y-.053,.185,w,.023,.028,brass,mat.metal);
      if(arcade){
        pane(0,y+.071,.123,w,.073,.111,lacquer);
        pane(0,y+.105,.171,w,.015,.038,bronze,mat.metal);
      }
    }
    for(const s of sides)pane(s*w*.5,h/2,.034,.196,h,.301,lacquer);
  }

  // A swag pulled tight at both posts, with three ridges following the hem.
  patch('valance',44,28,(u,v)=>{
    const span=sin(PI*u),sag=Math.pow(Math.max(0,span),.77);
    const fold=sin(6.1*PI*v+.84*span+.43*sin(6.*PI*u));
    return [(u-.5)*3.53,-(.23+.574*sag)*(1.-v)-.085*sag,
      (.083+.046*sag)*fold+.147*sag+.026*sin(9*PI*u),u,v];
  });
  function valance(x,y,z,scale){
    put('valance',x,y,z,1,scale,scale,0x9f1120,mat.brocade);
    const u=x+Math.sign(x)*1.75;
    put('boss',u,y-.179,z+.149,.303,.303,1,bronze,mat.endTile);
    put('bead',u,y-.179,z+.151,.124,.128,.119,turquoise,mat.pearl);
    put('silkKnot',u,y-.299,z+.141,.84,1.24,.84,vermilion,mat.timber,0,0,PI);
    pole(u,y-.408,z+.141,.059,.043,gold,mat.metal);
  }
  function hall(upper){
    const floor=upper?7.62:1.36;
    const span=upper?2:3,z=upper?4.24:5.05;
    const rear=upper?2.74:3.31;
    const w=3.5*span, bx=w+(upper?1.66:1.57),bz=z+(upper?1.15:2.06);
    const top=upper?10.81:5.08, h=top-floor;
    const eave=upper?11.88:6.23,scale=upper?.84:1;
    const band=(y,width,depth,height,c,k=0)=>box(0,y,0,width,height,depth,c,k);
    if(upper){
      band(floor-.68,2*w+.52,2*z+.42,1.17,wine);
      band(floor-.334,2*bx-.27,2*bz-.17,.4,red);
      band(floor-.205,2*bx+.11,2*bz+.11,.092,brass,mat.metal);
      band(floor-.093,2*bx,2*bz,.186,lacquer);
    }
    // Ceiling and recessed wood cores.
    band(top+h*.08,2*w+.64,2*z+.56,.39,wine);
    band(eave-.562,2*w-.12,2*z-.1,.86,dark);
    band(floor+h*.52,2*w-.2,2*rear-.23,h*1.08,dark);
    if(!upper){
      // A shallow coffer over every pair of casements. The rosette sits on
      // the underside of the ceiling where it can be inspected from below.
      for(let i=-6;i<6;i++){
        const x=1.75*i+.875,y=top+.084,Z=4.198;
        joinery(x-.875,y-.04,Z,.108,.142,1.667,lacquer);
        joinery(x-.875,y-.108,Z,.072,.027,1.667,bronze,2);
        box(x,y,Z,1.617,.052,1.436,0x204049,mat.frieze);
        put('boss',x,y-.037,Z,1.016,1.016,1,brass,mat.endTile,0,0,PI/2);
        put('bead',x,y-.056,Z,.154,.084,.154,brass,2);
      }
      joinery(0,top,4.897,2*w,.13,.166,lacquer);
      joinery(0,top-.058,4.897,2*w,.041,.193,brass,2);
      for(const z of [3.625,4.781,4.853]){
        joinery(0,floor+.003,z,2*w,.009,.023,bronze,2);
      }
    }
    for(const sign of sides){
      const angle=sign===1?0:PI;
      for(let j=-span;j<span;j++){
        windowBay(3.5*(j+.5),sign*rear,floor,3.5,h,angle,true,j+span+(upper?0:2),z);
        if(sign===1&&abs(j+.5)>1)valance(3.5*(j+.5),top-.156,z+.335,scale);
      }
      windowBay(w*sign,-rear*.5,floor,rear,h,sign*PI/2,true,4);
      windowBay(w*sign,rear*.5,floor,rear,h,sign*PI/2,true,2);
      for(let j=-span;j<=span;j++){
        const x=3.5*j;
        if(j===0&&!upper&&sign===1)continue;
        post(x,sign*z,floor,h+.07,scale);
        bracket(x,sign*z,top,angle,scale);
        if(j!==0){
          const s=upper?.647:.81;
          lampion(x,upper?10.25:4.57,sign*(upper?5.34:6.601),s,
            (j+span)%2===1,upper?.73:.88);
        }
      }
      for(const [offset,height,extra,depth,c,k] of [
        [-.175,.287,.6,.354,0x173e46,mat.frieze],[-.335,.047,.63,.362,brass,2],
        [.073,.164,.72,.395,jade,0],[.295,.347,.48,.45,lacquer,mat.frieze],[.457,.097,.51,.466,brass,2],
        [.82,.161,1.71,.333,jade,0],[1.013,.118,1.94,.463,red,0]
      ]){
        const out=Math.max(0,offset-.28)*1.45*scale;
        box(0,top+offset*scale,sign*(z+out),2*w+extra*scale,height*scale,depth,c,k);
        box(sign*(w+out),top+offset*scale,0,depth,height*scale,2*z+extra*scale,c,k);
      }
      for(const side of sides)bracket(sign*w,side*z,top,sign*PI/2,scale);
      for(let j=-1;j<=1;j++){
        post(sign*w,j*z/2,floor,h+.07,scale);
        bracket(sign*w,j*z/2,top,sign*PI/2,scale);
        lampion(sign*(w+1.27*scale),top-.56,j*z/2,.644*scale,j===0,.72);
      }
      if(upper){
        balustrade(0,floor,sign*(bz-.21),2*bx-.38,angle,.82);
        balustrade(sign*(bx-.22),floor,0,2*bz-.4,sign*PI/2,.82);
      }
    }
  }

  // The lower eave opens out into a curved portico over a radial gilded canopy.
  function portico(){
    const curve=(u,t)=>{
      const a=abs(u);
      const y=6.094+1.81*Math.pow(.5+.5*cos(a*PI),1.14)+.194*Math.pow(a,6);
      return [u*4.95,y+.39*(1-t)-.273*sin(t*PI),4.56+t*3.86,u*19.5,t*11.8];
    };
    patch('canopy',54,10,(u,t)=>curve(2*u-1,t));
    put('canopy',0,0,0,1,1,1,tiles,mat.tile);
    put('canopy',0,-.224,0,1,1,1,red);
    for(const [lift,out,r,c,k] of [[0,.05,.14,pine,0],[-.22,.067,.15,red,0],
      [-.36,.07,.049,brass,2],[-.438,.02,.04,jade,0],[.145,.061,.025,gold,1]]){
      line(t=>{const [x,y,z]=curve(t*2-1,1);return [x,y+lift,z+out]},38,r,c,k);
    }
    // A shaped tympanum covers the ends of the lower roof and bridges
    // the gap to the arch. Follow both curves so the painted fascia fits.
    const arch=u=>5.128+1.012*(1.-u*u);
    patch('spandrel',56,6,(v,t)=>{
      const f=2*v-1,x=3.52*f,y=arch(f);
      const high=curve(x/4.95,1)[1]-.166;
      return [x,y+(high-y)*t,8.017+.281*t,v*5.,t];
    });
    put('spandrel',0,0,0,1,1,1,0x164345,mat.relief);
    for(const [lift,r,z,c,k] of [[-.111,.182,7.929,lacquer,0],[.005,.128,8.084,red,0],
      [.125,.038,8.162,brass,2],[-.108,.045,8.156,brass,2],[-.215,.028,8.055,bronze,2]]){
      line(t=>[7.04*t-3.52,arch(2*t-1)+lift,z],48,r,c,k);
    }
    for(const side of sides){
      const leg=side*3.52;
      line(t=>[leg*(1-t),arch(1-t),7.713],21,.183,lacquer);
      line(t=>[leg*(1-t),arch(1-t)-.158,7.764],21,.04,brass,2);
      // Carry the spring of the arch back to the columns of the lower hall.
      box(leg,5.116,6.661,.386,.335,3.374,red);
      box(leg,4.946,6.683,.392,.058,3.387,brass,mat.metal);
      box(leg,5.331,8.009,.531,.228,.691,jade,mat.frieze);
      box(leg,5.735,7.998,.347,.695,.421,lacquer);
      box(leg,5.929,7.991,.638,.118,.702,bronze,mat.metal);
      line(t=>[leg,4.17+.755*(1-(1-t)**3),5.171+t*2.708],16,.111,red);
      for(let i=0;i<2;i++){
        const u=.204+i*.402,x=side*3.52*u;
        const bottom=arch(u)+.045;
        const end=curve(x/4.95,1)[1]-.369;
        roundBeam([x,bottom,8.108],[x,end,8.368],.029,brass,mat.metal);
        const X=side*3.52*(u+.194),Y=arch(u+.194)+.431;
        put('pole',X,Y,8.221,.35,.08,.35,pine,0,0,0,PI/2);
        put('boss',X,Y,8.267,.346,.346,1,bronze,mat.endTile);
      }
      for(let i=0;i<10;i++){
        const u=(i+.5)/10;
        put('bead',side*3.52*u,arch(u)-.116,8.202,.052,.053,.046,brass,mat.metal);
      }
      line(t=>[side*(t*.93),7.84+.365*t*t,8.24],10,t=>.102*(1.2-t),brass,2);
      pendant(side*4.845,5.97,8.43,.942);
    }
    // Pierced medallion at the crest.
    put('ring',0,7.712,8.573,1.048,1.048,1,gold,mat.metal);
    put('drum',0,7.712,8.59,1.025,.164,1.025,pine,0,0,0,PI/2);
    put('boss',0,7.712,8.675,1.003,1.003,1,brass,mat.endTile);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      put('shield',.268*sin(a),7.712+.268*cos(a),8.69,.067,.247,.087,brass,2,0,-a);
    }
    orb(0,7.712,8.704,.139,lamp,mat.light);
    halo(0,7.712,8.83,1.8);
    // Radial lotus lamps with an actual scalloped wire cage.
    patch('shadeDome',96,15,(u,t)=>{
      const a=u*TAU,r=sin(t*PI/2)*(1.-.026*cos(a*16.));
      return [1.747*sin(a)*r,5.486-.6*cos(t*PI/2)+.05*(1.-cos(a*16.))*r,6.911+1.371*cos(a)*r,u,t];
    });
    put('shadeDome',0,0,0,1,1,1,0xffa543,mat.silk);
    for(let i=0;i<16;i++){
      const a=i*TAU/16;
      line(t=>[sin(a)*1.711*sin(t*PI/2),5.465-.595*cos(t*PI/2),6.911+cos(a)*1.349*sin(t*PI/2)],12,.023,bronze,2);
      if(i%2===0){
        const x=sin(a)*1.678,z=6.911+cos(a)*1.298;
        pendant(x,5.387,z,.266);
        pole(x,5.704,z,.019,.659,brass,mat.metal);
      }
    }
    put('ring',0,5.479,6.911,3.513,2.786,4.1,brass,2,0,0,PI/2);
    pole(0,4.94,6.911,.424,.083,gold,mat.metal);
    pendant(0,4.914,6.911,.619); halo(0,5.11,7.913,6.68,0xff721a);
  }
  function plaque(){
    for(const sign of sides){
      const y=9.936,z=sign*4.765;
      box(0,y,z,3.896,1.238,.19,bronze,mat.metal);
      box(0,y,z+.092*sign,3.782,1.153,.088,wine);
      put('panel',0,y,z+.142*sign,3.67,1.034,1,0xffffff,mat.sign,sign===1?0:PI);
      for(const s of sides){
        pole(s*1.48,y+.796,z,.03,.45,brass,mat.metal);
        pendant(s*1.833,y-.59,z,.518);
      }
    }
  }
  function foundation(){
    for(const [y,h,w,d,c,k] of [
      [.366,.928,23.79,13.56,basalt,6],[.914,.172,24.06,13.87,stone,6],
      [1.046,.097,24.26,14.14,bronze,2],[1.141,.114,24.434,14.39,lacquer,0],
      [1.224,.064,24.541,14.467,brass,2],[1.301,.117,24.483,14.44,0x854432,0]
    ])box(0,y,0,w,h,d,c,k);
    for(const s of sides){
      for(let i=-7;i<=7;i++)box(1.57*i,.465,6.79*s,1.54,.577,.09,stone,6);
      for(let i=-4;i<=4;i++)box(11.917*s,.465,1.48*i,.09,.577,1.45,stone,6);
      balustrade(s*9.042,1.36,6.93,5.86,0,.911);
      for(const direction of sides)balustrade(11.97*s,1.36,direction*4.578,4.65,PI/2,.911);
      for(const d of sides){
        const x=s*11.979,z=d*6.934;
        pole(x,2,z,.162,1.326,wine);
        pole(x,2.591,z,.25,.098,brass,2);
        lampion(x,2.971,z,.54,true,.15);
        put('cap',x,3.393,z,.924,.24,.924,pine);
        pole(x,3.569,z,.066,.166,brass,mat.metal);
      }
    }
    balustrade(0,1.36,-6.923,23.94,0,.911);
  }
  foundation();
  hall(false);
  roof('lower',6.23,26.5,15.8,2.02,1.46);
  hall(true);
  roof('upper',11.88,21.6,13.7,3.7,1.72);
  portico();
  plaque();


  // A pair of folding screens. Each rib carries a convex silk leaf and
  // a pair of inlaid teardrops. The fan normals angle towards the stage.
  function screens(){
    // A teardrop in its own gold setting, offset from the silk.
    patch('drop',16,8,(u,t)=>{
      const r=.525*sqrt(1-(2*t-1)**2)*(.314+1.082*t);
      return [-r*sin(u*TAU),t-.5,r*cos(u*TAU),u,t];
    },false);
    patch('plume',8,17,(v,q)=>{
      const t=1-(1-q)**2;
      const u=2*v-1;
      const w=(.061+.405*t)*sqrt(1-Math.pow(t,14));
      return [w*u,t,.079*(1-u*u)*t+.079*t*t,v,t];
    });
    for(const side of sides){
      const angle=-side*.292,c=cos(angle),s=sin(angle),X=side*3.082,Y=1.889,Z=8.63;
      const at=(u,y,d)=>[X+c*u+s*d,Y+y,Z-s*u+c*d];
      const add=(kind,a,r,d,w,h,b,tint,k)=>put(kind,...at(sin(a)*r,cos(a)*r,d),w,h,b,tint,k,angle,-a);
      for(let j=0;j<=12;j++){
        const a=side*(-.425+1.97*j/12);
        const reach=3.884+.462*sin(PI*j/12)-.614*Math.pow(j/12,4);
        const lift=.068*(j%2);
        add('plume',a,0,lift,.96,reach,1,0xb02719,mat.plume);
        add('plume',a,0,lift+.165,.641,reach*.699,.76,0x276264,mat.plume);
        add('plume',a,0,lift+.28,.459,reach*.488,.61,0x541b20,mat.plume);
        for(const [q,offset,w] of [[.87,.197,.187],[.603,.319,.13],[.419,.401,.081]]){
          add('drop',a,reach*q-w*.21,lift+offset,w*2.19,w*3.69,.146,brass,mat.metal);
          add('drop',a,reach*q-w*.174,lift+offset+.045,w*1.94,w*3.09,.123,
            q>.8?0x18334e:0x521f21,mat.timber);
          add('drop',a,reach*q-w*.067,lift+offset+.083,w*1.425,w*2.338,.135,
            q>.8?0xabecdd:q>.47?0xffbf57:0xffeda9,mat.pearl);
          add('bead',a,reach*q-w*1.936,lift+offset+.056,w*.491,w*.523,.063,brass,mat.metal);
        }
        roundBeam(at(0,0,.393),at(sin(a)*reach*.391,cos(a)*reach*.391,lift+.433),.023,gold,1);
        add('bead',a,reach+.033,lift+.134,.104,.127,.105,gold,2);
        // Separate battens, straps and fasteners on the walkway side.
        const rib=(q,d)=>at(sin(a)*reach*q,cos(a)*reach*q,lift+d);
        roundBeam(rib(.07,-.102),rib(.961,.014),.035,lacquer);
        roundBeam(rib(.07,-.14),rib(.961,-.027),.011,brass,mat.metal);
        for(const q of [.434,.726,.941]){
          add('shield',a,reach*q,lift-.145+.118*q,.113,.246,.055,bronze,mat.metal);
          add('bead',a,reach*q,lift-.172+.118*q,.077,.077,.064,lamp,mat.light);
        }
      }
      for(const [r,d,k,color] of [[.74,.465,2,bronze],[.67,.491,0,wine],
        [.629,.514,2,brass],[.59,.53,0,pine],[.5,.55,2,jade]]){
        put('drum',...at(0,0,d),r*2,.22,r*2,color,k,angle,0,PI/2);
      }
      put('boss',...at(0,0,.672),1.144,1.144,1,brass,mat.endTile,angle);
      for(let j=0;j<9;j++){
        const a=PI*(j/8-.5);
        add('drop',a,.353,.687,.072,.219,.069,turquoise,mat.pearl);
      }
      orb(...at(0,0,.76),.185,lamp,1);
      halo(...at(0,.293,.856),2.6,0xff8133);
      for(const [r,d,c,k] of [[.655,-.203,bronze,2],[.568,-.292,jade,0],
        [.436,-.336,brass,2],[.382,-.372,wine,0],[.166,-.423,gold,1]]){
        put('drum',...at(0,0,d),r*2,.122,r*2,c,k,angle,0,PI/2);
      }
      for(let j=0;j<11;j++)add('shield',PI*(j/10-.5),.309,-.446,.077,.134,.058,brass,2);
      for(const [y,w,h,d,c,k] of [[1.686,1.35,.082,1.611,bronze,2],
        [1.752,1.24,.089,1.57,lacquer,0],[1.827,1.18,.055,1.499,brass,2]]){
        box(...at(0,y-Y,.119),w,h,d,c,k,angle);
      }
    }
  }

  function stage(){
    const z=10.92;
    for(const [y,r,h,c,k] of [
      [.239,6.29,.797,basalt,6],[.521,6.47,.146,bronze,2],[.72,6.42,.316,lacquer,0],
      [.977,6.55,.213,jade,0],[1.076,6.62,.06,brass,2],[1.20,6.59,.193,wine,0],
      [1.296,6.671,.049,brass,2],[1.358,6.64,.075,0x573026,mat.damask],[1.424,5.66,.061,bronze,2],
      [1.506,5.567,.112,0x591e1c,mat.damask],[1.586,4.937,.064,brass,2],[1.632,4.835,.048,lacquer,0]
    ])disk(0,y,z,r,h,c,k);
    for(let i=-22;i<=22;i++){
      const a=i*.081;
      const x=6.551*sin(a),Z=z+6.551*cos(a);
      box(x,.803,Z,.318,.318,.05,bronze,2,a,PI/4);
      box(x+.039*sin(a),.803,Z+.039*cos(a),.222,.222,.069,jade,0,a,PI/4);
      put('bead',x+.078*sin(a),.803,Z+.078*cos(a),.097,.092,.076,gold,1,a);
      if(i%4===0)halo(x+.138*sin(a),.78,Z+.138*cos(a),1.29,0xff6222);
    }
    for(const r of [1.812,1.968,2.71,4.28,4.416,4.776,5.33,6.29]){
      const y=r<4.8?1.656:r<5.5?1.562:1.395;
      put('fine',0,y,z,2*r,2*r,2.9,brass,2,0,0,PI/2);
    }
    for(let i=0;i<32;i++){
      const a=TAU*i/32;
      put('shield',sin(a)*3.59,1.66,z+cos(a)*3.59,.421,.021,1.346,brass,mat.metal,a);
      put('shield',sin(a)*3.59,1.671,z+cos(a)*3.59,.287,.021,1.103,jade,0,a);
      box(sin(a)*2.338,1.667,z+cos(a)*2.338,.193,.018,.193,gold,1,a+PI/4);
    }
    for(const side of sides){
      for(let j=0;j<3;j++){
        const a=side*(.946+.259*j);
        balustrade(6.341*sin(a),1.395,z+6.341*cos(a),1.647,a,.76);
      }
      lampion(side*4.722,2.369,z+4.461,.444,true,.14);
      pole(side*4.722,1.791,z+4.461,.09,.851,bronze,2);
    }
  }

  function lotus(){
    // A cut-glass blossom cradled in three graduated metal rings.
    const z=11.185;
    function petal(v,t){
      const u=2*v-1,s=sin(PI*t)**.747;
      return [.379*u*s,.736*t*t+.201*s*u*u-.093*s,
        t-.202*s+.099*s*(1.-u*u)+.047*sin(TAU*t),v,t];
    }
    patch('petal',14,18,petal);
    for(const [r,y,h,c,k] of [
      [1.241,1.694,.078,brass,2],[1.16,1.78,.104,pine,0],[1.073,1.861,.066,lamp,1],
      [.928,1.979,.20,jade,0],[.94,2.093,.043,brass,2],[.75,2.166,.116,bronze,2],
      [.663,2.226,.044,lamp,1],[.528,2.266,.047,brass,2]
    ])disk(0,y,z,r,h,c,k);
    for(let j=0;j<24;j++){
      const a=j*TAU/24;
      put('drop',.942*sin(a),1.977,z+.942*cos(a),.193,.257,.122,brass,2,a);
      put('drop',.974*sin(a),1.982,z+.974*cos(a),.111,.162,.096,turquoise,mat.pearl,a);
    }
    for(let k=0;k<3;k++){
      const count=12-2*k;
      for(let j=0;j<count;j++){
        const a=(j+.5*k)*TAU/count;
        const h=.726+.569*k,d=1.375-.331*k;
        put('petal',0,2.243,z,1-.13*k,h,d,[0x138989,0x32c5da,0xa7e5f0][k],mat.crystal,a);
        for(const side of sides)line(t=>{
          const [X,Y,Z]=petal((side+1)/2,t),u=X*(1-.13*k),v=Z*d;
          return [cos(a)*u+sin(a)*v,2.243+h*Y,z+cos(a)*v-sin(a)*u];
        },14,.014,brass,2);
      }
    }
    const y=3.242;
    for(const [a,b,r] of [[.048,.03,1.842],[-.624,.643,1.692],[.782,-.56,1.537]]){
      put('fine',0,y,z-.518,2*r,2*r,5.4,brass,mat.metal,a,0,b);
      for(let i=0;i<12;i++){
        const t=i*TAU/12;
        const X=sin(t)*cos(a)+cos(t)*sin(b)*sin(a),Z=-sin(t)*sin(a)+cos(t)*sin(b)*cos(a);
        const x=X*r,Y=y+cos(t)*cos(b)*r,D=z-.518+Z*r;
        if(i%3===0){
          put('ring',x,Y,D,.206,.206,.86,brass,mat.metal,a,0,b);
          put('shield',x,Y,D,.114,.246,.091,lamp,mat.facet,a,-t,b);
        }else orb(x,Y,D,.036,lamp,1);
        if(i%3===0)halo(x,Y,D,.657,0xff8126);
      }
    }
    put('shield',0,y+.162,z,.627,1.412,.627,0x87f7ff,mat.facet);
    put('shield',0,y+.181,z,.496,1.694,.496,lamp,mat.facet,.794);
    halo(0,y+.162,z+.377,2.71,0x61dfed);halo(0,2.549,z+.29,3.017,0x19aed4);
    for(let j=0;j<67;j++){
      const a=j*.76,y=2.44+random()*2.31,r=.4+random()*.924;
      const x=sin(a)*r,d=z+cos(a)*r;
      put('bead',x,y,d,.023,.058,.023,lamp,mat.light);
      halo(x,y,d,.211,0xffca4a);
    }
  }
  stage();
  screens();
  lotus();


  // Flared octagonal lamp caps, bronze cornices and a finial on each bridge.
  turned('lanternHip',[[0,-.031],[.274,-.044],[.474,-.061],[.513,-.019],[.47,.018],
    [.302,.083],[.163,.171],[.096,.283],[.054,.307]],8);
  turned('lanternEave',[[.458,-.063],[.513,-.05],[.527,-.021],[.512,-.003]],8);
  function bridgeLamp(x,y,z){
    pole(x,y-.979,z,.094,1.16,bronze,2);
    pole(x,y-.519,z,.203,.124,wine);
    pole(x,y-.463,z,.256,.041,brass,2);
    joinery(x,y-.423,z,.693,.074,.693,bronze,2);
    box(x,y,z,.489,.826,.489,0xffa450,mat.paper);
    for(const a of sides){
      for(const b of sides)box(x+a*.248,y,z+b*.248,.047,.861,.047,lacquer);
      joinery(x,y+a*.339,z,.583,.031,.583,brass,2);
      joinery(x,y+a*.372,z,.603,.043,.603,wine);
    }
    put('lanternHip',x,y+.439,z,1,1,1,0x285365,mat.metal,PI/8);
    put('lanternEave',x,y+.439,z,1,1,1,brass,2,PI/8);
    pole(x,y+.727,z,.11,.048,brass,2);
    put('drop',x,y+.821,z,.155,.227,.155,brass,2,0,0,PI);
    halo(x,y,z,4.62,0xff6323);
  }
  // The side landings connect the pavilion to two arched footbridges.
  function bridge(side){
    for(let i=0;i<bridgeBays;i++){
      const [a,h]=crossing(i/bridgeBays),[b,h2]=crossing((i+1)/bridgeBays);
      const x=side*a,x2=side*b;
      const y=(h+h2)*.5,angle=Math.atan((h2-h)/(x2-x));
      const w=hypot(x2-x,h2-h);
      box((x+x2)*.5,y-.146,0,w+.033,.294,4.48,0x7e412c,0,0,angle);
      for(const s of sides){
        const z=s*2.15;
        box((x+x2)*.5,y-.374,z,w+.05,.227,.293,red,0,0,angle);
        box((x+x2)*.5,y-.167,z,w+.05,.06,.296,brass,mat.metal,0,angle);
        for(const [H,r,c,k] of [[.287,.105,red,0],[.892,.095,lacquer,0],[1,.042,brass,2]]){
          beam(x,h+H,z,x2,h2+H,z,r,c,k);
        }
        box(x,h+.506,z,.141,1.117,.141,red);
        put('cap',x,h+1.093,z,.273,.175,.273,brass,2);
        for(const q of [.3,.5,.7])box(x+(x2-x)*q,h+(h2-h)*q+.58,z,.057,.628,.057,bronze,2);
        if(i%3===0){
          pole(x,(h-.3)/2,z*.896,.31,h+.04,basalt,6);
          pole(x,h-.64,z*.896,.44,.327,stone,6);
          pole(x,h-.825,z*.896,.461,.065,bronze,2);
          pole(x,.125,z*.896,.408,.249,basalt,6);
          for(const d of sides)beam(x,h-1.19,z*.894,x+d*1.46,h-.27,z*.894,.201,lacquer);
        }
      }
    }
    for(const {x,y,z} of bridgeLights)for(const s of sides)bridgeLamp(side*x,y,s*z);
    box(side*52.25,.489,0,15.787,1.747,19.623,basalt,6);
    box(side*52.25,1.311,0,16,.099,19.694,stone,6);
    balustrade(side*44.71,1.36,6.1,7.6,PI/2);
    balustrade(side*44.71,1.36,-6.1,7.6,PI/2);
  }
  for(const side of sides)bridge(side);

  // Low-detail, four-sided roofs are shared by the entire skyline. Every
  // storey has an actual silhouette, even seen in profile from the arcade.
  function waterfront(){
    patch('distantRoof',8,4,(v,t)=>{
      const x=(2*v-1)*t, y=1.55*(1-t)**1.68+.425*x**4;
      return [x,y,t,v,t];
    });
    function tower(x,z,r,base,floors,angle,lit){
      const at=(v,d,a)=>[x+cos(a)*v+sin(a)*d,z-sin(a)*v+cos(a)*d];
      const b=(y,w,h,c,k=0)=>box(x,y,z,w,h,w,c,k,angle);
      const height=r*.739;
      if(base>1.4){
        b(base*.5,1.16*r,base,0x4e3548);
        b(base-.33,1.786*r,.766,bronze,2);
        b(base*.5,.854*r,base,basalt,6);
        for(let j=0;j<4;j++){
          const a=angle+j*PI/2;
          for(const s of sides){
            const [X,Z]=at(.46*s*r,.586*r,a);
            box(X,base*.51,Z,.148,base*.918,.151,lit?0xf59339:0x9d4a2d,1,a);
            const [xx,zz]=at(.703*s*r,.791*r,a);
            beam(X,base*.37,Z,xx,base,zz,r*.09,0x4a2f42);
          }
        }
      }
      for(let n=0;n<floors;n++){
        const w=r*(1-n*.071),y=base+height*n;
        const warm=lit&&random()<.82;
        b(y+height*.463,w*1.36,height*.967,0x432338);
        b(y+.101,w*1.67,.212,0xa94b26);
        b(y+height*.902,w*1.662,height*.176,0x602438);
        for(let j=0;j<4;j++){
          const a=angle+j*PI/2;
          const [X,Z]=at(0,.683*w,a);
          box(X,y+height*.5,Z,1.281*w,height*.468,.061,warm?0xffab55:0x903829,mat.farWindow,a);
          const lift=w*(n===floors-1?.381:.249);
          put('distantRoof',x,y+height,z,w,lift,w,0x19293d,0,a);
          const [cx,cz]=at(.699*w,.699*w,a);
          box(cx,y+height*.49,cz,.056*w,height,.056*w,red,0,a);
          if(w>4.8&&warm){
            const [hx,hz]=at(.885*w,.885*w,a);
            put('ember',hx,y+height*.83,hz,.088*w,.145*w,.088*w,0xff6327,mat.light);
            halo(hx,y+height*.83,hz,w*.54,0xff611e);
            box(hx,y+height*.976,hz,.044,height*.204,.044,bronze,2);
          }
          for(const s of sides){
            const [xx,zz]=at(s*w,w,a);
            const [u,v]=at(0,w,a);
            const [midX,midZ]=at(s*w*.68,w,a);
            beam(u,y+height,v,midX,y+height+.057*lift,midZ,.087,warm?0xffaa44:bronze,warm?1:0);
            beam(midX,y+height+.057*lift,midZ,xx,y+height+.425*lift,zz,.087,warm?0xffaa44:bronze,warm?1:0);
            if(floors>1&&n===floors-1){
              beam(xx,y+height+.425*lift,zz,xx+s*.156*cos(a),y+height+.42*lift+.57,zz-s*.156*sin(a),.147,brass,2);
            }
          }
          if(n===0&&warm)halo(X,y+height*.5,Z,w*1.4,0xb04221);
        }
      }
      const peak=base+floors*height+r*.53;
      if(floors>=3){
        pole(x,peak+.534,z,.074,2.51,bronze,2);
        for(let j=0;j<3;j++)pole(x,peak+j*.355,z,.44-j*.112,.152,brass,mat.metal);
        orb(x,peak+1.648,z,.203,gold,mat.light);
        halo(x,peak+1.648,z,2.579);
      }
    }
    for(let j=0;j<44;j++){
      const a=j*TAU/44,r=62+random()*5.1,x=sin(a)*r,z=cos(a)*r;
      box(sin(a)*93,.05,cos(a)*93,21,1.8,71,basalt,6,a);
      box(x,.45,z,11.79,1.8,13.97,basalt,6,a);
      box(x,1.212,z,11.85,.246,14.413,0x83483c,6,a);
      tower(x,z,3.78+random()*1.287,1.35,1+Math.floor(random()*2.259),a,j%4!==0);
    }
    for(let j=0;j<29;j++){
      const a=(j+.459)*TAU/29,r=79+random()*22;
      tower(sin(a)*r,cos(a)*r,4.15+random()*3.163,2.2+random()*6.62,
        1+Math.floor(random()*3.7),a,j%3!==1);
    }
    for(const s of sides){
      tower(52.8*s,.01,5.774,1.36,3,.02,true);
      tower(s*48.94,27,5.416,9.819,3,.18,true);
      tower(s*47.76,-31,5.316,4.69,3,.14,true);
    }
    tower(-19.1,-71.62,7.526,13.5,3,0,true);
  }
  waterfront();

  // Broad hip roofs and narrow lantern-lit quays between the tall towers.
  // One shared low-poly roof keeps the terraced back streets inexpensive.
  function riverDistrict(){
    const sample=sequence(45347);
    patch('streetRoof',16,3,(u,t)=>{
      const a=TAU*(u+.125),x=sin(a),z=cos(a),k=1/Math.max(abs(x),abs(z));
      const end=x*k,depth=z*k;
      const flare=.201*(end*depth)**4;
      return [end*(.527+.473*t),1.128*(1-t)**1.72+flare*(.18+.82*t),depth*t,u,t];
    });
    // The far terraces follow the slopes on the horizon, with irregular
    // setbacks so lateral movement gives real parallax between roof lines.
    for(const [radius,count,step] of [[75,52,0],[113,71,1],[142,79,2],[181,87,3]]){
      for(let i=0;i<count;i++){
        const a=(i+step*.372+sample()*.22)*TAU/count;
        const r=radius+sample()*9;
        const x=r*sin(a),z=r*cos(a);
        const angle=a+.236*(sample()-.5),dx=sin(angle),dz=cos(angle);
        const width=4.06+sample()*2.39+.398*step,depth=2.306+1.416*sample();
        const hill=step*(3.17+1.81*sin(a*6)+.977*cos(a*11));
        const floor=1.28+hill+sample()*(1.046+step*1.28);
        const levels=1+(sample()>.57?1:0)+(step>0&&sample()>.875?1:0);
        const lift=2.65+sample()*.789;
        box(x,floor*.5-.347,z,2.374*width,floor+.691,13.6,basalt,6,angle);
        for(let j=0;j<levels;j++){
          const y=floor+j*lift,w=width*(1.-j*.093);
          box(x,y+lift*.48,z,w*1.652,lift,depth*1.519,wine,0,angle);
          put('streetRoof',x,y+lift,z,w,j===levels-1?1.87:1.27,depth,
            sample()>.7?pine:tiles,0,angle);
          if(sample()<.326)continue;
          const tone=[0xc95125,0xff9241,0xed7327,0xffc26a][Math.floor(sample()*4)];
          box(x-dx*depth*.762,y+.486*lift,z-dz*depth*.762,1.503*w,lift*.386,.07,tone,mat.farWindow,angle);
          if(sample()>.531){
            const X=x-dx*depth*.93+dz*w*.724,Z=z-dz*depth*.93-dx*w*.724;
            put('ember',X,y+lift*.716,Z,.39,.62,.39,0xff8f33,mat.light);
            halo(X,y+lift*.716,Z,3.39);
          }
        }
      }
    }
    // A scalloped crown reads as foliage even in the shallow depth of field.
    patch('crown',10,4,(u,t)=>{
      const a=u*TAU,r=sin(PI*t)**.63*(1.+.144*sin(5*a+t*6)+.117*cos(3*a-t*2));
      return [-sin(a)*r,2*t-1+.151*cos(a*4)*r,cos(a)*r,u,t];
    },false);
    for(let j=0;j<88;j++){
      const a=(j+.5)*TAU/88;
      const r=54.82+sample()*2.714,x=r*sin(a),z=r*cos(a);
      const h=2.14+sample()*3.61;
      box(x,.46,z,4.68,1.72,4.61,basalt,6,a);
      box(x,1.277,z,4.714,.185,4.71,stone,6,a);
      if(j%4!==0){
        const tint=sample()>.59?0x873336:0x164649;
        put('cap',x,1.29+.5*h,z,.493,h,.503,dark);
        for(let n=0;n<4;n++){
          const d=n*2.434,scale=1.49+sample()*.891;
          put('crown',x+sin(d)*1.12,h+sample()*1.53,z+cos(d)*1.12,scale,scale*.794,scale,tint,0,d);
        }
      }
      const X=x-sin(a)*1.87,Z=z-cos(a)*1.87;
      box(X,1.972,Z,.159,1.343,.159,lacquer,0,a);
      box(X,2.717,Z,.314,.588,.336,j%3?0xffa23d:0xff5c23,mat.light,a);
      put('cap',X,3.084,Z,.602,.199,.602,pine);
      halo(X,2.728,Z,3.66,j%3?0xff8b1b:0xff4f12);
    }
  }
  riverDistrict();


  // Leaves are scattered once into a small branch-sized cluster. The outline
  // is actual geometry, not an alpha card, and works in the water pass too.
  function leaves(){
    const xyz=[],uv=[],idx=[];
    const lobes=[[0,-.853,-.157],[-1,-.275,.135],[-.452,.021,.096],[-.86,.916,-.199],
      [-.247,.491,-.026],[0,1.397,-.32],[.243,.466,.052],[.88,.938,-.185],
      [.484,.087,.092],[1.01,-.266,.156]];
    const bud=[[0,-.87,0],[-.671,0,.11],[0,1.116,-.34],[.671,0,.11]];
    for(let i=0;i<145;i++){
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
  function maple(x,z,s,lean){
    const hues=[0xc72724,0xdb3c27,0x8c1931,0xe54b1a,0xac2824,0xfc7130];
    const tree=(u,v,w)=>[x+s*lean*u,s*v,z+s*w];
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
  maple(-18.57,7.51,.873,-1);
  maple(17.68,7.64,.988,1);
  geo.wood=surfaceGeometry(wood.xyz,wood.uv,wood.idx);
  put('wood',0,0,0,1,1,1,0x5f332c,mat.bark);


  patch('floatPetal',4,4,(u,t)=>{
    const f=2*u-1,bend=sin(t*PI);
    return [.186*f*bend**.625,.062+.296*t*t+.099*bend*f*f,.091+.379*t+.043*bend*(1-f*f),u,t];
  });
  turned('floatBase',[[.172,-.018],[.204,.007],[.266,.043],[.268,.062],[.235,.079],[.243,.108]],16);
  turned('floatBand',[[.269,.044],[.272,.056],[.269,.061]],16);
  patch('wick',10,7,(u,t)=>{
    const r=.095*sin(t*PI)**.748*(1.52-1.26*t);
    return [-r*sin(u*TAU)+.046*t*t,.238+.321*t,r*cos(u*TAU),u,t];
  },false);
  function riverLamp(x,z,s,coral){
    registerLamp(x,z,s,coral);
    put('floatBase',x,0,z,s,s,s,brass,mat.metal);
    put('floatBand',x,0,z,s,s,s,0xce5421,mat.light);
    put('cap',x,.147*s,z,.429*s,.216*s,.429*s,0xff9c28,mat.light);
    for(let k=0;k<7;k++){
      const a=(k+.136*x)*TAU/7;
      put('floatPetal',x,0,z,s,s,s,coral?0xf82d1f:0xff8c23,mat.paperPetal,a);
      put('floatPetal',x,0,z,.726*s,1.227*s,.663*s,coral?0xff6933:0xffbe47,mat.paperPetal,a+PI/7);
    }
    put('wick',x,0,z,s,s,s,lamp,mat.flame);
    halo(x,.33*s,z,s*2.2,coral?0xff4622:0xff902b);
  }
  function lanternFestival(){
    const fish=silkCarp({patch,put,line,halo,mat});
    for(const side of sides){
      const x=side*8.39,y=3.733,z=8.878,s=.827;
      fish(x,y,z,s,-side);
      // The wire splits to support the head and tail of each lantern.
      roundBeam([x,5.716,7.603],[x,5.248,z],.037,bronze,mat.metal);
      for(const d of sides)roundBeam([x,5.248,z],[x+.442*d,y+.26,z],.012,brass,mat.metal);
      orb(x,5.248,z,.08,brass,mat.metal);
      pendant(x+side*.159,y-.414,z,.558);
    }
    for(let i=0;i<112;i++){
      const a=random()*TAU,r=18+random()*30.3;
      const x=sin(a)*r,z=cos(a)*r;
      if(abs(z)<4||(abs(x)<7&&z>16))continue;
      riverLamp(x,z,.482+random()*.853,i%3===1);
    }
    for(const [x,z,s] of [[3.8,24.2,.851],[6.342,24.55,.476],[-4.3,19,.751],
      [-6.847,17.524,.372],[14.611,19.535,1.138],[13,20.3,.536],[1.247,18.536,.326]])
      riverLamp(x,z,s,x<4);
    for(let i=0;i<246;i++){
      const a=i*2.4,r=23+random()*51;
      const x=r*cos(a),z=r*sin(a),rise=8+random()**1.45*33;
      const s=.228+random()**2*.556;
      if(Math.hypot(x,z-2)<48&&rise<19)continue;
      // A high stream of sky lamps clears the opening over the west bank.
      const y=rise+12.25*Math.exp(-((a%TAU-3.704)**2)/.028);
      put('cap',x,y,z,s,1.445*s,s,i%3===0?0xff6026:0xffa746,mat.paper,.529,random()*.15,PI);
      pole(x,y-s*.591,z,s*.434,.1*s,0xcf5126);
      put('ember',x,y-.73*s,z,.358*s,.422*s,.358*s,lamp,mat.light);
      halo(x,y-s*.228,z,s*4.72,0xff7323);
    }
    for(let j=0;j<360;j++){
      const a=random()*TAU,r=12+random()*17;
      const x=sin(a)*r,z=cos(a)*r,y=.248+random()**2*11;
      const s=.011+random()*.039;
      put('shield',x,y,z,s,s*1.36,s,lamp,1);
      halo(x,y,z,s*10.6,0xff7829);
    }
  }
  lanternFestival();
  finish();
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
}
