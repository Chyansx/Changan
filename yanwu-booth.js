// The bearing below the floor is the only contact with the lifting arm.
// All dimensions are local metres above the finished planks.
function yanwuBooth(work){
  const {T,geo,mat,patch,sides}=work;
  const {sin,cos,abs,PI,max,round}=Math,tau=2*PI;
  const C=yanwuPlan.booth,red=0x8e3429,ox=0x672622,umber=0x472226;
  const gold=0xd7ac61,brass=0xb28245,bronze=0x845d39,iron=0x443b36;
  const jade=0x376358,green=0x254942;
  const at=(x,y,z)=>[x+C.x,y+C.y,z+C.z];
  const put=(name,x,y,z,w,h,d,c,k=mat.lacquer,...angles)=>
    work.put(name,...at(x,y,z),w,h,d,c,k,...angles);
  const wood=(x,y,z,w,h,d,c=red,a=0,roll=0,pitch=0)=>
    put(h>w*2?'stile':w>h*2?'rail':'plate',x,y,z,w,h,d,c,mat.lacquer,a,roll,pitch);
  const spar=(p,q,r,c=ox,k=mat.lacquer)=>work.beam(...at(...p),...at(...q),r,c,k);
  const wire=(p,q,r,c=brass,k=mat.gilt)=>work.roundBeam(at(...p),at(...q),r,c,k);
  const band=(x,y,z,w,h,d,c=brass,a=0)=>put('plate',x,y,z,w,h,d,c,mat.gilt,a);
  function turned(name,profile,count){
    work.turned(name,profile,count);
    geo[name].normalizeNormals();
  }
  const ring=(x,y,z,s,c=brass,a=0,p=0)=>put('ywbEye',x,y,z,s,s,s,c,mat.gilt,a,0,p);
  geo.ywbEye=new T.TorusGeometry(.5,.071,5,14);
  // A station on each long or short face, measured from the centre out.
  function face(a){
    const {at:point,lay}=courtBay({put},0,0,a);
    return {point,lay};
  }

  function floor(){
    for(let i=0;i<16;i++){
      const c=[0x884735,0x87432e,0x754133,0x804332,0x7d3b2e][i%5];
      wood(0,-.033,(i-7.5)*.23,4.58,.066,.23,c);
    }
    wood(0,-.109,0,4.564,.09,3.664,ox);
    // Crossed joists, four haunches and the flat, unchamfered bearing face.
    for(const s of sides){
      wood(0,-.208,s*.61,4.47,.143,.169,umber);
      wood(s*.702,-.263,0,.172,.158,3.582,red);
      wood(s*1.643,-.204,0,.135,.112,3.6,red);
      for(const q of sides){
        spar([s*.64,-.317,q*.572],[s*2.166,-.191,q*1.737],.155,ox);
        spar([s*.83,-.381,q*.72],[s*2.04,-.277,q*1.64],.031,brass,mat.gilt);
        put('pin',s*1.64,-.286,q*.61,.084,.033,.084,bronze,mat.gilt);
      }
    }
    wood(0,-.24,0,1.94,.188,1.68,umber);
    band(0,-.341,0,1.85,.055,1.606,bronze);
    put('box',0,-.392,0,1.64,.078,1.45,iron,mat.steel);
    for(const x of [-.813,.813])for(const z of [-.62,0,.62])
      put('pin',x,-.387,z,.068,.071,.068,brass,mat.gilt);
  }

  turned('ywbCap',[[.059,0],[.063,.014],[.047,.031],[.044,.092],[.038,.106],
    [.023,.11],[.047,.127],[.049,.151],[.033,.173],[.008,.182]],10);
  function gallery(end,a){
    const {lay,point}=face(a);
    const w=end?1.735:2.185,d=end?2.185:1.735,count=end?20:26;
    // The small green courses protect the exposed end grain of the joists.
    lay('rail',0,-.185,d+.034,w*2+.145,.21,.157,umber);
    lay('rail',0,-.277,d+.082,w*2+.161,.037,.089,brass,mat.gilt);
    lay('rail',0,-.106,d+.128,w*2+.246,.059,.181,green,mat.glaze,0,.36);
    for(let j=0;j<count;j++){
      const u=((j+.5)/count-.5)*(2*w+.2);
      lay('pin',u,-.101,d+.136,.087,.211,.087,j%3?jade:0x326052,mat.glaze,0,PI/2+.36);
      lay('shield',u,-.14,d+.237,.054,.054,.036,brass,mat.gilt,0,.36);
    }
    for(const [y,h,r,c] of [[.094,.109,.103,ox],[.281,.042,.059,red],[.46,.071,.091,red]])
      lay('rail',0,y,d,w*2+.184,h,r,c);
    for(let i=0;i<3;i++){
      const u=w*(i*2/3-1),mid=u+w/3;
      lay('stile',u,.259,d,.112,.522,.112,ox);
      lay('plate',u,.077,d,.14,.135,.138,umber);
      lay('plate',u,.51,d,.137,.04,.14,bronze,mat.gilt);
      lay('ywbCap',u,.526,d,1,1,1,gold,mat.gilt);
      for(const s of sides){
        const x=mid+w*.162*s;
        lay('stile',x,.216,d,.037,.166,.046,red);
        lay('plate',x,.157,d,.111,.033,.071,brass,mat.gilt);
        lay('ember',x,.281,d+.031,.036,.038,.028,gold,mat.gilt);
      }
      lay('shield',mid,.465,d+.046,.147,.079,.023,brass,mat.gilt);
    }
    // Hip beams under the eaves tie both pairs of columns together.
    const span=end?1.13:1.39,bay=end?1.39:1.13;
    lay('rail',0,1.905,bay,span*2+.29,.096,.105,ox);
    lay('rail',0,2.095,bay+.276,span*2+1.18,.114,.133,red);
    lay('rail',0,2.157,bay+.298,span*2+1.22,.026,.153,brass,mat.gilt);
    for(const s of sides){
      spar(point(span*s,1.733,bay),point((span-.375)*s,1.905,bay),.058);
      spar(point(span*s,1.892,bay),point(span*s,2.21,bay+.819),.081,red);
    }
  }

  function framing(){
    // Cusped bronze shoes rise up the shafts without a flat decal.
    patch('ywbShoe',40,4,(u,t)=>{
      const r=.124-.0195*t;
      return [-sin(tau*u)*r,.143+t*(.148+.175*(.5+.5*cos(5*tau*u))**1.8),
        cos(tau*u)*r,u,t];
    });
    turned('ywbPlinth',[[.106,0],[.165,.008],[.166,.047],[.137,.067],[.121,.109],
      [.137,.125],[.136,.151],[.116,.18]],16);
    const p=new T.Shape();
    p.moveTo(-.5,.04);
    p.lineTo(-.5,-.012);p.quadraticCurveTo(-.282,-.016,-.182,-.072);
    p.lineTo(.182,-.072);p.quadraticCurveTo(.282,-.016,.5,-.012);
    p.lineTo(.5,.04);p.lineTo(.36,.04);p.lineTo(.321,.017);
    p.lineTo(-.321,.017);p.lineTo(-.36,.04);p.closePath();
    geo.ywbArm=new T.ExtrudeGeometry(p,{depth:.087,curveSegments:2,bevelSegments:1,
      bevelSize:.006,bevelThickness:.006}).translate(0,0,-.0435);
    for(const s of sides)for(const t of sides){
      const x=1.39*s,z=1.13*t;
      put('shaft',x,.962,z,.21,1.917,.21,0x773125,mat.lacquer);
      put('ywbPlinth',x,0,z,1,1,1,umber,mat.lacquer);
      put('ywbShoe',x,0,z,1,1,1,brass,mat.gilt);
      for(const y of [.135,1.759])put('pole',x,y,z,.271,.036,.271,gold,mat.gilt);
      wood(x,1.821,z,.265,.116,.264,ox);
      for(let j=0;j<3;j++){
        const w=.567+j*.227,y=1.92+j*.107;
        const {point,lay}=face(j===1?PI/2:0);
        const u=j===1?-z:x,v=j===1?x:z;
        lay('ywbArm',u,y,v,w,1,1,j===1?red:ox);
        for(const q of sides){
          const end=u+q*w*.424;
          lay('plate',end,y+.071,v,.108,.073,.148,j===2?jade:red);
          lay('plate',end,y+.035,v,.113,.021,.153,brass,mat.gilt);
          if(j<2){
            const [a,b,c]=point(end,y+.136,v);
            wood(a,b,c,.298,.078,.084,ox,j===0?PI/2:0);
          }
        }
      }
      spar([x,1.944,z],[s*2.63,2.29,t*2.282],.123,red);
      spar([x,1.871,z],[s*2.56,2.223,t*2.208],.03,brass,mat.gilt);
    }
  }

  function roof(){
    const W=2.884,D=2.524,R=W/3;
    // The short and long slopes share twelve tile intervals along the hip.
    // The first point on each cover tile stays on that diagonal.
    const level=(t,u)=>2.178+.516*(1-t)**1.62+.28*t*t*abs(u)**4.75;
    for(const end of [false,true]){
      const n=end?12:18,mid=end?0:6,w=end?D:W,d=end?W:D,start=end?R:0;
      const key=end?'ywbEnd':'ywbFront';
      function slope(ch,t,h=0){
        const span=mid+12*t;
        return [w*ch/n,level(t,span?ch/span:0)+h,start+(d-start)*t];
      }
      // Every row ends at the same two corners. Share those vertices so
      // the outermost tile and its return have a single normal at each tip.
      function courses(name,steps,rows,lining){
        const xyz=[],uv=[],idx=[],cols=n*steps*2;
        let previous=[];
        for(let j=0;j<=rows;j++){
          const row=[];
          for(let i=0;i<=cols;i++){
            if(j&&(i===0||i===cols))row.push(previous[i]);
            else{
              const ch=(i/steps-n)*(lining?-1:1),b=max(0,(abs(ch)-mid)/12);
              const t=b+(1-b)*j/rows,roll=cos(tau*ch);
              const h=lining?0:.143+.052*max(0,roll)**.72+.012*roll;
              row.push(xyz.length/3);
              xyz.push(...slope(ch,t,h));uv.push(ch,t*10);
            }
            if(j&&i){
              if(i>1)idx.push(previous[i-1],row[i-1],row[i]);
              if(i<cols)idx.push(previous[i-1],row[i],previous[i]);
            }
          }
          previous=row;
        }
        geo[key+name]=work.surfaceGeometry(xyz,uv,idx);
      }
      courses('Tiles',6,10,false);
      courses('Soffit',1,8,true);
      const edge=[[0,0],[.033,.013],[.033,.048],[.018,.06],[.019,.113],[0,.143]];
      patch(key+'Lip',n*2,edge.length-1,(u,t)=>{
        const [dz,h]=edge[round(t*(edge.length-1))];
        return [(1-u*2)*w,level(1,1-u*2)+h,d+dz,u*2*n,t];
      });
      for(const s of sides){
        const a=(s===1?0:PI)+(end?PI/2:0),{lay,point}=face(a);
        lay(key+'Tiles',0,0,0,1,1,1,0x36554c,mat.glaze);
        lay(key+'Soffit',0,0,0,1,1,1,umber);
        lay(key+'Lip',0,0,0,1,1,1,green,mat.glaze);
        for(let i=1-n;i<n;i++){
          const x=w*i/n,y=level(1,i/n);
          lay('pin',x,y+.143,d+.017,.136,.111,.136,jade,mat.glaze,0,PI/2);
          lay('boss',x,y+.143,d+.075,.084,.084,1,bronze,mat.gilt);
          lay('shield',x,y+.143,d+.074,.046,.046,.028,gold,mat.gilt);
          if(i%2===0){
            // Terminate the rafters on the same line as the curved fascia.
            const p=point(...slope(i,1,-.018));
            const t=max(.458,(abs(i)-mid)/12+.045);
            const q=point(...slope(i,t,-.051));
            spar(p,q,.079,i%4?red:ox);
            lay('plate',x,y-.019,d,.076,.067,.041,brass,mat.gilt);
          }
        }
        for(let i=-n;i<n;i++){
          const edgePoint=j=>point(w*j/n,level(1,j/n)+.047,d+.033);
          wire(edgePoint(i),edgePoint(i+1),.012);
        }
        const span=end?1.13:1.39,depth=end?1.39:1.13;
        lay('rail',0,2.222,depth,span*2+.92,.116,.145,ox);
        lay('rail',0,2.319,depth-.235,span*2+.612,.106,.145,red);
        for(const q of sides){
          spar(point(q*span,2.204,depth+.168),point(q*span,2.373,depth-.36),.121,ox);
          lay('plate',q*span,2.28,depth-.235,.212,.12,.19,umber);
        }
      }
    }
    const ridge=t=>new T.Vector3(R+(W-R)*t,level(t,1)+.188,D*t);
    const spine=new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>ridge(i/12)));
    geo.ywbHip=new T.TubeGeometry(spine,18,.089,9);
    const cast=courtCasting(work,'ywbWing');
    for(const s of sides){
      // A paired ridge cap covers each join and ends inside a cast beak.
      for(const t of sides){
        const yaw=Math.atan2(D,W-R);
        const a=(s>0?0:PI)+(s===t?0:2*yaw);
        put('ywbHip',s*R-R*cos(a),0,R*sin(a),1,1,1,green,mat.glaze,a);
        for(let j=0;j<12;j++){
          const p=i=>{
            const v=ridge(i/12);
            return [s*v.x,v.y+.079,t*v.z];
          };
          wire(p(j),p(j+1),.017,brass);
        }
      }
      // The horn rises out of the roll tile. The copper underside curls
      // back towards the eave rather than stopping at the end of the hip.
      cast.pair([[W-.284,2.516,s*(D-.358),.062,.081],[W-.093,2.612,s*(D-.119),.097,.12],
        [W+.007,2.673,s*(D+.016),.069,.082],[W+.093,2.789,s*(D+.104),.046,.058],
        [W+.151,2.982,s*(D+.15),.005,.009]],green,mat.glaze,[[.54,.008,brass]],3);
      cast.pair([[W-.181,2.57,s*(D-.159),.023,.047],[W-.025,2.596,s*(D-.048),.039,.061],
        [W+.078,2.661,s*(D+.048),.033,.046],[W+.133,2.748,s*(D+.107),.018,.027],
        [W+.148,2.879,s*(D+.143),.007,.011]],brass,mat.gilt,[],3);
    }
    cast.finish(C.x,C.y,C.z);
    put('pole',0,2.879,0,.172,R*2+.147,.172,green,mat.glaze,0,PI/2);
    for(const s of sides)put('bead',s*R,2.885,0,.223,.181,.22,brass,mat.gilt);
    put('cap',0,2.935,0,.208,.093,.208,bronze,mat.gilt);
    ring(0,3.023,0,.142,gold);
    put('shield',0,3.023,0,.069,.154,.051,jade,mat.china);
  }

  // The desk canopy and the eave over the front sill share the same
  // gable section, down to the folded green edge over each bargeboard.
  function gables(){
    const top=x=>.752*(1-abs(x))**1.49+.112*abs(x)**5;
    patch('ywbVerge',12,50,(u,v)=>{
      const x=u*2-1,k=cos(tau*v*10);
      return [x,top(x)+.058*max(0,k),v*2-1,u,v*10];
    },false);
    patch('ywbGableLining',12,1,(u,v)=>[1-u*2,top(1-u*2)-.108,v*2-1,u,v],false);
    patch('ywbPediment',12,1,(u,t)=>{
      const x=1-u*2;
      return [x,t*(top(x)+.187)-.129,1,u,t];
    });
    function gable(y,z,w,h,d){
      put('ywbVerge',0,y,z,w,h,d,jade,mat.glaze);
      put('ywbGableLining',0,y,z,w,h,d,umber,mat.lacquer);
      wood(0,y-.092*h,z,w*1.871,.059,d*1.95,ox);
      put('pole',0,y+.758*h,z,.092,2*d+.118,.092,green,mat.glaze,0,0,PI/2);
      for(const s of sides){
        const a=s>0?0:PI;
        put('ywbPediment',0,y,z,w,h,d,0x63312b,mat.lacquer,a);
        wood(s*w,y+.032*h,z,.063,.293*h,d*2+.014,green);
        for(const t of sides){
          for(let i=0;i<6;i++){
            const edge=j=>{
              const u=j/6;
              return [w*s*u,y+h*(top(u)-.035),z+t*d];
            };
            spar(edge(i),edge(i+1),.073,red);
            const inlay=j=>{const [x,v,k]=edge(j);return [x,v,k+t*.036]};
            wire(inlay(i),inlay(i+1),.009,gold);
          }
          put('shield',s*.088*w,y+.174*h,z+t*d,.127*w,.279*h,.043,brass,mat.gilt,a);
        }
      }
    }
    gable(.063,1.91,.73,.477,.316);
    gable(1.842,0,1.046,.428,.706);
  }

  function horns(){
    // The local X axis follows the run of the pipe. Each station is normal
    // to the tangent, including the return on the inside of the rolled lip.
    const bend=t=>.111*t+.247*t*t;
    const slope=t=>Math.atan2(.111+.494*t,.974);
    function pipe(name,profile){
      patch(name,36,profile.length-1,(u,v)=>{
        const [t,r]=profile[round(v*(profile.length-1))];
        const a=slope(t),y=r*cos(u*tau);
        return [.974*t+sin(a)*y,-bend(t)+cos(a)*y,-r*sin(tau*u),u,v];
      },false);
    }
    pipe('ywbHorn',[[0,.054],[.196,.048],[.31,.065],[.34,.084],[.365,.082],[.375,.072],
      [.462,.086],[.513,.102],[.572,.105],[.685,.128],[.784,.16],[.864,.207],[.944,.281],[.99,.313]]);
    pipe('ywbBellLip',[[.989,.312],[.995,.321],[1.012,.321],[1.022,.308],[1.012,.293]]);
    pipe('ywbBore',[[1.012,.293],[.95,.258],[.878,.19],[.793,.142],[.662,.096],[.486,.062],[.2,.032],[.158,.006]]);
    // The corner tubes fan towards the front and back edges. Their
    // mouths leave the suspended bells clear on the short sides.
    for(const s of sides)for(const [u,z,dir,k] of [[2.093,0,0,1.044],
      [1.617,1.871,1.159,.815],[.741,1.944,1.304,.624],[1.617,-1.871,-1.159,.815]]){
      const x=u*s,h=2.12,a=(s>0?0:PI)-s*dir;
      if(z===0)wood(2.013*s,2.137,z,.952,.114,.146,ox);
      else wood(x,2.137,z*.871,.134,.117,1.382,ox);
      band(x,2.112,z,.118,.139,.174,bronze);
      put('ywbHorn',x,h,z,k,k,k,z===0?0xd4a860:0xb78649,mat.gilt,a);
      put('ywbBellLip',x,h,z,k,k,k,gold,mat.gilt,a);
      put('ywbBore',x,h,z,k,k,k,0x875531,mat.gilt,a);
      for(const [t,r] of [[.244,.113],[.45,.177],[.542,.21]]){
        const X=x+cos(a)*.974*t*k,Z=z-sin(a)*.974*t*k,Y=h-bend(t)*k;
        ring(X,Y,Z,r*k,t===.45?bronze:gold,a+PI/2,slope(t));
        if(t===.244)wire([X,Y,Z],[z===0?X:x,2.133,Z],.029,bronze);
      }
    }
  }

  function bells(){
    // A scalloped mouth and an inner wall make the hollow visible from below.
    const wall=[[.028,0,0],[.12,-.017,0],[.165,-.067,0],[.199,-.329,0],
      [.205,-.379,.017],[.211,-.429,.043],[.228,-.455,.046],[.219,-.467,.046],
      [.198,-.46,.046],[.179,-.345,0],[.151,-.086,0],[.021,-.023,0]];
    patch('ywbChime',32,wall.length-1,(u,v)=>{
      const [r,h,k]=wall[round(v*(wall.length-1))],a=tau*u;
      return [r*sin(a),h+k*cos(4*a),r*cos(a),u,v];
    },false);
    turned('ywbChimeBand',[[.181,-.33],[.207,-.327],[.211,-.304],[.19,-.299]],24);
    const p=new T.Shape();
    p.moveTo(0,.044);
    p.quadraticCurveTo(.082,-.013,.167,.034);
    p.bezierCurveTo(.178,-.013,.143,-.068,.068,-.063);
    p.lineTo(0,-.099);p.lineTo(-.068,-.063);
    p.bezierCurveTo(-.143,-.068,-.178,-.013,-.167,.034);
    p.quadraticCurveTo(-.082,-.013,0,.044);p.closePath();
    for(const s of sides){
      const eye=new T.Path(Array.from({length:10},(_,i)=>
        new T.Vector2(.095*s+.022*cos(tau*i/10),-.023+.018*sin(tau*i/10))));
      eye.closePath();p.holes.push(eye);
    }
    geo.ywbTongue=new T.ExtrudeGeometry(p,{depth:.021,curveSegments:5,bevelSegments:1,
      bevelSize:.006,bevelThickness:.004}).translate(0,0,-.01);
    for(const s of sides){
      const x=s*2.454,z=.52,a=s*.74;
      wood(2.072*s,2.127,z,.898,.116,.127,red);
      band(x,2.079,z,.143,.102,.136);
      ring(x,1.979,z,.15,gold,a);
      put('ywbChime',x,1.924,z,1,1,1,0x3f4540,mat.steel,a);
      put('ywbChimeBand',x,1.924,z,1,1,1,bronze,mat.gilt,a);
      put('cap',x,1.908,z,.129,.072,.129,brass,mat.gilt);
      put('pole',x,1.852,z,.344,.024,.344,bronze,mat.gilt);
      for(let j=0;j<8;j++){
        const b=a+j*PI/4;
        put('shield',x+.179*sin(b),1.751,z+.179*cos(b),.039,.094,.018,brass,mat.gilt,b);
      }
      put('pin',x,1.677,z,.023,.47,.023,brass,mat.gilt);
      put('bead',x,1.52,z,.093,.122,.093,bronze,mat.gilt);
      ring(x,1.412,z,.106,gold,a);
      put('ywbTongue',x,1.329,z,1,1,1,green,mat.steel,a);
      put('shield',x,1.307,z,.102,.114,.058,brass,mat.gilt,a);
      put('ember',x,1.307,z,.068,.071,.081,jade,mat.china,a);
    }
  }

  function drums(){
    turned('ywbBarrel',[[.373,-.223],[.415,-.186],[.442,-.112],[.455,0],
      [.442,.112],[.415,.186],[.373,.223]],36);
    turned('ywbHoop',[[.407,.166],[.431,.161],[.433,.181],[.42,.22],[.409,.242],
      [.367,.256],[.361,.237],[.351,.233]],36);
    geo.ywbSkin=new T.CircleGeometry(.377,48);
    // The rosette is pressed into the hide. Scrolls on its outer lobes
    // are curved strips raised above the same leather by a few millimetres.
    patch('ywbFlower',80,4,(u,t)=>{
      const a=u*tau,lobe=(.5+.5*cos(8*a))**.81;
      const r=.127+t*(.12+.071*lobe),z=.238+.009*sin(PI*t);
      const x=cos(a)*r,y=sin(a)*r;
      return [x,y,z,.5+x/.754,.5+y/.754];
    },false);
    patch('ywbScroll',14,2,(u,t)=>{
      const a=8.14*u,r=.007+.061*u+.011*(t-.5);
      return [.216+r*cos(a),.842*r*sin(a),.241+.014*sin(PI*t),u,t];
    });
    for(const s of sides){
      const x=s*1.874,z=1.255,y=1.012,a=s*.736;
      const station=(u,h,d)=>[x+cos(a)*u+sin(a)*d,h,z-sin(a)*u+cos(a)*d];
      wood(x,.218,z,.159,.436,.154,ox,a);
      band(x,.043,z,.244,.079,.231,bronze,a);
      wood(x,.419,z,.424,.083,.177,red,a);
      band(x,.451,z,.44,.036,.184,brass,a);
      spar([1.39*s,.344,1.13],[x,.344,z],.112,ox);
      put('ywbBarrel',x,y,z,1,1,1,0x97262a,mat.lacquer,a,0,PI/2);
      ring(x,y+.472,z,.124,brass,a);
      put('pole',x,y+.45,z,.089,.059,.089,bronze,mat.gilt);
      for(const q of sides){
        spar(station(q*.134,.429,0),station(q*.282,.686,0),.089,ox);
        put('plate',...station(q*.235,.615,0),.096,.072,.118,brass,mat.gilt,a,-q*.52);
        put('plate',...station(q*.454,y+.024,0),.044,.088,.083,bronze,mat.gilt,a);
        ring(...station(q*.481,y-.03,0),.114,gold,a+PI/2);
        // Both drums have playable heads on both sides.
        const yaw=a+(q<0?PI:0);
        put('ywbHoop',x,y,z,1,1,1,0x785437,mat.gilt,yaw,0,PI/2);
        put('ywbSkin',...station(0,y,q*.24),1,1,1,0xeecf91,mat.drum,yaw);
        put('ywbFlower',x,y,z,1,1,1,0xd3a56e,mat.drum,yaw);
        for(let i=0;i<8;i++){
          const b=i*tau/8;
          put('ywbScroll',x,y,z,1,1,1,0xc79959,mat.gilt,yaw,b);
          put('shield',...station(.321*cos(b+.393),y+.321*sin(b+.393),q*.24),
            .038,.022,.021,gold,mat.gilt,yaw,q*(b+.393));
        }
        for(let i=0;i<32;i++){
          const b=i*tau/32;
          put('ember',...station(.393*cos(b),y+.393*sin(b),q*.251),
            .029,.029,.024,i%4?brass:gold,mat.gilt,yaw);
        }
      }
    }
  }

  function consoleTable(){
    const hex='ywbHex';
    geo[hex]=new T.CylinderGeometry(.5,.5,1,6);
    geo.ywbDisk=new T.CylinderGeometry(.5,.5,1,36);
    turned('ywbBearing',[[.48,0],[.624,.006],[.617,.072],[.52,.118],[.454,.139],
      [.387,.256],[.362,.387],[.521,.434],[.556,.478],[.839,.561]],28);
    put('ywbBearing',0,0,0,1,1,1,ox,mat.lacquer);
    for(const [h,r,t,c,k=mat.gilt] of [[.073,.628,.034,bronze],[.401,.49,.038,brass],
      [.501,.692,.037,bronze],[.565,1.061,.051,brass],[.618,1.081,.067,umber,mat.lacquer],
      [.652,1.015,.018,0xa36c42]]){
      put('ywbDisk',0,h,0,2*r,t,2*r,c,k);
    }
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      put('shield',.886*sin(a),.657,.886*cos(a),.074,.024,.185,bronze,mat.gilt,a);
      put('ember',1.081*sin(a),.619,1.081*cos(a),.043,.037,.023,brass,mat.gilt,a);
    }
    // A six-sided spindle runs from the bearing race into the gable.
    for(const [base,top,r,c,k] of [[.654,.69,.531,bronze,mat.gilt],[.687,.807,.507,ox,mat.lacquer],
      [.803,.836,.54,brass,mat.gilt],[.832,.891,.402,umber,mat.lacquer],[.884,1.159,.347,0x966737,mat.gilt],
      [1.145,1.194,.421,bronze,mat.gilt],[1.189,1.259,.398,ox,mat.lacquer],
      [1.248,1.764,.272,iron,mat.steel],[1.735,1.825,.413,brass,mat.gilt]]){
      put(hex,0,(base+top)/2,0,r*2,top-base,r*2,c,k,PI/6);
    }
    for(let i=0;i<6;i++){
      const a=i*tau/6,{lay}=face(a);
      lay('plate',0,.748,.441,.375,.071,.019,0xcba465,mat.gilt);
      lay('plate',0,1.012,.302,.272,.189,.026,green,mat.china);
      lay('plate',0,1.016,.317,.121,.121,.017,brass,mat.gilt,PI/4);
      lay('bead',0,1.016,.329,.074,.074,.043,jade,mat.china);
      lay('plate',0,1.48,.24,.206,.366,.022,0xd3984b,mat.lamp);
      for(const q of sides){
        lay('stile',q*.065,1.487,.258,.019,.399,.028,bronze,mat.gilt);
        lay('rail',0,1.485+q*.134,.265,.241,.021,.039,ox);
      }
      lay('pole',.184,1.476,.318,.074,.549,.074,red);
      lay('cap',.184,1.282,.318,.094,.069,.094,brass,mat.gilt);
      lay('pole',.166,1.015,.29,.047,.296,.047,brass,mat.gilt);
    }
    for(const s of sides)for(const t of sides){
      const x=.821*s,z=.492*t;
      put('pole',x,1.225,z,.063,1.151,.063,ox,mat.lacquer);
      put('cap',x,.715,z,.118,.119,.118,brass,mat.gilt);
      put('pole',x,1.759,z,.098,.099,.098,bronze,mat.gilt);
    }
  }

  function curtains(){
    const width=.883,h=.322;
    // Keep the stitched lower edge, rosette and pendant knots on the folds.
    function cloth(u,v){
      const fall=1-v,bow=sin(u*PI),a=tau*u+.27*v;
      return [(u-.5)*width+.011*fall*sin(2*a),
        -.018-h*fall+.021*fall*(1-bow)+.006*sin(4*a)*fall,
        fall*(.017*sin(2*a)+.011*cos(5*a))+.013*bow*sin(PI*v)];
    }
    patch('ywbSilk',24,6,(u,v)=>[...cloth(u,v),u,v]);
    patch('ywbHem',24,2,(u,v)=>{
      const [x,y,z]=cloth(u,.045*v);
      return [x,y,z+.004*sin(PI*v),u,v];
    });
    patch('ywbNeedlework',72,3,(u,t)=>{
      const a=tau*u,r=.077+.012*t+.014*cos(8*a);
      const [x,y,z]=cloth(.5+r*cos(a)/width,.5+r*sin(a)/h);
      return [x,y,z+.006*sin(PI*t)-.002,u,t];
    });
    patch('ywbScreen',16,9,(u,t)=>{
      const a=tau*u+.33*t;
      return [(u-.5)*.643+.034*cos(a)*(1-t),-.978*(1-t)+.014*sin(a*3),
        (.046*sin(a*2)+.012*sin(a*5))*(1-.83*t),u,t];
    });
    for(const s of sides){
      const a=s>0?0:PI,{lay,point}=face(a);
      lay('pole',0,1.79,.673,.071,2.095,.071,ox,mat.lacquer,PI/2);
      for(const q of sides){
        lay('ywbSilk',.448*q,1.798,.673,1,1,1,0xc98b38,mat.brocade);
        lay('ywbHem',.448*q,1.798,.673,1,1,1,gold,mat.felt);
        lay('ywbNeedlework',.448*q,1.798,.673,1,1,1,0xecc78a,mat.felt);
        lay('bead',q*1.042,1.79,.673,.092,.078,.079,brass,mat.gilt);
      }
      for(const i of [-1,0,1]){
        const u=.875*i,bottom=i?1.447:1.425,length=i?.174:.326,w=i?.06:.089;
        wire(point(u,1.792,.698),point(u,bottom,.698),.008,bronze);
        lay('bead',u,bottom,.698,w,.072,w,gold,mat.gilt);
        lay('silkKnot',u,bottom-.013,.698,w,length,w,0x773f22,mat.felt);
        lay('silkThreads',u,bottom-.013,.698,w,length,w,0xb58043,mat.felt);
        lay('pole',u,bottom-.013-.235*length,.698,.59*w,.017,.59*w,gold,mat.gilt);
      }
      put('ywbScreen',.995*s,1.892,-1.13,1,1,1,0xb27934,mat.felt);
    }
  }

  floor();
  framing();
  for(let i=0;i<4;i++)gallery(i%2!==0,i*PI/2);
  roof();
  gables();
  horns();
  bells();
  drums();
  consoleTable();
  curtains();
}
