// The main vessels have continuous spun shoulders. The gallery below the
// eaves uses straight spans, with a separate rising hip above each post.
const stillBays=16;
function stillSlope(u,t){
  const a=u*Math.PI/stillBays,k=Math.abs(u)**5;
  const r=.373+.806*t+.022*k*t;
  return [r*Math.sin(a),.213*(1-t)**1.78+.042*k*t*t,r*Math.cos(a)];
}

function distilleryForms(T,geo,patch,lathe){
  const {PI,sin,cos}=Math;
  // Radii are in units of the girth, elevations in units of the shoulder.
  lathe('washStill',[[0,.079],[.726,.079],[.774,.11],[.766,.193],[.789,.238],
    [.807,.25],[.811,.273],[.767,.295],[.741,.462],[.753,.489],
    [.79,.51],[.819,.526],[.828,.553],[.828,.762],[.819,.789],[.795,.803],
    [.803,.834],[.873,.881],[.982,.96],[1.012,1.01],[1.009,1.033],
    [.962,1.063],[.899,1.072],[.896,1.183],[.781,1.224],[0,1.224]],
    [0,2,6,8,12,13,15,19,22,25],[0,2,6,8,10,12,13,15,16,18,19,21,22,23,25],64,[44,192],[16,32]);
  lathe('condenser',[[.002,0],[.993,0],[.998,.094],[.961,.142],[.894,.173],
    [.876,.231],[.932,.293],[.949,.369],[.923,.489],[.847,.612],
    [.679,.729],[.511,.821],[.477,.883],[.491,.932],[.526,.957],[.517,1],[0,1]],
    [0,1,2,5,7,10,13,15,16],[0,1,2,4,5,6,7,8,9,10,11,13,14,15,16],64,[31,133],[16,32]);
  lathe('caskHoop',[[.935,-.489],[.984,-.489],[1,-.314],[.996,-.122],
    [.992,.319],[.979,.487],[.926,.487],[.935,-.489]],
    [0,2,4,6,7],[0,1,2,4,5,6,7],64,[101,336],[32,64]);
  lathe('quayRing',[[.778,-.5],[1,-.5],[.998,.5],[.778,.5],[.778,-.5]],
    [0,1,2,3,4],[0,1,2,3,4],64,[24,106],[16,32]);
  geo.furnace=new T.CylinderGeometry(.5,.5,1,64);
  geo.pipeEnd=new T.CylinderGeometry(.5,.5,1,16);
  const tiles=8;
  patch('stillLining',12,7,(u,t)=>[...stillSlope(2*u-1,t),u,t]);
  patch('stillTiles',tiles*5,11,(u,t)=>{
    const s=u*tiles,[x,y,z]=stillSlope(2*u-1,t);
    const wave=cos(2*PI*s);
    return [x,y+.0019+.0021*wave+.0024*Math.max(0,wave),z,s,t*16];
  });
  // At a distance retain the lifted corners and a peak and trough per
  // course. All levels read the same positions and use the same tile UVs.
  function courses(columns,rows){
    const strip=[],index=[];
    for(let i=0;i<tiles;i++)for(const u of columns)strip.push(i*5+u);
    strip.push(5*tiles);
    for(let j=1;j<rows.length;j++)for(let i=1;i<strip.length;i++){
      const row=rows[j-1]*(5*tiles+1),next=rows[j]*(5*tiles+1);
      const a=row+strip[i-1],b=next+strip[i-1],c=next+strip[i],e=row+strip[i];
      index.push(a,b,c,a,c,e);
    }
    return index;
  }
  geo.stillTiles.userData.profiles=[
    [89,courses([0],[0,1,3,6,8,11])],[324,courses([0,2],[0,1,2,4,6,8,11])]];
  // A folded bronze lip follows the cut of the curved eave.
  patch('stillFrieze',24,5,(u,t)=>{
    const [x,y,z]=stillSlope(2*u-1,1);
    const [w,h]=[[.989,.001],[1.002,.002],[1.008,-.006],[1.004,-.011],[1.002,-.018],[.979,-.019]][Math.round(t*5)];
    return [x*w,y+h,z*w,u,t];
  });
  // The strap stands off the shell by its folded edge. It spans the
  // rebated shoulder, leaving a thinner polished strip on the crown.
  patch('vatRib',6,7,(u,t)=>{
    const k=u-.5,[R,y]=[[.813,.784],[.847,.831],[.907,.882],[1.009,.956],
      [1.039,1.006],[1.031,1.045],[1.06,1.056],[1.079,1.066]][Math.round(t*7)];
    return [k*(.048+.052*t**4),y,R+.015*(1-4*k*k),u,t];
  });
  // The vent emerges from the crown and runs back down to the collector.
  const pipe=(name,points,r,steps=25,n=10)=>geo[name]=new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),steps,r,n);
  pipe('vapourNeck',[[0,.884,.173],[0,1.111,.411],[0,1.209,.722],
    [0,1.147,.982],[0,.927,1.136],[0,.613,1.099],[0,.418,.878]],.067);
  pipe('conduitBend',Array.from({length:9},(_,j)=>{
    const t=j*PI/16;
    return [sin(t),1-cos(t),0];
  }),.357,12,16);
  // The scroll below a pressure dial turns back on itself.
  pipe('gaugeScroll',[[0,0,0],[.478,-.324,.034],[.977,-.445,.057],
    [1.303,-.226,.052],[1.291,.059,.042],[1.071,.137,.024],[1.035,-.034,.019]],.062,18);
}

