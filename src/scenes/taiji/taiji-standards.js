// The pole is behind the upper silk. The lower two streamers turn about
// the same brass spindle and separate below the short central panel.
function taijiStandards(work){
  const {mat:m,geo,put,turned,patch,roundBeam,sides}=work,b=taijiPaint;
  const {PI,abs,sin,cos,min,max}=Math;
  const crest=courtCasting(work,'tjEnsignCrest');
  crest.pair([[.018,-.133,.063,.036,.027],[.218,.044,.031,.067,.067],
    [.472,.163,.019,.036,.044],[.59,.334,-.057,.006,.007]],b.ochre,m.burnished,[[.42,.012,b.wire]],3);
  crest.pair([[.071,-.059,.024,.044,.036],[.391,-.037,.005,.038,.03],
    [.612,.091,-.019,.043,.049],[.817,.125,-.148,.007,.008]],b.leaf,m.gilt,[],4);
  turned('tjEnsignPlinth',[[.334,-.033],[.485,.01],[.521,.086],[.521,.142],[.497,.193],
    [.449,.218],[.416,.293],[.416,.354],[.362,.397],[.326,.483],[.326,.592],[.265,.626],[.074,.627]],12);
  turned('tjEnsignCuff',[[.105,0],[.159,.006],[.192,.042],[.192,.096],[.17,.117],
    [.152,.132],[.149,.237],[.176,.252],[.173,.291],[.104,.316]],20);
  // Both diameters use the same facet angles. A low-sided cylinder would
  // dip through the cuff between its vertices and break the inlay.
  turned('tjEnsignBand',[[.144,.157],[.157,.161],[.161,.167],[.156,.172],
    [.156,.198],[.161,.203],[.157,.209],[.144,.213]],20);
  turned('tjEnsignFerrule',[[.045,0],[.082,.031],[.085,.08],[.079,.104],[.054,.116],
    [.056,.188],[.104,.216],[.117,.241],[.103,.269],[.096,.293],[.059,.307],[.021,.336]],16);
  const segments=32,h=6.76,w=1.49;
  function fabric(id,part){
    // Leave the two narrow tails free at the foot. A folded hem, relief
    // selvage and the stitched sleeve belong to each actual piece of silk.
    const name='tjEnsignSilk'+id+'_'+part;
    if(geo[name])return name;
    const cols=part?10:24;
    const a=part===1?.762:0,span=part?.238:1;
    const phase=.431+id*1.993;
    patch(name,cols+4,segments+8,(u,v)=>{
      const i=Math.round(u*(cols+4))-2,j=Math.round(v*(segments+8));
      const q=min(1,max(0,i/cols)),k=min(1,j/segments);
      const edge=max(0,-i,i-cols),allowance=[0,.006,.014][edge];
      const weave=a+span*q;
      const d=weave*2-1;
      const free=(1-k)**1.39;
      const loop=PI*max(0,j-segments)/8;
      const point=part?.063+.096*abs(2*q-1):.413+.219*abs(d)**1.32;
      const low=k*(1-point)+point;
      const slack=1.-k**4;
      const fall=sin(PI*k)*.83+.28*slack;
      const wave=sin(4.79*d+1.24*k+phase)*.063+sin(11.39*d-.33*k+.27*phase)*.018;
      const fine=.012*sin(18.47*d+1.553*k+phase);
      const x=w*d*.5+(q-.5)*[0,.011,-.003][edge]+free*((part?part*.118:0)+.088*cos(k*4+phase));
      const y=h*(low-1)+(.079-allowance)*sin(loop)+free*(.038*cos(d*3.7+phase)+.055*part*d);
      const z=part?-.078:.029;
      const billow=.097*fall*sin(4.26*k+phase)+.098*free*sin(6.11*k+part+.32*phase);
      return [x,y,z+slack*(wave+fine)+billow+(.079-allowance)*cos(loop),weave,low+loop*.079/h];
    });
    return name;
  }
  return (x,y,z,yaw,height,id)=>{
    const {at,lay}=courtBay(work,x,z,yaw),top=y+height-.374;
    const hue=id%2?0x393348:0x432637;
    const pitch=(height-1.024)/h;
    lay('plate',0,y+.078,0,1.254,.183,1.258,0x535756,m.ashlar);
    lay('plate',0,y+.193,0,1.13,.089,1.136,b.brass,m.bronze);
    lay('tjEnsignPlinth',0,y+.23,0,1,1,1,0x37484e,m.iron);
    lay('pole',0,y+.561,0,.864,.054,.864,b.ochre,m.inlay);
    lay('pole',0,y+.847,0,.548,.112,.548,b.brass,m.bronze);
    lay('shaft',0,(y+.73+top)/2,0,.205,top-y-.59,.205,b.oxide,m.lacquer);
    for(const dy of [y+.858,y+1.26,top-1.071,top-.394]){
      lay('tjEnsignCuff',0,dy,0,1,1,1,b.ochre,m.burnished);
      lay('tjEnsignBand',0,dy,0,1,1,1,b.wire,m.inlay);
    }
    for(let i=0;i<8;i++){
      const theta=PI*i/4;
      lay('bead',.362*sin(theta),y+.602,.362*cos(theta),.087,.097,.087,b.leaf,m.gilt);
    }
    lay('plate',0,top-.071,.163,.388,.246,.625,b.umber,m.sandal);
    lay('pole',0,top,.334,.14,2.073,.14,b.brass,m.bronze,PI/2);
    lay('pole',0,top,.227,.157,1.898,.157,b.ink,m.ebony,PI/2);
    lay('bead',0,top+.001,.399,.224,.254,.198,b.leaf,m.gilt);
    crest.finish(...at(0,top+.067,.335),yaw);
    for(const s of sides){
      lay('tjEnsignFerrule',s*.851,top,.334,1,1,1,b.leaf,m.gilt,-s*PI/2);
      lay('plate',s*.799,top,.271,.106,.227,.329,b.brass,m.bronze);
      lay('pin',s*.798,top,.436,.059,.059,.059,b.wire,m.gilt,0,PI/2);
      roundBeam(at(s*.819,top-.029,.219),at(0,top-.971,.019),.025,b.ochre,m.burnished);
      for(let j=0;j<4;j++)lay('pin',s*(.811+.029*j),top,.325,.174,.017,.174,b.leaf,m.inlay,PI/2);
    }
    for(const part of [-1,1,0]){
      const key=fabric(id,part);
      lay(key,0,top,.305,1,pitch,1,part?0x413b4e:hue,m.standard);
    }
  };
}
