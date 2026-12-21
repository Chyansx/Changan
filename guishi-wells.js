// The buried piers bend around older foundations. Each course is a
// separate dressed stone. A single section, including the two rebates,
// follows the offset of the shaft through the change of direction.
function guishiFoldedPier(work,name,x,z,yaw,width,stations,stone){
  const {T,geo,put,beam,mat}=work;
  const bay=courtBay(work,x,z,yaw),p=guishiPaint,{at,lay}=bay;
  const pts=[],uv=[],faces=[],r=guishiRandom(83662+name.length);
  const corners=[[-.5,-.38],[-.38,-.5],[.38,-.5],[.5,-.38],[.5,.38],
    [.389,.485],[.309,.485],[.268,.416],[.216,.412],[.179,.481],
    [-.179,.481],[-.216,.412],[-.268,.416],[-.309,.485],[-.389,.485],[-.5,.38]];
  // Read along the rim clockwise as seen from above. The bevel around
  // a course is inset on both sides of the mortar bed.
  const caps=T.ShapeUtils.triangulateShape(corners.map(p=>new T.Vector2(...p)),[]);
  const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const vertex=([a,b],[h,u,k,d=0],inset)=>[u+a*(width*k-inset),h,d+b*(width*k-inset)];
  for(let n=1;n<stations.length;n++){
    const L=stations[n-1],R=stations[n],H=R[0]-L[0];
    const count=Math.ceil(H/(1.973+width*.256));
    for(let i=0;i<count;i++){
      const A=blend(L,R,i/count),B=blend(L,R,(i+1)/count);
      const f=Math.min(.083,.0121*width)*count/H;
      const bevel=.045+.044*r();
      for(let j=0;j<corners.length;j++){
        const a=corners[j],b=corners[(j+1)%corners.length];
        let last=false;
        for(const [t,h]of [[0,bevel],[f,0],[1-f,0],[1,bevel]]){
          const q=blend(A,B,t);
          const base=pts.length/3;
          pts.push(...vertex(a,q,h),...vertex(b,q,h));uv.push(j,q[0],j+1,q[0]);
          // On this clockwise section the outside faces from the bed
          // towards the next course, then along the rim.
          if(last)faces.push(base-2,base,base-1,base,base+1,base-1);
          last=true;
        }
      }
      if((i===0&&n===1)||(i===count-1&&n===stations.length-1)){
        // The cap follows the recesses. Keep the end grain normals
        // independent from the side bevels.
        const bottom=n===1&&i===0,station=bottom?A:B,base=pts.length/3;
        for(const [a,b]of corners){
          pts.push(...vertex([a,b],station,bevel));uv.push(.5+a,.5+b);
        }
        for(const [a,b,c]of caps)
          if(bottom)faces.push(base+a,base+b,base+c);else faces.push(base+c,base+b,base+a);
      }
      // Narrow joints do not wrap the entire course. They follow the
      // rebates and leave the centre block legible from the tram.
      for(const s of [-1,1]){
        const stripe=[s*.243,.418];
        beam(...at(...vertex(stripe,A,.008)),...at(...vertex(stripe,B,.008)),
          width*.035,n%3?p.iron:p.copper,mat.bronze);
        if(i===0&&n%2===1){
          const [u,h,d]=vertex([s*.339,.48],A,.002);
          lay('plate',u,h,d,width*.096,.49,width*.045,p.iron,mat.iron);
          lay('pin',u,h,d+width*.028,.132,.157,.132,p.brass,mat.bronze,0,Math.PI*.5);
        }
      }
    }
  }
  geo[name]=work.surfaceGeometry(pts,uv,faces);
  put(name,x,0,z,1,1,1,stone,mat.ashlar,yaw);
  for(const [i,[y,u,k,d]]of stations.entries()){
    if(!i||i===stations.length-1||i%2===0||width>5&&y>5&&y<18)continue;
    for(const [dy,w,h,c,m]of [[-.264,1.02,.216,p.iron,mat.iron],[0,1.053,.358,p.slate,mat.ashlar],
      [.214,1.048,.089,p.copper,mat.bronze],[.37,1.023,.151,p.iron,mat.ironwood]])
      lay('plate',u,y+dy,d,width*w*k,h,width*w*k,c,m);
  }
  // The upper collars carry the beams of the daylight wells. The centre
  // of the bearing follows the offset of the last course, not the footing.
  const [cap,u,k,d]=stations[stations.length-1],w=k*width;
  lay('plate',u,cap-.663,d,w*1.082,.514,w*1.082,p.iron,mat.iron);
  lay('plate',u,cap-.391,d,w*1.093,.118,w*1.093,p.copper,mat.bronze);
  lay('plate',u,cap+.124,d,w*1.306,.546,w*1.306,p.slate,mat.ashlar);
  for(const s of [-1,1]){
    lay('rail',u,cap+.517,d+s*w*.333,w*1.573,.413,.682,p.wood,mat.ironwood);
    for(const t of [-1,1]){
      beam(...at(u+t*.361*w,cap-2.187,d+s*.333*w),
        ...at(u+t*.712*w,cap+.373,d+s*.333*w),.396,p.iron,mat.ironwood);
    }
  }
  if(cap<40)lay('plate',u,(40.9+cap)*.5,d,w*.937,40-cap,w*.937,p.slate,mat.ashlar);
  return bay;
}

