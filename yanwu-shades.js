// Each blind winds round its own spindle. The split between the three
// sections sits behind the carved edge of the continuous red lintel.
function yanwuShades(work){
  const {mat,put,turned,patch,tassel,roundBeam,sides}=work;
  const {at,lay,yaw}=yanwuLoge(work);
  const gold=0xc59b67,straw=0x805429,rope=0x5b4127,ink=0x4c4148,saffron=0xd0a367;
  const {PI,sin,cos}=Math;
  const pin=(a,b,r,c,k)=>roundBeam(at(...a),at(...b),r,c,k,'pin');
  turned('ywCoil',[[.075,-.013],[.09,-.007],[.096,.006],[.095,.015],
    [.083,.021],[.079,.024],[.072,.022],[.071,.009],[.034,.009],[.032,.023],[.014,.028]],32);
  turned('ywBrooch',[[.003,-.012],[.051,-.01],[.053,-.003],[.05,.001],
    [.042,.001],[.039,-.004],[.034,.001],[.021,.001],[.012,.011],[.006,.011]],20);
  // The comb folds around the lower edge of the silk. Concentric wires
  // and a row of ribs follow the same shallow fan, including its returns.
  const sweep=(s,t)=>{
    const angle=(s-.5)*1.95,r=.047+.137*t;
    return [sin(angle)*r,.915*cos(angle)*r-.082,
      .009*sin(PI*t)+.0027*(1+cos(18*PI*s))];
  };
  patch('ywComb',54,5,(s,t)=>[...sweep(s,t),s,t]);
  lay('rail',-1.833,4.064,.138,8.034,.112,.237,0x542a1c,mat.lacquer);
  const blinds=[[-4.852,-2.433,3.153,3.592,[.119,.787]],
    [-2.332,.343,3.581,3.737,[.102]],[.404,2.008,3.471,3.704,[.145,.873]]];
  for(const [j,[a,b,y,hem,cords]]of blinds.entries()){
    const width=b-a,u=(a+b)/2,d=.193;
    const rack=y+.014;
    lay('shaft',u,rack,d,.158,width,.158,straw,mat.blind,PI/2);
    for(const s of sides){
      const offset=u+s*width/2;
      lay('ywCoil',offset,rack,d,1,1,1,saffron,mat.gilt,-s*PI/2);
      lay('pole',offset-s*.047,rack,d,.176,.059,.176,0x4f3224,mat.lacquer,PI/2);
    }
    const shape='ywSlats'+j,canvas='ywWeave'+j;
    const fall=(s,t)=>.006*sin(s*11+j+2*t)+.0023*cos(s*35-2.37*t);
    const edge=s=>hem-.018*sin(PI*s)**2-.015*Math.exp(-62*(s-.361)**2);
    patch(shape,36,13,(s,t)=>[(s-.5)*width,rack+t*(4.073-rack),
      -.068+fall(s,t)+.019*sin(t*PI),s*width,t*(4.073-rack)]);
    put(shape,...at(u,0,d),1,1,1,0x966d3c,mat.blind,yaw);
    // Measure the valance from the same woven surface as the reeds.
    // Even in the trough of a pleat the two sheets stay a finger apart.
    const silk=(s,t)=>{
      const h=edge(s)+t*(4.035-edge(s)),q=(h-rack)/(4.073-rack);
      return [h,-.041+fall(s,q)+.019*sin(q*PI)+.013*cos(4.41*s)*sin(t*PI)];
    };
    patch(canvas,40,9,(s,t)=>[(s-.5)*width,...silk(s,t),s,t]);
    put(canvas,...at(u,0,d),1,1,1,ink,mat.felt,yaw);
    for(let i=0;i<5;i++){
      const s=(i+.43)/5.08,v=a+width*s,h=y+.043;
      const narrow=i!==0&&i!==3;
      const span=narrow?.012:.059;
      lay('stile',v,(h+hem)*.5,d-.038,span,hem-h+.029,.025,
        narrow?rope:0x37291b,mat.felt);
      lay('shaft',v,rack,d,.167,span,.167,narrow?rope:0x413426,mat.felt,PI/2);
      if(!narrow)for(const e of sides){
        lay('shaft',v+e*.046,rack,d,.169,.018,.169,gold,mat.gilt,PI/2);
        lay('stile',v+e*.046,(hem+h)*.5,d-.032,.016,hem-h+.038,.021,gold,mat.gilt);
      }
    }
    const coord=n=>[a+n*width/40,edge(n/40),d+silk(n/40,0)[1]];
    for(let i=1;i<=40;i++)pin(coord(i-1),coord(i),.005,saffron,mat.felt);
    for(const r of [.127,.813]){
      const v=a+width*r,h=.5*(hem+y+.07);
      lay('ywBrooch',v,h,d-.018,1,1,1,gold,mat.gilt,0,PI/2);
      lay('pin',v,h,d-.044,.037,.086,.037,rope,mat.lacquer,0,PI/2);
      for(let i=0;i<6;i++){
        const f=i*PI/3;
        lay('bead',v+.025*sin(f),h+.025*cos(f),d-.013,.012,.014,.017,0x655038,mat.steel);
      }
    }
    const centre=[.412,.539,.429][j],v=a+centre*width,h=edge(centre);
    const z=d+silk(centre,0)[1]+.014;
    lay('ywComb',v,h,z,1,1,1,0x745646,mat.steel);
    lay('pin',v,h+.026,z-.026,.055,.083,.055,rope,mat.lacquer,0,PI/2);
    lay('bead',v,h+.026,z+.012,.05,.046,.023,gold,mat.gilt);
    const combPoint=(s,t)=>{
      const [x,y,depth]=sweep(s,t);
      return [v+x,h+y,z+depth];
    };
    for(const t of [0,.82,1])for(let i=0;i<18;i++){
      pin(combPoint(i/18,t),combPoint((i+1)/18,t),t===1?.0032:.0021,gold,mat.gilt);
    }
    for(let i=0;i<=9;i++){
      const s=i/9;
      pin(combPoint(s,0),combPoint(s,.5),.0025,saffron,mat.gilt);
      pin(combPoint(s,.5),combPoint(s,1),.0025,saffron,mat.gilt);
      if(i)lay('bead',...combPoint(s-1/18,.657),.013,.018,.012,gold,mat.gilt);
    }
    for(const f of cords){
      const v=a+width*f,h=rack-.137;
      lay('ring',v,h+.036,d,.089,.092,1.22,gold,mat.gilt);
      lay('bead',v,h,d,.047,.061,.047,rope,mat.steel);
      tassel(...at(v,h,d),j===1?.074:.106,[.195,.089,.181][j],0x775035,yaw+.195);
    }
  }
}
