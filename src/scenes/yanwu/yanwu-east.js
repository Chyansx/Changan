// A raised walk separates the shaded court from the street. The two
// ceremonial standards stand on a much shorter projecting stone apron.
function yanwuEast(work){
  const {mat,put,box,sides}=work;
  const {PI}=Math;
  const {track,terrace:y,apron:a,front:b,gatePath:x,outer:east,eastStair}=yanwuPlan;
  const sand=0xe0c7a6,ochre=0xad8867,blue=0x396c68;
  const stone=mat.stoneHall,wood=mat.lacquer,brass=0xb47c40;
  const face=-PI*.5;
  yanwuPlinth(work,x,(a+b)*.5,face,b-a,east-x,y);
  yanwuFlight(work,eastStair,b);
  for(const [u,v]of [[a+.067,-18.445],[-11.871,1.173],[1.235,13.512],
    [13.577,25.901],[25.946,b-.159]]){
    yanwuParapet(work,x+.163,(u+v)*.5,face,v-u,y);
  }
  const {x:standX,z:mid,half}=yanwuPlan.flagApron,width=half*2;
  yanwuPlinth(work,standX,mid,face,width,x-standX+.018,y,0x92745b);
  const lip=standX-.111;
  for(const d of sides){
    const zz=mid+d*(half-.178);
    put('plate',lip+.195,.825,zz,.455,4.102,.446,ochre,stone);
    put('plate',lip+.177,2.973,zz,.555,.79,.611,blue,mat.china);
    put('plate',lip+.197,3.396,zz,.583,.142,.657,sand,stone);
    for(const [h,c,k]of [[2.391,blue,mat.china],[3.154,brass,mat.gilt]]){
      put('rail',(x+standX)*.5,h,mid+d*(half+.005),x-standX,.212,.144,c,k);
    }
    yanwuParapet(work,14.392,mid+d*(half-.136),0,1.323,y);
  }
  const pitch=1.727;
  put('plate',lip-.095,2.48,mid,.271,1.227,width-.249,blue,mat.china);
  for(let i=-1;i<=1;i++){
    const zz=mid+i*pitch;
    put('plate',lip-.227,2.517,zz,.164,.743,1.556,sand,stone);
    put('plate',lip-.329,2.503,zz,.123,.261,.271,brass,mat.gilt,0,0,.785);
    for(const t of sides){
      put('plate',lip-.311,2.516,zz+t*.384,.102,.127,.403,0x8e613b,mat.gilt);
    }
  }
  // Posts and an open transom remain thin enough to cast a comb of long
  // shadows across the way. Behind them the street is visible all the way
  // down to the low line of stalls rather than a solid decorated surface.
  const {palisade:edge}=yanwuPlan;
  const bay=courtBay(work,edge,0,face);
  const {lay}=bay;
  const spanA=-8.54,spanB=b-.091;
  const bays=7,length=(spanB-spanA)/bays;
  const brown=0x643124,red=0x843523;
  for(let j=0;j<=bays;j++){
    const u=spanA+length*j;
    const high=j===2||j===5;
    const cap=high?11.092:8.476;
    lay('stile',u,(cap+y)*.5,0,.391,cap-y+.042,.413,red,wood);
    lay('plate',u,y+.296,0,.581,.602,.623,ochre,stone);
    lay('plate',u,cap-.033,0,.464,.154,.483,brown,wood);
    lay('plate',u,cap+.053,0,.493,.043,.522,brass,mat.gilt);
    for(const t of sides)lay('box',u+t*.124,cap*.5+y*.5,.209,.029,cap-y-.162,.029,
      0x9f693d,mat.gilt);
    if(high){
      lay('plate',u,cap-.097,0,.934,.372,.824,brown,wood);
      lay('plate',u,cap+.133,0,1.413,.173,1.017,red,wood);
      lay('plate',u,cap+.282,0,1.673,.168,1.142,0x315644,mat.glaze);
      lay('cap',u,cap+.353,0,.363,.584,.361,0xcca15a,mat.gilt);
    }else{
      lay('cap',u,cap+.314,0,.196,.48,.201,brass,mat.gilt);
    }
    if(j===bays)continue;
    const c=u+length*.5;
    for(const [h,k,l,col]of [[y+.225,.372,.222,brown],[y+.455,.085,.259,red],
      [6.688,.126,.216,red],[7.242,.284,.346,brown],[7.429,.088,.277,red]]){
      lay('rail',c,h,0,length+.025,k,l,col,wood);
    }
    const n=14;
    for(let i=0;i<n;i++){
      const v=c+((i+.5)/n-.5)*(length-.332),t=7.971+.077*Math.cos(i*.742);
      lay('stile',v,(t+y)*.5,0,.159,t-y,.184,0x91492e,wood);
      lay('plate',v,t-.026,0,.166,.177,.196,0xa26936,mat.gilt);
      lay('shield',v,t+.114,0,.169,.225,.171,brown,wood);
      if(i%2===0)lay('shield',v,7.263,.188,.132,.144,.082,brass,mat.gilt);
    }
  }
  // Set a real stone threshold along the outside edge of the palisade.
  box(edge+.269,y-.008,(spanA+spanB)*.5,.562,.113,spanB-spanA+.48,ochre,stone);
  for(const s of sides){
    const d=eastStair+s*2.143;
    put('stile',d,(track+y)*.5,b-.123,.264,y-track+.135,.381,ochre,stone);
  }
}
