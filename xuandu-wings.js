// Fold the two ends of each long roof independently. The front runs down
// over the stairs, the far end turns up to meet the rear transverse ridge.
function xuanduWings(work){
  const {T,put,box,beam,line,turned,patch,geo,sides,mat:m}=work;
  const {cos,sin,PI,abs,max,min,round,hypot,sqrt}=Math;
  const c=xuanduPaint,{platform,back,front,run}=xuanduPlan.hall;
  const hallEdge=15.86,ridge=20.48,outer=25.92,edge=26.7,high=2.86;
  const heel=12.06,toe=27.91,z0=-14.05,z1=10.14;
  const stations=[-12,-8.9,-4.4,.1,4.6,8.96],stairs=[-7.25,7.25];
  const limestone=0x999588,basalt=0x6b6c66,ice=0xaccabd;
  const timber=(x,y,z,w,h,d,tint=c.wood)=>box(x,y,z,w,h,d,tint,m.oak);
  const metal=(x,y,z,w,h,d,tint=c.brass)=>box(x,y,z,w,h,d,tint,m.bronze);
  const ashlar=(x,y,z,w,h,d,tint=c.stone)=>box(x,y,z,w,h,d,tint,m.ashlar);
  const rolls=66,depth=.246;
  const end=z=>max(0,(z-7.95)/(z1-7.95));
  const returnAt=z=>max(0,(-8.8-z)/(-8.8-z0))**1.82;
  function crown(z){
    return 9.51+.255*min(1,max(0,(z-2)/5.95))**2-2.01*end(z)**1.63-.41*returnAt(z);
  }
  function height(x,z){
    const inner=x<ridge,t=inner?(x-heel)/(ridge-heel):(toe-x)/(toe-ridge);
    const eave=(inner?4.01:5.62)-(inner?.123:.061)*max(0,(z-6.5)/(z1-6.5))**2;
    const curl=(inner?.397:.437)*max(0,1-t/.244)**2.2;
    const rear=returnAt(z),lift=(8.41-eave)*rear;
    const fall=(inner?.088:.146)*t+(inner?.912:.854)*t*t;
    return eave+lift+curl*(1-rear)+(crown(z)-eave-lift)*fall;
  }
  const tile=(u,t)=>.019+.048*max(0,cos(u*rolls*PI*2))**.71*(1-.48*t);

  // Each slope is a closed shell up to the common ridge. Its underside
  // uses the same stations along the eaves so the return has no open seam.
  function roof(s){
    for(const a of [heel,toe]){
      const inner=a===heel,span=ridge-a,dir=s*Math.sign(span);
      const key='xtPort'+(s<0?'West':'East')+(inner?'In':'Out');
      const slope=(u,t)=>{
        const x=a+span*t,z=z0+(z1-z0)*u;
        return [s*x,height(x,z),z];
      };
      const sheet=(part,n,rows,point,reverse,colour,mode)=>{
        const name=key+part;
        patch(name,n,rows,(u,t)=>point(reverse?1-u:u,t),false);
        put(name,0,0,0,1,1,1,colour,mode);
      };
      const n=rolls*3;
      sheet('Tiles',n,11,(u,t)=>{
        const [x,y,z]=slope(u,t);
        return [x,y+tile(u,t),z,rolls*u,abs(span)*t/.326];
      },dir>0,c.slate,m.glaze);
      sheet('Soffit',n,5,(u,t)=>{
        const [x,y,z]=slope(u,t);
        return [x,y-depth,z,z,t*abs(span)];
      },dir<0,c.wood,m.oak);
      sheet('Fascia',n,1,(u,v)=>{
        const [x,y,z]=slope(u,0);
        return [x,y+(v?tile(u,0):-depth),z,z,v];
      },dir>0,c.soot,m.inkwood);
      for(const f of sides){
        const u=(f+1)/2,z=u?z1:z0;
        // The edge touches two surfaces of unequal resolution. March both
        // sets of knots to seal it without a gap at the upturned ends.
        const p=[],uv=[],index=[];
        for(const top of [true,false]){
          const count=top?11:5;
          for(let j=0;j<=count;j++){
            const t=j/count,[x,y]=slope(u,t);
            p.push(x,y+(top?tile(u,t):-depth),z);
            uv.push(t*abs(span),top?1:0);
          }
        }
        let i=0,j=0;
        while(i<11||j<5){
          const l=i,b=12+j;
          const next=(i+1)*5<=(j+1)*11?++i:12+(++j);
          if(f===dir)index.push(l,b,next);else index.push(l,next,b);
        }
        const name=key+(f>0?'Barge':'Rear');
        geo[name]=work.surfaceGeometry(p,uv,index);
        put(name,0,0,0,1,1,1,c.wood,m.oak);
        const trim=(t,dy,out)=>{
          const x=a+span*t;
          return [s*x,height(x,z)+dy,z+f*out];
        };
        line(t=>trim(t,.085,.009),18,.107,c.brass,m.gilt);
        line(t=>trim(t,-.147,.047),18,.133,c.iron,m.bronze);
        line(t=>trim(t,-.302,.004),18,.093,c.teak,m.oak);
        for(let k=1;k<20;k++){
          const pt=trim(k/20,-.134,.168);
          put('shield',...pt,.09,.127,.052,c.gold,m.gilt,0,PI/4);
        }
      }
      for(const [y,r,col,mode] of [[-.034,.063,c.brass,m.gilt],[-depth,.081,c.teak,m.oak]]){
        line(u=>{
          const z=z0+(z1-z0)*u;
          return [s*a,height(a,z)+y,z];
        },32,r,col,mode);
      }
      for(let k=1;k<rolls;k++){
        const u=k/rolls,[x,y,z]=slope(u,0);
        put('pin',x-dir*.039,y-.087,z,.158,.155,.158,c.iron,m.bronze,-dir*PI/2,0,PI/2);
        put('shield',x-dir*.123,y-.081,z,.05,.093,.085,c.brass,m.gilt);
        if(k%2){
          for(let j=0;j<4;j++){
            const [X,Y]=slope(u,(j+1)/4),[A,B]=slope(u,j/4);
            beam(A,B-depth-.035,z,X,Y-depth-.035,z,.114,c.teak,m.oak);
          }
        }
      }
    }
    for(const [offset,r,tint,mode] of [[.091,.192,c.iron,m.bronze],[.243,.077,c.gold,m.gilt]]){
      line(t=>{
        const z=z0+(z1-z0)*t;
        return [s*ridge,crown(z)+offset,z];
      },42,r,tint,mode);
    }
    // Purlins bend up under the rear crest. The front tie at the gable
    // seats the timber below the overhanging bronze shoe.
    for(const x of [13.18,16.72,ridge,23.43,outer]){
      const y=z=>height(x,z)-(x===ridge?.466:.382);
      for(const [a,b,n] of [[-13.99,-8.8,6],[-8.8,6.5,1],[6.5,10.12,6]]){
        for(let j=0;j<n;j++){
          const v=a+(b-a)*j/n,u=a+(b-a)*(j+1)/n;
          beam(s*x,y(v),v,s*x,y(u),u,x===ridge?.394:.216,c.wood,m.oak);
        }
      }
    }
  }

  // Stepped bronze lotus shoe, throat and an open split-leaf cap.
  turned('xtPortUrn',[[.215,0],[.406,.052],[.418,.147],[.305,.201],[.261,.316],
    [.319,.373],[.335,.456],[.212,.498],[.19,.772],[.287,.806],[.27,.912],
    [.148,1.027],[.148,1.208],[.076,1.295]],24);
  const jewel=courtCasting(work,'xtPortJewel');
  jewel.pair([[.016,1.103,0,.087,.093],[.238,1.334,0,.098,.106],
    [.303,1.553,0,.095,.085],[.224,1.807,0,.068,.064],
    [.097,2.003,0,.024,.037]],c.brass,m.bronze,[[0,.022,c.gold]],3);
  const tips=courtCasting(work,'xtPortTips');
  tips.pair([[27.51,8.434,-14.05,.123,.147],[27.853,8.645,-14.056,.166,.15],
    [28.124,9.113,-14.096,.159,.125],[28.334,9.413,-14.133,.104,.087],
    [28.745,9.695,-14.194,.021,.032]],c.brass,m.bronze,[[0,.024,c.gold]],4);
  tips.pair([[27.664,8.458,-13.995,.064,.084],[27.703,8.981,-13.983,.131,.079],
    [28.023,9.221,-14.02,.053,.041],[28.223,9.59,-14.051,.018,.038]],
    c.gold,m.gilt,[],3);
  tips.pair([[12.634,4.005,10.146,.121,.12],[12.068,4.213,10.184,.148,.119],
    [11.831,4.544,10.172,.106,.103],[11.563,4.801,10.128,.042,.052]],
    c.brass,m.bronze,[[0,.022,c.gold]],4);
  tips.finish();
  function crest(s){
    const x=s*ridge,y=9.794,z=7.914;
    put('plate',x,y+.031,z,.883,.264,1.015,c.iron,m.bronze);
    put('xtPortUrn',x,y+.133,z,1,1,1,c.brass,m.bronze);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      put('shield',x+.253*sin(a),y+.447,z+.253*cos(a),.209,.361,.097,c.gold,m.gilt,a);
    }
    jewel.finish(x,y+.133,z);
    put('pin',x,y+1.692,z,.075,.919,.075,c.iron,m.bronze);
    put('bead',x,y+1.667,z,.329,.386,.329,c.celadon,m.jade);
    put('bead',x,y+2.139,z,.239,.269,.239,c.gold,m.gilt);
    put('shield',x,y+2.374,z,.218,.422,.218,c.brass,m.gilt);
    put('finial',x,9.252,z0+.25,.491,.48,.532,c.brass,m.bronze,PI/2);
    put('finial',s*toe,height(toe,z1)+.066,z1,.296,.278,.36,c.brass,m.bronze,s>0?0:PI);
  }

  // The high floor rides on timber trestles. Leave the cross braces exposed
  // beneath the floor and stop the low stone course at the hall's exact edge.
  function floors(s){
    const mid=(ridge+hallEdge)/2;
    ashlar(s*mid,.096,0,ridge-hallEdge,.192,20,basalt);
    ashlar(s*mid,.641,0,ridge-hallEdge-.04,.898,19.74);
    ashlar(s*mid,1.121,0,ridge-hallEdge-.02,.062,19.89,basalt);
    for(let j=0;j<10;j++)for(let k=0;k<3;k++){
      const w=(ridge-hallEdge)/3;
      ashlar(s*(hallEdge+(k+.5)*w),platform-.104,2*j-9,w-.007,.208,1.993,
        (k+j)%6?limestone:0x918e84);
    }
    ashlar(s*14.42,.551,-11.24,3.72,1.102,2.48,basalt);
    ashlar(s*14.42,1.231,-11.24,3.83,.258,2.47,limestone);
    const midDeck=(ridge+edge)*.5,w=edge-ridge;
    const zBack=-12.48,zFront=9.98,length=zFront-zBack,center=(zBack+zFront)*.5;
    timber(s*midDeck,high-.222,center,w,.245,length,c.soot);
    const n=16;
    for(let i=0;i<n;i++){
      const u=ridge+(i+.5)*w/n;
      timber(s*u,high-.05,center,w/n-.006,.1,length-.01,i%5?c.teak:0x795239);
    }
    for(const x of [ridge+.13,23.27,outer,edge-.12]){
      timber(s*x,high-.471,center,.234,.332,length+.035);
    }
    for(const z of stations){
      timber(s*midDeck,high-.659,z,w+.125,.278,.293,c.teak);
      if(z<back)continue;
      timber(s*(ridge-.192),platform+.064,z,.707,.125,.447);
    }
    for(const z of [zBack,zFront]){
      put('rail',s*midDeck,high-.257,z,w+.092,.426,.137,c.wood,m.oak);
      metal(s*midDeck,high-.141,z,w+.09,.038,.148);
    }
    const piers=[ridge,23.27,outer];
    for(const x of piers){
      for(const z of stations){
        const floor=x===ridge&&z>=back?platform:0;
        ashlar(s*x,floor+.133,z,.503,.266,.503,basalt);
        ashlar(s*x,floor+.294,z,.549,.082,.548);
        const base=floor+.335,top=high-.531;
        put('stile',s*x,(top+base)/2,z,.289,top-base,.278,c.wood,m.oak);
        if(x!==23.27){
          const d=x===ridge?1:-1;
          beam(s*x,top-.624,z,s*(x+d*.961),top-.033,z,.156,c.teak,m.oak);
        }
      }
    }
    for(let j=0;j<stations.length-1;j++){
      const a=stations[j],b=stations[j+1];
      for(const q of sides){
        const v=q===1?a:b;
        beam(s*outer,1.079,v,s*outer,high-.527,v+q*1.29,.163,c.wood,m.oak);
      }
    }
  }

  // Work in the run of a stair or rail. Sloping cap rails keep the same
  // profile and timber spacing as the horizontal ones on both landings.
  function railing(x,y,z,X,Y,Z,panels=true){
    const dx=X-x,dz=Z-z,dy=Y-y,run=hypot(dx,dz),len=hypot(run,dy);
    const yaw=Math.atan2(-dz,dx),roll=Math.atan2(dy,run);
    const n=max(1,round(run/(panels?1.489:1.278)));
    const mid=(shape,t,offset,w,h,d,col,mode,rz=0)=>
      put(shape,x+t*dx,y+t*dy+offset,z+t*dz,w,h,d,col,mode,yaw,rz);
    for(const [a,h,d,col,mode] of [[.183,.109,.121,c.wood,m.oak],
      [.668,.052,.071,c.teak,m.oak],[.881,.113,.157,c.wood,m.oak],
      [.944,.026,.142,c.brass,m.bronze]]){
      mid(a===.881?'rail':'box',.5,a,len,h,d,col,mode,roll);
    }
    for(let i=0;i<=n;i++){
      const t=i/n;
      mid('box',t,.468,.114,.987,.115,c.teak,m.oak);
      mid('box',t,.979,.142,.081,.148,c.iron,m.bronze);
      if(i===n)break;
      for(const q of sides){
        mid('box',(i+.5+.247*q)/n,.429,.045,.496,.058,c.wood,m.oak);
      }
      if(panels){
        mid('box',(i+.5)/n,.434,run/n*.497,.049,.069,c.teak,m.oak);
        mid('box',(i+.5)/n,.434,.234,.234,.086,c.green,m.jade,PI/4);
        mid('shield',(i+.5)/n,.434,.184,.185,.138,c.brass,m.gilt);
      }else{
        mid('box',(i+.5)/n,.427,.052,.465,.06,c.wood,m.oak);
      }
    }
  }
  function steps(s){
    const start=16.64,rise=high-platform,n=9,going=(ridge-start)/n;
    for(const z of stairs){
      for(let j=0;j<n;j++){
        const x=s*(start+going*(j+.5)),h=rise*(j+1)/n;
        timber(x,platform+h-.123,z,going-.007,.144,2.287);
        put('rail',x,platform+h-.03,z,2.374,.061,going+.01,c.teak,m.oak,PI/2);
        metal(s*(abs(x)-going*.5+.017),platform+h-.058,z,.039,.035,2.358);
      }
      for(const f of sides){
        const v=z+f*1.095;
        beam(s*start,platform+.047,v,s*ridge,high-.118,v,.196,c.wood,m.oak);
        railing(s*start,platform+.057,v,s*ridge,high,v,false);
      }
    }
    // The original balustrade crosses the back of the main platform.
    // The descent stays outside that run and does not cut through it.
    for(let j=0;j<8;j++){
      const h=platform*(8-j)/8,z=back-run*(j+.5)/8;
      ashlar(s*17.76,(h-.08)/2,z,2.4,h-.08,run/8-.005,basalt);
      put('rail',s*17.76,h-.041,z,2.454,.082,run/8-.001,limestone,m.ashlar);
    }
    for(const x of [16.452,19.068]){
      beam(s*x,.127,back-run,s*x,platform+.099,back,.192,c.stone,m.ashlar);
      railing(s*x,.127,back-run,s*x,platform+.099,back,false);
    }
    railing(s*12.777,platform,-12.231,s*16.268,platform,-12.231);
    railing(s*12.779,platform,-12.037,s*12.779,platform,-10.136);
    railing(s*15.77,platform,9.573,s*20.314,platform,9.573);
    railing(s*19.262,platform,-9.751,s*20.319,platform,-9.751);
    for(const [a,b] of [[-11.815,-8.48],[-6.029,6.029],[8.48,9.45]]){
      railing(s*20.638,high,a,s*20.638,high,b);
    }
    railing(s*26.353,high,-12.149,s*26.353,high,9.583);
  }

  // The stepped arms sit between the round column head and the underside
  // of its longitudinal purlin. Only the two exposed faces carry gilt keys.
  turned('xtPortBase',[[.298,0],[.308,.073],[.28,.125],[.245,.147],
    [.227,.182],[.245,.226],[.225,.247],[.179,.27]],14);
  function support(s,x,z){
    const base=x===13.18?platform:high,scale=x===ridge?1.21:x===outer?1:.92;
    const cap=height(x,z)-(x===ridge?.687:.493);
    const h=x===13.18?.297:.539,top=cap-h;
    const X=s*x;
    put('pole',X,(top+base)/2,z,.358*scale,top-base,.358*scale,c.wood,m.oak);
    put('xtPortBase',X,base,z,scale,scale,scale,c.stone,m.ashlar);
    for(const y of [base+.299*scale,top-.178]){
      put('pole',X,y,z,.389*scale,.112,.389*scale,c.iron,m.bronze);
      put('pole',X,y+.052,z,.401*scale,.024,.401*scale,c.brass,m.gilt);
    }
    const d=x===13.18?-s:s;
    const {lay,at}=courtBay(work,X,z,d*PI/2);
    const block=(u,y,v,w,h,t,tint=c.teak,mode=m.oak)=>
      lay('box',u,top+y,v,w,h,t,tint,mode);
    block(0,.026,0,.468,.147,.468,c.iron,m.bronze);
    for(let j=0;j<(x===13.18?1:2);j++){
      const u=.38+.235*j,y=.135+.235*j,v=.212*j;
      block(0,y,v,u*2,.139,.243,j?c.wood:c.green,j?m.oak:m.jade);
      block(0,y+.027,v+.111,.171,.136,.894);
      for(const q of sides){
        block(u*q*.796,y+.039,v+.127,.157,.125,.611,c.wood);
        block(u*q*.796,y+.117,v+.267,.196,.103,.207,c.green,m.jade);
        block(u*q*.796,y+.037,v+.433,.102,.072,.031,c.brass,m.bronze);
      }
    }
    if(x!==13.18){
      beam(...at(0,top-.115,-.029),...at(0,cap+.033,.912),.157,c.teak,m.oak);
    }
  }

  // A pierced wooden spandrel accepts the bronze reveal on both faces.
  // Narrow opal strips light the spaces between stiles without filling
  // the opening. Lattice and rim are visible again from the inner gallery.
  const moonX=(outer+ridge)/2,moonY=4.4,width=outer-ridge,head=5.548;
  const frame=new T.Shape(),opening=new T.Path();
  frame.moveTo(-width/2,high-moonY);
  frame.lineTo(width/2,high-moonY);
  frame.lineTo(width/2,head-moonY);
  frame.lineTo(-width/2,head-moonY);
  frame.closePath();
  for(let j=0;j<56;j++){
    const a=-j*PI/28;
    if(j===0)opening.moveTo(.878,0);
    else opening.lineTo(.878*cos(a),.878*sin(a));
  }
  opening.closePath();
  frame.holes.push(opening);
  geo.xtPortMoon=new T.ExtrudeGeometry(frame,{depth:.204,bevelEnabled:false,curveSegments:28});
  geo.xtPortMoon.translate(0,0,-.102);
  turned('xtPortReveal',[[.837,-.172],[.929,-.144],[.936,-.093],[.899,-.069],
    [.907,.061],[.951,.094],[.975,.144],[.948,.188],[.858,.198],[.812,.151],
    [.802,.083],[.802,-.131],[.837,-.172]],48);
  for(const name of ['xtPortUrn','xtPortBase','xtPortReveal'])geo[name].normalizeNormals();

  function gable(s,z,f){
    const X=s*moonX,yaw=f>0?0:PI;
    const {lay}=courtBay(work,X,z,yaw);
    lay('xtPortMoon',0,moonY,0,1,1,1,c.wood,m.oak);
    lay('xtPortReveal',0,moonY,0,1,1,1,c.iron,m.bronze,0,PI/2);
    for(const q of sides){
      const d=q>0?.196:-.157;
      lay('fine',0,moonY,d,q>0?1.844:1.755,q>0?1.844:1.755,3.3,c.gold,m.gilt);
      for(const u of [-1.991,-1.263,1.263,1.991]){
        lay('stile',u,4.242,q*.113,.12,2.354,.114,c.teak,m.oak);
        lay('box',u,4.188,q*.176,.226,.226,.055,c.green,m.jade,PI/4);
        lay('shield',u,4.188,q*.215,.156,.211,.077,c.brass,m.gilt);
      }
      for(const y of [3.091,5.481]){
        lay('rail',0,y,q*.142,width+.147,.175,.183,c.teak,m.oak);
        lay('box',0,y+.039,q*.224,width+.154,.036,.041,c.brass,m.bronze);
      }
      lay('box',q*1.913,3.391,.117,1.501,.069,.065,c.brass,m.bronze);
    }
    for(let i=-4;i<=4;i++){
      const x=i*.172,h=sqrt(.84**2-x*x);
      lay('stile',x,moonY,.026,.049,h*2,.071,i%2?c.wood:c.green,i%2?m.oak:m.jade);
      if(i<4){
        const u=x+.086,H=sqrt(.824**2-u*u);
        lay('box',u,moonY,-.024,.071,H*2,.039,ice,m.opal);
      }
    }
    for(const q of sides){
      lay('box',0,moonY+q*.473,.057,1.373,.043,.05,c.brass,m.bronze);
      for(const a of [-1,1]){
        lay('box',a*.346,moonY+q*.427,.078,.137,.137,.034,c.green,m.jade,PI/4);
      }
    }
    // Fit the gable to the sampled soffit, even where its rake changes
    // between opposite ends of the roof. A separate rake covers the joint.
    const key='xtPortGable'+(f===1?'South':'North');
    const rake=x=>height(x,z)-.347;
    if(!geo[key]){
      const face=new T.Shape();
      face.moveTo(-width/2,head);
      face.lineTo(width/2,head);
      for(let i=10;i>=0;i--){
        const x=ridge+width*i/10;
        face.lineTo(x-moonX,rake(x));
      }
      face.closePath();
      geo[key]=new T.ExtrudeGeometry(face,{depth:.187,bevelEnabled:false});
      geo[key].translate(0,0,-.0935);
    }
    put(key,X,0,z,1,1,1,c.pale,m.plaster,s<0?PI:0);
    for(let i=0;i<10;i++){
      const a=ridge+width*i/10,b=a+width/10;
      beam(s*a,rake(a)-.018,z+f*.096,s*b,rake(b)-.018,z+f*.096,.161,c.teak,m.oak);
    }
    for(let i=1;i<13;i++){
      const x=ridge+i*width/13,h=rake(x)-head;
      if(h>.207)timber(s*x,head+h/2,z+f*.107,.052,h,.075,c.green);
    }
    const endH=rake(ridge+.216)-head;
    timber(s*(ridge+.105),head+endH*.5,z+f*.184,.287,endH,.186);
    for(const q of sides){
      timber(s*(moonX+q*width/2),4.154,z+f*.165,.174,2.588,.177,c.teak);
    }
  }

  function sideBays(s){
    const {lay}=courtBay(work,s*outer,0,s*PI/2);
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i],span=b-a,u=-s*(a+b)/2;
      // The east gallery opens over the water. The western bays have
      // paper lower lights and raised, openwork transoms.
      const paper=s<0;
      if(paper){
        lay('box',u,3.312,0,span-.226,.901,.147,c.wood,m.oak);
        lay('box',u,4.349,0,span-.254,1.214,.064,0xd4c7ab,m.rice);
        for(const q of sides){
          lay('plate',u,3.318,q*.082,span-.541,.533,.059,c.teak,m.oak);
          for(const y of [3.001,3.722,4.873]){
            lay('rail',u,y,q*.117,span-.286,.124,.117,c.teak,m.oak);
          }
          for(const dir of sides){
            lay('box',u+dir*span*.234,4.294,q*.077,.336,.336,.079,c.green,m.jade,PI/4);
            lay('shield',u+dir*span*.234,4.294,q*.137,.203,.22,.09,c.brass,m.gilt);
          }
        }
        const count=round(span/.289);
        for(let j=1;j<count;j++){
          lay('box',u+span*(j/count-.5),4.32,0,j%3?.048:.071,1.142,.139,c.wood,m.oak);
        }
      }
      lay('rail',u,5.068,0,span-.198,.168,.214,c.wood,m.oak);
      lay('box',u,5.144,0,span-.183,.043,.223,c.green,m.jade);
      const yMax=z=>height(outer,z)-.519;
      for(let j=1;j<12;j++){
        const z=a+span*j/12,h=yMax(z)-5.12;
        if(h>.081)timber(s*outer,5.12+h*.5,z,.086,h,.076,c.teak);
      }
    }
  }

  for(const s of sides){
    floors(s);
    steps(s);
    roof(s);
    crest(s);
    for(const z of stations){
      for(const x of [13.18,ridge,outer])support(s,x,z);
      // The tie turns upwards above the stairs. The end gables have
      // their own lintels, leaving the full diameter of the lights clear.
      const tie=max(3.565,height(13.18,z)-.673);
      for(const [a,b,base,slope] of [[13.18,16.72,tie,0],[16.72,ridge,tie,.773],[ridge,outer,height(outer,z)-.745,0]]){
        if(a===ridge&&(z===stations[0]||z===stations[stations.length-1]))continue;
        const level=u=>base+(u-a)*slope;
        beam(s*a,base,z,s*b,level(b),z,.204,c.wood,m.oak);
        for(const f of sides)beam(s*a,base-.049,z+f*.102,s*b,level(b)-.049,z+f*.102,.032,c.iron,m.bronze);
        for(const q of sides){
          const u=(a+b)/2+q*(b-a)*.228,y=level(u),h=height(u,z)-.326-y;
          timber(s*u,y+h/2,z,.159,h,.169,c.teak);
          beam(s*(u-q*.784),level(u-q*.784),z,s*u,y+min(1.02,h-.043),z,.123,c.wood,m.oak);
        }
      }
    }
    gable(s,stations[0],-1);
    gable(s,stations[stations.length-1],1);
    sideBays(s);
  }
}
