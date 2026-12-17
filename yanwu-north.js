// The bell hangs in a pierced frame. From the gallery the eaves of the
// long wall pass behind its shoulder, several metres below the spire.
function yanwuBelfry(work){
  const {mat,box,put,sides,turned,roundBeam}=work;
  const {cos,sin,PI}=Math;
  const {track,back}=yanwuPlan;
  const x=3.294,z=back-1.773,stone=mat.stoneHall,wood=mat.lacquer;
  const white=0xe6ccad,buff=0xc19d80,ochre=0xa5836b;
  const dark=0x613326,red=0x8c412b,bronze=0xad733c,brass=0xd5a363,jade=0x497261;
  const sill=12.789,beam=15.426,eave=16.547;
  box(x,(track+sill)*.5,z,7.653,sill-track,6.319,buff,mat.curb);
  for(const s of sides){
    const zz=z+s*3.161;
    box(x+s*3.785,6.244,z,.158,11.771,5.467,ochre,mat.curb);
    put('plate',x,7.633,zz,6.826,7.988,.171,ochre,stone);
    put('plate',x,7.661,zz+s*.091,6.449,7.337,.092,white,mat.plaster);
    for(const d of sides){
      const X=x+d*3.661;
      put('stile',X,5.871,zz,.437,12.962,.399,white,stone);
      put('stile',X-d*.299,7.496,zz+s*.153,.133,8.622,.114,ochre,stone);
    }
    for(const h of [3.95,4.118,10.995,11.321]){
      box(x,h,zz+s*.134,6.521,.096,.088,buff,stone);
    }
  }
  for(const [h,w,d,t,c,k=stone]of [[3.52,8.06,6.79,.356,ochre],[3.81,7.82,6.57,.289,buff],
    [11.788,7.939,6.554,.269,ochre],[11.971,8.092,6.711,.128,white],
    [12.172,8.25,6.968,.285,buff],[12.33,8.34,7.095,.111,bronze,mat.gilt],
    [12.47,8.647,7.277,.237,jade,mat.glaze],[12.63,7.953,6.854,.301,0x345747,mat.glaze]]){
    put('plate',x,h,z,w,t,d,c,k);
  }
  // The spring lines on the two faces share a profile. Its underside
  // is cut right through to leave an opening around the skirt of the bell.
  const stations=[-2.809,-1.13,1.13,2.809];
  for(let i=1;i<=2;i++){
    const span=stations[i]-stations[i-1];
    const outline=[[-span*.5,.221],[span*.5,.221]];
    for(let j=0;j<=18;j++){
      const a=j*PI/18;
      outline.push([.5*span*cos(a),-.673+.699*sin(a)]);
    }
    yanwuCarving(work,'ywBellArch'+i,outline,.234,.024);
  }
  for(const s of sides){
    const c=z+s*2.452;
    for(const h of [sill+.082,sill+.496,beam+.071]){
      put('rail',x,h,c,6.277,h===beam+.071?.288:.112,.261,red,wood);
      box(x+s*2.817,h,z,.209,.161,5.231,dark,wood);
    }
    for(let i=0;i<stations.length;i++){
      const u=x+stations[i];
      put('pole',u,14.427,c,.279,3.376,.279,red,wood);
      for(const h of [sill+.222,beam-.035,beam+.449])put('pole',u,h,c,.356,.108,.356,bronze,mat.gilt);
      put('plate',u,15.804,c,.556,.267,.518,dark,wood);
      put('plate',u,16.055,c,.719,.256,.796,red,wood);
      if(!i)continue;
      const span=stations[i]-stations[i-1],axis=u-.5*span;
      put('ywBellArch'+(i===2?2:1),axis,beam,c,1,1,1,dark,wood);
      for(let j=0;j<5;j++)box(axis+(j-2)*span/5.685,sill+.26,c,.052,.517,.058,red,wood);
      const point=j=>[axis+.5*span*cos(j*PI/10),beam-.664+.703*sin(j*PI/10),c+s*.133];
      for(let j=0;j<10;j++)roundBeam(point(j),point(j+1),.029,brass,mat.gilt);
    }
    put('plate',x+2.913*s,16.09,z,.635,.539,.757,red,wood);
    put('rail',x,16.218,z+2.882*s,7.632,.239,.244,red,wood);
    for(const dir of sides)for(let k=-2;k<=2;k++){
      box(x+2.817*s,sill+.279,z+dir*(1.243+.461*k),.073,.466,.082,red,wood);
    }
    box(x+3.446*s,16.222,z,.291,.238,5.934,dark,wood);
    for(let j=-4;j<=4;j++){
      const u=x+j*.788;
      put('stile',u,15.982,c,.092,.846,.097,0x91482d,wood);
      box(u,16.314,z+2.952*s,.131,.157,1.518,bronze,mat.gilt);
    }
  }
  box(x,15.867,z,6.615,.442,.611,dark,wood);
  box(x,16.291,z,7.534,.26,6.513,0x522722,wood);
  put('plate',x,16.483,z,8.136,.193,6.884,red,wood);
  for(const s of sides){
    box(x,16.516,z+3.474*s,7.355,.248,.292,dark,wood);
    box(x+4.033*s,16.52,z,.393,.261,6.345,dark,wood);
  }
  yanwuSpire(work,'ywBellPeak',x,eave,z,4.38,3.596,10.951,[1.703,.562],.937,31);
  turned('ywBell',[[.011,1.398],[.296,1.383],[.434,1.297],[.519,1.185],[.558,.956],
    [.572,.658],[.626,.381],[.715,.197],[.809,.123],[.817,.049],
    [.784,.004],[.695,.012],[.637,.137],[.553,.407],[.459,1.062],[.288,1.221],[.011,1.235]].reverse(),48);
  put('ywBell',x,13.43,z,1,1,1,0x635441,mat.gilt);
  put('pole',x,14.612,z,.079,2.371,.079,0x4c3a2f,mat.steel);
  put('bead',x,13.453,z,.219,.321,.219,brass,mat.gilt);
  put('orb',x,14.869,z,.401,.234,.423,brass,mat.gilt);
  turned('ywBellLoop',Array.from({length:11},(_,j)=>{
    const a=PI*j/5;
    return [.399+.054*cos(a),.054*sin(a)];
  }),32);
  put('ywBellLoop',x,15.237,z,1,1,1,bronze,mat.gilt,0,0,PI/2);
  // Rolled bands follow the cast skin. Open centres leave the clapper
  // visible from the street below.
  turned('ywBellRim',[[.899,-.037],[.996,-.034],[1.013,-.024],[1.013,.018],
    [.994,.031],[.899,.033]],48);
  for(const [y,r]of [[13.561,.828],[13.77,.67],[14.322,.577],[14.548,.547]]){
    put('ywBellRim',x,y,z,r,1,r,brass,mat.gilt);
  }
  for(let i=0;i<12;i++){
    const a=PI*i/6;
    put('shield',x+.557*sin(a),14.058,z+.557*cos(a),.228,.431,.129,bronze,mat.gilt,a);
  }
}

