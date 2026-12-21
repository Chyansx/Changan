// West landing. The drum, two fixed sheaves and the travelling block
// share a vertical plane. Positive u runs outboard, +d faces the approach.
function guishiDavit(work){
  const {T,geo,mat:m,sides,turned,surfaceGeometry,put}=work,p=guishiPaint;
  const {PI,cos,sin,atan2,asin,hypot,sqrt,min,max,abs}=Math,tau=2*PI;
  const yaw=PI+.257,x0=-26.4,z0=-4.71;
  const {at,lay}=courtBay(work,x0,z0,yaw);
  const local=xuanduLocalKit(work,at,yaw),rand=guishiRandom(1298);
  const rust=0x594238,black=0x382f2a,old=0x906a46,hemp=0x917152,oil=0x534033;
  const mix=(a,b,t)=>a+(b-a)*t;
  const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const ax=(u,y,d,w,len,c=p.iron,k=m.iron,key='gsAxle')=>
    lay(key,u,y,d,w,len,w,c,k,0,PI/2);
  const bar=(a,b,r,c=oil,k=m.cord,shape='pole')=>local.roundBeam(a,b,r,c,k,shape);
  const bolt=(x,h,d,w=.053)=>ax(x,h,d,w,w*.57,p.copper,m.copper,'pin');
  const timber=(a,b,h,d,c=p.wood,k=m.oak,shape='rail')=>{
    const dx=b[0]-a[0],dy=b[1]-a[1];
    lay(shape,...lerp(a,b,.5),hypot(dx,dy),h,d,c,k,atan2(dy,dx));
  };
  const relief=courtCasting(work,'gsDavitForge');

  // Use one welded sweep for each curved length of hemp or split cane.
  // The straight portions of a loaded fall are exact tangents, without sag.
  const stock=new Map();
  function mesh(id,col,kind){
    const batch={pos:[],uv:[],idx:[],col,kind};
    stock.set('gsDavit'+id,batch);
    return batch;
  }
  const hawser=mesh('Haul',0x765238,m.hawser),seizing=mesh('Seize',hemp,m.cord);
  const tar=mesh('Tar',oil,m.cord),cane=mesh('Cane',0x9c774f,m.wicker);
  const hoop=mesh('Lath',0x755338,m.bamboo);
  function sweep({pos,uv,idx},n,segments,row,loop=false){
    const start=pos.length/3,rows=segments+(loop?0:1);
    for(let i=0;i<rows;i++){
      const section=row(i/segments,i);
      for(let j=0;j<n;j++){
        const a=pos.length/3,b=start+i*n+(j+1)%n;
        pos.push(...section(tau*j/n,j));
        uv.push(j/n,i/segments);
        if(i<segments){
          const step=i===rows-1?(1-rows)*n:n;
          idx.push(a,b,b+step,a,b+step,a+step);
        }
      }
    }
    if(loop)return;
    for(const i of [0,segments]){
      const root=pos.length/3;
      const centre=[0,0,0];
      for(let j=0;j<n;j++){
        const a=start+i*n+j,b=start+i*n+(j+1)%n;
        for(let l=0;l<3;l++)centre[l]+=pos[3*a+l]/n;
        if(i)idx.push(root,a,b);else idx.push(root,b,a);
      }
      pos.push(...centre);uv.push(.5,i/segments);
    }
  }
  function cord(batch,points,r,n=7,loop=false){
    const path=points.map(a=>new T.Vector3(...a)),end=path.length-1;
    const first=batch.uv.length;
    const axis=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
    sweep(batch,n,loop?end+1:end,(_,i)=>{
      const a=path[i];
      axis.subVectors(path[i===end?(loop?0:i):i+1],path[i===0?(loop?end:0):i-1]).normalize();
      if(!i)v[abs(axis.y)<.9?'y':'z']=1;
      w.crossVectors(axis,v).normalize();
      v.crossVectors(w,axis);
      return angle=>{
        const b=r*cos(angle),c=r*sin(angle);
        return [a.x+b*v.x+c*w.x,a.y+b*v.y+c*w.y,a.z+b*v.z+c*w.z];
      };
    },loop);
    if(batch===hawser)guishiRopeUV(batch.uv,first,path,n,r);
  }
  function coil(batch,count,point,r,loop=false,n=7){
    const pts=Array.from({length:count+(loop?0:1)},(_,i)=>point(i/count));
    cord(batch,pts,r,n,loop);
  }
  function profile(name,section,count=32){
    turned('gsDavit'+name,[...section,section[0]],count);
    geo['gsDavit'+name].normalizeNormals();
  }
  profile('Sheave',[[.191,-.243],[.325,-.243],[.374,-.177],[.716,-.138],
    [.809,-.164],[.844,-.238],[1.031,-.238],[1.048,-.184],[1.044,-.118],
    [.966,-.081],[.907,-.045],[.892,0],[.907,.045],[.966,.081],
    [1.044,.118],[1.048,.184],[1.031,.238],[.844,.238],[.809,.164],
    [.716,.138],[.374,.177],[.325,.243],[.191,.243]],44);
  profile('Rim',[[.862,-.043],[.901,-.074],[.975,-.074],[.997,-.048],
    [1.005,.046],[.975,.073],[.901,.073],[.862,.043]],56);
  profile('Boss',[[.374,-.669],[.821,-.669],[.984,-.573],[1,-.471],
    [.963,-.393],[.873,-.34],[.873,.38],[.991,.45],[.991,.537],
    [.911,.639],[.401,.639]],24);
  const drum=[-1.715,1.343,.261],crown=[0,8.581,.418],head=[5.55,7.263,.336];
  const hook=[head[0]+head[2]-.225,4.381,.225],load=hook[0];
  const slope=atan2(head[1]-3.668,head[0]),sn=sin(slope),cs=cos(slope);
  const boom=(u,h=0,d=0)=>[u-sn*h,3.668+u*sn/cs+cs*h,d];

  // Sleepers, bolted shoes, raking struts and a pair of tall cheeks leave
  // a clear central throat from the winch up to the crown bearing.
  function frame(){
    for(const [u,length]of [[-2.833,3.41],[0,3.96],[1.854,2.38]]){
      local.put('rail',u,.096,0,length,.192,.362,p.ebony,m.ironwood,PI/2);
      // The sill runs across the jib. Exposed end caps take the tie rods.
    }
    for(const s of sides){
      const d=s*.732;
      lay('rail',-.52,.284,d,5.194,.223,.326,p.wood,m.ironwood);
      for(const u of [-2.83,-.024,1.854]){
        lay('plate',u,.391,d,.307,.041,.354,p.iron,m.iron);
        for(const t of sides)lay('pin',u+t*.098,.425,d,.052,.054,.052,old,m.bronze);
      }
      for(const [u,spread]of [[-2.833,1.483],[0,1.77]]){
        const z=spread*s;
        lay('plate',u,.176,z,.404,.18,.351,black,m.iron);
        for(const t of sides)lay('pin',u+.133*t,.277,z,.07,.045,.07,p.copper,m.copper);
        if(u===0){
          const rise=3.192;
          const tilt=atan2(s*.732-z,rise-.214);
          lay('stile',u,(rise+.214)/2,(s*.732+z)/2,.259,hypot(rise-.214,s*.732-z),.257,p.teak,m.oak,0,tilt);
          lay('plate',u,rise,s*.81,.487,.222,.399,p.iron,m.iron);
          bolt(u,rise,s*1.011,.092);
        }else{
          const eye=[u,.423,z],tie=[-.038,8.014,.859*s];
          ax(u,.338,z,.182,.284,p.iron,m.iron);
          lay('gsLoop',...eye,.268,.354,.477,black,m.iron);
          bar(eye,tie,.056,oil,m.cord);
          bar(lerp(eye,tie,.031),lerp(eye,tie,.066),.071,hemp,m.cord);
          bar(lerp(eye,tie,.929),lerp(eye,tie,.967),.068,old,m.leather);
        }
      }
      for(const [u,h,w]of [[1.907,3.147,.257],[-2.881,6.37,.236]]){
        const a=[u,.346,d],b=[0,h,d];
        timber(a,b,w,.235,u<0?p.wood:p.teak);
        for(const t of [.078,.924]){
          const [x,y]=lerp(a,b,t);
          lay('plate',x,y,d,.179,w+.045,.277,rust,m.iron,atan2(h-.346,-u));
          bolt(x,y,d+.14*s,.078);
        }
      }
      lay('stile',0,4.795,d,.458,8.942,.365,s<0?p.wood:0x73503b,m.ironwood);
      lay('stile',-.211,4.917,d,.072,8.25,.389,p.teak,m.oak);
      for(const [y,h]of [[.541,.239],[1.293,.087],[3.668,.447],[6.291,.241],[7.982,.211],[8.572,.304],[9.073,.117]]){
        lay('plate',0,y,d,.526,h,.42,y>7?old:p.iron,y>7?m.bronze:m.iron);
        if(h>.2)for(const x of [-.187,.187])bolt(x,y,d+s*.213,.067);
      }
      for(const y of [1.492,5.977,7.771]){
        coil(seizing,53,t=>{
          const a=tau*3*t;
          const bump=1/Math.pow(cos(a)**6+sin(a)**6,1/6);
          return [.263*bump*cos(a),y+t*.141,d+.197*bump*sin(a)];
        },.024);
      }
      lay('plate',0,9.239,d,.572,.124,.483,black,m.iron);
      lay('plate',0,9.337,d,.479,.097,.385,old,m.bronze);
      lay('cap',0,9.465,d,.291,.183,.291,p.iron,m.iron);
      lay('plate',-.216,8.571,d+s*.227,.183,.571,.091,p.iron,m.iron);
      // The short keys project beyond each through mortise. Copper
      // strap ends and a single replacement scarf are visible from aft.
      for(const [x,y]of [[-.128,6.214],[.077,3.059]]){
        lay('plate',x,y,d+s*.191,.119,.149,.143,p.ebony,m.ironwood);
        bolt(x,y,d+s*.265,.051);
      }
      if(s>0){
        lay('stile',-.212,4.829,d+.197,.092,1.293,.049,p.wood,m.oak);
        for(const y of [4.261,5.403]){
          lay('plate',-.168,y,d+.218,.234,.071,.042,rust,m.iron,-.213);
          for(const j of sides)bolt(-.168+j*.073,y-j*.016,d+.243,.029);
        }
      }
    }
    // A dovetailed head beam, with a returned copper lip over each end.
    local.put('rail',0,9.169,0,2.157,.179,.402,p.ebony,m.ironwood,PI/2);
    for(const s of sides){
      lay('plate',0,9.171,s*1.047,.424,.21,.115,p.copper,m.copper);
      ax(0,7.982,s*.935,.236,.195,black,m.iron);
      bolt(0,7.982,s*1.04,.105);
    }
    ax(0,3.668,0,.291,2.114,p.iron,m.iron);
    for(const s of sides){
      ax(0,3.668,s*.97,.366,.136,p.copper,m.bronze);
      bolt(0,3.668,s*1.095,.148);
    }
  }

  function jib(){
    const a=boom(-.459),b=boom(5.795);
    for(const s of sides){
      const d=.317*s;
      timber([a[0],a[1],d],[b[0],b[1],d],.411,.288,s>0?p.teak:p.wood,m.oak);
      timber(boom(.264,.21,d),boom(5.173,.21,d),.048,.181,p.wood,m.ironwood);
      timber([0,1.976,d],boom(3.47,-.173,d),.241,.22,p.wood);
      for(const u of [1.052,2.392]){
        const v=1.976+u*(boom(3.47,-.173)[1]-1.976)/boom(3.47,-.173)[0];
        timber([u+.138,v,d],boom(u,-.139,d),.146,.186,p.teak);
      }
      for(const [u,w]of [[-.294,.134],[.456,.121],[1.623,.148],[3.377,.327],[4.807,.181],[5.516,.55]]){
        const [x,y]=boom(u);
        lay('plate',x,y,d,w,.486,.338,p.iron,m.iron,slope);
        bolt(x,y,d+.172*s,.091);
        if(w>.2){
          for(const j of sides)lay('plate',x+j*cs*w*.419,y+j*sn*w*.419,d,.028,.508,.364,p.copper,m.copper,slope);
        }
      }
      for(const u of [1.831,4.394]){
        coil(hawser,76,t=>{
          const a=tau*4*t,k=(cos(a)**6+sin(a)**6)**(-1/6);
          return boom(u+.186*t,.24*k*cos(a),d+.159*k*sin(a));
        },.024);
      }
      const root=[0,8.981,.655*s],end=boom(5.052,.199,d+.082*s);
      bar(root,end,.047,oil,m.cord);
      bar(lerp(root,end,.842),lerp(root,end,.943),.065,hemp,m.cord);
      bar(lerp(root,end,.042),lerp(root,end,.097),.064,rust,m.leather);
      const [x,y]=end;
      lay('gsLoop',x,y,d+.147*s,.244,.326,.398,black,m.iron,slope);
      ax(x+.073,y-.126,d+.144*s,.071,.182,p.copper,m.copper,'pole');
      // A wrought hook-shaped keeper prevents the fall riding off its groove.
      const nose=boom(5.68,.125,d);
      relief.leaf([[nose[0]-.286,nose[1]-.181,d,.111,.063],
        [nose[0]+.094,nose[1]+.014,d,.127,.072],
        [nose[0]+.324,nose[1]+.124,d,.088,.068],
        [nose[0]+.417,nose[1]+.339,d,.046,.039],
        [nose[0]+.351,nose[1]+.441,d,.009,.023]],p.iron,m.iron,
        [[.13,.019,p.copper,m.copper]],4);
    }
    ax(0,1.976,0,.197,1.928,p.iron,m.iron);
    for(const [u,v]of [[.98,-.21],[3.265,-.257],[5.143,-.042]]){
      const [x,y]=boom(u,v);
      ax(x,y,0,.119,1.045,old,m.bronze,'pole');
      for(const s of sides)bolt(x,y,s*.534,.081);
    }
  }

  function sheave([u,y,r],reach){
    // r is measured to the centre of the hauling line. Machine the bed
    // for the same 62 mm rope on all three wheels, with 2 mm of bedding.
    const wheel=(r-.029)/.892,depth=max(wheel,.279);
    ax(u,y,0,wheel,depth,p.wood,m.ironwood,'gsDavitSheave');
    ax(u,y,0,r*.476,reach,p.iron,m.iron);
    for(const s of sides){
      ax(u,y,s*depth*.206,r*.363,r*.361,old,m.bronze,'gsDavitBoss');
      lay('gsHoop',u,y,s*depth*.226,wheel*1.798,wheel*1.798,wheel*1.186,p.copper,m.copper);
      const cap=reach*.5;
      ax(u,y,s*cap,r*.709,.062,black,m.iron,'pole');
      bolt(u,y,s*(cap+.031),r*.398);
      for(let j=0;j<6;j++){
        const a=tau*j/6;
        bolt(u+.639*wheel*cos(a),y+.639*wheel*sin(a),s*depth*.143,.114*r);
      }
    }
  }
  function reeve(){
    sheave(crown,2.092);
    sheave(head,1.087);
    sheave(hook,.424);
    // Outer tangent of unequal pulley circles. Starting on the left of
    // the barrel, the line runs clockwise across both fixed sheaves.
    const tangent=([x,y,r],[u,v,s])=>atan2(v-y,u-x)+PI/2+asin((s-r)/hypot(u-x,v-y));
    const a=tangent(drum,crown),b=tangent(crown,head);
    const path=[];
    function arc([x,y,r],from,to,n,z=0){
      for(let i=0;i<=n;i++){
        const f=i/n,angle=mix(from,to,f);
        path.push([x+r*cos(angle),y+r*sin(angle),z*(1-f)]);
      }
    }
    arc(drum,a+tau*6,a,156,-.382);
    arc(crown,a,b,19);
    arc(head,b,0,19);
    arc(hook,0,-PI,29);
    const dead=load-hook[2];
    path.push([dead,6.968,0]);
    cord(hawser,path,.031,10);
    ax(dead,6.958,0,.114,.833,black,m.iron);
    bar([dead,6.666,0],[dead,6.951,0],.053,old,m.leather);
    for(const s of sides){
      const d=s*.121;
      lay('plate',load,4.241,d,.129,.474,.068,rust,m.iron);
      ax(load,hook[1],d,.354,.085,p.teak,m.oak);
      lay('gsLoop',load,hook[1],d+s*.044,.267,.267,.191,p.copper,m.copper);
    }
    ax(load,4.036,0,.123,.383,old,m.bronze);
    // The clevis is closed around the eye of the four-leg bridle.
    lay('gsLoop',load,3.892,0,.254,.344,.467,p.iron,m.iron);
    lay('gsLoop',load,3.667,0,.343,.332,.424,old,m.bronze,0,PI/2);
    lay('plate',load,3.703,0,.127,.097,.299,black,m.iron);
  }

  // Tooth backs are long ramps. A steep radial face bears against the
  // sprung dog on payout. The dog is fixed inboard of the hand wheel.
  function stop(x,y,d){
    const teeth=18,profile=[[0,.43],[.029,.439],[.04,.516],[.077,.527],
      [.149,.526],[.432,.483],[.82,.442],[.925,.431]];
    const count=profile.length*teeth;
    const ring=mesh('Ratchet',0x866344,m.bronze);
    sweep(ring,8,count,(_,i)=>{
      const [t,r]=profile[i%profile.length],a=tau*(Math.floor(i/profile.length)+t)/teeth;
      const rim=[[.323,-.049],[.323,.049],[.331,.058],[r-.009,.058],
        [r,.049],[r,-.048],[r-.009,-.058],[.331,-.058]];
      return (v,k)=>[x+rim[k][0]*cos(a),y+rim[k][0]*sin(a),d+rim[k][1]];
    },true);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      lay('rail',x+.217*cos(a),y+.217*sin(a),d,.282,.076,.084,p.iron,m.iron,a);
      bolt(x+.374*cos(a),y+.374*sin(a),d+.059,.042);
    }
    ax(x,y,d,.213,.194,black,m.iron,'gsDavitBoss');
    const pivot=[x+.64,y+.159,d];
    timber([x,y,.668],[pivot[0],pivot[1],.668],.146,.114,p.iron,m.iron);
    ax(pivot[0],pivot[1],.769,.106,.423,p.iron,m.iron,'pole');
    bolt(pivot[0],pivot[1],d+.095,.125);
    relief.leaf([[x+.794,y-.046,d,.065,.044],[...pivot,.095,.049],
      [x+.423,y+.421,d,.058,.046],[x+.151,y+.593,d,.044,.043],
      [x-.162,y+.587,d,.066,.049],[x-.184,y+.466,d,.052,.045],
      [x-.209,y+.381,d,.016,.043]],black,m.iron,[[.09,.009,old,m.bronze]],4);
    // Laminated leaf spring and the release tab behind the outer grip.
    relief.leaf([[x+.632,y+.154,d,.048,.045],[x+.512,y+.462,d,.023,.043],
      [x+.283,y+.642,d,.017,.041],[x+.117,y+.635,d,.012,.038]],rust,m.iron,[],5);
  }
  function windlass(){
    const [x,y]=drum;
    ax(x,y,0,.219,2.426,black,m.iron);
    ax(x,y,0,.462,.853,p.teak,m.oak);
    for(const s of sides){
      const d=.651*s,z=1.073*s;
      ax(x,y,s*.443,.741,.066,p.wood,m.ironwood);
      lay('gsHoop',x,y,s*.478,.651,.651,.479,p.copper,m.copper);
      ax(x,y,d,.282,.229,old,m.bronze,'gsDavitBoss');
      lay('stile',x,.942,d,.274,1.116,.255,p.teak,m.oak);
      for(const t of sides){
        timber([x+t*.614,.383,d],[x,1.113,d],.163,.176,p.wood);
        lay('plate',x+t*.586,.456,d,.166,.137,.231,p.iron,m.iron);
        bolt(x+t*.586,.456,d+s*.117,.047);
      }
      lay('plate',x,y,d,.471,.417,.289,p.iron,m.iron);
      lay('plate',x,1.604,d,.525,.128,.33,p.wood,m.ironwood);
      for(const j of sides)lay('pin',x+j*.189,1.669,d,.074,.061,.074,p.copper,m.copper);
      // A hoop shrunk on to the ash rim retains all eight tenoned spokes.
      ax(x,y,z,.857,.913,p.wood,m.ironwood,'gsDavitRim');
      lay('ring',x,y,z+s*.061,1.642,1.642,.873,p.copper,m.copper);
      ax(x,y,z,.231,.254,p.iron,m.iron,'gsDavitBoss');
      ax(x,y,s*1.229,.218,.083,old,m.bronze);
      bolt(x,y,s*1.282,.096);
      for(let j=0;j<8;j++){
        const a=tau*(j+.184)/8;
        const pos=(r,k=0)=>[x+r*cos(a),y+r*sin(a),z+s*k];
        lay('rail',...pos(.453),.67,.096,.098,j%3===0?p.elm:p.teak,m.oak,a);
        lay('plate',...pos(.691),.088,.119,.122,p.iron,m.iron,a);
        bolt(...pos(.781,.063),.051);
        if(j%2)continue;
        ax(...pos(.803,.119),.077,.236,p.teak,m.oak,'pole');
        ax(...pos(.803,.232),.097,.042,p.iron,m.iron,'pole');
        ax(...pos(.803,.146),.084,.109,rust,m.leather,'pole');
        for(const t of [.089,.203])ax(...pos(.803,t),.088,.012,old,m.bronze,'pole');
        // A hide repair winds around a short section of the cracked rim.
        if(j===0||j===6){
          coil(tar,67,t=>{
            const theta=a+.126+.149*t,b=tau*4*t;
            const r=.8+.069*cos(b);
            return [x+r*cos(theta),y+r*sin(theta),z+.079*sin(b)];
          },.016);
        }
      }
    }
    stop(x,y,.887);
  }

  // Rounded cloth packs are compressed under two ties. The edge seam
  // follows the same creases as the body, even on the underside.
  function pack(x,y,d,w,h,l,col,id){
    const body=mesh('Pack'+id,col,m.cloth);
    const soft=a=>Math.sign(a)*abs(a)**.393;
    function pt(a,t,extra=0){
      const fold=.021*sin(13*a+5*t)+.014*cos(21*a-7*t);
      const pinch=t=>.057*Math.exp(-((t-.214)**2)*612);
      const scale=1+fold-.162*(2*t-1)**10-pinch(t)-pinch(1-t);
      const top=y+(.5*h*scale+extra)*soft(sin(a));
      return [x+(.5*w*scale+extra)*soft(cos(a)),max(y-h*.5-extra,top),d+l*(t-.5)];
    }
    sweep(body,44,28,t=>a=>pt(a,t));
    for(const t of [.214,.786]){
      coil(seizing,48,f=>pt(tau*f,t,.011),.016,true);
      lay('bead',...pt(PI/2,t,.016),.081,.043,.063,p.elm,m.cord);
    }
    coil(tar,32,t=>pt(.881,t,.003),.008);
    coil(seizing,48,t=>pt(tau*t,.959,.007),.009,true,6);
  }
  function basket(){
    const base=1.633,height=.792,stakes=24;
    function side(a,t,offset=0){
      const r=.492+.161*t+.019*sin(PI*t)+offset;
      return [load+r*cos(a),base+t*height,r*sin(a)];
    }
    lay('gsAxle',load,base+.029,0,1.016,.087,1.016,p.wood,m.oak);
    for(let i=0;i<stakes;i++){
      const angle=i*tau/stakes;
      bar(side(angle,0),side(angle,1.014,.016),.022,p.teak,m.bamboo,'pin');
    }
    // Alternate wefts pass to either side of every stake. The thicker
    // mouth and foot bind the cut ends and carry the rubbing strakes.
    for(let i=0;i<13;i++){
      const t=.057+.0713*i;
      coil(i%4===0?hoop:cane,stakes*4,u=>{
        const a=tau*u;
        return side(a,t+.005*sin(4*a+i),.044*cos(stakes*.5*a+PI*i));
      },.028,true,6);
    }
    for(const t of [.011,.953,1.034]){
      coil(hoop,56,f=>side(tau*f,t),.049,true,8);
    }
    for(let j=0;j<4;j++){
      const a=PI*.5*(j+.5),end=[load+.155*cos(a),3.657,.155*sin(a)];
      const line=[side(a,-.032,.019),side(a,.044,.091),side(a,.923,.093),side(a,1.051,.077),
        side(a,1.118,.039),end];
      cord(hawser,line,.032,8);
      bar(lerp(line[4],end,.731),lerp(line[4],end,.861),.043,hemp,m.cord);
      bar(lerp(line[4],end,.869),lerp(line[4],end,.904),.042,p.red,m.cloth);
      for(const q of [-1,0,1]){
        const theta=a+q*.067;
        coil(tar,13,t=>side(theta,1+.113*cos(tau*t),.057*sin(tau*t)),.012,true,6);
      }
      if(j<2){
        const y=base-.036-j*.048;
        cord(hawser,[line[0],[load+.396*cos(a),y,.396*sin(a)],
          [load-.396*cos(a),y,-.396*sin(a)],side(a+PI,-.032,.019)],.032,8);
      }
    }
    pack(load,base+.272,0,.812,.419,.672,0x9d8460,0);
    for(const s of sides)pack(load+s*.204,base+.673,0,.403,.396,.756,s<0?0x7d4233:0x566967,s<0?1:2);
  }

  // Planks sit in fitted corner angles. Tie the lid down separately so a
  // case can be opened without unpinning the carrying handles at the ends.
  function chest(u,y,d,turn,w,h,l){
    const [x,,z]=at(u,y,d);
    const bay=courtBay(work,x,z,yaw+turn);
    const wood=[p.teak,p.wood,0x8c5e40,p.elm];
    const plank=()=>wood[Math.floor(rand()*wood.length)];
    const {lay:board}=bay;
    const piece=(a,b,c,width,height,depth,col,k=m.oak,shape='rail',roll=0)=>
      board(shape,a,y+b,c,width,height,depth,col,k,roll);
    const face=l*.5,edge=w*.5;
    piece(0,h*.5,0,w-.082,h-.044,l-.084,p.ebony,m.inkwood,'box');
    for(let j=0;j<4;j++){
      const a=(j-1.5)*l/4;
      piece(0,h-.049,a,w-.016,.057,l/4-.005,plank(),m.plank,'gsBoard'+j);
      for(const s of sides){
        const b=(j+.5)*(h-.056)/4+.016;
        piece(0,b,s*(face-.019),w-.005,(h-.056)/4-.005,.042,plank());
        piece(s*(edge-.019),b,0,.042,(h-.056)/4-.006,l-.087,plank(),m.oak,'plate');
      }
    }
    for(const s of sides){
      const a=s*w*.316;
      piece(a,.0355,0,.103,.071,l+.034,p.wood,m.ironwood,'plate');
      piece(a,h-.018,0,.091,.036,l+.031,black,m.iron,'plate');
      for(const t of sides){
        piece(a,h*.5,t*(face+.011),.092,h-.009,.026,black,m.iron,'stile');
        piece(s*edge,h*.5,t*(face-.05),.038,h-.044,.103,p.wood,m.ironwood,'stile');
        piece(s*(edge-.044),h*.5,t*face,.122,h-.033,.052,p.teak,m.oak,'stile');
        for(const b of [.08,h-.104]){
          piece(a,b,t*(face+.027),.031,.033,.016,old,m.bronze,'bead');
          piece(s*(edge-.063),b,t*(face+.026),.029,.03,.021,p.iron,m.iron,'bead');
        }
      }
      piece(s*(edge+.023),h*.618,0,.068,.142,.27,p.iron,m.iron,'plate');
      local.put('gsLoop',u+cos(turn)*s*(edge+.059),y+h*.551,d-sin(turn)*s*(edge+.059),
        .207,.179,.214,old,m.bronze,turn+PI/2);
    }
    piece(0,h-.108,face+.015,.117,.197,.042,p.copper,m.bronze,'plate');
    piece(0,h-.154,face+.067,.078,.085,.064,black,m.iron,'plate');
  }

  function landing(){
    chest(.137,0,-2.833,-.092,1.253,.791,.858);
    chest(.221,.791,-2.83,.061,.814,.442,.618);
    chest(1.71,0,-2.501,.09,1.059,.658,.79);
    pack(1.67,.811,-2.505,.815,.319,.686,0x536560,3);
    pack(-1.238,.2312,-2.958,.996,.421,.844,0x9c7550,4);
    pack(-1.212,.616,-2.926,.918,.371,.801,0x734131,5);

    // Recessed loading gate. Two removable lines still close the water
    // edge while the sling hangs beyond it. Fixed rails return on either side.
    const x=-28.969,posts=[-7.554,-5.985,-4.782,-2.674,-.934];
    const shore=(u,y,v)=>[(u-x0)*cos(yaw)-(v-z0)*sin(yaw),y,(u-x0)*sin(yaw)+(v-z0)*cos(yaw)];
    for(let i=0;i<posts.length;i++){
      const z=posts[i];
      put('stile',x,.569,z,.165,1.138,.168,p.wood,m.ironwood);
      put('plate',x,.096,z,.234,.192,.223,p.iron,m.iron);
      for(const h of [.26,.887,1.036])put('plate',x,h,z,.209,.072,.213,black,m.iron);
      put('plate',x,1.163,z,.218,.088,.212,p.teak,m.oak);
      put('cap',x,1.226,z,.139,.058,.139,old,m.bronze);
      for(const h of [.469,.942]){
        put('gsLoop',x+.119,h,z,.163,.144,.252,old,m.bronze);
        if(i===2){
          const z1=posts[i+1];
          coil(hawser,19,t=>shore(x+.121,h-.153*4*t*(1-t),mix(z-.067,z1+.067,t)),.029);
          for(const [end,sign]of [[z,-1],[z1,1]]){
            // Stopper knots bear on the back of the eyes. Short hemp
            // tails are seized to them, clear of the rolling cargo.
            put('bead',x+.123,h+.002,end+sign*.043,.159,.144,.118,hemp,m.cord);
            coil(tar,16,t=>shore(x+.118+.057*cos(t*tau),h+.053*sin(t*tau),end+.068*sign),.017,true);
          }
        }
        if(i>0&&i!==3){
          const prev=posts[i-1];
          put('rail',x,h,(z+prev)*.5,z-prev,.113,.121,p.teak,m.oak,PI/2);
        }
      }
    }
  }

  frame();
  jib();
  windlass();
  reeve();
  basket();
  landing();
  relief.finish(x0,0,z0,yaw);
  for(const [key,{pos,uv,idx,col,kind}]of stock){
    geo[key]=surfaceGeometry(pos,uv,idx);
    lay(key,0,0,0,1,1,1,col,kind);
  }
}
