// A fixed relay behind the gate. Local +Z faces the entrance. Each station
// measures its crosswise offsets along the tangent of the same spindle.
function omenRelay(work){
  const {geo,put,turned,patch,surfaceGeometry,roundBeam,line,mat}=work;
  const {sin,cos,PI}=Math,turn=2*PI,centre=-2.2;
  const {gilt,steel,china,lacquer,stoneHall}=mat;
  const wood=0x643f35,plum=0x523736,umber=0x3d2929,iron=0x30343f,blue=0x40515a;
  const brass=0xc58a4a,bronze=0x92613e,gold=0xf0bb69,bone=0xf0dfb9;
  const at=(a,r,y,x=0)=>[r*sin(a)+x*cos(a),y,centre+r*cos(a)-x*sin(a)];
  const radial=(n,fn,phase=0)=>{
    for(let i=0;i<n;i++)fn(phase+i*turn/n,i);
  };
  const part=(shape,a,r,y,w,h,d,c,k,x=0,roll=0,pitch=0)=>
    put(shape,...at(a,r,y,x),w,h,d,c,k,a,roll,pitch);
  const mount=(key,a,c,k)=>put(key,0,0,centre,1,1,1,c,k,a);
  const axle=(r,y,h,c,k)=>put('pole',0,y,centre,2*r,h,2*r,c,k);
  const bolt=(a,r,y,d,len,c,k,x=0)=>part('pin',a,r,y,d,len,d,c,k,x,0,PI/2);
  const body=(name,points,c,k,n=64)=>{
    turned(name,points,n);
    mount(name,0,c,k);
  };
  // Rolled edges are shared by the railings, drip moulds and wheel rims.
  const lip=[[.894,-.5],[.989,-.5],[1,-.33],[1,.33],[.989,.5],[.894,.5],[.894,-.5]];
  turned('relayBand',lip,64);
  turned('relayCuff',lip,32);
  const band=(r,y,h,c,k)=>put(r<.594?'relayCuff':'relayBand',0,y,centre,r,h,r,c,k);
  turned('relayFerrule',[[.57,-.5],[.937,-.5],[1,-.34],[1,.34],[.937,.5],
    [.57,.5],[.57,-.5]],20);

  // Sweep chamfered rectangular sections up the bends of a casting. Sections
  // are [height, radius, width across the rim, radial thickness, offset].
  function casting(name,sections){
    const xyz=[],uv=[],idx=[];
    const edge=[[-.81,1],[.81,1],[1,.76],[1,-.76],[.81,-1],[-.81,-1],[-1,-.76],[-1,.76]];
    for(const [y,r,w,d,x=0] of sections){
      const start=xyz.length/3;
      edge.forEach(([u,v],i)=>{
        xyz.push(x+u*w/2,y,r+v*d/2);
        uv.push(i/8,y);
        if(start){
          const p=start+i,q=start+(i+1)%8;
          idx.push(p-8,q-8,q,p-8,q,p);
        }
      });
    }
    const top=xyz.length/3-8;
    for(let i=1;i<7;i++)idx.push(0,i+1,i,top,top+i,top+i+1);
    geo[name]=surfaceGeometry(xyz,uv,idx);
  }

  // Stone plinth, inset bronze track and the foot bearing of the spindle.
  body('relayPlinth',[[.1,.98],[1.319,.98],[1.351,1.006],[1.351,1.087],
    [1.333,1.109],[1.278,1.128],[1.246,1.175],[1.246,1.222],[1.295,1.252],
    [1.295,1.287],[1.264,1.31],[.1,1.31]],0x82776d,stoneHall);
  band(1.261,1.191,.036,bronze,gilt);
  band(1.229,1.314,.022,brass,gilt);
  band(.834,1.314,.021,bronze,gilt);
  body('relaySocket',[[.127,1.302],[.619,1.302],[.619,1.363],[.566,1.38],
    [.52,1.443],[.494,1.552],[.48,1.589],[.364,1.627],[.327,1.748],
    [.326,2.411],[.392,2.47],[.441,2.596],[.115,2.596]],blue,steel,40);
  axle(.156,3.553,5.126,wood,lacquer);
  band(.532,1.477,.083,brass,gilt);
  band(.36,1.753,.107,bronze,gilt);
  band(.354,2.336,.044,brass,gilt);
  radial(12,a=>{
    part('stile',a,.327,2.03,.056,.548,.049,plum,lacquer);
    part('stile',a,.351,2.109,.01,.418,.009,bronze,gilt);
    part('shield',a,.355,1.901,.025,.058,.016,brass,gilt);
    part('plate',a,.518,1.448,.079,.108,.086,iron,steel);
    bolt(a,.565,1.448,.049,.029,brass,gilt);
  });

  // Each crescent has two forked braces sharing a through-pin. The short
  // balancing rod spans the open mouth, inside the two outer shoes.
  casting('relayCrescent',[
    [1.364,1.003,.274,.362],[1.461,1.016,.246,.314],[1.573,.981,.224,.282],
    [1.704,.857,.201,.253],[1.844,.773,.193,.21],[2.004,.731,.203,.193],
    [2.173,.753,.19,.202],[2.316,.823,.195,.243],[2.438,.957,.228,.266],
    [2.516,1.016,.25,.288],[2.634,1.01,.287,.31]
  ]);
  for(const s of [-1,1])casting(s<0?'relayForkL':'relayForkR',[
    [1.921,.721,.087,.113,s*.082],[2.032,.723,.089,.115,s*.138],
    [2.166,.758,.09,.106,s*.182],[2.323,.772,.074,.093,s*.243],
    [2.45,.753,.087,.106,s*.365],[2.594,.745,.142,.129,s*.445]
  ]);
  radial(4,a=>{
    part('plate',a,1,1.366,.412,.123,.446,iron,steel);
    part('plate',a,1,1.431,.345,.052,.402,bronze,gilt);
    mount('relayCrescent',a,brass,gilt);
    mount('relayForkL',a,wood,lacquer);
    mount('relayForkR',a,wood,lacquer);
    part('pin',a,.732,2.009,.119,.393,.119,iron,steel,0,PI/2);
    for(const s of [-1,1]){
      part('pin',a,.732,2.009,.08,.039,.08,gold,gilt,s*.206,PI/2);
      part('plate',a,.751,2.562,.208,.09,.25,bronze,gilt,s*.442);
      line(t=>at(a,.973-.241*sin(PI*t),1.447+t*1.075,s*(.094+.031*(2*t-1)**2)),
        12,.017,bronze,gilt);
    }
    part('pin',a,1.04,2.004,.021,1.104,.021,brass,gilt);
    for(const y of [1.638,1.941,2.315]){
      part('cap',a,1.04,y,.128,.065,.128,bone,mat.alabaster);
      part('pole',a,1.04,y-.031,.136,.013,.136,bronze,gilt);
      part('bead',a,1.04,y+.039,.045,.054,.045,gold,gilt);
    }
    part('rail',a,1.016,2.589,.377,.092,.311,iron,steel);
  },PI/4);

  // Curved platform with a recessed wooden apron and flared porcelain
  // shields. A gap between adjacent shields exposes the control rods.
  body('relayPlatform',[[.12,2.532],[.582,2.532],[.683,2.558],[.722,2.586],
    [1.115,2.586],[1.157,2.635],[1.157,2.701],[1.184,2.762],[1.25,2.786],
    [1.25,2.854],[1.217,2.878],[.126,2.878]],wood,lacquer);
  band(1.171,2.666,.039,bronze,gilt);
  band(1.267,2.82,.069,brass,gilt);
  band(1.226,2.88,.029,gold,gilt);
  band(1.075,3.165,.042,brass,gilt);
  band(1.076,3.126,.036,umber,lacquer);
  const skirt=[[2.873,1.096,.439,.151],[2.934,1.073,.426,.137],[3.011,.999,.357,.111],
    [3.105,.973,.312,.108],[3.199,.939,.284,.124],[3.291,.899,.282,.134]];
  casting('relayShield',skirt);
  for(const s of [-1,1])casting(s<0?'relayBindingL':'relayBindingR',
    skirt.map(([y,r,w,d])=>[y,r,.034,d+.018,s*w*.5]));
  radial(6,a=>{
    mount('relayShield',a,bone,mat.alabaster);
    mount('relayBindingL',a,bronze,gilt);
    mount('relayBindingR',a,bronze,gilt);
    part('plate',a,.915,3.282,.33,.061,.216,bronze,gilt);
    part('plate',a,.916,3.332,.256,.047,.184,blue,steel);
    part('pin',a,.925,3.4,.081,.126,.081,brass,gilt);
    part('rail',a,.85,2.91,.131,.08,.563,bronze,gilt);
    for(const j of [-1,0,1]){
      const b=a+PI/6+j*.196;
      part('pin',b,1.019,3.003,.039,.273,.039,bronze,gilt);
      for(const y of [2.933,3.102])part('cap',b,1.019,y,.071,.065,.071,bone,china);
    }
  },PI/6);

  // Six open bays. Two ranks of tubing reveal the darker revolving barrel
  // through the gaps. The arched heads are seated in the outer consoles.
  axle(.278,3.792,1.848,plum,lacquer);
  for(const y of [3.085,3.547,3.964,4.415])band(.301,y,.082,brass,gilt);
  band(.548,3.259,.136,wood,lacquer);
  band(.553,3.348,.049,brass,gilt);
  band(.551,3.931,.102,iron,steel);
  band(.562,3.991,.023,bone,china);
  band(.557,4.38,.053,brass,gilt);
  radial(6,a=>{
    const b=a+PI/6;
    part('rail',a,.371,3.263,.135,.117,.362,umber,lacquer);
    part('plate',b,.578,3.109,.171,.481,.147,wood,lacquer);
    part('pole',b,.588,4.021,.109,1.452,.109,bronze,gilt);
    for(const y of [3.355,4.458,4.598]){
      part('relayFerrule',b,.588,y,.077,.067,.077,brass,gilt);
    }
    for(const s of [-1,1]){
      const x=s*.195;
      part('pin',a,.466,3.883,.034,1.05,.034,gold,gilt,x);
      part('rod',a,.394,3.884,.049,1.066,.049,bronze,gilt,s*.105);
      for(const y of [3.351,4.382])part('rail',a,.398,y,.042,.047,.302,bronze,gilt,s*.105);
      part('pin',a,.204,3.886,.04,1.62,.04,brass,gilt,s*.186);
      part('rail',a,.35,3.933,.053,.076,.368,blue,steel,x);
    }
    part('pin',a,.494,4.191,.034,.414,.034,bone,china);
    part('pin',a,.498,3.809,.029,.271,.029,brass,gilt);
    part('plate',a,.53,3.802,.092,.092,.052,gold,gilt,0,PI/4);
    bolt(a,.56,3.802,.047,.028,iron,steel);
    line(t=>at(a,.556,4.372+.184*sin(t*PI),-.288*cos(t*PI)),12,.042,iron,steel);
    line(t=>at(a,.586,4.372+.183*sin(t*PI),-.288*cos(t*PI)),12,.018,brass,gilt);
    for(let i=0;i<=8;i++){
      const u=i*PI/8;
      part('box',a,.556,4.372+.237*sin(u),.043,.073,.088,bronze,gilt,-.34*cos(u),PI/2-u);
    }
  });

  // Flanged drums share their journals with the pivot plates below the
  // soffit. The inner clevis carries the load back to the central bearing.
  body('relayBearing',[[.124,4.575],[.526,4.575],[.589,4.627],[.633,4.722],
    [.634,4.894],[.664,4.949],[.664,5.179],[.834,5.257],[.84,5.361],
    [.121,5.361]],umber,lacquer,48);
  band(.667,4.699,.053,bronze,gilt);
  band(.684,4.973,.042,brass,gilt);
  band(.68,5.149,.112,blue,steel);
  turned('relaySpool',[[.052,-.173],[.223,-.173],[.238,-.152],[.238,-.124],
    [.179,-.112],[.161,-.078],[.161,.072],[.184,.098],[.236,.113],
    [.236,.151],[.224,.17],[.052,.17]],32);
  radial(4,a=>{
    const y=4.816;
    part('plate',a,.704,5.024,.243,.511,.206,bronze,gilt);
    part('relaySpool',a,.917,y,1,1,1,blue,steel,0,0,PI/2);
    for(const r of [.767,1.067]){
      part('relayFerrule',a,r,y,.247,.047,.247,brass,gilt,0,0,PI/2);
    }
    part('pole',a,.92,y,.116,.78,.116,bronze,gilt,0,0,PI/2);
    part('pole',a,1.116,y,.219,.084,.219,iron,steel,0,0,PI/2);
    part('relayFerrule',a,1.16,y,.108,.056,.108,gold,gilt,0,0,PI/2);
    bolt(a,1.257,y,.135,.089,brass,gilt);
    bolt(a,1.305,y,.088,.028,iron,steel);
    for(const s of [-1,1]){
      part('plate',a,1.106,y+s*.112,.086,.184,.067,bronze,gilt,s*.075,-.585);
      bolt(a,1.146,y+s*.142,.043,.035,gold,gilt,s*.104);
      part('rail',a,.919,5.124,.076,.146,.652,plum,lacquer,s*.114);
      part('plate',a,1.206,5.054,.077,.238,.097,bronze,gilt,s*.117);
      roundBeam(at(a,1.206,4.984,s*.117),at(a,1.209,4.84,s*.045),.033,brass,gilt);
    }
    // The second pair of scrolls fills the narrower gaps between housings.
    const b=a+PI/4;
    part('stile',b,.692,4.998,.102,.447,.125,iron,steel);
    for(const s of [-1,1]){
      line(t=>{
        const u=t*PI*1.51,r=.171-.108*t;
        return at(b,.728,4.973+r*cos(u),s*(.034+r*sin(u)));
      },13,.028,bronze,gilt);
      bolt(b,.749,5.003,.092,.093,brass,gilt,s*.058);
    }
    bolt(b,.778,4.832,.111,.14,bronze,gilt);
    bolt(b,.851,4.832,.068,.033,gold,gilt);
  },PI/4);

  // Two overhanging tiers. The lower row of joists is recessed, exposing
  // the ends of the lighter flying rafters against the dark wooden lining.
  body('relayCanopy',[[.137,5.268],[.867,5.268],[.948,5.314],[1.087,5.318],
    [1.137,5.385],[1.242,5.422],[1.697,5.472],[1.818,5.474],
    [1.857,5.503],[1.857,5.579],[1.792,5.584],[1.416,5.597],[1.041,5.7],[.468,5.87],
    [.142,5.87]],umber,lacquer,80);
  band(.888,5.258,.054,brass,gilt);
  band(1.148,5.366,.059,bronze,gilt);
  band(1.851,5.499,.035,bronze,gilt);
  band(1.876,5.582,.039,blue,steel);
  radial(12,a=>{
    part('rail',a,1.075,5.295,.157,.113,.804,wood,lacquer);
    part('plate',a,1.082,5.346,.436,.115,.18,plum,lacquer);
    part('plate',a,1.444,5.293,.162,.115,.086,bronze,gilt);
    part('plate',a,1.472,5.286,.098,.076,.055,iron,steel);
    bolt(a,1.499,5.289,.053,.021,brass,gilt);
    for(const s of [-1,1]){
      part('plate',a,1.143,5.392,.093,.106,.41,bronze,gilt,s*.164);
    }
  });
  radial(36,(a,i)=>{
    part('rail',a,1.435,5.424,.105,.084,.782,i%3?wood:plum,lacquer,0,0,-.092);
    part('plate',a,1.799,5.459,.116,.09,.076,i%3?0xbaaf99:brass,i%3?steel:gilt);
  });
  const channels=56;
  // The last row closes the scalloped edge down into the drip mould.
  patch('relayTiles',channels*8,7,(u,v)=>{
    const t=Math.min(1,v*7/6),a=turn*u,r=.486+t*1.376,wave=cos(a*channels);
    const y=v===1?5.58:5.609+.368*(1-t)**1.87+.02*t**6+.013*wave+.038*Math.max(0,wave)**.67;
    return [r*sin(a),y,r*cos(a),channels*u,v*7*4/6];
  },false);
  mount('relayTiles',0,0x427078,mat.tile);
  radial(channels,(a,i)=>{
    part('pole',a,1.847,5.63,.115,.109,.115,0x35545e,steel,0,0,PI/2);
    bolt(a,1.899,5.63,.069,.025,i%4?0x709395:brass,i%4?china:gilt);
  });

  // The eight folded staves draw in at both bearings. Narrow raised fillets
  // follow the same changes in section as the timber rather than cutting
  // across the two shoulders. The upper end mates with the ceiling boss.
  body('relayNeck',[[.11,5.785],[.602,5.785],[.645,5.882],[.624,5.965],
    [.556,6.013],[.533,6.056],[.41,6.091],[.361,6.167],[.114,6.167]],
    plum,lacquer,48);
  band(.612,5.987,.058,bronze,gilt);
  band(.516,6.077,.046,brass,gilt);
  axle(.133,10.458,8.824,iron,steel);
  const stave=[
    [6.068,.27,.183,.111],[6.264,.27,.183,.111],[6.313,.285,.191,.116],
    [6.481,.44,.235,.128],[6.543,.454,.236,.128],[6.74,.454,.236,.128],
    [6.809,.411,.23,.119],[6.866,.411,.23,.119],[7.006,.411,.23,.119],
    [7.083,.366,.213,.112],[8.362,.366,.213,.112],[8.543,.285,.182,.106],
    [8.868,.285,.182,.106],[9.047,.366,.213,.112],[10.526,.366,.213,.112],
    [10.758,.279,.172,.109],[11.383,.279,.172,.109],[11.536,.181,.112,.081],
    [11.646,.181,.112,.081],[11.77,.155,.106,.074],[12.242,.155,.106,.074],
    [12.418,.256,.157,.086],[12.57,.256,.157,.086]
  ];
  casting('relayStave',stave);
  casting('relayFillet',stave.map(([y,r,w,d])=>[y,r+d*.5,.021,.017,w*.234]));
  radial(8,(a,i)=>{
    mount('relayStave',a,i%2?0x68463d:0x54373a,lacquer);
    mount('relayFillet',a,i%2?brass:0xd3a56b,gilt);
    part('rod',a+PI/8,.174,8.864,.093,5.616,.093,bronze,gilt);
    for(const y of [6.625,8.68,10.887]){
      const end=y<7?.516:.361;
      part('plate',a,(end+.103)/2,y,.101,.105,end-.103,iron,steel);
      bolt(a,end+.012,y,.068,.056,brass,gilt);
    }
    if(i%2===0){
      part('cap',a,.635,5.978,.119,.183,.119,brass,gilt);
      part('pin',a,.635,6.68,.03,1.339,.03,bronze,gilt);
      part('bead',a,.635,6.109,.086,.093,.086,gold,gilt);
      part('shield',a,.635,7.346,.084,.227,.084,brass,gilt);
      roundBeam(at(a,.635,7.173),at(a,.392,7.302),.023,bronze,gilt);
    }
  });
  for(const [r,y,h] of [[.536,6.625,.12],[.381,8.674,.179],[.377,10.884,.156],[.219,11.737,.068]]){
    band(r,y,h,blue,steel);
    for(const s of [-1,1])band(r+.012,y+s*h*.49,.032,brass,gilt);
  }

  // An open crown gear: broad lugs sit over each pair of spokes, with
  // smaller teeth between. The circular gap is visible from the floor.
  body('relayThrust',[[.12,12.184],[.24,12.184],[.274,12.249],[.277,12.32],
    [.37,12.401],[.418,12.42],[.448,12.484],[.448,12.578],[.554,12.622],
    [.581,12.674],[.581,13.036],[.499,13.079],[.445,13.151],
    [.34,13.194],[.273,13.3],[.114,13.3]],0x524740,steel,56);
  band(.284,12.276,.071,brass,gilt);
  band(.462,12.47,.08,bronze,gilt);
  band(.595,12.651,.089,0xcfa779,gilt);
  band(.582,13.012,.117,bronze,gilt);
  band(.349,13.222,.075,brass,gilt);
  band(.862,12.777,.129,bronze,gilt);
  band(.868,12.721,.061,0xdfbd87,gilt);
  body('relayWheel',[[1.159,12.77],[1.293,12.77],[1.34,12.811],[1.34,13.006],
    [1.3,13.048],[1.175,13.048],[1.119,13.017],[1.119,12.822],
    [1.159,12.77]],iron,steel,80);
  band(1.29,12.77,.064,brass,gilt);
  band(1.318,13.033,.059,bronze,gilt);
  radial(8,a=>{
    for(const s of [-1,1]){
      const inner=at(a,.477,12.893,s*.068),outer=at(a,1.21,12.893,s*.246);
      roundBeam(inner,outer,.079,bronze,gilt,'pole');
      roundBeam(at(a,.548,12.829,s*.088),at(a,1.172,12.829,s*.237),.03,brass,gilt);
      part('plate',a,1.135,12.914,.171,.196,.184,bronze,gilt,s*.229);
    }
    part('plate',a,1.193,12.747,.164,.127,.224,bronze,gilt);
    part('pole',a,1.196,12.676,.103,.053,.103,gold,gilt);
    part('plate',a,.507,12.813,.172,.314,.21,blue,steel);
    bolt(a,.618,12.81,.122,.074,brass,gilt);
  });
  radial(32,(a,i)=>{
    part('plate',a,1.408,12.905,.152,.191,.231,i%4?bronze:brass,gilt);
    part('plate',a,1.485,12.905,.127,.217,.096,0xb59263,gilt);
    part('pin',a,1.367,12.799,.071,.046,.071,iron,steel);
  });
  radial(12,a=>{
    part('stile',a,.223,12.349,.057,.234,.093,bronze,gilt);
    part('rod',a,.141,14.018,.072,1.647,.072,brass,gilt);
  });
  for(const y of [13.457,14.583,14.794]){
    band(.19,y,.111,bronze,gilt);
    band(.194,y-.052,.029,gold,gilt);
  }
}