// Keep all four bases and the low profile of the north-west vessel. The
// freight curve crosses just above it. Each gallery looks into the basin.
function buildDistillery(work,stock,stills){
  const {PI,cos,sin}=Math,turn=PI/2,step=2*PI/stillBays;
  const {sides,wood,brass,stone,slate}=work;
  const {frame,lamp,bracket}=stock;
  const dark=0x202133,brown=0x492425,red=0x832b20,gilt=0xcb8640,copper=0x94502b,
    green=0x26565b,aged=0x663523,night=0x1f3945,blue=0x364954,amber=0xffb859,
    milk=0xffdea0,stoneware=0x7a6860;

  for(const [id,[x,z,h,r]] of stills.entries()){
    const bearing=Math.atan2(-458-x,149-z);
    const eave=h*1.217;
    const patina=id%2?0x36706b:0x233e4b;
    const body=[0x9f5d34,0xb66b3f,0x92542e,0x734231][id];
    const drum=(d,y,R,H,c,m=brass)=>d.put('furnace',x,y,z,2*R,H,2*R,c,m);
    const band=(d,y,R,H,c,m=brass)=>d.put('caskHoop',x,y,z,R,H,R,c,m);
    const floor=(d,y,R,H,c,m=wood)=>d.put('quayRing',x,y,z,R,H,R,c,m);
    function roof(d,y,R,H,c,trim){
      for(let j=0;j<stillBays;j++){
        const a=bearing+step*j;
        if(!trim){
          d.put('stillLining',x,y,z,R,H,R,night,3,a);
          continue;
        }
        d.put('stillTiles',x,y,z,R,H,R,c,18,a);
        d.put('stillFrieze',x,y,z,R,H,R,gilt,brass,a);
        const p=frame(x,z,a+step/2);
        for(let i=0;i<5;i++){
          const [u,v,w]=stillSlope(1,i/5),[U,V,W]=stillSlope(1,(i+1)/5);
          d.beam(...p(0,y+(v+.004)*H,R*Math.hypot(u,w)),
            ...p(0,y+(V+.004)*H,R*Math.hypot(U,W)),.017*R,green,brass);
        }
        const tip=p(0,y+.052*H,1.193*R);
        d.put('finial',...tip,.041*R,.105*R,.041*R,gilt,brass);
        const n=R>6?8:4;
        for(let k=0;k<n;k++){
          const [u,v,w]=stillSlope((2*k+1)/n-1,1);
          const P=frame(x,z,a),D=R>6?.201:.11;
          d.put('tileCap',...P(u*R,y+(v-.003)*H,w*R+.112),D,.171,D,k%2?green:aged,brass,a,0,turn);
        }
      }
    }
    function neck(d,detail){
      const high=id===2,stack=id===1||id===3;
      const bottom=1.393*h,rate=id===0?.715:high?1.17:1;
      const W=(high?.494:stack?.459:.413)*r,H=h*rate;
      const u=bottom+H*(stack?.037:.135);
      if(!detail){
        drum(d,bottom+.056*H,W*.913,.186*H,stack?aged:dark,stack?brass:wood);
        band(d,bottom+.028*H,W*1.083,.391,gilt);
        if(stack){
          d.put('condenser',x,u,z,W,H*.239,W,id===1?0xb9713b:0x438483,33,bearing);
          drum(d,u+.267*H,W*.368,.063*H,night);
          band(d,u+.288*H,W*.426,.284,gilt);
          if(id===3)roof(d,u+.29*H,W*.55,H*.26,blue,false);
        }else{
          drum(d,u-.041*H,W*.942,.077*H,milk,2);
          roof(d,u,W,H*.523,blue,false);
          drum(d,u+.098*H,W*.393,.052*H,patina);
          band(d,u+.123*H,W*.431,.293,gilt);
          d.put('finial',x,u+.173*H,z,W*.324,.089*H,W*.324,gilt,brass);
        }
        return;
      }
      band(d,bottom+.009*H,W*1.081,.217,copper);
      if(stack){
        for(const [v,k] of [[.089,.987],[.136,.982],[.216,.598],[.25,.533],[.303,.49]])
          band(d,u+v*H,W*k,.187,v===.136?dark:gilt);
        for(let j=0;j<(id===1?4:2);j++){
          const a=bearing+j*(id===1?turn:PI),p=frame(x,z,a);
          d.put('vapourNeck',x,u,z,W,H*.239,W,copper,brass,a);
          d.put('collar',...p(0,u+.191*H,1.135*W),W*.209,H*.042,W*.209,gilt,brass,a);
          d.put('socket',...p(0,u+.247*H,.354*W),W*.236,H*.052,W*.236,green,brass,a,0,1.133);
        }
        if(id===3)roof(d,u+.29*H,W*.55,H*.26,blue,true);
        else{
          drum(d,u+.297*H,W*.35,.14,dark);
          d.put('petalDisc',x,u+.305*H,z,W*.659,W*.659,1,night,12,bearing,0,-turn);
        }
      }else{
        roof(d,u,W,H*.523,blue,true);
        band(d,u-.086*H,W*.975,.174,green);
        for(let j=0;j<stillBays;j++){
          const a=bearing+j*step,p=frame(x,z,a);
          d.put('filet',...p(0,u-.042*H,W*.975),.164,H*.102,.286,red,wood,a);
          d.beam(...p(0,u-.057*H,W*.94),...p(0,u-.008*H,W*1.143),.142,gilt,brass);
        }
      }
    }
    const plinth=r+1.906;
    drum(work,1,plinth,2,slate,stone);
    drum(work,2.066,plinth+.135,.368,stoneware,16);
    work.put('washStill',x,0,z,r,h,r,body,33,bearing);
    floor(work,h*.266,r*.963,.368,dark);
    floor(work,h*.471,r*.971,.386,brown);
    band(work,h*.804,r*.876,.517,dark,wood);
    floor(work,h*1.053,r*1.113,.435,brown);
    band(work,h*1.209,r*1.097,.489,dark,wood);
    roof(work,eave,r,h,night,false);
    neck(work,false);
    // Lit strips keep the stacked silhouette visible from the map.
    drum(work,h*.368,r*.772,h*.144,amber,2);
    drum(work,h*1.129,r*.934,h*.135,amber,2);

    work.near(x,z,d=>{
      const {put,beam}=d;
      roof(d,eave,r,h,id===1?0x274953:blue,true);
      neck(d,true);
      for(const [v,k,H,c] of [[.243,.864,.243,copper],[.267,.97,.137,gilt],
        [.289,.858,.141,aged],[.446,.857,.198,green],[.47,.975,.152,gilt],
        [.486,.912,.164,green],[.521,.815,.223,aged],[.54,.842,.153,gilt],
        [.765,.842,.146,gilt],[.783,.855,.176,copper],[.806,.884,.204,green],
        [.822,.866,.098,gilt],[1.016,1.018,.248,aged],[1.042,1.111,.13,copper],
        [1.06,1.121,.136,gilt],[1.192,1.041,.194,red],[1.211,1.133,.151,gilt]]){
        band(d,h*v,r*k,H,c);
      }
      for(const [y,R,H,c,m] of [[.309,plinth+.143,.338,night,stone],
        [1.732,plinth+.101,.148,dark,stone],[1.871,plinth+.225,.164,copper,brass],
        [2.242,plinth+.161,.108,brown,wood]])band(d,y,R,H,c,m);
      // Inlaid friezes wrap the collar, following the real circumference.
      put('boilerBand',x,h*.806,z,r*1.764,.328,r*1.764,night,13,bearing);
      put('boilerBand',x,h*1.052,z,r*2.235,.297,r*2.235,green,8,bearing);
      for(let j=0;j<stillBays;j++){
        const a=bearing+j*step,p=frame(x,z,a),b=a+step/2,q=frame(x,z,b);
        const post=(y,R,w,H,c,m=wood)=>put('filet',...q(0,y,R),w,H,w,c,m,b);
        const across=(y,R,w,H,l,c,m=wood)=>put('box',...p(0,y,R),w,H,l,c,m,a);
        const chase=(y,R,w,H,c,m)=>put('brocade',...p(0,y,R),w,H,1,c,m,a);
        const rail=(y,R,l,c,m)=>beam(...q(0,y,R),...frame(x,z,b-step)(0,y,R),l,c,m);
        const center=h*.652;
        const width=r*.81*2*Math.tan(step/2);
        // Low stone feet, sloped struts and a drain just above the water.
        const ground=h*.267,foot=plinth-.299;
        post(1.124,foot,.836,2.222,slate,stone);
        post(1.833,foot,.921,.446,stoneware,stone);
        post(2.296,foot,.544,.447,aged,brass);
        beam(...q(0,2.297,foot),...q(0,ground-.089,r*.862),.344,brown,wood);
        post((2.31+ground)/2,.835*r,.278,Math.max(.56,ground-2.277),red);
        beam(...q(0,ground-.812,.831*r),...q(0,ground-.184,.952*r),.184,gilt,brass);
        if(h>18){
          const H=ground-2.856;
          across(2.379+H*.5,r*.791,width*.96,H,.194,brown);
          chase(2.379+H*.5,r*.791+.111,width*.89,H*.835,night,11);
        }
        // Straight sash windows are tangential to the round core. Set the
        // posts farther out at the bisector to catch the abutting frames.
        for(const [v,R,height,outer] of [[.367,.785,.164,.935],[1.13,.942,.128,1.096]]){
          const high=v>1,A=R*r,reach=outer*r;
          const span=2*A*Math.tan(step/2);
          const bottom=h*(v-height*.5),top=h*(v+height*.5);
          stock.lattice(d,...p(0,h*v,A),span-.192,h*height,a,high?milk:amber,
            (j+2*id+(high?0:1))%7!==1);
          post(h*v,A*1.024,.31,h*(height+.043),red);
          post(h*v,reach,.238,h*(height+.041),brown);
          for(const y of [bottom,top])post(y,reach,.369,.185,gilt,brass);
          rail(bottom+.286,reach,.134,red,wood);
          rail(bottom+.926,reach,.112,gilt,brass);
          for(let i=-2;i<=2;i++)
            d.box(...p(span*.19*i,bottom+.593,reach*cos(step/2)),.083,.698,.094,red,wood,a);
          beam(...q(0,top-.558,reach),...q(0,top+.132,reach+.519),.126,copper,brass);
          if(high){
            bracket(d,...q(0,eave-.12,1.035*r),b,.787);
            chase(top-.227,A+.214,span-.134,.334,green,8);
            if(j%2===0){
              across(top+.018,r*1.085,.177,.159,r*.287,red);
              const v=r*1.157;
              beam(...p(0,top,v),...p(0,top-.393,v),.061,aged,brass);
              lamp(d,...p(0,top-.923,v),.786,j%4?milk:amber);
            }
          }else if(j%4===2){
            const v=.942*r;
            across(top+.117,.892*r,.138,.146,r*.263,red);
            lamp(d,...p(0,top-.589,v),.77,0xff972f);
          }
        }
        put('vatRib',x,0,z,r,h,r,patina,brass,b);
        put('vatRib',x,0,z,r*.38,h,r*1.012,gilt,brass,b);
        post(center,r*.829,.159,h*.275,aged,brass);
        post(center,r*.841,.076,h*.248,gilt,brass);
        for(const v of [.557,.754,.805,1.014]){
          const R=r*(v>1?1.058:v>.79?.898:.849);
          put('bead',...q(0,v*h,R),.22,.215,.168,gilt,brass,b);
        }
        if(j>1&&j<stillBays-1&&j%2){
          const v=r*.835;
          across(center,v,.484,h*.164,.209,night,brass);
          chase(center,v+.118,.389,h*.153,green,13);
          for(const k of sides)
            put('tileCap',...p(0,center+k*.078*h,v+.148),.355,.177,.355,gilt,brass,a,0,turn);
        }
        // A shallow scroll console anchors each raised eave to the barrel.
        beam(...q(0,.953*h,r*1.02),...q(0,1.044*h,r*1.096),.232,brown,wood);
        put('tileCap',...q(0,h*1.035,1.112*r),.449,.242,.449,aged,brass,b,0,turn);
        put('petalDisc',...q(0,h*1.035,1.112*r+.137),.339,.339,1,night,7,b);
      }
      stillGauge(d,stock,x,z,h,r,bearing,id);
    });
  }
}

