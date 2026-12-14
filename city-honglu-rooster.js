// The three birds share a casting. The fluted foot is separate so that
// the smaller birds can stand on a narrower saddle without losing height.
function hongluDrumCap(work,X,Y,Z,scale,a){
  const foot=scale*(scale<1?.86:1);
  const copper=0xbe6944,red=0xa83925,gold=0xf2b960,jade=0x368372;
  function cast(d,id,colour,mode,w=scale){
    d.put('hongluRooster'+id,X,Y,Z,w,scale,w,colour,mode,a);
  }
  cast(work,'Foot',0x80432e,79,foot);
  cast(work,'Skirt',0x22564e,76,foot);
  cast(work,'Lip',gold,78,foot);
  cast(work,'Copper',copper,79);
  cast(work,'Red',red,77);
  cast(work,'Jade',jade,76);
  cast(work,'Gold',gold,78);
  cast(work,'Onyx',0x181820,15);
  work.near(X,Z,d=>{
    cast(d,'Studs',0xe7a45a,78,foot);
    cast(d,'Chasing',0xffca76,78);
    cast(d,'Coverts',0xa75837,79);
  });
}

function hongluRoosterForms(T,geo){
  const {sin,cos,PI,sqrt}=Math,groups=new Map();
  // Rows are [x,y,z,half span,half thickness]. The section follows
  // the spine, with its broad axis projected from the guide. A level
  // section is used instead for the rings of the foot and the torso.
  const across=[1,0,0],forward=[0,0,1];
  function loft(id,rows,n=10,guide=null){
    if(!groups.has(id))groups.set(id,{p:[],uv:[],full:[],mid:[],far:[]});
    const {p,uv,full,mid,far}=groups.get(id),start=p.length/3,last=rows.length-1;
    const axis=new T.Vector3(),u=new T.Vector3(1,0,0),v=new T.Vector3(0,0,-1);
    for(let j=0;j<=last;j++){
      const [x,y,z,w,h]=rows[j];
      if(guide){
        const a=rows[Math.max(0,j-1)],b=rows[Math.min(last,j+1)];
        axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        v.crossVectors(axis,u.fromArray(guide)).normalize();
        u.crossVectors(v,axis);
      }
      for(let k=0;k<n;k++){
        const t=2*PI*k/n,r=w*cos(t),s=h*sin(t);
        p.push(x+r*u.x+s*v.x,y+r*u.y+s*v.y,z+r*u.z+s*v.z);
        uv.push(k/n,j/last);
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
  }

  // Split long arcs without moving their attachment points. Angular
  // cuts on the pedestal, rivets and fitted bezels keep their bevels.
  function sweep(id,knots,n,guide=across){
    const rows=[knots[0]];
    for(let j=1;j<knots.length;j++){
      const a=knots[Math.max(0,j-2)],b=knots[j-1],c=knots[j],d=knots[Math.min(j+1,knots.length-1)];
      rows.push(b.map((x,k)=>(9*(x+c[k])-a[k]-d[k])/16),c);
    }
    loft(id,rows,n,guide);
  }

  // The solid pedestal projects through the lower drum casing by 18 cm.
  // Two green bronze skirts turn out over the ends of the copper flutes.
  const turn=(id,profile,n=32)=>loft(id,profile.map(([y,r])=>[0,y,0,r,r]),n);
  turn('Foot',[[-.18,1.098],[-.151,1.176],[-.073,1.221],[.129,1.194],[.321,1.018],
    [.531,.995],[1.374,1.013],[1.555,1.136],[1.674,1.11],[1.815,.988],
    [1.937,.861],[2.032,.826],[2.06,.774],[2.06,.677]]);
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
    [3.211,-.11,.104,.195],[3.276,-.123,.357,.533],[3.414,-.16,.546,.804],
    [3.653,-.173,.719,1.071],[3.907,-.118,.798,1.224],[4.167,-.078,.842,1.292],
    [4.442,-.028,.816,1.263],[4.724,.116,.742,1.076],[4.934,.251,.627,.879],
    [5.093,.426,.517,.645],[5.241,.548,.464,.499],[5.456,.637,.397,.409],
    [5.749,.687,.337,.341],[6.047,.739,.279,.291],[6.362,.751,.243,.262],
    [6.516,.736,.229,.264],[6.644,.701,.263,.313],[6.807,.717,.302,.38],
    [6.948,.739,.289,.342],[7.059,.75,.247,.279],[7.135,.751,.167,.195],[7.177,.732,.053,.066]];
  sweep('Copper',body.map(row=>[0,...row]),28,null);
  function breast(x,y){
    const i=body.findIndex(row=>row[0]>=y),a=body[i-1],b=body[i];
    const t=(y-a[0])/(b[0]-a[0]);
    const mix=k=>a[k]+t*(b[k]-a[k]);
    return mix(1)+mix(3)*sqrt(1-(x/mix(2))**2);
  }
  // The narrow collar follows the lean of the throat. Two overlapping
  // lacquered scales pick up the dark accents beneath the wattles.
  loft('Gold',[[0,5.172,.491,.478,.534],[0,5.187,.506,.511,.59],
    [0,5.238,.547,.49,.529],[0,5.254,.557,.454,.478]],24);
  for(let i=0;i<2;i++){
    const y=6.185-i*.29;
    loft('Red',[[0,y-.332,.994,.011,.042],[0,y-.252,1.012,.078,.046],
      [0,y-.118,1.017,.104,.064],[0,y-.037,.998,.078,.047],[0,y,.99,.021,.031]]);
  }
  for(const side of [-1,1]){
    const scroll=[];
    for(let i=0;i<=25;i++){
      const t=i/25,a=9.51-6.69*t,r=.046+.208*t;
      scroll.push([.316+r*cos(a),4.663+r*sin(a),.033+.044*t]);
    }
    scroll.push([.129,4.842,.087],[.258,4.931,.084],[.397,5.011,.074],[.481,5.058,.043]);
    for(const under of [true,false]){
      loft(under?'Jade':'Gold',scroll.map(([x,y,w])=>[side*x,y,breast(x,y)+(under?-.016:.041),
        under?.061:.064,w*(under?1.52:1)]),8,forward);
    }
  }

  // The two halves of the beak leave a narrow dark gape. The swept
  // red comb and the under-throat lappets break the silhouette head on.
  sweep('Gold',[[0,6.796,.933,.211,.146],[0,6.854,1.082,.174,.139],
    [0,6.886,1.235,.14,.107],[0,6.904,1.366,.1,.071],[0,6.907,1.485,.053,.038],
    [0,6.875,1.575,.011,.012]],12);
  sweep('Onyx',[[0,6.707,.912,.181,.06],[0,6.74,1.113,.158,.034],
    [0,6.791,1.248,.126,.027],[0,6.873,1.504,.026,.009]],10);
  sweep('Copper',[[0,6.643,.9,.189,.092],[0,6.672,1.08,.151,.083],
    [0,6.727,1.243,.112,.053],[0,6.838,1.456,.02,.012]],10);
  sweep('Red',[[0,7.014,.896,.093,.053],[0,7.232,.85,.134,.145],
    [0,7.346,.667,.148,.166],[0,7.364,.459,.136,.165],[0,7.311,.223,.111,.137],
    [0,7.181,.019,.077,.092],[0,7.007,-.183,.013,.017]],14);
  sweep('Red',[[0,6.99,.626,.169,.127],[0,7.071,.391,.142,.183],
    [0,7.003,.187,.11,.135],[0,6.81,.021,.048,.077],[0,6.667,-.034,.011,.014]],12);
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
    sweep('Gold',leg([[.436,2.929,-.267,.074,.074],[.416,2.823,-.341,.106,.124],
      [.411,2.715,-.306,.091,.086],[.412,2.48,-.175,.069,.073],
      [.421,2.234,-.029,.075,.083],[.432,2.141,.054,.104,.094],
      [.437,2.098,.143,.101,.066]]),10);
    for(const s of [-1,0,1]){
      const l=s===0?.294:s<0?.259:.119;
      sweep('Gold',leg([[.425,2.122,.026,.067,.067],[.441+s*.071,2.121,.138,.057,.055],
        [.44+s*.118,2.112,.141+.491*l,.047,.049],[.435+s*.146,2.091,.102+l,.033,.038],
        [.427+s*.151,2.043,.121+l,.011,.018]]),8);
    }
    sweep('Gold',leg([[.414,2.193,.026,.066,.062],[.413,2.114,-.085,.047,.051],
      [.387,2.092,-.221,.037,.047],[.381,2.037,-.271,.011,.017]]),8);
    for(let j=0;j<4;j++){
      const y=2.281+.112*j,z=-.055-.066*j;
      sweep('Coverts',leg([[.417,y-.044,z+.024,.07,.073],[.416,y,z,.088,.092],
        [.414,y+.031,z-.018,.073,.076]]),8);
    }

    // The eyes look slightly inwards towards the tip of the bill.
    const eye=rows=>mirror(rows.map(([d,r])=>[.251+.721*d,6.875,.872+.466*d,.827*r,.827*r]));
    loft('Jade',eye([[-.093,.164],[-.042,.194],[.012,.152],[.026,.117]]),16,[0,1,0]);
    loft('Gold',eye([[.006,.132],[.036,.115],[.054,.095],[.055,.069]]),14,[0,1,0]);
    loft('Onyx',eye([[.027,.071],[.069,.069],[.088,.039],[.093,.016]]),12,[0,1,0]);
    sweep('Chasing',mirror([[.152,6.93,1.049,.018,.027],[.226,7.005,.914,.029,.053],
      [.264,7.029,.746,.034,.049],[.234,6.993,.526,.021,.037],[.117,6.961,.261,.007,.009]]),8);
    sweep('Red',mirror([[.085,6.704,1.001,.042,.051],[.097,6.544,1.052,.066,.083],
      [.097,6.39,1.038,.081,.096],[.071,6.247,1.041,.052,.058],
      [.048,6.181,1.015,.008,.013]]),10);
    sweep('Chasing',mirror([[.155,6.565,.933,.018,.016],[.237,6.677,.843,.022,.032],
      [.286,6.736,.661,.021,.029],[.216,6.785,.443,.021,.032],[.088,6.81,.361,.008,.015]]),8);

    // Small overlapping scales run from the breast to the flank.
    // Their roots disappear under the green edging of each volute.
    for(let i=0;i<3;i++){
      const x=.078+i*.178,y=4.372+.053*i;
      const vane=[[x+.033,y+.128,.06],[x+.028,y-.013,.16],[x+.019,y-.104,.148],
        [x-.012,y-.229,.109],[x-.057,y-.317,.011]];
      sweep('Coverts',vane.map(([u,v,w])=>[u*side,v,breast(u,v)-.022,.045,w]),8,forward);
    }
    // Thin gilt barbs on either side of the nape continue under the comb.
    sweep('Chasing',mirror([[.09,6.812,.361,.011,.014],[.184,6.573,.528,.021,.028],
      [.197,6.235,.565,.027,.036],[.223,5.946,.514,.023,.031],
      [.263,5.641,.406,.017,.026],[.285,5.407,.309,.008,.011]]),8);
    // The long flight feathers sweep back under a shorter tier. The
    // broadest part of the wing is forward, just below its pivot.
    sweep('Copper',mirror([[.608,4.51,.741,.11,.195],[.744,4.498,.509,.207,.401],
      [.843,4.423,.181,.226,.59],[.879,4.34,-.214,.22,.601],
      [.849,4.182,-.689,.198,.529],[.758,3.935,-1.089,.173,.389],
      [.636,3.727,-1.483,.078,.121],[.61,3.712,-1.587,.013,.022]]),14);
    for(let k=0;k<5;k++){
      const f=k/4;
      const plume=mirror([[.757+.119*f,4.49+.28*f,.465-.73*f,.088,.109],
        [.875+.083*f,4.116+.528*f,.174-.836*f,.182,.219],
        [.957-.016*f,3.738+.61*f,-.306-.831*f,.155,.204],
        [.935-.171*f,3.426+.706*f,-.694-.868*f,.109,.154],
        [.867-.262*f,3.242+.701*f,-1.024-.824*f,.038,.073],
        [.846-.314*f,3.235+.689*f,-1.181-.816*f,.011,.017]]);
      sweep(k===0?'Jade':k%2?'Copper':'Red',plume,10);
      sweep('Chasing',plume.slice(1).map(([x,y,z,w,h])=>
        [x+side*w*.956,y+h*.121,z,.024*w+.009,.132*h]),6);
    }
    for(let k=0;k<4;k++){
      const f=k/3;
      sweep('Coverts',mirror([[.893,4.576+.22*f,.516-.472*f,.062,.136],
        [1.021,4.418+.249*f,.242-.532*f,.093,.176],
        [1.052,4.136+.437*f,-.063-.617*f,.109,.16],
        [1.023,3.966+.537*f,-.336-.651*f,.082,.125],
        [.98-.067*f,3.921+.535*f,-.559-.6*f,.018,.023]]),10);
    }
    // Face the pivot partly forwards. This keeps both gilt spirals
    // visible in the view from the foot of the grand stair.
    const axis=[side*.8,0,.6];
    const boss=(u,v,d,w,h)=>[side*(.87+.6*u+.8*d),4.55+v,.47-.8*u+.6*d,w,h];
    const plate=rows=>rows.map(([d,r])=>boss(0,0,d,r,r));
    loft('Gold',plate([[-.167,.269],[-.062,.412],[.029,.416],[.082,.361]]),20,[0,1,0]);
    loft('Jade',plate([[.019,.356],[.088,.368],[.128,.319],[.146,.203],[.151,.087]]),20,[0,1,0]);
    const spiral=[];
    for(let j=0;j<=25;j++){
      const t=j/25,a=t*PI*2.65+.391,r=.032+.292*t;
      spiral.push(boss(r*cos(a),r*sin(a),.159-.049*t**4,.033,.032+.011*t));
    }
    loft('Gold',spiral,10,axis);
    loft('Chasing',plate([[.146,.077],[.186,.069],[.215,.043],[.221,.016]]),10,[0,1,0]);
  }

  // Five bronze streamers spill to one side, opening a wedge of sky
  // between the legs while keeping the weight centred over the foot.
  for(let i=-2;i<=2;i++){
    const f=Math.abs(i)*.5;
    const tail=[[.128*i,4.562,-.654,.141,.15],[.179*i,4.416,-1.046,.196,.201],
      [.191*i+.024,4.142,-1.367,.176,.214],[.184*i+.128,3.724,-1.671+.063*f,.189,.193],
      [.156*i+.286,3.127,-1.874+.133*f,.163,.177],[.142*i+.469,2.403+.293*f,-2.011+.165*f,.139,.131],
      [.131*i+.532,1.796+.473*f,-2.181+.189*f,.125,.09],
      [.11*i+.508,1.391+.551*f,-2.458+.283*f,.088,.057],[.096*i+.445,1.227+.597*f,-2.723+.38*f,.014,.016]];
    sweep('Jade',tail,12);
    for(const face of [-1,1]){
      sweep('Chasing',tail.slice(4).map(([x,y,z,w,h],j)=>
        [x,y,z+face*h*(j===0?.76:.967),.139*w,.164*h]),6);
    }
    sweep('Copper',[[.146*i,4.624,-.653,.126,.132],[.209*i,4.602-.031*f,-1.125,.183,.19],
      [.22*i+.026,4.254-.159*f,-1.528,.185,.224],[.203*i+.111,3.914-.152*f,-1.734,.137,.167],
      [.196*i+.155,3.723-.206*f,-1.856,.079,.069],[.183*i+.182,3.558-.21*f,-1.914,.01,.016]],10);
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
      const t=Math.min(1,(p[i+1]-5.3)/1.34),a=-.235*t*t*(3-2*t);
      const x=p[i],z=p[i+2]-.321;
      p[i]=x*cos(a)+z*sin(a);
      p[i+2]=.321+z*cos(a)-x*sin(a);
    }
    const g=geo['hongluRooster'+id]=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(full);g.computeVertexNormals();
    g.userData.profiles=[[6,far],[19,mid]];
  }
}
