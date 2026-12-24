// The furniture and the tall screen share a datum but have separate
// contact bakes. The small frame resolves shadows under the inlay and
// the welt. Positive d points from the seat towards the stairs.
function* taijiSeat(work,high=false){
  const {T,put,geo,mat:m,sides,turned,surfaceGeometry}=work;
  const {PI,cos,sin,abs,pow}=Math,tau=2*PI;
  const {top,throne}=taijiPlan,screen=taijiPlan.screen-throne;
  const prefix=high?'tjScreen':'tjSeat';
  const p=taijiPaint,cast=courtCasting(work,prefix+'Leaf');
  const brass=[p.brass,m.bronze],gold=[p.leaf,m.gilt],line=[p.wire,m.inlay];
  const honey=[p.ochre,m.burnished],dark=[p.ebony,m.ebony],lac=[p.umber,m.lacquer];
  const red=[0x532523,m.rosewood],blue=[p.ink,m.polychrome],jade=[0x448878,m.nephrite];
  const verdigris=[0x285d54,m.nephrite],bronze=[p.bronze,m.bronze];
  const burl=[0x42201f,m.rosewood],cap=[0x431e19,m.handrail],chased=[0xb5864a,m.chased];
  const place=(name,x,h,d,w,b,t,finish,a=0,r=0,q=0)=>
    put(name,x,top+h,throne+d,w,b,t,...finish,a,r,q);
  const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
  const parts=new Map();
  // A closed section swept through successive stations. For a hollow part the
  // section returns on the inside, with no overlapping disks across the bore.
  function loft(finish,rows,loop=false,measure){
    const [color,kind]=finish,key=prefix+'Shell'+kind+'_'+color.toString(16);
    if(!parts.has(key))parts.set(key,{xyz:[],uv:[],idx:[],finish});
    const {xyz,uv,idx}=parts.get(key);
    const n=rows[0].length,end=rows.length-1,half=rows.length/2;
    const ring=i=>{
      const base=xyz.length/3;
      rows[i].forEach((v,j)=>{
        xyz.push(...v);
        if(measure)uv.push(...measure(v,i/end));
        else uv.push(j/n,i/end);
      });
      return base;
    };
    const join=(prev,base)=>{
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        idx.push(prev+j,base+j,base+k,prev+j,base+k,prev+k);
      }
    };
    // A cut edge has a separate normal. Smoothing a cap onto the outside
    // of a thin shell would pull its normals towards the opposite wall.
    let prev=ring(0);
    const first=prev;
    for(let i=1;i<=end;i++){
      const base=ring(i);
      if(loop==='shell'&&i===half)join(ring(i-1),ring(i));
      else join(prev,base);
      prev=base;
    }
    if(loop==='shell')join(ring(end),ring(0));
    else if(loop)join(prev,first);
    else for(const i of [0,end]){
      const b=ring(i),center=xyz.length/3;
      for(let k=0;k<3;k++)xyz.push(rows[i].reduce((s,v)=>s+v[k],0)/n);
      if(measure)uv.push(...measure(xyz.slice(-3),i/end));
      else uv.push(.5,i/end);
      for(let j=0;j<n;j++){
        const a=b+j,c=b+(j+1)%n;
        if(i)idx.push(center,c,a);
        else idx.push(center,a,c);
      }
    }
  }

  // Parallel transport keeps the small gold wires circular around a bend,
  // even where a branch changes from the front to the side of a carving.
  function wire(finish,points,r,n=6,loop=false){
    const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),loop,'catmullrom',.445);
    const steps=loop?points.length:points.length-1;
    // The stations are specified at the control vertices rather than equal
    // arc lengths. Keep the tangent at the same parameter as its section.
    path.getTangentAt=t=>path.getTangent(t);
    const frame=path.computeFrenetFrames(steps,loop);
    loft(finish,points.map((c,i)=>{
      const radius=typeof r==='number'?r:r(i/steps);
      return samples(n,t=>new T.Vector3(...c)
        .addScaledVector(frame.normals[i],radius*cos(t*tau))
        .addScaledVector(frame.binormals[i],-radius*sin(t*tau)).toArray());
    }),loop);
  }
  function section(w,d,bevel,segments=3,divisions){
    const path=samples((segments+1)*4,(_,i)=>{
      const corner=Math.floor(i/(segments+1));
      const a=(corner+(i%(segments+1))/segments)*PI/2;
      return [(corner===0||corner===3?1:-1)*(w-bevel)+bevel*cos(a),
        (corner<2?1:-1)*(d-bevel)+bevel*sin(a)];
    });
    if(!divisions)return path;
    // Only subdivide faces that receive a narrow shadow. The four arcs
    // still share their end normals with the adjoining straight runs.
    const out=[];
    for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length];
      out.push(a);
      if(i%(segments+1)!==segments)continue;
      const n=divisions[Math.floor(i/(segments+1))];
      for(let k=1;k<n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);
    }
    return out;
  }
  function slab(finish,x,d,rows,divisions){
    loft(finish,rows.map(([y,w,b,r])=>section(w,b,r,3,divisions).map(([u,v])=>[x+u,y,d+v])));
  }
  const twin=(points,finish,trim=[],steps=4)=>cast.pair(points,...finish,trim,steps);
  const thread=(offset,r,finish=line)=>[offset,r,...finish];
  const split=[thread(-.78,.013,gold),thread(.78,.013,gold)];
  const ridge=[thread(0,.009)];

  // Burnish the rim over the stone. A copper seat, dark inner bevel
  // and a fine raised bead give the lip a real return on the inside.
  function bezel(x,y,z,w,h,depth,drop=false){
    const divisions=drop?48:28;
    const shell=(finish,profile)=>loft(finish,profile.map(([r,d])=>samples(divisions,t=>{
      const a=t*tau,v=-sin(a),u=cos(a);
      const belly=drop?(.96+.148*v)*(1.-.498*v*v):1;
      return [x+w*r*u*belly,y+h*r*v,z+depth*d];
    })),true);
    shell(bronze,[[.56,-.42],[1.36,-.42],[1.41,.041],[1.37,.192],[1.205,.287],[.56,.24]]);
    shell(chased,[[1.044,.08],[1.318,.125],[1.338,.27],[1.321,.357],
      [1.16,.447],[1.081,.466],[1.044,.384]]);
    shell(gold,[[.955,.204],[1.072,.292],[1.121,.529],[1.067,.687],
      [1.003,.702],[.956,.62]]);
    const dome=[[.684,-.24],[.946,.011],[.997,.247],[.976,.577],[.921,.757],
      [.778,.95],[.534,1.112],[.297,1.183],[.121,1.218]];
    loft(jade,dome.map(([r,d])=>samples(divisions,t=>{
      const a=t*tau,v=-sin(a),u=cos(a);
      const belly=drop?(.96+.148*v*r)*(1.-.498*(v*r)**2):1;
      return [x+w*r*u*belly,y+h*r*v,z+depth*d];
    })));
    if(drop){
      // Small tapered claws on the long sides of the pear.
      for(const s of sides)for(const v of [-.48,.34]){
        const u=s*Math.sqrt(1-v*v)*(.96+.148*v)*(1.-.498*v*v);
        wire(gold,samples(12,t=>{
          const r=1.325-.472*t;
          return [x+w*u*r,y+h*v*r,z+depth*(.174+.636*t+.173*sin(t*PI))];
        }),t=>.0039+.0046*(1-t),9);
      }
    }
  }

  function throneBase(){
    // Splayed corner feet, bronze shoes and an apron cut back between tenons.
    for(const s of sides)for(const d of [-.77,.403]){
      const x=1.46*s;
      slab(bronze,x,d,[[0,.121,.113,.025],[.009,.132,.125,.027],
        [.036,.13,.121,.028],[.048,.119,.111,.023]]);
      slab(burl,x,d,[[.039,.111,.104,.021],[.068,.115,.106,.019],
        [.117,.094,.089,.016],[.145,.096,.092,.017],[.199,.136,.128,.021],
        [.238,.141,.129,.023],[.263,.132,.123,.02]]);
      slab(honey,x,d,[[.05,.113,.107,.021],[.056,.12,.112,.022],
        [.065,.119,.111,.021],[.071,.11,.102,.017]]);
      place('bead',x,.173,d+.111,.055,.064,.021,gold);
    }
    for(const s of sides){
      const f=s===1?.489:-.862;
      loft(burl,samples(53,(_,i)=>{
        const x=1.51*(i/26-1),q=abs(x)/1.51;
        const bottom=.184-.073*q**7-.03*Math.cos(x*2.9)**12;
        return section(.065,(.266-bottom)*.5,.009,2)
          .map(([u,v])=>[x,bottom+(.266-bottom)*.5+v,f+u]);
      }));
      wire(gold,samples(55,(_,i)=>{
        const x=1.45*(i/27-1);
        return [x,.196-.073*abs(x/1.51)**7-.03*cos(x*2.9)**12,f+s*.064];
      }),.005);
      place('rail',s*1.52,.213,-.179,.093,.106,1.27,burl);
    }
    // Individual fillets stand slightly proud of the dark lacquer.
    slab(dark,0,-.18,[[.24,1.608,.735,.063],[.26,1.64,.76,.063],
      [.276,1.646,.767,.063],[.289,1.64,.762,.058],[.313,1.635,.756,.06]]);
    slab(honey,0,-.18,[[.266,1.641,.761,.061],[.271,1.651,.771,.063],
      [.278,1.651,.771,.063],[.282,1.64,.76,.063]]);
    const frame=[[.303,1.627,.745,.058],[.319,1.676,.792,.084],
      [.347,1.694,.806,.089],[.383,1.692,.805,.092],[.394,1.681,.797,.09],
      [.398,1.657,.78,.087]];
    // Return the top of the rail to the stuffed seat. The extra rows
    // follow the feet of the armrests and the overhang of the cushion.
    for(let i=1;i<=21;i++){
      const f=i/21;
      frame.push([.398,1.657-.493*f,.78-.306*f,.087+.02*f]);
    }
    slab(red,0,-.18,frame,[131,52,67,52]);
    slab(gold,0,-.18,[[.342,1.69,.802,.089],[.349,1.697,.81,.091],
      [.355,1.696,.809,.091],[.358,1.69,.803,.088]]);
    for(const s of sides)for(const d of [-.985,.625]){
      const x=1.51*s,side=d>0?1:-1;
      // A bent corner strap runs continuously around the arris.
      const strap=[[1.367,.8],[1.527,.8],[1.605,.8],[1.632,.796],[1.658,.782],
        [1.677,.76],[1.687,.73],[1.688,.695],[1.688,.606],[1.688,.547]];
      const band=(finish,h,bottom,n)=>loft(finish,
        (side===s?strap:strap.slice().reverse()).map(([u,v])=>{
          const a=Math.atan2(Math.max(u-1.604,0),Math.max(v-.72,0));
          return section(.006,bottom,.0017,2).map(([i,j])=>
            [s*(u+(i+n)*sin(a)),h+j,-.18+side*(v+(i+n)*cos(a))]);
        }));
      band(chased,.367,.026,.006);
      for(const h of [.348,.386])band(gold,h,.0029,.012);
      for(const u of [-.121,-.015,.085]){
        place('orb',x+s*u,.369,-.18+side*.814,.019,.019,.009,honey);
        place('bead',x+s*u,.369,-.18+side*.818,.008,.008,.005,gold);
      }
      for(const z of [.569,.678])place('orb',s*1.701,.369,-.18+side*z,.009,.018,.018,gold);
    }

    cushion();

    for(const s of sides){
      for(const d of [.676,.942]){
        slab(bronze,s*.96,d,[[0,.09,.062,.015],[.008,.095,.063,.017],[.017,.089,.061,.014]]);
        slab(burl,s*.96,d,[[.01,.083,.056,.013],[.031,.091,.06,.018],
          [.063,.069,.048,.013],[.088,.067,.049,.013],[.136,.087,.054,.013]]);
        slab(honey,s*.96,d,[[.029,.09,.059,.018],[.032,.093,.062,.018],[.036,.09,.059,.018]]);
      }
      const z=.811+s*.154;
      place('rail',0,.12,z,2.104,.056,.072,burl);
      wire(honey,samples(45,(_,i)=>[.929*(i/22-1),.101,z+.036*s]),.0038);
      place('rail',s*1.068,.193,.811,.014,.015,.302,bronze);
      for(const d of [.689,.934])place('orb',s*1.069,.201,d,.013,.011,.013,gold);
    }
    slab(burl,0,.811,[[.135,1.067,.191,.043],[.146,1.112,.223,.042],
      [.177,1.113,.225,.043],[.191,1.109,.218,.042],[.198,1.086,.208,.04],
      [.198,1.052,.182,.039],[.198,1.012,.151,.03]],[71,17,47,17]);
    slab(gold,0,.811,[[.16,1.11,.224,.042],[.164,1.116,.227,.043],
      [.171,1.115,.226,.043],[.173,1.11,.223,.042]]);
    const felt=[[.196,1.038,.174,.039],[.204,1.035,.172,.037],[.216,1.022,.162,.033],
      [.222,1.008,.148,.031],[.226,.978,.117,.026],[.229,.921,.086,.021]];
    slab([0x993337,m.velvet],0,.811,felt,[81,14,81,14]);
    wire([0xad7940,m.cord],section(1.033,.171,.037,5,[63,10,63,10])
      .map(([x,z])=>[x,.206,z+.811]),.0031,7,true);
  }

  function cushion(){
    // The warp runs the full width of the seat. Preserve the length of
    // the border through the corners, including the loose outer return.
    const {half,depth,radius,offset,seam}=taijiPlan.cushion;
    const outline=d=>section(half-d,depth-d,radius-d,12,[142,67,142,67]);
    const corners=outline(0),stitches=outline(seam);
    const pull=(x,z)=>.0038*sin(8.07*x+z)+.0024*sin(9.37*z-2.3*x)+
      .0021*cos(17.9*x+4.33*z)+.0011*cos(32.07*x-9*z);
    const piping=(t,y,bulge=0)=>corners.map(([u,v])=>{
      const knot=pull(u,v),wrap=.0022*sin(u*19.57+2*v)+.0017*cos(v*12.4-5*u);
      const r=t+bulge*wrap;
      return [u*r,y+knot*bulge,v*r+offset];
    });
    // The bottom welt is in compression, the upper cord in tension.
    const layers=[piping(.934,.392),piping(.967,.4,.24),piping(.988,.412,.51),
      piping(1.001,.439,.92),piping(1.004,.456,1),piping(.999,.464,1),
      piping(1.002,.472,1),piping(.993,.491,1),piping(.977,.506,1)];
    // Fan short, tapering folds from the seams. Each one has a narrow
    // trough with softer raised shoulders. The filling settles centrally.
    const creases=[
      [-1.081,.46,.81,-.51,.013,.021,.33],[-1.12,.48,.41,-.94,.012,.017,.18],
      [-.748,.502,.43,-.71,.009,.016,.197],[-.53,.51,-.31,-.71,.006,.014,.142],
      [-.16,.488,-.47,-.921,.007,.018,.215],[.268,.463,.12,-.887,.008,.028,.251],
      [.602,.51,.44,-.72,.006,.018,.19],[.814,.49,-.31,-.9,.012,.018,.279],
      [.952,.534,-.63,-.68,.01,.021,.294],[1.089,.453,-.94,-.35,.015,.021,.374],
      [1.143,.186,-.853,.167,.008,.019,.211],[1.082,-.402,-.86,.57,.013,.023,.387],
      [.899,-.524,-.14,.81,.011,.019,.237],[.347,-.49,-.37,.83,.007,.025,.262],
      [-.175,-.514,.376,.61,.007,.024,.19],[-.665,-.486,-.4,.62,.007,.021,.193],
      [-1.073,-.479,.824,.362,.016,.028,.397],[-1.118,-.419,.438,.86,.009,.016,.258],
      [-1.102,-.14,.771,-.31,.008,.023,.211],[-1.146,.251,.92,.132,.011,.027,.288]
    ];
    const fall=d=>d>6?0:Math.exp(-d);
    // Sample the stitch line explicitly. Interpolate the turned edge up to
    // that ring, then draw the field inwards, keeping more rows near the hem.
    const seamRow=9,rows=54;
    for(let i=1;i<rows;i++){
      const t=1-i/rows,roll=t**7;
      const end=Math.min(1,i/seamRow),inner=Math.max(0,i-seamRow)/(rows-seamRow);
      const rim=.977*(1-end),field=end-inner*(.48+.52*inner);
      const stitch=.0058*fall(((i-seamRow)/1.18)**2);
      layers.push(corners.map(([u,v],j)=>{
        const [a0,b0]=stitches[j],x=rim*u+field*a0,z=rim*v+field*b0;
        const dip=.047*fall(3.17*(x+.092)**2+8.17*(z+.042)**2);
        const lift=.059*(1-t**8)+.009*cos(x*5.16+z*2.4)+.006*sin(z*13.23+.63*x);
        let fold=0;
        for(const [a,b,dx,dz,h,w,len] of creases){
          const l=(x-a)*dx+(z-b)*dz;
          if(l<-.126||l>len)continue;
          const across=((x-a)*dz-(z-b)*dx+.06*sin(13*l+a)*l)/w;
          const f=across*across;
          fold+=h*(.512*fall(.151*f)-1.482*fall(1.02*f))*fall(3.3*(l/len)**2);
        }
        const wave=sin(34*u+21*v+7*t)+.61*cos(52*u-16*v+5*t);
        const crown=.506+lift-dip+fold-stitch;
        const blend=1-t**23;
        return [x,.506+blend*(crown-.506)+pull(u,v)*roll+.0027*wave*roll*blend,z+offset];
      }));
    }
    loft([0x741f2b,m.quilt],layers);
    wire([0x56202b,m.damaskSilk],piping(1.002,.463,1),.0086,8,true);
    wire([0xa27441,m.cord],piping(1.005,.468,1),.0041,7,true);
    wire([0x59252c,m.damaskSilk],piping(.992,.414,.51),.0038,6,true);
  }

  function* chair(){
    throneBase();
    yield;
    for(const s of sides){
      // A widening hand rest bends over a pierced rail. Short fluted supports
      // meet the seat below the inflection and under the returned end.
      const rail=t=>[s*(1.404+.071*t+.032*sin(t*PI)),.786-.235*t*(2-t)+.058*t**7,-.85+1.38*t];
      const width=t=>.164+.036*cos(tau*t)+.012*t;
      for(const [t,bend] of [[.11,-.06],[.35,.082],[.91,-.085]]){
        const [x,y,d]=rail(t);
        const post=v=>[x+s*.021*sin(v*PI),.385+(y-.385)*v,d+bend*sin(v*PI)];
        const size=v=>.06+.026*cos(tau*v)+.021*v;
        loft(burl,samples(17,(_,i)=>{
          const v=i/16,[u,h,w]=post(v),r=size(v);
          return section(r+.012,r,.014,2).map(([a,b])=>[u+a,h,w+b]);
        }));
        for(const v of [.103,.749]){
          const [u,h,w]=post(v),r=size(v);
          slab(bronze,u,w,[[h-.012,r+.011,r,.019],[h-.007,r+.021,r+.009,.019],
            [h+.005,r+.021,r+.009,.019],[h+.009,r+.011,r,.019]]);
          slab(honey,u,w,[[h-.006,r+.023,r+.011,.019],[h-.002,r+.023,r+.011,.019]]);
        }
        for(const face of sides)wire(honey,samples(19,(_,i)=>{
          const v=i/18,[u,h,w]=post(v);
          return [u+face*(size(v)+.012),h,w];
        }),.006);
      }
      // A hand-worn crown over a narrow dark quirk. The face grain,
      // ivory lines and the return of the ferrule share its curvature.
      const crown=(w,u)=>.0173*(1-(u/w)**2)**2;
      const mould=(finish,dy,half,extra,edge,topFace=false)=>loft(finish,samples(73,(_,i)=>{
        const t=i/72,[x,y,d]=rail(t),w=width(t)+extra;
        const turn=.011*cos(PI*t);
        return section(w,half,edge,5,topFace?[3,2,27,2]:[2,2,2,2]).map(([u,v])=>
          [x+u,y+dy-v+(topFace&&v<0?crown(w,u):0),d+turn*v]);
      }),false,topFace?([x],t)=>[(x-rail(t)[0])/width(t),t]:null);
      mould(burl,-.021,.048,-.017,.021);
      mould(bronze,.008,.017,-.003,.011);
      mould(chased,.019,.008,.001,.006);
      mould(cap,.054,.031,0,.023,true);
      for(const face of sides){
        for(const [offset,finish,r] of [[.031,honey,.0034],[.043,line,.0015]]){
          wire(finish,samples(66,(_,i)=>{
            const t=i/65,[x,y,d]=rail(t),w=width(t),u=w-offset;
            return [x+face*u,y+.084+crown(w,u),d];
          }),r,7);
        }
      }
      // Let the tenons die inside the curved supports. An arc across
      // the underside of the arm tapers before it enters each mortise.
      const knee=samples(39,(_,i)=>{
        const t=i/38,v=.406+.444*t,f=sin(PI*t);
        const [x,y,d]=rail(v);
        return [x+s*.021,y-.069-(y-.385)*(.328-.312*f),d,.029+.052*f**.6,.018+.019*f*f];
      });
      loft(burl,knee.map(([x,y,d,w,h])=>section(w,h,.012).map(([u,v])=>[x+u,y-v,d])));
      for(const side of sides)wire(honey,knee.map(([x,y,d,w])=>[x+side*w,y,d]),.0034,7);
      const [x,y,d]=rail(1);
      const sleeve=(finish,profile)=>loft(finish,profile.map(([z,w,h,r])=>
        section(w,h,r,4,[12,3,12,3]).map(([u,v])=>[x+u,y+.008-v+(v<0?crown(w,u):0),d+z])));
      sleeve(chased,[[-.044,.204,.073,.024],[-.039,.219,.081,.026],
        [-.007,.22,.082,.027],[.011,.223,.085,.028],[.019,.217,.081,.026],
        [.023,.191,.061,.018]]);
      for(const z of [-.032,.006]){
        sleeve(gold,[[z-.004,.218,.08,.026],[z-.002,.222,.085,.027],[z+.002,.222,.085,.027],
          [z+.004,.218,.08,.026]]);
      }
      sleeve(bronze,[[.021,.194,.062,.018],[.026,.188,.055,.016]]);
      sleeve(burl,[[.025,.181,.049,.014],[.029,.174,.044,.014]]);
      bezel(x,y+.012,d+.029,.027,.024,.019);
      for(const sign of sides){
        const scroll=[[.029,.01],[.063,.027],[.099,.034],[.143,.019],[.149,-.006],
          [.133,-.015],[.124,-.004],[.131,.003]];
        const traced=new T.CatmullRomCurve3(scroll.map(([u,v])=>new T.Vector3(x+sign*u,y+.012+v,d+.03)));
        wire(gold,traced.getPoints(36).map(v=>v.toArray()),t=>.0021+.0029*(1-t),7);
        wire(honey,samples(19,t=>[x+sign*(.037+.089*t),y+.002-.012*sin(PI*t),d+.03]),
          t=>.002+.0036*sin(PI*t),7);
        place('orb',x+sign*.198,y+.009,d+.024,.014,.014,.008,gold);
      }
    }

    // One scalloped back splat with a mortised lower rail and a gilt crown.
    const head=x=>.854+.865*Math.exp(-2.44*x*x)+.091*Math.exp(-33*(abs(x)-.849)**2);
    const face=x=>-.8+.032*x*x;
    loft([0x47211f,m.veneer],samples(205,(_,i)=>{
      const x=1.5*(i/102-1),h=head(x);
      return section(.084,(h-.352)*.5,.018,3,[3,3,3,94]).map(([z,y])=>[x,(h+.352)*.5+y,face(x)+z-.084]);
    }),false,([x,y])=>[x,head(x)-y]);
    for(const [offset,height,r,finish] of [[-.105,.004,.014,honey],[-.038,.002,.006,line],
      [0,-.076,.038,brass],[.017,-.071,.021,gold],[-.062,-.164,.012,honey]]){
      wire(finish,samples(85,(_,i)=>{
        const x=1.484*(i/42-1);
        return [x,head(x)+offset,face(x)+height];
      }),r,10);
    }

    // Inlaid flowering branch. The two sides spring from below the cushion,
    // leaving a wide quiet field of lacquer between the shoots and the border.
    const branch=(pts,finish=gold,edges=[])=>{
      // In plan the leaf turns and tapers at different rates. Interpolate
      // both continuously or a hard ridge appears at each width station.
      const path=new T.CatmullRomCurve3(pts.map(([x,h])=>new T.Vector3(x,h,0)),false,'catmullrom',.417);
      const sizes=new T.CatmullRomCurve3(pts.map(([,,w,t])=>new T.Vector3(w,t,0)),false,'catmullrom',.399);
      const n=8*(pts.length-1),inset=pts.some(p=>p[2]>.032);
      const outline=samples(n+1,(_,i)=>{
        const {x,y}=path.getPoint(i/n),r=sizes.getPoint(i/n);
        return [x,y,face(x),r.x,r.y];
      });
      if(inset){
        // A dark routed lip around each leaf seats it in the ground.
        // Its inner bevel is concealed beneath the turned edge.
        twin(outline.map(([x,y,z,w,t])=>[x,y,z-.002,w+.007,.004+.199*t]),bronze,[],1);
        edges=[...edges,thread(.83,.0024,line),thread(-.83,.0024,line)];
        if(finish!==verdigris)finish=[finish[0],m.repousse];
      }
      twin(outline,finish,edges,1);
    };
    branch([[.012,.484,.033,.016],[.195,.584,.024,.016],[.41,.84,.019,.012],
      [.464,1.065,.016,.011],[.343,1.221,.013,.008],[.235,1.206,.009,.006],
      [.212,1.125,.005,.004]],gold,[thread(.18,.003)]);
    branch([[.346,.762,.012,.008],[.631,.866,.013,.01],[.859,.747,.013,.008],
      [1.046,.669,.011,.007],[1.171,.724,.008,.006],[1.186,.806,.004,.004]]);
    branch([[.076,.565,.016,.009],[.318,.7,.073,.021],[.495,.753,.039,.017],
      [.697,.726,.006,.003]],verdigris,[thread(0,.006,gold)]);
    branch([[.231,.615,.013,.007],[.514,.593,.058,.017],[.719,.652,.032,.011],
      [.868,.646,.004,.004]],honey,ridge);
    branch([[.41,.884,.01,.006],[.547,1.021,.067,.02],[.593,1.136,.008,.006]],honey,ridge);
    branch([[.07,.599,.009,.007],[.229,.785,.057,.015],[.251,.957,.037,.014],
      [.212,1.042,.006,.004]],gold,ridge);
    branch([[.067,1.173,.003,.004],[.135,1.321,.05,.016],[.123,1.445,.029,.012],
      [.012,1.554,.003,.004]],verdigris,[thread(0,.005,gold)]);
    branch([[.182,1.355,.006,.006],[.269,1.332,.023,.01],[.379,1.291,.004,.004]],gold);
    for(const s of sides){
      for(const [x,y,r]of [[.32,1.135,.039],[.958,.608,.023],[1.096,.76,.028]]){
        bezel(x*s,y,face(x),r,r*1.06,r*.51);
      }
    }
    bezel(0,.971,-.8,.091,.227,.042,true);
    for(const [w,h,z,r,finish] of [[.163,.369,-.802,.016,bronze],[.158,.36,-.794,.008,gold],
      [.142,.343,-.795,.0032,line]]){
      wire(finish,samples(88,t=>[w*sin(t*tau)*(1+.187*cos(t*tau)),.967+h*cos(t*tau),z+.007]),r,9,true);
    }
    for(const s of sides){
      place('stile',s*1.35,.585,-.795,.104,.425,.238,dark);
      place('orb',s*1.343,.837,-.714,.053,.032,.05,brass);
    }
  }

  function* carvedScreen(){
    // The recess behind the splat is clear all the way up to the open grille.
    // The side returns stand on their own bronze-capped shoes. Cross ties and
    // diagonal knees carry the fan back to the north wall, behind the carving.
    const rib=(pts,finish,trim=[],steps=5)=>twin(
      pts.map(([x,h,z,...a])=>[x,h,screen+z,...a]),finish,trim,steps);
    const pin=(x,y,z,w,h,b,finish)=>place('orb',x,y,screen+z,w,h,b,finish);
    slab(dark,0,screen-.3,[[0,3.874,.537,.131],[.052,3.916,.568,.14],
      [.159,3.86,.531,.13],[.196,3.755,.486,.106]]);
    slab(lac,0,screen-.3,[[.179,3.716,.448,.095],[.264,3.794,.49,.108],
      [.614,3.794,.49,.108],[.681,3.845,.521,.124],[.733,3.828,.514,.108]]);
    for(const y of [.23,.627,.703]){
      slab(y===.703?gold:brass,0,screen-.3,[[y-.019,3.79,.488,.106],
        [y-.007,3.852,.534,.123],[y+.008,3.855,.534,.123],[y+.02,3.795,.49,.108]]);
    }
    for(const s of sides){
      for(const x of [1.587,2.284]){
        place('stile',s*x,2.17,screen-.647,.276,3.392,.341,dark);
        for(const y of [.844,2.82,3.684]){
          place('plate',s*x,y,screen-1.071,.223,.201,.999,bronze);
          place('plate',s*x,y,screen-1.548,.383,.339,.062,brass);
        }
      }
      place('plate',s*1.674,1.485,screen-.333,.347,.167,.552,bronze);
    }
    place('rail',0,1.106,screen-.541,4.771,.174,.314,[p.teak,m.sandal]);
    yield;
    // The high ties break at the window. Their ends are housed in the main arch.
    for(const s of sides)for(const [y,x,w] of [[2.78,1.794,1.19],[3.423,1.776,1.25],[5.26,1.658,1.087],
      [6.45,1.279,1.017],[7.648,.846,.857]])
      place('rail',s*x,y,screen-.566,w,.133,.252,bronze);

    rib([[1.802,1.535,-.199,.094,.084],[2.075,1.001,-.205,.144,.158],
      [2.448,.812,-.224,.103,.119],[3.186,.773,-.244,.081,.088],
      [3.432,.828,-.239,.057,.073],[3.558,.989,-.23,.019,.016]],blue,split);
    // Gourd-shaped outer jambs and their inset crimson moulding. The bronze
    // rolls overlap the returns, leaving the central teardrop open to the sky.
    rib([[1.605,.513,-.24,.376,.322],[1.69,1.294,-.229,.359,.367],
      [1.865,2.129,-.237,.364,.326],[1.944,3.083,-.262,.382,.362],
      [1.795,4.189,-.293,.367,.318],[1.387,5.232,-.314,.312,.264],
      [.893,6.24,-.31,.289,.214],[.534,7.149,-.34,.235,.198],
      [.294,8.36,-.37,.151,.137],[.084,9.455,-.38,.043,.066]],blue,
      [thread(-.78,.039,brass),thread(.86,.042,honey),thread(.678,.011,gold)],7);
    rib([[1.293,.617,.022,.151,.136],[1.329,1.353,.04,.166,.165],
      [1.45,1.965,.059,.165,.162],[1.469,2.433,.062,.157,.15],
      [1.36,3.272,.047,.142,.143],[.987,4.221,.015,.128,.116],
      [.491,5.088,-.003,.115,.098],[.195,5.779,-.04,.07,.084],
      [.042,6.483,-.083,.034,.045]],honey,[thread(-.759,.021,gold),thread(.721,.014,line)],7);
    rib([[1.107,2.339,-.01,.116,.084],[1.19,2.706,.03,.127,.105],
      [1.149,3.19,.049,.119,.099],[.881,4.029,.053,.124,.103],
      [.516,4.769,.04,.116,.089],[.244,5.311,.038,.093,.068],
      [.093,5.798,.027,.049,.059],[.042,6.096,.021,.022,.031]],
      [p.cinnabar,m.lacquer],[thread(-.903,.016,gold),thread(.91,.011,brass)],7);
    rib([[1.205,.687,.135,.04,.036],[1.218,1.426,.154,.067,.053],
      [1.319,1.969,.186,.101,.091],[1.35,2.461,.212,.12,.099],
      [1.294,2.879,.235,.092,.075],[1.212,3.088,.198,.015,.023]],
      [p.ochre,m.burnished],split);
    rib([[1.213,1.81,.052,.025,.038],[.939,1.966,.043,.153,.134],
      [.843,2.307,.06,.153,.146],[.853,2.638,.069,.203,.137],
      [.999,2.911,.07,.119,.106],[1.036,3.214,.073,.022,.023]],
      gold,[thread(.725,.015,honey),thread(-.671,.011,line)]);
    rib([[.058,2.138,.082,.041,.045],[.547,1.817,.103,.071,.071],
      [.929,1.707,.101,.091,.092],[1.166,1.783,.111,.075,.062],
      [1.283,2.038,.169,.034,.038]],bronze,split);
    rib([[.059,2.002,.067,.01,.014],[.454,1.617,.058,.042,.034],
      [.919,1.417,.035,.064,.043],[1.196,1.494,.069,.029,.03],
      [1.302,1.704,.097,.012,.014]],honey,ridge);

    // A folded lower panel closes the join below the openwork. A second
    // narrow fillet picks out the crown above the actual chair.
    const sill=x=>2.613+.232*x*x+.119*x**12;
    loft([p.brass,m.burnished],samples(65,(_,i)=>{
      const x=1.054*(i/32-1),h=sill(x),b=screen-.089-.068*x*x;
      return section(.153,(h-.549)*.5,.027).map(([z,y])=>[x,(h+.549)*.5+y,b+z]);
    }));
    for(const y of [-.088,-.021,.014])wire(y<-.03?bronze:gold,samples(69,(_,i)=>{
      const x=1.043*(i/34-1);
      return [x,sill(x)+y,screen+.046-.068*x*x];
    }),y<-.03?.017:.024,10);
    for(let i=0;i<5;i++){
      const v=i/4;
      rib([[.081+v*.266,2.526,.072,.013,.012],
        [.456+v*.261,2.496-.302*v,.091,.027,.031],
        [.737+v*.103,2.256-.417*v,.084,.023,.02],
        [.923+v*.043,1.944-.563*v,.044,.009,.012]],i%2?brass:gold,[],5);
    }
    rib([[.031,2.586,.097,.012,.016],[.372,2.618,.121,.049,.057],
      [.684,2.695,.116,.068,.071],[.898,2.84,.119,.056,.053],
      [1.014,3.047,.113,.012,.016]],jade,[thread(-.755,.012,gold),thread(.718,.009,line)]);
    for(const s of sides){
      for(const [x,y,z,r]of [[1.341,2.035,.285,.059],[1.279,2.867,.309,.047],
        [1.216,1.442,.213,.041],[.61,2.699,.184,.023]]){
        bezel(s*x,y,screen+z,.921*r,1.026*r,r*.793);
      }
    }

    cast.leaf([[0,1.869,screen+.096,.009,.017],[0,2.095,screen+.103,.121,.046],
      [0,2.203,screen+.124,.128,.057],[0,2.438,screen+.12,.012,.014]],...honey,split,6);
    bezel(0,2.144,screen+.169,.044,.087,.032,true);
    // Each muntin starts on the same curved sill and dies into the inside of
    // the red arch. Cool jade sleeves stop short, preserving the through holes.
    cast.leaf([[0,2.44,screen+.057,.083,.061],[0,2.826,screen+.055,.118,.074],
      [0,3.414,screen+.023,.058,.052],[0,4.612,screen-.009,.061,.063],
      [0,5.347,screen-.012,.079,.065],[0,6.021,screen-.007,.12,.099],
      [0,6.621,screen-.079,.058,.06],[0,7.383,screen-.116,.021,.027]],...honey,split,6);
    for(const [x,h,w]of [[.172,5.45,.026],[.342,5.051,.022],[.525,4.69,.019],
      [.691,4.339,.02],[.846,4.023,.018],[.974,3.653,.019]]){
      const bottom=sill(x),b=x-.052*x;
      const span=h-bottom;
      rib([[x,bottom-.044,.013,.031,.042],[x*1.019,bottom+span*.179,.034,.024,.027],
        [x*1.043,bottom+span*.408,.015,w,.026],[b,h-span*.253,.02,w,.029],
        [b,h+.095,.021,.031,.023]],gold,[],5);
      if(x<.4){
        rib([[x,3.724+.49*x,.006,.022,.017],[x*1.014,3.922+.49*x,.006,.05,.036],
          [x,4.451+.34*x,.006,.051,.041],[b,h+.096,.009,.038,.033]],
          jade,[thread(-.837,.009,gold),thread(.837,.009,line)]);
      }
    }
    rib([[.053,3.795,.037,.023,.019],[.231,3.856,.03,.021,.024],
      [.508,3.893,.032,.02,.025],[.717,3.847,.038,.018,.02],
      [.951,3.712,.042,.024,.028]],honey,ridge);
    rib([[.038,4.399,.011,.036,.027],[.257,4.466,.032,.028,.023],
      [.488,4.503,.026,.015,.021],[.717,4.447,.052,.033,.027]],honey);
    rib([[.053,2.697,.147,.019,.012],[.326,2.81,.072,.036,.036],
      [.702,2.925,.063,.029,.035],[.938,3.13,.061,.023,.026],
      [1.029,3.497,.068,.011,.014]],gold,[thread(.48,.008,line)]);
    for(const s of sides){
      pin(s*.516,3.89,.058,.086,.084,.057,honey);
      pin(s*.516,3.891,.087,.044,.043,.018,verdigris);
    }

    // The wing vanes spring from a common heel, then part into a fan. Real
    // gaps let the wall recede between them. The fine amber strips are set
    // back from the brass beads rather than covering the whole face.
    const lengths=[10.807,10.06,9.006,7.732,6.389,5.171];
    const spread=[1.149,2.358,3.635,4.822,5.687,6.194];
    for(let i=0;i<lengths.length;i++){
      yield;
      const v=i/5,H=lengths[i],X=spread[i],base=1.16+.143*i;
      const blade=[
        [base,1.586+.187*i,-.454,.132,.133],
        [base+.321*v,2.482+.139*i,-.413,.35,.209],
        [base+.221+.811*v,3.561+.151*i,-.446,.379+.055*v,.214],
        [1.469+(X-1.469)*.711,3.437+(H-3.437)*.583,-.46-.113*v,.454+.047*v,.184],
        [X-(X-1.469)*.168,H-(H-3.437)*.237,-.536-.155*v,.305,.123],
        [X-(X-1.469)*.077,H-(H-3.437)*.106,-.572-.155*v,.153,.088],
        [X,H,-.602-.143*v,.022,.023]
      ];
      if(i===5){
        blade[2]=[3.703,4.032,-.479,.343,.193];
        blade[3]=[4.702,4.43,-.572,.423,.172];
      }
      rib(blade,i>3?bronze:i%2?honey:[p.ochre,m.bronze],
        [thread(-.87,.036,brass),thread(-.74,.026,gold),thread(.812,.024,gold),
          thread(.997,.039,bronze)],7);
      const chased=blade.map(([x,h,z,w,t],j)=>
        [x,h,z+t*.934,w*(j===0?.12:.238),.024]);
      rib(chased,i<3?[p.clay,m.amber]:[p.clay,m.burnished],
        [thread(-.949,.012,gold),thread(.933,.012,gold)],7);
    }

    // Turned-in leaf tips and a chased spray carry the red gutter up into
    // the central spire. The second sweep overlaps the first like a scarf joint.
    rib([[1.525,2.009,-.071,.041,.046],[1.751,2.556,-.136,.129,.117],
      [1.827,3.206,-.116,.114,.131],[1.621,3.79,-.063,.107,.116],
      [1.513,4.341,-.062,.137,.126],[1.604,5.27,-.052,.044,.056],
      [1.711,5.531,-.056,.012,.014]],honey,split);
    rib([[1.441,2.549,.034,.026,.039],[1.589,2.873,.042,.045,.051],
      [1.618,3.232,.057,.058,.067],[1.527,3.527,.043,.015,.016]],jade,ridge);
    rib([[1.284,5.099,-.145,.016,.018],[.967,5.958,-.159,.075,.069],
      [.656,6.519,-.146,.092,.081],[.447,7.319,-.139,.074,.064],
      [.336,8.295,-.181,.044,.041],[.151,9.091,-.211,.011,.014]],gold,split);
    rib([[.145,5.801,-.047,.015,.022],[.517,6.531,-.046,.044,.04],
      [.718,7.237,-.081,.059,.056],[.813,8.25,-.11,.023,.022]],verdigris,ridge);
    cast.leaf([[0,6.335,screen-.15,.019,.021],[0,7.435,screen-.236,.163,.103],
      [0,8.713,screen-.319,.189,.108],[0,9.341,screen-.367,.106,.102],
      [0,9.922,screen-.377,.021,.027]],...honey,split,6);
    cast.leaf([[0,8.028,screen-.179,.009,.012],[0,8.723,screen-.21,.109,.066],
      [0,9.124,screen-.244,.074,.056],[0,9.568,screen-.308,.009,.014]],...jade,ridge,6);
    for(const side of sides){
      const D=screen-.098;
      for(let i=0;i<4;i++){
        const a=i/3;
        const x=1.751+.023*sin(a*PI)-.29*a;
        const y=3.046+.993*a;
        wire(line,samples(21,(_,k)=>{
          const u=k/20,r=.157-.115*u,b=5.84*u;
          return [side*(x-.151+r*cos(b)),y+r*sin(b),D+.119+.041*a];
        }),.009,7);
      }
    }
  }

  function standards(){
    // Turn the fixed hardware once. Each spindle enters both sockets, with
    // the collar tucked behind the split petals at the base of the lantern.
    turned('tjSeatShoe',[[.029,0],[.176,0],[.202,.013],[.209,.033],[.208,.051],
      [.19,.061],[.183,.079],[.147,.091],[.112,.106],[.089,.135],[.079,.176],
      [.066,.186],[.03,.187]],32);
    turned('tjSeatBead',[[.028,0],[.062,.002],[.066,.007],[.069,.016],
      [.066,.025],[.057,.029],[.03,.031]],24);
    turned('tjSeatBowl',[[.029,-.207],[.064,-.194],[.073,-.164],[.071,-.149],
      [.087,-.121],[.136,-.092],[.21,-.069],[.252,-.059],[.284,-.036],
      [.294,-.017],[.289,-.003],[.268,.012],[.253,.011],[.238,-.016],[.028,-.017]],36);
    turned('tjSeatLip',[[.249,-.025],[.287,-.026],[.299,-.022],[.303,-.012],
      [.303,.003],[.298,.012],[.284,.016],[.258,.009],[.253,-.008],[.249,-.025]],40);

    // LatheGeometry retains the length of the last profile edge at the rim.
    for(const id of ['Shoe','Bead','Bowl','Lip'])geo['tjSeat'+id].normalizeNormals();
    function standard(side,index,x,d,base,peak,r){
      const k=r/.285,phase=[.061,-.078,.124][index],yaw=phase*side;
      const fitting=(shape,y,finish,w=1,h=1)=>place('tjSeat'+shape,x,y,d,w*k,h*k,w*k,finish,yaw);
      fitting('Shoe',0,bronze);
      fitting('Bead',.04*k,honey,3.06,.54);
      fitting('Bead',.179*k,brass);
      fitting('Bead',.224*k,gold,.753,.552);
      const stem=base-.073*k;
      place('shaft',x,stem/2,d,.072*k,stem,.072*k,dark);
      fitting('Bead',base-.246*k,honey,.746,.62);
      fitting('Bead',base-.203*k,brass);
      fitting('Bowl',base,bronze);
      fitting('Lip',base,gold);
      const point=(a,y,R)=>[x+R*sin(a),y,d+R*cos(a)];
      const ring=(y,R,n=48)=>samples(n,t=>point(-tau*t,y,R));
      for(let j=0;j<9;j++){
        const a=tau*j/9+yaw;
        const petal=samples(12,(_,i)=>{
          const u=i/11,H=base+k*(-.15+.176*u-.026*sin(u*PI)),
            R=k*(.067+.228*u+.024*sin(u*PI)),w=.006+.054*pow(sin(PI*u),.85);
          return samples(8,t=>{
            const b=a+w*cos(tau*t)/R;
            return point(b,H-.009*k*sin(tau*t),R+.007*k*sin(tau*t));
          });
        });
        loft(j%3?honey:gold,petal);
        place('bead',...point(a,base-.034*k,.285*k),.023*k,.025*k,.019*k,verdigris,a);
      }

      // The shade, binding and brass case follow a common biased cut. Rotating
      // the bias in opposite directions keeps the high points facing outwards.
      const rise=peak-base,turn=side*(PI/2+phase);
      const low=a=>base+rise*.57+r*(.368*cos(a-turn)-.099*cos(4*(a-turn)));
      const high=a=>peak-r*(1.027-.94*cos(a-turn)+.048*sin(3*(a-turn)));
      const rad=(a,u)=>r*(.985-.055*u+.011*cos(8*(a-yaw))+
        (.008*sin(12*a+u)+.007*cos(6*a-2*u))*sin(PI*u));
      const body=(a,u,b=0)=>point(a,base+.008+(low(a)-base-.008)*u,rad(a,u)+b);
      const silkRow=(u,b)=>samples(60,t=>body(-tau*t,u,b));
      const silk=samples(13,(_,i)=>silkRow(i/12,0));
      for(let i=12;i>=0;i--)silk.push(silkRow(i/12,-.005));
      loft([index===1?p.cinnabar:p.madder,m.lamp],silk,'shell');
      // A restrained red inner sleeve catches the light in the lower half of
      // the fretwork. The lattice above it is open all the way through.
      const sleeve=(u,b)=>samples(40,t=>{
        const a=-tau*t,y=low(a)-.04+u*.58*(high(a)-low(a));
        return point(a,y,r*(.77-.182*u)+b);
      });
      loft([p.oxide,m.damaskSilk],[sleeve(0,0),sleeve(1,0),sleeve(1,-.005),sleeve(0,-.005)],'shell');
      for(const u of [0,1])wire(brass,sleeve(u,0),.008,6,true);

      const cage=(a,u,b=0)=>{
        const R=r*(.93-.084*u+.042*sin(PI*u));
        return point(a,(1-u)*low(a)+u*high(a),R+b);
      };
      for(const [u,finish,q]of [[0,honey,.017],[1,brass,.019]]){
        wire(finish,samples(60,t=>cage(tau*t,u)),q,8,true);
        wire(gold,samples(60,t=>cage(tau*t,u,.014)),.006,6,true);
      }
      for(const [v,finish,q]of [[.024,honey,.013],[.055,gold,.006],[.965,brass,.009]]){
        wire(finish,samples(60,t=>{
          const a=tau*t;
          return body(a,v+.012*sin(9*(a-yaw)),.0015);
        }),q,7,true);
      }
      for(let j=0;j<6;j++){
        const a=turn+j*tau/6;
        const strip=samples(10,(_,i)=>body(a,i/9,.004));
        wire(j%3?brass:honey,strip,j%3?.009:.016,7);
        wire(brass,samples(10,(_,i)=>cage(a,i/9,.008)),j%3?.009:.014,7);
        wire(bronze,samples(6,(_,i)=>point(a,low(a)-.04+i*.008,r*(.768+.033*i))),.009,6);
        for(const v of [.031,.951]){
          place('bead',...body(a,v,.013),.028,.028,.021,gold,a);
        }
        // Counter-wound brass straps alternately pass over and under. These
        // strips remain solid in the mouth of the shade when seen from above.
        for(const s of sides){
          wire(s>0?honey:brass,samples(25,(_,i)=>{
            const u=i/24,b=a+s*(2.03*u+.048*sin(tau*u));
            return cage(b,u,s*.007*sin(4*PI*u+.323));
          }),.011*k,7);
        }
        // Small pleated blades grow from the lower rim between diagonals.
        const leaf=samples(10,(_,i)=>{
          const u=i/9,b=a+.229*sin(PI*u);
          return samples(8,t=>cage(b+(.012+.117*sin(PI*u))*cos(tau*t),
            .382*u,.011*sin(tau*t)));
        });
        loft(j%2?verdigris:honey,leaf);
        place('bead',...cage(a,.007,.013),.027*k,.034*k,.023*k,gold,a);
      }
      // The core plate closes the bottom of the shade behind the bronze bowl.
      loft(blue,[ring(base-.036*k,.265*k),ring(base+.023*k,.275*k),ring(base+.031*k,.27*k)]);
    }

    const sites=[[1.915,-26.575,.76,2.62,.26],[2.426,-27.1,1.04,3.73,.31],
      [3.284,-27.63,.78,3.426,.28]];
    for(const s of sides)sites.forEach(([x,z,b,h,r],i)=>standard(s,i,x*s,z-throne,b,h,r));
  }

  if(high){
    yield* carvedScreen();
    yield;
    standards();
  }else yield* chair();
  yield;
  cast.finish(0,top,throne);
  for(const [key,{xyz,uv,idx,finish}]of parts){
    geo[key]=surfaceGeometry(xyz,uv,idx);
    place(key,0,0,0,1,1,1,finish);
  }
}
