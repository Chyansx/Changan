// The side towers mark the junction between the outer aisles. Drawers
// are cut to an octagonal plan; a conical tiled roof sits on the drum.
function fanwuCarousels(work){
  const {T,geo,put,mat,sides,patch,turned}=work;
  const {PI,sin,cos}=Math;
  const wood=0x632e28,ink=0x30201d,green=0x224b40,blue=0x345f5b;
  const iron=0x795335,brass=0xc38e52,light=0xe4bb76;
  const {steel,jadePaint,gilt,lacquer}=mat;
  geo.fwBayBody=new T.CylinderGeometry(1.384,1.384,1,8);
  turned('fwBayFoot',[[.883,0],[1.415,0],[1.473,.059],[1.486,.168],[1.414,.216],
    [1.405,.313],[1.349,.386],[1.258,.401]],8);
  function tile(u,t){
    const a=u*PI*2;
    const rib=cos(a*56),lift=.021*rib+.015*Math.max(rib,0);
    const r=.093+1.657*t;
    const y=3.674+.707*(1-t)**1.814+lift*t+.068*cos(8*a)*t*t*t;
    return [sin(a)*r,y,cos(a)*r,56*u,5*t];
  }
  patch('fwBayHips',224,12,tile);
  // The scalloped tiles seat on a shaped fascia. Its top edge follows
  // the tenth roof row exactly; a flat timber ring would clip each valley.
  patch('fwBayFascia',224,1,(u,t)=>{
    const [x,y,z]=tile(u,10/12);
    return [x,t?3.561:y,z,14*u,t];
  });
  turned('fwBayFinial',[[.209,0],[.293,.051],[.237,.087],[.108,.123],[.127,.211],
    [.174,.27],[.147,.387],[.057,.436],[.011,.601]],14);
  for(const [id,[x,z]]of fanwuPlan.carousels.entries()){
    put('fwBayFoot',x,0,z,1,1,1,0x7d6959,mat.stoneHall);
    put('fwBayBody',x,1.902,z,1,3.172,1,ink,mat.blackwood);
    for(const [h,r,w,c,k]of [[.433,1.033,.138,iron,steel],[.518,1.011,.04,brass,gilt],
      [1.767,1.013,.068,iron,steel],[2.41,1.049,.063,brass,gilt],
      [3.181,1.018,.103,wood,lacquer],[3.404,1.069,.259,green,jadePaint],
      [3.521,1.146,.064,brass,gilt],[3.554,1.218,.063,wood,lacquer]]){
      put('fwBayBody',x,h,z,r,w,r,c,k);
    }
    put('fwBayHips',x,0,z,1,1,1,id%2?green:blue,mat.glaze);
    put('fwBayFascia',x,0,z,1,1,1,ink,mat.blackwood);
    put('fwBayFinial',x,4.328,z,1,1,1,brass,gilt);
    for(let j=0;j<8;j++){
      const a=(j+.5)*PI/4;
      const {lay}=courtBay(work,x,z,a);
      lay('stile',-.519,1.957,1.272,.112,3.16,.155,wood,lacquer);
      lay('stile',-.514,1.982,1.353,.051,2.832,.027,iron,gilt);
      lay('rail',0,3.406,1.365,.978,.139,.059,ink,mat.blackwood);
      if((j+id)%3===1)lay('plate',0,3.398,1.405,.416,.093,.031,brass,gilt);
      // These coloured wooden faces hold small square brass pulls.
      const open=(id+j)%4===0;
      for(let k=0;k<7;k++){
        const y=.691+k*.297;
        if(open&&k===6)continue;
        lay('rail',0,y,1.286,.89,.252,.107,k%3?0x73372c:0x633025,lacquer);
        lay('rail',0,y+.013,1.352,.182,.082,.045,iron,steel);
        lay('pin',0,y+.019,1.385,.041,.036,.041,light,gilt,0,PI/2);
      }
      lay('plate',0,2.924,1.297,.901,.409,.122,open?0xffbc70:0x2d4c41,open?mat.lamp:jadePaint);
      for(const sign of sides){
        lay('rail',0,2.937+sign*.184,1.358,.921,.041,.058,brass,gilt);
        lay('stile',.207*sign,2.932,1.341,.044,.417,.113,iron,steel);
      }
      lay('rail',0,2.919,1.361,.922,.033,.087,wood,lacquer);
    }
  }
}

