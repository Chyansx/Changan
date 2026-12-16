// A dressed stone bed carries the two castings. Local +Z is the room side.
function chongmingPanels(work){
  const {T,mat,geo,put,sides,surfaceGeometry}=work;
  const {PI,sin,cos,min,max,abs}=Math;
  const middle=9.795,iron=0x282e35,verdigris=0x344544,bronze=0x62513b;
  const brass=0xa27a46,gold=0xd2ab68,shade=0x202932;
  const shell=mat.shellHall;
  function mount(shape,x,y,z,w,h,d,color,kind,roll=0,pitch=0){
    for(const s of sides)put(shape,s*(z-29.32),y,-s*x,w,h,d,color,kind,s*PI/2,roll,pitch);
  }

  // The backing enters the masonry by 7 cm. The staggered seams open
  // onto the dark bed, including behind the chamfered ends of the frame.
  geo.nacreScreenBed=chamferedBlock(T,.003,.005,.12);
  geo.nacreScreenAshlar=chamferedBlock(T,.003,.004,.083);
  mount('nacreScreenBed',0,middle,-.284,22.88,12.94,.235,0x393939,mat.stoneHall);
  const courses=[3.69,5.77,8.22,10.57,13.17,15.9];
  const tones=[0x675f50,0x756951,0x807257,0x887b60,0x8e8268];
  for(let row=0;row<tones.length;row++){
    const y=(courses[row]+courses[row+1])/2,h=courses[row+1]-courses[row];
    const count=5+row%2;
    let from=-11.1;
    for(let i=1;i<=count;i++){
      const n=sin(41*row+7*i);
      const to=i===count?11.1:-11.1+4.44*(i-.5*(row%2))+.427*n;
      const tint=tones[row]+Math.round(n*3)*0x010101;
      mount('nacreScreenAshlar',(from+to)/2,y,-.119+n*.003,to-from-.013,h-.013,.146,tint,mat.stoneHall);
      from=to;
    }
  }

  // Each finish is a single indexed mesh, shared by the two screens.
  const batches=new Map();
  function strip(kind,color,cols,rows,point){
    const name='nacreScreen'+kind+'_'+color.toString(16);
    if(!batches.has(name))batches.set(name,{xyz:[],uv:[],idx:[],kind,color});
    const {xyz,uv,idx}=batches.get(name);
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const k=xyz.length/3,u=i/cols,v=j/rows;
      xyz.push(...point(u,v,i,j));uv.push(u,v);
      if(i&&j){
        const a=k-cols-2;
        idx.push(a,a+1,k,a,k,k-1);
      }
    }
  }

  // Mitres follow the same eight arrises through all steps of the rebate.
  function frame(profile,color,kind){
    function corner(i,j){
      const [inset,z]=profile[j],x=11.408-inset,y=6.427-inset;
      const cut=1.024-.586*inset;
      const [u,v]=[[-x+cut,-y],[x-cut,-y],[x,-y+cut],[x,y-cut],
        [x-cut,y],[-x+cut,y],[-x,y-cut],[-x,-y+cut]][i%8];
      return [u,middle+v,z];
    }
    for(let edge=0;edge<8;edge++){
      strip(kind,color,1,profile.length-1,(u,v,i,j)=>corner(edge+i,j));
    }
  }
  frame([[0,-.22],[0,.201],[.036,.265],[.113,.297],[.177,.287],
    [.214,.242],[.254,.216],[.293,.219],[.437,.32],[.504,.329],
    [.542,.304],[.567,.233],[.614,.191],[.703,.181],[.758,.112],[.763,-.128]],0x4c4940,mat.stoneHall);
  frame([[.279,.192],[.312,.289],[.372,.391],[.416,.414],[.479,.413],
    [.523,.371],[.549,.278],[.555,.213]],bronze,mat.steel);
  frame([[.426,.392],[.435,.427],[.458,.437],[.482,.42],[.493,.38]],brass,mat.gilt);
  frame([[.583,.16],[.607,.232],[.645,.244],[.702,.231],[.726,.14]],iron,mat.steel);
  frame([[.654,.217],[.667,.25],[.682,.252],[.697,.214]],gold,mat.gilt);

  // The stone corner fills the triangular return behind each mitre.
  const corner=new T.Shape();
  corner.moveTo(0,0);corner.lineTo(.964,0);corner.lineTo(0,.964);corner.closePath();
  geo.nacreScreenKey=new T.ExtrudeGeometry(corner,{
    depth:.317,bevelThickness:.022,bevelSize:.022,bevelSegments:1
  });
  for(let i=0;i<4;i++){
    const x=i===0||i===3?-1:1,y=i<2?-1:1;
    mount('nacreScreenKey',11.361*x,middle+6.382*y,-.179,1,1,1,0x51504b,mat.stoneHall,i*PI/2);
    mount('shield',11.094*x,middle+6.116*y,.139,.195,.195,.157,bronze,mat.steel);
  }

  // Straps wrap the clipped shoulders. The square heads secure both
  // straight runs of stone as well as the shorter diagonal keys.
  function strap(x,y,roll,w){
    const at=(name,u,f,a,b,d,color,kind,pitch=0)=>
      mount(name,x+u*cos(roll),y+u*sin(roll),f,a,b,d,color,kind,roll,pitch);
    at('plate',0,.258,w,.626,.422,iron,mat.steel);
    at('plate',0,.45,w*.86,.514,.094,bronze,mat.steel);
    for(const s of sides){
      at('stile',s*w*.33,.49,.04,.502,.072,brass,mat.gilt);
      at('cap',s*w*.21,.513,.091,.074,.091,brass,mat.gilt,PI/2);
    }
    at('shield',0,.499,w*.38,.399,.181,brass,mat.gilt);
    at('shield',0,.537,w*.246,.276,.17,verdigris,mat.steel);
  }
  for(const s of sides){
    for(const t of sides){
      strap(10.598*s,middle+5.617*t,-s*t*PI/4,.842);
      strap(7.48*s,middle+6.01*t,0,.519);
    }
    strap(10.99*s,middle,PI/2,.562);
    strap(0,middle+6.01*s,0,.652);
  }

  // A strip's transverse coordinate is measured normal to its spine, and
  // its length by distance along the cubic. The V cuts between the pieces
  // expose dark metal. The skirt of the casting runs into the stone bed.
  function casting(points,radius,level,metal,steps,quill=false){
    const curve=new T.CubicBezierCurve(...points.map(([x,y])=>new T.Vector2(x,y)));
    function face(t,q,lift=0){
      const p=curve.getPointAt(t),dir=curve.getTangentAt(t);
      const bulge=sin(PI*t)**.72;
      const r=radius*(.025+(quill ? .103*(1-t)+(.52+.79*t)*bulge:.73*(1-t)+.313*bulge));
      const depth=quill ? .038+.056*bulge:.045;
      const z=level+depth*(1-.82*q*q)+lift;
      // The tips lose thickness as well as width in a grazing view.
      const taper=max(0,(t-.956)/.044)*(quill ? .274:1);
      return [p.x+dir.y*r*q,p.y-dir.x*r*q,z-taper*(z+.039)];
    }
    const section=[-1,-.966,-.895,-.54,0,.54,.895,.966,1];
    strip(mat.steel,metal,8,steps,(u,t,i,j)=>{
      const p=face(t-.121*sin(2*PI*t),section[i],abs(section[i])>.94?-.036:0);
      if(!i||i===8||!j||j===steps)p[2]=-.108;
      return p;
    });
    // A narrow raised ridge and a broad lamina use the same local
    // coordinates, even when the plume bends through a right angle.
    function ridge(a,b,center,width,kind,tint,top,count){
      const cut=width(.5)>.2?[-1,-.909,-.832,-.669,.074,.675,.851,.91,1]:[-1,-.739,.081,.711,1];
      strip(kind,tint,cut.length-1,count,(u,v,i,j)=>{
        const q=cut[i],edge=!i||i===cut.length-1||!j||j===count;
        const h=top-.013*abs(q)-max(0,abs(q)-.844)*.226;
        return face(a+(b-a)*v,center(v)+q*width(v),edge?-.028:h);
      });
    }
    return {face,ridge,curve};
  }

  // The dark, forked silhouettes are cut from the back course. Only a
  // few high arrises have retained their gold, leaving the upper field open.
  function tendril(points,r,level,light=false){
    const {ridge,curve}=casting(points,r,level,light?bronze:verdigris,19);
    if(r>.105)ridge(.061,.936,v=>-.16+.19*v,v=>.158-.063*v,
      light?mat.gilt:mat.steel,light?brass:bronze,.026,17);
    return curve;
  }
  function fork(stem,t,controls,r,level,light){
    return tendril([stem.getPointAt(t).toArray(),...controls],r,level,light);
  }
  const upright=tendril([[-6.4,4.23],[-3.62,10.76],[.25,10.36],[3.34,15.1]],.435,.021);
  const spur=fork(upright,.613,[[-.85,12.12],[-1.23,13.32],[-.24,14.87]],.224,.01);
  fork(spur,.41,[[-.94,13.44],[-1.76,13.57],[-1.83,14.29]],.114,.004,true);
  const forked=fork(upright,.783,[[2.66,14.28],[5.26,13.56],[6.32,14.94]],.222,.013);
  fork(forked,.575,[[5.36,13.82],[6.26,14.29],[7.17,13.93]],.093,.006);

  const long=tendril([[-3.75,7.06],[-.66,11.56],[5.52,10.66],[9.93,13.52]],.396,.046);
  fork(long,.547,[[5.62,11.93],[5.38,12.96],[7.8,13.55]],.155,.029,true);
  fork(long,.738,[[8.27,12.34],[8.81,11.73],[9.82,11.97]],.13,.021);
  const left=tendril([[-5.79,4.47],[-4.15,9.99],[-7.36,11.21],[-5.22,14.97]],.348,.058);
  const twig=fork(left,.518,[[-6.89,12.5],[-8.66,12.27],[-9.36,14.29]],.191,.033);
  fork(twig,.592,[[-8.18,13],[-7.88,13.5],[-8.34,14.11]],.115,.017,true);
  fork(left,.756,[[-5.48,13.65],[-4.52,13.48],[-3.92,14.81]],.124,.018);
  const right=tendril([[-4.93,4.38],[.62,4.04],[4.83,9.73],[10.22,10.82]],.249,.068,true);
  fork(right,.642,[[7.71,9.98],[8.46,9.14],[10.12,9.27]],.177,.036);
  const low=tendril([[-5.01,4.46],[.04,3.76],[6.71,6.45],[10.29,5.19]],.225,.036);
  fork(low,.501,[[5.08,5.03],[6.03,4.25],[7.31,4.53]],.143,.017,true);
  tendril([[-4.17,4.3],[-8.89,4.87],[-9.67,8.54],[-10.25,10.72]],.255,.066);

  // The eye of the longest plumes is a hollow gold lozenge enclosing
  // a crescent of shell. Its dark centre drifts away from the midrib.
  function eye(ridge,tint,s){
    const swell=v=>.033+sin(PI*v)**.8*(.478+.347*v);
    const curl=v=>s*(.063-.139*sin(PI*v));
    ridge(.651,.954,curl,swell,mat.gilt,brass,.036,18);
    ridge(.67,.941,curl,v=>.87*swell(v),mat.steel,shade,.063,17);
    ridge(.697,.92,curl,v=>.761*swell(v),shell,tint,.087,16);
    ridge(.74,.903,v=>curl(v)+s*.11,v=>.496*swell(v),mat.steel,iron,.116,14);
    ridge(.758,.879,v=>curl(v)+s*.077,v=>.303*swell(v),mat.gilt,brass,.143,13);
  }

  // Each barb is a separate, bevelled piece of the comb. Its two
  // boundaries sweep forward towards the tip. Occasional diagonal scarf
  // joints let a short sliver of nacre meet a longer bronze vane.
  function plume(points,r,level,count,colors,mark=0){
    const {face,ridge}=casting(points,r,level,shade,36,true);
    const spacing=(mark ? .519:.686)/count;
    for(const s of sides){
      for(let j=0;j<count;j++){
        const k=j+(s<0?1:0),scatter=sin(4.83*k+level*71);
        const base=.089+spacing*(j+.442+.12*s);
        const sweep=mark ? .118:.137;
        const end=.92-.036*cos(3.48*k)-.093*(k%4===2);
        function barb(a,b,tint,kind){
          const cuts=kind===shell?[-1,-.882,-.754,.11,.776,.891,1]:[-1,-.77,.11,.79,1];
          strip(kind,tint,6,cuts.length-1,(u,v,i,l)=>{
            const f=s<0?1-u:u;
            const q=a+(b-a)*(.069+.86*f+.071*cuts[l]*(.6-f));
            const t=base+sweep*q*(.652+.349*q+.039*s)+spacing*.491*cuts[l]*(1-.48*q**4);
            const bevel=abs(cuts[l]);
            const h=!l||l===cuts.length-1||!i||i===6?-.023:.031+.004*scatter-.015*bevel-.013*bevel**12;
            return face(t,q*s,h);
          });
        }
        const metal=k%3?verdigris:bronze;
        const chip=colors&&colors[k%colors.length];
        if(chip&&k%3===1){
          const joint=.52+.1*scatter;
          barb(.063,joint,metal,mat.steel);
          barb(joint-.026,end,chip,shell);
        }else if(chip){
          barb(.063,end,chip,shell);
        }else{
          barb(.063,end,metal,mat.steel);
        }
      }
      if(!mark){
        ridge(.789,.95,v=>s*(.13+.619*v),v=>.031+.149*sin(PI*v),
          mat.steel,s<0?bronze:verdigris,.032,12);
      }
    }
    const shaft=mark?gold:brass;
    ridge(.041,mark ? .679:.955,()=>0,v=>.103-.049*v,mat.gilt,shaft,.049,30);
    ridge(.059,.925,v=>-.808-.083*sin(v*PI),v=>.031+.018*sin(PI*v),
      colors?mat.gilt:mat.steel,colors?brass:bronze,.044,30);
    if(mark)eye(ridge,colors[0],mark);
  }

  const blue=0x4b5a82,jade=0x43716e,violet=0x6b5381,slate=0x475868,ochre=0x807253;
  plume([[-5.69,4.16],[-7.26,6.02],[-6.77,9.35],[-9.74,11.47]],.624,.114,7);
  plume([[-5.92,4.18],[-6.32,8.39],[-2.46,9.38],[-3.25,13.73]],.696,.137,9);
  plume([[-4.84,4.23],[-3.44,7.83],[-.39,9.56],[2.15,12.38]],.884,.181,9,
    [slate,0,ochre,0,jade,slate,0]);
  plume([[-5.75,4.16],[-3.26,8.34],[.38,8.19],[5.49,11.37]],1.04,.256,10,
    [violet,blue,0,slate,0,violet,blue,0],-1);
  plume([[-5.34,4.3],[-2.22,4.43],[3.52,10.68],[9.33,8.69]],.832,.188,11);
  plume([[-4.94,4.17],[-2.06,4.05],[2.81,7.41],[9.84,6.94]],.659,.124,10);
  plume([[-5.17,4.24],[-7.66,5.23],[-7.92,7.21],[-10.28,7.86]],.549,.245,6,
    [0,0,slate,0,ochre]);
  plume([[-5.61,4.13],[-3.77,5.59],[.37,7.46],[4.61,8.74]],.987,.324,8,
    [jade,slate,0,jade,0,blue],1);
  plume([[-5.79,4.16],[-2.32,4.34],[1.42,7.24],[6.65,6.21]],.798,.393,9,
    [blue,0,violet,0,slate,jade,0]);
  plume([[-5.47,4.24],[-2.21,5.43],[.14,4.15],[3.37,5.69]],.52,.452,7,
    [violet,0,blue,jade,0,ochre],-1);
  plume([[-4.51,4.19],[-6.22,4.22],[-8.38,5.86],[-10.04,5.37]],.456,.362,6);

  // A sprung bronze shoe over the lower rail takes the cut ends of the
  // quills. Its five tongues flare out over the face of the casting.
  const root=-5.45;
  mount('plate',root,3.872,.374,1.05,.428,.399,iron,mat.steel);
  mount('rail',root,3.815,.553,1.131,.068,.104,brass,mat.gilt);
  for(const s of sides){
    const wing=casting([[root,3.988],[root+s*.382,4.455],[root+s*.866,4.102],
      [root+s*1.464,4.519]],.207,.523,bronze,19,true);
    const tongue=casting([[root,4.014],[root+s*.237,4.183],[root+s*.533,4.74],
      [root+s*.967,4.85]],.147,.534,iron,18,true);
    wing.ridge(.08,.914,()=>0,v=>.634-.275*v,mat.gilt,brass,.031,16);
    tongue.ridge(.071,.94,()=>0,v=>.623-.239*v,mat.gilt,gold,.03,15);
    mount('cap',root+s*.401,3.951,.578,.092,.067,.092,brass,mat.gilt,0,PI/2);
  }
  const socket=casting([[root,3.773],[root,4.24],[root-.06,4.567],[root+.157,5.224]],
    .329,.561,bronze,21,true);
  socket.ridge(.119,.94,()=>0,()=>.721,mat.gilt,brass,.025,18);
  socket.ridge(.216,.856,()=>0,v=>.093+.411*sin(v*PI),shell,jade,.046,16);

  for(const [name,{xyz,uv,idx,kind,color}]of batches){
    geo[name]=surfaceGeometry(xyz,uv,idx);
    mount(name,0,0,0,1,1,1,color,kind);
  }
}
