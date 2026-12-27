// A freestanding three-leaf screen. All stations are in the reading room,
// measured from the floor and the hinge line of the centre leaf.
function xuanduScreen(a){
  const {T,geo,mat,put,sides,turned,surfaceGeometry}=a,p=xuanduPaint;
  const {sin,cos,PI,hypot,atan2}=Math;
  const {dais,screen,disc,radius,slit}=xuanduPlan.study;
  const hinge=1.016,run=1.786-hinge,rake=-3.89-screen,wing=hypot(run,rake);
  const walnut=0x48362c,black=0x312d29,aged=0x8b704c,wire=0xb69a69;
  const centre=courtBay(a,0,screen,0);
  const casting=courtCasting(a,'xtFoldRelief');
  const bayAt=s=>courtBay(a,s*hinge,screen,-s*atan2(rake,run));
  const mount=(name,c,k)=>put('xtFold'+name,0,disc,screen,1,1,1,c,k);

  // Neighbouring faces share their actual edge positions. The first and
  // last bays close to points, so each tip has just one vertex.
  function face(key,cols,rows,at,tips=false){
    const xyz=[],uv=[],idx=[];
    let prior;
    for(let j=0;j<=rows;j++){
      const line=[];
      for(let i=0;i<=cols;i++){
        if(tips&&j&&(i===0||i===cols))line.push(prior[i]);
        else{
          line.push(xyz.length/3);
          xyz.push(...at(i/cols,j/rows));
          uv.push(i/cols,j/rows);
        }
        if(i&&j){
          const u=prior[i-1],v=line[i-1],w=line[i],x=prior[i];
          if(u!==v)idx.push(u,v,w);
          if(w!==x)idx.push(u,w,x);
        }
      }
      prior=line;
    }
    geo['xtFold'+key]=surfaceGeometry(xyz,uv,idx);
  }

  // The two setting wires and the intervening ridges share a station table.
  // Angles cut the rim. The other entries are control points in its tangent plane.
  const F=radius-.024,polar=q=>[F*cos(q),F*sin(q)];
  const paths=[
    [1.942,-.518,[-.24,.49],[-.147,.284],[.042,.231], [.241,.176],[.464,.23],[.612,.071],
      [.693,-.018],[.731,-.21]],
    [2.294,-.668,[-.461,.362],[-.236,.104],[.018,.073], [.256,.044],[.497,.079],[.588,-.093],
      [.657,-.217],[.659,-.39]],
    [2.701,-.892,[-.469,-.097],[-.241,-.155],[.043,-.098], [.267,-.053],[.532,.027],[.569,-.212],
      [.586,-.321],[.564,-.481]],
    [3.006,-1.087,[-.679,-.184],[-.323,-.341],[-.043,-.24], [.109,-.186],[.414,-.054],[.486,-.304],
      [.53,-.457],[.445,-.616]],
    [3.194,-1.336,[-.711,-.182],[-.581,-.246],[-.426,-.288], [-.09,-.385],[.317,-.117],[.37,-.385],
      [.408,-.579],[.292,-.705]],
    [3.345,-1.746,[-.708,-.238],[-.635,-.276],[-.537,-.309], [-.162,-.433],[.214,-.241],[.238,-.475],
      [.26,-.679],[.079,-.769]]
  ];
  function seam([from,to,...handles]){
    const pts=[polar(from),...handles,polar(to)].map(([x,y])=>new T.Vector2(x,y));
    const chain=new T.CurvePath();
    for(const i of [0,3,6])chain.add(new T.CubicBezierCurve(...pts.slice(i,i+4)));
    return t=>chain.getPoint(t).toArray();
  }
  const waves=paths.map(seam);
  function bay(row,t,v){
    const A=paths[Math.max(0,row-1)],B=paths[Math.min(paths.length-1,row)];
    const arc=(p,delta)=>polar(p[0]+t*(p[1]+delta-p[0]));
    const top=row?waves[row-1](t):arc(A,0);
    const low=row<paths.length?waves[row](t):arc(B,2*PI);
    const xy=top.map((q,i)=>q*(1-v)+low[i]*v);
    // The outer edges follow the circular rebate between successive waves.
    for(let k=0;k<2;k++){
      const a0=polar(A[k]),a1=polar(B[k]),edge=polar(A[k]*(1-v)+B[k]*v);
      for(let i=0;i<2;i++)xy[i]+=(edge[i]-(1-v)*a0[i]-v*a1[i])*(k?t:1-t)**5;
    }
    return xy;
  }
  const crown=(x,y)=>.022+.031*(1-(x*x+y*y)/(F*F));
  const jade=[0x5c8980,0x7ea29a,0x668e88,0x436f70,0x285554,0x69948b,0x92a99a];
  const border=[],cols=84,rows=12;
  for(let r=0;r<jade.length;r++){
    const cap=r===0||r===paths.length;
    face('Wave'+r,cols,rows,(t,v)=>{
      const [x,y]=bay(r,t,v);
      if(t===0||t===1||(r===0&&v===0)||(r===paths.length&&v===1))border.push([x,y]);
      const lift=(cap?.012:.009)*sin(PI*t)*sin(PI*v)*(1.39-.78*v);
      return [x,y,crown(x,y)+lift];
    },cap);
    mount('Wave'+r,jade[r],mat.jade);
  }

  // Close the actual circumference and reverse of the insert. The rabbet
  // below grips this edge between its rear shoulder and the copper bead.
  border.sort(([x,y],[u,v])=>atan2(y,x)-atan2(v,u));
  const rim=border.filter(([x,y],i,b)=>!i||hypot(x-b[i-1][0],y-b[i-1][1])>.00001);
  const xyz=[0,0,-.022],uv=[.5,.5],idx=[];
  for(let i=0;i<rim.length;i++){
    const [x,y]=rim[i],j=1+i*2,k=1+((i+1)%rim.length)*2;
    xyz.push(x,y,-.022,x,y,.022);
    uv.push(.5+x*.6,.5+y*.6,i/rim.length,1);
    idx.push(0,k,j,j,k,k+1,j,k+1,j+1);
  }
  geo.xtFoldSeat=surfaceGeometry(xyz,uv,idx);
  mount('Seat',p.green,mat.jade);
  function bezel(name,profile,c,k){
    turned('xtFold'+name,profile.map(([r,z])=>[radius+r,z]),112);
    // LatheGeometry retains the last profile segment's length in the
    // terminal ring of normals, even for a closed cross-section.
    geo['xtFold'+name].normalizeNormals();
    put('xtFold'+name,0,disc,screen,1,1,1,c,k,0,0,PI/2);
  }
  bezel('Rebate',[[-.033,-.029],[-.007,-.029],[.007,-.021],[.013,-.012],[.013,.011],
    [.009,.022],[-.025,.019],[-.023,-.019],[-.033,-.021],[-.033,-.029]],black,mat.inkwood);
  bezel('Rim',[[-.028,.019],[.005,.018],[.007,.025],[.003,.035],[-.002,.038],
    [-.021,.038],[-.027,.032],[-.028,.019]],aged,mat.bronze);
  bezel('Fillet',[[-.005,.036],[.001,.036],[.001,.039],[-.002,.041],[-.005,.039],
    [-.005,.036]],wire,mat.gilt);

  // Twin whorls are seated in the narrow valleys shared by the panels.
  for(const r of [0,5]){
    const pts=[];
    for(let j=0;j<=24;j++){
      const t=j/24,[x,y]=waves[r](t);
      pts.push([x,disc+y,screen+crown(x,y)+.006,.009+.007*sin(PI*t),.013]);
    }
    casting.leaf(pts,aged,mat.bronze,[[0,.0025,wire]],3);
    const [x,y]=r===0?paths[r][7]:paths[r][4],d=crown(x,y);
    centre.lay('pole',x,disc+y,d+.012,.084,.024,.084,wire,mat.bronze,0,PI/2);
    centre.lay('pole',x,disc+y,d+.025,.055,.009,.055,black,mat.inkwood,0,PI/2);
    centre.lay('bead',x,disc+y,d+.031,.034,.034,.014,aged,mat.gilt);
    const s=r===0?1:-1;
    const plume=points=>casting.leaf(points.map(([u,v,w])=>{
      const X=x+s*u,Y=y+s*v;
      return [X,disc+Y,screen+crown(X,Y)+.006,w,.008];
    }),aged,mat.bronze,[[0,.0017,wire]],4);
    plume([[0,0,.008],[-.066,.019,.011],[-.133,.015,.014],[-.198,.031,.009],[-.225,.062,.002]]);
    plume([[-.084,.017,.006],[-.129,-.008,.008],[-.164,-.01,.006],[-.179,.001,.002]]);
  }

  // The feet bear on two pads, leaving the underside of each runner clear.
  function shoe(lay,u,length){
    const d=length*.5;
    for(const s of sides){
      lay('plate',u,dais+.014,s*(d-.056),.121,.028,.086,black,mat.inkwood);
      lay('plate',u,dais+.034,s*(d-.056),.126,.014,.089,aged,mat.bronze);
      lay('plate',u,dais+.087,s*.073,.093,.076,.092,walnut,mat.oak,s*.55);
    }
    lay('plate',u,dais+.058,0,.117,.049,length,walnut,mat.oak);
    lay('plate',u,dais+.087,0,.116,.021,.302,black,mat.inkwood);
    lay('plate',u,dais+.118,0,.129,.055,.158,walnut,mat.oak);
    lay('plate',u,dais+.15,0,.136,.013,.163,aged,mat.bronze);
  }
  function frame(lay,u,w,top){
    for(const [y,h,d,c,k]of [[.557,.106,.081,walnut,mat.oak],[.623,.031,.088,black,mat.inkwood],
      [.642,.009,.077,aged,mat.bronze],[top-.067,.022,.073,aged,mat.bronze],
      [top,.12,.091,black,mat.inkwood],[top+.068,.018,.096,aged,mat.bronze]]){
      lay('rail',u,y,0,w,h,d,c,k);
    }
  }
  frame(centre.lay,0,1.667,2.824);
  for(const s of sides){
    const x=s*.808;
    shoe(centre.lay,x,.46);
    centre.lay('stile',x,1.686,0,.039,2.364,.095,walnut,mat.oak);
    for(const f of sides){
      centre.lay('stile',x-s*.013,1.711,f*.047,.011,2.19,.009,aged,mat.bronze);
    }
    centre.lay('stile',s*.783,1.689,0,.016,2.123,.078,black,mat.inkwood);
    // Narrow silk lights rebated into the panel. Keep the slender mullion
    // in front of the silk, with the two hinge straps crossing at the ends.
    const mid=(slit.low+slit.high)/2,length=slit.high-slit.low;
    centre.lay('plate',s*slit.offset,mid,-slit.back,slit.width,length,.009,0xffefd3,mat.silk);
    centre.lay('stile',s*slit.mullion,mid,-.037,.033,length+.014,.049,walnut,mat.inkwood);
    for(const y of [slit.low,slit.high]){
      centre.lay('rail',s*slit.offset,y,-.021,slit.width+.044,.049,.106,walnut,mat.oak);
      centre.lay('rail',s*slit.offset,y,-.077,slit.width+.045,.021,.009,aged,mat.bronze);
    }
  }
  // Straight staves retain the jade from behind. The exposed backs have a
  // matching bead and a pair of broad tenoned crosspieces.
  for(let i=-6;i<=6;i++){
    const x=i*.12;
    centre.lay('stile',x,1.69,-.039,.118,2.123,.036,i%2?0x53655d:0x4f6059,mat.oak);
    for(const f of sides){
      centre.lay('stile',x-.058,1.691,-.039+f*.019,.017,2.121,.013,0x35483f,mat.inkwood);
    }
  }
  for(const y of [.81,2.583]){
    centre.lay('rail',0,y,-.067,1.654,.075,.045,walnut,mat.oak);
    centre.lay('rail',0,y,-.09,1.643,.011,.008,aged,mat.bronze);
  }
  // Paired knees return onto the sill and head rail. Their inside edges
  // step away from the light slots and taper over the staves.
  for(const s of sides){
    const knee=(x,h,w,d)=>[x,s<0?.616+h:2.764-h,screen+.023,w,d];
    casting.pair([knee(.814,.239,.017,.024),knee(.811,.143,.033,.032),
      knee(.776,.086,.049,.033),knee(.653,.075,.033,.034),
      knee(.583,.049,.024,.031),knee(.611,-.011,.021,.024)],
      walnut,mat.inkwood,[[0,.003,aged,mat.bronze]],5);
    for(const side of sides)centre.lay('bead',side*.778,s<0?.702:2.678,.057,
      .025,.025,.012,wire,mat.bronze);
  }

  // The projecting top rail turns down into its two supporting scrolls.
  const crest=3.152;
  centre.lay('rail',0,crest,0,1.937,.074,.104,black,mat.inkwood);
  centre.lay('rail',0,crest+.041,0,1.913,.016,.109,aged,mat.bronze);
  centre.lay('rail',0,crest-.04,0,1.832,.018,.094,walnut,mat.oak);
  for(const x of [-.396,0,.396])centre.lay('stile',x,3.005,0,.041,.231,.054,walnut,mat.oak);
  const scroll=points=>casting.pair(points.map(([x,y,w,d])=>[x,y,screen,w,d]),
    black,mat.inkwood,[[0,.004,aged,mat.bronze]],4);
  scroll([[.744,2.846,.052,.047],[.775,2.972,.05,.047],[.756,3.048,.041,.042],
    [.668,3.103,.028,.038],[.538,3.113,.015,.021]]);
  scroll([[.773,3.042,.031,.041],[.885,3.082,.038,.049],[.979,3.069,.028,.042],
    [1.078,3.092,.009,.019]]);
  for(const s of sides){
    centre.lay('plate',.913*s,crest,0,.068,.093,.112,aged,mat.bronze);
    centre.lay('plate',.966*s,crest-.002,0,.062,.088,.114,walnut,mat.inkwood);
  }
  // Narrow sidelights lie inboard of each panel. A bent tongue sweeps over
  // the vertical lattice and is let into both rails. Its hollow on the back
  // is modelled in the same transverse section as the convex face.
  function sweep(t){
    const q=Math.max(0,Math.min(1,(t-.236)/.726));
    const left=.149+.522*(1-t)**3+.071*sin(PI*t)**2;
    const right=wing-.088-.519*q*q*(3-2*q);
    return [left,right,.63+t*1.935];
  }
  for(const s of sides){
    const {at,lay}=bayAt(s),toe=s*(wing-.052),top=2.627;
    shoe(lay,toe,.366);
    frame(lay,s*wing*.5,wing-.073,top);
    lay('stile',toe,1.649,0,.074,2.298,.091,walnut,mat.oak);
    lay('stile',s*.062,1.565,0,.067,2.052,.084,black,mat.inkwood);
    lay('stile',s*.153,1.593,0,.029,1.934,.064,walnut,mat.oak);
    for(const f of sides){
      lay('stile',toe-s*.014,1.592,f*.046,.008,1.943,.008,aged,mat.bronze);
      lay('stile',s*.153,1.594,f*.033,.009,1.927,.007,aged,mat.bronze);
    }
    for(const y of [.742,2.462])lay('rail',s*.122,y,0,.102,.028,.054,walnut,mat.oak);
    const pitch=(wing-.24)/6;
    for(let j=0;j<6;j++){
      const x=.158+(j+.5)*pitch;
      lay('stile',s*x,1.597,-.024,pitch-.002,1.925,.03,j%2?0x556765:0x5f716c,mat.jade);
      lay('stile',s*(x-.5*pitch),1.598,-.021,.019,1.927,.055,walnut,mat.inkwood);
    }

    const section=[[0,.013],[.012,.027],[.041,.032],[.153,.036],[.297,.039],[.48,.041],
      [.712,.039],[.87,.035],[.96,.032],[.99,.027],[1,.012],[.99,-.011],[.947,-.016],
      [.7,-.018],[.5,-.019],[.3,-.018],[.056,-.016],[.012,-.012]];
    const count=42,n=section.length,vertices=[],st=[],faces=[];
    for(let i=0;i<=count;i++){
      const t=i/count,[low,high,y]=sweep(t);
      for(let j=0;j<n;j++){
        const [v,z]=section[j],k=i*n+j,l=i*n+(j+1)%n;
        vertices.push(s*(low+(high-low)*v),y,z);
        st.push(v,t);
        if(i)faces.push(k-n,l-n,l,k-n,l,k);
      }
    }
    for(const end of [0,count]){
      const [u,v,y]=sweep(end/count),k=vertices.length/3;
      vertices.push(s*(u+v)/2,y,.003);
      st.push(.5,end/count);
      for(let j=0;j<n;j++){
        const l=end*n+j,m=end*n+(j+1)%n;
        if(end)faces.push(k,l,m);else faces.push(k,m,l);
      }
    }
    if(s<0)faces.reverse();
    const key=s<0?'xtFoldWest':'xtFoldEast';
    geo[key]=surfaceGeometry(vertices,st,faces);
    lay(key,0,0,0,1,1,1,0x37746a,mat.jade);

    for(const k of [0,1]){
      const points=[];
      for(let j=0;j<=14;j++){
        const [lo,hi,y]=sweep(j/14),x=k?hi:lo;
        points.push([...at(s*x,y,.026),.015,.014,-s*atan2(rake,run)]);
      }
      casting.leaf(points,aged,mat.bronze,[[0,.0029,wire]],3);
    }
    // A slightly lifted end to each wing leaves an opening under the crest.
    lay('rail',s*.469,2.789,0,.865,.046,.073,walnut,mat.inkwood);
    lay('rail',s*.466,2.816,0,.835,.012,.07,aged,mat.bronze);
    for(const u of [.161,.707])lay('stile',s*u,2.731,0,.032,.085,.041,walnut,mat.oak);
    const tip=(path,c,k)=>casting.leaf(path.map(([x,y,w,d])=>[...at(s*x,y,0),w,d]),
      c,k,[[0,.003,wire]],4);
    tip([[.708,2.777,.032,.034],[.831,2.794,.039,.044],[.913,2.843,.026,.036],
      [.957,2.898,.01,.014]],black,mat.inkwood);
    tip([[.81,2.637,.026,.034],[.85,2.701,.035,.038],[.841,2.782,.024,.039],
      [.792,2.842,.013,.019]],aged,mat.bronze);

    // The knuckles alternate on a continuous pin. Each strap lands on the
    // front of one stile and the opposite return wraps around its edge.
    for(const y of [.616,2.582]){
      const barrel=(dy,r,h,c)=>centre.lay('pole',s*hinge,y+dy,.049,r,h,r,c,mat.bronze);
      barrel(0,.022,.171,p.iron);
      for(const side of sides){
        barrel(side*.053,.04,.05,aged);
        barrel(side*.083,.045,.012,wire);
        centre.lay('bead',s*hinge,y+side*.091,.049,.031,.026,.031,aged,mat.bronze);
      }
      barrel(0,.039,.052,p.iron);
      for(const f of sides){
        centre.lay('plate',s*.899,y+f*.053,.05,.24,.028,.012,aged,mat.bronze);
        for(const x of [.806,.975])centre.lay('bead',s*x,y+f*.053,.058,.014,.014,.009,wire,mat.gilt);
      }
      lay('plate',s*.059,y,.048,.091,.049,.014,aged,mat.bronze);
      for(const dx of [.049,.078])lay('bead',s*dx,y,.056,.014,.014,.011,wire,mat.gilt);
    }
  }
  casting.finish();
}