// Records on the reverse side of the store. The central pigeonholes
// contain only a few boxed returns; the upper shutters are closed.
function fanwuArchives(work){
  const {sides,mat,roundBeam}=work;
  const {PI}=Math;
  const teak=0x663527,red=0x7e392b,green=0x285340,ash=0x404241,coal=0x372221;
  const brass=0xb38a4f,bronze=0x7e5636;
  const {lacquer,gilt,steel,blackwood}=mat;
  for(const [i,[x,z,yaw]]of fanwuPlan.archives.entries()){
    const {lay,at}=courtBay(work,x,z,yaw);
    const colour=i%3?teak:green;
    lay('box',0,1.955,-.402,4.113,3.904,.163,coal,blackwood);
    for(const k of sides){
      lay('stile',k*2.024,1.976,0,.159,3.951,.889,colour,lacquer);
      lay('stile',k*2.023,1.966,.439,.073,3.528,.052,bronze,steel);
      lay('stile',k*.728,1.493,-.041,.113,2.752,.739,teak,blackwood);
      for(const s of sides){
        lay('plate',k*2.021,.127,s*.354,.236,.252,.244,bronze,steel);
        lay('plate',k*2.019,.246,s*.354,.243,.059,.271,brass,gilt);
        lay('plate',k*2.019,3.561,s*.354,.243,.091,.271,brass,gilt);
      }
    }
    for(const [y,h,c]of [[.261,.107,teak],[.962,.086,teak],[1.541,.083,coal],[2.158,.078,colour],
      [2.805,.166,teak],[3.829,.24,colour],[4.021,.196,coal],[4.138,.073,bronze]]){
      const w=y<3.9?4.124:4.483;
      lay('rail',0,y,0,w,h,.953,c,lacquer);
      lay('rail',0,y-.013,.478,w-.123,.029,.031,brass,gilt);
    }
    for(let j=-2;j<=2;j++){
      const u=j*.773;
      lay('plate',u,3.278,.039,.752,.911,.756,colour,lacquer);
      lay('plate',u,3.278,.421,.644,.768,.059,coal,blackwood);
      lay('plate',u,3.282,.455,.568,.684,.014,green,mat.jadePaint);
      lay('plate',u+.196,3.293,.471,.078,.181,.039,brass,gilt);
      lay('bead',u+.196,3.302,.495,.059,.056,.042,bronze,steel);
      for(const s of sides)lay('rail',u,3.276+.294*s,.475,.482,.028,.034,bronze,gilt);
    }
    for(let j=-1;j<=1;j++){
      const u=j*1.344;
      const y=.318;
      lay('rail',u,y+.273,0,1.127,.551,.57,green,mat.jadePaint);
      lay('rail',u,y+.471,0,1.146,.041,.604,bronze,steel);
      for(const s of sides)lay('stile',u+s*.407,y+.27,.297,.067,.537,.055,brass,gilt);
      lay('plate',u,y+.409,.313,.133,.151,.043,brass,gilt);
      for(let k=0;k<3;k++){
        const h=[1.005,1.584,2.197][k];
        const q=i+2*j+5*k+3;
        if(q%5===0)continue;
        if(q%3===1){
          for(let a=0;a<4;a++){
            const l=u+(a-1.5)*.245;
            lay('plate',l,h+.186,.027,.225,.372,.619,a%3?teak:ash,lacquer);
            lay('plate',l,h+.28,.346,.17,.089,.025,brass,gilt);
            lay('pin',l,h+.276,.371,.029,.047,.029,bronze,steel,0,PI/2);
          }
        }else{
          for(let a=0;a<3+(q%2);a++){
            const mid=h+.061+a*.122;
            const length=.827+.106*Math.sin(a*.665+q);
            lay('rail',u,mid,0,length,.122,.554,a%2?0xb09167:0xe1c498,mat.paper);
            for(const b of sides)lay('rail',u+length*.286*b,mid,0,.031,.132,.571,red,mat.hide);
            lay('rail',u,mid+.048,0,length+.032,.027,.576,q%2?green:ash,mat.felt);
          }
        }
      }
    }
    // The two diagonals brace the exposed back of a freestanding unit.
    for(const s of sides)roundBeam(at(0,3.746,-.492),at(1.977*s,.387,-.492),.047,teak,blackwood,'box');
  }
}
