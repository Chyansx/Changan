/* The covered walk is a ring of timber bays. The southern bays open into
   a reading hall, the eastern ones end at the two springers of the bridge. */
function buildSeasonGallery(kit,roof){
  const {inner,outer,bays,deck,bridge:[bx,bz],span}=seasonPlan;
  const {put,box,beam,pole,joinery,turned,patch,roundBeam,line,halo,mat,brass,bronze,
    gold,dark,jade,tiles,sides}=kit;
  const {sin,cos,PI,abs}=Math,arc=2*PI/bays;
  const elm=0x906045,oak=0x623628,ebony=0x36242a,rust=0x94472f,blue=0x24405a;
  const {metal,board}=mat;
  const upper=6.401,roofY=10.86;
  const pt=(a,r,y,dx=0)=>[r*sin(a)+dx*cos(a),y,r*cos(a)-dx*sin(a)];
  const chord=(angle,r,h,w,d,c,k=0)=>box(...pt(angle,r*cos(arc/2),h),
    2*r*sin(arc/2)+.018,w,d,c,k,angle);
  const distance=([x,,z],[X,,Z])=>Math.hypot(X-x,Z-z);
  const along=(p,q,h,d,c,k=0)=>{
    const [x,y,z]=p,[X,,Z]=q;
    box((x+X)/2,y,(z+Z)/2,distance(p,q)+.007,h,d,c,k,Math.atan2(z-Z,X-x));
  };
  function ribbon(name,r0,r1,h,offset=0){
    patch(name,12,2,(u,v)=>{
      const r=r0+(r1-r0)*v;
      const [x,y,z]=pt((u-.5)*arc,r,h+v*offset);
      return [x,y,z,u*arc*r,v*(r1-r0)];
    });
  }
  // Bevelled bases, octagonal spandrel blocks and inset bands of copper.
  turned('walkFoot',[[.334,0],[.349,.027],[.352,.123],[.345,.152],[.316,.167],
    [.31,.194],[.289,.212],[.257,.23],[.263,.283],[.23,.291],[.23,.319],[.185,.33]],24);
  turned('postBand',[[.173,0],[.219,.024],[.216,.057],[.194,.081],[.193,.237],
    [.219,.261],[.219,.29],[.183,.304]],20);
  function upright(a,r,y,h,s=1){
    const [x,,z]=pt(a,r,y);
    const post=(name,level,k,c,w=s,H=s)=>put(name,x,y+level,z,w,H,w,c,k,a);
    post('walkFoot',0,mat.stone,0x807578);
    post('shaft',h/2,board,oak,.376*s,h);
    post('postBand',.321*s,metal,bronze);
    post('postBand',h-.709*s,metal,bronze);
    for(const dy of [.503*s,h-1.13*s,h-.997*s])pole(x,y+dy,z,.212*s,.031*s,brass,metal);
    for(let j=0;j<3;j++){
      const ly=y+h+(.163*j-.36)*s;
      const len=s*(.587+.315*j);
      for(const dir of [0,PI/2])box(x,ly,z,len,.164*s,.312*s,j===1?rust:oak,board,a+dir);
      for(const dir of sides){
        box(...pt(a,r+.414*s*dir,ly+.026),len*.652,.083*s,.117*s,j===2?brass:jade,j===2?metal:0,a);
      }
    }
  }
  // Scaled lanterns also mark the two landings. The fretwork sits a few
  // millimetres off the paper and casts a real shadow on the deck.
  function squareLamp(x,z,angle,s,y=deck){
    const at=(u,v,w)=>[x+s*(u*cos(angle)+w*sin(angle)),y+s*v,z+s*(-u*sin(angle)+w*cos(angle))];
    for(const [h,w,b,c,k] of [[.069,.7,.112,ebony,board],[.142,.632,.044,brass,metal],
      [.181,.551,.06,oak,board],[.537,.499,.669,0xffd489,mat.lightWell],
      [.886,.612,.071,ebony,board],[.95,.711,.052,bronze,metal],[1.004,.682,.064,oak,board]]){
      joinery(...at(0,h,0),s*w,s*b,s*w,c,k,angle);
    }
    for(const i of sides)for(const j of sides){
      joinery(...at(.261*i,.574,.261*j),.041*s,.85*s,.041*s,ebony,board,angle);
      roundBeam(at(.331*i,1.025,.331*j),at(.058*i,1.125,.058*j),.017*s,brass,metal);
      for(let k=0;k<2;k++){
        line(t=>at(i*t*.249,.228+(.361-.116*k)*t*t,j*.256),6,.01*s,bronze,metal);
        line(t=>at(i*.256,.228+(.361-.116*k)*t*t,j*t*.249),6,.01*s,bronze,metal);
      }
      box(...at(.282*i,.11,.282*j),.064*s,.21*s,.064*s,bronze,metal,angle);
    }
    put('cap',...at(0,1.079,0),.584*s,.127*s,.584*s,blue,board,angle);
    put('bead',...at(0,1.159,0),.113*s,.142*s,.113*s,brass,metal,angle);
    halo(...at(0,.58,0),2.843*s,0xffc072);
  }
  function fret(a,r,y,high=false){
    const d=r*cos(arc/2),w=r*sin(arc/2);
    const at=(x,h,z=0)=>pt(a,d+z,y+h,x);
    for(const [h,H,D,c,k] of [[.154,.173,.147,oak,board],[.764,.097,.137,elm,board],
      [.865,.145,.183,ebony,board],[.938,.014,.171,brass,metal]]){
      chord(a,r,y+h,H,D,c,k);
    }
    const n=high?16:4;
    for(let j=0;j<n;j++){
      const x=w*(j*2/n-1),step=2*w/n;
      box(...at(x,.511),.064,.573,.069,high?oak:elm,board,a);
      if(high)continue;
      for(const s of sides){
        const local=t=>at(x+(.5+s*.491*t)*step,.735-.489*t+.079*sin(t*PI));
        for(let k=0;k<4;k++)beam(...local(k*.25),...local((k+1)*.25),.054,elm,board);
      }
      put('shield',...at(x+step*.5,.612),.153,.292,.113,bronze,metal,a);
    }
  }
  function base(a,b){
    for(const [r,h,d,c,k] of [[inner,.316,.312,ebony,board],[inner-.122,.409,.109,brass,metal],
      [outer,.379,.337,oak,board]]){
      const v=(r-inner)/(outer-inner),y=deck-h*.5-.013;
      const p=u=>[u[0]+v*(u[2]-u[0]),y,u[1]+v*(u[3]-u[1])];
      along(p(a),p(b),h,d,c,k);
    }
  }
  function pier(i){
    const a=i*arc;
    if(i===4)return [10.596,bz+span,15.438,bz+span];
    if(i===5)return [8.97,bz-span,14.411,bz-span];
    return [inner*sin(a),inner*cos(a),outer*sin(a),outer*cos(a)];
  }
  function paving(i){
    const a=pier(i),b=pier(i+1);
    const key='walkBay'+i;
    patch(key,5,3,(u,v)=>{
      const between=j=>(a[j]*(1-u)+b[j]*u)*(1-v)+(a[j+2]*(1-u)+b[j+2]*u)*v;
      return [between(0),deck,between(1),u*5.043+i*5.043,v*(outer-inner)];
    });
    put(key,0,0,0,1,1,1,elm,board);
    base(a,b);
    if(i===0||i===bays-1){
      const side=i===0?1:-1;
      patch('porch'+i,2,2,(u,v)=>{
        const x=outer*sin(arc)*u*side,z=outer*(1-u+u*cos(arc));
        return [x,deck,z+(20.47-z)*v,x,(20.47-z)*v+outer-inner+z-outer];
      });
      put('porch'+i,0,0,0,1,1,1,elm,board);
      for(const x of [4.221,5.728])box(side*x,.34,17.36,.285,1.26,6.267,oak,board);
    }
  }
  ribbon('soffit',9.893,15.8,upper-.282);
  ribbon('upperWalk',9.91,15.797,upper);
  ribbon('attic',9.486,16.211,roofY-.139);
  for(const s of sides){
    patch(s>0?'ridgeOuter':'ridgeInner',84,12,(u,v)=>{
      const a=(u-.5)*arc,r=12.75+3.424*v*s;
      const y=roofY+1.668*(1-v)**1.84+.044*cos(42*PI*u);
      return [...pt(a,r,y),u*21,v*11];
    });
  }
  // One gold-edged landscape wall per solid bay. Keep empty views between
  // them for the bamboo, distant mountains and the open sky.
  for(let j=0;j<2;j++){
    patch('screen'+j,1,1,(u,v)=>[u-.5,v-.5,0,(j+u)*.5,v]);
  }
  for(let i=0;i<bays;i++){
    const a=i*arc,b=a+arc/2;
    if(i!==4)paving(i);
    if(i!==4&&i!==5){
      for(const r of [11.124,14.871]){
        const [x,,z]=pt(a,r,0);
        pole(x,.468,z,.191,1.018,ebony,board);
        pole(x,.272,z,.244,.189,0x97816f,mat.stone);
      }
    }
    if(![3,4,5].includes(i)){
      chord(b,11.022,.471,.519,.183,ebony,board);
      chord(b,11.006,.566,.095,.236,oak,board);
      for(let j=0;j<9;j++){
        box(...pt(b,10.693,.443,(j-4)*.463),.061,.481,.072,elm,board,b);
      }
    }
    if(![0,4,5].includes(i)){
      upright(a,11.192,deck,upper-deck-.376);
      upright(a,14.918,deck,upper-deck-.322);
    }
    for(const [name,c,k] of [['soffit',oak,board],['upperWalk',elm,board],['attic',oak,board],
      ['ridgeOuter',tiles,mat.tile],['ridgeInner',tiles,mat.tile]]){
      put(name,0,0,0,1,1,1,c,k,b);
    }
    for(const r of [10.492,15.349]){
      upright(a,r,upper,roofY-upper-.283,.856);
      // A single outer bay faces the return stair from the square walk.
      // Both uprights and the complete inner rail stay in place.
      if(r<outer||i!==11)fret(b,r,upper,true);
    }
    for(const [r,y,h,d,c,k] of [[10.16,upper-.203,.345,.432,blue,mat.frieze],
      [10.093,upper-.107,.038,.491,brass,metal],[10.489,upper-.397,.107,.21,rust,board],
      [15.843,upper-.227,.359,.296,ebony,board],[15.867,upper-.167,.057,.38,brass,metal],
      [10.134,roofY-.274,.257,.234,oak,board],[15.737,roofY-.245,.329,.412,oak,board]]){
      chord(b,r,y,h,d,c,k);
    }
    for(const [r,y,g,c,k] of [[9.893,upper-.086,.081,bronze,metal],[9.936,upper-.293,.071,elm,board],
      [9.33,roofY-.066,.138,rust,board],[9.312,roofY+.089,.05,brass,metal],
      [16.177,roofY-.053,.153,oak,board],[16.197,roofY+.061,.057,brass,metal],
      [12.75,roofY+1.711,.144,tiles,mat.tile],[12.75,roofY+1.857,.039,brass,metal]]){
      line(u=>pt(a+arc*u,r,y),9,g,c,k);
    }
    for(let j=0;j<12;j++){
      const t=a+arc*j/12;
      for(const y of [upper-.33,roofY-.19]){
        box(...pt(t,12.795,y),.116,.129,y>upper?6.65:5.791,oak,board,t);
      }
      put('boss',...pt(t,9.241,roofY+.013),.156,.156,1,bronze,mat.endTile,t+PI);
    }
    if(![0,3,4,5,15].includes(i))fret(b,11.17,deck);
    if([1,2,6,8,9,11,12,13].includes(i)){
      chord(b,14.92,deck+2.514,5.034,.087,blue,board);
      const screen=[2,6,9,12].includes(i)?0:1;
      put('screen'+screen,...pt(b,14.92*cos(arc/2)-.049,deck+2.516),5.53,4.82,1,blue,mat.mural,b+PI);
      for(const s of sides){
        box(...pt(b,14.521,deck+2.516,2.77*s),.061,4.84,.107,bronze,metal,b);
        chord(b,14.812,deck+2.516+s*2.409,.047,.061,brass,metal);
      }
    }else if(![0,3,4,5,15].includes(i))fret(b,14.853,deck);
    if([1,6,8,10,12,14].includes(i)){
      const [x,,z]=pt(b,11.46,0);
      squareLamp(x,z,b,.719);
    }
    if(i%2===0&&i!==4){
      const [x,,z]=pt(b,10.42,0);
      kit.lampion(x,upper+2.468,z,.716,true,.987);
    }
  }
  // A shallow, curved lintel under the tall entrance beam. A second curve
  // forms the offset brass fillet, with uneven spacing of the outer bars.
  const portalZ=11.192*cos(arc),half=11.192*sin(arc);
  function arch(z,load,slope){
    const archY=t=>load-slope*abs(t)**2.43;
    const edge=(t,h=0,d=0)=>[half*t,archY(t)+h,z+d];
    const cap=6.005;
    box(0,cap,z,half*2+.062,.243,.368,blue,mat.frieze);
    box(0,cap-.128,z,half*2+.08,.028,.375,brass,metal);
    for(let i=-24;i<24;i++){
      const t=i/24,u=(i+1)/24;
      const h=cap-archY(t);
      if(i>-24)joinery(half*t,cap-h/2,z,.051,h,.085,i%6?oak:brass,i%6?board:metal);
      for(const [dy,dz,r,c,k] of [[0,0,.263,ebony,board],[-.098,.144,.049,brass,metal],
        [.11,.133,.042,bronze,metal],[.037,.14,.151,elm,board],[-.12,-.131,.035,bronze,metal]]){
        beam(...edge(t,dy,dz),...edge(u,dy,dz),r,c,k);
      }
    }
    for(const s of sides){
      // Upturned ends of the lower beam and small chased cloud scrolls.
      const curve=t=>[s*(half-.34-2.63*t),load-.833+.436*t*t*t,z+.042];
      line(curve,19,.096,rust,board);
      for(const off of [-.08,.08])line(t=>{
        const [x,y,Z]=curve(t);return [x,y+off,Z+.061];
      },19,.021,brass,metal);
      line(t=>{
        const a=t*PI*1.88,r=.037+.195*t;
        return [s*(1.066+cos(a)*r),load-.597+sin(a)*r,z+.117];
      },16,.028,brass,metal);
      for(let j=0;j<4;j++){
        const t=.33+.154*j;
        put('shield',...edge(s*t,.023,.219),.13,.218,.068,brass,metal,0,s*-.4);
      }
    }
  }
  arch(portalZ,5.576,1.474);
  arch(15.46,5.778,1.252);
  for(const s of sides){
    squareLamp(s*3.662,portalZ+.47,.219*s,.942);
    for(const z of [15.46,20.149]){
      upright(Math.atan2(s*half,z),Math.hypot(z,half),deck,4.989,1.097);
    }
    box(s*half,5.678,15.239,.347,.373,10.126,oak,board);
    box(s*half,5.476,15.239,.273,.061,10.126,bronze,metal);
    for(const z of [portalZ,15.46]){
      const len=z===portalZ?15.46-z:20.149-z;
      for(const [r,c,k,h] of [[.138,oak,board,0],[.032,brass,metal,-.113]]){
        line(t=>[s*half,4.226+h+1.173*sin(t*PI)**.81,z+t*len],24,r,c,k);
      }
    }
    for(const [idx,z,h,w] of [[0,7.736,3.815,1.46],[1,17.893,4.208,2.456]]){
      const name='poem'+idx+(s<0?'Left':'Right');
      patch(name,8,24,(u,v)=>{
        const x=w*(u-.5),sag=(1-v)**1.62;
        return [x,-h*(1-v),(.45+.123*cos(u*4+v*1.08))*sag+.086*sin(2*PI*v)*(.41+u),.5*u+(s>0?.5:0),v];
      });
      const angle=-s*(idx?1.17:.48);
      const x=s*(idx?half*.986:6.464);
      put(name,x,5.423,z,1,1,1,0xf7e6c4,mat.poem,angle);
      for(const edge of [0,1]){
        const f=t=>[x+t*cos(angle)+sin(angle)*edge*.457,5.423-h*edge,z-t*sin(angle)+cos(angle)*edge*.457];
        if(!edge)for(const side of sides){
          const [X,Y,Z]=f(side*w*.461);roundBeam([X,Y,Z],[X,6.098,Z],.009,bronze,metal);
        }
        roundBeam(f(-w*.56),f(w*.56),.033,bronze,metal);
      }
    }
  }
  box(0,6.209,18.042,11.843,.331,5.71,oak,board);
  for(let i=0;i<17;i++)box(0,5.984,15.361+i*.337,11.746,.156,.142,ebony,board);
  roof(0,6.743,18.13,12.676,6.99,1.297);
  // Steps descend to the grass, leaving the centreline clear to the tea.
  for(let j=0;j<5;j++){
    const y=deck-(deck-seasonPlan.soil)*(j+1)/5;
    const z=inner-(j+.5)*.374;
    joinery(0,y-.088,z,3.507+.063*j,.176,.382,elm,board);
    joinery(0,y-.023,z-.179,3.511+.063*j,.043,.027,bronze,metal);
  }

  // Crown of the bridge, handrail and stringers use the same parabola as
  // the walkable deck. Only the shoes at the two ends are level.
  const onBridge=(t,dx,lift)=>{
    const z=bz+(2*t-1)*span;
    return [bx+dx,deck+seasonBridgeRise(z)+lift,z];
  };
  const boards=31,w=3.079;
  for(let i=0;i<boards;i++){
    const t=(i+.5)/boards;
    const angle=Math.atan(1.386*(2*t-1)/span);
    put('rail',...onBridge(t,0,-.068),w,.134,2*span/boards/cos(angle)-.003,elm,board,0,0,angle);
  }
  for(const s of sides){
    for(const [h,r,c,k,offset] of [[-.324,.347,oak,board,1.31],[-.214,.109,elm,board,1.448],
      [-.364,.037,brass,metal,1.482],[.153,.128,oak,board,1.337],[.641,.073,elm,board,1.337],
      [.852,.171,elm,board,1.337],[.929,.026,brass,metal,1.337]]){
      const fn=t=>onBridge(t,s*offset,h);
      for(let i=0;i<28;i++)beam(...fn(i/28),...fn((i+1)/28),r,c,k);
    }
    for(let i=0;i<=4;i++){
      const t=i/4;
      const [x,y,z]=onBridge(t,s*1.336,0);
      pole(x,y+.446,z,.108,1.247,oak,board);
      for(const h of [.087,.223,.792,.974,1.058])pole(x,y+h,z,h<.24?.15:.136,.051,brass,metal);
      put('bead',x,y+1.138,z,.236,.199,.236,bronze,metal);
      if(i===4)break;
      for(const j of sides){
        const curve=u=>onBridge(t+.125+.124*u*j,s*1.336,.628-.48*u**1.7);
        for(let k=0;k<6;k++)beam(...curve(k/6),...curve((k+1)/6),.049,oak,board);
      }
    }
    for(const i of [0,1]){
      const z=bz+(i?1:-1)*(span+.243);
      squareLamp(bx+s*1.461,z,0,.682);
      const x=bx+s*1.726;
      const baseZ=bz+(i?1:-1)*span;
      joinery(bx+s*1.298,.432,baseZ,.49,.861,.552,0x8a8882,mat.stoneware);
      joinery(bx+s*1.298,.794,baseZ,.591,.126,.608,bronze,metal);
      pole(x,.155,z,.167,1.619,ebony,board);
      const [X,,Z]=pt((i?3:6)*arc,s>0?14.876:11.164,deck);
      for(const h of [.16,.871,.948]){
        along([x,deck+h,z],[X,deck+h,Z],h>.91?.021:.143,.147,h>.91?brass:elm,h>.91?metal:board);
      }
      for(let k=0;k<4;k++){
        const q=k/4;
        const B=x*(1-q)+X*q,C=z*(1-q)+Z*q;
        pole(B,deck+.477,C,.068,.936,oak,board);
        pole(B,deck+.921,C,.093,.092,brass,metal);
        put('bead',B,deck+1.027,C,.178,.197,.178,bronze,metal);
      }
    }
  }
  // A lookout beyond the bridge and a distant silhouette break the horizon.
  for(const x of [17.177,21.162])for(const z of [-8.986,-5.232]){
    upright(Math.atan2(x,z),Math.hypot(x,z),deck,4.753,.872);
  }
  box(18.695,deck-.179,-7.083,8.587,.358,5.432,elm,board);
  roof(19.066,6.162,-7.083,7.435,7.363,1.916);
  for(const s of sides){
    kit.balustrade(18.95,deck,-7.083+2.538*s,7.037,0,.885);
    kit.crest(19.11+s*1.871,8.144,-7.083,s<0?PI:0,.57);
  }
  kit.balustrade(22.62,deck,-7.083,4.764,PI/2,.885);
}
