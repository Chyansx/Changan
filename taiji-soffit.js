// The ceiling boards rest on the returned lips of the coffers. The main
// ties, capitals and the curtain spindles are supplied by the hall.
function taijiSoffit(work){
  const {T,put,geo,mat:m,sides,surfaceGeometry}=work,p=taijiPlan,c=taijiPaint;
  const {PI,cos,sin,hypot}=Math,turn=PI/2,high=p.soffit,low=14.97;
  const breakZ=p.rows[4],endZ=breakZ-.06,edge=13.12;
  const key=name=>'tjSof'+name;
  const redwood=0x5c2a29,shadow=0x392323,paint=0x75302b,ash=0xbeb9ad;

  // A closed section swept round a cut-corner frame. The arris at every
  // change of slope gets its own normal, including the inside of a light well.
  const square=[[-.47,-.5],[.47,-.5],[.5,-.47],[.5,.47],
    [.47,.5],[-.47,.5],[-.5,.47],[-.5,-.47]];
  const octagon=Array.from({length:8},(_,j)=>[.5*cos(j*PI/4),.5*sin(j*PI/4)]);
  function frame(name,plan,profile){
    const xyz=[],uv=[],idx=[];
    let u=0;
    plan.forEach(([x,z],i)=>{
      const [a,b]=plan[(i+1)%plan.length],next=u+hypot(x-a,z-b);
      let v=0;
      profile.forEach(([r,h],j)=>{
        const [s,y]=profile[(j+1)%profile.length],k=xyz.length/3;
        const stop=v+hypot((s-r)*.5,h-y);
        xyz.push(x*r,h,z*r,a*r,h,b*r,a*s,y,b*s,x*s,y,z*s);
        uv.push(u,v,next,v,next,stop,u,stop);
        idx.push(k,k+1,k+2,k,k+2,k+3);
        v=stop;
      });
      u=next;
    });
    geo[key(name)]=surfaceGeometry(xyz,uv,idx);
  }
  const fillet=[[1,.008],[1,-.01],[.996,-.016],[.981,-.016],[.977,-.009],[.977,.008]];
  frame('Rebate',square,[[1,.019],[1,-.151],[.993,-.172],[.963,-.172],[.952,-.153],
    [.952,-.125],[.934,-.125],[.907,-.069],[.907,.019]]);
  frame('Thread',square,fillet);
  frame('Mould',square,[[1,.012],[1,-.042],[.988,-.064],[.979,-.064],
    [.972,-.056],[.952,-.056],[.937,-.026],[.937,.012]]);
  frame('Oct',octagon,[[1,.015],[1,-.041],[.953,-.092],[.82,-.092],[.778,-.055],[.778,.015]]);
  frame('OctWire',octagon,fillet);
  frame('Diamond',[[0,-.5],[.5,0],[0,.5],[-.5,0]],
    [[1,.012],[1,-.081],[.948,-.104],[.821,-.104],[.773,-.076],[.773,.012]]);

  // The stepped corbel, arch blocks and chased plates are solids cut in
  // elevation. End grain and carved edges meet at a narrow bevel.
  function relief(name,outline,midX,midY,bevel){
    const shape=outline.map(([x,y])=>new T.Vector2(x,y));
    if(T.ShapeUtils.isClockWise(shape))shape.reverse();
    const xyz=[],uv=[],idx=[],ears=T.ShapeUtils.triangulateShape(shape,[]);
    const rows=[[.5,bevel],[.38,1],[-.38,1],[-.5,bevel]];
    function add(i,j){
      const {x,y}=shape[i],[d,s]=rows[j];
      xyz.push(midX+(x-midX)*s,midY+(y-midY)*s,d);
      uv.push(x,y);
    }
    for(const j of [0,3]){
      const k=xyz.length/3;
      shape.forEach((v,i)=>add(i,j));
      for(const [a,b,d] of ears)idx.push(k+a,k+(j?d:b),k+(j?b:d));
    }
    shape.forEach((v,i)=>{
      const n=(i+1)%shape.length;
      for(let j=0;j<3;j++){
        const k=xyz.length/3;
        add(i,j);add(i,j+1);add(n,j+1);add(n,j);
        idx.push(k,k+1,k+2,k,k+2,k+3);
      }
    });
    geo[key(name)]=surfaceGeometry(xyz,uv,idx);
  }
  const halfArm=[[.24,0],[.38,.038],[.51,.121],[.575,.134],[.72,.14],
    [.826,.194],[.911,.29],[.93,.36],[.93,.42],[.557,.42],[.529,.39],[.23,.39]];
  relief('Arm',halfArm.concat(halfArm.slice().reverse().map(([x,y])=>[-x,y])),0,.239,.945);
  relief('Dou',[[-.178,0],[.178,0],[.25,.126],[.25,.212],[.206,.235],
    [-.206,.235],[-.25,.212],[-.25,.126]],0,.153,.928);
  relief('Knee',[[0,-1.082],[.339,-1.082],[.435,-1.027],[.514,-.825],
    [.582,-.716],[.702,-.633],[.94,-.604],[1.044,-.561],[1.138,-.436],
    [1.223,-.366],[1.377,-.342],[1.718,-.336],[1.897,-.249],[1.96,-.13],
    [1.96,.025],[0,.025]],.646,-.33,.968);
  relief('Feather',[[.134,-.885],[.267,-.898],[.43,-.65],[.606,-.507],
    [.764,-.463],[.96,-.423],[1.064,-.323],[1.123,-.203],[1.716,-.203],
    [1.774,-.131],[.969,-.131],[.94,-.234],[.833,-.313],[.632,-.344],
    [.446,-.444],[.305,-.601]],.694,-.316,.961);
  relief('Clasp',[[0,-.22],[.136,-.082],[.227,0],[.136,.082],[0,.22],
    [-.136,.082],[-.227,0],[-.136,-.082]],0,0,.808);
  relief('Return',[[0,0],[.42,0],[.42,.183],[.219,.183],[.219,.102],
    [.257,.102],[.257,.144],[.377,.144],[.377,.04],[.043,.04],[.043,.315],
    [.151,.315],[.151,.249],[.194,.249],[.194,.356],[0,.356]],.18,.153,.981);

  // Straight members stop short of the end grain on the cross ties. Two
  // pairs of transverse arms carry the compression rail above each lintel.
  function stringer(side,a,b,porch){
    const x=side*p.half,z=(a+b)/2,span=b-a,base=porch?11.72:20.37;
    const top=porch?low:high,h=porch?1.314:1,depth=span-1.6;
    const {at,lay}=courtBay(work,x,z,-side*turn);
    const y=base+.915;
    lay('rail',0,base+.397,0,depth,.794,1.204,c.oxide,m.lacquer);
    lay('rail',0,base+.824,0,depth+.062,.193,1.4,c.teak,m.oak);
    lay('rail',0,base+.118,0,depth-.037,.145,1.304,c.pine,m.polychrome);
    for(const face of sides){
      lay('rail',0,base+.26,face*.61,depth-.089,.047,.05,c.brass,m.inlay);
      lay('rail',0,base+.648,face*.611,depth-.068,.125,.11,0x405e60,m.polychrome);
      lay('rail',0,base+.675,face*.667,depth-.095,.023,.021,c.ochre,m.burnished);
    }
    const cap=y+.845*h;
    lay('rail',0,(top+cap+.027)/2,0,depth+.019,top-cap+.027,1.431,redwood,m.oak);
    lay('rail',0,cap+.103,0,depth+.1,.217,1.552,c.red,m.lacquer);
    lay('rail',0,top-.134,0,depth+.018,.16,1.634,c.pine,m.polychrome);
    lay('rail',0,cap+.27,.719,depth,.03,.046,c.brass,m.inlay);
    const seats=span<8?[0]:[-depth*.36,0,depth*.36];
    for(const u of seats){
      lay(key('Dou'),u,y,0,1.291,h,.771,c.umber,m.sandal);
      lay(key('Arm'),u,y+.215*h,0,1,h,.55,paint,m.lacquer);
      lay('stile',u,y+.532*h,0,.348,.646*h,.987,c.teak,m.oak);
      for(const dir of sides){
        lay(key('Dou'),u+dir*.736,y+.625*h,0,.794,h,.468,c.pine,m.polychrome);
        put(key('Arm'),...at(u+dir*.736,y+.564*h,0),.824,.692*h,.266,c.oxide,m.lacquer);
        lay('plate',u+dir*.736,y+.813*h,0,.455,.079*h,1.324,c.brass,m.bronze);
      }
      lay(key('Clasp'),u,y+.539*h,.492,.623,.715*h,.06,c.brass,m.burnished);
      lay(key('Clasp'),u,y+.539*h,.529,.374,.447*h,.033,c.patina,m.celadon);
    }
    for(const dir of sides){
      const angle=-dir*turn;
      const bay=courtBay(work,x,dir>0?a+.818:b-.818,angle);
      bay.lay(key('Knee'),0,base,0,1,1,.588,c.pine,m.polychrome);
      bay.lay('rail',.985,base-.024,0,2.104,.094,.72,redwood,m.oak);
      for(const face of sides){
        bay.lay(key('Feather'),0,base,face*.293,1,1,.039,0x6a8381,m.celadon);
        bay.lay('rail',1.329,base-.089,face*.287,1.141,.03,.037,c.brass,m.inlay);
      }
    }
  }

  // A solid lime backing closes the step between the two ceiling levels.
  // The shallow glazed lights sit above the sill, inside the rebate, so the
  // backs of the low roofs cannot show through them at a grazing angle.
  function clerestory(x,z,yaw,w,end){
    const {lay}=courtBay(work,x,z,yaw);
    const base=low-(end ? .011 : .02),h=high-base;
    lay('box',0,base+h/2,0,w,h,.216,end?0xb4b0a7:ash,m.plaster);
    lay('rail',0,base+.199,.187,w-.029,.417,.409,redwood,m.lacquer);
    lay('rail',0,base+.411,.199,w-.046,.067,.486,c.pine,m.polychrome);
    lay('rail',0,base+.462,.194,w-.061,.052,.333,c.brass,m.bronze);
    const width=w-1.771,mid=18.806;
    for(const dir of sides){
      const u=dir*(width*.5+.074);
      lay('stile',u,17.886,.142,.222,4.939,.279,c.teak,m.sandal);
      lay('stile',u,17.89,.284,.037,4.858,.02,c.brass,m.inlay);
      lay('rail',0,mid+dir*.867,.166,width+.404,.192,.343,c.oxide,m.oak);
      lay('rail',0,mid+dir*.731,.179,width+.027,.09,.204,c.ink,m.ebony);
      lay('rail',0,mid+dir*.949,.322,width+.376,.027,.039,c.ochre,m.burnished);
    }
    const leaves=Math.max(2,Math.round(width/2.63)),step=width/leaves;
    lay('box',0,mid,.117,width,1.445,.029,end?0x53636a:0x687d80,m.glass);
    for(let i=0;i<leaves;i++){
      const u=-width/2+(i+.5)*step;
      if(i)lay('stile',u-.5*step,mid,.205,.117,1.513,.153,c.pine,m.polychrome);
      for(let j=-3;j<=3;j++){
        const inner=Math.abs(j)===1;
        lay('box',u+j*step/8,mid,.168,.044,inner ? .801 : 1.425,.087,c.umber,m.oak);
      }
      for(const dir of sides){
        lay('box',u,mid+dir*.382,.21,step-.088,.046,.048,paint,m.lacquer);
        lay('plate',u,mid+dir*.534,.175,.226,.226,.117,c.brass,m.bronze,PI/4);
        lay('plate',u,mid+dir*.534,.228,.135,.135,.033,c.patina,m.celadon,PI/4);
      }
    }
    lay('rail',0,end?20.204:20.217,.206,w-.044,.327,.377,c.pine,m.polychrome);
    lay('rail',0,end?20.023:20.036,.19,w-.036,.069,.471,c.umber,m.ebony);
  }
  for(const s of sides){
    for(let i=0;i<p.window.length-1;i++){
      const a=p.window[i],b=p.window[i+1],porch=b===p.porch;
      stringer(s,a,b,porch);
      if(!porch)clerestory(s*(edge-.105),(a+b)/2,-s*turn,b-a,false);
    }
    // Short posts above the low portal, and the returns into the north wall.
    for(const [z,d] of [[p.sideEnd+.552,.95],[endZ-.552,.944]]){
      const y=(high+low)/2;
      put('stile',s*p.half,y+.009,z,1.462,high-low+.018,d,c.oxide,m.lacquer);
      put('stile',s*11.52,y,z,.237,high-low-.173,d+.084,c.pine,m.polychrome);
      put('stile',s*11.392,y,z,.037,high-low-.421,.061,c.brass,m.inlay);
      for(const top of [low+.199,high-.266]){
        put('plate',s*p.half,top,z,1.754,.416,d+.119,c.teak,m.sandal);
        put('plate',s*p.half,top+.128,z,1.831,.056,d+.142,c.brass,m.bronze);
      }
    }
  }
  clerestory(0,endZ-.11,PI,2*(edge-.215),true);
  put('rail',0,21.413,endZ-.414,24.487,2.214,.703,c.oxide,m.lacquer);
  for(const y of [20.497,22.406]){
    put('rail',0,y,endZ-.463,24.286,.321,.92,c.teak,m.oak);
    put('rail',0,y+.031,endZ-.934,24.19,.079,.047,c.brass,m.burnished);
  }
  for(const x of [-7.08,0,7.08]){
    put('stile',x,18.614,endZ-.466,.417,7.412,.685,paint,m.lacquer);
    put('plate',x,20.121,endZ-.584,.73,.347,.603,c.pine,m.polychrome);
    put(key('Clasp'),x,20.096,endZ-.884,1.155,.689,.077,c.ochre,m.burnished,PI);
  }

  // The bronze ferrule at each end of the paired silks starts inside the
  // existing spindle clip. It carries a turned shaft into a forked wooden shoe.
  const entry=p.entry,rodZ=entry.z-.059;
  const clip=entry.high-.136+.189+.423/2;
  for(const s of sides){
    const left=entry.inside-.102,right=entry.inside+entry.width*2+entry.gap+.102;
    const midpoint=s*(left+right)/2;
    put('rail',midpoint,low-.276,rodZ,right-left+1.348,.586,.531,c.oxide,m.oak);
    put('rail',midpoint,low-.562,rodZ,right-left+1.212,.118,.637,c.pine,m.polychrome);
    for(const u of [left,right]){
      const x=s*u;
      put('pole',x,(clip+low-.588)/2,rodZ,.111,low-.518-clip,.111,c.bronze,m.bronze);
      put('cap',x,clip+.073,rodZ,.246,.217,.246,c.ochre,m.burnished);
      for(const y of [clip+.171,clip+.237,low-1.053,low-.988]){
        put('pole',x,y,rodZ,.184,.042,.184,c.leaf,m.gilt);
      }
      put('bead',x,clip+.413,rodZ,.251,.357,.251,c.patina,m.celadon);
      put('stile',x,low-.854,rodZ,.283,.337,.282,c.teak,m.sandal);
      put(key('Arm'),x,low-.917,rodZ,1.06,.756,.237,c.red,m.lacquer);
      put(key('Clasp'),x,low-.81,rodZ-.147,.582,.737,.049,c.ochre,m.burnished,PI);
    }
  }

  // Cast in the plane of the carving, then turn the embossed face down.
  const casting=name=>courtCasting({...work,put:(...args)=>put(...args,0,turn)},key(name));
  const blossom=casting('Petal');
  blossom.leaf([[0,.087,.015,.04,.031],[-.045,.21,.069,.081,.052],
    [-.064,.377,.115,.121,.076],[-.051,.526,.1,.132,.052],
    [.006,.631,.076,.101,.038],[.053,.717,.038,.045,.02],
    [.069,.822,.012,.008,.008]],c.brass,m.bronze,[[.05,.014,c.leaf,m.gilt]],2);
  blossom.leaf([[.03,.184,.023,.022,.02],[.147,.32,.053,.047,.03],
    [.231,.422,.046,.039,.025],[.244,.513,.018,.012,.014]],
    c.patina,m.polychrome,[],2);
  function rosette(x,y,z,r,lit){
    put('plate',x,y-.024,z,r*1.847,.085,r*1.847,c.umber,m.sandal,PI/4);
    put(key('Oct'),x,y-.06,z,r*2.206,1,r*2.206,c.pine,m.polychrome,PI/8);
    put(key('OctWire'),x,y-.148,z,r*1.996,1,r*1.996,c.ochre,m.burnished,PI/8);
    put('pole',x,y-.079,z,1.825*r,.061,1.825*r,lit?0xda9861:redwood,lit?m.amber:m.lacquer);
    for(let i=0;i<8;i++)blossom.finish(x,y-.11,z,i*PI/4,r);
    put('cap',x,y-.147,z,.51*r,.147,.51*r,c.ochre,m.burnished);
    put('bead',x,y-.223,z,.259*r,.088,.259*r,c.patina,m.celadon);
  }
  function coffer(x,y,z,w,d,carved=false){
    const l=w-.207,t=d-.204;
    put(key('Rebate'),x,y,z,l,1,t,paint,m.lacquer);
    put(key('Thread'),x,y-.168,z,l*.987,1,t*.987,0x96673f,m.bronze);
    put(key('Mould'),x,y,z,l*.866,1,t*.866,0x692c25,m.sandal);
    put(key('Thread'),x,y-.051,z,l*.835,1,t*.835,c.brass,m.inlay);
    const step=l*.81/5;
    for(let i=-2;i<=2;i++){
      const tone=[redwood,0x5b2826,0x5e2a27,0x5f2927,0x592826][i+2];
      put('box',x+step*i,y-.006,z,step-.012,.031,t*.81,tone,m.oak);
    }
    if(carved){
      const size=Math.min(l,t);
      for(const a of [0,turn,PI,3*turn]){
        const v=cos(a)-sin(a),u=cos(a)+sin(a);
        put(key('Return'),x-u*.382*l,y-.028,z-v*.382*t,1.162,1.162,.029,
          c.ochre,m.inlay,a,0,turn);
      }
      rosette(x,y-.018,z,size*.278,false);
    }
  }

  // The axis is deliberately much narrower than a ceiling square. Only a
  // few diamonds have a warm backing. The others are timber and bronze.
  function spine(y,a,b,centre,lit){
    const d=b-a,z=(a+b)/2;
    put('rail',0,y-.078,z,d-.042,.211,2.053,c.teak,m.oak,turn);
    for(const s of sides){
      put('rail',s*.959,y-.167,z,d,.211,.152,c.umber,m.sandal,turn);
      put('rail',s*.911,y-.265,z,d-.064,.049,.043,c.ochre,m.burnished,turn);
      put('rail',s*.823,y-.186,z,d-.061,.028,.021,c.brass,m.inlay,turn);
      for(const t of [.181,.337,.398]){
        put('rail',0,y-.192,s>0?b-t:a+t,1.756,.047,t===.337 ? .065 : .031,
          t===.337?c.brass:paint,t===.337?m.bronze:m.lacquer);
      }
    }
    if(centre===null)return;
    put(key('Diamond'),0,y-.178,centre,1.63,1.26,2.583,c.brass,m.burnished);
    put(key('Diamond'),0,y-.203,centre,1.271,1,1.996,c.ink,m.ebony);
    rosette(0,y-.198,centre,.475,lit);
  }

  const mid=p.lantern.z,north=mid-4.925,south=mid+4.925,half=3.69,narrow=8.41;
  function boards(x1,x2,z1,z2,y){
    put('box',(x1+x2)/2,y+.178,(z1+z2)/2,x2-x1,.356,z2-z1,shadow,m.oak);
  }
  boards(-edge,edge,p.sideEnd,endZ,high);
  boards(-edge,edge,breakZ,p.porch,low);
  boards(-narrow,narrow,p.back,north,high);
  boards(-narrow,narrow,south,p.sideEnd,high);
  for(const s of sides){
    boards(s>0?half:-narrow,s>0?narrow:-half,north,south,high);
    for(const [x,w,a,b,n] of [[5.101,6.158,p.back+.235,north-.476,1],[6.201,3.718,north,south,2],
      [4.579,6.903,south+.453,p.sideEnd-.169,1]]){
      const step=(b-a)/n;
      for(let j=0;j<n;j++)coffer(s*x,high,a+(j+.5)*step,w,step);
    }
    put('rail',s*8.224,high-.112,(p.back+p.sideEnd)/2,p.sideEnd-p.back-.081,.302,.338,c.teak,m.oak,turn);
  }
  put('rail',0,high-.082,p.back+.148,narrow*2-.061,.24,.292,paint,m.lacquer);
  spine(high,south+.452,p.sideEnd-.238,-15.217,true);
  put('rail',0,high-.17,p.sideEnd+.008,22.991,.423,.556,c.oxide,m.oak);
  for(let i=0;i<p.window.length-1;i++){
    const a=p.window[i],b=p.window[i+1],porch=b===p.porch;
    const y=porch?low:high,start=a+(i===0 ? .266 : .848),end=b-(i===4 ? .801 : .848);
    const extent=end-start,z=(start+end)/2,rows=porch?3:i===0?1:2,cols=porch?3:2;
    const first=1.124,last=11.428,w=(last-first)/cols,d=extent/rows;
    for(const s of sides){
      for(let k=0;k<=cols;k++){
        const x=s*(first+k*w),major=k===0||k===cols;
        put('rail',x,y-.126,z,extent+.062,major ? .351 : .306,.248,c.oxide,m.lacquer,turn);
        put('rail',x,y-.273,z,extent+.022,.089,.161,redwood,m.sandal,turn);
      }
      for(let j=0;j<rows;j++){
        const v=start+(j+.5)*d;
        if(j)put('rail',s*(first+last)/2,y-.103,start+j*d,last-first,.269,.213,c.oxide,m.lacquer);
        for(let k=0;k<cols;k++){
          const carved=k===cols-1&&(porch?j===1:i===2&&j===0);
          coffer(s*(first+(k+.5)*w),y,v,w,d,carved);
        }
      }
    }
    spine(y,start,end,i===1?-1.139:i===0?null:z,i===1||i===3);
  }

  // Open, splayed skylight. There is no sheet, luminous or otherwise,
  // across the aperture. The central eight-sided grille is held by the
  // four arrises, leaving the oblique shaft to the throne unobstructed.
  frame('Well',square,[[1.108,.008],[1.108,-.161],[1.089,-.224],
    [1.052,-.224],[1.033,-.307],[1.006,-.332],[.982,-.332],[.965,-.282],
    [.957,-.121],[.957,.188],[1.012,1.121],[1.012,1.302],
    [1.089,1.302],[1.089,1.102],[1.037,.316],[1.037,.008]]);
  frame('Grille',octagon,[[1,.054],[1,-.027],[.995,-.04],[.978,-.04],
    [.973,-.027],[.973,.054]]);
  put(key('Well'),0,high,mid,2*half,1,south-north,paint,m.lacquer);
  put(key('Thread'),0,high-.217,mid,2.184*half,1.7,(south-north)*1.092,c.brass,m.bronze);
  put(key('Thread'),0,high-.329,mid,2.013*half,1.22,(south-north)*1.0065,c.leaf,m.gilt);
  put(key('Thread'),0,high-.328,mid,1.986*half,1.03,(south-north)*.993,c.pine,m.polychrome);
  const grate=high+1.092;
  put(key('Grille'),0,grate,mid,7.648,1,10.104,c.teak,m.sandal);
  put(key('OctWire'),0,grate-.034,mid,7.637,1,10.075,c.ochre,m.burnished);
  const vine=casting('Scroll');
  vine.pair([[.052,.013,0,.053,.041],[.253,.134,.024,.065,.047],
    [.531,.275,.047,.075,.051],[.766,.317,.055,.049,.043],
    [.909,.274,.056,.031,.033],[.953,.162,.062,.025,.024],
    [.884,.095,.075,.026,.023],[.794,.127,.077,.022,.018],
    [.8,.189,.073,.011,.014]],c.ochre,m.burnished,[],3);
  vine.pair([[.199,.116,.047,.023,.019],[.294,.317,.087,.078,.049],
    [.441,.468,.092,.098,.058],[.665,.568,.054,.037,.031],
    [.72,.684,.037,.009,.009]],c.patina,m.polychrome,[[0,.013,c.leaf]],3);
  for(const s of sides){
    for(const dir of sides){
      const x=s*2.694,z=mid+dir*3.556;
      put('rail',x,grate+.023,z+dir*.721,1.535,.122,.079,c.oxide,m.oak,turn);
      put('rail',x+s*.571,grate+.012,z,1.215,.13,.087,c.oxide,m.oak);
      put('plate',x,grate-.069,z,.258,.139,.258,c.brass,m.burnished,PI/4);
      put('bead',x,grate-.137,z,.149,.134,.149,c.patina,m.celadon);
    }
    const a=s>0?PI:0;
    vine.finish(0,grate-.034,mid+s*4.977,a,1.284);
    vine.finish(s*3.724,grate-.038,mid,-s*turn,1.39);
    for(const j of [-1,1]){
      vine.finish(s*3.625,high-.244,mid+j*2.698,-s*turn,1.219);
    }
  }
}