// Indexed enamel scale with a counterweighted hand on the readable arc.
function stillGauge(d,stock,x,z,h,r,a,id){
  const {put,beam,brass,sides}=d;
  const {PI,sin,cos}=Math,turn=PI/2,at=stock.frame(x,z,a);
  const R=Math.min(h*.127,2.414),v=r*.841,y=h*.652;
  const gilt=0xde9950,leaf=0xf1c374,red=0xc2401e,dark=0x1d2635,aged=0x794632,green=0x23515b;
  const p=(u,t,w)=>at(u*R,y+t*R,v+w*R);
  const disc=(w,D,L,c,shape='collar')=>put(shape,...p(0,0,w),D*R,L*R,D*R,c,brass,a,0,turn);
  const ring=(w,D,L,c)=>put('milled',...p(0,0,w),D*R,D*R,L*R,c,brass,a);
  for(const [w,D,L,c] of [[.018,2.211,.378,green],[.151,2.06,.24,aged],[.264,1.862,.155,dark]])
    disc(w,D,L,c,'furnace');
  ring(.167,2.243,1.82,gilt);
  ring(.274,2.056,2.571,aged);
  ring(.339,1.871,1.565,leaf);
  ring(.368,1.12,.971,gilt);
  put('petalDisc',...p(0,0,.352),1.071*R,1.071*R,1,dark,7,a);
  for(let i=-20;i<=20;i++){
    const t=i*.124,w=i%5?.014:.043,dy=i%5?.079:.201,l=.843-dy*.5;
    put('box',...p(l*sin(t),l*cos(t),.364),w*R,dy*R,.037,i<14?0xffce7d:0xff6237,1,a,-t);
  }
  for(let j=0;j<16;j++){
    const b=j*PI/8,s=sin(b),c=cos(b);
    put('octBase',...p(s*.994,c*.994,.303),.087*R,.11,.087*R,gilt,brass,a,0,turn);
    if(j%2===0)put('bead',...p(s*.994,c*.994,.342),.104,.117,.093,leaf,brass,a);
  }
  for(const k of sides){
    put('gaugeScroll',...p(k*.754,-.538,.086),R*.74,R*.74,R*.91,aged,brass,a+(k<0?PI:0));
    beam(...p(k*.699,-.61,.098),...p(k*1.412,-.87,-.33),.126,green,brass);
  }
  const t=[.769,-.311,.203,-1.124][id];
  const pointer=(l,w)=>p(l*sin(t),l*cos(t),w);
  beam(...pointer(-.343,.423),...pointer(.853,.423),.076*R,gilt,brass);
  put('finial',...pointer(.644,.473),.144*R,.503*R,.091*R,red,brass,a,-t);
  put('octBase',...pointer(-.267,.468),.228*R,.091*R,.228*R,aged,brass,a,0,turn);
  disc(.439,.338,.235,gilt,'socket');
  put('bead',...p(0,0,.551),.19*R,.19*R,.149*R,red,15,a);
}

