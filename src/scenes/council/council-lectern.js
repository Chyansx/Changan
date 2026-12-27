// The approach is from +Z on the west side of the decorated plinth.
function councilLectern(work){
  const {T,geo,put,turned,surfaceGeometry,roundBeam,mat,sides}=work;
  const {PI,sin,cos,min}=Math,tau=2*PI;
  const gold=0xeab964,brass=0xcf934d,bronze=0xa0673c,shadow=0x59392b;
  const pine=0x47251e,red=0x713724,cedar=0x935033,black=0x30201f;
  const iron=0x3b3730,green=0x416352,jade=0x569489,aqua=0x70cbc3;
  const gilt=mat.gilt,wood=mat.lacquer,steel=mat.steel;
  const rail=(...p)=>put('rail',...p);
  const bead=(...p)=>put('bead',...p);
  const face=(z,s=1)=>(x,y,d)=>[s*x,y,z+s*d];
  const flank=x=>(z,y,d)=>[x-d,y,z];

  // Share a closed, chamfered section between the load-bearing scrolls, the
  // rails and their fillets. The local planes are right handed on both sides.
  // Batch the custom sweeps by finish instead of making each curl a draw call.
  const carvings=new Map();
  function sweep(at,rows,section,color,kind){
    const key='lectCast'+kind+'_'+color.toString(16);
    if(!carvings.has(key))carvings.set(key,{color,kind,xyz:[],uv:[],idx:[]});
    const {xyz,uv,idx}=carvings.get(key),n=section.length;
    const base=xyz.length/3;
    for(let i=0;i<rows.length;i++){
      const {x,y,nx,ny,w,d,offset=0}=rows[i],k=xyz.length/3;
      for(let j=0;j<n;j++){
        const [a,b]=section[j],u=a*w;
        xyz.push(...at(x+nx*u,y+ny*u,offset+b*d));
        uv.push(j/n,i/(rows.length-1));
        if(i){
          const a=k+j,b=k+(j+1)%n;
          idx.push(a-n,b-n,b,a-n,b,a);
        }
      }
    }
    // Hipped ends keep the branching fillets from sharing flat end faces.
    for(const i of [0,rows.length-1]){
      const {x,y,nx,ny,w,d,offset=0}=rows[i],k=base+n*i;
      const tip=xyz.length/3,reach=(i===0?-1:1)*min(.35*w,.4*d);
      xyz.push(...at(x+ny*reach,y-nx*reach,offset));
      uv.push(.5,i===0?0:1);
      for(let j=0;j<n;j++){
        const a=k+j,b=k+(j+1)%n;
        if(i===0)idx.push(tip,b,a);
        else idx.push(tip,a,b);
      }
    }
  }
  const chamfer=[[1,.56],[.79,1],[-.79,1],[-1,.56],[-1,-.56],[-.79,-1],[.79,-1],[1,-.56]];
  const round=Array.from({length:6},(_,j)=>[cos(j*PI/3),sin(j*PI/3)]);
  // Knots encode the centreline and half width. Narrow tips also taper in
  // depth. Cast-in gold lips sit on the bevels on both faces of a branch.
  function scroll(at,knots,depth,color=bronze,kind=gilt,edge=0,resolution=4){
    const path=new T.CatmullRomCurve3(knots.map(p=>new T.Vector3(...p)));
    const count=(knots.length-1)*resolution,rows=[];
    for(let j=0;j<=count;j++){
      const t=j/count,p=path.getPoint(t),a=path.getTangent(t);
      const len=Math.hypot(a.x,a.y),w=Math.max(.002,p.z);
      rows.push({x:p.x,y:p.y,nx:-a.y/len,ny:a.x/len,w,d:min(depth,.003+1.6*w)});
    }
    sweep(at,rows,edge?chamfer:round,color,kind);
    if(edge)for(const u of sides)for(const v of sides){
      const lip=rows.map(({x,y,nx,ny,w,d})=>{
        const r=min(edge,.31*w,.44*d);
        return {x:x+nx*w*.815*u,y:y+ny*w*.815*u,nx,ny,w:r,d:r,offset:.91*d*v};
      });
      // Each lip follows the same stations as the casting, including the tip.
      sweep(at,lip,round,u===1?gold:brass,gilt);
    }
    return rows;
  }

  // The rim is hollow. Six swept spokes load a deep through-hub and a
  // separate pierced band, so the underside and inside faces remain visible.
  turned('lectRim',[[.78,-.104],[.906,-.106],[.957,-.088],[1,-.043],[1,.043],
    [.957,.088],[.906,.106],[.78,.104],[.745,.061],[.745,-.061],[.78,-.104]],40);
  turned('lectFlange',[[.87,-.035],[.97,-.028],[1,0],[.96,.036],[.88,.038],[.87,-.035]],36);
  function wheel(x,y,z,yaw,r){
    const c=cos(yaw),s=sin(yaw);
    const at=(u,v,h)=>[x+r*(c*u+s*h),y+r*v,z+r*(-s*u+c*h)];
    const spin=(shape,h,radius,depth,color,kind=gilt)=>
      put(shape,...at(0,0,h),radius*r,depth*r,radius*r,color,kind,yaw,0,PI/2);
    spin('lectRim',0,1,1,bronze);
    spin('lectFlange',0,.515,1.92,green,steel);
    spin('shaft',0,.621,.357,iron,steel);
    for(const sign of sides){
      spin('lectFlange',.106*sign,.969,.85,brass);
      spin('lectFlange',.113*sign,.807,.53,gold);
      spin('pole',.17*sign,.563,.091,brass);
      spin('pole',.222*sign,.421,.067,shadow);
      put('orb',...at(0,0,.259*sign),.326*r,.326*r,.149*r,jade,mat.china,yaw);
    }
    for(let i=0;i<6;i++){
      const a=tau*i/6,b=a+.25,ca=cos(a),sa=sin(a);
      const radial=(u,v,d)=>at(ca*u-sa*v,sa*u+ca*v,d);
      scroll(radial,[[.21,-.075,.062],[.392,-.034,.079],[.57,.106,.052],[.704,.119,.07],
        [.806,.013,.086]],.07,brass,gilt,0,3);
      for(const sign of sides){
        put('shield',...at(.86*cos(b),.86*sin(b),.131*sign),
          .109*r,.186*r,.076*r,jade,mat.china,yaw,b);
        bead(...radial(.857,0,.115*sign),.072*r,.072*r,.057*r,gold,gilt,yaw);
      }
    }
  }

  // Splayed feet, underframe, overhanging deck and a flush woven standing mat.
  for(const s of sides){
    for(const z of [-.424,.339]){
      const x=.454*s;
      rail(x,.045,z,.248,.09,.239,black,wood);
      rail(x,.096,z,.221,.028,.216,bronze,gilt);
      rail(x,.137,z,.183,.062,.188,pine,wood);
      put('stile',x,.464,z,.113,.655,.124,red,wood);
      for(const h of [.202,.738]){
        rail(x,h,z,.153,.098,.157,shadow,gilt);
        rail(x,h+.012,z,.159,.021,.162,brass,gilt);
      }
    }
    rail(.452*s,.181,-.044,.107,.079,.833,pine,wood);
    rail(.45*s,.777,-.044,.155,.095,.897,red,wood);
    const side=flank(.477*s);
    for(const b of sides){
      const rib=(u,h,d)=>side(-.043+b*u,h,b*d);
      scroll(rib,[[.385,.132,.064],[.345,.238,.057],[.132,.362,.051],
        [.088,.523,.039],[.245,.656,.045],[.374,.777,.084]],.056,red,wood,.009);
      scroll(rib,[[.128,.358,.025],[.24,.397,.031],[.32,.489,.024],[.282,.562,.019],
        [.21,.536,.014],[.22,.485,.009]],.043);
    }
    // The left end supports the stair landing, the right an exposed axle.
    if(s>0){
      roundBeam([.418,.803,-.016],[.627,.803,-.016],.063,bronze,gilt,'pole');
      wheel(.595,.803,-.016,PI/2,.318);
    }
  }
  for(const z of [-.429,.339]){
    rail(0,.176,z,.91,.101,.13,pine,wood);
    rail(0,.227,z,.912,.019,.127,brass,gilt);
    rail(0,.743,z,.928,.14,.158,red,wood);
    rail(0,.677,z,.901,.026,.163,bronze,gilt);
    for(const s of sides){
      const support=face(z,s);
      scroll(support,[[.431,.217,.066],[.348,.322,.045],[.278,.495,.042],
        [.191,.613,.057],[.081,.68,.068]],.046,pine,wood,.009);
      scroll(support,[[.393,.693,.046],[.311,.638,.028],[.344,.532,.018],
        [.408,.559,.016],[.381,.601,.01]],.035,brass);
    }
  }
  wheel(0,.452,-.466,PI,.249);
  for(let i=-2;i<=2;i++){
    const x=.162*i;
    scroll(face(-.507),[[x-.084,.768,.007],[x-.046,.757,.011],[x,.709,.012],
      [x+.046,.757,.011],[x+.084,.768,.007]],.015,brass);
    put('shield',x,.758,-.509,.041,.058,.021,green,mat.china);
  }
  rail(-.191,.821,.017,1.474,.092,1.101,black,wood);
  rail(-.191,.866,.017,1.549,.033,1.167,brass,gilt);
  rail(-.191,.904,.017,1.527,.069,1.157,cedar,wood);
  rail(-.221,.935,.034,1.24,.01,.939,0x91714e,mat.felt);
  for(const s of sides){
    rail(-.221+.609*s,.941,.034,.013,.005,.924,brass,gilt);
    rail(-.221,.941,.034+.46*s,1.21,.005,.009,brass,gilt);
  }
  rail(-.706,.704,-.044,.518,.173,.932,red,wood);
  const trestle=face(.147);
  scroll(trestle,[[-.87,.704,.079],[-.741,.583,.062],[-.548,.263,.048],[-.45,.184,.059]],.118,pine,wood,.01);
  rail(.058,.431,.451,.839,.716,.113,0x502c21,wood);
  rail(.058,.441,.514,.775,.612,.027,0x633525,wood);
  for(const h of [.126,.765]){
    rail(.058,h,.528,.786,.018,.031,brass,gilt);
    rail(.057,h-.041,.502,.862,.067,.132,red,wood);
  }
  for(const u of [-.316,.422]){
    put('stile',u,.436,.539,.053,.727,.059,brass,gilt);
    put('stile',u,.415,.57,.024,.584,.015,black,wood);
  }
  wheel(.003,.453,.541,0,.17);
  put('ring',.003,.453,.547,.444,.444,1.124,gold,gilt);
  for(const s of sides){
    const faceplate=(u,y,d)=>[.003+s*u,y,.537+s*d];
    scroll(faceplate,[[.166,.718,.011],[.254,.65,.014],[.206,.544,.012],
      [.252,.481,.01],[.289,.436,.009],[.26,.394,.007],[.244,.427,.004]],.013,brass);
    scroll(faceplate,[[.267,.127,.011],[.228,.203,.008],[.144,.233,.01],[.109,.263,.006]],.016,brass);
    scroll(faceplate,[[.144,.23,.01],[.194,.271,.009],[.254,.255,.007],[.229,.232,.004]],.014,brass);
    put('shield',.003+s*.261,.635,.535,.042,.065,.027,green,mat.china);
  }

  // Four treads plus the platform, carried on continuous diagonal stringers.
  const rise=.188,run=.235,centre=councilPlan.pulpit;
  for(const s of sides){
    const slope=Math.atan2(rise,run);
    put('stile',centre+s*.249,.433,1.013,.093,.118,1.256,pine,wood,0,0,slope);
    rail(centre+s*.249,.059,1.464,.153,.118,.154,bronze,gilt);
  }
  for(let i=0;i<4;i++){
    const y=(i+1)*rise,z=.575+(3.5-i)*run;
    rail(centre,y-.111,z+.072,.638,.15,.052,pine,wood);
    rail(centre,y-.135,z+.099,.534,.012,.009,bronze,gilt);
    rail(centre,y-.037,z,.684,.074,.26,0x6a3723,wood);
    rail(centre,y-.038,z+.127,.664,.022,.023,brass,gilt);
    rail(centre,y-.004,z-.008,.559,.011,.167,0x715136,mat.felt);
    for(const s of sides){
      put('shield',centre+.236*s,y-.135,z+.104,.078,.045,.016,brass,gilt);
      rail(centre+.282*s,y-.036,z+.12,.041,.068,.032,bronze,gilt);
      bead(centre+.282*s,y-.036,z+.137,.021,.021,.014,gold,gilt);
    }
  }
  for(const x of [.48,centre+.302]){
    rail(x,.058,1.047,.137,.116,.155,black,wood);
    put('stile',x,.385,1.047,.078,.614,.087,red,wood);
    for(const h of [.116,.309,.638])rail(x,h,1.047,.106,.048,.119,bronze,gilt);
  }
  scroll(flank(centre+.302),[[1.124,.732,.01],[1.047,.697,.044],[.831,.748,.039],
    [.673,.826,.031],[.553,.886,.016]],.041,bronze,gilt,.01);
  scroll(flank(.48),[[1.045,.207,.041],[.926,.142,.039],[.672,.132,.044],
    [.484,.277,.041],[.412,.442,.046]],.049,pine,wood,.009);

  // The left grip bends back towards the book rest beyond the landing.
  for(const s of sides){
    const x=s>0?.48:centre-.312;
    const side=(z,y,d)=>[x-d+(s<0?.476*min(1,Math.max(0,(.298-z)/.56)):0),y,z];
    for(const [z,y,b] of [[1.045,.705,.315],[.438,1.059,.707]]){
      rail(x-.047*s,b,z,.168,.087,.117,shadow,gilt);
      if(s<0||z<1)put('stile',x,(b+y)/2,z,.07,y-b,.077,pine,wood);
      for(const h of [b+.059,y-.05])rail(x,h,z,.09,.033,.097,brass,gilt);
    }
    const grip=scroll(side,[[1.136,.741,.013],[1.078,.701,.038],[.928,.746,.047],
      [.641,.941,.049],[.354,1.276,.054],[.126,1.615,.055],
      [-.067,1.83,.053],[-.27,1.895,.049]],.054,pine,wood,.013,6);
    sweep(side,grip.map(({x,y,nx,ny,w,d})=>({
      x:x-nx*w,y:y-ny*w,nx,ny,w:.005,d:.38*d
    })),round,brass,gilt);
    scroll(side,[[1.044,.579,.029],[.902,.623,.025],[.594,.849,.028],[.417,1.054,.024],
      [.15,1.394,.036],[-.119,1.598,.029],[-.292,1.631,.042]],.032,pine,wood,.007);
    scroll(side,[[.407,.912,.037],[.277,1.03,.053],[.156,1.275,.038],[-.021,1.394,.031],
      [-.162,1.341,.034],[-.136,1.204,.024],[-.043,1.2,.022],[-.013,1.26,.011]],.042);
    scroll(side,[[.18,1.258,.021],[.202,1.146,.032],[.078,1.071,.023],
      [-.06,1.119,.015],[-.111,1.208,.009]],.027,brass);
    // End cap and pin at the landing are visible from the entrance.
    for(const [z,y,r] of [[1.047,.696,.055],[.427,1.171,.064]]){
      roundBeam([x-s*.048,y,z],[x+s*.062,y,z],r,bronze,gilt,'pole');
      bead(x+s*.06,y,z,r*.56,r*1.45,r*1.45,jade,mat.china);
    }
  }

  // Joined uprights, an arched apron and an inclined writing board. The
  // centre of the dais is open to a standing speaker.
  for(const s of sides){
    const upright=face(-.414,s);
    rail(s*.411,.977,-.417,.192,.103,.227,pine,wood);
    rail(s*.411,1.024,-.417,.175,.035,.222,brass,gilt);
    scroll(upright,[[.417,.978,.081],[.383,1.16,.06],[.426,1.449,.055],
      [.407,1.667,.069],[.434,1.916,.084]],.083,red,wood,.011);
    scroll(upright,[[.421,1.219,.037],[.352,1.427,.049],[.236,1.559,.033],
      [.109,1.63,.041],[.059,1.777,.053]],.05,iron,steel,.008);
    scroll(upright,[[.359,1.432,.031],[.256,1.441,.027],[.176,1.358,.018],
      [.221,1.285,.017],[.273,1.334,.012]],.036,brass);
    for(const y of [1.087,1.65,1.817]){
      rail(s*.405,y,-.415,.182,.064,.193,bronze,gilt);
      rail(s*.405,y+.024,-.415,.191,.018,.208,gold,gilt);
    }
  }
  rail(0,1.77,-.413,.915,.191,.186,pine,wood);
  rail(0,1.69,-.412,.909,.037,.211,bronze,gilt);
  rail(0,1.862,-.41,1.015,.078,.315,black,wood);
  rail(0,1.899,-.398,1.139,.035,.422,gold,gilt);
  for(const z of [-.508,-.317]){
    for(const s of sides){
      const curl=face(z,s);
      scroll(curl,[[.031,1.707,.012],[.127,1.79,.016],[.237,1.809,.012],
        [.289,1.748,.013],[.221,1.721,.01],[.187,1.768,.005]],.013,brass);
      scroll(curl,[[.139,1.787,.009],[.234,1.739,.009],[.326,1.79,.018],
        [.395,1.836,.006]],.015,gold);
    }
    put('plate',0,1.773,z,.126,.126,.047,bronze,gilt,0,PI/4);
    put('shield',0,1.774,z,.115,.136,.079,jade,mat.china);
  }
  const tilt=.145;
  const page=(x,y,z)=>[x,2+y*cos(tilt)-z*sin(tilt),-.39+y*sin(tilt)+z*cos(tilt)];
  const board=(x,y,z,w,h,d,c,k)=>put('rail',...page(x,y,z),w,h,d,c,k,0,0,tilt);
  board(0,-.063,0,1.08,.113,.447,red,wood);
  board(0,-.011,0,1.087,.019,.452,brass,gilt);
  board(0,-.003,0,1.037,.014,.414,pine,wood);
  board(0,.025,.182,.89,.044,.034,bronze,gilt);
  board(0,.009,-.015,.599,.013,.314,0xe3c69a,mat.paper);
  put('plate',...page(0,.016,-.017),.513,.263,.0035,0x563426,mat.ink,0,0,tilt-PI/2);
  for(const s of sides){
    const x=s*.306;
    roundBeam(page(x,.036,-.199),page(x,.036,.171),.035,0xdac39c,mat.paper,'shaft');
    for(const b of sides){
      const start=-.014+.18*b;
      roundBeam(page(x,.036,start),page(x,.036,start+.025*b),.022,brass,gilt,'pole');
    }
    board(s*.496,.055,0,.073,.113,.381,cedar,wood);
    for(const z of [-.169,.164])board(s*.496,.063,z,.078,.125,.031,bronze,gilt);
    board(s*.496,.111,0,.061,.013,.365,brass,gilt);
  }

  // The low scroll and the taller fork grow from matching sockets. A dark
  // full-depth spine, pierced volutes and a stepped gold edge read separately
  // even with the warm light directly behind the pierced openings.
  for(const s of sides){
    const wing=face(s<0?-.23:-.26,s);
    scroll(wing,[[.472,.723,.088],[.558,.982,.116],[.588,1.243,.101],
      [.687,1.473,.072],[.902,1.608,.046],[1.059,1.693,.033]],.086,pine,wood,.014,6);
    scroll(wing,[[.483,.844,.037],[.506,1.077,.042],[.545,1.391,.037],
      [.675,1.553,.029],[.837,1.615,.018]],.076,bronze,gilt);
    scroll(wing,[[.589,1.154,.058],[.722,1.305,.045],[.877,1.328,.029],
      [.985,1.465,.021],[1.037,1.563,.006]],.052,bronze,gilt,.008);
    scroll(wing,[[.69,1.29,.023],[.79,1.43,.034],[.905,1.487,.022],
      [.933,1.404,.017],[.871,1.379,.013],[.849,1.423,.007]],.043,brass);
    scroll(wing,[[.769,1.407,.019],[.811,1.541,.021],[.979,1.6,.018],
      [1.079,1.653,.006]],.034,bronze);
    scroll(wing,[[.552,1.078,.025],[.661,1.215,.02],[.753,1.213,.012],
      [.833,1.276,.006]],.043,green,steel);
    // A slotted bronze shoe locks the root into the desk post.
    rail(s*.476,1.066,-.293,.22,.097,.209,bronze,gilt);
    for(const v of sides){
      const boss=(x,y,d,r)=>{
        bead(...wing(x,y,d*v),r,r,.033,gold,gilt);
        bead(...wing(x,y,(d+.014)*v),r*.66,r*.72,.031,jade,mat.china);
      };
      boss(.581,1.25,.085,.086);
      boss(.728,1.5,.082,.047);
      boss(.871,1.379,.021,.036);
    }
  }
  const left=face(-.23,-1);
  scroll(left,[[.867,1.591,.038],[1.032,1.683,.046],[1.111,1.842,.036],
    [1.125,2.113,.024],[1.176,2.352,.019],[1.29,2.53,.003]],.051,bronze,gilt,.009,6);
  scroll(left,[[.945,1.65,.022],[.901,1.829,.036],[.856,2.044,.009]],.037,pine,wood,.008);
  scroll(left,[[1.095,1.86,.021],[1.063,1.981,.026],[.934,1.99,.021],
    [.889,1.947,.013],[.86,2.042,.004]],.042,brass);
  scroll(left,[[.917,1.755,.027],[.989,1.792,.024],[1.033,1.889,.022],
    [.977,1.929,.014],[.943,1.889,.012],[.972,1.854,.006]],.042,bronze);
  scroll(left,[[.995,1.665,.016],[1.027,1.752,.021],[1.105,1.793,.012]],.037,brass);

  const right=face(-.26);
  scroll(right,[[.801,1.541,.032],[1.047,1.579,.044],[1.198,1.757,.043],
    [1.221,2.002,.032],[1.188,2.288,.024],[1.219,2.46,.017],[1.29,2.557,.003]],
    .063,red,wood,.01,6);
  scroll(right,[[.93,1.623,.022],[1.085,1.721,.039],[1.116,1.908,.021],
    [1.045,2.032,.028],[.916,2.121,.022]],.052,bronze);
  scroll(right,[[1.093,1.904,.016],[1.177,1.949,.012],[1.167,2.039,.009],
    [1.127,2.027,.006]],.041,brass);
  scroll(right,[[1.065,2.007,.025],[1.052,2.158,.031],[1.097,2.265,.019],
    [1.207,2.29,.008]],.042,brass);
  scroll(right,[[1.208,2.195,.016],[1.133,2.214,.021],[1.101,2.137,.018],
    [1.146,2.098,.013],[1.159,2.157,.007]],.038,bronze);
  // Return of the tall S. The lower loop is left open to the room beyond.
  scroll(right,[[.769,1.536,.043],[.968,1.681,.05],[1.029,1.91,.034],
    [.932,2.082,.033],[.645,2.207,.042],[.519,2.434,.05],
    [.563,2.735,.029],[.526,3.119,.003]],.057,pine,wood,.01,6);
  scroll(right,[[.849,2.127,.018],[.767,2.269,.027],[.748,2.518,.026],
    [.831,2.728,.038],[1.001,2.857,.034],[1.061,3.042,.027],[1.04,3.35,.003]],
    .048,bronze,gilt,.01,6);
  scroll(right,[[.557,2.757,.017],[.585,2.646,.032],[.684,2.646,.027],
    [.801,2.794,.014],[.898,2.806,.006]],.041,brass);
  scroll(right,[[.546,2.373,.017],[.58,2.51,.022],[.691,2.568,.024],
    [.756,2.517,.014]],.041,brass);
  scroll(right,[[.758,2.346,.019],[.685,2.296,.024],[.61,2.367,.019],
    [.667,2.454,.016],[.707,2.414,.011],[.673,2.38,.006]],.037,bronze);
  scroll(right,[[.627,2.214,.018],[.686,2.286,.015],[.779,2.249,.012]],.039,brass);
  for(const v of sides){
    bead(...right(.63,2.612,v*.036),.071,.09,.028,green,mat.china);
    bead(...right(.63,2.612,v*.048),.033,.044,.02,gold,gilt);
  }

  // A small armillary on a swan-neck bracket. Its rear pivot supports the
  // inclined graduated band, crossed meridians and the jade centre together.
  const hub=[-.57,2.645,0];
  const bracket=new T.CatmullRomCurve3([[-.493,2.039,-.479],[-.501,2.196,-.477],
    [-.602,2.348,-.395],[-.641,2.5,-.241],[-.609,2.642,-.141],
    [-.57,2.645,0]].map(p=>new T.Vector3(...p)));
  geo.lectBracket=new T.TubeGeometry(bracket,32,.012,8,false);
  put('lectBracket',0,0,0,1,1,1,shadow,gilt);
  for(const t of [.064,.443,.8]){
    const p=bracket.getPoint(t),d=bracket.getTangent(t).multiplyScalar(.019);
    roundBeam(p.clone().sub(d).toArray(),p.add(d).toArray(),.019,brass,gilt,'pole');
  }
  turned('lectBand',[[.871,-.037],[.966,-.037],[1,-.017],[1,.017],
    [.966,.037],[.871,.037],[.851,0],[.871,-.037]],48);
  put('lectBand',...hub,.223,.246,.223,gold,gilt,.337,.217,.166);
  const inclination=new T.Euler(.166,.337,.217,'YXZ');
  const band=(u,v,w)=>new T.Vector3(u,v,w).applyEuler(inclination)
    .add(new T.Vector3(...hub)).toArray();
  for(const a of [0,PI/2]){
    const ax=t=>band(t*cos(a),0,t*sin(a));
    roundBeam(ax(-.207),ax(.207),.0067,brass,gilt,'pole');
    for(const s of sides)roundBeam(ax(.174*s),ax(.193*s),.011,bronze,gilt,'pole');
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24,r=i%3===0?.224:.211;
    roundBeam(band(.19*cos(a),.009,.19*sin(a)),band(r*cos(a),.009,r*sin(a)),
      i%3===0?.004:.0028,shadow,gilt,'pin');
    if(i%6===0)bead(...band(.218*cos(a),0,.218*sin(a)),.032,.028,.032,jade,mat.china);
  }
  const outer=.084;
  put('lectFlange',...hub,.14,.186,.14,0xffda89,gilt,outer,0,PI/2);
  const meridian=-.297;
  put('lectFlange',...hub,.111,.168,.111,brass,gilt,meridian,0,PI/2);
  put('ring',...hub,.242,.242,.315,aqua,mat.aqua,outer);
  // Constrain the inclined polar spindle to the inner meridian plane.
  const axis=t=>[hub[0]-.344*t*cos(meridian),hub[1]+.939*t,hub[2]+.344*t*sin(meridian)];
  roundBeam(axis(-.208),axis(.223),.0078,gold,gilt,'pole');
  for(const s of sides)roundBeam(axis(.126*s),axis(.157*s),.015,bronze,gilt,'pole');
  put('orb',...hub,.087,.087,.087,0x65ab9e,mat.china);
  put('ring',...hub,.099,.099,.61,gold,gilt,.337,.217,1.727);
  for(const [x,y,z] of [axis(.218),axis(-.199)]){
    put('shield',x,y,z,.029,.063,.029,gold,gilt,.19,.334);
  }
  for(const name of ['lectRim','lectFlange','lectBand'])geo[name].normalizeNormals();
  for(const [name,{xyz,uv,idx,color,kind}] of carvings){
    geo[name]=surfaceGeometry(xyz,uv,idx);
    put(name,0,0,0,1,1,1,color,kind);
  }
}