function yanwuNorth(work){
  const {box,put,sides,mat}=work;
  const {back,track}=yanwuPlan;
  const dark=0x703423,red=0x8f4b31,plaster=0xc59b7b,sand=0xdfc3a4,grey=0x9f7960;
  const stone=mat.stoneHall,wood=mat.lacquer,blue=0x395c50;
  // A return roof over the service gallery emerges behind the main cornice.
  function wall(a,b,z,ledge,name){
    const x=(a+b)*.5,w=b-a;
    box(x,(track+ledge)*.5,z-1.522,w,ledge-track,3.093,grey,mat.curb);
    for(const [h,t,e,c,k=stone]of [[3.685,.353,.128,grey],[4.148,.142,.091,sand],
      [ledge-1.717,.263,.236,grey],[ledge-1.432,.139,.227,sand],
      [ledge-.696,1.244,.436,red,wood],[ledge-.226,.221,.713,dark,wood],
      [ledge-.139,.112,1.286,0x547668,mat.glaze]]){
      box(x,h,z,w+.017,t,e,c,k);
    }
    const bays=Math.ceil(w/5.32);
    for(let i=0;i<bays;i++){
      const u=a+w*(i+.5)/bays,v=w/bays;
      if(ledge>10){
        put('plate',u,.5*(3.897+ledge-1.392),z+.025,v-.232,ledge-5.571,.109,plaster,mat.plaster);
        for(const s of sides){
          put('stile',u+s*(v*.5-.309),.5*(4.604+ledge-1.444),z+.108,.141,ledge-6.377,.094,sand,stone);
        }
        for(const h of [4.683,ledge-2.481])box(u,h,z+.095,v-.553,.097,.097,sand,stone);
      }else{
        put('plate',u,5.302,z+.006,v-.162,2.053,.168,0x83573e,wood);
        for(let k=-5;k<=5;k++)box(u+k*v/12.94,5.417,z+.128,.138,1.953,.119,dark,wood);
      }
      put('shield',u,ledge-.859,z+.229,.487,.527,.167,0xb68650,mat.gilt);
      for(const s of sides){
        box(u+s*v*.494,ledge-.832,z+.155,.277,1.209,.251,dark,wood);
        box(u+s*v*.494,ledge-.427,z+.276,.379,.323,.552,red,wood);
      }
    }
    box(x,ledge-.144,z-1.51,w,.372,3.641,dark,wood);
    yanwuPitch(work,name,x,ledge,z-1.422,0,w+.432,2.023,1.105,.413);
  }
  wall(-20.029,-.355,back,11.669,'ywRearSlope');
  wall(6.953,20.795,back,8.101,'ywStoreSlope');
  // A second ridge behind the west bay, visible just over the wall.
  box(-11.661,5.834,back-4.324,6.816,14.202,3.853,plaster,mat.curb);
  box(-11.661,12.727,back-4.356,7.508,.509,4.422,red,wood);
  yanwuPitch(work,'ywRearRidge',-11.661,12.946,back-4.331,0,8.134,2.627,1.757,.349);
  for(const s of sides){
    const u=-11.661+s*3.713;
    put('plate',u,12.673,back-3.08,.693,.729,5.463,blue,mat.glaze);
    put('cap',u,12.863,back-.876,.272,.697,.283,0x987947,mat.gilt,0,0,s*.419);
  }
}
