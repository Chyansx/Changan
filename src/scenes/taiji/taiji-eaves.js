// South hall. All four pitches end on the same pair of hips. The ridge
// is north of the centre of the plan, so its two runs differ by 1.04 m.
function* taijiEaves(work){
  const {put,mat:m,sides}=work;
  const {half,aisle,wall,porch}=taijiPlan,c=taijiPaint;
  const {PI,hypot,sin,cos,min,max,abs,round,atan2}=Math;
  const {key,steps,rect,circle,blank,sweep,mount}=taijiMouldings(work,'tjEave');
  const width=48.35,spine=50.18,front=61.16,rear=40.24;
  const ridge=33.41,hip=width-ridge,head=14.97,tower=36.349,corner=40.46;
  const pitchSouth=front-spine,pitchNorth=spine-rear;
  // The roof height is evaluated in plan, also for the timber beneath it.
  // This keeps the outgoing feet of the jacks in contact with the curved
  // fascia, and the clipped ridge tiles in contact with the hip rolls.
  function height(x,z){
    const d=z-spine,across=abs(d)/(d>0?pitchSouth:pitchNorth);
    const t=max(0,min(1-across,(width-abs(x))/hip));
    const lift=max(0,(abs(x)-32.11)/(width-32.11))**2.91;
    return 20.31+4.94*t*(.263+.737*t**1.367)+3.62*lift*(.29+.71*across**1.86);
  }
  const tileTip=circle(9);
  sweep('Penny',tileTip,[[.096,.093],[.061,.136],[-.086,.126]],
    ([z,r],x,y)=>[x*r,y*r,z]);
  mount('Penny');
  const drip=[[-.163,.086],[-.12,-.004],[0,-.153],[.12,-.004],[.163,.086],[0,.107]];
  sweep('Drip',drip,[.076,0],(z,x,y)=>[x*(1-z),y*(1-z),z]);
  mount('Drip');
  const spar=rect(.102,.132,.026);
  for(let side=0;side<4;side++){
    const angle=side*PI/2,{at,lay}=courtBay(work,0,spine,angle);
    const end=side%2!==0,reach=end?width:side===0?pitchSouth:pitchNorth;
    const left=end?(side===1?pitchSouth:pitchNorth):width;
    const right=end?(side===1?pitchNorth:pitchSouth):width;
    const length=left+right,rolls=round(length/.417);
    const run=u=>end?hip*max(0,1-abs(u)/(u>0?right:left)):
      reach*max(0,min(1,(width-abs(u))/hip));
    function locus(u,inset){
      const [x,,z]=at(u,0,reach-inset);
      return [x,height(x,z),z];
    }
    function edge(u,inset,dy){
      const [x,y,z]=locus(u,inset);
      return [x,y+dy,z];
    }
    // Constant pitch across the face. The last length of each roll is
    // shortened on the diagonal instead of being pinched to the ridge.
    function slope(name,tiles){
      const {xyz,uv,idx}=blank(name);
      const n=tiles?rolls*8:round(length/.51),rows=tiles?10:12;
      const tile=[-.021,-.012,.003,.077,.113,.077,.003,-.012];
      let prev;
      for(let i=0;i<=n;i++){
        const u=length*i/n-left,extent=run(u),column=[];
        const count=i===0||i===n?0:rows;
        for(let j=0;j<=count;j++){
          const d=extent*j/rows,a=xyz.length/3;
          xyz.push(...edge(u,d,tiles?tile[i%8]:-.199));
          uv.push(tiles?i/8:u,tiles?d/.381:d);column.push(a);
        }
        if(prev){
          for(let j=0;j<rows;j++){
            const a=prev[j]??prev[0],b=column[j]??column[0];
            const d=prev[j+1]??prev[0],e=column[j+1]??column[0];
            if(b!==e)idx.push(a,tiles?b:e,tiles?e:b);
            if(a!==d)idx.push(a,tiles?e:d,tiles?d:e);
          }
        }
        prev=column;
      }
    }
    slope('Barrels',true);slope('Boards',false);
    for(const [name,inset,dy,w,h,r] of [
      ['Fascia',.081,-.125,.103,.124,.025],
      ['Reed',.012,-.219,.048,.041,.013],
      ['Apron',.248,-.293,.166,.134,.022]
    ]){
      sweep(name,rect(w,h,r),steps(round(length/.62),t=>length*t-left),
        (u,d,y)=>edge(u,inset-d,dy+y));
    }
    for(let i=0;i<rolls;i++){
      const u=(i+.5)*length/rolls-left,[,y]=locus(u,0);
      lay(key('Penny'),u,y-.027,reach,1,1,1,i%3?0x354851:0x36434b,m.glaze);
      lay('shield',u,y-.027,reach+.094,.102,.107,.041,c.brass,m.bronze);
      if(i){
        const x=i*length/rolls-left,[,h]=locus(x,0);
        lay(key('Drip'),x,h-.092,reach-.006,1,1,1,0x293f47,m.glaze);
      }
    }
    const jacks=round(length/.551);
    for(let i=0;i<jacks;i++){
      const u=(i+.5)*length/jacks-left,far=min(7.86,run(u)+.092);
      // A hip rafter replaces the very last short jack at each corner.
      if(far<.49)continue;
      const list=steps(max(2,round(far/1.26)),t=>.112+(far-.112)*t);
      sweep(i%4?'Jacks':'Fly',spar,list,(inset,x,y)=>edge(u+x,inset,y-.315));
    }
    yield;
  }
  mount('Barrels',0x30414d,m.glaze);
  mount('Boards',0x52292b,m.sandal);
  mount('Fascia',c.ebony,m.ebony);
  mount('Reed',c.brass,m.burnished);
  mount('Apron',c.oxide,m.lacquer);
  mount('Jacks',0x813733,m.lacquer);mount('Fly',0x71322b,m.sandal);
  yield;

  // Drop the bearing of each corner timber below the jack seats. Its
  // matching turned capping covers the oblique cut on the glazed rolls.
  const hipParts=[
    ['Dragon',rect(.287,.286,.069),-.537,c.umber,m.sandal],
    ['Lip',rect(.195,.081,.034),-.814,c.oxide,m.lacquer],
    ['Roll',rect(.324,.183,.053),.115,c.pine,m.glaze],
    ['Gutter',rect(.212,.094,.051),.309,c.brass,m.bronze],
    ['Thread',rect(.134,.073,.038),.409,c.leaf,m.gilt]
  ];
  for(const s of sides)for(const e of sides){
    const dz=e>0?pitchSouth:-pitchNorth;
    const turn=atan2(s*hip,dz),stations=steps(27,t=>1-t);
    for(const [name,section,lift] of hipParts){
      sweep(name,section,stations,(t,u,y)=>{
        const x=s*(ridge+t*hip),z=spine+t*dz;
        return [x+cos(turn)*u,height(x,z)+lift+y,z-sin(turn)*u];
      });
    }
  }
  for(const [name,,,col,k] of hipParts)mount(name,col,k);
  const cap=height(0,spine);
  for(const [name,h,w,r,col,k] of [
    ['Crest',.147,.372,.214,c.pine,m.glaze],
    ['Crown',.384,.298,.092,c.ochre,m.burnished],
    ['RollTop',.512,.166,.072,c.leaf,m.gilt]
  ]){
    sweep(name,rect(w,r,r*.44),steps(44,t=>(t*2-1)*(ridge+.182)),
      (x,d,y)=>[x,height(min(ridge,abs(x)),spine)+h+y,spine+d]);
    mount(name,col,k);
  }

  // The lower tine springs out of the tiled saddle. A second, narrower
  // leaf opens above it, leaving a tapered opening visible from the stair.
  const wing=courtCasting(work,key('Pinion'));
  wing.leaf([[-5.46,-1.46,0,.112,.225],[-3.13,-1.066,0,.183,.319],
    [-1.03,-.203,0,.381,.36],[.16,.464,0,.359,.313],
    [2.28,1.866,0,.278,.238],[3.62,3.023,0,.143,.123],
    [5.218,4.713,0,.015,.017]],c.leaf,m.gilt,
    [[.387,.052,c.wire,m.burnished],[-.506,.049,c.brass,m.bronze]],4);
  wing.leaf([[-1.95,-.419,0,.159,.319],[.127,.316,0,.184,.314],
    [1.73,.955,0,.123,.214],[3.106,1.957,0,.102,.155],
    [4.215,3.126,0,.014,.026]],c.ochre,m.burnished,[],4);
  wing.leaf([[-5.5,-1.18,0,.114,.241],[-3.326,-.492,0,.163,.214],
    [-2.197,.377,0,.173,.172],[-1.514,1.36,0,.121,.121],
    [-.425,2.51,0,.015,.025]],c.leaf,m.gilt,[[0,.039,c.wire,m.burnished]],4);
  wing.leaf([[-3.077,-.697,0,.206,.143],[-2.331,-.651,0,.274,.26],
    [-1.768,-.286,0,.196,.231],[-1.633,.131,0,.156,.159],
    [-1.882,.478,0,.026,.057]],c.ochre,m.burnished,[],4);
  const horn=courtCasting(work,key('Horn'));
  horn.leaf([[-1.227,0,0,.075,.216],[-.438,.176,0,.264,.316],
    [.042,.622,0,.368,.324],[.116,1.263,0,.219,.211],
    [.395,1.731,0,.103,.126],[.992,2.104,0,.018,.022]],
    c.ochre,m.burnished,[[.333,.051,c.wire,m.gilt]],4);
  horn.leaf([[.102,.362,0,.215,.305],[.452,.781,0,.195,.311],
    [.793,.966,0,.123,.166],[1.138,1.011,0,.022,.035]],c.leaf,m.gilt,[],4);
  for(const s of sides){
    for(const e of sides){
      const z=e>0?front:rear;
      wing.finish(s*width,height(width,z),z,atan2(-.373*e,s));
    }
    horn.finish(s*ridge,cap+.391,spine,s<0?PI:0);
    // Two small standing shoes interrupt the long, otherwise bare centre.
    horn.finish(s*(half+.803),height(half,front-.563)+.076,front-.563,s>0?PI:0,.667);
  }

  // Two rectangular rings are set out from the hips. Each through purlin
  // is mitred in plan; its top runs just into the underside of the rafters.
  const out=.218;
  function perimeter(t){
    const x=width-hip*t,near=spine+pitchSouth*(1-t),far=spine-pitchNorth*(1-t);
    return [[-x,near],[x,near],[x,far],[-x,far]];
  }
  for(const t of [out,.376]){
    const path=perimeter(t);
    for(let i=0;i<4;i++){
      const [x,z]=path[i],[X,Z]=path[(i+1)%4];
      const length=hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length;
      const frame=steps(round(length/1.26),f=>f);
      for(const [name,w,h,drop] of [['Bearing',.319,.357,.776],['Foot',.213,.081,1.158]]){
        sweep(name,rect(w,h,.046),frame,(f,d,y)=>{
          const u=x+dx*f*length,v=z+dz*f*length,bias=d*(f*2-1);
          return [u-dz*d+dx*bias,height(u,v)-drop+y,v+dx*d+dz*bias];
        },true);
      }
    }
  }
  mount('Bearing',c.oxide,m.lacquer);mount('Foot',c.teak,m.sandal);
  yield;

  // The head wall closes the void above the porch ceiling. The painted
  // fascia sits behind the open intervals in the brackets. There is no
  // additional ceiling, floor or post across the entrance.
  function screen(x,z,yaw,length){
    const {at,lay}=courtBay(work,x,z,yaw);
    const top=u=>{
      const [X,,Z]=at(u,0,.203);
      return height(X,Z)-.157;
    };
    const section=[[-.516,0],[.208,0],[.208,1],[-.516,1]];
    sweep('Infill',section,steps(round(length/1.26),t=>(t-.5)*length),(u,d,v)=>
      at(u,head-.043+v*(top(u)-head+.043),d));
    for(const [y,h,d,tint,material] of [
      [15.086,.284,.445,c.teak,m.sandal],[15.247,.085,.401,c.ochre,m.bronze],
      [15.652,.718,.257,0x74312e,m.lacquer],[16.009,.124,.346,c.oxide,m.sandal],
      [17.042,.358,.366,c.red,m.lacquer],[17.269,.104,.337,c.brass,m.bronze],
      [18.441,.531,.315,c.oxide,m.lacquer],[19.561,.439,.363,c.teak,m.sandal]
    ])lay('rail',0,y,d*.5,length+.12,h,d+.224,tint,material);
  }
  screen(0,porch,0,2*corner+.41);
  for(const s of sides)screen(s*corner,(porch+42.14)/2,s*PI/2,porch-42.14+.593);
  screen(0,43.42,PI,2*corner+.614);
  mount('Infill',0x482729,m.ebony);

  // Cut the concave steps of the transverse gong and the pitched nose of
  // the longitudinal ang as full solids. Dimensions below use one tier as
  // the vertical unit, so different post positions share the same joinery.
  const arm=[[.267,0],[.421,.032],[.572,.105],[.65,.161],[.786,.181],
    [.907,.233],[.987,.306],[1,.385],[.984,.446],[.724,.446],
    [.66,.398],[.231,.398],[.166,.344]];
  const bow=arm.concat(arm.slice().reverse().map(([x,y])=>[-x,y]));
  sweep('Bow',bow,[[.5,.954],[.421,1],[-.421,1],[-.5,.954]],
    ([z,s],x,y)=>[x*s,(y-.22)*s+.22,z]);
  mount('Bow');
  // Local X points outward after a quarter turn.
  const talon=[[-.913,.406],[.143,.366],[.621,.292],[.991,.172],
    [1.223,.134],[1.317,.197],[1.318,.317],[1.217,.39],[1.174,.46],
    [1.127,.661],[.714,.661],[.652,.702],[-.913,.742]];
  sweep('Talon',talon,[.5,-.5],(z,x,y)=>[x,y,z]);
  mount('Talon');
  const foot=rect(.5,.5,.067);
  sweep('Dou',foot,[[0,.643],[.113,.66],[.63,1],[1,.973]],
    ([y,r],x,d)=>[x*r,y,d*r]);
  mount('Dou');
  yield;
  const pitchLine=perimeter(out)[1];
  function bracket(x,z,yaw,reach,spread){
    const {at,lay}=courtBay(work,x,z,yaw);
    const [X,,Z]=at(0,0,reach);
    const seat=height(X,Z)-1.21,root=15.516,step=(seat-root-.364)/4;
    const stride=reach/4;
    lay(key('Dou'),0,15.151,.027,1.339,.431,1.261,c.umber,m.oak);
    lay('plate',0,15.494,.052,1.42,.107,1.32,c.brass,m.bronze);
    for(let j=0;j<4;j++){
      const y=root+step*j,d=j*stride,a=(.982+j*.362)*spread;
      const tint=[c.vermilion,c.red,c.oxide,0x90372f][j];
      lay(key('Bow'),0,y,d,a,step,.482,tint,m.lacquer);
      for(const s of [-1,0,1]){
        const u=s*.82*a,scale=s?.894:1;
        const tint=s?c.teak:j===2?c.pine:c.oxide;
        const [U,H,D]=at(u,y+(s?.055:-.03)*step,d);
        put(key('Talon'),U,H,D,stride,step*scale,s?.319:.432,
          tint,s?m.sandal:m.polychrome,yaw-PI/2);
        lay(key('Dou'),u,y+step*.608,d+stride,.484,step*(s?.517:.442),.551,
          s?0x71322b:c.red,m.lacquer);
        lay('plate',u,y+step*.239,d+stride*1.315,s?.232:.332,.106,.042,c.brass,m.burnished);
        lay('shield',u,y+step*.234,d+stride*1.341,.081,.074,.034,c.ochre,m.gilt);
      }
    }
    lay('rail',0,seat-.146,reach,4.173*spread,.473,.497,c.red,m.lacquer);
    lay('rail',0,seat+.037,reach,4.32*spread,.077,.588,c.teak,m.oak);
  }
  for(const s of sides){
    for(const x of [half,aisle,wall,tower]){
      bracket(s*x,porch,0,pitchLine[1]-porch,x===wall?.809:1);
    }
    for(const z of [42.14,48.76,porch]){
      bracket(s*corner,z,s*PI/2,pitchLine[0]-corner,.853);
    }
  }

  // Solid outer cheeks. The plaster returns behind the last existing
  // jamb. The five compound posts in each wing bed on their own octagonal
  // stones. Neither the raised plaster nor a shoe crosses the stair line.
  const west=wall,outer=40.747,back=rear,face=55.826;
  const centreX=(west+outer)/2,centreZ=(face+back)/2;
  const shell=rect((outer-west)/2,(face-back)/2,.736);
  sweep('Wing',shell,[0,head-.146],(y,x,z)=>[x,y,z]);mount('Wing');
  for(const [name,rings] of [
    ['Pedestal',[[0,1.186],[.064,1.211],[.189,1.211],[.258,1.151],[.299,1.063]]],
    ['Socket',[[.265,1.064],[.332,1.132],[.41,1.132],[.442,1.051],
      [.713,1.051],[.747,1.073],[.799,1.073],[.84,.999]]],
    ['Shaft',[[.72,.943],[5.434,.918],[12.69,.874]]],
    ['Capital',[[0,.902],[.244,.961],[.303,1.05],[.449,1.05],
      [.563,.933],[1.098,.962],[1.276,1.124],[1.407,1.124]]]
  ]){
    const section=rect(1,1,.203);
    sweep(name,section,rings,([y,r],x,d)=>[x*r,y,d*r]);mount(name);
  }
  function pier(x,z){
    for(const [name,y,tint,material] of [
      ['Pedestal',0,0x928780,m.ashlar],['Socket',0,c.bronze,m.bronze],
      ['Shaft',0,c.red,m.lacquer],['Capital',12.314,c.oxide,m.sandal]
    ])put(key(name),x,y,z,1,1,1,tint,material);
    for(const [y,w,h,col,kind] of [
      [.397,2.185,.047,c.ochre,m.burnished],[.74,2.124,.045,c.brass,m.gilt],
      [12.613,2.058,.132,c.brass,m.bronze],[13.547,2.193,.168,c.ochre,m.gilt],
      [14.202,2.081,1.136,c.oxide,m.lacquer],[14.801,2.34,.33,c.teak,m.oak]
    ])put('plate',x,y,z,w,h,w,col,kind);
    for(const yaw of [0,Math.sign(x)*PI/2]){
      const {lay}=courtBay(work,x,z,yaw);
      for(const s of sides){
        lay('stile',s*.717,6.604,.821,.405,11.753,.348,c.oxide,m.sandal);
        lay('stile',s*.593,6.562,.995,.04,11.682,.045,c.brass,m.bronze);
        for(const y of [1.046,11.917]){
          lay('plate',s*.699,y,.871,.491,.173,.323,c.bronze,m.bronze);
          lay('shield',s*.68,y,1.033,.162,.126,.041,c.ochre,m.burnished);
        }
      }
      lay('plate',0,12.967,.969,.614,.614,.088,c.umber,m.sandal,PI/4);
      lay('shield',0,12.967,1.028,.721,.657,.172,c.ochre,m.burnished);
      lay('shield',0,12.967,1.104,.263,.236,.093,c.patina,m.celadon);
    }
  }
  function field(x,z,yaw,length){
    const {lay}=courtBay(work,x,z,yaw);
    const w=length-1.408;
    lay('stile',0,6.541,.055,w,10.827,.177,0x732f30,m.lacquer);
    const rail=(y,h,d,tint,k)=>lay('rail',0,y,d*.5,w+.16,h,d+.06,tint,k);
    rail(.294,.562,.284,0x706969,m.ashlar);
    rail(.97,.943,.208,c.umber,m.sandal);
    rail(1.448,.095,.244,c.brass,m.bronze);
    rail(11.614,.417,.235,c.oxide,m.sandal);
    rail(12.459,1.283,.162,c.pine,m.polychrome);
    rail(13.294,.441,.283,c.umber,m.oak);
    for(const s of sides){
      const u=s*(w/2-.543);
      lay('stile',u,6.497,.151,.093,9.58,.069,c.umber,m.sandal);
      lay('stile',u-s*.073,6.497,.158,.031,9.467,.032,c.ochre,m.burnished);
      for(const y of [1.787,11.174]){
        lay('plate',u,y,.173,.252,.252,.069,c.ochre,m.burnished,PI/4);
        lay('shield',u,y,.206,.158,.158,.071,c.patina,m.celadon);
      }
    }
    for(const y of [1.787,11.174])lay('rail',0,y,.178,w-1.069,.061,.057,c.brass,m.bronze);
    const count=round(w/.568);
    for(let i=1;i<count;i++){
      lay('stile',w*(i/count-.5),12.456,.197,.133,1.197,.088,c.oxide,m.lacquer);
    }
  }
  for(const s of sides){
    const base=31.109;
    put(key('Wing'),s*centreX,0,centreZ,1,1,1,0x61292d,m.plaster);
    put('rail',s*centreX,14.107,centreZ,outer-west,1.726,face-back,c.oxide,m.lacquer);
    put('rail',s*centreX,14.564,face+.196,outer-west,.152,.511,c.umber,m.sandal);
    for(const x of [base,tower,corner])pier(s*x,porch);
    for(const z of [42.14,48.76])pier(s*corner,z);
    for(const [a,b] of [[base,tower],[tower,corner]])field(s*(a+b)/2,face,0,b-a);
    for(const [a,b] of [[42.14,48.76],[48.76,porch]])field(s*outer,(a+b)/2,s*PI/2,b-a);
  }

  // Recessed plaque. The lettering plane is centred at (0,11.16,57.48)
  // facing south. Its clear dimensions are 2.40 x 4.86 m.
  const plaqueY=11.16,plaqueZ=57.48;
  put('plate',0,plaqueY,57.29,3.14,5.6,.38,0x632026,m.lacquer);
  yield;
  put('panel',0,plaqueY,plaqueZ+.012,2.4,4.86,1,0xc59b56,m.inscription);
  const corners=[[1,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
  const path=[];
  for(let i=0;i<4;i++){
    const [x,y]=corners[i],[X,Y]=corners[i+1];
    for(const f of [0,.013,.987])path.push([x+(X-x)*f,y+(Y-y)*f]);
  }
  path.push(corners[4]);
  function frame(name,section,tint,kind){
    sweep(name,section,path,([x,y],offset,z)=>[x*(1.2+offset),
      plaqueY+y*(2.43+offset),plaqueZ+z],true);
    mount(name,tint,kind);
  }
  frame('Rim',[[.003,-.062],[.356,-.062],[.363,.022],[.339,.125],[.32,.132],
    [.297,.118],[.286,.084],[.104,.084],[.065,.126],[.037,.123],[.003,.036]],
    c.ochre,m.burnished);
  frame('String',[[.027,.073],[.078,.095],[.068,.14],[.047,.149],[.032,.137]],c.wire,m.gilt);
  frame('Outer',[[.299,.106],[.354,.066],[.343,.149],[.322,.157],[.308,.143]],c.leaf,m.gilt);
  frame('Hollow',[[.102,.067],[.285,.067],[.269,.096],[.116,.096]],c.brass,m.bronze);
  const sprig=courtCasting(work,key('Spandrel'));
  sprig.pair([[.057,0,0,.009,.012],[.165,.038,0,.021,.017],[.284,.031,0,.029,.019],
    [.399,-.016,0,.017,.011],[.457,-.03,0,.006,.007]],c.leaf,m.inlay,[],3);
  sprig.pair([[.228,.002,0,.006,.009],[.318,-.042,0,.013,.017],
    [.401,-.041,0,.009,.009],[.51,.017,0,.005,.006]],c.ochre,m.burnished,[],3);
  for(const s of sides){
    for(const i of [-2,-1,0,1,2]){
      const x=s*1.393,y=plaqueY+i*.942;
      put('plate',x,y,57.582,.145,.145,.028,c.leaf,m.gilt,0,PI/4);
      put('shield',x,y,57.598,.084,.144,.069,c.verdigris,m.celadon);
    }
    for(const q of sides){
      const x=s*1.393,y=plaqueY+q*2.628;
      put('plate',x,y,57.599,.192,.192,.076,c.ochre,m.burnished,0,PI/4);
      put('shield',x,y,57.644,.152,.172,.074,c.patina,m.celadon);
      sprig.finish(s*.602,y,57.576);
    }
    const x=s*.937;
    put('stile',x,14.256,57.233,.178,1.213,.202,c.brass,m.bronze);
    put('rail',x,14.654,56.709,.314,.392,1.906,c.umber,m.sandal);
    put('plate',x,14.698,57.623,.316,.365,.148,c.ochre,m.burnished);
    put('shield',x,14.698,57.69,.128,.187,.047,c.leaf,m.gilt);
    put('plate',x,13.933,57.251,.344,.289,.389,c.brass,m.bronze);
  }
  // The headpiece sits on the crossbar. A pair of soldered ribs carries
  // the jade boss, with the two toes of the casting let into the suspension.
  put('rail',0,14.623,57.236,4.292,.404,.506,c.red,m.lacquer);
  put('rail',0,14.392,57.219,3.737,.124,.533,c.ochre,m.burnished);
  const crown=courtCasting(work,key('Pendant'));
  crown.pair([[.032,-.409,0,.041,.045],[.387,-.349,0,.094,.069],
    [.859,-.077,0,.093,.092],[1.22,.157,0,.069,.061],
    [1.736,.268,0,.032,.043],[1.976,.39,0,.009,.014]],
    c.ochre,m.burnished,[[-.36,.018,c.wire,m.gilt]],4);
  crown.pair([[.013,-.373,0,.072,.062],[.224,-.096,0,.137,.111],
    [.344,.182,0,.101,.079],[.691,.361,0,.034,.023],
    [1.001,.417,0,.008,.007]],c.leaf,m.gilt,[],4);
  crown.pair([[.394,-.16,0,.029,.039],[.656,.124,0,.059,.069],
    [.995,.163,0,.053,.041],[1.086,.096,0,.017,.039]],c.patina,m.celadon,[],4);
  crown.finish(0,14.549,57.507);
  put('plate',0,14.546,57.519,.517,.517,.171,c.brass,m.bronze,0,PI/4);
  put('shield',0,14.541,57.628,.512,.644,.144,c.jade,m.celadon);
}
