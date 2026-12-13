/* Dark bronze, lacquer and cold black stone. Small furniture fittings and
   gallery rails use the same profiles as their larger counterparts. */
function archiveWorkshop(kit){
  const {geo,put,box,joinery,pole,turned,halo,mat,sides}=kit;
  const {sin,cos,PI}=Math,tau=2*PI;
  const ink=0x1d202c,slate=0x3a4051,red=0x562d2a,wood=0x40272a,blue=0x213448;
  const brass=0xce944b,bronze=0x855d30,gold=0xf1c778,rice=0xffdaa2;
  const {iron,brushed}=mat;
  const at=(a,r,y,x=0)=>[r*sin(a)+x*cos(a),y,r*cos(a)-x*sin(a)];
  const atWall=(a,r,y,x,width,h,d,c,k=iron)=>box(...at(a,r,y,x),width,h,d,c,k,a);
  const rim=(r,y,w,h,c,k=iron,n=72,a=0,b=tau)=>{
    for(let j=0;j<n;j++){
      const t=a+(b-a)*(j+.5)/n;
      atWall(t,r,y,0,2*r*Math.tan((b-a)/(2*n))+.012,h,w,c,k);
    }
  };
  const hoop=(r,y,d,c,k=brushed)=>{
    put('fine',0,y,0,r*2,r*2,d,c,k,0,0,PI/2);
  };
  turned('cupolaFoot',[[.376,0],[.392,.024],[.39,.144],[.353,.199],[.35,.286],
    [.304,.323],[.311,.396],[.285,.428],[.223,.429]],12);
  turned('scribeCap',[[.03,.003],[.241,0],[.252,.031],[.244,.065],[.19,.11],
    [.171,.177],[.072,.233],[.042,.269],[0,.331]],8);
  function lantern(x,y,z,s,drop=0,a=0){
    const cy=y+.431*s;
    if(drop>0)pole(x,y+.981*s+drop*.5,z,.013*s,drop+.113*s,bronze,brushed);
    put('pole',x,y+.11*s,z,.438*s,.214*s,.438*s,ink,iron,a);
    put('pole',x,cy,z,.331*s,.5*s,.331*s,rice,mat.glass,a);
    for(const dy of [.18,.246,.612,.678]){
      put('pole',x,y+dy*s,z,.397*s,.023*s,.397*s,brass,brushed,a);
    }
    for(let j=0;j<6;j++){
      const q=a+j*PI/3;
      box(x+.171*s*sin(q),cy,z+.171*s*cos(q),.027*s,.501*s,.031*s,bronze,brushed,q);
    }
    put('scribeCap',x,y+.684*s,z,s,s,s,bronze,brushed,a);
    if(s>.52)halo(x,cy,z,s*2.927,0xffaf4d);
  }
  function stanchion(x,y,z,a=0,s=1,light=false){
    joinery(x,y+.104*s,z,.298*s,.21*s,.293*s,ink,iron,a);
    joinery(x,y+.199*s,z,.271*s,.04*s,.271*s,brass,brushed,a);
    joinery(x,y+.562*s,z,.156*s,.987*s,.159*s,red,iron,a);
    joinery(x,y+1.067*s,z,.241*s,.081*s,.241*s,bronze,brushed,a);
    if(light)lantern(x,y+1.109*s,z,.531*s,0,a);
    else put('cap',x,y+1.143*s,z,.213*s,.144*s,.213*s,bronze,brushed,a);
  }
  function radialPost(a,r,y,h,s=1){
    const [x,,z]=at(a,r,y);
    put('shaft',x,y+h/2,z,s*.47,h,s*.47,blue,iron,a);
    for(const side of sides){
      const Y=side>0?y:y+h;
      put('cupolaFoot',x,Y,z,s,s,s,bronze,brushed,a,0,side<0?PI:0);
      for(const dy of [.46,.577])put('pole',x,Y+side*dy*s,z,s*.512,.036*s,.512,brass,brushed,a);
    }
    for(const k of sides){
      box(...at(a,r-.226*s,y+h/2,.07*s*k),.023*s,h-1.16*s,.017*s,brass,brushed,a);
    }
  }
  for(const key of ['drawer','tablet','backing','shelf','clasp'])geo[key]=geo.box.clone();
  return {ink,slate,red,wood,blue,brass,bronze,gold,rice,at,atWall,rim,hoop,lantern,stanchion,radialPost};
}

