// The eight thresholds share the world grid and its collision geometry.
// From the street the visitor climbs the same treads that are drawn. The
// door box defines the finished passage, even where a wall is several metres deep.
function buildCityApproaches(work,plan=citySites){
  const {box,put,beam,halo,stone,wood,brass,sides}=work;
  const {PI,ceil,min,max}=Math,bronze=0xbb8045,brassEdge=0xe8bb72;
  // Pillars, inset, curb, lamp paper. The widths, heights and directions
  // come from the mounted buildings, not their distant map markers.
  const finishes={
    archive:   [0x25394b,0x1b6068,0x787b83,0xffdd98],
    west:      [0x843126,0x214849,0x997453,0xffad54],
    council:   [0x463441,0x275468,0x898383,0xffcd82],
    chongming: [0x952e24,0x274752,0xb49b83,0xffdfa2],
    jingwei:   [0x583333,0x21394b,0x867469,0xffcb7a],
    omen:      [0x1e434b,0x256465,0x746c64,0x99f4db],
    fanwu:     [0x783329,0x35504d,0x82736a,0xffb568],
    yanwu:     [0x8c3224,0x28545a,0xba9873,0xffce81]
  };
  for(const [id,palette] of Object.entries(finishes)){
    entrance(plan.byId.get(id),...palette);
  }

  function entrance(lot,post,inset,ash,paper){
    const {id,door:[x0,y0,z0,x1,y1,z1]}=lot;
    const east=id==='archive',market=id==='west',court=id==='yanwu';
    const turn=east?PI/2:0;
    const w=east?z1-z0:x1-x0,half=w*.5;
    const depth=east?x1-x0:z1-z0;
    // End the screen walls one bay before the east stair. At the foot
    // of the stair the stone deck continues across to the level yard.
    const reveal=depth-(lot.sideDoor?.recess??0);
    const x=lot.x+(east?x1:(x0+x1)*.5),z=lot.z+(east?(z0+z1)*.5:z1);
    // u runs along the lintel, v points outwards. Zero is the outer
    // reveal. Keep the cut's lower plane below the surface of the slab.
    const floor=lot.y+y0+.008,ceiling=lot.y+y1;
    const at=(u,y,v)=>[x+(east?v:u),y,z+(east?-u:v)];
    const bar=(u,y,v,a,h,b,c,m=wood,roll=0)=>box(...at(u,y,v),a,h,b,c,m,turn,roll);
    const rod=(u,y,v,a,h,c,m)=>put('pole',...at(u,y,v),a,h,a,c,m);
    const spar=(u,y,v,U,Y,V,d,c,m=wood)=>beam(...at(u,y,v),...at(U,Y,V),d,c,m);
    const dark=0x321f24,slate=0x48434c;
    // The east stair at the arena stays intact. Its foot lies a few
    // centimetres before the cut. Leave the street clear of the outer posts.
    const lip=court?.04:floor>3?1.55:1.18,face=court?-.93:0;
    const start=-depth-(court?.33:.08);
    const span=lip-start,mid=(lip+start)*.5;
    const finish=market?wood:stone;
    const plinth=max(.16,floor+.03);
    bar(0,floor-plinth*.5,mid,w+.1,plinth,span,slate,stone);
    // Stretcher joints and bronze runners. The stone panels sit clear of
    // the subfloor; no collision-only ramp or invisible threshold.
    const bays=ceil(span/(market?.37:.92)),pitch=span/bays;
    for(let i=0;i<bays;i++){
      const v=start+(i+.5)*pitch;
      bar(0,floor+.007,v,w-.11,.014,pitch-.012,ash,finish);
    }
    for(const s of sides){
      bar(s*(half-.29),floor+.015,mid,.105,.012,span-.03,inset);
      bar(s*(half-.37),floor+.015,mid,.022,.012,span-.03,brassEdge,brass);
      // Line the exposed cut edges all the way to the inner room.
      const u=s*(half-.055),length=reveal+face;
      const v=face-length*.5,H=ceiling-floor;
      const n=ceil(length/1.48),bay=length/n;
      const exit=lot.sideDoor?.side===s?lot.sideDoor.bay:-1;
      function lining(v,d){
        bar(u,floor+H*.5,v,.117,H,d,post);
        bar(u-s*.071,floor+.211,v,.093,.422,d,ash,stone);
        for(const y of [.49,1.02,H-.57]){
          bar(u-s*.065,floor+y,v,.074,.093,d,dark);
          bar(u-s*.102,floor+y+.037,v,.031,.029,d,bronze,brass);
        }
      }
      if(exit<0)lining(v,length);
      else{
        const a=-reveal+exit*bay,b=a+bay;
        lining((a-reveal)*.5,a+reveal);lining((b+face)*.5,face-b);
        const h=2.66;
        bar(u,floor+(H+h)*.5,(a+b)*.5,.127,H-h,bay,post);
        bar(u,floor+h,(a+b)*.5,.242,.15,bay,inset);
        bar(u,floor+h-.078,(a+b)*.5,.249,.025,bay,bronze,brass);
        for(const t of [a,b])bar(u,floor+h*.5,t,.229,h,.129,post);
      }
      for(let i=0;i<n;i++){
        if(i===exit)continue;
        const t=-reveal+bay*(i+.5),h=H-1.91;
        bar(u-s*.068,floor+1.179+h*.5,t,.048,h,bay-.184,inset);
        for(const d of sides){
          bar(u-s*.081,floor+1.179+h*.5,t+d*(bay*.5-.133),.043,h-.063,.036,bronze,brass);
          bar(u-s*.081,floor+1.179+h*.5+d*(h*.5-.051),t,.043,.038,bay-.289,bronze,brass);
        }
      }
    }
    // Crossbeams and their short corbels shade the inner passage. They
    // meet a pitched ceramic hood on the exterior face.
    const gap=reveal+face;
    bar(0,ceiling-.052,face-gap*.5,w,.113,gap,dark);
    const divisions=ceil(gap/1.49);
    for(let i=0;i<=divisions;i++){
      const v=face-i*gap/divisions;
      bar(0,ceiling-.173,v,w+.062,.186,.193,post);
      bar(0,ceiling-.272,v,w-.16,.026,.096,bronze,brass);
      for(const s of sides){
        const u=s*(half-.137);
        bar(u,(floor+ceiling)*.5,v,.157,ceiling-floor,.197,post);
        bar(u-s*.083,ceiling-.381,v,.336,.254,.289,inset);
        bar(u-s*.128,ceiling-.329,v,.436,.079,.338,bronze,brass);
      }
    }
    for(const s of sides){
      const u=s*(half+.033);
      const postHeight=ceiling-floor;
      bar(u,floor+postHeight*.5,face+.075,.355,postHeight,.373,post);
      bar(u,floor+.208,face+.085,.533,.431,.562,ash,stone);
      for(const h of [.478,.594,postHeight-.864,postHeight-.482]){
        bar(u,floor+h,face+.079,.393,.058,.412,bronze,brass);
      }
      for(const d of sides)bar(u+d*.119,(floor+ceiling)*.5,face+.267,.024,postHeight-.96,.029,brassEdge,brass);
      bar(u,ceiling-.197,face+.231,.506,.262,.896,dark);
      bar(u,ceiling-.079,face+.271,.642,.102,.979,inset);
      spar(u,ceiling-.956,face+.203,u,ceiling-.314,face+.603,.104,post);
      lamp(u,ceiling-.397,face+.697,.88);
    }
    bar(0,ceiling-.409,face+.065,w,.431,.416,inset);
    bar(0,ceiling-.636,face+.068,w+.244,.079,.482,post);
    for(const h of [.246,.563])bar(0,ceiling-h,face+.288,w-.288,.034,.041,brassEdge,brass);
    for(let i=-2;i<=2;i++){
      const u=i*w*.158,wid=i===0?.262:.161;
      bar(u,ceiling-.403,face+.307,wid,wid,.058,bronze,brass,PI/4);
      bar(u,ceiling-.403,face+.347,wid*.67,wid*.67,.032,dark,wood,PI/4);
      bar(u,ceiling-.403,face+.371,wid*.33,wid*.33,.026,brassEdge,brass,PI/4);
    }
    bar(0,ceiling-.029,face+.397,w+.924,.124,1.001,post);
    put('tile',...at(0,ceiling+.034,face+.366),w+1.162,.378,1.232,inset,3,turn);
    bar(0,ceiling+.419,face+.366,(w+1.162)*.61,.047,.083,bronze,brass);
    for(const s of sides)bar(s*(half-.031),floor+.072,face+.053,.42,.139,.73,slate,stone);

    function lamp(u,y,v,scale){
      const f=t=>y-t*scale;
      rod(u,f(.123),v,.044,.266*scale,bronze,brass);
      rod(u,f(.552),v,.364*scale,.528*scale,paper,5);
      for(const h of [.275,.838]){
        rod(u,f(h),v,.424*scale,.067*scale,dark,wood);
        rod(u,f(h-.039),v,.393*scale,.021*scale,brassEdge,brass);
      }
      for(let i=0;i<6;i++){
        const a=i*PI/3,r=.185*scale;
        rod(u+r*Math.sin(a),f(.551),v+r*Math.cos(a),.022,.537*scale,post,wood);
      }
      rod(u,f(.934),v,.076,.137*scale,bronze,brass);
      rod(u,f(1.083),v,.042,.181*scale,post,wood);
      halo(...at(u,f(.55),v),2.2*scale,paper);
    }

    if(floor<.2)return;
    const count=ceil(floor/.19),stride=court?.265:.35;
    const flights=count>18?[Math.floor(count/2),Math.ceil(count/2)]:[count];
    const rise=floor/count;
    let v=lip,top=floor;
    if(!court)rails(face+.21,top,lip,top,1);
    for(const [index,n] of flights.entries()){
      const end=v+n*stride,bottom=top-n*rise;
      for(let i=0;i<n;i++){
        const y=top-rise*i,t=v+i*stride;
        bar(0,y*.5-.035,t+.5*stride,w+.095,y+.07,stride,slate,stone);
        bar(0,y-.027,t+.5*stride+.004,w+.126,.081,stride+.015,ash,finish);
        bar(0,y-.081,t+stride+.009,w-.085,.021,.021,bronze,brass);
      }
      if(!court)rails(v,top,end,bottom,ceil(n/4));
      if(index+1<flights.length){
        const landing=1.26;
        bar(0,bottom*.5,end+landing*.5,w+.095,bottom,landing,slate,stone);
        bar(0,bottom-.057,end+landing*.5,w+.118,.142,landing,ash,finish);
        rails(end,bottom,end+landing,bottom,1);
        v=end+landing;
      }
      top=bottom;
    }

    // The rail follows the pitch through the intermediate landing. Each
    // run owns its last post so joined flights never duplicate a post.
    function rails(a,y,b,Y,bays){
      const point=t=>[y+(Y-y)*t,a+(b-a)*t];
      for(const s of sides){
        const u=s*(half-.081);
        for(const [h,r,c,m] of [[.115,.199,ash,stone],[.31,.063,post,wood],[.876,.099,post,wood],[.94,.04,bronze,brass]]){
          spar(u,y+h,a,u,Y+h,b,r,c,m);
        }
        for(let i=1;i<=bays;i++){
          const [h,t]=point(i/bays);
          bar(u,h+.516,t,.162,1.164,.157,post);
          bar(u,h+.153,t,.228,.309,.229,ash,stone);
          for(const v of [.316,.994])bar(u,h+v,t,.212,.061,.214,bronze,brass);
          rod(u,h+1.119,t,.157,.086,brassEdge,brass);
          for(const q of [1/3,2/3]){
            const [H,T]=point((i-q)/bays);
            bar(u,H+.573,T,.049,.571,.052,inset);
            bar(u,H+.58,T,.07,.072,.072,bronze,brass);
          }
        }
      }
    }
  }
}
