// On a side drum the turned foot is let into the saddle. Only its thin
// landing plate shows above the wood. The high foot keeps its brass bands.
function hongluDrumCap(work,X,Y,Z,scale,a){
  const raised=scale===1,foot=scale*(raised?1:.86);
  const copper=0xb26441,red=0x8a2f21,gold=0xe9a950,jade=0x317263;
  function cast(d,id,colour,mode,w=scale){
    d.put('hongluRooster'+id,X,Y,Z,w,scale,w,colour,mode,a);
  }
  cast(work,'Foot',0x81402d,72,foot);
  if(raised){
    cast(work,'Skirt',0x22564e,70,foot);
    cast(work,'Lip',gold,69,foot);
  }
  cast(work,'Copper',copper,72);
  cast(work,'Red',red,71);
  cast(work,'Jade',jade,70);
  cast(work,'Gold',gold,69);
  cast(work,'Onyx',0x241c19,72);
  work.near(X,Z,d=>{
    if(raised)cast(d,'Studs',0xda9b51,69,foot);
    cast(d,'Chasing',0xe6a554,69);
    cast(d,'Coverts',0xa75837,72);
  });
}

function hongluRoosterForms(T,geo){
  const {sin,cos,PI,sqrt}=Math,groups=new Map();
  // Rows are [x,y,z,half span,half thickness]. The section follows
  // the spine, with its broad axis projected from the guide. A level
  // section is used instead for the rings of the foot and the torso.
  const across=[1,0,0],forward=[0,0,1];
  function loft(id,rows,n=10,guide=null,vein=0){
    if(!groups.has(id))groups.set(id,{p:[],uv:[],full:[],mid:[],far:[]});
    const {p,uv,full,mid,far}=groups.get(id),start=p.length/3,last=rows.length-1;
    const axis=new T.Vector3(),u=new T.Vector3(1,0,0),v=new T.Vector3(0,0,-1);
    const shaft=[],reverse=[];
    for(let j=0;j<=last;j++){
      const [x,y,z,w,h]=rows[j];
      if(guide){
        const a=rows[Math.max(0,j-1)],b=rows[Math.min(last,j+1)];
        axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        v.crossVectors(axis,u.fromArray(guide)).normalize();
        u.crossVectors(v,axis);
      }
      // Form the feather and its chased shaft in one moving frame. The
      // ridge never sinks into the feather when its tangent changes.
      if(vein){
        const d=w*.961,tip=Math.min(1,2.47*sin(PI*j/last)+.069);
        const width=Math.max(.002,Math.min(Math.abs(vein),h*.16)*tip);
        const depth=Math.max(.002,Math.min(.017,w*.138)*tip);
        shaft.push([x+d*u.x,y+d*u.y,z+d*u.z,depth,width]);
        if(vein<0)reverse.push([x-d*u.x,y-d*u.y,z-d*u.z,depth,width*.947]);
      }
      for(let k=0;k<n;k++){
        const t=2*PI*k/n,c=cos(t),s=h*sin(t);
        const r=w*c*(vein&&(c>0||vein<0)?.731+.269*c**14:1);
        p.push(x+r*u.x+s*v.x,y+r*u.y+s*v.y,z+r*u.z+s*v.z);
        // A continuous V across both faces drives the fine engraved
        // barbs. The second coordinate is filled by the visibility bake.
        uv.push(vein?2+j/last-.169*Math.abs(sin(t)):k/n,j/last);
      }
    }
    // Reuse the same normals at all distances. Keep the cut faces
    // sealed even when seen from the rear or directly overhead.
    function stitch(out,stride){
      const cols=Math.max(4,Math.ceil(n/stride));
      const steps=last<=4||id==='Foot'?last:Math.ceil(last/stride);
      const at=(j,k)=>start+n*Math.round(last*j/steps)+Math.round(k*n/cols)%n;
      for(let j=0;j<steps;j++)for(let k=0;k<cols;k++){
        const a=at(j,k),b=at(j,k+1),c=at(j+1,k+1),d=at(j+1,k);
        out.push(a,b,c,a,c,d);
      }
      for(let k=1;k<cols-1;k++){
        out.push(at(0,0),at(0,k+1),at(0,k));
        out.push(at(steps,0),at(steps,k),at(steps,k+1));
      }
    }
    stitch(full,1);stitch(mid,2);stitch(far,3);
    if(vein)loft('Chasing',shaft,6,guide);
    if(reverse.length)loft('Chasing',reverse,6,guide);
  }

  // Split long arcs without moving their attachment points. Angular
  // cuts on the pedestal, rivets and fitted bezels keep their bevels.
  function sweep(id,knots,n,guide=across,vein=0){
    const rows=[knots[0]];
    for(let j=1;j<knots.length;j++){
      const a=knots[Math.max(0,j-2)],b=knots[j-1],c=knots[j],d=knots[Math.min(j+1,knots.length-1)];
      rows.push(b.map((x,k)=>(9*(x+c[k])-a[k]-d[k])/16),c);
    }
    loft(id,rows,n,guide,vein);
  }

  // The solid pedestal projects through the lower drum casing by 18 cm.
  // Two green bronze skirts turn out over the ends of the copper flutes.
  const turn=(id,profile,n=32)=>loft(id,profile.map(([y,r])=>[0,y,0,r,r]),n);
  // Sample the landing surface under the claws as well as its perimeter
  // so each toe casts a small penumbra on the foot.
  const contact=Array.from({length:14},(_,i)=>[2.06,.687-.05*i]);
  turn('Foot',[[-.18,1.098],[-.151,1.176],[-.073,1.221],[.129,1.194],[.321,1.018],
    [.531,.995],[1.374,1.013],[1.555,1.136],[1.674,1.11],[1.815,.988],
    [1.937,.861],[2.009,.858],[2.047,.83],[2.06,.796],[2.06,.763],
    [2.05,.751],[2.05,.721],[2.06,.707],...contact],48);
  turn('Skirt',[[-.044,1.152],[.004,1.235],[.109,1.235],[.168,1.183],[.298,1.034]]);
  turn('Skirt',[[1.407,.985],[1.466,1.137],[1.539,1.185],[1.648,1.18],[1.745,1.089],[1.814,.957]]);
  for(const [y,r] of [[.2,1.17],[1.789,1.073],[1.937,.904]]){
    turn('Lip',[[y-.037,r-.064],[y-.019,r],[y+.028,r-.009],[y+.059,r-.063]]);
  }
  for(let i=0;i<16;i++){
    const a=i*PI/8,x=sin(a),z=cos(a);
    const row=([r,y,w,h])=>[r*x,y,r*z,w,h];
    loft('Foot',[[.983,.264,.113,.084],[1,.388,.152,.113],[1.021,1.414,.141,.124],
      [1.025,1.51,.094,.092]].map(row),8,[z,0,-x]);
    loft('Studs',[[1.097,1.352,.074,.074],[1.149,1.352,.078,.078],
      [1.186,1.352,.047,.047],[1.194,1.352,.021,.021]].map(row),8,[0,1,0]);
  }

  // A continuous breast rises forward from the keel into a tapering
  // neck. Project the two opposing scrolls onto the same cross sections.
  const body=[
    [3.263,-.133,.116,.198],[3.317,-.136,.331,.471],[3.462,-.155,.487,.726],
    [3.669,-.159,.671,.995],[3.907,-.121,.762,1.163],[4.167,-.071,.829,1.239],
    [4.442,-.007,.814,1.237],[4.724,.113,.749,1.096],[4.934,.249,.631,.89],
    [5.093,.41,.523,.663],[5.241,.525,.466,.518],[5.456,.612,.397,.42],
    [5.749,.675,.326,.349],[6.047,.698,.274,.314],[6.362,.693,.238,.291],
    [6.516,.694,.228,.295],[6.644,.691,.263,.321],[6.807,.705,.309,.371],
    [6.948,.721,.298,.361],[7.059,.724,.25,.311],[7.148,.701,.167,.226],[7.188,.699,.039,.075]];
  sweep('Copper',body.map(row=>[0,...row]),32,null);
  function section(y){
    const i=body.findIndex(row=>row[0]>=y),a=body[i-1],b=body[i];
    const t=(y-a[0])/(b[0]-a[0]);
    const mix=k=>a[k]+t*(b[k]-a[k]);
    return [mix(1),mix(2),mix(3)];
  }
  function breast(x,y){
    const [z,w,h]=section(y);
    return z+h*sqrt(1-(x/w)**2);
  }
  // The narrow collar follows the lean of the throat. Two overlapping
  // lacquered scales pick up the dark accents beneath the wattles.
  for(const [id,y,band,rise] of [['Jade',5.137,.127,.03],['Gold',5.106,.056,.053],
    ['Gold',5.242,.033,.041]]){
    loft(id,[[0,-.035],[.22,rise*.88],[.43,rise],[.83,rise*.867],[1,-.022]].map(([f,d])=>{
      const Y=y+band*f,[z,w,h]=section(Y);
      return [0,Y,z,w+d,h+d];
    }),32);
  }
  for(let i=0;i<2;i++){
    const y=6.174-i*.32;
    const plate=(k,lift)=>[[0,.009],[.083,.081],[.178,.098],[.247,.059],[.297,.009]]
      .map(([t,w])=>[0,y+t-.297,breast(0,y+t-.297)+lift,w*k,w*.36+.008]);
    loft('Coverts',plate(1.284,-.003),12);
    loft('Red',plate(.908,.018),12);
  }
  for(const side of [-1,1]){
    const scroll=[];
    for(let i=0;i<=25;i++){
      const t=i/25,a=9.47-6.71*t,r=.046+.223*t;
      scroll.push([.331+r*cos(a),4.625+r*sin(a),.03+.046*t]);
    }
    scroll.push([.139,4.833,.084],[.269,4.919,.078],[.394,4.996,.063],[.481,5.038,.024]);
    for(const under of [true,false]){
      loft(under?'Jade':'Gold',scroll.map(([x,y,w])=>[side*x,y,breast(x,y)+(under?-.016:.041),
        under?.072:.068,w*(under?1.47:1)]),12,forward);
    }
    const nub=breast(.336,4.631);
    loft('Chasing',[[side*.336,4.631,nub,.043,.043],[side*.336,4.631,nub+.073,.062,.062],
      [side*.336,4.631,nub+.121,.038,.038],[side*.336,4.631,nub+.129,.013,.013]],12,[0,1,0]);
  }

  // The two halves of the beak leave a narrow dark gape. The swept
  // red comb and the under-throat lappets break the silhouette head on.
  sweep('Gold',[[0,6.829,.923,.194,.139],[0,6.856,1.063,.184,.146],
    [0,6.881,1.186,.143,.113],[0,6.895,1.339,.089,.068],[0,6.883,1.432,.04,.036],
    [0,6.846,1.49,.008,.009]],16);
  sweep('Onyx',[[0,6.717,.973,.179,.061],[0,6.717,1.104,.155,.027],
    [0,6.772,1.261,.119,.017],[0,6.837,1.438,.017,.005]],12);
  sweep('Copper',[[0,6.651,.887,.17,.084],[0,6.651,1.083,.163,.079],
    [0,6.718,1.257,.104,.047],[0,6.817,1.421,.017,.011]],12);
  // Three overlapping, swept crown feathers. The raised spine flows
  // round the ridge into the green nape, leaving a split at the tips.
  sweep('Red',[[0,7.006,.94,.064,.049],[0,7.169,.932,.093,.105],
    [0,7.347,.762,.118,.147],[0,7.416,.541,.103,.134],[0,7.39,.316,.082,.103],
    [0,7.314,.141,.054,.069],[0,7.174,-.083,.009,.011]],16);
  sweep('Red',[[0,7.076,.734,.142,.107],[0,7.224,.461,.128,.171],
    [0,7.215,.186,.098,.14],[0,7.116,-.029,.067,.105],[0,6.914,-.22,.011,.014]],14);
  sweep('Red',[[0,6.967,.637,.163,.112],[0,7.042,.347,.134,.132],
    [0,6.971,.113,.093,.108],[0,6.805,-.034,.056,.081],[0,6.601,-.076,.008,.012]],14);
  sweep('Jade',[[0,6.971,.543,.185,.058],[0,6.769,.393,.22,.092],
    [0,6.495,.443,.166,.087],[0,6.121,.47,.127,.091],[0,5.709,.355,.14,.087],
    [0,5.303,.126,.184,.079],[0,4.98,-.309,.254,.091],[0,4.783,-.779,.163,.098],
    [0,4.714,-.963,.019,.018]],12);
  for(const side of [-1,1]){
    // Offset the stance fore and aft. Both rear hocks are bent under
    // the flanks and each set of claws closes over the contact plate.
    const dz=side*.149-.073;
    const mirror=rows=>rows.map(([x,...rest])=>[side*x,...rest]);
    const leg=rows=>mirror(rows).map(([x,y,z,w,h])=>[x,y,z+dz,w,h]);
    sweep('Copper',leg([[.349,3.858,.226,.225,.3],[.424,3.545,.242,.248,.281],
      [.47,3.319,.139,.216,.229],[.473,3.134,-.018,.173,.193],
      [.454,2.97,-.214,.139,.161],[.418,2.831,-.342,.115,.123],
      [.401,2.774,-.342,.086,.081]]),12);
    sweep('Copper',leg([[.436,2.929,-.267,.074,.074],[.416,2.823,-.341,.106,.124],
      [.411,2.715,-.306,.091,.086],[.412,2.48,-.175,.069,.073],
      [.421,2.234,-.029,.075,.083],[.432,2.141,.054,.104,.094],
      [.437,2.098,.143,.101,.066]]),10);
    for(const s of [-1,0,1]){
      const l=s===0?.294:s<0?.259:.119;
      const toe=leg([[.425,2.122,.026,.067,.067],[.434+s*.065,2.117,.13,.054,.059],
        [.439+s*.103,2.102,.135+.426*l,.044,.044],[.44+s*.128,2.098,.103+.795*l,.034,.04]]);
      sweep('Copper',toe,12);
      sweep('Gold',leg([[.44+s*.119,2.097,.099+.695*l,.029,.025],
        [.439+s*.137,2.117,.101+.864*l,.037,.031],[.435+s*.152,2.098,.115+l,.022,.026],
        [.425+s*.165,2.049,.147+l,.005,.009]]),10);
    }
    sweep('Gold',leg([[.414,2.193,.026,.066,.062],[.413,2.114,-.085,.047,.051],
      [.387,2.092,-.221,.037,.047],[.381,2.037,-.271,.011,.017]]),8);
    for(let j=0;j<5;j++){
      const y=2.264+.096*j,z=-.047-.056*j,r=.079+.002*j;
      loft(j===0||j===4?'Gold':'Coverts',leg([[.417,y-.043,z+.026,r-.009,r-.003],
        [.415,y-.027,z+.017,r+.001,r+.006],[.416,y+.024,z-.012,r+.005,r+.009],
        [.414,y+.041,z-.021,r-.003,r-.004]]),16,across);
    }
    sweep('Gold',leg([[.434,2.744,-.312,.066,.059],[.412,2.808,-.43,.048,.051],
      [.409,2.825,-.532,.009,.011]]),10);

    // The eyes look slightly inwards towards the tip of the bill.
    const eye=rows=>mirror(rows.map(([d,r])=>[.269+.814*d,6.875,.848+.524*d,.812*r,r]));
    loft('Jade',eye([[-.101,.171],[-.036,.181],[.014,.143],[.028,.114]]),24,[0,1,0]);
    loft('Gold',eye([[.006,.117],[.028,.114],[.042,.092],[.032,.067]]),24,[0,1,0]);
    loft('Onyx',eye([[.027,.071],[.045,.071],[.061,.042],[.065,.012]]),20,[0,1,0]);
    loft('Chasing',eye([[.054,.025],[.072,.021],[.078,.01]]),10,[0,1,0]);
    // Recessed nostril, curved brow, and the raised line of the cere.
    sweep('Onyx',mirror([[.149,6.897,1.119,.009,.01],[.141,6.906,1.175,.012,.024],
      [.114,6.902,1.249,.004,.006]]),8);
    sweep('Jade',mirror([[.139,6.899,1.067,.009,.01],[.231,6.969,.923,.043,.058],
      [.292,7.009,.741,.038,.061],[.248,6.954,.504,.038,.061],[.132,6.859,.244,.009,.012]]),12);
    sweep('Chasing',mirror([[.139,6.914,1.083,.014,.019],[.236,6.998,.94,.031,.037],
      [.288,7.046,.75,.032,.035],[.254,6.99,.502,.023,.028],[.134,6.867,.232,.007,.009]]),10);
    for(const h of [0,1]){
      const r=h===0?.125:.095,y=h===0?7.247:7.398;
      sweep('Coverts',mirror([[r*.7,y-.113,.72,.004,.007],[r*.968,y,.534,.013,.019],
        [r*.858,y-.025,.287,.013,.016],[r*.487,y-.154,.051,.006,.009]]),8);
    }
    sweep('Red',mirror([[.085,6.704,1.001,.042,.051],[.097,6.544,1.052,.066,.083],
      [.097,6.39,1.038,.081,.096],[.071,6.247,1.041,.052,.058],
      [.048,6.181,1.015,.008,.013]]),10);
    sweep('Jade',mirror([[.141,6.568,.932,.015,.014],[.237,6.67,.847,.034,.052],
      [.282,6.708,.647,.042,.057],[.218,6.752,.421,.051,.049],
      [.144,6.806,.321,.054,.041],[.097,6.856,.401,.023,.022]]),12);
    sweep('Chasing',mirror([[.155,6.565,.933,.014,.016],[.239,6.632,.848,.019,.023],
      [.296,6.672,.661,.02,.021],[.238,6.716,.434,.019,.026],[.144,6.775,.312,.008,.015]]),10);

    // Stagger the scallops under the two volutes. Each slender plate
    // follows the bronze keel rather than sitting on a tangent plane.
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      if(j===1&&i===0&&side<0)continue;
      const t=.378*i+(j===1?0:.193),width=j===2?.144:.167;
      const y=4.437-.258*j+.209*t*t;
      const shell=[[.067,.34,.031],[-.041,.907,.068],[-.179,.935,.086],
        [-.297,.627,.078],[-.394,.041,.012]];
      const plate=shell.map(([dy,b,d])=>{
        const Y=y+dy,[z,w,h]=section(Y),a=side*(t+.142*dy);
        return [(w-.018)*sin(a),Y,z+(h-.022)*cos(a),d,b*width];
      });
      sweep(j===1?'Copper':'Coverts',plate,12,[side*sin(t),0,cos(t)],j===0?.008:0);
    }
    // Thin gilt barbs on either side of the nape continue under the comb.
    sweep('Chasing',mirror([[.09,6.812,.361,.011,.014],[.184,6.573,.528,.021,.028],
      [.197,6.235,.565,.027,.036],[.223,5.946,.514,.023,.031],
      [.263,5.641,.406,.017,.026],[.285,5.407,.309,.008,.011]]),8);
    // The long flight feathers sweep back under a shorter tier. The
    // broadest part of the wing is forward, just below its pivot.
    sweep('Copper',mirror([[.574,4.51,.741,.118,.195],[.718,4.498,.509,.211,.401],
      [.787,4.423,.181,.221,.561],[.804,4.327,-.214,.209,.579],
      [.758,4.173,-.689,.192,.5],[.663,3.933,-1.089,.157,.362],
      [.593,3.721,-1.483,.071,.114],[.565,3.67,-1.59,.013,.022]]),16);
    for(let k=0;k<5;k++){
      const f=k/4;
      const plume=mirror([[.796+.036*f,4.46+.281*f,.58-.702*f,.1,.118],
        [.899+.048*f,4.053+.607*f,.251-.759*f,.167,.223],
        [.96-.056*f,3.623+.764*f,-.082-.937*f,.138,.207],
        [.962-.127*f,3.351+.791*f,-.419-1.043*f,.101,.164],
        [.886-.208*f,3.174+.766*f,-.742-1.116*f,.061,.087],
        [.774-.235*f,3.091+.751*f,-.954-1.187*f,.009,.012]]);
      sweep(k===0?'Jade':k%2?'Copper':'Red',plume,16,[side,0,0],k===0?.023:.012);
    }
    for(let k=0;k<4;k++){
      const f=k/3;
      sweep(k===3?'Copper':'Coverts',mirror([[.897,4.607+.184*f,.503-.416*f,.063,.117],
        [1.028,4.339+.321*f,.288-.468*f,.104,.177],
        [1.086-.074*f,4.028+.501*f,.036-.608*f,.097,.149],
        [1.081-.119*f,3.837+.568*f,-.184-.67*f,.061,.117],
        [1.04-.139*f,3.686+.639*f,-.359-.756*f,.011,.016]]),12,[side,0,0],.008);
    }
    // Face the pivot partly forwards. This keeps both gilt spirals
    // visible in the view from the foot of the grand stair.
    const axis=[side*.8,0,.6];
    const boss=(u,v,d,w,h)=>[side*(.842+.6*u+.8*d),4.558+v,.484-.8*u+.6*d,w,h];
    const plate=rows=>rows.map(([d,r])=>boss(0,0,d,r,r));
    loft('Copper',plate([[-.18,.201],[-.116,.367],[-.054,.417],[.012,.417],[.113,.318]]),32,[0,1,0]);
    loft('Gold',plate([[-.039,.394],[-.021,.422],[.011,.425],[.036,.397],[.042,.368]]),32,[0,1,0]);
    loft('Jade',plate([[.013,.381],[.069,.389],[.097,.347],[.123,.262],
      [.152,.161],[.159,.071]]),32,[0,1,0]);
    const spiral=[];
    for(let j=0;j<=45;j++){
      const t=j/45,a=t*PI*3.53+.229,r=.034+.314*t;
      spiral.push(boss(r*cos(a),r*sin(a),.162-.047*t*t-.02*t**7,.032,.025+.031*t-.04*t**14));
    }
    loft('Gold',spiral,10,axis);
    loft('Chasing',plate([[.146,.072],[.182,.061],[.206,.047],[.213,.016]]),16,[0,1,0]);
  }

  // Five bronze streamers spill to one side, opening a wedge of sky
  // between the legs while keeping the weight centred over the foot.
  for(let i=-2;i<=2;i++){
    const f=Math.abs(i)*.5;
    const tail=[[.141*i,4.562,-.654,.135,.153],[.216*i,4.416,-1.046,.188,.224],
      [.239*i+.024,4.142,-1.367,.188,.213],[.257*i+.128,3.724,-1.671+.063*f,.187,.196],
      [.27*i+.293,3.127,-1.874+.133*f,.158,.187],[.256*i+.469,2.431+.294*f,-2.011+.165*f,.128,.165],
      [.244*i+.571,1.796+.473*f,-2.174+.248*f,.09,.133],
      [.237*i+.573,1.453+.61*f,-2.42+.376*f,.061,.089],
      [.231*i+.538,1.258+.688*f,-2.767+.413*f,.009,.012]];
    sweep('Jade',tail,16,[0,.137,-1],-.016);
    sweep('Copper',[[.146*i,4.624,-.653,.125,.151],[.222*i,4.602-.031*f,-1.125,.175,.196],
      [.253*i+.026,4.254-.159*f,-1.528,.191,.223],[.271*i+.111,3.914-.152*f,-1.734,.148,.183],
      [.26*i+.155,3.723-.206*f,-1.856,.079,.113],[.266*i+.182,3.506-.21*f,-1.936,.014,.017]],
      12,[0,.524,-1],.008);
  }
  for(let j=-1.5;j<=1.5;j++){
    const drop=Math.abs(j)*.064;
    sweep('Coverts',[[.124*j,4.972-drop,-.311,.086,.051],[.174*j,4.831-drop,-.738,.171,.121],
      [.227*j,4.695-drop,-1.114,.192,.168],[.229*j,4.569-drop,-1.392,.131,.119],
      [.237*j,4.387-drop,-1.599,.018,.024]],10);
  }
  for(const [id,{p,uv,full,mid,far}] of groups){
    // The head turns a little against the fall of the tail. From the
    // square the tip of the beak stays clear of the eye and the comb.
    for(let i=0;i<p.length;i+=3){
      if(p[i+1]<=5.3)continue;
      const t=Math.min(1,(p[i+1]-5.3)/1.34),a=.069*t*t*(3-2*t);
      const x=p[i],z=p[i+2]-.321;
      p[i]=x*cos(a)+z*sin(a);
      p[i+2]=.321+z*cos(a)-x*sin(a);
    }
    // Keep the narrow upright silhouette and the broad pedestal at
    // both scales. The flights tuck inside the width of the plinth.
    if(!['Foot','Skirt','Lip','Studs'].includes(id)){
      for(let j=0;j<p.length;j+=3)p[j]*=.935;
    }
    const g=geo['hongluRooster'+id]=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(full);g.computeVertexNormals();
    g.userData.profiles=[[6,far],[19,mid]];
  }
}
