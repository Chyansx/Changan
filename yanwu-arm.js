// The bearing sits against the centre pier. A forked brass casting
// cradles a much darker beam, leaving daylight between the two rails.
function yanwuArm(work){
  const {put,mat,sides,turned,roundBeam}=work;
  const {PI,sin,cos}=Math;
  const {x,y,z}=yanwuPlan.booth,seat=y-.431;
  const gold=0xe5b562,brass=0xc2833b,edge=0xa4632d,old=0x8b512d;
  const iron=0x4c392d,red=0x85411f,metal=mat.gilt;
  const axis=-19.11,pivot=14.712;
  const axle=(name,u,h,w,len,c,k)=>put(name,u,h,z,w,len,w,c,k,0,0,PI/2);
  put('plate',-19.643,13.964,z,.758,4.027,2.067,iron,mat.steel);
  put('plate',-19.343,13.929,z,.577,3.713,1.77,red,mat.lacquer);
  for(const s of sides){
    const zz=z+.776*s;
    put('plate',-19.141,13.852,zz,.541,4.12,.148,old,metal);
    put('plate',-19.246,15.577,zz,.664,.463,.127,edge,metal,0,.616);
    put('plate',-19.247,12.158,zz,.673,.471,.131,edge,metal,0,-.619);
  }
  axle('shaft',axis,pivot,1.315,2.455,old,metal);
  axle('shaft',axis,pivot,1.106,2.561,iron,mat.steel);
  axle('shaft',axis,pivot,.876,2.613,brass,metal);
  const girder=[[-19.48,14.287],[-19.597,14.627],[-19.452,15.061],[-18.062,16.198],
    [-16.45,17.334],[-14.583,18.447],[-12.714,19.399],[-10.401,20.302],
    [-8.222,20.93],[-6.521,21.262],[-5.057,21.413],[-3.012,21.434],
    [-3.001,20.819],[-5.675,20.596],[-8.75,19.94],[-11.217,19.116],
    [-13.12,18.213],[-15.386,16.879],[-17.11,15.575],[-18.85,14.129]];
  yanwuCarving(work,'ywGirder',girder,.856,.042);
  put('ywGirder',0,0,z,1,1,1,red,mat.lacquer);
  // A pair of returning scrolls rises into the main casting. The lower
  // one turns back into the pivot rather than terminating in the air.
  const casting=courtCasting(work,'ywFiligree');
  function bothFaces(points,color,kind,edges=[]){
    casting.leaf(points,color,kind,edges);
    // Flip the crest as well as the spine to put the raised wire on the
    // exposed face. The two sides then share a metal batch and a draw call.
    casting.leaf(points.map(([x,h,d,w,t])=>[x,h,-d,w,t,PI]),
      color,kind,edges.map(([offset,...rest])=>[-offset,...rest]));
  }
  const wire=[[.673,.034,gold],[-.667,.021,old]];
  bothFaces([[-19.118,14.552,.446,.519,.176],[-16.724,16.65,.445,.655,.151],
    [-15.297,17.677,.44,.468,.144],[-14.568,18.175,.437,.327,.167],
    [-12.208,19.33,.435,.346,.172],[-9.741,20.276,.432,.323,.138],
    [-7.336,20.911,.425,.24,.13],[-5.25,21.178,.424,.251,.129],
    [-3.363,21.167,.395,.224,.103]],brass,metal,wire);
  bothFaces([[-18.847,14.62,.445,.359,.243],[-17.647,14.858,.427,.246,.197],
    [-15.845,15.48,.395,.195,.19],[-14.27,16.529,.412,.218,.173],
    [-12.359,17.755,.41,.319,.161],[-10.346,18.689,.397,.296,.173],
    [-8.577,19.364,.422,.257,.152],[-7.136,19.861,.435,.229,.127],
    [-5.788,20.422,.414,.173,.132],[-5.462,20.836,.452,.148,.115]],
    edge,metal,wire);
  bothFaces([[-16.008,16.963,.462,.33,.15],[-16.829,15.935,.464,.375,.145],
    [-17.183,15.513,.522,.237,.186],[-16.991,14.82,.486,.282,.243],
    [-16.463,14.785,.459,.209,.191],[-16.249,15.109,.474,.111,.108],
    [-16.621,15.172,.471,.026,.057]],gold,metal,[[-.39,.033,old]]);
  bothFaces([[-9.456,18.998,.447,.295,.178],[-9.135,18.638,.458,.311,.183],
    [-8.318,18.56,.459,.27,.189],[-7.671,19.047,.465,.277,.185],
    [-7.154,18.947,.471,.26,.159],[-6.833,18.521,.482,.191,.157],
    [-6.166,18.527,.444,.236,.146],[-5.533,18.895,.424,.016,.047]],brass,metal,wire);
  bothFaces([[-9.981,18.829,.446,.203,.152],[-8.854,17.878,.46,.319,.168],
    [-7.981,17.85,.448,.244,.171],[-7.467,18.593,.451,.19,.139]],brass,metal,wire);
  bothFaces([[-10.945,18.304,.423,.172,.17],[-12.132,18.172,.469,.245,.199],
    [-13.874,17.181,.472,.194,.182],[-13.881,16.537,.467,.155,.14],
    [-13.419,16.64,.459,.164,.147],[-13.401,16.902,.442,.029,.045]],brass,metal);
  bothFaces([[-19.367,11.115,.82,.078,.073],[-18.903,11.331,.853,.205,.135],
    [-18.404,12.608,.823,.239,.155],[-18.452,13.317,.771,.222,.223],
    [-19.109,14.394,.795,.365,.255],[-19.76,14.912,.797,.16,.157]],
    old,metal,[[0,.049,gold]]);
  bothFaces([[-19.351,13.875,.813,.174,.198],[-18.802,13.172,.87,.148,.19],
    [-18.797,12.454,.868,.148,.179],[-19.126,12.189,.829,.049,.062]],brass,metal);
  casting.finish(0,0,z);
  for(const [u,h,rise]of [[-15.356,16.415,1.35],[-12.323,18.192,1.179],[-8.047,19.896,.973],
    [-7.543,20.061,.942],[-7.008,20.224,.915],[-6.482,20.389,.895]]){
    put('plate',u,h,z,.165,rise,.824,old,metal,0,u<-10?-.568:-.294);
    axle('pole',u,h,.196,1.132,gold,metal);
  }
  for(const s of sides){
    put('orb',axis,pivot,z+s*1.261,.612,.612,.299,gold,metal);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      put('pin',axis+.502*sin(a),pivot+.502*cos(a),z+s*1.289,.112,.116,.112,gold,metal,0,0,PI/2);
    }
  }
  // The thrust bearing meets the flat underside of the timber platform.
  turned('ywThrust',[[.169,-.862],[.418,-.776],[.586,-.583],[.649,-.528],[.666,-.47],
    [.585,-.421],[.587,-.228],[.614,-.167],[.681,-.142],[.688,-.074],[.618,-.024],[.483,.01]],40);
  put('ywThrust',x,seat,z,1,1,1,brass,metal);
  put('shaft',x,seat-.289,z,1.026,.615,1.026,iron,mat.steel);
  put('pole',x,seat-.938,z,.327,.932,.327,red,mat.lacquer);
  for(let i=0;i<2;i++){
    const h=seat-.831-.263*i;
    put('pole',x,h,z,.602-.186*i,.136,.602-.186*i,brass,metal);
  }
  const lamp=seat-1.942;
  put('cap',x,lamp,z,.807,1.116,.807,0xffcf88,mat.lamp,0,0,PI);
  for(const s of sides)put('pole',x,lamp+s*.554,z,.965+.206*s,.142,.965+.206*s,old,metal);
  for(let i=0;i<8;i++){
    const a=PI*i/4;
    roundBeam([x+.456*sin(a),lamp+.586,z+.456*cos(a)],
      [x+.347*sin(a),lamp-.623,z+.347*cos(a)],.047,iron,mat.steel);
  }
  put('cap',x,lamp-.706,z,.697,.234,.697,iron,mat.steel,0,0,PI);
}