function buildArchiveDrum(kit,shop,random){
  const {put,beam,patch,roundBeam,line,mat,sides,disk}=kit;
  const {ink,slate,wood,blue,brass,bronze,gold,at,atWall,rim,hoop,lantern,stanchion,radialPost}=shop;
  const {iron,brushed}=mat;
  const {top,depth,inner,outer,balcony}=archivePlan;
  const {sin,cos,PI,tan}=Math,tau=2*PI;
  // Below the balcony each cubby holds a drawer. The outward set-back,
  // label, bevelled edge, inset handles and dark crevices remain legible
  // when crossing either stair or looking down the well.
  const bays=24,step=tau/bays;
  function shelving(a,width,y,rows,columns,high){
    const dh=high?1.086:1.17,dw=width/columns;
    const height=rows*dh;
    atWall(a,outer+.37,y+.5*height,0,width,height,.264,ink,iron);
    for(let j=0;j<=rows;j++){
      put('shelf',...at(a,outer-.191,y+j*dh),width+.015,.126,.931,wood,iron,a);
      atWall(a,outer-.659,y+j*dh+.039,0,width,.025,.031,bronze,brushed);
    }
    for(let k=0;k<=columns;k++){
      const x=k*dw-width*.5;
      put('shelf',...at(a,outer-.217,y+.5*height,x),.113,height,.803,wood,iron,a);
      if(k===columns)continue;
      for(let j=0;j<rows;j++){
        const h=y+(j+.5)*dh,u=x+.5*dw;
        if(random()<.046)continue;
        const taper=random(),r=outer-.239-taper**13*.356;
        const tint=[0x423636,0x2b2c39,0x3c3642,0x35343c][Math.floor(random()*4)];
        put('drawer',...at(a,r,h,u),dw-.165,dh-.183,.588,tint,mat.drawer,a+PI);
        if(!high||random()>.684){
          put('clasp',...at(a,r-.339,h-.126,u),.186,.102,.11,bronze,brushed,a);
        }
      }
    }
  }
  for(let i=0;i<bays;i++){
    const a=i*step,b=a+step/2;
    const opening=cos(a)<-.916;
    const w=2*outer*tan(step/2);
    atWall(a,outer+.994,depth+(top-depth)/2,0,w+.836,top-depth,.851,blue,mat.slate);
    radialPost(b,outer-.404,depth,top-depth,1.822);
    shelving(a,w-.273,depth+.292,14,6,false);
    if(!opening){
      shelving(a,w-.352,balcony+.182,10,6,true);
      shelving(a,w-.352,18.864,7,6,true);
      atWall(a,outer-.254,28.593,0,w-.324,2.67,.343,slate,mat.vault);
      atWall(a,outer-.291,33.161,0,w-.233,5.314,.451,blue,iron);
      for(const u of [-1,0,1]){
        atWall(a,outer-.547,33.161,u*2.212,2.028,4.816,.187,ink,iron);
        atWall(a,outer-.661,33.161,u*2.212,1.954,4.527,.08,wood,mat.gilded);
      }
      for(const side of sides){
        const x=side*(w*.5-.557);
        atWall(a,outer-.826,18.11,x,.168,22.75,.177,bronze,brushed);
        atWall(a,outer-.942,18.11,x,.031,22.75,.019,gold,brushed);
        put('shield',...at(a,outer-1.076,9.16,x),.402,.967,.143,brass,brushed,a);
        lantern(...at(a,outer-1.024,11.526,x*.812),1.184,3.721,a);
      }
    }
    for(const [y,h,d,c,k] of [[balcony-.627,1.146,1.671,slate,iron],[balcony-.166,.194,1.831,bronze,brushed],
      [17.238,.826,1.43,blue,iron],[17.681,.136,1.612,brass,brushed],[18.143,.798,1.672,slate,iron],
      [26.827,.684,1.35,blue,iron],[27.267,.143,1.571,bronze,brushed],[30.223,.462,1.551,blue,iron],
      [36.359,.984,1.854,ink,iron],[36.924,.182,2.109,brass,brushed]]){
      atWall(a,outer-.321,y,0,w+.073,h,d,c,k);
    }
    // The inner upper galleries are open at the stairs and at the index.
    if(opening)continue;
    for(const y of [balcony,18.541]){
      const r=y===balcony?inner:26.502,w=r*tan(step/2);
      atWall(a,r,y-.316,0,2*w+.062,.533,.311,slate,iron);
      atWall(a,r-.092,y-.099,0,2*w+.021,.099,.19,brass,brushed);
      const isStair=y===balcony&&(i===6||i===18);
      for(const side of sides){
        const end=side*w;
        beam(...at(a,r+.016,y-.526,end*.709),...at(a,outer-.948,y-2.582,end*.709),.291,bronze,brushed);
        if(!isStair)stanchion(...at(a,r,y,side*w*.49),a,1.159,false);
        else{
          const gap=2.216;
          const x=side*(w+gap)*.5;
          atWall(a,r,y+.25,x,w-gap,.186,.171,blue,iron);
          atWall(a,r,y+1.045,x,w-gap,.128,.16,wood,iron);
          atWall(a,r,y+1.125,x,w-gap,.033,.176,brass,brushed);
        }
      }
      if(!isStair){
        for(const [dy,h,d,c,k] of [[.234,.156,.171,blue,iron],[.867,.094,.111,bronze,brushed],
          [1.124,.184,.221,wood,iron],[1.224,.038,.268,brass,brushed]]){
          atWall(a,r,y+dy,0,2*w+.003,h,d,c,k);
        }
        for(let j=-7;j<=7;j++){
          atWall(a,r,y+.587,j*w/8,.061,.711,.088,blue,iron);
          if(j%3===0)put('shield',...at(a,r-.057,y+.639,j*w/8),.208,.413,.133,brass,brushed,a);
        }
      }
      stanchion(...at(b,r/cos(step/2),y),b,1.161,i%2===0);
    }
  }

  // Two unbroken annular floors, except at the tall back of the index.
  for(const [key,r,y] of [['gallery',inner,balcony],['loft',26.502,18.541]]){
    patch(key,144,3,(u,v)=>{
      const a=(u-.5)*step*21;
      const r0=r/cos(a-step*Math.round(a/step));
      return [...at(a,r0+v*(outer-r0),y),u*64,v*2.6];
    });
    put(key,0,0,0,1,1,1,slate,mat.slate);
    rim(r,y-.41,.162,.078,bronze,brushed,84,-10.5*step,10.5*step);
  }
  disk(0,depth-.234,0,outer+.713,.392,ink,iron);
  for(const r of [15.2,19.8,22.93,26.89])hoop(r,depth+.023,.146,bronze);

  // Three intertwined, lettered strands rise around each bearing. Boxes
  // follow the helix tangent and use the same spiral for their brass spines.
  for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8+(i===3?-.267:i===4?.267:0),r=20.714;
    const [x,,z]=at(a,r,0);
    put('shaft',x,(top+depth)*.5,z,1.696,top-depth,1.696,ink,iron,a);
    for(const y of [depth+.73,top-1.881]){
      for(const [dy,h,w,c] of [[-.662,.243,4.281,bronze],[-.21,.662,3.953,blue],
        [.081,.092,4.032,brass],[.44,.532,3.694,slate],[.736,.106,3.653,bronze]]){
        put('pole',x,y+dy,z,w,h,w,c,dy===.44?iron:brushed,a);
      }
    }
    const bottom=depth+1.439,high=top-2.626-bottom;
    for(let arm=0;arm<3;arm++){
      const phase=arm*tau/3+a;
      const count=62,turn=1.644*tau;
      const slope=-Math.atan(1.315*turn/high);
      const pt=(t,d,offset=0)=>{
        const b=phase+t*turn;
        return [x+d*sin(b)+offset*cos(b),bottom+high*t,z+d*cos(b)-offset*sin(b)];
      };
      for(const s of sides){
        line(t=>pt(t,1.417,s*.451),97,.071,bronze,brushed);
        line(t=>pt(t,1.339,s*.529),97,.032,brass,brushed);
      }
      for(let j=0;j<count;j++){
        const t=(j+.5)/count;
        const b=phase+turn*t;
        const code=(j+arm*count+i*7)%archiveLetters.length;
        put('tablet',...pt(t,1.245),1.044,high/count*.957,.748,code<<16|0x4638,mat.inscribed,b,slope);
        put('backing',...pt(t,1.166),1.133,.071,.626,bronze,brushed,b,slope);
        if(j%4===0)put('shield',...pt(t,1.361,-.63),.177,.43,.162,brass,brushed,b,slope);
      }
    }
    for(const h of [-3.213,6.98,16.891,26.354]){
      const y=h+random()*.541;
      for(const s of sides){
        const X=x-sin(a)*1.691+s*cos(a)*1.183,Z=z-cos(a)*1.691-s*sin(a)*1.183;
        roundBeam([x,y+.173,z],[X,y+.173,Z],.074,bronze,brushed);
        lantern(X,y-.315,Z,.891,0,a);
      }
    }
  }

  // The oculus has three projecting cornices and an open grille. Its gaps
  // are actual apertures in the shadow camera, which lights the dust below.
  patch('vaultTop',144,16,(u,v)=>{
    const r=8.432+v*22.457;
    return [...at(u*tau,r,top+4.77*(1.-v)**1.53),u*53,v*8.5];
  });
  put('vaultTop',0,0,0,1,1,1,blue,mat.slate);
  for(let j=0;j<48;j++){
    const a=tau*j/48;
    line(t=>at(a,8.431+22.19*t,top-.178+4.77*(1-t)**1.53),13,j%2?.109:.189,j%2?bronze:ink,j%2?brushed:iron);
    if(j%3===0){
      const h=top-5.97-1.714*cos(j*1.2);
      lantern(...at(a,15.926,h),1.488,top-h+.941,a);
    }
  }
  for(const [r,y,h,w,c,k] of [[8.48,4.251,.853,.941,ink,iron],
    [8.343,3.738,.249,1.173,brass,brushed],[7.817,3.52,.167,.422,blue,iron],
    [21.479,-1.118,.613,.726,ink,iron],[21.471,-1.551,.173,.813,brass,brushed],
    [29.17,-.763,.622,.576,bronze,brushed]])rim(r,top+y,w,h,c,k);
  for(let j=0;j<16;j++){
    const a=tau*j/16;
    beam(...at(a,8.246,top+4.631),...at(a+.189,2.482,top+4.72),.196,bronze,brushed);
  }
  rim(2.442,top+4.616,.284,.312,gold,brushed,32);
  for(let i=0;i<1752;i++){
    const a=random()*tau,r=Math.sqrt(random())*16.2,h=.792+random()**1.46*38.22;
    const s=.012+.032*random();
    put('ember',...at(a,r,h),s,s,s,i%2?0xc3dfff:0xffc881,mat.thread,a);
  }
}
