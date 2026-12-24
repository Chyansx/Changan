// A distant capital below the cloud shelf. The blocks describe the rhythm
// of courts and roof lines only. They are not positions on the city map.
function taijiHorizon(work){
  const {T,geo,box,sides,mat:m,surfaceGeometry}=work;
  const {PI,sin,cos,abs,min,max}=Math;
  const wall=m.skyWall,tile=m.roofSlate,black=0x29343e,copper=0x96623f;
  const masonry=[0x77757a,0x948a7b,0x6a7074,0x73757a];
  const slate=[0x32424d,0x34434f,0x343e4a,0x39464d,0x3b4149,0x36424e];
  const red=[0x8c3d32,0x682f2a,0x85352e,0x89382d,0x6d3b34];
  let seed=217403;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const choice=a=>a[Math.floor(random()*a.length)];

  // Independent hip corners, return of the eave and raised ridge tiles.
  // Three transverse samples keep the sag of a roof in the skyline.
  for(const [name,ridge,n,lift]of [
    ['Roof',.284,7,.241],['Tower',.072,7,.328],['Long',.361,6,.221]
  ]){
    const xyz=[],uv=[],idx=[],crest=[],tex=[],faces=[];
    const corners=[[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]];
    for(let i=0;i<4;i++){
      const count=i%2?3:n;
      const [x0,z0]=corners[i],[x1,z1]=corners[(i+1)%4];
      for(const [j,t] of [-.08,0,.53,1].entries()){
        for(let l=0;l<=count;l++){
          const u=l/count,k=xyz.length/3,X=x0+(x1-x0)*u,Z=z0+(z1-z0)*u;
          const f=max(0,t),turn=abs(2*u-1)**3*lift;
          const x=X*(1-f+2*ridge*f),z=Z*(1-.98*f);
          const y=f*(.286+.714*f)+turn*(1-.957*f)**2.4+(j===0?-.135:0);
          xyz.push(x,y,z);uv.push(u,f);
          // Follow the actual bent hip, at the junction between two
          // adjacent roof faces. A narrow cap catches a strip of sky.
          if(l===0&&j>0){
            const v=crest.length/3;
            const dx=.008*Math.sign(x),dz=.011*Math.sign(z);
            crest.push(x-dx,y-.018,z+dz,x,y+.08,z,x+dx,y-.018,z-dz);
            tex.push(0,f,.5,f,1,f);
            if(j>1)faces.push(v-3,v,v+1,v-3,v+1,v-2,v-2,v+1,v+2,v-2,v+2,v-1);
          }
          if(l&&j){
            const a=k-count-2;
            idx.push(a,a+1,k,a,k,k-1);
          }
        }
      }
    }
    const lid='tjVista'+name;
    geo[lid]=surfaceGeometry(xyz,uv,idx);
    work.sheets.add(lid);
    geo[lid+'Hip']=surfaceGeometry(crest,tex,faces);
    work.sheets.add(lid+'Hip');
  }
  geo.tjVistaTree=new T.IcosahedronGeometry(.5,0);
  geo.tjVistaPost=new T.CylinderGeometry(.131,.5,1,8);
  work.turned('tjVistaKnot',[[.12,0],[.51,.08],[.518,.119],[.329,.167],[.274,.245],
    [.397,.306],[.427,.375],[.27,.46],[.266,.516],[.376,.541],[.023,.961]],12);
  function town(x,z,y,angle=0){
    const place=courtBay(work,x,z,angle);
    const build=(name,u,h,d,w,height,depth,col,kind=wall)=>
      place.lay(name,u,y+h,d,w,height,depth,col,kind);
    const block=(...args)=>build('box',...args);
    function roof(u,d,h,w,l,r,key,col,close){
      build('tjVista'+key,u,h,d,w,r,l,col,tile);
      block(u,h-.263,d,w*.872,.493,l*.872,black);
      if(close){
        const half=key==='Tower'?.072:key==='Long'?.361:.282;
        build('tjVista'+key+'Hip',u,h,d,w,r,l,0x725044,tile);
        block(u,h+r,d,w*half*2,.292,.367,copper);
        for(const s of sides)build('tjVistaPost',u+s*w*half,h+r+.383,d,.579,.993,.57,copper);
      }
    }
    function house(u,d,w,l,h,levels,detail){
      const tint=choice(red),frame=choice(slate);
      const H=h+4.34*(levels-1);
      const key=w<1.24*l?'Tower':w>2.42*l?'Long':'Roof';
      block(u,H*.5,d,w*.654,H,l*.65,tint);
      if(detail)block(u,.627,d,w*.838,1.412,l*.856,choice(masonry));
      for(let j=0;j<levels;j++){
        const top=h+j*4.34,f=1-j*.048;
        const rise=min(.293*l,4.31);
        roof(u,d,top,w*f,l*f,rise,key,frame,detail||levels>=3);
        if(detail||j>0){
          block(u,top-1.621,d,w*.681,1.996,l*.686,0x423e41);
          block(u,top-.69,d,w*.784,.519,l*.762,black);
          block(u,top-2.649,d,w*.824,.348,l*.866,copper);
          if(detail){
            block(u,top-2.341,d,w*.721,.157,l*.741,black);
            block(u,top-2.914,d,w*.758,.331,l*.772,tint);
            block(u,top-.997,d,w*.719,.183,l*.734,0x925a42);
            for(const a of [-.378,-.194,0,.194,.378]){
              block(u+w*a*.821,top-1.657,d,.327,2.54,l*.701,tint);
              block(u+w*a*.821,top-.713,d,.793,.479,l*.819,0x552e28);
            }
          }
        }
      }
      if(levels>=3){
        build('tjVistaKnot',u,H+min(.293*l,4.31),d,1.96,4.71,1.96,0xb17c44,m.bronze);
      }
    }
    const grove=(u,d)=>{
      for(let j=0;j<5;j++){
        const s=1.96+random()*3.691;
        build('tjVistaTree',u+sin(j*2.813)*2.77,s*.423,d+cos(j*2.813)*2.54,
          s*1.117,s*(1.12+random()*.62),s,choice([0x26373e,0x473535,0x37484a,0x5b483c]));
      }
    };
    return {block,house,grove,roof};
  }
  function ward(x,z,level,a,type,detail){
    const {block,house,grove,roof}=town(x,z,level,a);
    const base=choice(masonry),tint=choice(red);
    const h=level+51.262;
    block(0,-h/2,0,49.368,h,43.366,base);
    block(0,-1.161,0,50.83,1.884,44.924,tint);
    for(const s of sides){
      block(0,1.416,s*20.084,46.116,2.841,.76,tint);
      block(s*22.83,1.416,0,.76,2.841,40.86,tint);
      block(s*22.83,2.928,0,1.236,.432,40.91,black);
      block(0,2.91,s*20.084,47.012,.464,1.763,black);
    }
    if(type===0){
      house(0,-9.327,35.63,16.91,6.432,2,detail);
      house(0,13.348,14.31,9.341,5.19,1,detail);
      for(const s of sides)house(s*15.867,10.48,10.94,14.69,4.411,1,false);
    }else if(type===1){
      house(0,-5.471,17.356,16.767,7.36,3,detail);
      for(const s of sides)house(s*12.761,11.613,17.346,8.7,4.646,1,detail);
      grove(15.782,-8.63);grove(-15.247,-8.92);
    }else if(type===2){
      house(0,-6.314,39.16,18.109,6.127,1,detail);
      house(0,13.829,38.62,8.629,3.682,1,false);
      grove(-13.03,5.342);grove(14.55,5.503);
    }else{
      house(0,-12.281,39.138,10.461,5.696,1,detail);
      for(const s of sides){
        house(s*13.361,6.257,13.724,15.72,6.715,2,detail);
        if(detail)grove(s*5.869,11.516);
      }
      roof(0,0,5.223,14.673,5.321,1.484,'Long',choice(slate),false);
      block(0,2.612,0,13.227,5.224,3.924,tint);
    }
  }

  for(const s of sides){
    // Separate near rows of the lower palace from the larger market wards
    // south of the bridge. Broad gaps are the two principal cross streets.
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const x=s*(48.271+56.16*i),z=190.271+51.47*j+(j>1?10:0);
      const y=-29.627-3.016*j+2.874*sin(i*1.974+s*.843)-1.41*random();
      const type=j===1&&i===2?1:(i+2*j+(s<0?1:0))%3===0?0:random()<.58?2:3;
      ward(x,z,y,PI*(j%2),type,i<3&&j<2);
    }
    for(let j=0;j<5;j++){
      const z=140.213-j*52.916;
      for(let i=0;i<3;i++){
        const x=s*(81.79+i*56.322);
        const y=-32.06-1.264*j-2.37*i+random()*3.421-(j<2?5.213:0);
        // The long galleries overhang the fourth row.
        if(j>=3&&i===0)continue;
        const type=(j===1&&i===1)||(j===3&&i===2)?1:Math.floor(2.824*random()+1.2)%4;
        ward(x,z,y,0,type,i===0);
      }
    }
    // The pair of close watch towers is seen from just above its roof.
    // These have actual tiled hips and bracketing, not the distant masses.
    taijiWatchTower(work,s*54.177,37.19);
    const near=town(s*39.628,156.71,-26.391);
    near.block(0,-10.433,0,31.917,20.866,15.174,0x643435);
    near.house(0,0,30.791,15.378,6.521,2,true);
    const north=town(s*200.86,-116.18,-35.71);
    north.house(0,0,29.872,26.143,7.038,6,false);
    north.block(0,-6.82,0,37.331,13.64,34.786,black);
  }
  // With the ground in haze the open streets read as gaps between roofs.
  // The cut edge is always farther away than the last visible course.
  box(0,-50.387,102.64,1021.421,1.431,971.814,0x465063,wall);
}

