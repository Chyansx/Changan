// Each planting has a local frame. The trunk stations and spread of the
// branches are measured across the court and in depth, in metres.
function xuanduPinery(work,site){
  const {T,geo,mat,put,surfaceGeometry}=work;
  const {sin,cos,PI,sqrt,max,min,round}=Math,tau=2*PI;
  const home=site==='home',west=site==='west',gate=site==='gate';
  if(!home&&!west&&!gate)return;
  const prefix='xtBonsai'+site,random=xuanduRandom(home?4291:west?7651:997);
  const between=(a,b)=>a+(b-a)*random();
  const vec=(...p)=>new T.Vector3(...p);
  const batch=()=>({xyz:[],uv:[],idx:[]});
  function vertex(b,p,u,v){
    b.xyz.push(p.x,p.y,p.z);
    b.uv.push(u,v);
  }
  // A clockwise ring viewed from the growing end. Both ends close on
  // their own centres, including the buried heels and the broken twigs.
  function loft(b,n,rows,point){
    const first=b.xyz.length/3;
    for(let i=0;i<rows;i++){
      const k=first+i*n;
      for(let j=0;j<n;j++){
        vertex(b,...point(i,j,tau*j/n));
        if(i){
          const a=k+j,c=k+(j+1)%n;
          b.idx.push(a-n,a,c,a-n,c,c-n);
        }
      }
    }
    for(const i of [0,rows-1]){
      const k=first+i*n,m=b.xyz.length/3,p=vec();
      for(let j=0;j<n;j++){
        p.add(vec().fromArray(b.xyz,3*(k+j)));
        const a=k+j,c=k+(j+1)%n;
        if(i)b.idx.push(m,c,a);
        else b.idx.push(m,a,c);
      }
      vertex(b,p.divideScalar(n),.5,i);
    }
  }
  // Spread the terminal growth along the trained branches. Each fan
  // curves up at the tip. It uses the same cut needles as the grove,
  // including when it casts a shadow on the white wall.
  const leafName='xtPine'+prefix+'Spray',leaf=batch();
  const lobes=home?14:west?12:11;
  for(let i=0;i<lobes;i++){
    const r=sqrt(i/lobes),a=i*2.4+between(-.27,.27);
    const along=vec(cos(a),0,sin(a)),side=vec(-sin(a),0,cos(a));
    const reach=between(.783,1.164),width=between(.179,.299);
    const twist=between(-.922,.922),start=between(-.369,.369);
    const rise=between(.386,.587)-.393*r*r;
    for(let j=0;j<4;j++){
      const t=j/3,swivel=start+twist*t;
      const v=along.clone().multiplyScalar(reach*t*(.096+.498*r));
      v.y=reach*t*(rise+.18*t*t-.068*(1-t));
      const across=side.clone().multiplyScalar(width*cos(swivel)).setY(width*sin(swivel));
      for(const sign of [-1,0,1]){
        const k=leaf.xyz.length/3,tip=v.clone().addScaledVector(across,sign);
        tip.y-=sign*sign*(.063+.051*t);
        vertex(leaf,tip,.5+.5*sign,t);
        if(j&&sign!==-1)leaf.idx.push(k-4,k-3,k,k-4,k,k-1);
      }
    }
  }
  function splitFaces(g){
    const facets=g.toNonIndexed();
    facets.computeVertexNormals();
    g.dispose();
    return facets;
  }
  geo[leafName]=surfaceGeometry(leaf.xyz,leaf.uv,leaf.idx);
  work.sheets.add(leafName);

  function plant(label,x,y,z,yaw){
    const {at,lay}=courtBay(work,x,z,yaw);
    const bark=batch(),snag=batch(),lichen=batch(),stone=batch(),soil=batch();
    function place(id,b,col,kind,split=false){
      if(!b.idx.length)return;
      const name=prefix+label+id,g=surfaceGeometry(b.xyz,b.uv,b.idx);
      geo[name]=split?splitFaces(g):g;
      lay(name,0,y,0,1,1,1,col,kind);
    }
    function floor(u,d){
      if(!gate)return 0;
      const [X,,Z]=at(u,0,d);
      return xuanduLand.lower(X,Z)[0]-y;
    }

    // Tapered splines with a transported cross-section keep the bark
    // furrows continuous through the changes of direction in the trunk.
    function limb(path,n=7,sub=2,b=bark){
      const spline=new T.CatmullRomCurve3(path.map(p=>vec(...p)));
      const count=(path.length-1)*sub,phase=between(0,tau);
      let side,up,centre,radius,length=0;
      loft(b,n,count+1,(i,j,a)=>{
        if(!j){
          const t=i/count,tangent=spline.getTangent(t);
          if(!side)side=Math.abs(tangent.x)<.84?vec(1,0,0):vec(0,0,1);
          side.addScaledVector(tangent,-side.dot(tangent)).normalize();
          up=vec().crossVectors(side,tangent);
          const p=spline.getPoint(t);
          if(i)length+=centre.distanceTo(p);
          centre=p;
          const k=min(path.length-2,Math.floor(i/sub)),f=i/sub-k;
          radius=(1-f)*path[k][3]+f*path[k+1][3];
        }
        const twist=phase+length*.92;
        const r=radius*(1+.098*sin(3*a+twist)+.084*cos(5*a-twist)+.041*sin(8*a+twist*2));
        const v=centre.clone().addScaledVector(side,r*cos(a)).addScaledVector(up,r*sin(a));
        return [v,j/n*tau*path[0][3],length];
      });
      return path;
    }
    const spur=(from,r,...rest)=>limb([[...from.slice(0,3),r],...rest],6,2,snag);
    // Needle pads are open underneath. The small limbs flare sideways,
    // then turn up steeply just before their last flush of new growth.
    const tints=home?[0x234840,0x28544a,0x356457,0x44745f,0x578066]:
      [0x243f33,0x304f3e,0x3b6046,0x4d7252,0x668058];
    function pad(p,w,deep=1){
      const [u,h,d]=p,qty=round(6+w*3.8),angle=between(0,tau);
      for(let i=0;i<qty;i++){
        const a=angle+i*2.4,f=sqrt(i/qty),r=f*w*.81;
        const X=r*cos(a),Z=r*sin(a)*deep;
        const lift=w*(.31-.31*f*f+between(-.06,.062));
        const end=[u+X,h+lift,d+Z];
        const elbow=[u+.62*X-.081*Z,h+lift*.67-.082*w,d+.55*Z+.074*X,.021*w];
        limb([[u,h,d,.032*w],elbow,[...end,.009*w]],4,1);
        const scale=w*between(.59,.842)*(1.17-.23*f);
        const color=tints[min(4,Math.floor(random()*3+2*(1-f)))];
        const bud=vec(...end).lerp(vec(...elbow),.064);
        put(leafName,...at(bud.x,y+bud.y,bud.z),scale,scale*between(.75,1.01),
          scale*deep,color,mat.frond,yaw+a,between(-.21,.21),between(-.19,.19));
      }
    }
    function bough(from,r,points,w,deep){
      const path=limb([[...from.slice(0,3),r],...points],r>.17?10:7,r>.17?3:2);
      pad(path.at(-1),w,deep);
      return path;
    }
    function roots(base,size){
      for(let i=0;i<8;i++){
        const a=tau*i/8+between(-.21,.21),l=size*between(.72,1.13);
        const pt=(f,turn,h,r)=>{
          const u=l*f*cos(a+turn),d=l*f*sin(a+turn);
          return [u,base+h*size+(gate?floor(u,d):0),d,r*size];
        };
        const turn=between(-.41,.42);
        limb([pt(.038,0,.32,.181),pt(.32,0,.163,.161),pt(.62,turn,.075,.104),
          pt(.83,turn*1.39,.034,.056),pt(1,turn*.93,home?-.235:-.102,.012)],8,2);
        if(i%2)limb([pt(.56,turn,.079,.071),pt(.708,turn-.161,.052,.039),
          pt(.89,turn-.34,-.047,.014)],5,2);
      }
    }

    // Jointed stone, mud and moss all have closed undersides. The long
    // furrows of a standing rock continue from the toe up to the crest.
    function crag(u,d,base,w,h,l,lean=0,kind=stone){
      const rock=kind===stone,rough=rock?1:kind===soil?.51:.286,n=rock?15:kind===soil?21:8;
      const profile=rock?[[0,1],[.21,.99],[.42,.82],[.53,.71],[.63,.77],[.81,.692],[.945,.427],[1,.206]]:
        [[0,.76],[.28,1],[.77,.78],[1,.31]];
      const phase=between(0,tau),flutes=Array.from({length:n},()=>between(-.18,.139));
      loft(kind,n,profile.length,(i,j,a)=>{
        const [f,q]=profile[i],bend=sin(f*5.47+phase);
        const r=q*(1+rough*(flutes[j]+.123*sin(a*3+f*2+phase)+.068*cos(a*5+f*3)));
        const X=w*(r*cos(a)+lean*f+.116*f*bend),Z=l*(r*sin(a)+.132*f*cos(4*f+phase));
        const slope=gate&&kind===lichen?floor(u+X,d+Z)-floor(u,d):0;
        const H=slope+h*(f+rough*(.056*X/w+.071*Z/l+.042*sin(3*a+f*7)*q));
        return [vec(u+X,base+H,d+Z),X+Z*.34,H];
      });
    }
    function tuft(u,d,base,w){
      crag(u,d,base-.079*w,w,.227*w,w*.673,0,lichen);
      for(let i=0;i<4;i++){
        const a=i*2.4,r=w*between(.53,.91);
        const X=u+r*cos(a),Z=d+r*.67*sin(a),bed=gate?floor(X,Z):base;
        crag(X,Z,bed-.108*w,w*.314,w*between(.183,.279),w*.287,0,lichen);
      }
    }
    function groundRock(u,d,w,h,l,lean=0){
      const base=floor(u,d);
      crag(u,d,base-.23,w,h+.23,l,lean);
      tuft(u+w*.66,d+.45*l,floor(u+w*.66,d+.45*l),w*.54);
    }

    function basin(){
      // Vary the radius smoothly between joints. The water fits inside
      // the recess and is independent of the stream on the upper terrace.
      const bowl=batch(),water=batch(),n=140;
      const contour=(a,inset)=>[cos(a)*(4.239+.133*sin(a*3+.59)+.074*cos(5*a)-inset),
        sin(a)*(2.854+.105*sin(3*a)+.1*cos(a*4)-inset)];
      const section=[[.162,-.194],[.067,.083],[.081,.146],[.019,.201],
        [-.021,.379],[.046,.493],[.127,.529],[.409,.536],[.489,.477],[.55,.203],[.609,.118]];
      loft(bowl,n,section.length,(i,j,a)=>{
        const [s,h]=section[i],joint=j%5===0&&i>2;
        const [u,d]=contour(a,s+(joint?(i<7?.017:-.017):0));
        const H=h+.019*sin(5*a)+.013*sin(11*a)-(joint?.023:0);
        return [vec(u,H,d),u+.327*d,H];
      });
      loft(water,n,2,(i,j,a)=>{
        const [u,d]=contour(a,i?.493:.59);
        return [vec(u,i?.36:.102,d),u*.082,d*.082];
      });
      place('Basin',bowl,0x928e80,mat.rock);
      place('Water',water,0x477576,mat.pool);
      crag(-.087,.034,.058,1.94,.612,1.372,-.04,soil);
      crag(-1.146,.479,.036,.768,1.487,.629,-.347);
      crag(-1.669,.738,.043,.588,.914,.542,.188);
      crag(1.276,-.591,.045,.827,.934,.461,.263);
      crag(1.763,-.428,.021,.572,.739,.348,.29);
      tuft(-.645,.41,.626,.624);
      tuft(.646,.277,.621,.52);
      tuft(.261,-.778,.55,.442);
      tuft(.574,-.435,.615,.417);
      groundRock(-4.12,.964,.761,1.12,.526,-.227);
      groundRock(-3.847,1.386,.625,.61,.401,-.33);
      groundRock(-.452,3.038,.732,.676,.51,-.371);
      groundRock(.32,3.211,.582,.383,.369,.26);
      groundRock(3.399,-1.967,.797,.912,.536,-.137);
    }
    function residence(){
      basin();
      roots(.564,1.208);
      const trunk=limb([[0,.384,0,.532],[-.475,.952,.169,.436],[-.908,1.551,.172,.357],
        [-.704,2.067,-.024,.318],[.056,2.342,-.223,.288],[.447,2.853,-.147,.264],
        [.072,3.262,.069,.244],[-.854,3.157,.354,.227],[-1.712,2.958,.191,.234],
        [-2.535,3.286,-.042,.223],[-3.362,3.617,-.011,.186],[-3.628,4.141,.247,.158],
        [-3.44,4.811,.336,.129],[-2.933,5.416,.043,.119],[-2.702,6.072,-.213,.091],
        [-3.074,6.561,-.278,.06],[-3.21,6.911,-.112,.032]],17,4);
      pad(trunk.at(-1),1.293,.956);
      const far=bough(trunk[9],.174,[[-3.284,3.431,-.655,.142],[-4.206,3.993,-.911,.121],
        [-4.704,4.602,-.896,.102],[-4.618,5.074,-.715,.071],[-5.008,5.363,-.687,.041],
        [-5.621,5.32,-.541,.022]],1.266);
      bough(far[2],.081,[[-4.838,4.12,-1.285,.061],[-5.219,4.39,-1.423,.021]],.828);
      bough(far[3],.073,[[-4.613,4.698,-1.706,.052],[-3.972,5.216,-2.031,.021]],1.163);
      bough(trunk[10],.112,[[-3.964,3.615,.38,.092],[-4.385,4.059,.846,.063],
        [-4.89,4.25,1.13,.041],[-5.206,4.613,1.143,.026]],.864);
      const near=bough(trunk[7],.123,[[-1.237,3.419,.956,.082],[-1.464,3.756,1.147,.059],
        [-2.054,3.776,1.423,.027]],1.067,.79);
      bough(near[1],.058,[[-1.264,3.516,1.706,.037],[-1.021,3.942,1.917,.018]],.657);
      bough(trunk[11],.103,[[-3.287,4.397,.968,.089],[-2.607,4.498,1.243,.056],
        [-2.366,4.782,1.327,.024]],1.136);
      bough(trunk[12],.084,[[-3.975,5.109,.794,.066],[-4.417,5.843,1.132,.033]],1.166);
      bough(trunk[13],.076,[[-2.28,5.742,.379,.065],[-1.81,5.636,.681,.042],[-1.303,5.847,.744,.021]],1.259);
      bough(trunk[14],.067,[[-2.961,6.217,-.844,.041],[-3.783,6.378,-1.165,.021]],1.234);
      bough(trunk[15],.057,[[-3.446,6.546,.409,.043],[-3.812,6.738,.886,.02]],1.113);
      spur(trunk[5],.116,[.66,3.005,-.522,.083],[.583,3.411,-.983,.041],[.748,3.801,-1.057,.009]);
      spur(trunk[8],.078,[-2.406,2.712,.68,.058],[-2.774,2.872,.925,.031],[-3.095,2.751,.98,.007]);
      spur(far[2],.062,[-4.639,3.949,-.536,.033],[-5.179,4.187,-.324,.009]);
      // Small strips of lichen lie on the sunward side of the root flare.
      limb([[-.263,.848,.429,.077],[-.642,1.18,.525,.067],[-.921,1.504,.569,.031]],6,3,lichen);
    }

    function pot(){
      roots(0,.937);
      tuft(.361,.075,0,.452);
      tuft(-.219,-.439,0,.338);
      tuft(-.49,.57,0,.458);
      const trunk=limb([[0,-.119,0,.267],[.159,.42,.128,.212],[.497,.732,.361,.182],
        [.571,1.125,.679,.167],[.169,1.464,.786,.151],[-.178,1.926,.638,.129],
        [-.012,2.249,.37,.12],[.626,2.537,.418,.109],[.967,2.994,.517,.086],
        [.756,3.273,.441,.073],[.131,3.429,.157,.061],[-.164,3.635,.184,.024]],13,4);
      pad(trunk.at(-1),.887);
      bough(trunk[4],.105,[[-.363,1.569,1.116,.082],[-.92,1.496,1.027,.057],
        [-1.314,1.839,.848,.024]],.776);
      bough(trunk[6],.099,[[-.334,2.401,-.079,.061],[-.873,2.297,-.447,.036],
        [-1.096,2.596,-.607,.022]],.941);
      bough(trunk[7],.086,[[1.04,2.423,.081,.061],[1.402,2.674,.159,.041],
        [1.567,2.791,.48,.019]],.861);
      bough(trunk[8],.071,[[.758,3.071,1.105,.05],[.179,3.12,1.464,.021]],.79);
      bough(trunk[10],.042,[[-.291,3.329,-.412,.029],[-.88,3.487,-.394,.017]],.811);
      spur(trunk[3],.073,[.849,1.253,.808,.042],[1.089,1.529,.792,.013]);
      spur(trunk[6],.053,[.118,2.471,.947,.037],[-.063,2.583,1.229,.012]);
    }
    function left(){
      groundRock(-1.13,.176,.957,1.188,.751,-.279);
      groundRock(-1.872,-.249,.737,.83,.629,-.18);
      groundRock(1.14,-1.21,1.016,.764,.72,.183);
      roots(0,1.295);
      const trunk=limb([[0,-.16,0,.374],[.361,.516,-.207,.267],[.203,1.186,-.38,.232],
        [.543,1.819,-.858,.201],[1.491,2.09,-1.05,.192],[1.949,2.477,-1.248,.163],
        [1.763,3.176,-1.543,.121],[2.031,3.739,-1.661,.102],[2.595,4.03,-1.552,.062],
        [2.704,4.368,-1.267,.033]],11,3);
      pad(trunk.at(-1),1.432);
      const arm=bough(trunk[3],.142,[[-.231,2.12,-.764,.117],[-.679,2.54,-.49,.074],
        [-1.435,2.529,-.32,.053],[-1.663,2.687,-.15,.03]],1.049);
      bough(arm[2],.062,[[-.703,2.965,-1.066,.047],[-.424,3.171,-1.38,.02]],.916);
      bough(trunk[4],.111,[[1.017,2.623,-.505,.091],[.567,2.862,.226,.057],
        [.159,2.97,.479,.031]],1.119);
      const high=bough(trunk[5],.128,[[2.729,2.789,-1.515,.098],[3.198,3.115,-1.947,.077],
        [3.664,3.189,-2.063,.054],[4.002,3.428,-2.247,.023]],1.373);
      bough(high[2],.068,[[3.381,3.593,-2.672,.044],[3.858,3.763,-2.952,.021]],.953);
      bough(trunk[6],.114,[[1.628,3.364,-.836,.085],[1.917,3.72,-.198,.039]],1.392);
      bough(trunk[7],.083,[[1.39,3.699,-2.123,.064],[.99,3.859,-2.234,.03]],1.316);
      spur(trunk[5],.085,[2.457,2.406,-.807,.064],[2.901,2.679,-.786,.017]);
      spur(arm[1],.067,[-.74,2.289,-1.2,.032],[-1.09,2.074,-1.396,.012]);
    }
    function right(){
      groundRock(.815,-.691,.968,1.321,.772,.11);
      groundRock(1.563,-.883,.838,.823,.598,.032);
      groundRock(-.786,.536,.748,.614,.43,-.381);
      roots(0,1.081);
      const trunk=limb([[0,-.131,0,.321],[.357,.394,-.127,.256],[.442,.964,.094,.213],
        [.933,1.396,.356,.186],[1.493,1.577,.197,.151],[1.864,1.94,.237,.127],
        [1.759,2.426,-.069,.099],[1.25,2.676,-.194,.078],[1.137,2.932,-.205,.048]],11,3);
      pad(trunk.at(-1),1.298);
      bough(trunk[3],.107,[[.283,1.793,.581,.083],[.197,2.064,.681,.056],
        [-.221,2.233,.913,.028]],1.111);
      bough(trunk[4],.112,[[1.905,1.687,.792,.079],[2.391,1.947,.748,.046],
        [2.547,2.186,.929,.027]],.914);
      bough(trunk[5],.089,[[2.123,2.224,-.379,.064],[2.651,2.403,-.479,.033]],.889);
      bough(trunk[6],.074,[[1.524,2.641,.56,.061],[1.025,2.811,.914,.032]],1.023);
      bough(trunk[7],.065,[[.737,2.606,-.651,.046],[.153,2.704,-.949,.021]],.967);
      spur(trunk[3],.083,[.832,1.951,.084,.057],[.522,2.088,-.217,.012]);
    }
    function ridge(){
      groundRock(1.521,.074,1.112,3.653,1.464,-.429);
      groundRock(2.386,.373,1.031,2.909,1.086,-.671);
      groundRock(2.859,1.142,.961,1.926,1.016,-.407);
      groundRock(1.216,1.41,1.187,2.417,.953,-.238);
      groundRock(.409,1.486,1.068,1.462,.715,-.322);
      groundRock(.784,-1.609,.923,1.887,.824,.189);
      roots(0,.806);
      const trunk=limb([[0,-.168,0,.239],[-.263,.429,.09,.181],[-.183,.846,-.158,.142],
        [-.421,1.197,-.328,.116],[-.881,1.512,-.244,.087],[-.846,1.911,-.363,.057],
        [-.693,2.26,-.456,.031]],10,3);
      pad(trunk.at(-1),1.072);
      bough(trunk[3],.084,[[-.759,1.166,.041,.06],[-1.354,1.301,.243,.031]],.842);
      bough(trunk[4],.061,[[-1.143,1.653,-.64,.049],[-1.542,1.789,-.691,.026]],.793);
      bough(trunk[5],.059,[[-.576,2.06,.127,.044],[-.218,2.143,.538,.021]],.841);
      spur(trunk[2],.056,[-.53,.838,.255,.034],[-.698,1.007,.474,.014]);
    }
    if(home)residence();
    else if(west)pot();
    else if(label==='West')left();
    else if(label==='East')right();
    else ridge();
    place('Trunk',bark,0x574235,mat.cedar);
    place('Spurs',snag,0x836750,mat.cedar);
    place('Rock',stone,0x8a8b7e,mat.rock,true);
    place('Moss',lichen,0x5a7144,mat.moss);
    place('Loam',soil,0x564937,mat.loam);
  }

  if(home){
    const h=xuanduPlan.home,angle=.761;
    const point=xuanduHomePoint(-7.55+2.3*sin(angle),-h.deck,11.7+2.3*cos(angle));
    plant('Pond',...point,h.yaw+angle);
  }else if(west){
    const w=xuanduPlan.west;
    plant('Pot',...courtBay(work,w.x,w.z,w.yaw).at(9.3,.43,-7.1),w.yaw+.716);
  }else{
    const g=xuanduPlan.gate;
    for(const [name,u,d] of [['West',-14,-6.9],['East',17,-3.5],['Back',21,-7.4]]){
      const [x,,z]=courtBay(work,g.x,g.z,g.yaw).at(u,0,d);
      plant(name,x,xuanduLand.lower(x,z)[0],z,g.yaw-.717);
    }
  }
}
