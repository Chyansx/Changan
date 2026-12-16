// Clip individual cells before building the reveal. The facets are casting
// geometry. Only the paper behind the lattice transmits light to the hall.
function jingweiLattice(work,key,width,height){
  const pos=[],uv=[],faces=[],a=.302,b=.205;
  const hex=[[1,0],[.5,1],[-.5,1],[-1,0],[-.5,-1],[.5,-1]];
  function clip(poly,k,side,limit){
    const out=[];
    let A=poly.at(-1),d=A[k]*side-limit;
    for(const B of poly){
      const e=B[k]*side-limit;
      if(d*e<0){
        const t=d/(d-e);
        out.push([A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1])]);
      }
      if(e<=0)out.push(B);
      A=B;d=e;
    }
    return out;
  }
  const hw=width/2,hh=height/2;
  for(let i=-Math.ceil(hw/(1.5*a));i<=Math.ceil(hw/(1.5*a));i++){
    const x=i*1.5*a;
    for(let j=0;j<height/(2*b)+1;j++){
      const y=j*2*b+(i&1)*b-hh;
      if(Math.abs(y)>=hh+b-.016||Math.abs(x)>=hw+a-.016)continue;
      let rim=hex.map(([u,v])=>[x+a*u,y+b*v]);
      for(const s of [-1,1]){
        rim=clip(rim,0,s,hw);
        rim=clip(rim,1,s,hh);
      }
      const cx=rim.reduce((t,p)=>t+p[0],0)/rim.length;
      const cy=rim.reduce((t,p)=>t+p[1],0)/rim.length;
      const core=rim.map(([u,v])=>[.923*u+.077*cx,.923*v+.077*cy]);
      function strip(p,q,r,t,z,Z){
        const k=pos.length/3;
        pos.push(...p,z,...q,z,...r,Z,...t,Z);
        uv.push(...p,...q,...r,...t);
        faces.push(k,k+1,k+2,k,k+2,k+3);
      }
      for(let k=0;k<rim.length;k++){
        const n=(k+1)%rim.length;
        strip(rim[k],rim[n],core[n],core[k],.011,.006);
        strip(core[k],core[n],core[n],core[k],.006,-.049);
      }
    }
  }
  work.geo[key]=work.surfaceGeometry(pos,uv,faces);
}

