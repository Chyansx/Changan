// The silk is stretched over a separate wood skeleton. A hip of folded
// blackened copper throws a small upward hook over each mitred corner.
function taijiLanterns(work){
  const {T,geo,mat,put,turned,sides,patch}=work,b=taijiPaint;
  const {PI,abs,sin,cos}=Math;
  const dark=0x342526;
  geo.tjLampBase=chamferedBlock(T,.036,.152,.036);
  geo.tjLampSole=chamferedBlock(T,.019,.109,.019);
  geo.tjLampJamb=chamferedBlock(T,.113,.005,.113);
  geo.tjLampGlass=chamferedBlock(T,.016,.005,.016);
  turned('tjLampBud',[[.022,-.007],[.053,-.003],[.066,.012],[.064,.026],[.047,.042],
    [.031,.045],[.033,.061],[.037,.066],[.055,.084],[.063,.11],[.062,.129],[.053,.146],
    [.032,.157],[.021,.17],[.008,.193],[.001,.199]],24);
  turned('tjLampBezel',[[.025,.018],[.038,.017],[.038,.022],[.036,.025],[.026,.03],
    [.018,.03],[.014,.033],[.006,.033]],16);
  // Shallow hollows between the hips keep the roof smaller in profile
  // than its projecting corners. The underside is visible from the steps.
  const roof=(u,t)=>{
    const a=2*u-1,w=.059+.385*t;
    const kick=Math.pow(abs(a),3.7)*t**3.8;
    const x=a*w;
    const y=1.669-.213*(1-(1-t)**2.12)+.072*kick+.007*t*cos(PI*a*5);
    return [x,y,w];
  };
  patch('tjLampRoof',22,9,(u,t)=>[...roof(u,t),u,t]);
  patch('tjLampLining',16,6,(u,t)=>{
    const [x,y,z]=roof(u,t);
    return [x,y-.031,z,u,t];
  });
  patch('tjLampDrip',22,4,(u,t)=>{
    const [x,y,z]=roof(u,1),[h,d]=[[0,0],[-.006,.009],[-.023,.008],[-.035,.001],[-.031,-.018]][Math.round(t*4)];
    return [x*(1+d/z),y+h,z+d,u,t];
  });
  const curls=courtCasting(work,'tjLampCarving');
  const wire=[[0,.0027,b.leaf,mat.burnished]];
  curls.pair([[.195,.336,.263,.013,.012],[.153,.392,.263,.019,.01],
    [.136,.465,.263,.011,.008],[.105,.517,.263,.009,.009],[.034,.55,.263,.002,.006]],
    dark,mat.ebony,wire,3);
  curls.pair([[.162,.395,.262,.011,.012],[.109,.391,.262,.017,.01],
    [.075,.422,.262,.008,.008],[.065,.449,.262,.002,.005]],b.bronze,mat.bronze,[],3);
  curls.pair([[.213,1.173,.263,.012,.013],[.189,1.119,.263,.009,.009],
    [.146,1.095,.263,.009,.007],[.106,1.086,.263,.002,.006]],dark,mat.ebony,[],3);
  // One rolled hip per side. The curved lip hooks over the turned eave.
  const hip=[[.06,1.663,.06,.021],[.161,1.583,.161,.019],[.282,1.521,.282,.014],
    [.398,1.513,.398,.014],[.444,1.536,.444,.014],[.482,1.574,.482,.003]].map(([x,y,z,r])=>[x,y,z,r,r]);
  curls.leaf(hip,b.ochre,mat.burnished,[],3);
  for(const [i,[x,z]] of taijiLamps.entries()){
    const yaw=(i%2?.014:-.022)*cos(.641*i),a=1+.003*sin(5*i);
    const colour=i%3?b.ebony:0x492b23;
    const plinth=(shape,y,w,h,tint,finish)=>put(shape,x,y,z,w,h,w,tint,finish,yaw);
    plinth('tjLampSole',.03,.674,.06,0x8e8070,mat.ashlar);
    plinth('tjLampSole',.087,.622,.058,b.brass,mat.bronze);
    plinth('tjLampBase',.166,.558,.113,colour,mat.sandal);
    plinth('tjLampBase',.236,.608,.052,b.ochre,mat.bronze);
    plinth('tjLampSole',.282,.581,.049,dark,mat.ebony);
    plinth('tjLampSole',.308,.569,.013,b.leaf,mat.inlay);
    plinth('tjLampGlass',.746,.496,.879,i%3?0xffdc97:0xf9cd89,mat.lamp);
    plinth('tjLampSole',1.208,.598,.06,b.brass,mat.bronze);
    plinth('tjLampBase',1.247,.622,.043,colour,mat.sandal);
    plinth('tjLampBase',1.29,.657,.044,dark,mat.ebony);
    plinth('tjLampSole',1.319,.68,.019,b.brass,mat.bronze);
    plinth('tjLampSole',1.397,.417,.17,dark,mat.oak);
    plinth('tjLampSole',1.652,.166,.048,b.brass,mat.bronze);
    put('tjLampBud',x,1.674,z,a,1,a,b.ochre,mat.burnished,yaw);
    for(let k=0;k<4;k++){
      const angle=yaw+k*PI/2,{at,lay}=courtBay(work,x,z,angle);
      lay('tjLampJamb',.241,.759,.241,.069,.971,.069,colour,mat.sandal);
      lay('tjLampJamb',.25,.766,.277,.012,.901,.007,b.ochre,mat.inlay);
      for(const h of [.344,1.155]){
        lay('plate',0,h,.251,.421,.052,.025,colour,mat.lacquer);
        lay('rail',0,h,.265,.402,.007,.004,b.leaf,mat.burnished);
        lay('plate',.241,h,.241,.079,.053,.079,b.bronze,mat.bronze);
      }
      lay('tjLampBezel',0,.169,.259,1,1,1,b.ochre,mat.burnished,0,PI/2);
      lay('bead',0,.169,.289,.036,.036,.018,b.jade,mat.celadon);
      for(const s of sides){
        lay('tjLampJamb',s*.196,.757,.257,.012,.836,.014,b.ochre,mat.bronze);
        lay('stile',s*.174,1.375,.211,.047,.144,.069,colour,mat.ebony);
        lay('rail',s*.158,1.416,.285,.063,.071,.241,b.umber,mat.sandal);
        lay('plate',s*.158,1.413,.406,.06,.057,.011,b.brass,mat.bronze);
      }
      lay('tjLampRoof',0,0,0,1,1,1,0x3e4140,mat.bronze);
      lay('tjLampLining',0,0,0,1,1,1,dark,mat.ebony);
      lay('tjLampDrip',0,0,0,1,1,1,b.brass,mat.burnished);
      curls.finish(...at(0,0,0),angle);
    }
  }
}
