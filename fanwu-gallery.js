// The wall datum goes through the columns. In each local frame U runs
// along the wall, D towards the hall, so the same cuts work on both sides.
function fanwuGallery(work,side){
  const {T,geo,mat,put}=work;
  const {half,bay,height}=fanwuPlan.hall;
  const yaw=-side*Math.PI/2, {lay,at}=courtBay(work,side*half,0,yaw);
  const oak=0x58372e, ink=0x301e20, rose=0x713229, cinnabar=0x873f2e;
  const jade=0x244941, brass=0x9b7547, copper=0x654838, pale=0x9b866d;
  const signs=[-1,1];
  const box=(...args)=>lay('box',...args);
  const rail=(...args)=>lay('rail',...args);
  const stile=(...args)=>lay('stile',...args);

  // The gauze alone transmits light. It has its own batch, including
  // behind the high transoms and the screens opening onto the gallery.
  if(!geo.fwGauze)geo.fwGauze=new T.BoxGeometry();
  if(!geo.fwGalleryArm){
    // A stepped cloud cut beneath the tenon and a shallow ogee up to
    // the bearing face. Both cross arms and outriggers use this stock.
    function cut(name,points){
      const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
      const g=new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false});
      geo[name]=g.translate(0,0,-.5);
    }
    cut('fwGalleryArm',[[0,0],[1,0],[1,-.19],[.91,-.27],[.72,-.27],
      [.66,-.33],[.66,-.48],[.56,-.55],[.45,-.55],[.35,-.63],[.29,-.76],
      [.26,-.93],[.19,-1],[0,-1]]);
    cut('fwGalleryTie',[[-.91,-.32],[-.35,-.32],[.34,.015],[.56,.015],
      [.56,.32],[.28,.32],[-.41,-.024],[-.91,-.024]]);
    cut('fwGalleryFret',[[-.5,.19],[.5,.19],[.5,-.03],[.25,-.03],
      [.25,.049],[.4,.049],[.4,.11],[.12,.11],[.12,-.19],[-.12,-.19],
      [-.12,.11],[-.4,.11],[-.4,.049],[-.25,.049],[-.25,-.03],[-.5,-.03]]);
    work.turned('fwGalleryShade',[[0,-.22],[.178,-.22],[.264,-.146],
      [.282,.046],[.245,.156],[.177,.215],[0,.215]],10);
  }
  // Turn a cut in the upright plane onto the side of the post.
  function outward(name,u,y,d,w,h,t,c,k){
    put(name,...at(u,y,d),w,h,t,c,k,yaw-Math.PI/2);
  }

  function post(u){
    // A full-height core closes the joints between adjacent light bays.
    box(u,height/2,-.212,1.21,height,1.222,ink,mat.blackwood);
    for(const [y,h,w,d,c,m] of [
      [.137,.274,1.63,1.65,0x655958,mat.stoneHall],
      [.337,.15,1.53,1.5,0x827269,mat.stoneHall],
      [.473,.15,1.43,1.45,copper,mat.steel],
      [.596,.11,1.51,1.49,brass,mat.steel],
      [12.43,.38,1.54,1.49,rose,mat.lacquer],
      [17.18,.39,1.48,1.44,rose,mat.lacquer],
      [height-.16,.32,1.52,1.49,jade,mat.jadePaint]
    ])lay('plate',u,y,-.16,w,h,d,c,m);
    // The grooves are open between three raised bronze-faced timbers.
    // Their dark bottoms sit behind the front bevels, even at a grazing angle.
    for(const [a,b] of [[.6,5.94],[5.94,12.37],[12.47,height-.17]]){
      const y=(a+b)/2,h=b-a;
      stile(u,y,.477,.385,h,.23,pale,mat.steel);
      for(const s of signs){
        stile(u+s*.373,y,.47,.244,h,.215,0x88755f,mat.steel);
        stile(u+s*.575,y,-.114,.21,h,1.344,rose,mat.lacquer);
        stile(u+s*.48,y,.553,.05,h,.105,copper,mat.steel);
        box(u+s*.223,y,.402,.055,h,.038,0x251a1a,mat.blackwood);
      }
    }
    for(const s of signs){
      outward('fwGalleryTie',u+s*.673,5.72,0,1,1,.103,cinnabar,mat.lacquer);
      stile(u+s*.68,3.08,.198,.062,5.02,.194,rose,mat.lacquer);
      for(const y of [.815,5.87,12.12]){
        lay('pin',u+s*.412,y,.593,.081,.089,.081,brass,mat.gilt,0,Math.PI/2);
      }
    }
    rail(u,5.888,.56,1.444,.303,.22,rose,mat.lacquer);
    rail(u,5.75,.592,1.432,.048,.17,copper,mat.steel);
    rail(u,.812,.548,1.396,.16,.203,copper,mat.steel);

    // The lower arm only reaches past the column above the eight metre line.
    // The longer arm takes the weight of the walk and its outer stringer.
    for(const [top,length,drop] of [[9.19,1.242,1.035],[12.6,1.754,1.42],[17.36,1.73,1.27]]){
      const low=top<10, reach=.469+length;
      outward('fwGalleryArm',u,top,.469,length,drop,.48,rose,mat.lacquer);
      for(const s of signs){
        outward('fwGalleryArm',u+s*.252,top-.084,.506,length*.8,drop*.77,.08,oak,mat.timber);
        if(Math.abs(u+s)<3*bay)put('fwGalleryArm',...at(u+s*.296,top+.028,.388),
          low?.75:1.26,drop*.64,.43,low?cinnabar:pale,low?mat.lacquer:mat.steel,yaw+(s<0?Math.PI:0));
      }
      box(u,top+.104,(reach+.104)/2,.469,.218,reach-.104,jade,mat.jadePaint);
      rail(u,top+.235,reach-.218,low?.96:1.5,.218,.416,rose,mat.lacquer);
      rail(u,top+.328,reach-.224,low?1.02:1.604,.071,.453,copper,mat.steel);
      lay('plate',u,top+.091,reach,.338,.16,.053,brass,mat.gilt);
    }
  }

  // Separate shoulders on both faces of each sash. The long vertical
  // bars stand slightly proud of the rails, leaving a visible halved joint.
  function screen(u,bottom,top,count,rows,tint,division){
    const span=bay-1.15,w=span/count,h=top-bottom,y=(top+bottom)/2;
    const lower=top<6,depth=lower ? -.054 : -.142;
    const thickness=lower ? .103 : .084;
    for(let j=0;j<count;j++){
      const x=u-span/2+w*(j+.5), tone=tint+(j%2?0x050305:0);
      lay('fwGauze',x,y,depth-.108,w,h,.042,tone,mat.window);
      for(let n=1;n<division;n++){
        const v=x+w*(n/division-.5);
        box(v,y,depth,thickness,h,.201,ink,mat.blackwood);
      }
      for(let n=1;n<rows;n++){
        const wide=!lower&&n%4===0;
        box(x,bottom+h*n/rows,depth-.013,w,wide?.116:thickness,.178,
          wide?oak:ink,mat.timber);
      }
      if(lower){
        for(const s of signs){
          rail(x,y+s*(h/2-.12),.129,w-.18,.086,.097,cinnabar,mat.lacquer);
          stile(x+s*(w/2-.114),y,.135,.085,h-.162,.118,rose,mat.lacquer);
        }
        // Folded corner irons terminate below the upper rail of each leaf.
        for(const s of signs){
          const a=x+s*(w/2-.114);
          box(a,y+h/2-.29,.201,.113,.339,.048,copper,mat.steel);
          box(a-s*.104,y+h/2-.119,.204,.286,.104,.058,copper,mat.steel);
          lay('pin',a,y+h/2-.388,.228,.049,.036,.049,brass,mat.gilt,0,Math.PI/2);
        }
      }
    }
    for(let n=0;n<=count;n++){
      const x=u+span*(n/count-.5);
      const joint=n>0&&n<count;
      stile(x,y,depth-.023,joint ? .269 : .209,h,.443,oak,mat.timber);
      if(joint)stile(x,y,depth+.179,.155,h,.112,rose,mat.lacquer);
    }
  }

  function lights(u,i){
    const east=side>0;
    const tones=east?[0x708395,0x758794,0x657888]:[0x986153,0x9c6757,0x90594d];
    const colour=tones[(Math.abs(i)+(east?2:0))%3];
    const span=bay-1.14;
    box(u,.76,-.175,span,1.52,.636,0x493736,mat.stoneHall);
    rail(u,.196,.106,span,.342,.371,0x716460,mat.stoneHall);
    rail(u,1.408,.075,span,.224,.49,oak,mat.timber);
    rail(u,1.518,.015,span,.094,.663,rose,mat.lacquer);
    const narrow=east&&i%2===0;
    screen(u,1.52,5.94,narrow?3:2,8,colour,narrow?3:5);
    screen(u,5.94,9.12,1,5,colour,10);
    screen(u,9.12,12.4,1,6,colour,10);
    screen(u,12.4,17.36,3,7,east?0x667a83:0x85574e,3);
    screen(u,17.36,height,2,4,east?0x809092:0x91665a,5);
    for(const [y,h,c] of [[5.94,.35,ink],[9.12,.418,ink],[12.4,.43,oak],
      [13.215,.52,jade],[17.36,.46,jade],[height-.184,.368,ink]]){
      box(u,y,-.153,span,h,.712,c,c===jade?mat.jadePaint:mat.blackwood);
      rail(u,y-h*.326,.19,span,.089,.195,rose,mat.lacquer);
      rail(u,y+h*.31,.16,span,.055,.165,copper,mat.steel);
    }
  }

  function walk(u){
    // A continuous ledge over notched outriggers. The exposed board
    // edges and the rails are offset in depth to avoid coplanar seams.
    box(u,13.063,1.145,bay,.288,2.2,oak,mat.timber);
    for(let j=0;j<6;j++)box(u,13.246,.253+j*.354,bay,.091,.346,
      j%2?0x654335:0x704838,mat.timber);
    for(const [y,d,h,w,c,m] of [
      [12.782,1.924,.302,.352,ink,mat.blackwood],
      [12.839,2.085,.157,.197,jade,mat.jadePaint],
      [12.968,2.164,.077,.124,brass,mat.steel],
      [13.163,2.202,.281,.274,rose,mat.lacquer],
      [13.365,2.074,.161,.232,jade,mat.jadePaint],
      [13.62,2.052,.109,.14,oak,mat.timber],
      [14.148,2.05,.096,.159,oak,mat.timber],
      [14.352,2.073,.18,.237,cinnabar,mat.lacquer],
      [14.443,2.089,.053,.249,copper,mat.steel],
      [17.622,1.143,.278,2.11,jade,mat.jadePaint],
      [17.537,2.124,.245,.392,rose,mat.lacquer],
      [17.692,2.133,.098,.401,copper,mat.steel],
      [height-.188,1.065,.376,2.176,ink,mat.blackwood]
    ])rail(u,y,d,bay,h,w,c,m);
    const pitch=bay/3;
    for(let j=0;j<3;j++){
      const x=u+pitch*(j-1);
      for(const y of [12.692,17.387,height-.466]){
        box(x,y,1.035,.231,.229,2.464,rose,mat.lacquer);
        box(x,y,2.269,.157,.144,.051,copper,mat.steel);
      }
      const a=x-pitch/2;
      if(a>-3*bay+.01)baluster(a);
      for(const s of signs){
        const b=x+s*.657;
        box(b,13.884,2.063,.078,.501,.122,rose,mat.lacquer);
        box(b-s*.151,13.866,2.038,.322,.073,.125,oak,mat.timber);
      }
      lay('fwGalleryFret',x,14.003,2.073,.981,1,.119,rose,mat.lacquer);
      lay('plate',x,13.787,2.079,.22,.22,.135,jade,mat.jadePaint,Math.PI/4);
      lay('shield',x,13.79,2.157,.117,.126,.096,brass,mat.gilt);
    }
  }
  function baluster(u){
    stile(u,13.925,2.061,.164,1.342,.209,rose,mat.lacquer);
    lay('plate',u,13.443,2.063,.237,.23,.253,oak,mat.timber);
    lay('plate',u,14.57,2.062,.222,.149,.247,copper,mat.steel);
    lay('cap',u,14.675,2.064,.196,.086,.201,brass,mat.gilt);
  }
  function lantern(u,y,d,anchor){
    const stem=anchor-y-.21;
    lay('pin',u,anchor-stem/2,d,.044,stem,.044,copper,mat.steel);
    lay('fwGalleryShade',u,y,d,1,1,1,0xffcd8a,mat.lamp);
    for(const s of signs){
      lay('pole',u,y+s*.212,d,.396,.095,.396,ink,mat.blackwood);
      lay('pole',u,y+s*.261,d,.348,.035,.348,brass,mat.gilt);
      lay('pin',u+s*.251,y,d,.032,.314,.032,copper,mat.steel);
    }
    lay('bead',u,y-.301,d,.142,.136,.142,brass,mat.gilt);
  }

  for(let i=-3;i<=3;i++){
    const u=i*bay;
    post(u);
    if(i<3){
      lights(u+bay/2,i);
      walk(u+bay/2);
    }
    if(Math.abs(i)===3){
      baluster(u);
      box(u,13.881,1.165,.188,1.05,1.838,oak,mat.timber);
    }else{
      stile(u,15.35,1.885,.268,4.186,.245,rose,mat.lacquer);
      for(const y of [14.636,16.818])lay('plate',u,y,1.895,.346,.188,.331,copper,mat.steel);
      // Alternate the hangers between the two tiers, clear of the posts.
      if(i%2===0)lantern(u+.57,18.735,2.055,height-.29);
      else lantern(u-.63,14.85,1.934,17.591);
    }
  }
}
