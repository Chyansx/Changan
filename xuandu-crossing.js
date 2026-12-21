// All three pieces stay in hill coordinates. Timber is measured across the
// bridge, the risers down the slope and the pagoda up from its rock seat.
function xuanduCrossing(a){
  const {T,geo,mat,surfaceGeometry,sides}=a;
  const {PI,cos,sin,abs,min,max,round}=Math;
  const hill=xuanduPlan.hill,{bridge,beacon}=hill,paint=xuanduPaint;
  const span=courtBay(a,bridge.x,bridge.z,bridge.yaw);
  const steps=courtBay(a,0,hill.stair,0);
  const shrine=courtBay(a,beacon.x,beacon.z,-.137);
  const tau=PI*2,half=bridge.w*.5,end=bridge.d*.5;
  const timber=xuanduRandom(715),stone=xuanduRandom(882);
  const batches=new Map();
  function finishFor(bay,color,kind){
    const name='xtFord'+(bay===span?'Timber':bay===steps?'Stair':'Tower')+kind+'_'+color.toString(16);
    if(!batches.has(name))batches.set(name,{bay,color,kind,xyz:[],uv:[],index:[]});
    return batches.get(name);
  }

  // Section vertices run clockwise looking back along the stack. The two
  // ends of a riven slab use matching top and bottom samples, so even its
  // deep end checks and chipped corners retain a solid, closed edge.
  function solid(batch,rows,kerfs){
    const {xyz,uv,index}=batch,n=rows[0].length,start=xyz.length/3;
    for(const row of rows){
      const first=xyz.length/3;
      for(const [x,y,z,u=x+.43*z,v=z-.79*y] of row){
        const i=xyz.length/3,j=i+1===first+n?first:i+1;
        xyz.push(x,y,z);uv.push(u,v);
        if(first>start)index.push(i-n,i,j,i-n,j,j-n);
      }
      // Opposite walls of a split have distinct normals at the root.
      if(kerfs?.includes(row)){
        for(const [x,y,z,u,v] of row){xyz.push(x,y,z);uv.push(u,v)}
      }
    }
    const last=xyz.length/3-n;
    for(const k of [0,rows.length-1]){
      const base=k?last:start;
      const face=(i,j,l)=>k?index.push(i,l,j):index.push(i,j,l);
      if(kerfs){
        for(let j=0;j<n/2-1;j++){
          const i=base+j,l=base+n-1-j;
          face(i,i+1,l-1);face(i,l-1,l);
        }
      }else{
        const centre=xyz.length/3;
        let x=0,y=0,z=0;
        for(const q of rows[k]){x+=q[0];y+=q[1];z+=q[2]}
        xyz.push(x/n,y/n,z/n);uv.push(x/n,z/n);
        for(let j=0;j<n;j++)face(centre,base+j,base+(j+1)%n);
      }
    }
  }

  // A pair of split ends is cut into the stock before bevelling. The
  // shoulder is left broad on fieldstone and only lightly planed on oak.
  function riven(batch,left,right,back,depth,top,base,seed,rock=false){
    const random=rock?stone:timber,n=rock?max(7,round((right-left)*8)):13;
    const p=.249+.158*random(),q=.595+.15*random();
    const kerf=rock?.043:.014,bevel=rock?.018:.008;
    const cut1=rock?.013+.027*random():.024+.128*random();
    const cut2=rock?.009+.02*random():.013+.074*random();
    const stations=[0,.037,.119,p-kerf,p,p+kerf,.5,q-kerf,q,q+kerf,.887,.966,1];
    const crown=(x,t)=>{
      const edge=abs(2*t-1);
      const wear=rock?min(1,max(0,(abs(x)-.62)*1.84)+edge**6):1;
      const grain=sin(x*4.8+seed)+.46*sin(10.2*x-2.4*t+seed)+.71*cos(6*t+seed);
      return top+wear*(rock?.0047:.0019)*grain;
    };
    const rows=stations.map(t=>{
      const endWear=rock?.014:.008;
      const l=left+endWear*(1+cos(13*t+seed))+(t===p?cut1:0);
      const r=right-endWear*(1+sin(17*t-seed))-(t===q?cut2:0);
      const high=[],low=[];
      for(let i=-1;i<=n+1;i++){
        const side=i<0||i>n;
        const x=side?(i<0?l:r):l+bevel+(r-l-bevel*2)*i/n;
        const grain=sin(6.8*x+seed)+.55*sin(15*x-2*t+seed);
        const chip=rock?.014*(.5+.5*cos(22*x+seed))**6:0;
        const lip=t===0||t===1?1:t<.05||t>.96?.21:0;
        const offset=rock?(.013+.006*grain+chip):(.003+.0017*grain);
        const flush=rock&&back===0&&t===0;
        const z=flush?0:back+depth*t+offset*(1-2*t);
        const shoulder=side?bevel:0;
        const roundOff=flush?0:lip*(bevel*(1.12+.39*grain)+chip);
        const y=crown(x,t)-shoulder-roundOff;
        const bottom=base+shoulder+.58*roundOff;
        high.push([x,y,z,x,seed+t*depth]);
        low.push([x,bottom,z,x,seed-t*depth]);
      }
      return high.concat(low.reverse());
    });
    solid(batch,rows,[rows[stations.indexOf(p)],rows[stations.indexOf(q)]]);
    return {face:(x,t)=>[x,crown(x,t),back+depth*t],front:rows[rows.length-1].slice(1,n+2)};
  }

  // Small volumes sit partly inside the parent surface. The end grain,
  // plugs, lichen and stone flakes use the same irregular stepped outline.
  function boss(batch,[x,y,z],rx,rz,height,phase,segments=8){
    solid(batch,[[-.81,.77],[.12,1],[.87,.69]].map(([dy,r])=>
      Array.from({length:segments},(_,i)=>{
        const u=tau*i/segments,w=r*(1+.092*cos(3*u+phase));
        return [x+rx*w*cos(u),y+height*dy,z+rz*w*sin(u)];
      })));
  }

  const oak=[0x866b53,0x79614f,0x816650,0x90735a,0x765e49].map(c=>finishFor(span,c,mat.oak));
  const knot=finishFor(span,0x503d31,mat.inkwood),fibre=finishFor(span,0xa18060,mat.oak);
  const plug=finishFor(span,0x594233,mat.oak);
  const count=23,weight=Array.from({length:count},()=>.78+.47*timber());
  const unit=bridge.d/weight.reduce((sum,w)=>sum+w,0);
  let d=-end;
  for(let i=0;i<count;i++){
    const pitch=weight[i]*unit,gap=.013+.012*timber();
    const z=d+(i?gap*.5:0),depth=pitch-(i?gap*.5:0)-(i===count-1?0:gap*.5);
    const hue=oak[Math.floor(timber()*oak.length)];
    const {face}=riven(hue,-half+.026*timber(),half-.024*timber(),
      z,depth,bridge.height,.073,i*1.331);
    d+=pitch;
    for(const side of sides){
      const x=side*(1.154+.037*timber());
      boss(plug,face(x,.452+.11*timber()),.02,.019,.007,i);
    }
    // The fibres spread on either side of a knot and taper back to the
    // direction of the grain. Shorter cuts leave the walking lane worn.
    const heart=(timber()-.5)*1.92,t0=.32+.34*timber(),hasKnot=timber()<.41;
    if(hasKnot)boss(knot,face(heart,t0),.043+.019*timber(),.017,.0044,i,11);
    for(let j=0;j<5;j++){
      const k=j%2?1:-1,split=j<2&&hasKnot;
      const length=split?.67:.19+.71*timber();
      const centre=split?heart:(timber()-.5)*(2.54-length);
      const row=split?t0+k*.046:.16+.68*timber(),width=.0019+.0045*timber();
      const grain=[];
      for(let m=0;m<=8;m++){
        const f=m/8,x=centre+length*(f-.5);
        const bend=split?k*.062*Math.exp(-((x-heart)**2)/.011):0;
        const [u,y,v]=face(x,row+bend+.014*sin(x*9+i+j)+.005*cos(x*27+j));
        const w=width*(.06+.94*sin(PI*f)**.59);
        grain.push([[u,y-.005,v],[u,y-.001,v+w],[u,y+.0016,v],[u,y-.001,v-w]]);
      }
      solid(j===3?fibre:knot,grain);
    }
  }


  // Stringers bear on five transverse sleepers. Each head is pinned from
  // above, then the standing end is wrapped just over the through-tenon.
  geo.xtFordGirder=chamferedBlock(T,.047,.052,.0025);
  geo.xtFordKey=chamferedBlock(T,.026,.074,.079);
  for(const x of [-1.18,-.39,.39,1.18]){
    span.lay('xtFordGirder',x,-.029,0,.181,.218,bridge.d-.061,0x503c32,mat.inkwood);
  }
  const piles=finishFor(span,0x624835,mat.inkwood);
  const cord=finishFor(span,0x9b805d,mat.matting);
  const square=(rx,rz,b)=>[[-rx+b,-rz],[rx-b,-rz],[rx,b-rz],[rx,rz-b],
    [rx-b,rz],[b-rx,rz],[-rx,rz-b],[-rx,b-rz]];
  function lash(x,z,w,d,h){
    const rows=[],r=.0108,rounding=.017;
    for(let i=0;i<=48;i++){
      const corner=Math.floor(i/4)%4;
      const angle=(corner+i%4/3)*PI/2;
      const turn=i/16,offset=rounding+r*.69;
      const X=x+(corner===0||corner===3?1:-1)*(w-rounding)+offset*cos(angle);
      const Z=z+(corner<2?1:-1)*(d-rounding)+offset*sin(angle);
      const Y=h+turn*.0234+.0026*sin(turn*tau+.3);
      rows.push(Array.from({length:7},(_,j)=>{
        const u=tau*j/7,rib=r*(1+.061*cos(u*3-i*1.5));
        return [X+cos(angle)*rib*sin(u),Y+rib*cos(u),Z+sin(angle)*rib*sin(u),turn,j/7];
      }));
    }
    solid(cord,rows);
    // Take the binding down through the turns, around the bight, then tuck
    // it back against the front face instead of leaving an open tube end.
    const path=new T.CatmullRomCurve3([
      [.068,.069,.002],[.038,.081,.016],[.012,.059,.028],[-.011,.008,.028],
      [-.036,-.009,.011],[-.053,.014,.017],[-.032,.041,.043],[.014,.021,.056],
      [.054,-.013,.022],[.071,-.012,-.004]
    ].map(([u,v,l])=>new T.Vector3(x+u,h+v,z+d+l)));
    const n=27,{normals,binormals}=path.computeFrenetFrames(n,false);
    const loop=[];
    for(let i=0;i<=n;i++){
      const p=path.getPointAt(i/n);
      loop.push(Array.from({length:6},(_,j)=>{
        const q=j*tau/6;
        return p.clone().addScaledVector(normals[i],r*cos(q))
          .addScaledVector(binormals[i],-r*sin(q)).toArray();
      }));
    }
    solid(cord,loop);
  }
  for(const [row,z] of [-end+.28,-1.61,.091,1.672,end-.271].entries()){
    a.put('xtFordGirder',...span.at(0,-.215,z),.225,.173,3.752,paint.soot,mat.inkwood,bridge.yaw+PI/2);
    for(const side of sides){
      const x=side*1.655,w=.109+.008*timber(),d=.112+.014*timber();
      const head=(side<0?[.612,.626,.51,.594,.677]:[.558,.593,.528,.612,.665])[row];
      const lean=side*(row===0?.058:.006+.023*timber());
      const pile=[[-.93,1.03],[-.378,1.014],[.148,1],[.43,1],
        [head-.033,.989],[head-.009,.935],[head,.852]].map(([y,r],i)=>
        square(r*w,r*d,.017).map(([u,v],j)=>{
          const tilt=max(0,y-.43)/(head-.43),wear=i>3?.004*sin(4*j+row)+u*.061:0;
          return [x+u+lean*tilt,y+wear,z+v+.013*tilt,u+v,y];
        }));
      solid(piles,pile);
      span.lay('xtFordKey',side*1.588,.235,z,.567,.116,.133,paint.wood,mat.oak);
      span.lay('xtFordKey',side*1.818,.24,z,.049,.204,.084,0x927253,mat.oak,side*.074);
      lash(x,z,w,d,.311+.009*timber());
    }
  }


  const rise=hill.platform/10,run=hill.run/10,rim=hill.width*.5;
  const cuts=[[-.57],[.426],[],[-.918,.543],[],[.187],[-.702],[],[-.332,.903],[.641]];
  const rock=[0x717872,0x827f72,0x7d827a,0x898979,0x777a70].map(c=>finishFor(steps,c,mat.ashlar));
  const lichen=finishFor(steps,0x52644a,mat.moss),shadow=finishFor(steps,0x505854,mat.rock);
  // A continuous stepped bed takes the load, with a shallow setback in
  // the face. The ten surfaces retain exactly the survey rise and going.
  const bed=new T.Shape(),joint=i=>.039+.006*sin(i*1.27)-i*run;
  bed.moveTo(0,-.112);
  for(let i=0;i<10;i++){
    const y=(10-i)*rise-.139;
    bed.lineTo(i?joint(i):0,y);
    bed.lineTo(joint(i+1),y);
  }
  bed.lineTo(joint(10),-.112);
  bed.closePath();
  const bedWidth=hill.width-.126;
  geo.xtFordBed=new T.ExtrudeGeometry(bed,{depth:bedWidth,bevelEnabled:false})
    .rotateY(PI*.5).translate(-bedWidth*.5,0,0);
  steps.lay('xtFordBed',0,0,0,1,1,1,0x51564e,mat.rock);

  for(let i=0;i<10;i++){
    const edges=[-rim,...cuts[i],rim],y=(10-i)*rise;
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],back=i?i*run-.021:0;
      const {face,front}=riven(rock[(i*3+j)%rock.length],l,r,back,
        (i+1)*run-back,y,y-.154,i*2.18+j*6.1,true);
      // Off-axis chisel scars follow the actual battered face. Their
      // depth is measured from the two ends of the fractured edge.
      for(let m=1;m<front.length-2;m++){
        if(stone()>.56)continue;
        const [x0,y0,z0]=front[m],[x1,y1,z1]=front[m+1];
        const drop=.009+.043*stone(),slope=.012*stone();
        const stroke=[];
        for(const t of [.06,.39,.68,.94]){
          const x=x0+t*(x1-x0),v=y0+t*(y1-y0)-drop-t*slope,z=z0+t*(z1-z0);
          const w=.0009+.005*sin(t*PI);
          stroke.push([[x,v-w,z-.004],[x,v,z+.0023],[x,v+w,z-.004]]);
        }
        solid(shadow,stroke);
      }
      // Lichen gathers at the sheltered back of the outer pieces.
      for(const side of sides){
        if((side<0?j!==1:j!==edges.length-1)||stone()<.29)continue;
        const x=side*(rim-.142-.081*stone()),t=.172+.16*stone();
        for(let k=0;k<6;k++){
          const u=x+side*(stone()-.5)*.117,v=t+.14*stone();
          const w=.016+.033*stone();
          boss(lichen,face(u,v),w,w*.57,.012+.009*stone(),i+k,7);
        }
      }
    }
  }


  // Flat riven flags beside the stairs. The natural shelf underneath
  // shows through the wide joints and the breaks in the outer courses.
  const flag=xuanduRandom(9113);
  for(let i=0;i<9;i++){
    const z=5.953-i*1.169,pitch=1.145-.036*flag();
    let left=4.009+.48*flag();
    for(let j=0;j<3;j++){
      const right=j===2?9.155-.36*flag():left+1.294+.671*flag();
      const top=hill.platform+.028+.019*flag();
      if((j===1||flag()>.218)&&right-left>.49){
        const face=riven(rock[Math.floor(flag()*rock.length)],left,right,z-pitch,pitch,
          top,top-.12,flag()*6.28,true).face;
        if(flag()<.61)for(let k=0;k<8;k++){
          const x=left+.051+.54*flag(),d=.017+.04*flag();
          boss(lichen,face(x,.053+.136*flag()),d,d*.638,.014,i+k);
        }
      }
      left=right+.013+.038*flag();
    }
  }

  // Eight faces give the little stone pagoda a continuous return around
  // the back. Rise is the lift at the hip, ribs the fluting of the seat.
  const granite=finishFor(shrine,0x868575,mat.ashlar);
  const slate=finishFor(shrine,0x666e69,mat.ashlar);
  const sill=finishFor(shrine,0x999585,mat.ashlar);
  const core=finishFor(shrine,0x525c58,mat.rock);
  const regular=n=>Array.from({length:n},(_,i)=>i/n);
  function octagon(samples,point){
    const row=[];
    for(let k=0;k<8;k++){
      const angle=k*PI/4;
      for(const t of samples){
        const [y,r]=point(t,k),u=r*cos(PI/8),v=r*(2*t-1)*sin(PI/8);
        row.push([cos(angle)*u-sin(angle)*v,y,sin(angle)*u+cos(angle)*v,(k+t)/8,y]);
      }
    }
    return row;
  }
  function course(batch,y,profile,n=6){
    const samples=regular(n);
    solid(batch,profile.map(([h,r,lift=0,ribs=0])=>
      octagon(samples,(t,k)=>{
        const hip=abs(2*t-1)**3.2,wear=.0024*cos((t+k)*PI*2.75+h*4);
        return [y+h+lift*hip,r+ribs*(.5-.5*cos(2*tau*t))+wear];
      })));
  }
  const foot=beacon.top;
  course(core,foot,[[-foot-.106,.613],[-.33,.601],[-.201,.612],[-.082,.691],[.003,.683]],3);
  course(sill,foot,[[0,.714],[.037,.804],[.105,.803],[.137,.77],[.169,.587],[.196,.568]]);
  course(slate,foot,[[.192,.533],[.217,.561],[.249,.539],[.274,.438],
    [.303,.398],[.365,.39],[.392,.465],[.443,.511],[.466,.519]]);
  course(granite,foot,[[.463,.489],[.481,.557],[.513,.551],[.539,.52,0,.014],
    [.571,.465,0,.03],[.606,.376,0,.012],[.633,.343]],10);

  let base=foot+.628;
  for(const [tier,level] of [2.376,3.031,3.645].entries()){
    // A shallow arch is cut into the shaft itself, in from the reveal.
    // The side jambs close over the opening even on the narrow top tier.
    const r=.298-.029*tier,h=level-base+.014;
    const profile=[[0,.29,0],[.071,.29,0],[.121,.29,.009],[.16,.276,.046],
      [.526,.276,.046],[.651,.253,.046],[.753,.195,.045],[.81,.116,.039],
      [.84,.059,.025],[.863,.04,.004],[.916,.04,0],[1,.04,0]];
    solid(slate,profile.map(([f,w,depth])=>{
      const samples=[0,.5-w-.054,.5-w,.5-w*.74,.5,.5+w*.74,.5+w,.5+w+.054];
      return octagon(samples,t=>{
        const side=abs(t-.5);
        const cut=side>w+.001?0:side>w*.84?.15:1;
        return [base+h*f,r*(1-.066*f)-cut*depth];
      });
    }));
    course(granite,base,[[-.003,r+.013],[.012,r+.036],[.029,r+.035],[.052,r+.004]]);
    const size=1-tier*.083;
    course(sill,level,[[0,.296],[.029,.32],[.034,.362],[.066,.412],[.08,.491,.012],
      [.099,.571,.047],[.108,.588,.054],[.14,.591,.054],[.156,.569,.05],
      [.167,.494,.038],[.187,.409,.028],[.222,.332,.019],[.266,.272,.007],[.283,.254]]
      .map(([y,width,lift])=>[y,width*size,lift]),8);
    course(granite,level,[[.28,.246*size],[.291,.307*size],[.322,.302*size],[.336,.263*size]]);
    base=level+.331;
  }
  course(sill,base,[[0,.178],[.017,.206],[.043,.201],[.056,.153,0,.01],
    [.089,.128,0,.016],[.127,.086],[.143,.079],[.151,.122],[.172,.119],[.179,.076],
    [.204,.07],[.211,.092],[.229,.088],[.237,.056],[.254,.048],[.282,.076],
    [.31,.077],[.331,.064],[.366,.033],[.414,.007]],6);

  for(const [name,{bay,color,kind,xyz,uv,index}] of batches){
    geo[name]=surfaceGeometry(xyz,uv,index);
    bay.lay(name,0,0,0,1,1,1,color,kind);
  }
}