function guishiWells(work){
  const {put,mat,box,beam,roundBeam,line,sides}=work,p=guishiPaint;
  const {PI}=Math;
  const pier=(...args)=>guishiFoldedPier(work,...args);
  pier('gsWeirNear',-42.942,-7.233,PI/2-.117,6.43,[
    [-15,-2.712,1.112,0],[7.82,-2.574,.994,0],[10.144,.446,.957,.591],
    [13.844,3.192,.918,1.55],[15.241,3.654,.904,1.723],[24.714,3.854,.881,.583],
    [32.807,3.857,1.114,.186],[41,3.401,1.166,.021]
  ],0x65594c);
  pier('gsWeirMiddle',-47.86,-20.347,PI/2+.102,7.011,[
    [-17,2.46,1.093,.218],[6.473,2.521,1.132,.226],[10.288,1.864,1.008,.037],
    [13.708,-.784,.94,.629],[15.669,-2.026,.918,1.439],[22.273,-2.332,.996,1.519],
    [30.782,-2.832,.871,1.012],[43,-2.832,1.133,.551]
  ],0x514f4a);
  pier('gsWeirNorth',-41.931,-30.213,PI/2+.077,5.812,[
    [-15,2.003,1.186,.042],[4.289,1.854,1.017,.349],[7.184,.896,.982,1.014],
    [9.754,-1.413,.944,1.364],[12.641,-2.398,.901,.931],[23.072,-2.398,.839,.176],
    [32.215,-1.492,1.155,.259],[43,-1.42,1.176,.068]
  ],0x685e50);
  // A shelf on the sheltered face of the central pier. Its small door
  // and two lamps show the scale of the surrounding masonry.
  const lookout=courtBay(work,-43.117,-18.284,1.638);
  lookout.lay('plate',0,8.237,0,9.485,.413,4.912,p.stone,mat.ashlar);
  lookout.lay('rail',0,8.372,2.393,9.691,.251,.273,p.wood,mat.ironwood);
  lookout.lay('plate',.78,10.168,-1.114,3.438,3.531,.673,p.ebony,mat.ironwood);
  for(const k of [-3.884,-1.826,.371,2.609,4.267]){
    const root=[-47.46,4.066,-22.12-.452*k];
    beam(...lookout.at(k,8.197,2.371),...root,.399,p.wood,mat.oak);
    beam(...lookout.at(k,8.143,-2.14),...root,.285,p.ebony,mat.ironwood);
    beam(...lookout.at(k,8.13,2.39),...lookout.at(k,8.13,-2.39),.325,p.wood,mat.ironwood);
    lookout.lay('stile',k,8.923,2.345,.144,1.154,.128,p.iron,mat.bronze);
  }
  for(const h of [8.641,9.372])lookout.lay('rail',0,h,2.37,9.467,.077,.081,p.teak,mat.ironwood);
  for(const s of sides){
    lookout.lay('stile',s*4.651,8.893,2.37,.136,1.157,.171,p.wood,mat.ironwood);
    for(const h of [8.641,9.372])lookout.lay('rail',s*4.651,h,.022,.103,.081,4.835,p.wood,mat.oak);
    lookout.lay('stile',s*4.651,8.893,-2.348,.136,1.157,.171,p.wood,mat.ironwood);
  }
  lookout.lay('rail',-.496,9.318,-2.348,8.453,.098,.139,p.wood,mat.ironwood);
  for(const h of [7.632,7.948])
    beam(...lookout.at(-4.311,h,-2.12),...lookout.at(4.558,h,-2.12),.438,p.iron,mat.iron);
  for(const u of [-2.841,-1.846,-.643,1.876])
    beam(...lookout.at(u,7.904,-2.13),-47.1,7.871,-21.882-u*.588,.394,p.iron,mat.bronze);
  for(const s of sides){
    lookout.lay('stile',.781+s*1.633,10.142,-.616,.342,3.495,.507,p.stone,mat.ashlar);
    lookout.lay('plate',.781+s*.711,10.007,-.747,1.408,3.042,.157,p.wood,mat.ironwood);
    guishiLantern(work,...lookout.at(.781+s*1.63,10.947,-.13),.241,.471,.591,0xc28341,true);
  }
  lookout.lay('rail',.78,11.816,-.678,4.049,.419,1.449,p.iron,mat.bronze);
  lookout.lay('box',.78,10.121,-1.841,3.431,3.523,1.278,p.iron,mat.ironwood);
  for(const u of [-.831,.142,.771,1.419,2.398])
    lookout.lay('stile',u,10.313,-.631,.121,2.923,.207,p.wood,mat.oak);
  for(const h of [8.681,10.095,11.127])
    lookout.lay('rail',.78,h,-.592,3.418,.149,.174,p.teak,mat.oak);

  // The track rests on two saddles with a transverse iron head plate.
  // Leave the hung cabin clear all the way down to the guide sheave.
  const {lift}=guishiPlan;
  for(const [i,z]of [3,-34.44].entries()){
    const x=lift.x;
    const support=courtBay(work,x,z,0);
    guishiPier(work,x,z,0,33.172,2.714,-13.477);
    for(const [i,[h,w,d,k,c]]of [
      [19.507,4.639,3.912,mat.iron,p.iron],[19.741,4.328,3.811,mat.ashlar,p.slate],
      [19.852,1.789,1.516,mat.iron,p.iron],[19.967,1.519,1.213,mat.bronze,p.copper]
    ].entries())put('plate',x,h,z,w,[.294,.188,.169,.109][i],d,c,k);
    for(const s of sides){
      support.lay('stile',s*1.904,19.713,0,.224,1.417,.217,p.iron,mat.iron);
      support.lay('gsAxle',s*1.906,20.412,0,.349,.158,.349,p.brass,mat.bronze);
      beam(x+s*1.954,19.505,z,x+s*.916,17.146,z,.286,p.copper,mat.bronze);
      for(const k of sides)beam(x+s*.87,16.719,z+.68*k,x+s*1.543,19.423,z+1.566*k,.241,p.ebony,mat.ironwood);
    }
    const sign=i?1:-1;
    beam(x+.861,17.149,z,x+4.532,22.047,z+sign*.784,.386,p.iron,mat.iron);
    beam(x+.923,19.216,z,x+4.67,22.011,z+sign*.784,.311,p.wood,mat.oak);
    beam(x,19.572,z,x+1.663,22.277,z+sign*.784,.227,p.teak,mat.ironwood);
    beam(x+1.539,22.212,z+sign*.784,x+4.85,22.212,z+sign*.784,.444,p.iron,mat.iron);
  }
  // Ship stays hang from a separate gantry outboard of the two coaches.
  const X=-31.55;
  for(const [y,h,r]of [[22.013,.387,.347],[22.401,.356,.226],[23.315,.166,.167]])
    put('rail',X,y,-15.72,39.477,h,r,p.wood,y===22.401?mat.oak:mat.ironwood,PI*.5);
  for(let i=0;i<=18;i++){
    const z=3.784-39.008*i/18;
    put('stile',X,22.619,z,.183,1.581,.183,p.iron,mat.iron);
    put('plate',X,22.076,z,.424,.216,.349,p.copper,mat.bronze);
    if(i)beam(X,22.468,z,X,23.338,z+39.008/18,.137,p.teak,mat.ironwood);
  }
  for(const z of [-11.65,-15.4]){
    put('plate',X,21.762,z,.414,.304,.473,p.iron,mat.iron);
    put('gsLoop',X,21.43,z,.582,.583,.656,p.brass,mat.bronze,PI*.5);
    for(const s of sides){
      const offset=s*.216;
      roundBeam([X,13.245,z],[X,21.372,z+offset],.023,p.ebony,mat.cord,'rod');
      put('pin',X,21.419,z+offset,.124,.188,.124,p.brass,mat.bronze);
    }
    for(const y of [13.29,13.384,13.455,21.082])put('gsAxle',X,y,z,.139,.058,.157,p.copper,mat.copper);
  }
  // Both diagonals sit on the same ledger. Its heel crosses the
  // north face of the cargo tower, below the hanging trolley.
  put('rail',-36.07,16.98,8.205,1.932,.367,.429,p.wood,mat.ironwood);
  for(const s of sides){
    beam(-36.07+s*.284,17.,8.22,-36.07+s*.724,19.351,3.81,.393,p.iron,mat.iron);
    put('plate',-36.07+s*.295,17.,8.19,.516,.474,.509,p.iron,mat.iron);
    put('pin',-36.07+s*.295,16.98,7.931,.099,.197,.099,p.brass,mat.bronze,0,PI/2);
  }

  // Bearing piers of the shop, the high stair, and the bell freightway.
  for(const [x,z,r,h,yaw]of [[-17.63,-36.273,3.556,21.071,.017],[23.817,-35.316,3.561,19.41,-.462]]){
    guishiPier(work,x,z,yaw,h+14.28,r,-14.28);
    put('plate',x,h-.17,z,r*1.487,.451,r*1.421,p.iron,mat.iron,yaw);
    beam(x,13.541,z,x,16.543,z+1.791,.396,p.ebony,mat.ironwood);
    for(const s of sides){
      put('stile',x+s*1.691,h+.458,z,.471,3.041,.431,p.stone,mat.ashlar,yaw);
      put('plate',x+s*1.691,h+1.837,z,.686,.41,.69,p.copper,mat.bronze,yaw);
    }
  }
  const shop=pier('gsLampSpine',-21.74,-32.842,-.12,3.64,[
    [-16,.029,1.058,0],[.213,0,1,0],[10.921,0,.867,0],
    [13.98,-1.527,.887,-.673],[20.989,-1.723,.935,-.725],[38,-1.723,1.143,-.725]
  ],0x7d7a67);
  const winch=pier('gsDrumSpine',-32.371,-27.989,.356,3.276,[
    [-16,0,1.016,0],[.57,0,1.086,0],[6.663,0,.941,0],
    [8.146,.327,.814,-1.133],[17.174,.666,.87,-1.914],[21.583,-.549,.893,-1.536],
    [35,-.641,1.142,-1.441]
  ],0x8c7967);
  const head=pier('gsCogSpine',-15.305,-22.184,-.075,2.284,[
    [-15,0,1.091,0],[.551,0,1.093,0],[9.736,.079,.984,0],
    [11.539,-1.128,.981,-.715],[21.423,-1.736,.886,-1.572],[39,-1.551,1.121,-1.904]
  ],0x8c7c69);
  for(const [u,z]of [[-32.885,-26.353],[-31.726,-26.633]])for(const y of [5.223,6.696]){
    beam(u,y,z,...winch.at((u+32.371)*.773,y,.433),.338,p.wood,mat.ironwood);
    beam(u,y,z,...winch.at((u+32.371)*.773,y-.996,.787),.197,p.iron,mat.iron);
  }
  for(const [x,z]of [[-22.198,-31.576],[-21.083,-31.442]])for(const y of [3.812,6.002,8.41]){
    beam(x,y,z,...shop.at(x+21.74,y,.228),.204,p.wood,mat.ironwood);
    beam(x,y+.051,z+.53,...shop.at(x+21.74,y-.723,.97),.167,p.wood,mat.oak);
  }
  for(const y of [4.76,5.854,6.95]){
    beam(-16.162,y,-21.671,...head.at(.193,y,.306),.238,p.iron,mat.iron);
    put('plate',-16.232,y,-21.673,.277,.266,.992,p.copper,mat.copper,-.075);
  }
  beam(-17.006,9.976,-21.725,...head.at(.162,9.432,.347),.449,p.iron,mat.bronze);
  beam(-17.006,9.976,-21.725,...head.at(-.296,7.991,.54),.341,p.wood,mat.ironwood);
  // A narrower shaft fits between the gates and the upper spice table.
  pier('gsTeaSpine',9.38,-58.634,.087,2.643,[
    [-17,0,.913,0],[2.133,0,.953,0],[9.368,0,1,0],
    [13.492,.671,.877,-.994],[19.71,.742,.822,-1.231],[38,.742,1.095,-1.231]
  ],0x5d6963);
  // Twisted pairs couple the two high level rooms across the well.
  for(const i of [0,1,2]){
    const a=shop.at(-1.698+1.203*i,14.54+.8*i,.513),b=winch.at(-.331,14.658+.394*i,-.889);
    line(t=>a.map((v,j)=>v+t*(b[j]-v)-(j===1?(1.623+2.214*i)*t*(1-t):0)),17,.029,p.ebony,mat.cord,'pin');
  }
}
