// The outlying halls share a column grid and a stone threshold. Each site
// has its own floor datum, surveyed against the two terraces of xuanduLand.
function xuanduOutbuildings(work){
  const {mat,put,geo,sides,turned}=work,p=xuanduPaint;
  const {PI,cos,sin,abs,min,max,sqrt}=Math;
  const rock=0x716c60,limestone=0xa39983,elm=0x78543e,ink=0x48352c;
  const houses=work.xuanduHouses=[];
  const frame=(x,z,yaw)=>xuanduLocalKit(work,courtBay(work,x,z,yaw).at,yaw);
  const roof=(id,x,y,z,yaw,w,d,h,l,options)=>
    xuanduRoof(work,'xtBank'+id,x,y,z,yaw,w,d,h,l,{grade:0,trim:0x957345,...options});

  // Secondary columns use the same turned stone foot on both terraces.
  turned('xtBankFoot',[[.243,0],[.243,.082],[.208,.097],[.218,.16],[.18,.209],[.116,.221]],8);
  geo.xtBankFoot.normalizeNormals();
  function post(a,x,y,z,h){
    a.put('pole',x,y+h/2,z,.274,h,.274,p.wood,mat.oak);
    a.put('xtBankFoot',x,y,z,1,1,1,p.stone,mat.ashlar);
    a.put('pin',x,y+.269,z,.318,.129,.318,p.iron,mat.bronze);
    a.put('pin',x,y+.341,z,.3,.033,.3,p.brass,mat.gilt);
    a.box(x,y+h-.083,z,.378,.178,.378,p.teak,mat.oak);
    a.box(x,y+h+.048,z,.714,.124,.29,p.green,mat.jade);
    a.box(x,y+h+.159,z,.26,.137,.831,p.wood,mat.oak);
  }

  function lamp(a,x,y,z){
    a.put('pin',x,y-.211,z,.032,.43,.032,p.iron,mat.bronze);
    a.put('cap',x,y-.395,z,.401,.132,.401,p.green,mat.jade);
    a.put('pole',x,y-.632,z,.337,.394,.337,p.gold,mat.glass);
    for(const q of [-.448,-.822])a.put('pin',x,y+q,z,.377,.056,.377,p.iron,mat.bronze);
    for(let i=0;i<6;i++){
      const t=PI*i/3;
      a.box(x+.169*cos(t),y-.633,z+.169*sin(t),.015,.376,.015,ink,mat.inkwood);
    }
    for(const q of [-.51,-.762])a.put('pole',x,y+q,z,.351,.012,.351,p.brass,mat.bronze);
    a.put('shield',x,y-.921,z,.128,.223,.128,p.brass,mat.gilt);
  }

  function steps(a,y,z,w,count){
    for(let i=0;i<count;i++){
      const h=y-.151*i;
      a.box(0,h-.179,z+.159+.319*i,w,.353,.321,p.stone,mat.ashlar);
      a.box(0,h-.042,z+.307+.319*i,w+.041,.086,.075,limestone,mat.ashlar);
    }
    for(const s of sides)a.put('box',s*(w/2+.071),y-.0755*count,z+.1595*count,
      .162,.186,.353*count+.091,limestone,mat.ashlar,0,0,.442);
  }
  function plinth(a,y,bed,w,d){
    a.box(0,(bed+y-.15)/2,0,w+.437,y-.15-bed,d+.437,rock,mat.ashlar);
    a.box(0,y-.187,0,w+.572,.108,d+.572,p.stone,mat.ashlar);
    a.box(0,y-.073,0,w+.648,.146,d+.648,limestone,mat.ashlar);
  }

  // Opaque reed paper behind the fretwork closes the room. The brass
  // rebate, timber rim and clipped slats follow the same circular reveal.
  geo.xtBankRim=new work.T.TorusGeometry(.5,.043,5,20);
  function roundLight(a,x,y,z,r){
    a.put('boss',x,y,z,2*r,2*r,1,0xadc2b0,mat.opal);
    for(let i=-3;i<=3;i++){
      const u=i*.261;
      a.box(x+u*r,y,z+.034,.05,2*r*sqrt(1-u*u),.068,p.green,mat.jade);
    }
    for(const s of sides)a.box(x,y+s*r*.369,z+.062,r*1.834,.049,.057,elm,mat.oak);
    a.put('xtBankRim',x,y,z+.047,2*r,2*r,1.53,ink,mat.inkwood);
    a.put('xtBankRim',x,y,z+.092,r*1.881,r*1.881,.98,p.brass,mat.bronze);
  }
  function lattice(a,x,y,z,w,h,door,bright){
    const low=door?.815:.638,top=h-.56,H=top-low,m=y+(top+low)/2;
    a.box(x,m,z+.093,w-.159,H,.055,bright?0xb7cab9:0xddd7bb,bright?mat.opal:mat.rice);
    const n=2*Math.ceil(w/.535);
    for(let j=0;j<=n;j++){
      const u=x+(w-.18)*(j/n-.5);
      a.box(u,m,z+.143,j% (n/2)===0?.083:.04,H+.081,.066,ink,mat.inkwood);
    }
    for(const v of [low,top,top-.216])a.box(x,y+v,z+.168,w-.096,.075,.075,elm,mat.oak);
    if(door){
      for(const s of sides){
        a.box(x+s*w*.244,y+.436,z+.123,w*.41,.526,.081,p.green,mat.jade);
        a.put('plate',x+s*.174,y+.751,z+.206,.155,.155,.086,p.brass,mat.bronze,0,PI/4);
      }
      a.box(x,y+.393,z+.158,.094,.788,.098,p.wood,mat.oak);
    }
  }

  function storey({x,z,yaw,w,d,bays},floor,h,{upper=false,lamps=false,plain=false}={}){
    const a=frame(x,z,yaw);
    // A recessed, closed soffit receives the purlins and conceals the
    // underside of the clerestory where it passes through the lower hip.
    a.box(0,floor+h-.162,0,w+.59,.222,d+.59,ink,mat.inkwood);
    a.box(0,floor+h-.043,0,w+.21,.248,d+.21,p.wood,mat.oak);
    for(const s of sides){
      const b=frame(x,z,yaw+(s<0?PI:0)),v=d/2,bay=w/bays;
      const front=s>0||upper;
      b.box(0,floor+h/2,v,w,h,.172,front?elm:p.pale,front?mat.oak:mat.plaster);
      for(const [dy,t,depth,col,k] of [
        [.159,.231,.224,ink,mat.inkwood],[h-.482,.153,.246,elm,mat.oak],
        [h-.347,.141,.372,p.green,mat.jade],[h-.259,.041,.407,p.brass,mat.bronze],
        [h-.143,.203,.49,p.wood,mat.oak]
      ])b.box(0,floor+dy,v,w+.224,t,depth,col,k);
      for(let i=0;i<=bays;i++){
        const u=i*bay-w/2;
        if(front||i===0||i===bays)post(b,u,floor,v,h-.377);
        else b.box(u,floor+h*.5,v,.149,h,.238,p.wood,mat.oak);
        if(i===bays)continue;
        const door=!upper&&i===(bays-1)/2;
        if(front){
          lattice(b,u+bay/2,floor,v,bay,h,door,upper||lamps);
        }else if(i===(bays-1)/2&&!plain){
          roundLight(b,0,floor+h*.46,v+.089,min(.768,bay*.32));
        }
      }
      if(lamps&&s>0)for(const sign of sides)lamp(b,sign*(bay/2),floor+h-.206,v+.344);
      const side=frame(x,z,yaw+s*PI/2),f=w/2;
      side.box(0,floor+.5*h,f,d-.114,h,.168,p.pale,mat.plaster);
      side.box(0,floor+.27,f,d-.13,.54,.227,ink,mat.inkwood);
      for(const dy of [.531,h-.431,h-.177]){
        side.box(0,floor+dy,f,d-.114,.137,.246,elm,mat.oak);
      }
      const spacing=min(1.279,d*.295);
      for(const sign of sides)side.box(sign*spacing,floor+h*.5,f,.117,h,.224,p.wood,mat.oak);
      if(!plain)roundLight(side,0,floor+h*.49,f+.087,min(h*.218,spacing*.734));
      if(d>6)for(const q of sides){
        const span=d*.5-spacing;
        lattice(side,q*(spacing+.5*span),floor,f,span,h,false,upper);
      }
    }
  }

  // A strip has an independent top, lining and four returns. Keep normals
  // discontinuous at the arrises, including the cut ends of the curving walk.
  function strip(id,n,m,point,col,kind,under=col,lining=kind){
    const batches=new Map();
    function grid(cols,rows,fn,c,k){
      const name='xtBank'+id+k;
      if(!batches.has(name))batches.set(name,{xyz:[],uv:[],idx:[],c,k});
      const {xyz,uv,idx}=batches.get(name);
      for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
        const v=xyz.length/3;
        xyz.push(...fn(i/cols,j/rows));
        uv.push(i*.87,j*.94);
        if(i&&j)idx.push(v-rows-2,v-rows-1,v,v-rows-2,v,v-1);
      }
    }
    grid(n,m,(t,q)=>point(t,q,0),col,kind);
    grid(n,m,(t,q)=>point(t,1-q,1),under,lining);
    for(const end of [0,1]){
      grid(n,1,(t,f)=>point(t,end,end?f:1-f),under,lining);
      grid(m,1,(q,f)=>point(end,q,end?1-f:f),under,lining);
    }
    for(const [key,{xyz,uv,idx,c,k}] of batches){
      geo[key]=work.surfaceGeometry(xyz,uv,idx);
      put(key,0,0,0,1,1,1,c,k);
    }
  }

  function gallery(){
    // Concentric curves keep a constant passage between the inner and outer
    // columns. The deck, wall plates and ridge follow the very same stations.
    const theta=t=>-1.04+1.321*t,deck=.615;
    const at=(t,y,q)=>{
      const a=theta(t),r=9.6-q;
      return [24.95+r*sin(a),y,-61.65-r*cos(a)];
    };
    const cornice=(t,q)=>3.969+1.125*(1-abs(q))**1.68+
      .534*(abs(2*t-1)**6)*(.36+.64*q*q);
    strip('Walk',24,1,(t,u,f)=>at(.043+.93*t,deck-f*.772,(u-.5)*3.02),
      p.stone,mat.ashlar);
    strip('Fan',28,12,(t,u,f)=>at(t,cornice(t,2*u-1)-.165*f,(u-.5)*4.39),
      p.slate,mat.glaze,ink,mat.inkwood);
    work.line(t=>at(t,cornice(t,0)+.049,0),24,.131,p.iron,mat.bronze,'pin');
    for(const s of sides){
      const offset=s*1.209;
      const sweep=(id,y,q,w,h,c,k)=>strip(id+(s<0?'Out':'In'),24,1,
        (t,u,f)=>at(.043+.93*t,y-f*h,q+(u-.5)*w),c,k);
      sweep('Edge',deck+.013,s*1.457,.162,.155,limestone,mat.ashlar);
      sweep('Tie',3.867,offset,.234,.303,elm,mat.oak);
      sweep('Band',3.58,offset,.247,.112,p.green,mat.jade);
      work.line(t=>at(t,cornice(t,1)-.041,s*2.195),24,.056,p.brass,mat.bronze,'pin');
      const n=5;
      for(let i=0;i<=n;i++){
        const t=.08+.86*i/n,a=frame(...horizontal(at(t,0,0)),-theta(t));
        post(a,0,deck,offset,3.016);
        if(i%2===1&&s<0)lamp(a,0,3.812,offset+.215);
        if(s<0){
          a.box(0,3.876,0,.172,.151,3.393,elm,mat.oak);
          for(const b of sides)a.beam(0,3.181,b*1.189,0,3.819,b*.496,.112,p.wood,mat.oak);
        }
      }
      // Leave the inner central bay completely open to the court.
      for(let i=0;i<n;i++){
        if(i===2&&s>0)continue;
        const t=u=>.08+.86*(i+u)/n;
        for(const h of [.197,.728]){
          work.line(u=>at(t(u),deck+h,offset),4,h>.5?.066:.048,elm,mat.oak,'pin');
        }
        for(let j=1;j<=5;j++){
          const f=t(j/6);
          put('box',...at(f,deck+.451,offset),.071,.548,.079,p.wood,mat.oak,-theta(f));
        }
      }
    }
    for(const t of [0,1]){
      for(const s of sides)work.line(u=>at(t, cornice(t,u)+.033,s*2.195*u),
        8,.091,p.iron,mat.bronze,'pin');
      const k=t?.943:.069;
      const a=frame(...horizontal(at(k,0,0)),-theta(k)+(t?-PI/2:PI/2));
      if(!t)steps(frame(...horizontal(at(.043,0,0)),-theta(.043)-PI/2),deck,0,2.417,3);
      for(let i=-6;i<=6;i++){
        const u=i*.245,h=cornice(k,u/2.195)-3.999;
        a.box(u,3.912+h*.5,0,.059,h+.112,.082,p.teak,mat.oak);
      }
    }
    const middle=.51;
    steps(frame(...horizontal(at(middle,0,0)),-theta(middle)),deck,1.482,1.414,3);
  }
  function horizontal([x,,z]){return [x,z]}

  // The high reading room and its projecting portico have half hips.
  // Above each break the ridge ends in a framed gable. Below it the
  // short slope meets both eaves along two continuous diagonal seams.
  function halfHip(id,a,y,w,d,rise,lift){
    const B=d*.5,A=w*.5,G=A-.512*B,k=.6;
    const height=(t,q)=>y+rise*(1-q)**1.64+lift*abs(t)**6*(.17+.83*q**4);
    const span=q=>G+(A-G)*max(0,(q-k)/(1-k));
    const skin=(t,q,f=0)=>a.at(t*span(abs(q)),height(t,abs(q))-.148*f,q*B);
    strip(id+'Slope',22,20,(t,q,f)=>skin(2*t-1,2*q-1,f),
      p.slate,mat.glaze,ink,mat.inkwood);
    const ridge=t=>a.at((2*t-1)*G,height(2*t-1,0)+.055,0);
    work.line(ridge,16,.135,p.iron,mat.bronze,'pin');
    for(const s of sides){
      const end=(u,t,f=0)=>{
        const q=k+(1-k)*u;
        return a.at(s*span(q),height(1,q)-lift*.83*(1-t*t)*u**2-.148*f,t*q*B);
      };
      strip(id+(s>0?'Right':'Left'),7,14,(t,q,f)=>end(s>0?t:1-t,2*q-1,f),
        p.slate,mat.glaze,ink,mat.inkwood);
      work.line(t=>end(1,2*t-1),14,.073,p.iron,mat.bronze,'pin');
      work.line(t=>skin(2*t-1,s),18,.079,p.brass,mat.bronze,'pin');
      work.line(t=>a.at(s*(G+.438*t),height(1,0)+.064+.566*t**1.72,0),
        5,t=>.152*(1-.97*t),p.brass,mat.bronze,'pin');
      for(const sign of sides){
        work.line(t=>skin(s,t*sign*k),8,.093,p.brass,mat.bronze,'pin');
        work.line(t=>end(t,sign),6,.097,p.iron,mat.bronze,'pin');
        work.line(t=>a.at(s*(A+.387*t),y+lift+.491*t**1.61,sign*(B+.284*t)),
          4,t=>.088*(1-.934*t),p.brass,mat.bronze,'pin');
      }
      const cheek=(t,u,f)=>{
        const q=(2*u-1)*k;
        const h=height(1,abs(q))-.113;
        return a.at(s*(G-.214)+.116*(t-.5),h-(h-y+.118)*f,q*B);
      };
      strip(id+(s>0?'East':'West'),1,16,cheek,p.pale,mat.plaster);
      for(let i=-6;i<=6;i++){
        const q=i*k/7,base=height(1,k)-.051,top=height(1,abs(q))-.112;
        a.box(s*(G-.142),(base+top)/2,q*B,.092,top-base,.052,p.green,mat.jade);
      }
      a.box(s*(G-.114),height(1,k)-.093,0,.214,.173,2*k*B,elm,mat.oak);
    }
  }

  function house(id,x,z,yaw,w,d,floor,bed,count,h,rise,lift,opts={}){
    const a=frame(x,z,yaw),site={x,z,yaw,w,d,bays:opts.bays||3};
    houses.push({x,z,yaw,w:w+.648,d:d+.648});
    plinth(a,floor,bed,w,d);
    storey(site,floor,h,opts);
    if(!opts.porch)steps(a,floor,d/2+.324,min(3.283,w/site.bays+.223),count);
    const over=opts.over||1.064;
    roof(id,x,floor+h,z,yaw,w+2*over,d+2*over,rise,lift,{
      wave:opts.wave||0,span:min(3.6,w*.378),colour:opts.plain?p.tile:p.slate
    });
    return site;
  }

  function upperRoom(site,floor,w,d,h,lift){
    const {x,z,yaw}=site,a=frame(x,z,yaw);
    // The timber drum straddles the upper portion of the hip. Sill beams
    // stand proud of the wall and receive the gallery's open brackets.
    a.box(0,floor-.716,0,w-.021,1.433,d-.023,ink,mat.inkwood);
    a.box(0,floor-.167,0,w+.414,.254,d+.414,elm,mat.oak);
    a.box(0,floor-.026,0,w+.627,.097,d+.627,p.iron,mat.bronze);
    storey({...site,w,d,bays:3},floor,h,{upper:true});
    halfHip('Loft',a,floor+h,w+2.427,d+2.228,lift,.658);
  }

  function portico(site,y){
    const {x,z,d,yaw}=site,a=frame(x,z,yaw),start=.5*d+.313,c=start+1.875;
    a.box(0,.5*(y-.276),c,4.647,y+.004,3.762,rock,mat.ashlar);
    a.box(0,y-.079,c,4.826,.158,3.766,limestone,mat.ashlar);
    for(const s of sides){
      const u=s*2.039;
      for(const v of [start+.258,start+3.37])post(a,u,y,v,2.827);
      a.box(u,y+2.995,c,.237,.231,4.32,elm,mat.oak);
      a.box(u,y+2.811,c,.239,.143,4.02,p.green,mat.jade);
      for(const h of [.217,.774])a.box(u,y+h,c,.115,.078,3.062,p.teak,mat.oak);
      for(let j=-4;j<=4;j++)a.box(u,y+.496,c+j*.305,.071,.56,.069,p.wood,mat.oak);
      lamp(a,u*.826,y+2.876,start+3.375);
    }
    for(const v of [start+.258,start+3.375]){
      a.box(0,y+2.959,v,4.481,.238,.238,p.wood,mat.oak);
      a.box(0,y+2.821,v,4.476,.051,.24,p.brass,mat.bronze);
    }
    a.box(0,y+3.085,c,4.322,.135,4.007,ink,mat.inkwood);
    for(const s of sides)a.box(s*1.923,y+3.212,c,.174,.198,3.836,elm,mat.oak);
    steps(a,y,start+3.755,3.676,4);
    const [u,,v]=a.at(0,0,c);
    halfHip('Entry',frame(u,v,yaw+PI/2),y+3.253,5.481,5.746,1.31,.382);
  }

  // Raised terrace and lower crescent. The arc is open on its court side.
  house('Cliff',-55.6,-81.3,PI/2,6.9,3.4,9.822,9.115,4,3.326,1.496,.47,
    {lamps:true,over:.879});
  gallery();
  house('Bend',30.264,-70.276,-.26,5.31,4.55,.778,-.105,4,3.893,2.024,.599,
    {lamps:true,over:.961});
  house('Brow',24.5,-51.6,PI,7.2,3.2,.742,.024,4,3.154,1.289,.426,
    {wave:.214,over:.84});
  house('Pine',50.8,-77.8,-1.52,5.8,3.9,1.008,-.064,7,3.285,1.972,.527,{plain:true});

  // Low ridge, raised centre and a short return, staggered along the bend.
  house('Stream',45.5,-44.9,-1.37,11.25,4.66,.778,.066,3,3.446,1.624,.542,
    {bays:5,over:.972});
  const waterside=house('Library',47.6,-34.95,-1.37,7.25,5.6,.821,.044,4,3.917,1.457,.539,
    {lamps:true,wave:.288});
  const ridge=frame(waterside.x,waterside.z,waterside.yaw);
  ridge.box(0,5.422,0,4.257,1.561,3.63,ink,mat.inkwood);
  for(const s of sides){
    ridge.box(0,6.152,s*1.823,4.168,.698,.129,0xaac1af,mat.opal);
    for(let i=-8;i<=8;i++)ridge.box(i*.241,6.167,s*1.905,.049,.773,.092,p.wood,mat.oak);
    ridge.box(0,6.542,s*1.86,4.521,.15,.266,elm,mat.oak);
  }
  ridge.box(0,6.56,0,4.396,.166,3.83,elm,mat.oak);
  roof('Lantern',waterside.x,6.674,waterside.z,waterside.yaw,5.973,5.151,1.96,.469);
  house('Return',48.856,-29.102,-1.37,3.18,3.55,.816,.163,3,3.061,1.197,.379,
    {bays:1,plain:true,over:.728});

  // A recessed double storey behind a projecting, open-fronted porch.
  const library=house('Scriptorium',xuanduPlan.scriptorium,0,-.172,11.5,9.6,1.026,-.062,4,4.23,1.586,.766,
    {porch:true,bays:5,over:1.427});
  upperRoom(library,6.508,8.962,6.732,3.605,2.816);
  portico(library,1.026);
  house('Orchard',101.5,-6.5,1.38,10.6,4.4,3.784,1.186,5,3.736,1.795,.502,
    {plain:true,over:1.163});

  // West bank and the two low lodges to the south-east.
  house('Ford',-63.1,15.25,1.47,10.85,4.75,.762,-.123,3,3.556,1.778,.493,{lamps:true});
  house('South',64.2,64.31,2.57,11.85,4.36,.751,-.31,3,3.222,1.497,.47,{plain:true,bays:5});
  house('East',41.5,65.74,-2.97,8.9,5.22,.784,-.112,3,3.282,1.781,.534,{wave:.228});

  // The south-west lodging courts turn inwards around unbuilt forecourts.
  house('Refectory',-56.3,62.8,PI,13.7,5.4,.781,-.107,3,3.714,1.796,.655,
    {bays:5,wave:.356,lamps:true});
  house('Cloister',-50.5,51.8,-PI/2,8.9,4.33,.814,-.114,4,3.307,1.678,.503,{plain:true});
  house('Hearth',-68.5,60.8,PI/2,8.2,4.22,.821,.077,3,3.133,1.496,.426,{over:.877});
  house('Granary',-84.58,41.4,0,11.85,4.25,1.566,-.692,8,3.299,1.648,.449,{plain:true});
  house('Lodge',-75.5,31.4,1.38,11.15,4.6,.866,.114,4,3.55,1.711,.56,{plain:true});
}