// Handwheel on the outside of a cast saddle. The clearance between spokes
// stays open when the wheel silhouettes against the water.
function pipeWheel(d,at,u,y,a,s){
  const {put,beam,brass,sides}=d;
  const {PI,sin,cos}=Math,turn=PI/2;
  const red=0x9c3f28,copper=0x9a5629,black=0x292337,gilt=0xe9a355;
  const p=(x,h,v)=>at(u+x*s,y+h,v*s);
  const angle=a+(s<0?PI:0);
  for(const [D,r,H,c] of [[.81,.676,.394,copper],[.553,1.058,.69,black],
    [.68,1.353,.244,gilt],[.211,1.657,.62,copper],[.411,1.915,.238,gilt]]){
    put('collar',...p(0,0,r),D,H,D,c,brass,angle,0,turn);
  }
  put('lip',...p(0,0,1.914),1.523,1.523,1.982,red,brass,angle);
  for(let j=0;j<6;j++){
    const t=j*PI/3;
    beam(...p(0,0,1.926),...p(.694*sin(t),.694*cos(t),1.926),.077,copper,brass);
    put('bead',...p(.69*sin(t),.69*cos(t),1.979),.114,.114,.092,gilt,brass,angle);
  }
  for(const k of sides)put('milled',...p(0,0,1.913+k*.049),1.368,1.368,1.217,gilt,brass,angle);
  put('octBase',...p(0,0,2.067),.248,.127,.248,black,brass,angle,0,turn);
}
