// One crest of a three-strand lay passes in a little over two diameters.
// Measure along the cable, including sparse straight runs between sheaves.
function guishiRopePitch(radius){
  return 4.18*radius;
}

function guishiRopeUV(uv,first,path,sides,radius){
  let distance=0;
  for(let i=0;i<path.length;i++){
    if(i>0)distance+=path[i].distanceTo(path[i-1]);
    const turns=distance/guishiRopePitch(radius);
    for(let j=0;j<sides;j++)uv[first+2*(i*sides+j)+1]=turns;
  }
}

// Most of the old market was assembled out of reused boards. The edges
// of the wide pieces have a shallow cup and occasional nicks. Normals at
// the bevels, including those on the end grain, come from the same strip.
function guishiProfiles(work){
  const {T,geo,surfaceGeometry,turned}=work;
  const {sin,cos,PI}=Math;
  xuanduProfiles(work);
  // Only the counters need enough samples to resolve the shade beneath
  // the foot of a cup. Keep the wide deck on the coarse timber section.
  function timber(id,display){
    const rand=guishiRandom(69+113*id);
    const xyz=[],uv=[],faces=[],n=display?96:19;
    for(let i=0;i<=n;i++){
      const t=i/n,f=sin(t*PI),h=(.011*cos(5.1*t+id)+.025*f*(id%3-1))*(display?.34:1);
      const r=rand(),margin=(i===0||i===n)?.021:.0;
      const chip=Math.max(0,r-.87)*(display?.141:.376)+margin;
      const edge=[
        [-.478,.5-chip],[-.008,.492-.029*f],[.473,.5-.021*rand()],
        [.5,.424-.29*chip],[.492,-.429],[.456,-.5],[-.462,-.5],[-.491,-.425],
        [-.5+.113*chip,.416-chip]
      ];
      if(display){
        const face=[];
        for(let j=1;j<=7;j++){
          const d=(j-4)*.117;
          face.push([d,.5-.009*f*(1.-4*d*d)-.0021*rand()]);
        }
        edge.splice(1,1,...face);
      }
      const l=edge.length;
      for(const [z,y]of edge){
        const k=xyz.length/3,m=k-i*l,q=i*l+(m+1)%l;
        const x=(t-.5)*(1.-margin*.093)+.000381*rand();
        xyz.push(x,h+y,z+.012*f*cos(13.71*t+id)+.006*(.5-rand()));
        uv.push(x+.5,z+.5);
        if(i)faces.push(k-l,q-l,k,k,q-l,q);
      }
    }
    const section=xyz.length/(3*(n+1));
    for(const i of [0,n]){
      const j=xyz.length/3,first=i*section;
      xyz.push(i/n-.5,0,0);uv.push(.5,.5);
      for(let k=0;k<section;k++){
        const a=3*(first+k),b=j+1+k,c=j+1+(k+1)%section;
        xyz.push(xyz[a],xyz[a+1],xyz[a+2]);
        uv.push(xyz[a+1]+.5,xyz[a+2]+.5);
        if(i)faces.push(j,b,c);else faces.push(j,c,b);
      }
    }
    return surfaceGeometry(xyz,uv,faces);
  }
  for(let id=0;id<5;id++){
    geo['gsBoard'+id]=timber(id,false);
    geo['gsCounter'+id]=timber(id,true);
  }
  geo.gsCoin=new T.CircleGeometry(.5,44);
  geo.gsHoop=new T.TorusGeometry(.5,.0267,7,48);
  geo.gsLoop=new T.TorusGeometry(.5,.067,7,24);
  geo.gsAxle=new T.CylinderGeometry(.5,.5,1,24);
  turned('gsBuckle',[[.353,-.082],[.464,-.081],[.49,-.072],
    [.5,-.05],[.5,.041],[.49,.066],[.472,.079],[.351,.079]],24);
  geo.gsBuckle.normalizeNormals();
  // The same wrapping is used at the tea and spice counters. Two
  // compressions in the section follow the binding cords. The seam
  // at the back is folded in, not a chamfer around a wooden box.
  const parcel=[],paperUV=[],folds=[];
  const wrap=[[-.39,.499],[.23,.487],[.424,.495],[.48,.46],[.498,.391],
    [.498,.112],[.487,-.278],[.467,-.462],[.397,-.496],[-.373,-.5],
    [-.465,-.48],[-.498,-.381],[-.493,.126],[-.506,.165],[-.488,.388],[-.45,.467]];
  const cuts=[-.5,-.479,-.436,-.343,-.299,-.283,-.255,-.167,-.037,
    .074,.196,.261,.281,.299,.346,.424,.476,.5];
  const count=wrap.length,rng=guishiRandom(318);
  for(const [i,x]of cuts.entries()){
    const rim=Math.abs(x)>.48,strap=Math.abs(Math.abs(x)-.29)<.021;
    for(const [j,[z,y]] of wrap.entries()){
      const a=i*count+j,b=i*count+(j+1)%count;
      const k=rim?.884+.07*rng():strap?.967:1;
      parcel.push(x,(y+(rng()-.5)*.032)*k,(z+(rng()-.5)*.014)*k);
      paperUV.push(x+.5,j/count);
      if(i)folds.push(a-count,b-count,a,b-count,b,a);
    }
  }
  for(const side of [0,1]){
    const first=side*(cuts.length-1)*count,base=parcel.length/3;
    parcel.push(side-.5,0,.087);paperUV.push(.5,.587);
    for(let i=0;i<count;i++){
      const at=3*(first+i);
      parcel.push(parcel[at],parcel[at+1],parcel[at+2]);
      paperUV.push(.5+parcel[at+1],.5+parcel[at+2]);
      const a=base+1+i,b=base+1+(i+1)%count;
      if(side)folds.push(base,a,b);else folds.push(base,b,a);
    }
  }
  geo.gsParcel=surfaceGeometry(parcel,paperUV,folds);
  // The bamboo frame turns back into the brass footing at both ends.
  work.patch('gsLantern',48,16,(u,t)=>{
    const a=2*PI*u,k=t*2-1;
    const r=(.327+.157*(1-k*k)**.532)*(1+.018*cos(12*a));
    return [-r*sin(a),t-.5,r*cos(a),u,t];
  },false);
}

