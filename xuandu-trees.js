// The same bottom-centred branch is sampled in the grove, the distant
// foothills and the shadow pass. Keep open sky between the needle clusters.
function xuanduSprays(T){
  const leaf=document.createElement('canvas');
  leaf.width=leaf.height=768;
  const pen=leaf.getContext('2d'),rand=xuanduRandom(56001);
  const {sin,cos,atan2,hypot,floor}=Math;
  pen.lineCap='round';
  function stroke(x,y,u,v,width,value){
    const light=floor(value);
    pen.lineWidth=width;
    pen.strokeStyle='rgb('+light+','+light+','+light+')';
    pen.beginPath();pen.moveTo(x,y);pen.lineTo(u,v);pen.stroke();
  }
  function bud(x,y,a,length){
    const dx=length*sin(a),dy=-length*cos(a);
    stroke(x,y,x+dx,y+dy,3.8,94);
    const shade=115+54*rand();
    // Pairs share a sheath, then splay and taper towards lighter tips.
    for(let i=0;i<34;i++){
      const t=.12+.88*rand(),X=x+dx*t,Y=y+dy*t;
      const bearing=a+(rand()-.5)*(3.45-1.91*t);
      const size=(24+rand()*33)*(1-.29*t),light=shade+44*t+34*rand();
      for(const sign of [-1,1]){
        const b=bearing+sign*(.056+.124*rand()),l=size*(.81+.22*rand());
        const u=X+.55*l*sin(b),v=Y-.55*l*cos(b);
        stroke(X,Y,u,v,1.9+rand(),light-19);
        stroke(u,v,X+l*sin(b+.044*sign),Y-l*cos(b+.044*sign),1.25,light);
      }
    }
  }
  function shoot(x0,y,x,Y){
    const angle=atan2(x-x0,y-Y),length=hypot(x-x0,y-Y);
    const n=4+floor(length/72),bow=(rand()-.5)*53;
    let u=x0,v=y;
    for(let i=1;i<=n;i++){
      const t=i/n,X=x0+(x-x0)*t,V=y+(Y-y)*t+bow*sin(Math.PI*t);
      stroke(u,v,X,V,8.2-5.3*t,72+44*t);
      if(t>.21){
        const side=i%2?1:-1;
        const a=angle+side*(.57+.71*rand())*(1-.39*t);
        const d=(29+rand()*42)*(1.26-.6*t);
        const q=X+sin(a)*d,r=V-cos(a)*d;
        stroke(X,V,q,r,3.9,97);
        bud(q,r,a-.21*side,26+28*rand());
        if(rand()<.67)bud(X,V,angle-.41*side,39+24*rand());
      }
      u=X;v=V;
    }
    bud(x,Y,angle,39);
  }
  let x=384,y=768;
  for(const [u,v,X,Y,tuft] of [
    [373,668,169,597],[375,627,602,563],[386,571,111,448],[392,523,648,385],
    [384,446,192,353,true],[366,381,581,266],[361,346,144,211],[360,287,506,185,true],
    [372,214,301,145],[381,187,412,109]
  ]){
    stroke(x,y,u,v,3+v*.011,79);
    shoot(u,v,X,Y);
    if(tuft)bud(u,v,.35,56);
    x=u;y=v;
  }
  const tex=new T.CanvasTexture(leaf);
  tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipmapLinearFilter;
  tex.anisotropy=4;
  return tex;
}

