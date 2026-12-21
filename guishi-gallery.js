// The stair to the bell tower is carried by two timber trusses. The
// lower chord takes the changing slope of the planks, the upper one
// runs uninterrupted into the collars on the stone shaft.
function guishiTruss(work,A,B,width,bays,high=false,covered=false){
  const {mat,sides,beam}=work,p=guishiPaint;
  const [x,y,z]=A,angle=-Math.atan2(B[2]-z,B[0]-x),rise=B[1]-y;
  const L=Math.hypot(B[0]-x,B[2]-z),length=Math.hypot(L,rise);
  const bay=courtBay(work,x,z,angle),{at,lay}=bay;
  const pitch=Math.atan2(rise,L),wall=width*.46,roof=high?1.39:.92;
  const truss=high?.77:.43,run=L/bays;
  const plank=(h,d,t,w,c,k)=>lay('rail',L/2,y+rise*.5+h,d,length+.176,t,w,c,k,pitch);
  const V=t=>y+rise*t;
  for(const s of sides){
    for(const [off,t,depth,col,m]of [
      [-truss,.143,1,p.ebony,mat.oak],[-.223,.297,.986,p.wood,mat.oak],
      [-.076,.079,1.076,p.brass,mat.bronze],[.037,.117,1.036,p.iron,mat.ironwood],
      [.294,.085,1.,p.teak,mat.oak],[roof-.127,.197,1.,p.elm,mat.oak]
    ])plank(off,s*wall*depth,t,high?.33:.185,col,m);
  }
  plank(-.14,0,.112,width*.89,p.wood,mat.ironwood);
  if(high){
    plank(-truss-.078,0,.314,width*1.117,p.stone,mat.ashlar);
    plank(-truss-.227,0,.104,width*.748,p.iron,mat.bronze);
    plank(roof-.207,0,.347,width+.348,p.ash,mat.ashlar);
    plank(roof+.042,0,.114,width+.453,p.iron,mat.iron);
  }
  const steps=Math.max(15,Math.round(length/.334));
  if(!high)for(let i=0;i<steps;i++){
    const t=(i+.5)/steps;
    lay('plate',t*L,V(t)-.047,0,L/steps-.005,.145,width+.109,i%4?p.wood:p.teak,mat.oak);
  }
  if(covered)guishiLinkRoof(work,bay,L,V,width,bays);
  for(let i=0;i<=bays;i++){
    const t=i/bays,u=L*t,h=V(t);
    lay('rail',u,h-.296,0,high?.448:.263,.25,width+.75,p.wood,mat.oak);
    if(high)lay('plate',u,h-.577,0,.365,.54,width+.393,p.ebony,mat.oak);
    for(const s of sides){
      const d=s*wall;
      lay('stile',u,h+.5*roof-.166,d,high?.268:.139,roof+.54,high?.268:.145,
        high?p.iron:p.wood,high?mat.bronze:mat.ironwood);
      lay('plate',u,h+.843*roof,d,high?.464:.211,.168,high?.495:.224,p.brass,mat.bronze);
      lay('pin',u,h-.29,s*(width*.5+.369),.088,.054,.088,p.brass,mat.gilt,0,Math.PI*.5);
      if(i===bays)continue;
      for(let j=1;j<5;j++){
        const x=u+run*j/5;
        lay('box',x,V(x/L)+roof*.497,d,.058,roof-.164,.083,
          high?p.iron:p.teak,high?mat.iron:mat.oak);
      }
      if(!high)beam(...at(u,h-.258,s*.681),...at(u+run*.93,h+rise/bays-truss,d),
        .149,p.teak,mat.ironwood);
    }
  }
}

