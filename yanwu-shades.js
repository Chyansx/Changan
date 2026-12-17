// Each blind winds round its own spindle. The split between the three
// sections sits behind the carved edge of the continuous red lintel.
function yanwuShades(work){
  const {mat,put,turned,patch,tassel,roundBeam,sides}=work;
  const {at,lay,yaw}=yanwuLoge(work);
  const gold=0xc59b67,straw=0xa47341,rope=0x5b4127,ink=0x353242,saffron=0xd0a367;
  const {PI,sin,cos}=Math;
  const pin=(a,b,r,c,k)=>roundBeam(at(...a),at(...b),r,c,k,'pin');
  turned('ywCoil',[[.075,-.013],[.09,-.007],[.096,.006],[.095,.015],
    [.083,.021],[.079,.024],[.072,.022],[.071,.009],[.034,.009],[.032,.023],[.014,.028]],32);
  turned('ywBrooch',[[.003,-.012],[.051,-.01],[.053,-.003],[.05,.001],
    [.042,.001],[.039,-.004],[.034,.001],[.021,.001],[.012,.011],[.006,.011]],20);
  lay('rail',-1.833,4.064,.138,8.034,.112,.237,0x542a1c,mat.lacquer);
  const blinds=[[-5.214,-2.433,3.187,3.592],[-2.376,.343,3.573,3.744],[.404,2.035,3.478,3.72]];
  for(const [j,[a,b,y,hem]]of blinds.entries()){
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
    put(shape,...at(u,0,d),1,1,1,0xc19155,mat.blind,yaw);
    patch(canvas,40,9,(s,t)=>[(s-.5)*width,edge(s)+t*(4.035-edge(s)),
      -.041+fall(s,t)+.009*sin(t*PI)+.019*cos(4.41*s)*sin(t*PI),s,t]);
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
    for(let i=1;i<=16;i++){
      const coord=n=>[a+n*width/16,edge(n/16),d-.036+fall(n/16,0)];
      pin(coord(i-1),coord(i),.006,saffron,mat.gilt);
    }
    for(const r of [.127,.813]){
      const v=a+width*r,h=.5*(hem+y+.07);
      lay('ywBrooch',v,h,d-.018,1,1,1,gold,mat.gilt,0,PI/2);
      lay('pin',v,h,d-.044,.037,.086,.037,rope,mat.lacquer,0,PI/2);
      for(let i=0;i<6;i++){
        const f=i*PI/3;
        lay('bead',v+.025*sin(f),h+.025*cos(f),d-.013,.012,.014,.017,0x655038,mat.steel);
      }
    }
    const v=a+.438*width;
    lay('bead',v,edge(.438)+.012,d-.028,.097,.083,.061,0x8e643d,mat.gilt);
    for(const s of sides)for(let k=0;k<4;k++){
      const angle=.29*(k+.6)*s;
      lay('bead',v+.126*sin(angle),edge(.438)+.083*cos(angle)-.056,d-.008,
        .043,.101,.023,k%2?0xb49160:0xc9a875,mat.gilt,-angle*.74);
    }
    const count=j===0?2:1;
    for(let i=0;i<count;i++){
      const v=a+width*(j===0?.178+.552*i:j===1?.767:.133);
      const h=rack-.143;
      lay('ring',v,h+.036,d,.089,.092,1.22,gold,mat.gilt);
      lay('bead',v,h,d,.047,.061,.047,rope,mat.steel);
      tassel(...at(v,h,d),.126,j===0?.287:.198,0x845431,yaw+.195);
    }
  }
}