function guishiLantern(work,x,y,z,s,h,drop,c=0xa74a32,bright=true){
  const {mat,put,sides}=work,p=guishiPaint;
  const neck=.676*s;
  put('gsLantern',x,y,z,s,h,s,c,bright?mat.glass:mat.linen);
  put('pin',x,y+h*.5+drop*.5,z,s*.029,drop+.035,s*.029,p.ebony,mat.cord);
  for(const sign of sides){
    for(const [v,w,t,col,m]of [[.484,.794,.034,p.brass,mat.bronze],
      [.534,.652,.079,p.soot,mat.inkwood],[.574,.719,.023,p.copper,mat.copper]]){
      put('pole',x,y+sign*h*v,z,w*s,h*t,w*s,col,m);
    }
  }
  put('silkKnot',x,y-h*.565,z,s*.248,h*.37,s*.251,p.red,mat.cord,x);
  put('gsBuckle',x,y-h*.652,z,.236*s,.198*s,.236*s,p.gold,mat.gilt);
  if(neck>.25)put('silkThreads',x,y-h*.565,z,s*.248,h*.37,s*.251,p.red,mat.cord,x);
}

// Sliding woodwork. The inner paper has a measurable recess from both
// the vertical bars and the outer band of fretwork.
function guishiWindow(work,bay,u,y,d,w,h,n,lit=1,detail=1){
  const {mat,sides}=work,{lay}=bay,p=guishiPaint;
  const span=w/n,t=Math.min(.078,h*.036);
  const frame=(x,v,z,b,a,depth,c=p.wood,k=mat.oak)=>
    lay(b>a?'rail':'stile',u+x,y+v,d+z,b,a,depth,c,k);
  frame(0,0,-.074,w,h,.107,p.soot,mat.inkwood);
  for(const s of sides)frame(0,s*(h*.5+t*.34),.043,w+2*t,t*1.521,.146,p.teak);
  for(let i=0;i<n;i++){
    const x=(i+.5)*span-w*.5,b=span-t;
    const source=lit===2&&i%3!==1?mat.window:lit?mat.rice:mat.inkwood;
    lay('box',u+x,y,d-.011,b,h-.018,.033,lit?0xc0a685:0x49332b,source);
    if(detail){
      const v=h*.316;
      for(const s of sides){
        frame(x,s*v,.043,b,.047,.049,p.teak);
        frame(x,s*(v+.07),.054,b,.027,.039,p.elm);
      }
      const slats=Math.max(2,Math.round(span/.201));
      for(let j=1;j<slats;j++)frame(x+(j/slats-.5)*b,0,.022,.029,h,.032,p.ebony);
      if(detail===2){
        for(const s of sides){
          const cy=s*(.417*h);
          for(let j=-1;j<2;j++)frame(x+j*.251*span,cy,.084,.093,.093,.028,p.brass,mat.bronze);
          frame(x,s*h*.21,.074,span-.082,.033,.031,p.wood);
        }
      }
    }else frame(x,0,.038,b,.042,.063);
  }
  for(let i=0;i<=n;i++)frame((i-n*.5)*span,0,.048,t,h,.13,p.teak);
}

