// A bent bamboo awning over the fishmonger’s bench. All stations are in
// the fish house bay, including the return of the tail along the window.
function guishiCanopy(work){
  const {T,geo,mat,sides,put,roundBeam,surfaceGeometry}=work;
  const {x,z,yaw}=guishiPlan.fish,{at,lay}=courtBay(work,x,z,yaw);
  const {sin,cos,PI,abs,min,max}=Math,tau=2*PI,p=guishiPaint;
  const rand=guishiRandom(517311),mix=(a,b,t)=>a+(b-a)*t;
  const red=0x91452e,rust=0x723426,reed=0xae8053,cream=0xbaa98c;
  const rope=0xa97b4e,sea=0x516f65,smoke=0x384343;
  const point=([a,b,c])=>new T.Vector3(a,b,c);
  const bar=(a,b,r,tint,k,shape='pole')=>roundBeam(at(...a),at(...b),r,tint,k,shape);
  const beam=(a,b,r)=>work.beam(...at(...a),...at(...b),r,p.wood,mat.oak);

  // Small pieces in the same finish share one local geometry. The fish
  // and baskets have their own origins so complete sets can be instanced.
  function bundle(name){
    const parts=new Map();
    function part(c,k){
      const key='gsCarp'+name+k+'_'+c.toString(16);
      if(!parts.has(key))parts.set(key,{xyz:[],uv:[],idx:[],c,k});
      return parts.get(key);
    }
    function place(u=0,h=0,d=0,size=1,angle=0){
      for(const [key,{xyz,uv,idx,c,k}]of parts){
        if(!geo[key])geo[key]=surfaceGeometry(xyz,uv,idx);
        put(key,...at(u,h,d),size,size,size,c,k,yaw+angle);
      }
    }

    // Sample one neutral surface, offset it through the weave, then turn
    // both layers into the cut edge. Adjoining colours share the same seam
    // positions, with no duplicate partitions inside the cloth.
    function sheet(n,m,path,thickness,colour,k=mat.cloth,width=1,length=1){
      const stride=n+1,grid=[],face=[],back=[],groups=new Map();
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)grid.push(point(path(i/n,j/m)));
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const a=i+stride*j;
        const u=grid[a+(i<n?1:0)].clone().sub(grid[a-(i?1:0)]);
        const v=grid[a+(j<m?stride:0)].clone().sub(grid[a-(j?stride:0)]);
        const widthAt=typeof thickness==='function'?thickness(i/n,j/m):thickness;
        const off=u.cross(v).setLength(.5*widthAt);
        face.push(grid[a].clone().add(off));back.push(grid[a].clone().sub(off));
      }
      function stitch(g,i){
        if(!groups.has(g))groups.set(g,new Map());
        const ids=groups.get(g);
        if(!ids.has(i)){
          ids.set(i,g.xyz.length/3);
          g.xyz.push(...face[i].toArray(),...back[i].toArray());
          const u=i%stride/n*width,v=Math.floor(i/stride)/m*length;
          g.uv.push(u,v,u,v);
        }
        return ids.get(i);
      }
      function turn(g,a,b){
        const i=g.xyz.length/3;
        g.xyz.push(...back[a].toArray(),...back[b].toArray(),...face[b].toArray(),...face[a].toArray());
        const w=grid[a].distanceTo(grid[b]);
        g.uv.push(0,0,w,0,w,back[b].distanceTo(face[b]),0,back[a].distanceTo(face[a]));
      }
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const g=part(typeof colour==='function'?colour((i+.5)/n,(j+.5)/m):colour,k);
        const q=i+stride*j,a=stitch(g,q),b=stitch(g,q+1),c=stitch(g,q+stride+1),e=stitch(g,q+stride);
        g.idx.push(a,b,c,a,c,e,a+1,c+1,b+1,a+1,e+1,c+1);
        if(!j)turn(g,q,q+1);
        if(!i)turn(g,q+stride,q);
        if(i===n-1)turn(g,q+1,q+1+stride);
        if(j===m-1)turn(g,q+stride+1,q+stride);
      }
    }

    // Parallel transport keeps a wrapped seam or narrow reed continuous
    // through inflections. The end disks close the open cuts of the cane.
    function cord(path,n,r,colour=rope,k=mat.cord,steps=6){
      const {xyz,uv,idx}=part(colour,k),base=xyz.length/3,pts=[];
      for(let i=0;i<=n;i++)pts.push(point(path(i/n)));
      let span=0,u;
      for(let i=0;i<=n;i++){
        const a=pts[i],axis=pts[min(i+1,n)].clone().sub(pts[max(i-1,0)]).normalize();
        if(!u)u=abs(axis.y)<.8?new T.Vector3(0,1,0):new T.Vector3(1,0,0);
        u.addScaledVector(axis,-u.dot(axis)).normalize();
        const v=new T.Vector3().crossVectors(axis,u);
        const R=typeof r==='function'?r(i/n):r,b=xyz.length/3;
        if(i)span+=a.distanceTo(pts[i-1]);
        for(let l=0;l<steps;l++){
          const angle=tau*l/steps;
          xyz.push(...a.clone().addScaledVector(u,R*cos(angle)).addScaledVector(v,R*sin(angle)).toArray());
          uv.push(l/steps,span);
          if(i){
            const f=b+l,g=b+(l+1)%steps;
            idx.push(f-steps,g-steps,g,f-steps,g,f);
          }
        }
      }
      for(const i of [0,n]){
        const b=xyz.length/3;
        xyz.push(...pts[i].toArray());uv.push(.5,.5);
        for(let j=0;j<steps;j++){
          const f=base+i*steps+j,g=base+i*steps+(j+1)%steps;
          if(i)idx.push(b,f,g);else idx.push(b,g,f);
        }
      }
    }
    return {sheet,cord,place,part};
  }
  const stall=bundle('Bay'),{sheet,cord}=stall;

  // The head is wider and higher than the return. The four hoops take
  // the weight, with the fabric cupping between them and puckering near
  // the two rows of ties at the eaves.
  function arch(u,t,offset=0){
    const a=PI*(u-.5),s=sin(a),c=cos(a);
    const centre=.28+1.246*t+.098*sin(PI*t);
    const r=1.735-.408*t+.155*s;
    const foot=1.23-.082*t+.052*sin(PI*t)*s;
    const lift=1.52+.176*sin(PI*t)-.387*t*t;
    const sway=.053*sin(PI*t)*sin(2.3*a+.4);
    return [centre+(r+offset)*s,foot+(lift+offset)*c,
      8.07-1.602*t+sway+.032*s*sin(3*PI*t)];
  }
  function skin(u,t,off=0){
    const a=PI*u,b=PI*t,loose=sin(3*b),edge=cos(a)**8;
    const ripple=.024*sin(29*a+1.7*sin(b*2.7))+.012*cos(47*a-9.2*t);
    const pull=edge*(.053*cos(11*b+sin(7*a))+.024*sin(17*b-8*a));
    const drop=loose*loose*(.071+.026*sin(7*a+1.84*b));
    const rib=min(abs(u-.212),abs(u-.502),abs(u-.782));
    const slack=.204+.796*min(1,rib*14.5)**2;
    const dart=.047*sin(19*a+.472)*sin(3.127*b+4.31*a)*sin(b);
    const q=arch(u,t,off+.007+slack*(loose*(ripple+pull+dart)-drop*sin(a)));
    q[1]-=edge*(.144*loose**2+.025*sin(9*b));
    q[2]+=.014*sin(19*a+.46)*loose;
    return q;
  }
  const stripes=[red,sea,cream,0xbbab8b];
  const join=[0,.47,.59,.87,1];
  function curved(u,t){
    const q=.069*sin(PI*u*2.74-.616)-.079*cos(4*PI*u);
    return t+q*sin(PI*t);
  }
  // Warp the colour divisions over the cheek like a swept gill, retaining
  // the exact stations of the piping along the curved joints.
  const cuts=[0,24,30,44,51];
  const panel=(u,j)=>{
    let b=0;
    while(j>cuts[b+1])b++;
    return curved(u,mix(join[b],join[b+1],(j-cuts[b])/(cuts[b+1]-cuts[b])));
  };
  sheet(122,51,(u,v)=>skin(u,panel(u,v*51)),.012,
    (u,v)=>stripes[cuts.findIndex(f=>f>v*51)-1],mat.cloth,5.08,1.94);
  for(const [i,t]of join.entries()){
    if(!i)continue;
    cord(u=>skin(u,curved(u,t),.007),122,i===4?.026:.014,
      i===1?rust:i===2?p.pale:p.teak,mat.stitch,7);
  }
  for(const u of [0,1]){
    cord(t=>skin(u,t),60,.031,cream,mat.stitch,8);
    cord(t=>skin(u,t,.024),57,.011,rust,mat.stitch);
  }
  // The red binding rolls round the outermost hoop. A line of interrupted
  // stitches remains proud of its worn, darker inner edge.
  const mouth=(u,h=0,f=0)=>{
    const a=arch(u,0,h);
    a[2]+=.029+.009*cos(49*u)+f;
    return a;
  };
  const rollRadius=u=>.059+.005*cos(41*u)+.003*sin(145*u);
  cord(u=>mouth(u),100,rollRadius,red,mat.cloth,12);
  for(const side of sides)cord(u=>mouth(u,.042*side,.048),94,.012,rust,mat.stitch);
  for(let i=0;i<78;i++){
    const u=(i+.13+.087*sin(i*11.431))/78,v=u+.0075+.00127*sin(i*3.989);
    bar(mouth(u,-.009,rollRadius(u)-.006),mouth(v,.007,rollRadius(v)+.001),
      .0042,cream,mat.stitch,'pin');
  }
  for(let j=0;j<9;j++){
    const from=.153+j*.076,to=from+.075,drop=.217+.095*rand();
    const [x,y,z]=mouth((from+to)/2,-.051,-.032);
    const fold=(u,v)=>{
      const [a,b,c]=mouth(mix(from,to,u),-.027,-.04);
      const w=v*.948;
      return [mix(a,x+.029*sin(9*j),w),mix(b,y-drop,w),
        mix(c,z-.044,w)+.046*sin(PI*v)+(.024*sin(6.6*u+j)+.009*cos(13.3*u))*(1-w)];
    };
    sheet(9,7,fold,.009,j===1||j===6?0xb7a784:cream,mat.cloth,.36,.33);
    for(const s of [0,1])cord(t=>fold(s,t),7,.0058,p.elm,mat.stitch,5);
    if(j%3===1){
      const a=fold(.5,1);
      lay('silkKnot',...a,.052,.082,.052,p.teak,mat.cord);
      lay('silkThreads',...a,.052,.082,.052,p.pale,mat.cord);
    }
  }

  // The split cane is lashed to the uprights below the springing line.
  // The lower rail stiffens the posts without crossing the working aisle.
  for(let i=0;i<4;i++){
    const t=i/3;
    cord(u=>arch(u,t,-.028),59,.031,reed,mat.bamboo,9);
    for(const s of [0,1]){
      const [a,b,d]=arch(s,t,-.028);
      if(i===0||i===3){
        lay('pole',a,b*.5,d,.104,b,.104,p.elm,mat.bamboo);
        lay('plate',a,.054,d,.214,.108,.226,p.ebony,mat.oak);
        for(const y of [.147,.297,.773,1.027])lay('pole',a,y,d,.115,.029,.115,p.wood,mat.bamboo);
        lay('pole',a,.116,d,.134,.078,.134,p.iron,mat.iron);
      }
      cord(v=>[a+.062*cos(10*PI*v),b-.074+.113*v,d+.062*sin(10*PI*v)],
        48,.012,rope,mat.cord);
      const knot=[a,b-.012,d+.059];
      lay('bead',...knot,.057,.063,.059,p.wood,mat.cord);
      if(i===0){
        const end=[a+(s?-.076:.083),.727,8.48];
        lay('plate',end[0]+(s?-.057:.057),.727,8.39,.128,.099,.174,p.wood,mat.oak);
        bar(knot,end,.015,p.teak,mat.cord,'pin');
        lay('pin',...end,.088,.035,.038,p.brass,mat.bronze,0,PI/2);
      }
    }
  }
  for(const s of [0,1]){
    const rail=t=>arch(s,t,-.048);
    cord(rail,24,.04,p.teak,mat.bamboo,9);
    const [a,,d]=rail(0),[b,,e]=rail(1);
    beam([a,.246,d],[b,.246,e],.068);
    beam([a,.986,d],[b,.277,e],.051);
  }
  for(const u of [.212,.502,.782])cord(t=>arch(u,t,-.08),32,.025,p.elm,mat.bamboo,8);
  for(const u of [.158,.352,.573,.809]){
    for(const j of [0,1,2]){
      const start=j/3;
      cord(v=>skin(u,start+v/3,-.011),19,.008,p.teak,mat.stitch,5);
    }
  }

  // Sewn eye pads. Their axes follow different faces of the awning,
  // the smaller far pad turned away around the outside of its cheek.
  work.turned('gsCarpPad',[[.153,-.066],[.236,-.082],[.315,-.064],[.338,-.031],
    [.344,.007],[.335,.046],[.296,.077],[.238,.09],[.151,.081],[.141,.053],
    [.141,-.049],[.153,-.066]],40);
  geo.gsCarpPad.normalizeNormals();
  function eye(centre,turn,elev,size){
    const c=cos(turn),s=sin(turn),h=cos(elev),b=sin(elev);
    const offset=(u,y,d)=>[centre[0]+size*(c*u-s*b*y+s*h*d),
      centre[1]+size*(h*y+b*d),centre[2]+size*(-s*u-c*b*y+c*h*d)];
    const pad=(r,v,k,tint)=>put('gsCarpPad',...at(...offset(0,0,v)),
      size*r,size*r,size*r,tint,k,yaw+turn,0,PI/2-elev);
    put('orb',...at(...offset(0,0,-.106)),.594*size,.608*size,.236*size,
      rust,mat.cloth,yaw+turn,0,-elev);
    pad(1,0,mat.cloth,0x354948);
    pad(.83,.058,mat.cloth,cream);
    for(const [w,d,r,col,k]of [[.385,.106,.157,smoke,mat.cloth],[.279,.152,.091,0x392b27,mat.leather]]){
      put('orb',...at(...offset(0,0,d)),w*size,w*size,r*size,col,k,yaw+turn,0,-elev);
    }
    const circle=(r,d,t)=>offset(r*sin(tau*t),r*cos(tau*t),d);
    cord(t=>circle(.292,.078,t),46,.011*size,p.elm,mat.stitch);
    cord(t=>circle(.193,.137,t),40,.008*size,p.teak,mat.stitch);
    for(let i=0;i<30;i++)bar(circle(.312,.064,i/30),circle(.326,.048,(i+.62)/30),
      .0043*size,cream,mat.stitch,'pin');
    lay('bead',...offset(-.053,.066,.188),.044*size,.036*size,.026*size,p.pale,mat.stitch);
  }
  eye([1.037,2.638,8.171],.289,.245,1);
  const far=skin(.173,.218,.019);
  eye([far[0]-.069,far[1]+.058,far[2]-.079],-2.37,.452,.703);

  // The outer cheek is cut on the bias. A rolled fold peels away from the
  // main cloth between the two ties. Needlework follows the outer gusset.
  function cheek(u,t){
    const s=.721+.278*t,a=.072+.263*t-.047*sin(PI*t);
    const width=.111+.066*sin(t*PI);
    const v=a+u*width;
    const f=sin(PI*t)*sin(PI*u);
    const q=skin(s,v,.009+f*.092+.016*u);
    q[2]+=.047*f+.011*sin(19*u)*sin(PI*t);
    return q;
  }
  sheet(13,23,cheek,.009,(u,v)=>u<.21||u>.89?rust:red,mat.cloth,.29,1.38);
  for(const i of [0,1])cord(t=>cheek(i,t),33,.013,i?sea:rust,mat.stitch);
  for(let j=0;j<21;j++)bar(cheek(.81,j/21),cheek(.89,(j+.57)/21),
    .005,cream,mat.stitch,'pin');

  // A mended corner, with diagonal darning crossing the surviving weave.
  function darn(u,v){
    return skin(.363+.091*u+.018*v,.122+.184*v-.044*u,.014);
  }
  sheet(11,8,darn,.006,0xab5e40,mat.cloth,.45,.36);
  for(let j=0;j<9;j++)for(const t of [0,1]){
    bar(darn(j/9,t),darn((j+.65)/9,t+(t?-.043:.043)),.0049,cream,mat.stitch,'pin');
    bar(darn(t,j/9),darn(t+(t?-.044:.044),(j+.65)/9),.0049,cream,mat.stitch,'pin');
  }

  // A separate stay carries the raised fan. The lower cloth runs back
  // against the curve of the shop and narrows at its laced joint.
  const tailPost=[4.314,1.448,6.53];
  lay('pole',tailPost[0],.724,tailPost[2],.109,1.448,.109,p.teak,mat.bamboo);
  lay('plate',tailPost[0],.059,tailPost[2],.233,.118,.24,p.iron,mat.iron);
  for(const y of [.147,.678,1.031,1.372]){
    lay('pole',tailPost[0],y,tailPost[2],.13,.052,.13,p.wood,mat.bamboo);
  }
  const corner=arch(1,1,-.027);
  bar(corner,tailPost,.043,p.elm,mat.bamboo);
  bar([corner[0],.227,corner[2]],[4.314,1.287,6.53],.032,p.teak,mat.bamboo);
  const waist=s=>[4.336+.043*sin(PI*s),1.032+.439*s,6.552-.045*s];
  function train(t,s){
    const [a,b,d]=skin(1-.125*s,.386*s);
    const w=waist(s),sag=sin(PI*t);
    const pinch=.014*cos(52*s-7*t)*t+.011*sin(34*s+5*t)+.023*sin(19*s-2.7*t);
    return [mix(a-.035*(1-s),w[0],t),mix(b-.471*(1-s),w[1],t)-.179*sag+.019*sag*sin(3.2*tau*t+s),
      mix(d,w[2],t)+sag*(.225+.038*sin(12*s+7*t)+.019*cos(26*s-5*t)+pinch)];
  }
  sheet(46,42,train,.007,(u,v)=>v>.88?red:v<.16?sea:cream,mat.cloth,2.07,1.01);
  for(const s of [0,1])cord(t=>train(t,s),49,.027,s?rust:sea,mat.stitch);
  cord(s=>train(0,s),38,.022,rust,mat.stitch);
  for(const u of [.163,.548,.923]){
    cord(t=>train(u,t),42,.0091,p.teak,mat.stitch);
    for(let i=0;i<21;i++){
      const t=(i+.198+.131*cos(i*14))/21;
      const a=train(u-.003,t),b=train(u+.002,t+.023);
      a[2]+=.008;b[2]+=.008;
      bar(a,b,.0025,cream,mat.stitch,'pin');
    }
  }
  const fan=(t,s)=>{
    const a=waist(s);
    const notch=.205*Math.exp(-((s-.374)**2)/.0054);
    const end=5.323-.54*(1-s)**5-.167*s**5-notch;
    const y=.454+2.563*s+.062*sin(3*PI*s);
    const swell=sin(PI*t);
    return [mix(a[0],end,t)-.116*swell*(2*s-1),
      mix(a[1],y,t)-.258*swell*(s-.42)+.026*sin(7*s+3.1)*swell,
      mix(a[2],5.443+.119*cos(PI*s),t)+swell*(.122+.045*cos(9*PI*s+.89*t)+.019*sin(21*PI*s))];
  };
  sheet(31,49,fan,.012,(t,s)=>t>.944||s<.043?p.teak:t<.172?p.elm:reed,mat.cloth,1.52,2.52);
  for(const s of [0,.19,.371,.584,.77,1]){
    cord(t=>{const a=fan(t,s);a[2]-=.014;return a},32,t=>.025-.011*t,p.elm,mat.bamboo,7);
    cord(t=>fan(t,s),32,s===1||s===0?.025:.009,s===.371?rust:p.teak,mat.stitch);
  }
  cord(s=>fan(1,s),65,.026,p.teak,mat.stitch,8);
  cord(s=>waist(s),16,.038,rust,mat.stitch,8);
  cord(t=>[4.335+.072*cos(t*10*PI),1.039+t*.418,6.532+.074*sin(t*10*PI)],63,.015);
  const tip=fan(1,1);
  bar([4.314,.902,6.53],tip,.021,p.wood,mat.bamboo);
  cord(t=>[mix(tip[0],corner[0],t),mix(tip[1],corner[1],t)-.087*sin(PI*t),
    mix(tip[2],corner[2],t)],18,.01,p.teak,mat.cord);
  lay('bead',...tip,.071,.089,.073,p.wood,mat.leather);

  // Trestles carry the old, slightly cupped boards. A waxed tray has a
  // break in its front rail and a short lead-lined run into a stave tub.
  const centre=.433,depth=8.173,legs=[-1.071,.41,1.926];
  for(const a of legs){
    for(const s of sides){
      const d=depth+s*.38;
      lay('stile',a,.358,d,.132,.716,.137,p.wood,mat.oak);
      lay('plate',a,.05,d,.157,.1,.161,p.ebony,mat.inkwood);
      lay('plate',a,.628,d,.15,.057,.159,p.iron,mat.iron);
      lay('pin',a,.642,d+s*.092,.034,.064,.034,p.brass,mat.bronze,0,PI/2);
    }
    lay('plate',a,.715,depth,.142,.118,1.055,p.teak,mat.oak);
    lay('plate',a,.213,depth,.091,.092,.889,p.wood,mat.oak);
  }
  for(const s of sides){
    const d=depth+s*.391;
    lay('rail',centre,.582,d,3.257,.161,.112,p.wood,mat.ironwood);
    lay('rail',centre,.182,d,3.219,.083,.073,p.teak,mat.oak);
    for(let i=0;i<2;i++){
      const left=legs[i],right=legs[i+1];
      beam([left,.213,d-.072*s],[(left+right)/2,.601,d-.072*s],.065);
      beam([right,.213,d-.072*s],[(left+right)/2,.601,d-.072*s],.065);
      for(const a of [left+.076,right-.076])
        lay('bead',a,.594,d+.057*s,.03,.03,.017,p.iron,mat.iron);
    }
  }
  for(let i=0;i<5;i++){
    lay('gsBoard'+i%3,centre,.811,depth+(i-2)*.211,3.256,.08,.209,
      [p.teak,p.elm,0x936348,p.teak,0x775039][i],mat.oak);
  }
  lay('plate',-.098,.869,8.203,2.139,.044,.826,0x676056,mat.pewter);
  // The liner is a separate, damp surface. Its short triangles receive
  // contact from each catch and from the leaves between the battens.
  work.patch('gsTrayBed',123,49,(u,v)=>[u-.5,.0021*sin(3*PI*u)*sin(2*PI*v),v-.5,u,v],false);
  lay('gsTrayBed',-.098,.895,8.203,2.06,1,.766,0x667369,mat.water);
  lay('rail',-.098,.907,7.806,2.148,.084,.046,p.elm,mat.oak);
  for(const s of sides)lay('plate',-.098+1.056*s,.908,8.207,.034,.088,.802,p.teak,mat.oak);
  for(const [a,b]of [[-1.17,-.838],[-.724,.973]]){
    lay('rail',(a+b)/2,.914,8.61,b-a,.075,.046,p.teak,mat.oak);
    lay('rail',(a+b)/2,.886,8.627,b-a,.022,.032,p.iron,mat.iron);
  }
  for(let i=0;i<14;i++){
    const a=-1.042+i*.144;
    lay('plate',a,.896,8.206,.038,.019,.708,0x977153,mat.bamboo);
  }
  lay('plate',-.781,.852,8.809,.145,.024,.434,p.iron,mat.pewter,0,.139);
  for(const s of sides)lay('plate',-.781+.064*s,.883,8.813,.021,.054,.435,p.wood,mat.oak,0,.139);

  // A deep, compressed river fish seen on its side. Sample the neck
  // densely so the ring of the eye and the operculum are part of the skin.
  const catchFish=bundle('Catch');
  const outline=[.091,.382,.573,.715,.836,.918,.975,1,.993,.969,.899,
    .834,.768,.692,.596,.492,.404,.337,.289,.275,.296];
  function scale(t,a){
    const it=t*(outline.length-1),i=min(Math.floor(it),outline.length-2),k=it-i;
    const A=outline[max(0,i-1)],B=outline[i],C=outline[i+1],D=outline[min(i+2,outline.length-1)];
    const rise=B+.5*k*((C-A)+k*(2*A-5*B+4*C-D+k*(3*(B-C)+D-A)));
    const side=cos(a),flank=sin(a),back=.5-.5*side;
    const curve=.009-.026*sin(PI*t)+.014*t*t+.004*sin(8*t);
    const seam=t-.236+.094*side*side-.029*side;
    const gill=.0019*Math.exp(-((seam+.007)**2)/.000121)-.0018*Math.exp(-((seam-.007)**2)/.000078);
    const r=Math.hypot(.437*(t-.109),.055*(side+.245));
    const orbit=.0043*Math.exp(-r*r/.000067)-.0018*Math.exp(-((r-.012)**2)/.000018);
    const lip=.0023*Math.exp(-((t-.019)**2)/.000091);
    return [-.259+.437*t-.0021*side,
      (.049*rise*(1.131-.36*t)+gill+orbit+lip)*flank,
      curve+(.089*rise*(.826+.218*back)+lip)*side];
  }
  // Hide the UV seam below the body. The silver row and dark back share
  // a complete surface, with one continuous normal across each scale.
  const rings=68,steps=48;
  const body=catchFish.part(0x9ca08d,mat.scaleIce);
  for(let j=0;j<=rings;j++)for(let l=0;l<=steps;l++){
    const t=j<32?.294*j/32:.294+.706*(j-32)/(rings-32),a=l/steps;
    const b=body.xyz.length/3;
    body.xyz.push(...scale(t,tau*(a-.25)));body.uv.push(t,a);
    if(j&&l)body.idx.push(b-steps-2,b-1,b,b-steps-2,b,b-steps-1);
  }
  for(const j of [0,rings]){
    const q=body.xyz.length/3;
    const [u,,d]=scale(j/rings,PI/2);
    body.xyz.push(u,0,d);body.uv.push(j/rings,.5);
    for(let i=0;i<steps;i++){
      const a=j*(steps+1)+i;
      if(j)body.idx.push(q,a+1,a);else body.idx.push(q,a,a+1);
    }
  }
  // Folded, split caudal rays, lying against the draining slats.
  const fin=(t,v)=>[.167+(.123-.049*sin(PI*v)+.0027*sin(47*v))*t,
    -.001-.044*t*(1.42-.42*t)+.0023*cos(61*v)*t,
    .027+(v-.5)*(.039+.086*t)+.014*t-.012*t*v];
  catchFish.sheet(10,31,fin,.0017,0x645c48,mat.fin,.121,.156);
  for(let i=0;i<16;i++)catchFish.cord(t=>fin(t,(i+.5)/16),6,t=>.00039+.00093*(1-t),0x897456,mat.fin,5);
  for(const [start,len,side,w]of [[.313,.374,PI,.055],[.672,.149,0,.031],[.438,.137,0,.028]]){
    const flare=(t,s)=>{
      const a=scale(start+len*t,side);
      return [a[0]+s*(.049-.012*t),-.012-.032*s*(1.85-.85*s)+.0019*sin(41*t)*s,
        a[2]+cos(side)*(-.012+s*w*(.699+sin(PI*t)*(.94-.48*t)))];
    };
    catchFish.sheet(19,5,flare,.0019,0x544d42,mat.fin,len*.437,w);
    for(let j=0;j<=9;j++)catchFish.cord(s=>flare(.067+.096*j,s),5,.00091,0x806344,mat.fin,4);
  }
  const pectoral=(t,s)=>{
    const a=scale(.268+.166*t+.016*t*s,1.203-.244*t-.02*s-.268*sin(PI*t)*s);
    return [a[0],a[1]+.0007+.003*sin(PI*t)+.0011*sin(27*s)*t,a[2]];
  };
  catchFish.sheet(13,11,pectoral,.0017,0x76513a,mat.fin,.084,.027);
  for(let i=1;i<7;i++)catchFish.cord(t=>pectoral(t,i/7),7,.00081,0xa0805f,mat.fin,4);
  // A split lower jaw, with the corner turning just under the cheek.
  catchFish.cord(t=>scale(.003+.051*t,1.512-.527*t+.054*sin(7*t)),11,t=>.00114-.00084*t,0x2d221c,mat.fin);
  catchFish.cord(t=>scale(.005+.039*t,1.356-.517*t),10,t=>.00156-.0012*t,0x624b3d,mat.fin);
  for(const [a,d,s,b]of [[-.936,8.253,.931,-1.23],[-.597,8.162,1.104,1.657],
    [-.231,8.141,.895,1.462],[.134,8.138,1.015,-1.898],[.422,8.212,.787,-1.617],
    [.738,8.201,1.123,-1.251]]){
    catchFish.place(a,.907+.0468*s,d,s,b);
  }

  // Flat, damp leaves follow the bed, crumpling at the timber rim.
  const reeds=guishiRandom(12473);
  for(let j=0;j<115;j++){
    const x=-1.022+1.842*reeds(),w=.009+reeds()*.026;
    const skew=.237*(reeds()-.5),length=.157+.317*reeds();
    const d=7.847+(.706-length)*reeds(),a=.002+.008*reeds(),phase=reeds()*8;
    const tip=.006+.009*reeds();
    sheet(9,4,(t,v)=>{
      const u=v-.5,wd=w*(.113+.887*sin(PI*(.03+.965*t))**.81);
      return [x+skew*t+wd*u+.029*sin(phase+2.6*t),
        .9005+a+.004*sin(phase+t*7)+wd*(.28*abs(u)+.27*u*sin(phase+5*t))+tip*t**6,
        d+length*t-.23*u*skew*wd];
    },.00094,j%3?0x40442a:0x695a39,mat.rush,length,w);
  }

  // Rounded chopping block, end-grain scoring and a broad cleaver lying
  // flat with the tang still visible between the two horn scales.
  const block=[1.523,8.188];
  const profile=[[.305,.003],[.333,.009],[.343,.021],[.34,.116],
    [.334,.126],[.327,.132],[.316,.1355]];
  for(let i=1;i<=21;i++)profile.push([max(.0001,.316*(1-i/21)),.1355]);
  work.turned('gsCarpBlock',profile,68);
  const face=geo.gsCarpBlock.attributes;
  for(let i=0;i<face.uv.count;i++){
    const a=face.position.getX(i),d=face.position.getZ(i),theta=Math.atan2(a,d);
    const off=1+.016*sin(3*theta)+.009*cos(7*theta)+.004*sin(12*theta);
    face.position.setXYZ(i,a*off,face.position.getY(i),d*off);
    face.uv.setXY(i,.5+a*off/.624,.5-d*off/.624);
  }
  geo.gsCarpBlock.computeVertexNormals();
  lay('gsCarpBlock',block[0],.846,block[1],1,1,1,0x986c47,mat.endgrain);
  lay('gsAxle',block[0],.896,block[1],.603,.087,.603,p.wood,mat.oak);
  // Knife cuts have direction, depth and a deep centre. Break the oldest
  // into two or three segments and leave the worn outer edge unmarked.
  const scores=guishiRandom(8493);
  for(let i=0;i<53;i++){
    const r=scores()*.222,b=scores()*tau;
    const a=block[0]+r*cos(b),d=block[1]+r*sin(b);
    const length=.009+scores()**2*.078,angle=i%6===0?1.781+scores():scores()*1.23-.63;
    const u=length*cos(angle),v=length*sin(angle),f=.00048+.00067*scores();
    const count=1+(i%3);
    for(let j=0;j<count;j++){
      const m=(j+.06*scores())/count,n=(j+.8+.2*scores())/count;
      cord(t=>{const x=mix(m,n,t)*2-1;
        return [a+u*x,.98141-.00023*x*x,d+v*x+.00044*sin(9*x+b)];
      },4,t=>f*(.152+.848*sin(PI*t)),i%4?0x51341d:0x765132,mat.oak,5);
    }
  }
  const blade=(u,v)=>[1.289+.273*u+.013*v,.9824+.0097*(1.-v)+.0074*u,
    8.081+.166*v+.022*u+.013*sin(PI*u)*v];
  sheet(22,16,blade,(u,v)=>.0016+.0073*(1.-v**4),
    (u,v)=>v>.93?0xc1bba8:v>.782?0x918d80:0x605e55,mat.pewter,.28,.17);
  cord(t=>blade(t,1),20,.00105,0xcac1ab,mat.pewter);
  cord(t=>blade(t,0),18,.00476,p.iron,mat.iron);
  bar([1.54,.998,8.137],[1.827,1.001,8.165],.012,p.iron,mat.iron);
  cord(t=>[1.593+.248*t,1.004-.001*t,8.141+.026*t],24,t=>.021+.0026*cos(6.6*t)+.0017*sin(13*t),
    0x583524,mat.ironwood,16);
  bar([1.573,1.006,8.14],[1.613,1.006,8.143],.0255,p.brass,mat.bronze,'gsAxle');
  bar([1.834,1.004,8.166],[1.844,1.004,8.167],.0256,p.iron,mat.iron,'gsAxle');
  for(let j=0;j<2;j++)lay('pin',1.646+.14*j,1.023-.004*j,8.147+.014*j,.0083,.014,.0083,p.brass,mat.bronze);

  // Alternating split bamboo. The warp bows in at each overpass of the
  // weft and the cut ends disappear under the bound rim.
  const creel=bundle('Weave'),splits=22,rows=13;
  function weave(a,t,offset){
    const r=.221+.089*sin(PI*t*.847)-.018*t+.035*t**10+offset;
    return [sin(a)*r,.031+t*.531,cos(a)*r];
  }
  for(let i=0;i<splits;i++){
    creel.sheet(2,2*rows,(u,t)=>{
      const a=tau*(i+.48*(u-.5))/splits;
      return weave(a,t,.0038*cos(i*PI)*sin(t*PI*rows));
    },.005,i%3?p.elm:p.teak,mat.wicker,.038,.531);
  }
  for(let j=0;j<rows;j++){
    creel.sheet(3*splits,2,(u,v)=>{
      const t=(j+.08+.836*v)/rows;
      return weave(tau*u,t,-.0037*cos(PI*j)*cos(PI*u*splits));
    },.005,j%4?reed:p.elm,mat.wicker,1.77,.035);
  }
  for(const t of [0,.965,1])creel.cord(u=>weave(u*tau,t,0),44,.016,p.teak,mat.wicker,8);
  for(const s of sides){
    creel.cord(t=>{
      const [a,h,d]=weave(.332-.664*t,1,.015*sin(PI*t));
      return [a,h+.095*sin(PI*t),s*d];
    },24,.012,p.teak,mat.wicker,7);
  }
  for(const [a,d,s,b]of [[2.696,8.581,1.216,.761],[-.306,8.17,.748,-.353]]){
    creel.place(a,0,d,s,b);
    lay('gsAxle',a,.022*s,d,.455*s,.044*s,.455*s,p.wood,mat.bamboo);
    for(let i=0;i<11;i++){
      const angle=tau*i/11+b;
      cord(t=>{
        const R=s*(.265+.022*cos(tau*2*t)),q=angle+.082*t;
        return [a+R*sin(q),s*(.55+.029*sin(tau*2*t)),d+R*cos(q)];
      },16,.005*s,p.pale,mat.cord,5);
    }
  }

  // Open tubs, slight gaps at the stave seams. Copper rivets secure the
  // bent iron hoops and the arched grip pivots on the upper pair.
  const tub=bundle('Tub'),staves=16;
  const stavePoint=(u,t,off=0)=>{
    const a=tau*u,r=.215+.041*t+.006*sin(PI*t)+off;
    return [sin(a)*r,.004+.397*t,cos(a)*r];
  };
  for(let j=0;j<staves;j++){
    const end=1-rand()*.021;
    tub.sheet(4,5,(u,t)=>stavePoint((j+.012+.976*u)/staves,t*end),
      .018,j%3?p.teak:p.wood,mat.oak,.092,.402);
  }
  for(const t of [.135,.768]){
    tub.sheet(64,2,(u,v)=>stavePoint(u,t+.094*v,.011),.008,p.iron,mat.iron,1.45,.038);
  }
  const handle=t=>[.264*cos(PI*t),.324+.104*sin(t*PI),.279*sin(PI*t)];
  tub.cord(handle,27,.009,p.iron,mat.iron);
  tub.cord(t=>handle(.381+.238*t),11,.019,p.wood,mat.oak,8);
  for(const [a,d,s,b]of [[-.783,8.996,1,.057],[3.204,7.58,1.128,.48]]){
    tub.place(a,0,d,s,b);
    lay('gsAxle',a,.024*s,d,.427*s,.048*s,.427*s,p.wood,mat.oak);
    const level=a<0?.263:.154;
    const diameter=.423+.081*level/.397;
    lay('gsCoin',a,level*s,d,diameter*s,diameter*s,1,0x415853,mat.water,0,-PI*.5);
    for(const side of sides){
      const U=a+.27*s*side*cos(b),D=d-.27*s*side*sin(b);
      bar([a+.235*s*side*cos(b),.324*s,d-.235*s*side*sin(b)],
        [U,.324*s,D],.018*s,p.iron,mat.iron,'pin');
      lay('bead',U,.324*s,D,.037*s,.037*s,.037*s,p.copper,mat.copper);
    }
  }
  stall.place();
}