function taijiWatchTower(work,x,z){
  const {put,box,mat:m,sides,turned,geo}=work,b=taijiPaint;
  const {PI}=Math;
  const top=-2.774;
  box(x,-30.42,z,10.572,35.618,10.427,b.oxide,m.lacquer);
  box(x,-14.812,z,16.701,1.239,16.991,0x8e8477,m.ashlar);
  for(let i=0;i<3;i++){
    const y=top-(2-i)*5.344,w=16.391-i*1.377,r=w*.331;
    box(x,y-2.353,z,2*r,5.121,2*r,0x763834,m.lacquer);
    for(let j=0;j<4;j++){
      const {lay}=courtBay(work,x,z,j*PI*.5);
      lay('box',0,y-1.922,r+.032,2*r-.212,2.574,.086,0x69625b,m.skyWall);
      lay('box',0,y-3.667,r+.176,2*r+.819,.451,.934,b.oxide,m.oak);
      lay('box',0,y-3.833,r+.33,2*r+.877,.13,.893,b.ochre,m.bronze);
      lay('box',0,y-1.116,r+.183,2*r+.169,.276,.476,b.umber,m.ebony);
      for(let k=0;k<4;k++){
        const u=(k-2)*r*.5;
        lay('box',u,y-2.216,r+.053,.331,3.994,.387,b.red,m.lacquer);
        lay('box',u,y-.81,r+.258,.608,.507,.649,b.oxide,m.sandal);
        lay('box',u,y-.436,r+.468,1.239,.236,.918,b.pine,m.oak);
        lay('box',u,y-.281,r+.951,.329,.26,.893,b.brass,m.bronze);
        for(const t of [.235,.521,.78])lay('box',u+r*.5*t,y-2.096,r+.094,.09,2.666,.126,b.umber,m.oak);
      }
    }
    const label='TaijiWatch'+i;
    xuanduRoof(work,label,x,y,z,0,w,w-.01,i===2?3.856:3.597,1.356,
      {grade:i===2?1:0,ridge:.537,colour:0x30414d,trim:b.brass});
  }
  if(!geo.tjVistaSpire)turned('tjVistaSpire',[[.711,0],[.762,.116],[.696,.246],[.444,.335],
    [.394,.524],[.342,.587],[.311,.789],[.578,.881],[.584,.964],[.242,1.024],
    [.219,1.347],[.464,1.491],[.469,1.56],[.174,1.644],[.151,2.076],[.021,3.17]],18);
  put('tjVistaSpire',x,top+3.623,z,1,1,1,b.ochre,m.burnished);
  for(const s of sides)put('pole',x,top+4.933+s*.26,z,.731,.093,.731,b.ink,m.iron);
  put('orb',x,top+5.734,z,.652,.721,.652,b.jade,m.celadon);
}
