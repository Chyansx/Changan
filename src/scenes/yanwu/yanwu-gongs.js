// The return wall has a real opening. Offset the three small gongs so
// light from the slot can rim the rolled edge of the large one.
function yanwuGongs(work){
  const {mat,put,turned,roundBeam,sides}=work;
  const {at,lay,yaw}=yanwuLoge(work);
  const {PI,cos,sin}=Math,u=yanwuPlan.lodge.west;
  const dir=yaw+PI/2,red=0x8e3524,wood=0x58231a,bronze=0xaa6c37;
  const gold=0xc99c62,iron=0x453123;
  const frame=(shape,h,d,offset,w,height,t,color,kind,roll=0,pitch=0)=>
    put(shape,...at(u+offset,h,d),w,height,t,color,kind,dir,roll,pitch);
  const batten=(...p)=>frame('rail',...p);
  const mid=1.473,height=2.866,width=1.284,rise=1.047;
  for(const [a,b] of [[-.101,mid-width],[mid+width,6.835]]){
    frame('box',2.313,(a+b)*.5,-.106,b-a,4.666,.212,wood,mat.lacquer);
  }
  for(const [a,b] of [[-.02,height-rise],[height+rise,4.675]]){
    frame('box',(a+b)*.5,mid,-.106,width*2,b-a,.212,red,mat.lacquer);
  }
  const corner=.397;
  const outline=[[-width+corner,rise],[width-corner,rise],[width,rise-corner],[width,corner-rise],
    [width-corner,-rise],[corner-width,-rise],[-width,corner-rise],[-width,rise-corner]];
  // Solid return blocks close the corners behind the octagonal rebate.
  yanwuCarving(work,'ywMiter',[[0,0],[.413,0],[0,.413]],.202);
  for(const a of sides)for(const b of sides){
    const roll=a<0?(b<0?0:-PI/2):b<0?PI/2:PI;
    frame('ywMiter',height+b*rise,mid-a*width,-.101,1,1,1,wood,mat.lacquer,roll);
  }
  function octagon(name,colors,profile){
    yanwuCourse(work,name,outline,profile);
    frame(name,height,mid,0,1,1,1,...colors,0,PI/2);
  }
  octagon('ywAperture',[red,mat.lacquer],[[-.074,-.173],[-.074,.039],[-.059,.063],
    [-.024,.063],[-.014,.042],[.021,.042],[.043,.078],[.084,.078],[.117,.027],[.117,-.177],[-.074,-.173]]);
  octagon('ywDoorLine',[gold,mat.gilt],[[.068,.068],[.073,.089],[.086,.092],[.108,.039],[.124,.039],[.124,-.031],[.105,-.051]]);
  octagon('ywDoorWeb',[iron,mat.steel],[[-.13,-.12],[-.131,.022],[-.108,.027],[-.093,.055],[-.071,.054]]);
  // Alternating rails above and below the window, with hand-set brass keys.
  for(const h of [1.207,1.681,4.138]){
    batten(h,3.32,.014,6.871,.075,.19,red,mat.lacquer);
    batten(h+.021,3.32,.104,6.831,.015,.028,bronze,mat.gilt);
  }
  for(const [h,d] of [[1.46,mid],[4.307,mid]]){
    frame('plate',h,d,.017,2.684,.312,.079,0x30312b,mat.steel);
    for(let i=0;i<9;i++){
      const len=i-4;
      frame('plate',h,d+len*.28,.064,.148,.148,.034,bronze,mat.gilt,PI/4);
      frame('plate',h,d+len*.28,.084,.093,.093,.026,0x554331,mat.steel,PI/4);
      frame('bead',h,d+len*.28,.109,.067,.067,.071,gold,mat.gilt);
    }
  }
  turned('ywHammered',[[.011,-.082],[.164,-.066],[.207,-.038],[.39,-.029],[.486,-.084],
    [.503,-.074],[.509,-.012],[.483,.01],[.454,.008],[.401,.037],[.213,.047],
    [.164,.069],[.119,.083],[.011,.088]],48);
  const ring=(x,h,d,size,angle)=>{
    const atGong=(key,dh,dd,w,b,t,c,k,dx=0,r=0,rx=0)=>
      frame(key,h+dh*size,d+dd*size,x+dx*size,w*size,b*size,t*size,c,k,r,rx);
    atGong('ywHammered',0,0,1,1,1,0xc0a276,mat.gilt,0,0,PI/2);
    atGong('pole',0,0,.219,.184,.219,0xaa7241,mat.gilt,0,0,PI/2);
    for(const [w,dp,t] of [[.952,-.014,2.6],[.782,.036,.687],[.497,.045,.58],[.305,.073,.782]]){
      atGong('ring',0,0,w,w,t,iron,mat.steel,dp);
    }
    for(let j=0;j<12;j++){
      const f=PI*j/6;
      atGong('bead',.301*cos(f),.301*sin(f),.036,.092,.028,bronze,mat.gilt,.047,f);
    }
    const mount=len=>at(u+x,h+len*cos(angle),d+len*sin(angle));
    const reach=angle===0?height+rise-h-.007:(h-1.855)/-cos(angle);
    roundBeam(mount(size*.468),mount(reach),.009,iron,mat.steel,'pin');
    atGong('bead',.45*cos(angle),.45*sin(angle),.052,.049,.097,bronze,mat.gilt,.01,angle);
    if(angle!==0){
      const [a,b,c]=mount(reach);
      roundBeam([a,b,c],at(u-.044,h+reach*cos(angle),d+reach*sin(angle)),.019,bronze,mat.gilt,'pole');
    }
  };
  // The main gong hangs off the same brass hook as the upper satellite.
  const h=3.452;
  lay('plate',u+.089,3.886,mid,.193,.111,.134,bronze,mat.gilt);
  ring(.054,2.836,mid,.824,0);
  ring(.124,h,mid,.311,0);
  ring(.057,2.331,1.009,.307,PI+.334);
  ring(.057,2.355,1.878,.318,PI-.447);
}