// On this flight a low gabled roof rises with the treads. Its last bay
// slips under the shed on the landing. The two rakes each carry a roll
// and a hollow tile between the crest and the iron lip.
function guishiLinkRoof(work,bay,L,V,width,bays){
  const {sides,mat,beam,patch}=work,{at,lay}=bay,p=guishiPaint;
  const span=width*.765,end=L*(1-1/bays),rise=V(1)-V(0);
  const run=end+.258,pitch=Math.atan2(rise,L),length=run/Math.cos(pitch);
  const height=x=>V(x/L)+2.671;
  const top=(x,d)=>height(x)-.559*d*(1.413-.413*d);
  const eaves=(d,h,w,t,c,k)=>{
    const u=end-.5*run;
    lay('rail',u,top(u,Math.abs(d)/span)+h,d,length,t,w,c,k,pitch);
  };
  for(const s of sides){
    const name='gsLink'+(s<0?'E':'W');
    patch(name,90,8,(u,v)=>{
      const t=s<0?u:1-u,x=run*t-.258;
      const roll=Math.cos(t*30*Math.PI);
      return [x,top(x,v)+.055*Math.max(.0,roll)+.021*roll,s*v*span,15*t,6*v];
    });
    lay(name,0,0,0,1,1,1,0x535553,mat.glaze);
    for(let i=0;i<15;i++){
      const x=run*i/15-.24;
      beam(...at(x,top(x,.01)-.089,s*.016),...at(x,top(x,1)-.087,s*(span+.056)),.112,p.wood,mat.oak);
      lay('pin',x,top(x,1)-.082,s*(span+.082),.102,.097,.102,p.brass,mat.bronze,0,Math.PI*.5);
    }
    for(const [d,h,w,t,c,k]of [[.991,-.132,.119,.182,p.wood,mat.ironwood],
      [.87,-.246,.155,.137,p.teak,mat.oak],[1.028,-.05,.081,.071,p.brass,mat.bronze],
      [.319,-.121,.158,.185,p.wood,mat.ironwood]])eaves(d*span*s,h,w,t,c,k);
    for(let j=0;j<bays;j++){
      const x=L*j/bays,h=V(j/bays);
      lay('stile',x,h+.924,width*.453*s,.146,2.139,.152,p.wood,mat.ironwood);
      lay('plate',x,h+1.905,width*.456*s,.242,.173,.352,p.teak,mat.oak);
      lay('plate',x,h+1.996,width*.426*s,.358,.142,.514,p.brass,mat.bronze);
      beam(...at(x,h+1.491,width*.448*s),...at(x,h+1.992,.414*s),.079,p.wood,mat.oak);
      if(s>0)lay('rail',x,h+2.084,0,.182,.199,width+.821,p.wood,mat.ironwood);
    }
  }
  eaves(0,.034,.197,.213,p.iron,mat.ironwood);
  eaves(0,.151,.117,.037,p.brass,mat.bronze);
}

// Two long beams meet the angled stone shaft at the west end and the
// upper gallery above the fish house at the east. Deep corbels carry
// the overhang, leaving the clerestory behind the copper wheel open.
function guishiUpperFrame(work){
  const {mat,beam,sides}=work,p=guishiPaint;
  const A=[-16.568,14.635,-23.092],B=[-2.632,19.324,-32.141];
  const L=Math.hypot(B[0]-A[0],B[2]-A[2]),H=B[1]-A[1];
  const bay=courtBay(work,A[0],A[2],-Math.atan2(B[2]-A[2],B[0]-A[0]));
  const {at,lay}=bay,pitch=Math.atan2(H,L),length=Math.hypot(L,H);
  guishiTruss(work,A,B,4.637,7,true);
  const x0=-.954,x1=L-.231;
  const run=(x1-x0)*length/L;
  const y=u=>A[1]+u*H/L;
  for(const s of sides){
    for(const [d,h,w,t,c,k]of [[1.823,-1.147,.461,.528,p.ebony,mat.ironwood],
      [2.236,-.992,.376,.236,p.teak,mat.oak],[2.419,-.853,.164,.149,p.iron,mat.iron],
      [2.517,-.655,.084,.144,p.brass,mat.bronze],[1.007,-1.162,.289,.389,p.wood,mat.oak]]){
      const u=(x0+x1)/2;
      lay('rail',u,y(u)+h,d*s,run,t,w,c,k,pitch);
    }
  }
  for(let i=0;i<=7;i++){
    const u=i*L/7,h=y(u);
    lay('rail',u,h-1.428,0,.346,.34,5.468,p.ebony,mat.oak);
    for(const s of sides){
      for(const [k,d,r,w,c,m]of [[0,2.571,.491,.579,p.wood,mat.oak],
        [1,2.689,.43,.251,p.teak,mat.ironwood],[2,2.768,.374,.207,p.iron,mat.bronze]]){
        lay('plate',u,h-1.418+.043*k,d*s,r,.381-.054*k,w,c,m);
      }
      lay('gsAxle',u,h-1.331,s*2.88,.141,.096,.141,p.brass,mat.bronze,0,Math.PI*.5);
      if(i<7){
        beam(...at(u,h-.497,2.26*s),...at(u+L/7,y(u+L/7)+.962,2.26*s),.184,p.wood,mat.oak);
        for(let j=1;j<=3;j++){
          const x=u+L*j/28;
          lay('rail',x,y(x)-1.049,1.21*s,.125,.186,2.622,p.wood,mat.ironwood);
        }
      }
    }
  }
  for(const s of sides){
    for(const sign of sides){
      beam(...at(.213*sign,11.771,.363*s),...at(2.346*sign,13.068+.621*sign,1.804*s),
        .377,p.wood,mat.ironwood);
      lay('plate',2.346*sign,13.101+.621*sign,1.804*s,.631,.324,.636,p.teak,mat.oak);
    }
    beam(...at(.317,11.72,.24*s),...at(.447,13.103,2.32*s),.286,p.wood,mat.oak);
    beam(...at(.477,11.82,.367*s),...at(3.488,14.325,1.797*s),.361,p.wood,mat.ironwood);
    // Both ends seat on the sloped girder. The through tie holds the
    // splayed west feet together outside the masonry collar.
    lay('rail',.925,13.289,s*1.814,6.973,.285,.368,p.wood,mat.oak,pitch);
    lay('plate',-2.346,12.489,2.088*s,.452,.381,.081,p.iron,mat.iron);
    lay('gsAxle',-2.346,12.49,2.163*s,.131,.176,.131,p.brass,mat.bronze,0,Math.PI*.5);
    beam(...at(-2.362,12.397,1.851*s),...at(-.878,13.398,1.811*s),.219,p.wood,mat.ironwood);
    beam(...at(-.795,13.424,s*1.81),...at(-.327,13.098,2.375*s),.19,p.teak,mat.oak);
  }
  lay('rail',-2.346,12.49,0,.389,.286,4.122,p.wood,mat.ironwood);
  lay('rail',-.816,13.406,0,.314,.271,4.73,p.ebony,mat.oak);
  for(const [h,w,t,c,k]of [[11.681,2.892,.337,p.iron,mat.iron],
    [11.871,2.983,.091,p.brass,mat.bronze],[12.271,3.291,.419,p.wood,mat.ironwood],
    [12.596,3.553,.253,p.teak,mat.oak],[12.769,3.939,.221,p.iron,mat.iron]]){
    lay('plate',0,h,0,w,t,w,c,k);
  }
}