function jingweiWalls(work){
  const {T,geo,mat,put,sides}=work;
  const {PI,ceil,round}=Math;
  const p=jingweiPlan,{steel,gilt,lacquer,plaster,stoneHall:stone}=mat;
  const oak=0x4c302b,beam=0x40252a,edge=0x693930,black=0x28232c,iron=0x312c34;
  const gold=0xb48249,dusk=0x89613f,bronze=0x855937;
  const centre=(p.front+p.back)/2,depth=p.front-p.back;
  const lower=2.61,upper=7.762;
  geo.jwMica=new T.PlaneGeometry();
  geo.jwFillet=chamferedBlock(T,.007,.036,.034);
  const bays=[
    [p.back,-15.521,3],[-15.521,-11.194,0],[-11.194,-5.478,0],
    [-5.478,-1.681,2],[-1.681,.284,-1],[.284,2.369,1],
    [2.369,7.838,0],[7.838,12.784,2],[12.784,16.939,0],[16.939,p.front,3]
  ];
  // The cut in each bay is repeated in its opposite. Only the mullions,
  // dividers and actual fillets shadow the sun. The paper has no opacity
  // sorting or screen-dependent mask.
  function window(bay,w,bottom,top,n,key,colour){
    const {lay}=bay,h=top-bottom,y=(bottom+top)*.5,pitch=w/n;
    if(!geo[key])jingweiLattice(work,key,pitch,h);
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*pitch;
      lay('jwMica',u,y,-.047,pitch+.001,h+.004,1,colour,mat.window);
      lay(key,u,y,0,1,1,1,0x684035,lacquer);
      if(i){
        lay('stile',u-pitch/2,y,.034,.094,h+.067,.167,oak,lacquer);
        lay('stile',u-pitch/2,y,.115,.041,h,.029,edge,lacquer);
      }
    }
    for(const s of sides){
      const v=y+s*h/2;
      lay('rail',0,v,.021,w+.107,.131,.253,beam,lacquer);
      lay('rail',0,v-s*.045,.134,w,.026,.057,dusk,gilt);
      lay('stile',s*w*.5,y,.023,.118,h+.032,.213,beam,lacquer);
      lay('stile',s*(w*.5-.036),y,.128,.021,h,.02,bronze,gilt);
    }
    lay('jwFillet',0,bottom-.126,.141,w+.264,.136,.448,oak,lacquer);
    lay('rail',0,bottom-.198,.126,w+.239,.031,.376,bronze,gilt);
  }

  // Octagonal bail pulls stand off the face on a pair of pierced lugs.
  // The grip is broadened where the fingertips catch it.
  const path=new T.Shape(),hole=new T.Path();
  for(let j=0;j<8;j++){
    const a=PI*(j+.5)/4,x=Math.sin(a),y=Math.cos(a);
    const op=j?'lineTo':'moveTo';
    path[op](x*.113,y*.124);
    hole[op](x*.092,y*(y>0?.104:.094)+.002);
  }
  path.closePath();hole.closePath();path.holes.push(hole);
  geo.jwBail=new T.ExtrudeGeometry(path,{depth:.014,bevelEnabled:false});
  geo.jwBail.rotateX(-.223);
  geo.jwDrawer=chamferedBlock(T,.014,.025,.077);
  function cabinet({lay},width,seed){
    const cols=round(width/.81),w=(width-.276)/cols,h=.597;
    lay('box',0,6.097,-.203,width,11.44,.466,0x514037,plaster);
    lay('box',0,3.54,.369,width-.098,4.981,.81,black,lacquer);
    for(const s of sides){
      lay('stile',s*(width/2-.117),3.765,.733,.127,5.095,.251,oak,lacquer);
      lay('stile',s*(width/2-.131),3.765,.864,.022,5.042,.024,dusk,gilt);
    }
    for(const [y,t,d,c,k]of [[1.168,.244,.954,iron,stone],[1.294,.037,.922,bronze,gilt],
      [5.519,.107,.949,beam,lacquer],[5.601,.062,1.003,dusk,gilt],
      [5.842,.431,.847,oak,lacquer],[6.083,.116,.991,beam,lacquer],[6.162,.059,1.011,bronze,gilt]]){
      lay('rail',0,y,d/2-.018,width-.076,t,d,c,k);
    }
    const colours=[0x493237,0x432f32,0x513636,0x472e30,0x3f302f];
    for(let i=0;i<cols;i++){
      const u=(i+.5-cols/2)*w;
      lay('plate',u,5.843,.832,w-.053,.293,.059,beam,lacquer);
      lay('plate',u,5.843,.862,w-.141,.233,.021,bronze,gilt);
      lay('plate',u,5.843,.875,w-.166,.205,.014,0x492b2c,lacquer);
      lay('plate',u,5.843,.889,.16,.177,.019,0xc3a068,mat.sheet);
      for(let j=0;j<7;j++){
        const y=1.309+h*(j+.5),n=i*11+j+seed;
        const d=.794+(n%29===5?.079:0);
        lay('jwDrawer',u,y,d,w-.017,h-.015,.198,colours[n%5],lacquer);
        lay('box',u,y+.062,d+.105,.141,.116,.021,0x6a4833,steel);
        for(const s of sides)lay('box',u+s*.044,y+.084,d+.127,.024,.059,.059,gold,gilt);
        lay('jwBail',u,y-.022,d+.158,1,1,1,n%3?gold:dusk,gilt);
      }
    }
  }

  for(const s of sides){
    const yaw=-s*PI/2,x=s*p.width;
    for(const [i,[z,Z,count]]of bays.entries()){
      const w=Z-z,bay=courtBay(work,x,(z+Z)/2,yaw),{lay}=bay;
      if(count>0){
        const bottom=i===0?2.387:lower;
        window(bay,w-.211,bottom,upper,count,'jwHoney'+i,s<0?0xffe6bc:0xb6bbb4);
        lay('box',0,bottom*.5-.059,-.181,w,bottom+.118,.458,0x6c4a3e,plaster);
        lay('box',0,(11.798+upper)*.5,-.181,w,11.798-upper,.458,0x634339,plaster);
        for(const y of [1.341,bottom-.341,upper+.161,9.244]){
          lay('rail',0,y,.09,w,.124,.23,oak,lacquer);
        }
        for(let j=0;j<count;j++){
          lay('plate',(j+.5-count/2)*(w-.219)/count,1.782,.044,(w-.219)/count-.128,.696,.106,oak,lacquer);
        }
      }else if(!count)cabinet(bay,w,7+i+2*s);
      else{
        lay('box',0,5.805,-.101,w,11.88,.623,0x523c3a,plaster);
        lay('plate',0,5.214,.186,w-.227,6.954,.317,0x473236,lacquer);
        for(const dir of sides){
          lay('stile',dir*.352,5.214,.364,.278,6.954,.123,beam,lacquer);
          lay('stile',dir*.352,5.214,.432,.031,6.783,.033,bronze,gilt);
        }
      }
      const pier=courtBay(work,x,z,yaw);
      pier.lay('stile',0,5.377,.19,.38,10.762,.631,beam,lacquer);
      pier.lay('rail',0,1.535,.203,.489,1.06,.762,iron,stone);
      for(const y of [2.07,8.084,8.847,9.144]){
        pier.lay('rail',0,y,.254,.449,.076,.749,bronze,gilt);
      }
      pier.lay('stile',0,5.473,.507,.064,6.709,.026,edge,lacquer);
    }
    const side=courtBay(work,x,centre,yaw);
    side.lay('rail',0,9.451,.38,depth,.453,.888,beam,lacquer);
    side.lay('rail',0,1.136,.207,depth,.27,.374,black,stone);

    // High cells above the last landing turn into the back wall.
    const span=p.width-p.side,X=s*(p.side+span/2);
    const wing=courtBay(work,X,p.back,0);
    window(wing,span-.273,1.469,8.417,2,'jwHoneyEnd',s<0?0xfff4dd:0xe9dbbc);
    wing.lay('box',0,.681,-.174,span,1.577,.462,iron,stone);
    wing.lay('box',0,10.114,-.174,span,3.419,.462,0x624838,plaster);
    wing.lay('rail',0,8.773,.102,span,.526,.47,beam,lacquer);
    for(const hand of sides)wing.lay('stile',hand*(span*.5-.08),5.79,.154,.274,11.599,.544,beam,lacquer);
  }
  // Soften the join between the dark screen and the plaster with narrow
  // raised returns. The low portion is hidden behind the head of the dais.
  put('box',0,5.733,p.back-.238,2*p.side+.041,12.049,.476,0x785349,plaster);
  for(const s of sides){
    const lay=courtBay(work,p.head,p.back,0).lay;
    for(const u of [2.471,4.476,6.467,7.91]){
      lay('stile',u*s,5.219,.008,.21,10.59,.231,0x50302c,lacquer);
      lay('stile',u*s,5.219,.114,.036,10.212,.049,bronze,gilt);
    }
    for(const u of [3.495,5.478,7.187]){
      lay('plate',s*u,4.014,.042,u>7?1.293:1.757,7.572,.143,0x8f6954,plaster);
    }
  }
  put('rail',0,9.331,p.back+.063,p.side*2,.377,.383,beam,lacquer);
}