function guishiCorbel(work,bay,u,y,d,s){
  const {mat,sides}=work,{at,lay}=bay,p=guishiPaint;
  for(let j=0;j<3;j++){
    const reach=.22+j*.136,h=j*.183;
    lay('plate',u,y+s*h,d+.317*j*s,.376*s,.177*s,.473*s,p.wood,mat.oak);
    lay('rail',u,y+s*(h+.116),d+.317*j*s,2*s*reach,.139*s,.307*s,p.teak,mat.oak);
    for(const v of sides){
      lay('plate',u+v*(reach-.073)*s,y+s*(h+.19),d+s*(.317*j+.196),.143*s,.133*s,.691*s,p.elm,mat.oak);
      lay('plate',u+v*(reach-.073)*s,y+s*(h+.21),d+s*(.317*j+.536),.083*s,.066*s,.03*s,p.brass,mat.bronze);
    }
  }
  work.beam(...at(u,y-.31*s,d-.146*s),...at(u,y+.45*s,d+1.013*s),s*.148,p.ebony,mat.oak);
}

// The cut edge of the curtain laps over a narrow binding. A separate
// line of ties keeps the top against the rod even as the bottom twists.
function guishiDrape(work,bay,u,y,d,w,h,col,wind=.19){
  const {mat,patch,roundBeam,line}=work,p=guishiPaint;
  const {sin,cos,PI}=Math,{at,lay}=bay;
  const key='gsCloth'+Math.round(w*1000)+'x'+Math.round(h*1000);
  function cloth(t,v){
    const x=t*w,bill=sin(PI*t),a=x*9.739+v*v*1.631;
    const fold=sin(a)*.67+cos(2.4*a)*.211+.129*sin(4.63*a+1.123);
    const drop=h*(1.-.093*bill+.032*sin(11.376*t));
    const depth=fold*(.051+.143*v)+wind*v*v*bill;
    return [x+.057*v*sin(3.23*a),-drop*v-.052*sin(t*19.)**2,depth,t*w,v*h];
  }
  if(!work.geo[key])patch(key,Math.max(48,Math.ceil(39*w)),14,cloth);
  lay(key,u,y,d,1,1,1,col,mat.cloth);
  const edge=(t,v)=>{
    const [x,a,k]=cloth(t,v);
    return at(u+x,y+a,d+k);
  };
  roundBeam(at(u-.16,y+.043,d),at(u+w+.167,y+.043,d),.047,p.wood,mat.oak,'pole');
  for(const v of [.913,.946,.993])line(t=>edge(t,v),54,.012,v>.96?p.soot:p.elm,mat.stitch);
  const n=Math.ceil(w/.388);
  for(let i=0;i<=n;i++){
    const x=u+w*i/n;
    roundBeam(at(x,y+.069,d),edge(i/n,.079),.016,p.elm,mat.cord,'pin');
    lay('gsLoop',x,y+.042,d,.165,.161,.247,p.brass,mat.bronze,0,Math.PI*.5);
  }
}