// Each pier narrows above the piers of the gatehouse. The filleted
// stone returns follow the offset instead of protruding through it.
function guishiPier(work,x,z,yaw,height,width,bottom=0){
  const {mat,beam,sides}=work,p=guishiPaint;
  const {lay}=courtBay(work,x,z,yaw);
  const W=width,core=height*.75;
  const steps=[[0,.56],[.263,.536],[.31,.487],[1.113,.455],
    [core-.93,.45],[core-.516,.41],[core+.218,.335],[height-1.026,.336],[height,.669]];
  const key='gsPier'+Math.round(height*100)+'_'+Math.round(W*100);
  if(!work.geo[key]){
    const section=[[-.779,1],[-1,.779],[-1,-.779],[-.779,-1],[.779,-1],[1,-.779],[1,.779],[.779,1],[-.779,1]];
    const xyz=[],st=[],idx=[];
    for(const [y,r]of steps){
      for(const [i,[a,b]]of section.entries()){
        const j=xyz.length/3;
        xyz.push(a*r*W,y,b*r*W);st.push(i/8,y/height);
        if(j>=9&&i)idx.push(j-10,j-1,j,j-10,j,j-9);
      }
    }
    work.geo[key]=work.surfaceGeometry(xyz,st,idx);
  }
  lay(key,0,bottom,0,1,1,1,0xcbbb9d,mat.plaster);
  lay('plate',0,bottom+height-.068,0,1.374*W,.186,1.374*W,p.slate,mat.ashlar);
  for(const [k,h,b,m,c]of [
    [.023,.272,1.182,mat.ashlar,p.stone],[.314,.181,1.092,mat.iron,p.iron],
    [.582,.069,1.133,mat.bronze,p.brass],[.672,.103,1.067,mat.ashlar,p.pale],
    [3.084,.531,1.007,mat.ashlar,p.ash],[3.385,.106,1.056,mat.bronze,p.brass],
    [height-1.027,.294,.857,mat.iron,p.iron],[height-.81,.181,.932,mat.bronze,p.brass]
  ])lay('plate',0,bottom+k,0,b*W,h,b*W,c,m);
  for(const angle of [0,.5,1,1.5]){
    const {at,lay}=courtBay(work,x,z,yaw+angle*Math.PI);
    for(const s of sides){
      const k=s*W*.228;
      for(const [i,[h,r]]of steps.entries()){
        if(i<2)continue;
        const [l,b]=steps[i-1];
        for(const [v,t,c,m]of [[.025,.099,0x765548,mat.bronze],[.104,.032,p.brass,mat.gilt]]){
          beam(...at(k*b,bottom+l,W*b+v),...at(k*r,bottom+h,W*r+v),t*W,c,m);
        }
      }
      const p1=at(s*.314*W,bottom+1.013,.475*W);
      beam(...p1,...at(s*.312*W,bottom+core-.987,.459*W),.116,p.pale,mat.ashlar);
    }
    lay('plate',0,bottom+1.807,.49*W,.763*W,2.553,.226,p.iron,mat.ironwood);
    for(const s of sides){
      lay('stile',s*.294*W,bottom+1.764,.532*W,.076,2.412,.153,p.brass,mat.bronze);
      for(let j=0;j<6;j++){
        const y=bottom+.892+j*.357;
        lay('pin',s*.292*W,y,.551*W,.061,.163,.061,p.gold,mat.gilt,0,Math.PI*.5);
        lay('rail',s*.153*W,y,.532*W,.373*W,.043,.125,p.teak,mat.oak,s*.331);
      }
    }
  }
}

