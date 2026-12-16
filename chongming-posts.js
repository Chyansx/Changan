// The pillars are freestanding. All four faces have the same sunk feather panel,
// while the jade fan and the swept eaves face along the axis of the hall.
function chongmingPosts(work){
  const {T,geo,mat,put,sides,surfaceGeometry}=work;
  const {PI,abs,cos,sin}=Math;
  const finishes=[];
  function finish(color,kind){
    const part={color,kind,xyz:[],uv:[],idx:[]};
    finishes.push(part);
    return part;
  }
  const basalt=finish(0x313642,mat.stoneHall),ash=finish(0x494e58,mat.stoneHall);
  const ink=finish(0x1c222f,mat.steel),iron=finish(0x2b3547,mat.steel);
  const relief=finish(0x374252,mat.steel),bronze=finish(0x574a3e,mat.steel);
  const copper=finish(0x87613e,mat.gilt),leafGold=finish(0xd0a264,mat.gilt);
  const jade=[0x275861,0x367c89,0x469497].map(c=>finish(c,mat.china));
  const light=finish(0x3e95ff,mat.aqua);

  // Join ordered cross sections. Split the ridges around a section but keep
  // a continuous normal along each rib, so leaf curves catch grazing light.
  function sweep({xyz,uv,idx},rows){
    const n=rows[0].length,last=rows.length-1;
    for(let j=0;j<n;j++){
      const next=(j+1)%n;
      for(let i=0;i<=last;i++){
        const k=xyz.length/3;
        xyz.push(...rows[i][j],...rows[i][next]);
        uv.push(j/n,i/last,(j+1)/n,i/last);
        if(i)idx.push(k-2,k-1,k,k,k-1,k+1);
      }
    }
    for(const i of [0,last]){
      const k=xyz.length/3;
      for(const p of rows[i])xyz.push(...p);
      const centre=[0,0,0];
      rows[i].forEach((p,j)=>{
        for(let a=0;a<3;a++)centre[a]+=p[a]/n;
        uv.push(.5+.5*sin(2*PI*j/n),.5+.5*cos(2*PI*j/n));
      });
      xyz.push(...centre);uv.push(.5,.5);
      for(let j=0;j<n;j++){
        const a=k+j,b=k+(j+1)%n;
        if(i)idx.push(k+n,a,b);else idx.push(k+n,b,a);
      }
    }
  }
  const face=(q,x,y,z)=>q===0?[x,y,z]:q===1?[z,y,-x]:q===2?[-x,y,-z]:[-z,y,x];
  const quarters=[0,1,2,3];
  function belt(part,...profile){
    sweep(part,profile.map(([y,r,c])=>quarters.flatMap(q=>[
      face(q,c-r,y,r),face(q,r-c,y,r)
    ])));
  }

  // Each boss is a curved leaf with a folded ridge. The lower lip is bedded
  // into its backing. A fine raised vein follows the fold on selected leaves.
  function leaf(part,q,z,width,h,xy,vein=null,steps=14){
    const curve=new T.CubicBezierCurve(...xy.map(([x,y])=>new T.Vector2(x,y)));
    const rows=[],ribs=[];
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=curve.getPoint(t),d=curve.getTangent(t);
      const taper=.065+.935*sin(PI*t)**.76;
      const w=width*taper,v=h*(.18+.82*taper);
      function at(x,dz){return face(q,p.x+d.y*x,p.y-d.x*x,z+dz);}
      rows.push([at(-w,-.007),at(-.73*w,.53*v),at(0,v),at(.58*w,.69*v),
        at(w,-.007),at(0,-.012)]);
      if(vein){
        const b=.082*w;
        ribs.push([at(-b,v*.92),at(0,v+.007*taper),at(b,v*.92),at(0,v*.75)]);
      }
    }
    sweep(part,rows);
    if(vein)sweep(vein,ribs);
  }

  // Cut stone shoe, recessed bronze sill and an eight-sided shoulder.
  belt(basalt,[2.147,1.255,.145],[2.264,1.255,.145]);
  belt(ash,[2.263,1.254,.145],[2.325,1.192,.135]);
  belt(ink,[2.324,1.181,.125],[2.506,1.144,.137]);
  belt(bronze,[2.353,1.182,.13],[2.389,1.176,.13]);
  belt(basalt,[2.499,1.182,.134],[2.565,1.182,.134],[2.617,1.13,.134]);
  belt(copper,[2.547,1.185,.135],[2.564,1.185,.135]);

  // The arrises project beyond the central field. Parallel recesses beside
  // the bronze fillets leave a deep, continuous vertical shadow.
  const jamb=[[.65,1.037],[.71,1.084],[.74,1.084],[.755,1.055],
    [.795,1.055],[.841,1.099],[.89,1.099],[.916,1.13],[1,1.13]];
  const section=jamb.slice().reverse().map(([x,z])=>[-x,z]).concat(jamb);
  sweep(ink,[2.612,5.687].map(y=>quarters.flatMap(q=>section.map(([x,z])=>face(q,x,y,z)))));
  for(const q of quarters){
    for(const s of sides){
      const panel=(part,levels)=>sweep(part,levels.map(([y,a,b,d,z])=>{
        const u=s>0?a:-b,v=s>0?b:-a;
        return [face(q,u,y,z),face(q,v,y,z),face(q,v+.012,y,d),face(q,u-.012,y,d)];
      }));
      panel(bronze,[[2.61,.76,.79,1.05,1.081],[5.66,.76,.79,1.05,1.081]]);
      panel(iron,[[2.61,.84,.995,1.09,1.16],[3.72,.84,.995,1.09,1.16],
        [3.97,.91,.995,1.09,1.145]]);
      panel(iron,[[4.01,.91,.995,1.09,1.145],[4.31,.823,.995,1.09,1.16],
        [5.46,.823,.995,1.09,1.16],[5.61,.708,.995,1.06,1.184]]);
      panel(copper,[[4.297,.823,.998,1.131,1.168],[4.323,.821,.998,1.131,1.168]]);
      panel(bronze,[[5.677,.864,.965,1.09,1.203],[5.736,.88,.949,1.09,1.164],
        [5.832,.88,.949,1.09,1.164],[5.881,.863,.965,1.09,1.197]]);
      const path=(...pairs)=>pairs.map(([x,y])=>[s*x,y]);
      leaf(bronze,q,1.16,.041,.022,path([.907,4.395],[.914,4.84],[.914,5.013],[.907,5.476]),copper);
      // Pairs of overlapping vanes rise towards the eye at the head of the panel.
      for(let i=0;i<5;i++){
        const y=2.757+i*.336,x=.552+i*.014;
        leaf(i%2?iron:relief,q,1.037,.086,.056,
          path([.047,y],[.147,y+.398],[x-.087,y+.307],[x,y+.966]),bronze,18);
      }
      leaf(iron,q,1.037,.055,.045,path([.016,4.57],[.109,4.97],[.58,5.04],[.605,5.53]),copper);
      leaf(relief,q,1.037,.058,.055,path([0,4.895],[.034,5.105],[.269,5.285],[.019,5.52]),bronze);
      leaf(bronze,q,1.037,.024,.023,path([.11,2.683],[.46,2.754],[.607,3.011],[.618,3.37]));
      leaf(bronze,q,1.037,.022,.022,path([.282,2.68],[.488,2.718],[.599,2.805],[.625,3.02]));
    }
    leaf(bronze,q,1.037,.036,.047,[[0,2.69],[0,3.43],[0,4.365],[0,4.89]],copper);
    leaf(copper,q,1.037,.049,.067,[[0,5.086],[0,5.23],[0,5.355],[0,5.453]],leafGold);
  }
  belt(iron,[5.596,1.201,.18],[5.675,1.201,.18]);
  belt(bronze,[5.674,1.205,.18],[5.711,1.179,.165]);
  belt(ink,[5.71,1.122,.138],[5.897,1.122,.138]);
  belt(light,[5.778,1.141,.156],[5.815,1.141,.156]);
  belt(iron,[5.845,1.184,.152],[5.93,1.263,.276],[6.126,1.332,.402]);

  // Crown sections run across the hall. The front and rear have a central
  // projecting nose, taper towards the ends and rise into the two tips.
  function crown(x){
    const u=abs(x)/1.775;
    return [.157*u**3+.09*Math.min(1,Math.max(0,(u-.39)*4))**2,.255*(1-u)**3-.253*u**5];
  }
  function eave(part,span,y,h,depth,cut){
    const rows=[];
    for(let i=-22;i<=22;i++){
      const x=i*span/22,[rise,nose]=crown(x);
      const a=y+rise,b=a+h,z=depth+nose;
      rows.push([[x,b,cut-z],[x,b,z-cut],[x,b-cut,z],[x,a+cut,z],
        [x,a,z-cut],[x,a,cut-z],[x,a+cut,-z],[x,b-cut,-z]]);
    }
    sweep(part,rows);
  }
  eave(bronze,1.613,5.928,.103,1.252,.024);
  eave(ink,1.745,6.023,.321,1.322,.056);
  eave(copper,1.764,6.306,.06,1.348,.018);
  eave(iron,1.775,6.363,.108,1.368,.026);
  // Ribs on the cover turn back into the bronze shoes of the feathers.
  for(const q of [0,2]){
    const rim=[],rib=[];
    for(let i=-21;i<=21;i++){
      const x=i*1.775/22,[rise,nose]=crown(x),t=abs(i)/21;
      const at=(z,h)=>face(q,x,6.471+rise+h,z);
      const z=1.234+nose,m=.812+.295*sin(PI*t)-.456*t*t;
      const w=.007+.079*sin(PI*t)**.81;
      rim.push([at(z-.017,-.01),at(z-.011,.012),at(z+.011,.012),at(z+.017,-.01)]);
      rib.push([at(m-w,-.013),at(m-.59*w,.023),at(m,.061),at(m+.67*w,.029),at(m+w,-.013)]);
    }
    sweep(bronze,rim);sweep(ink,rib);
  }

  // Fan of individually cut stones, encased at the outer arc and clasped
  // on both sides. Bevel the two faces separately for a broken reflection.
  function fanPoint(u,r,z){
    const x=.316*u+r*(.684*sin(1.29*u)-.316*u);
    return [x,6.439+r*(.975-.433*abs(u)**1.58),z];
  }
  const sectors=8;
  for(let i=0;i<sectors;i++){
    const a=2*i/sectors-1,b=2*(i+1)/sectors-1;
    const facet=(u,d)=>[[.984,-d+.052],[.984,d-.052],[.893,d],[.29,d+.032],
      [0,.172],[0,-.172],[.29,-d-.032],[.893,-d]].map(([r,z])=>fanPoint(u,r,z));
    sweep(jade[[0,1,2,1,1,2,1,0][i]],[facet(a,.155),facet((a+b)/2,.198),facet(b,.155)]);
  }
  sweep(bronze,Array.from({length:sectors+1},(_,i)=>{
    const t=i*2/sectors-1;
    return [[1.024,-.098],[1.024,.098],[1.008,.159],[.968,.159],
      [.968,-.159],[1.008,-.159]].map(([r,z])=>fanPoint(t,r,z));
  }));
  for(const q of [0,2]){
    const clasp=(part,levels)=>sweep(part,levels.map(([y,x,z,d,h=.093])=>[
      face(q,-x,y,z),face(q,0,y,z+h),face(q,x,y,z),face(q,x*.86,y,d),face(q,-x*.86,y,d)
    ]));
    clasp(ink,[[6.438,.35,.91,.08],[6.765,.272,.721,.085],[6.852,.303,.635,.09]]);
    clasp(bronze,[[6.844,.309,.651,.098],[7.069,.088,.393,.115],[7.283,.019,.204,.105]]);
    clasp(copper,[[6.458,.028,.991,.915,.024],[6.765,.037,.816,.754,.026],
      [6.844,.039,.744,.67,.026],[7.008,.031,.557,.484,.022]]);
    clasp(leafGold,[[6.965,.012,.623,.484,.021],[7.041,.048,.538,.417,.05],[7.161,.014,.412,.314,.017]]);
  }

  // The edge feathers are solid wedges. Their feet pass through the cover
  // into the beam, and each cheek has its own socket and fine blue slit.
  for(const s of sides){
    const wing=(part,profile)=>sweep(part,profile.map(([y,a,b,z])=>{
      const u=s<0?-b:a,v=s<0?-a:b,c=(v-u)*.094;
      return [[u+c,y,z],[v-c,y,z],[v,y,.69*z],[v,y,-.69*z],
        [v-c,y,-z],[u+c,y,-z],[u,y,-.69*z],[u,y,.69*z]];
    }));
    wing(iron,[[6.425,.746,1.549,.36],[6.636,.919,1.565,.291],
      [6.797,1.105,1.582,.207],[7.288,1.132,1.602,.207],
      [7.608,1.484,1.618,.207],[7.71,1.59,1.62,.061]]);
    wing(bronze,[[6.566,1.48,1.586,.23],[7.324,1.519,1.62,.226],
      [7.612,1.545,1.636,.215],[7.708,1.601,1.633,.069]]);
    wing(copper,[[7.594,1.532,1.642,.219],[7.707,1.59,1.648,.08]]);
    wing(bronze,[[6.469,.686,1.444,.492],[6.65,.901,1.465,.432],[6.784,1.416,1.502,.317]]);
    for(const q of [0,2]){
      const path=(...pairs)=>pairs.map(([x,y])=>[s*x,y]);
      leaf(ink,q,.207,.09,.043,path([1.165,6.744],[1.296,7.048],[1.418,7.02],[1.483,7.531]),bronze);
      leaf(copper,q,.207,.022,.019,path([1.173,6.943],[1.241,7.27],[1.387,7.205],[1.433,7.446]));
      leaf(relief,q,.207,.045,.029,path([1.344,6.768],[1.432,6.86],[1.5,7.08],[1.483,7.225]),bronze);
      leaf(light,q,.212,.028,.014,path([1.155,6.818],[1.232,6.856],[1.333,6.875],[1.402,6.964]));
      leaf(leafGold,q,.211,.023,.014,path([1.198,7.265],[1.263,7.35],[1.325,7.394],[1.392,7.477]));
    }
  }
  for(const q of [1,3]){
    // Return the projecting end of the beam down into the supporting neck.
    sweep(ink,[[5.806,.673,1.214],[5.934,.739,1.404],[6.071,.803,1.653],[6.284,.834,1.675]]
      .map(([y,w,z])=>[face(q,-w,y,z),face(q,w,y,z),face(q,w,y,1.096),face(q,-w,y,1.096)]));
    for(const s of sides){
      leaf(bronze,q,1.745,.049,.042,[[s*.061,6.334],[s*.398,6.443],[s*.56,6.328],[s*.881,6.542]],leafGold);
      leaf(bronze,q,1.745,.027,.021,[[s*.368,6.326],[s*.512,6.368],[s*.721,6.319],[s*.874,6.424]]);
    }
  }

  // Share one instance batch per finish across both piers.
  finishes.forEach(({color,kind,xyz,uv,idx},i)=>{
    const shape='chongPost'+i;
    geo[shape]=surfaceGeometry(xyz,uv,idx);
    for(const s of sides)put(shape,7.79*s,0,22.5,1,1,2.33/2.26,color,kind);
  });
}
