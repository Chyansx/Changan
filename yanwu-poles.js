// Blocks rise from metal shoes on the deck. A pair of guides disappears
// under each cap, which is rebated to accept the end of the rack.
function yanwuPoles(work){
  const {put,mat,sides,turned}=work;
  const {PI}=Math,iron=0x392724,seat=0x654232,brass=0xb8834d,glint=0xe5bd79;
  const woods=[0x70412b,0x71412f,0x85543a,0x644031,0x764431];
  const caps=[0xc08354,0xc89065,0xac764a,0xb67a51];
  turned('ywAxle',[[.162,-.022],[.178,.003],[.169,.022],[.147,.025],[.132,.042],
    [.109,.043],[.097,.029],[.067,.029],[.06,.051],[.038,.052]],16);
  // All four sides of a shaft are solid. The locking wheel is fitted on
  // the face toward the nearest service lane, and on the broad reverse.
  for(const [i,[x,h,z,w=.707]]of yanwuPosts.entries()){
    const broad=w>1,peak=w>2,light=z<-.87||i===22;
    const c=woods[(i*3+Math.floor(h))%woods.length];
    const cap=light?0xd4bea0:caps[i%caps.length],kind=light?mat.stoneHall:mat.woodEnd;
    const a=peak?1.611:w*.916,ledge=peak?.75:broad?.41:.175,shank=h-ledge;
    put('stile',x,.5*shank,z,a,shank+.013,a,c,mat.lacquer);
    put('plate',x,.087,z,a+.154,.174,a+.154,iron,mat.steel);
    put('plate',x,.186,z,a+.095,.068,a+.095,brass,mat.gilt);
    put('plate',x,shank-.161,z,a+.059,.09,a+.059,iron,mat.steel);
    put('plate',x,shank-.076,z,a+.071,.032,a+.071,brass,mat.gilt);
    if(broad){
      const offset=w*.243,step=w*.47;
      // Four cap stones on a stepped saddle. The notches at the outside
      // edges expose the dark layer of the joint below.
      put('plate',x,h-.877*ledge,z,w*.806,ledge*.367,w*.806,iron,mat.steel);
      put('plate',x,h-.718*ledge,z,w*.948,.108,w*.948,0x8e5d38,mat.gilt);
      put('plate',x,h-.531*ledge,z,w,.348*ledge,w,peak?0x713421:seat,mat.lacquer);
      put('plate',x,h-.327*ledge,z,w*.973,.074,w*.973,iron,mat.steel);
      for(const u of sides)for(const v of sides){
        put('plate',x+u*offset,h-.147*ledge,z+v*offset,step,ledge*.294,step,
          peak?0x975132:cap,peak?mat.lacquer:kind);
        if(peak)put('pin',x+u*1.182,h-.003,z+v*1.182,.096,.029,.096,brass,mat.gilt);
      }
    }else{
      put('plate',x,h-.114,z,w+.023,.134,w+.023,seat,mat.lacquer);
      for(const s of sides){
        put('plate',x+s*w*.25,h-.035,z,w*.489,.07,w,cap,kind);
      }
    }
    const half=a/2,run=shank-.317,d1=broad?.092:.046;
    for(const s of sides)for(const t of sides){
      put('box',x+s*(half-.24*d1),run/2+.189,z+t*(half-.24*d1),
        d1,run,d1,light?0x645048:0x583028,mat.steel);
    }
    const face=z<-4?PI:x>5.6&&z<6?PI/2:x<-6?-PI/2:0;
    for(const yaw of broad?[0,PI/2,PI,3*PI/2]:[face]){
      const {lay}=courtBay(work,x,z,yaw);
      const y=peak?shank*.728:broad?shank*.47:shank*.34,k=peak?3.1:broad?2.45:1;
      const d=half+.022,s=broad?.077:.047;
      lay('stile',0,(shank+.033)*.5,half-.021,a*.416,shank-.335,.084,seat,mat.lacquer);
      for(const t of sides)lay('box',t*a*.21,(shank+.025)*.5,d-.006,s*.7,shank-.38,.059,0x8c572e,mat.gilt);
      lay('plate',0,y,d+.019,.404*k,.395*k,.091,iron,mat.steel);
      lay('ywAxle',0,y,d+.065,k,k,k,brass,mat.gilt,0,PI/2);
      lay('pin',0,y,d+.05+.035*k,.115*k,.066+.065*k,.115*k,0x614230,mat.steel,0,PI/2);
      lay('pin',0,y,d+.083+.067*k,.077*k,.029*k,.077*k,glint,mat.gilt,0,PI/2);
      if(!broad)continue;
      for(let j=0;j<8;j++){
        const f=j*PI/4;
        lay('pin',.155*k*Math.sin(f),y+.155*k*Math.cos(f),d+.063+.017*k,.067,.055,.067,glint,mat.gilt,0,PI/2);
      }
      const top=shank-.255,bottom=y+k*.267;
      const steps=Math.floor((top-bottom)/.231);
      if(steps>0)for(let j=0;j<steps;j++){
        lay('rail',0,bottom+.227*j,d+.018,.283*k,.057,.073,0x322624,mat.steel);
      }
    }
  }
}