function guishiGallery(work){
  const {put,mat,sides,beam}=work,p=guishiPaint;
  const {x:X,z:Z}=guishiPlan.gallery,yaw=-.179,W=2.531;
  const top=10.063,{lay,at}=courtBay(work,X,Z,yaw);
  guishiPier(work,X,Z,yaw,24.7,W,-1.471);
  guishiTruss(work,[-2.223,6.698,-25.416],[X,top,Z],2.116,5,false,true);
  guishiTruss(work,[X,top,Z],[8.982,8.354,-24.14],2.252,6);
  for(const h of [4.364,8.493,top,12.875,18.761]){
    const size=h===top?5.181:3.433;
    for(const [k,t,w,c,m]of [[-.137,.31,0,p.wood,mat.oak],[.044,.074,.21,p.brass,mat.bronze],
      [.137,.103,.08,p.ebony,mat.oak]])
      lay('plate',0,h+k,0,size+w,t,size+w,c,m);
  }
  // Four vertical posts connect the stair head and the tall roof. The
  // bells hang outside the braces at different heights on each return.
  for(const s of sides)for(const e of sides){
    const u=s*1.915,d=e*1.824;
    xuanduPost(work,...at(u,top+.036,d),2.664,.165,p.wood);
    guishiCorbel(work,courtBay(work,X,Z,yaw+(e>0?0:Math.PI)),u,12.301,1.884,.824);
    beam(...at(s*.927,7.408,e*.953),...at(u,9.791,d),.278,p.teak,mat.oak);
    guishiLantern(work,...at(s*2.503,11.02+(e<0?.29:0),e*2.371),.643,.905,1.639,0xd3984a,e<0);
    for(const k of [.1,.34]){
      if(s>0)lay('rail',0,12.415+k,d,4.573,.168,.247,p.wood,mat.oak);
      if(e>0)lay('box',u,12.437+k,0,.237,.172,4.561,p.teak,mat.oak);
    }
  }
  xuanduRoof(work,'Well',X,12.891,Z,yaw,5.47,5.232,1.791,.412,
    {grade:1,ridge:.483,trim:0x9b7a56,colour:0x675e55,finials:0});
  for(const s of sides){
    xuanduRoof(work,'BellShed',X+s*2.031,s<0?11.885:11.063,Z+2.106,yaw,3.588,2.241,1.005,.277,
      {grade:1,trim:p.iron,colour:0x584e45,finials:0});
    for(let i=0;i<4;i++){
      const h=7.433+.778*i;
      const pos=at(.963*s,h,1.379+.028*i);
      put('plate',...pos,.285,.063,.135,p.brass,mat.bronze,yaw);
      beam(...pos,...at(.984*s,h+.638,1.564),.031,p.iron,mat.iron);
    }
  }
  // A low shuttered stall fills the blind side of the main shaft.
  const house=courtBay(work,6.753,-31.356,-.294);
  house.lay('box',0,2.21,0,4.739,4.428,3.544,p.wood,mat.oak);
  guishiWindow(work,house,0,2.387,1.823,4.398,1.974,7,2,2);
  for(let j=0;j<19;j++)
    house.lay('stile',(j-9)*.245,.686,1.819,.24,1.344,.147,j%3?p.teak:p.wood,mat.ironwood);
  for(let j=-1;j<=1;j++){
    xuanduPost(work,...house.at(2.237*j,0,1.931),4.661,.179,p.wood);
    guishiCorbel(work,house,2.237*j,3.815,1.941,1.044);
  }
  house.lay('rail',0,4.423,2.37,5.032,.379,.32,p.wood,mat.ironwood);
  xuanduRoof(work,'BellStore',6.753,4.581,-31.356,-.294,6.634,6.681,2.184,.522,{grade:1,trim:p.iron});
  guishiTruss(work,[-17.63,21.633,-36.273],[4.05,18.425,-30.851],4.138,6,true);
  guishiTruss(work,[3.277,18.516,-31.236],[23.817,19.975,-35.316],4.138,6,true);
  guishiUpperFrame(work);
}