function* xuanduTrees(work){
  const {T,geo,sheets,put,mat,surfaceGeometry}=work;
  const {cos,sin,PI,max,min,abs,floor}=Math;
  const random=xuanduRandom(556412),pick=lst=>lst[floor(random()*lst.length)];
  const bark=[0x44352a,0x554032,0x443c32,0x504337];
  const pine=[0x34594c,0x2d5548,0x44614a,0x345947,0x476d59,0x507359];
  const laurel=[0x67804c,0x496236,0x666f34,0x545e36,0x516854];
  const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  function pineTree(id,fine){
    // Form, twig growth and planting use independent streams. A different
    // number of shoots must never change the placement of the next tree.
    const rand=xuanduRandom(2378+5151*id),sprout=xuanduRandom(51745+811*id);
    const trunk={xyz:[],uv:[],faces:[]},spray={xyz:[],uv:[],faces:[]};
    const along=(p,a,r,y)=>vec(p.x+r*cos(a),p.y+y,p.z+r*sin(a));
    const offset=rand()*2*PI+rand()*PI;
    const lean=-.046-.094*rand(),wave=5.81+3.09*rand();

    // Transport each section of bark along the previous one. The taper,
    // small flutes and grain continue through bends without rotating a seam.
    function branch(points,n){
      const {xyz,uv,faces}=trunk;
      const u=vec(1),v=vec(),axis=vec(),phase=rand()*PI;
      let distance=0;
      const start=xyz.length/3;
      for(let i=0;i<points.length;i++){
        const [p,r]=points[i];
        axis.copy(points[min(i+1,points.length-1)][0]).sub(points[max(i-1,0)][0]).normalize();
        if(!i&&abs(axis.x)>.8)u.set(0,0,1);
        v.crossVectors(axis,u).normalize();u.crossVectors(v,axis);
        if(i)distance+=p.distanceTo(points[i-1][0]);
        const k=xyz.length/3;
        for(let j=0;j<n;j++){
          const a=2*PI*j/n,b=a+phase;
          const radius=r*(1+.085*sin(3*b+4*distance)+.052*cos(5*b-6*distance));
          const X=radius*cos(a),Y=radius*sin(a);
          xyz.push(p.x+u.x*X+v.x*Y,p.y+u.y*X+v.y*Y,p.z+u.z*X+v.z*Y);
          uv.push(j/n,distance);
          if(i){
            const l=k+j,m=k+(j+1)%n;
            faces.push(l-n,m-n,m,l-n,m,l);
          }
        }
      }
      const end=xyz.length/3-n;
      for(let j=1;j<n-1;j++){
        faces.push(start,start+j+1,start+j,end,end+j,end+j+1);
      }
    }

    // One small compound shoot. The middle vein follows the direction of
    // growth. Its two sides sag separately, rolling away from the stem.
    function needles(p,a,length,rise){
      const {xyz,uv,faces}=spray;
      const c=cos(a),s=sin(a),n=fine?2:1,flip=sprout()<.5;
      const bank=sprout()*1.37-.685,twist=.49*(sprout()-.5);
      const bend=(sprout()-.5)*.28,width=length*(.537+.185*sprout());
      const drop=.085+.173*sprout(),bow=.09-.22*sprout();
      for(let j=0;j<=n;j++){
        const t=j/n;
        for(let i=-1;i<=1;i++){
          const side=i*width*(.72+.29*sin(t*2.83)+.066*t);
          const x=length*t,z=side+length*bend*t*t;
          const h=length*(rise*t+bow*sin(PI*t)-drop*i*i)+side*(bank+t*twist);
          const k=xyz.length/3;
          xyz.push(p.x+c*x-s*z,p.y+h,p.z+s*x+c*z);
          uv.push(.5+(flip?-.5:.5)*i,t);
          if(j&&i>-1)faces.push(k-4,k-3,k,k-4,k,k-1);
        }
      }
    }

    // The collar sits on the surveyed point. The buried stem continues
    // below sloping banks, with buttress roots tapering into the soil.
    const levels=fine?
      [-.076,0,.022,.055,.093,.132,.178,.249,.334,.382,.439,.483,.55,.613,.68,.759,.821,.885,.944,.991]:
      [-.076,0,.067,.184,.378,.449,.55,.68,.753,.821,.92,.991];
    const stem=levels.map(level=>{
      const t=level>.11?level+.024*sin(8*level+offset)*sin(PI*level):level;
      const y=max(0,t),ease=min(1,y*3.48);
      const p=vec(lean*y+.039*(sin(wave*y+offset)-sin(offset)*(1-ease)**2),
        t,.038*(sin(5.4*y-offset)+sin(offset)*(1-ease)**2));
      return [p,.003+.024*(1-y)**1.1+.012*(1-min(1,y/.092))**2];
    });
    branch(stem,fine?9:5);
    if(fine)for(let i=0;i<4;i++){
      const a=offset+i*PI*.5+.52*rand(),turn=.56*(rand()-.5);
      const p=stem[1][0],r=.046+.007*rand();
      branch([[stem[3][0],.016],[along(p,a,.032,.025),.014],
        [along(p,a+turn,r*.94,.008),.008],[along(p,a+turn,r,-.035),.003]],4);
    }

    // Long lower arms settle under their own weight. The growing ends and
    // the younger shoots near the leader turn upwards in search of light.
    const nodes=fine?[8,10,11,12,13,14,15,16,17,18]:[4,5,6,7,8,9,10];
    let a=offset;
    for(const i of nodes){
      const [p,r]=stem[i],t=p.y,weight=1-t*t;
      a+=2.15+.68*rand();
      const reach=(.162+.076*rand())*weight+.026;
      const turn=(rand()-.5)*1.28,lift=.035+.046*rand()+.086*weight**4;
      const sag=(.008+.021*rand())*weight;
      const limb=[];
      const steps=fine?4:3;
      for(let j=0;j<=steps;j++){
        const f=j/steps;
        const q=along(p,a+turn*f*.59,reach*f,lift*f-sag*sin(PI*f));
        limb.push([q,r*.57*(1-.83*f)]);
      }
      branch(limb,fine?5:3);
      const span=(fine?.154:.188)*(.84+.29*rand())*(1-.29*t*t)*min(1,.412+1.35*t);
      const tip=limb[steps][0],heading=a+turn,slope=.014+.202*t+.32*rand();
      needles(tip,heading,span,slope);
      for(const side of [-1,1]){
        const yaw=heading+side*(.42+.56*rand());
        needles(limb[steps-1][0],yaw,span*(.78+.22*rand()),slope+.73*rand()-.43);
        // Keep the side forks at different points on the parent. A bare
        // interval between them exposes the taper of the supporting limb.
        const [q,support]=limb[side===1?steps-1:steps-2];
        const neck=min(.0058,support*.84);
        const dir=a+side*(.86+.47*rand())+.3*turn;
        const reachSide=span*(.31+.32*rand()),up=.006+.036*rand();
        const end=along(q,dir,reachSide,up);
        const mid=along(q,dir-.22*side,reachSide*.53,up*.32);
        if(fine)branch([[q,neck],[mid,neck*.63],[end,neck*.23]],3);
        else if(side<0)branch([[q,neck],[end,neck*.28]],3);
        const start=fine||side<0?end:q;
        needles(start,dir,span*(.73+.27*rand()),slope+.58*rand()-.47);
        if(fine){
          needles(mid,dir-.61*side,span*.82,slope+.23);
          needles(end,dir+.67*side,span*(.56+.31*rand()),slope-.22);
        }
      }
      if(fine&&i<16)needles(tip,heading-.37,span*.76,slope+.58);
      if(!fine)needles(tip,heading+.51,span*.79,slope+.37);
    }
    const apex=stem.at(-1)[0];
    for(let i=0;i<5;i++){
      const q=i<3?stem.at(-2)[0]:apex;
      const rise=i<3?.05+rand()*.46:.47+rand()*.38;
      needles(q,a+i*2.4+.57*rand(),.092+.048*rand(),rise);
    }
    for(const [key,{xyz,uv,faces}]of [['xtTwig',trunk],['xtPine',spray]]){
      geo[key+id]=surfaceGeometry(xyz,uv,faces);
    }
    sheets.add('xtPine'+id);
  }
  for(let i=0;i<6;i++){pineTree(i,i<3);yield}
  // Keep the inner court open. Splits between background and close trees
  // depend on their site, never on whether the eye is moving.
  const roots=work.xuanduTrees=[];
  function tree(x,z,h,width,y,close=false,blue=true){
    const index=(close?0:3)+floor(random()*3),a=random()*PI*2;
    const d=width*(.892+random()*.246);
    const trunk=pick(bark),leaves=pick(blue?pine:laurel);
    if(xuanduMargin(x,z)<max(width,d)*.518)return;
    put('xtTwig'+index,x,y,z,width,h,d,trunk,mat.cedar,a);
    put('xtPine'+index,x,y,z,width,h,d,leaves,mat.frond,a);
    roots.push([x,z,max(.145,width*.052),y,h]);
  }
  function high(u,z,h,w){
    const [x,,d]=xuanduHillPoint(u,0,z);
    tree(x,d,h,w,work.mountHeight(x,d),true);
  }
  for(const a of [
    [-13.795,18.84,10.792,6.715],[-12.964,20.609,8.836,7.779],[-11.427,22.049,7.276,6.819],
    [-10.645,23.837,9.634,7.572],[-10.928,25.941,5.193,6.273],[-13.479,23.177,11.745,9.188],
    [-12.743,11.824,10.814,6.894],[-11.097,7.485,12.553,9.936],
    [11.711,2.933,15.47,10.431],[14.622,6.237,12.073,12.544],[14.25,16.738,11.315,9.449],
    [13.831,19.634,9.895,9.454],[13.599,24.731,13.376,7.448],[11.309,35.119,10.187,9.934],
    [12.371,39.21,6.881,6.142],[-11.177,35.064,7.731,6.58],[-7.502,36.538,7.935,5.835],
    [-10.226,26.114,3.812,5.338],[-11.648,25.122,4.182,5.837],[-13.817,24.187,5.848,5.316],
    [-12.61,24.159,3.295,4.68],[-12.371,26.001,8.163,6.736],[-9.827,25.728,8.514,7.794],
    [-9.336,34.04,4.573,5.046],[-7.406,35.871,3.342,5.447],[-5.816,34.073,5.012,5.976]
  ])high(...a);
  for(const [x,z,h,w] of [
    [-55.317,-92.04,12.12,10],[-51.86,-94.886,8.31,7.29],[-42.89,-101.861,9,7.51],
    [-36.16,-101.436,11.478,7.467],[-24.21,-100.883,13,9.17],[-19.425,-98.532,7.6,5.91],
    [-55.712,-72.292,9.27,7.14],[-53.967,-65.641,7.43,7.86],[-38.341,-67.031,8.05,7.75],
    [-33.317,-57.547,5.664,5.39],[-21.136,-67.294,6.369,6.642],[-23.419,-71.683,7.379,6.715],
    [-8.813,-55.263,7.314,6.418],[-3.851,-55.662,9.524,8.1],[2.149,-56.429,6.186,7.418]
  ])tree(x,z,h,w,work.mountHeight(x,z),true);
  const exposed=(x,z,h)=>{
    if(abs(x)<29.61&&z>-18&&z<69)return false;
    if(x< -40&&x> -78&&z>-62&&z< -20)return false;
    if(abs(x+26.9)<6.61&&z<-32&&z>-57)return false;
    if(abs(x+15.31)<8&&z<-23&&z>-54)return false;
    if(abs(x+36.85)<5&&z<-13&&z>-36)return false;
    if(xuanduLand.hillDistance(x,z)<4.7)return false;
    for(const q of work.xuanduHouses||[]){
      const dx=x-q.x,dz=z-q.z,c=cos(q.yaw),s=sin(q.yaw);
      if(abs(dx*c-dz*s)<q.w/2+.295*h+1.67&&abs(dx*s+dz*c)<q.d/2+.295*h+1.67)return false;
    }
    for(const {points,radius} of work.xuanduWalls||[])
      if(points.some(([X,Z])=>abs(X-x)<radius+2.47&&abs(Z-z)<radius+2.47))return false;
    return true;
  };
  const stations=xuanduRandom(625248);
  for(const [u,v,w,d,n,base] of [
    [-92,-67,30,27,42,7.13],[-95,-12,24,27,41,7.64],[-80,31,34,29,48,6.62],
    [-76,63,33,19,24,5.831],[-53,-1,15,17,12,5.619],[-40,83,49,13,42,8.823],
    [47,87,49,14,36,6.269],[82,61,24,17,28,6.127],[107,23,12,51,43,7.73],
    [85,-48,31,30,52,8.514],[64,-73,33,19,43,8.53],[23,-94,17,16,22,6.714],
    [21,-56,22,31,26,6.812],[43,-32,24,30,24,5.138],[62,8,18,36,18,5.276]
  ]){
    let planted=0;
    for(let j=0;j<n*5&&planted<n;j++){
      const x=u+w*(2*stations()-1),z=v+d*(2*stations()-1);
      const h=base*(.712+.908*stations()),width=h*(.773+stations()*.763);
      if(((x-u)/w)**2+((z-v)/d)**2>1.097||!exposed(x,z,h))continue;
      const [,road,bank,edge]=xuanduLand.lower(x,z);
      if(road<.941||bank<.775||edge> -1.35)continue;
      if(roots.some(([X,Z,r])=>(x-X)**2+(z-Z)**2<(1.172+.175*width+r*2.751)**2))continue;
      const y=work.courtHeight(x,z);
      planted++;
      tree(x,z,h,width,y,abs(x)<63&&z<62&&z> -66,stations()>.374);
    }
  }
}
