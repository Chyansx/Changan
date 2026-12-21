// Local to the east tea platform. The centre service sits below the scroll.
// The other two keep the same joinery but have their own pottery and setting.
function xuanduTea(a){
  const {T,geo,mat,put,sides,surfaceGeometry}=a,p=xuanduPaint;
  const {PI,cos,sin,abs,hypot,min,max}=Math,tau=2*PI,tag='xtLeaves';
  const X=9.663,floor=.295,top=floor+.525;
  const elm=0x60412f,edge=0x795139,ebony=0x392c26,brass=0x99764b;
  const kiln=0x789e96,milk=0xc5cdb6,ink=0x3b5855;

  // Shared rings keep the normals continuous over the lips and back inside
  // the bowls. A pole has only one vertex. Empty stations mark a pierced wall.
  function shell(id,draw){
    const name=tag+id;
    if(geo[name])return name;
    const xyz=[],uv=[],idx=[];
    function ring(n,v,point){
      return Array.from({length:n},(_,i)=>{
        const pos=point(tau*i/n,i);
        if(!pos)return -1;
        uv.push(i/n,v);
        return xyz.push(...pos)/3-1;
      });
    }
    function join(lo,hi){
      const n=max(lo.length,hi.length);
      for(let i=0;i<n;i++){
        const b=lo[i%lo.length],c=lo[(i+1)%lo.length];
        const d=hi[(i+1)%hi.length],e=hi[i%hi.length];
        if(min(b,c,d,e)<0)continue;
        if(b!==c)idx.push(b,c,d);
        if(d!==e)idx.push(b,d,e);
      }
    }
    function sweep(rows,n,sample,loop=false,ordinate){
      const bands=rows.map((row,j)=>ring(row[0]===0?1:n,ordinate?ordinate(row):j/(rows.length-1),
        (q,i)=>sample(row,q,i,j)));
      for(let j=1;j<bands.length;j++)join(bands[j-1],bands[j]);
      if(loop)join(bands.at(-1),bands[0]);
      return bands;
    }
    draw(sweep,ring,join);
    geo[name]=surfaceGeometry(xyz,uv,idx);
    return name;
  }
  const lathe=([r,y],q)=>[r*cos(q),y,-r*sin(q)];
  const turned=(id,rows,n,sample=lathe,loop=false)=>shell(id,sweep=>sweep(rows,n,sample,loop));

  // The arched opening is cut all the way through each apron. Its curved
  // returns die into the legs, which tenon into one pierced shoe at each end.
  function timber(id,d,b,trace){
    const name=tag+id;
    if(!geo[name]){
      const path=new T.Shape();
      trace(path);
      path.closePath();
      geo[name]=new T.ExtrudeGeometry(path,{depth:d,bevelSize:b,bevelThickness:b,
        bevelSegments:1,curveSegments:5});
      geo[name].translate(0,0,-d/2);
    }
    return name;
  }
  const shoe=timber('Shoe',.127,.005,s=>{
    s.moveTo(-.382,.005);s.lineTo(-.337,.005);
    s.bezierCurveTo(-.304,.038,.304,.038,.337,.005);
    s.lineTo(.382,.005);s.quadraticCurveTo(.401,.039,.391,.052);
    s.lineTo(.341,.061);s.lineTo(-.341,.061);
    s.lineTo(-.391,.052);s.quadraticCurveTo(-.401,.039,-.382,.005);
  });
  const leg=timber('Leg',.091,.005,s=>{
    s.moveTo(.615,.052);s.lineTo(.72,.052);
    s.bezierCurveTo(.711,.117,.758,.138,.747,.229);
    s.bezierCurveTo(.741,.314,.7,.38,.723,.465);
    s.lineTo(.594,.465);
    s.bezierCurveTo(.594,.394,.646,.306,.653,.223);
    s.bezierCurveTo(.662,.147,.615,.13,.615,.052);
  });
  const apron=timber('Arch',.048,.004,s=>{
    s.moveTo(-.656,.457);s.lineTo(-.656,.271);
    s.bezierCurveTo(-.568,.275,-.621,.35,-.527,.343);
    s.bezierCurveTo(-.442,.335,-.487,.384,-.377,.385);
    s.bezierCurveTo(-.234,.385,-.106,.37,0,.412);
    s.bezierCurveTo(.106,.37,.234,.385,.377,.385);
    s.bezierCurveTo(.487,.384,.442,.335,.527,.343);
    s.bezierCurveTo(.621,.35,.568,.275,.656,.271);
    s.lineTo(.656,.457);
  });
  // The inset board takes the contact shadows of the actual pots, cups
  // and trays. Keep a mitred margin clear for the enclosing rails.
  const {board}=xuanduStationery(a);
  board('xtServingBoard',64,28,(u,v,t)=>{
    const bevel=(2*u-1)**32+(2*v-1)**16;
    return [(u-.5)*1.584,(t-1)*.06-.00123*bevel*t,(v-.5)*.698];
  });
  function table(z,field){
    const rail=(u,y,d,w,h,b,c,k=mat.oak,turn=0)=>
      put('rail',X+u,floor+y,z+d,w,h,b,c,k,turn);
    rail(0,.456,0,1.683,.029,.783,ebony,mat.inkwood);
    put('xtServingBoard',X,top,z,1,1,1,field,mat.oak);
    for(const s of sides){
      // A framed panel with a narrow quirk and a bronze string on the edge.
      rail(0,.494,.39*s,1.764,.062,.079,edge);
      rail(.837*s,.494,0,.701,.062,.086,edge,mat.oak,PI/2);
      rail(0,.483,.429*s,1.749,.005,.003,brass,mat.bronze);
      rail(.882*s,.483,0,.842,.005,.003,brass,mat.bronze,PI/2);
      put(shoe,X+.67*s,floor,z,1,1,1,ebony,mat.inkwood,PI/2);
      put(apron,X+.67*s,floor,z,.427,1,1,elm,mat.oak,PI/2);
      put(apron,X,floor,z+.286*s,1,1,1,elm,mat.oak);
      rail(0,.438,.315*s,1.246,.013,.021,edge);
      rail(.7*s,.438,0,.532,.013,.019,edge,mat.oak,PI/2);
      for(const j of sides){
        const u=.666*s,d=.286*j;
        put(leg,X,floor,z+d,1,1,1,elm,mat.oak,s>0?0:PI);
        rail(u,.075,d,.121,.022,.114,edge);
        rail(u,.069,d,.124,.006,.117,brass,mat.bronze);
        // Exposed end of the cross tenon and its locking peg.
        put('plate',X+u,floor+.398,z+.337*j,.052,.031,.009,ebony,mat.inkwood);
        put('pin',X+u,floor+.398,z+.342*j,.012,.005,.012,brass,mat.bronze,0,0,PI/2);
      }
    }
  }

  // The cover gathers into the welt, then rounds out again above it. Keep
  // the bottom flat and give the centre a shallow depression under the knot.
  function fold(r,y,k,q){
    const pleat=cos(12*q+.44*sin(3*q)+8*y);
    const tuck=(.006*sin(5*q+.47)+.004*cos(9*q)-.012*max(0,pleat)**3)*k;
    const radius=r*(1+tuck);
    return [.484*radius*cos(q),y+k*(.004*sin(4*q)-.006*max(0,pleat)**2),-.342*radius*sin(q)];
  }
  const pad=turned('Pad',[[0,0,0],[.56,0,0],[.81,.004,0],[.915,.016,.24],
    [.969,.042,.48],[.994,.07,.86],[1,.088,1],[.994,.095,1],[.999,.103,1],
    [.978,.13,.9],[.919,.155,.72],[.815,.169,.41],[.63,.18,.25],
    [.424,.173,.19],[.181,.15,.34],[.065,.137,.18],[0,.134,0]],60,
    ([r,y,k],q)=>fold(r,y,k,q));
  const welt=turned('Welt',Array.from({length:6},(_,i)=>[1,i*PI/3]),60,
    ([,t],q)=>fold(1+.019*cos(t),.095+.008*sin(t),1,q),true);
  function cushion(x,z,yaw,w,c){
    put(pad,x,floor,z,w,1,1,c,mat.cotton,yaw);
    put(welt,x,floor,z,w,1,1,0xaa956c,mat.matting,yaw);
    put('pin',x,floor+.137,z,.043,.012,.043,0x987d55,mat.matting,yaw);
  }

  // Each wall has a four-by-four opening at the belly. Carry its sixteen
  // boundary vertices into the curved spout, roll over the lip and run the
  // bore all the way back to the opening in the inner wall.
  function kettle(style){
    return shell('Pot'+style,(sweep,ring,join)=>{
      const shoulder=[.101,.119,.132][style],waist=[.131,.142,.139][style];
      const wall=[[0,.012],[.061,.012],[.067,.009],[.069,.001],[.071,0],
        [.082,0],[.084,.002],[.084,.013],[.093,.019],[.112,.033],
        [waist-.004,.051],[waist,.073,-2],[.139,.091,-1],[.143,.109,0],
        [.142,.127,1],[.136,.145,2],[shoulder,.168],
        [style===0?.077:.096,.187],[.079,.197],[.076,.209],
        [.08,.213],[.08,.219],[.078,.221],[.07,.221],[.068,.219],
        [.067,.208],[.068,.193],[style===0?.069:.089,.179],[shoulder-.011,.162],
        [.126,.145,2],[.132,.127,1],[.133,.109,0],[.129,.091,-1],
        [waist-.01,.073,-2],[waist-.014,.054],[.103,.04],[.084,.028],[.061,.025],[0,.025]];
      // Round the thrown shoulder without disturbing the spout opening.
      function smooth(from,to){
        const curve=new T.CatmullRomCurve3(wall.slice(from-1,to+2)
          .map(([r,y])=>new T.Vector3(r,y,0)));
        const points=[];
        for(let i=0;i<to-from;i++){
          for(let j=1;j<=3;j++){
            const t=(i+1+j/3)/(to-from+2);
            const {x,y}=curve.getPoint(t);
            points.push([x,y]);
          }
        }
        wall.splice(from+1,to-from,...points);
      }
      smooth(15,18);
      const n=48;
      const outer=wall.findIndex(row=>row[2]===0),inner=wall.findLastIndex(row=>row[2]===0);
      const body=sweep(wall,n,([r,y,k],q,i,j)=>{
        const u=i>n/2?i-n:i;
        if(k!==undefined&&abs(u)<=2){
          if(abs(k)<2&&abs(u)<2)return null;
          // Round off the four corners of the cut before drawing the clay.
          const scale=2/hypot(u,k)*(j>outer+2?.84:1);
          q=tau*u*scale/n;
          y=.109+.018*k*scale;
        }
        if(style===2&&y>.015&&y<.195)
          r*=1+.015*(cos(8*q)-1)*sin(PI*(y-.015)/.18);
        return lathe([r,y],q);
      });
      function throat(mid,step){
        return Array.from({length:16},(_,i)=>{
          const a=tau*i/16,f=2/max(abs(cos(a)),abs(sin(a)));
          const u=Math.round(-f*cos(a)),k=Math.round(-f*sin(a));
          return body[mid+k*step][(u+n)%n];
        });
      }
      const bend=[[.151,.11,.032,.14],[.162,.113,.028,.39],[.174,.12,.024,.63],
        [.185,.13,.021,.84],[.194,.142,.018,.997],[.202,.157,.016,1.13],
        [.209,.172,.0145,1.12],[.217,.186,.0135,.98],[.227,.198,.013,.78],
        [.238,.207,.013,.58],[.248,.213,.014,.51],[.256,.218,.0155,.68],
        [.26,.222,.016,.89],[.262,.225,.0162,1.04]];
      const spout=[...bend,[.2627,.2265,.015,1.04],[.2627,.2265,.0128,1.04],
        ...bend.slice().reverse().map(([x,y,r,t])=>[x,y,r-.0047,t])];
      let prev=throat(outer,1);
      for(const [j,[x,y,r,t]]of spout.entries()){
        const next=ring(16,j/(spout.length-1),q=>[
          x+r*sin(t)*sin(q),y-r*cos(t)*sin(q),r*cos(q)]);
        join(prev,next);
        prev=next;
      }
      join(prev,throat(inner,-1));

      // A ribbon handle broadens into pads at the two attachment points.
      // The high loop on the small pot and the low one on the fluted pot
      // follow different arcs, with space between the grip and the body.
      const lift=[.035,0,-.014][style],reach=[.242,.231,.253][style];
      const grip=new T.CatmullRomCurve3([
        [-.105,.05],[-.153,.045],[-.196,.059],[-reach+.005,.101],
        [-reach,.159+lift*.5],[-reach+.038,.2+lift],[-.138,.2+lift],
        [-.108,.181+lift*.48],[-.076,.17]
      ].map(([x,y])=>new T.Vector3(x,y,0)));
      const count=64,loop=Array.from({length:count+1},(_,j)=>{
        const t=j/count,v=grip.getPoint(t),d=grip.getTangent(t);
        const w=.013+.013*(2*t-1)**6;
        return [w,v,d];
      });
      const rows=sweep(loop,18,([w,v,d],q)=>[
        v.x+w*d.y*sin(q),v.y-w*d.x*sin(q),1.24*w*cos(q)]);
      for(const j of [0,count]){
        const end=ring(1,j/count,()=>loop[j][1].toArray());
        if(j)join(rows[j],end);
        else join(end,rows[j]);
      }
    });
  }
  const cover=turned('Lid',[[0,.228],[.044,.226],[.06,.219],[.061,.211],
    [.065,.211],[.065,.22],[.078,.2205],[.081,.222],[.081,.225],[.078,.228],
    [.071,.23],[.054,.238],[.03,.243],[.019,.245],[.014,.249],[.012,.255],
    [.017,.261],[.018,.266],[.016,.271],[.01,.275],[0,.277]],56);
  const band=turned('Braid',[[.998,-.014],[1.011,-.012],[1.011,.012],
    [.998,.014],[.976,.008],[.976,-.009]],36,lathe,true);
  const tray=turned('Tray',[[0,.005],[.127,.005],[.135,0],[.154,0],[.166,.007],
    [.202,.011],[.218,.023],[.221,.031],[.218,.035],[.212,.035],[.206,.03],
    [.2,.023],[.177,.019],[.137,.019],[0,.019]],48,([r,y],q)=>{
      const lobe=max(0,r-.168)*cos(6*q);
      return lathe([r+.18*lobe,y+.057*lobe],q);
    });
  function pot(style,x,z,yaw,w,h,tint){
    const y=top+.019;
    put(tray,x,top,z,1.19,1,1,style===0?ink:ebony,mat.lacquer,yaw);
    put(kettle(style),x,y,z,w,h,w,tint,mat.china,yaw);
    put(cover,x,y,z,w,h,w,style===2?0x76938a:tint,mat.china,yaw);
    for(const [r,v,c,k] of [[.084,.008,0x948165,mat.china],[.081,.224,brass,mat.bronze]])
      put(band,x,y+v*h,z,r*w,r*h,r*w,c,k,yaw);
  }

  // A recessed foot sits in the centre of the foliated saucer. The liquid
  // curves up at the wall, leaving the narrow return under the lip visible.
  const saucer=turned('Saucer',[[0,.004],[.05,.004],[.053,0],[.062,0],[.065,.005],
    [.081,.009],[.095,.017],[.1,.024],[.098,.027],[.09,.024],[.079,.018],
    [.061,.014],[.047,.014],[.045,.012],[0,.012]],60,([r,y],q)=>{
      const petal=max(0,r-.062)*cos(5*q);
      return lathe([r+.12*petal,y+.074*petal],q);
    });
  const bowl=turned('Bowl',[[0,.006],[.024,.006],[.026,0],[.032,0],[.034,.002],
    [.034,.009],[.041,.013],[.05,.022],[.059,.037],[.063,.051],[.067,.061],
    [.069,.065],[.0685,.067],[.0665,.0675],[.065,.066],[.061,.056],
    [.057,.043],[.048,.026],[.036,.017],[.025,.014],[0,.014]],64);
  // The rows cluster at the meniscus. Measure distance across the tea
  // independently of the number of rings used to turn that curve.
  const teaRadius=.0605;
  const brew=shell('Brew',sweep=>sweep([[0,.018],[.037,.018],[.0485,.027],[.058,.043],
    [teaRadius,.051],[.058,.05],[.054,.0495],[0,.0495]],64,lathe,false,([r])=>r/teaRadius));
  function cup(x,z,r,h,colour,full=true){
    const y=top+.012*r;
    put(saucer,x,top,z,r,r,r,colour===milk?ink:0x536c60,mat.lacquer);
    put(bowl,x,y,z,r,h,r,colour,mat.china);
    if(full)put(brew,x,y,z,r,h,r,0x84512b,mat.tea);
  }

  // A carved bamboo measure. The section flattens and curls at the tip
  // to form a scoop, then thickens into the handle above its porcelain rest.
  const spoon=turned('Scoop',[[0,-.093,.014,0,0],[.012,-.088,.009,.0018,.005],
    [.021,-.075,.004,.0018,.011],[.024,-.056,.002,.002,.014],
    [.023,-.039,.003,.0018,.012],[.017,-.018,.01,.002,.006],
    [.008,0,.018,.0027,.001],[.006,.028,.021,.003,0],[.007,.085,.025,.003,0],
    [.009,.128,.027,.003,0],[.011,.15,.029,.003,.001],[.009,.161,.032,.003,.001],
    [0,.169,.034,0,0]],20,([w,x,y,t,lift],q)=>{
      // Concentrate samples at both cutting edges of the thin curled scoop.
      q-=.315*sin(2*q);
      return [x,y-t*sin(q)+lift*cos(q)**2,w*cos(q)];
    });
  const rest=turned('Rest',[[0,0],[.015,0],[.019,.004],[.018,.014],
    [.016,.021],[.011,.023],[.009,.022],[0,.022]],20);
  function measure(x,z,yaw){
    const {lay}=courtBay(a,x,z,yaw);
    lay(spoon,0,top,0,1,1,1,0xb18b55,mat.oak);
    lay(rest,.085,top,0,.76,1,1.82,milk,mat.china);
  }
  function caddy(x,z){
    const jar=turned('Caddy',[[0,.005],[.048,.005],[.05,0],[.066,0],[.073,.007],
      [.074,.02],[.072,.023],[.072,.119],[.075,.121],[.075,.13],[.065,.135],
      [.064,.146],[.057,.146],[.057,.131],[.065,.119],[.065,.014],[0,.014]],26);
    const lid=turned('Stopper',[[0,.145],[.071,.145],[.074,.149],[.074,.163],
      [.069,.168],[.025,.17],[.017,.174],[.018,.185],[.013,.189],[0,.19]],26);
    put(jar,x,top,z,1,1,1,ink,mat.jade);
    put(lid,x,top,z,1,1,1,elm,mat.oak);
    for(const y of [.025,.117,.155])
      put(band,x,top+y,z,y>.12?.074:.072,.118,y>.12?.074:.072,brass,mat.bronze);
  }

  const settings=[
    // depth, field, cushion cloth, pot offset, turn, diameter and height factors
    [-4.368,0x815b41,0x4d665e,.046,-.052,1.06,.84,1.08,0xa2b4a5],
    [-1.939,0x8b6043,0x48675f,.172,.011,2.34,1.08,1.01,kiln],
    [.589,0x81593f,0x516962,-.035,.067,-2.91,1.02,.79,0x93aea2]
  ];
  for(const [i,[z,field,cloth,u,v,yaw,w,h,tint]]of settings.entries()){
    table(z,field);
    for(const j of sides)
      cushion(X+.061*sin(4*i+j),z+j*(.797+.012*sin(i+j)),.089*cos(5*i+j),1+.044*j,cloth);
    pot(i,X+u,z+v,yaw,w,h,tint);
    if(i===0){
      cup(X-.323,z-.185,.92,1.1,milk,false);
      cup(X-.239,z+.174,.92,1.1,milk);
      caddy(X+.542,z-.126);
    }else if(i===1){
      cup(X-.388,z-.172,1.03,1.09,milk);
      cup(X-.216,z+.191,1.03,1.09,milk);
      measure(X-.61,z+.006,-1.239);
    }else{
      cup(X-.452,z+.167,1.09,.92,0xacbfad);
      cup(X+.289,z-.164,1.09,.92,0xacbfad,false);
      measure(X+.494,z+.114,.46);
    }
  }
}
