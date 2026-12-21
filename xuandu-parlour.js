// Local metres above the entrance floor. The three pieces of furniture
// stand behind the north line of columns. Nothing stands on the tea mats.
function xuanduParlour(a){
  const {T,geo,mat,put,roundBeam,sides}=a,p=xuanduPaint;
  const {PI,cos,sin,abs,max,min}=Math,tag='xtTeaRoom';
  const elm=0x61412e,ebony=0x372b26,russet=0x80543a,old=0x907047;
  const jade=0x406259,glaze=0x80a39a,ivory=0xd3c6a5,indigo=0x414f52;
  const pin=(A,B,r,c=old,k=mat.bronze)=>roundBeam(A,B,r,c,k,'pin');

  // The first and last stations are small, flat circles. Cap each with
  // a fan so there is no pinhole or collapsed row on the potter's axis.
  function turn(key,profile,n=24,annular=false){
    const name=tag+key;
    if(!geo[name]){
      a.turned(name,profile,n);
      const g=geo[name],idx=Array.from(g.index.array),m=profile.length;
      for(let i=1;!annular&&i<n-1;i++){
        const j=i*m,k=j+m;
        idx.push(0,k,j,m-1,k-1,k+m-1);
      }
      g.setIndex(idx);
      g.normalizeNormals();
    }
    return name;
  }

  // Curved shoulders and plinths are cut right through the board. The
  // back takes the same bevel as the front, including inside the coves.
  function panel(key,depth,bevel,draw){
    const name=tag+key;
    if(!geo[name]){
      const shape=new T.Shape();
      draw(shape);
      shape.closePath();
      geo[name]=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,
        bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:6});
      geo[name].translate(0,0,-depth*.5);
    }
    return name;
  }

  function lantern(){
    const x=-3.126,z=-.917;
    const {at,lay}=courtBay(a,x,z,0);
    const arm=courtCasting(a,tag+'Arm');
    // The seat straddles the transom. A tenon and lower brace bear
    // the projecting arm, which turns back to meet the bail at its eye.
    lay('stile',-.681,2.481,0,.084,.528,.143,ebony,mat.inkwood);
    lay('stile',-.635,2.481,0,.025,.417,.103,old,mat.bronze);
    for(const y of [2.301,2.667])
      lay('bead',-.62,y,0,.026,.039,.039,p.brass,mat.gilt);
    arm.leaf([[-.651,2.583,0,.041,.042],[-.44,2.572,0,.032,.034],
      [-.224,2.57,0,.027,.033],[-.021,2.602,0,.022,.025],[.081,2.568,0,.012,.018],
      [.062,2.517,0,.012,.016],[.012,2.505,0,.012,.015],[-.016,2.531,0,.009,.013]],
      ebony,mat.inkwood,[[.21,.003,old,mat.bronze]]);
    arm.leaf([[-.654,2.384,0,.033,.027],[-.553,2.476,0,.023,.024],
      [-.404,2.516,0,.017,.02],[-.328,2.566,0,.019,.023]],old,mat.bronze);
    arm.finish(x,0,z);
    if(!geo[tag+'Octagon'])geo[tag+'Octagon']=new T.CylinderGeometry(.5,.5,1,8,1,false,PI/8);
    const lid=turn('Canopy',[[.003,0],[.225,0],[.248,.011],[.249,.026],[.214,.039],
      [.149,.051],[.091,.083],[.048,.086],[.037,.107],[.003,.107]],8);
    const link=tag+'Link';
    if(!geo[link])geo[link]=new T.TorusGeometry(.031,.007,7,20);
    lay(link,0,2.488,0,1,1,1,p.brass,mat.bronze,PI/2);
    for(const [y,r,h] of [[1.997,.222,.194],[1.318,.137,.312]]){
      const f=r/.222;
      lay(tag+'Octagon',0,y,0,2*r,h,2*r,0xedb477,mat.glass);
      for(const s of sides){
        const Y=y+s*h*.5;
        lay(lid,0,Y,0,f,f,f,ebony,mat.inkwood,0,s<0?PI:0);
        lay(tag+'Octagon',0,Y+s*.027*f,0,.501*f,.01*f,.501*f,old,mat.bronze);
        lay(tag+'Octagon',0,Y-s*.007,0,2*r+.012,.014,2*r+.012,p.iron,mat.bronze);
      }
      for(let i=0;i<8;i++){
        const q=(i+.5)*PI/4;
        lay('pin',r*sin(q),y,r*cos(q),.017,h+.008,.017,elm,mat.oak);
      }
    }
    // A folded bail above each canopy. The lower one hangs from a
    // swivel riveted through the underside of the broad upper light.
    for(const [id,bottom,top,w] of [['High',2.177,2.467,.134],['Low',1.524,1.738,.084]]){
      const bail=courtCasting(a,tag+id);
      const d=top-bottom;
      bail.pair([[.01,-.005,0,.011,.012],[w,.015,0,.01,.01],[w*.98,d*.45,0,.009,.011],
        [w*.74,d*.78,0,.009,.01],[0,d,0,.01,.011]],old,mat.bronze,[],4);
      bail.finish(x,bottom,z);
    }
    lay('pole',0,1.759,0,.029,.089,.029,old,mat.bronze);
    lay('bead',0,1.753,0,.064,.067,.064,p.brass,mat.gilt);
    lay('pin',0,1.05,0,.017,.115,.017,old,mat.bronze);
    lay('bead',0,1.019,0,.057,.068,.057,glaze,mat.china);
    lay('silkKnot',0,.996,0,.069,.163,.069,0x806043,mat.cotton);
    lay('silkThreads',0,.996,0,.069,.163,.069,ivory,mat.cotton);
    pin(at(-.624,2.449,0),at(-.709,2.449,0),.018);
  }

  // Double the fabric back over a round rail. Each transverse station
  // continues uninterrupted from one loose hem to the other. The two
  // faces meet the narrow stitched edge along separate normal seams.
  function stole(){
    const key=tag+'Stole',x=[],uv=[],idx=[],m=36,n=30;
    if(geo[key])return key;
    const stride=m+1,face=stride*(n+1);
    for(let f=0;f<2;f++)for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const u=i/m,q=u-.5,r=.041+f*.005;
      const front=j<11,back=j>19,t=front?(11-j)/11:back?(j-19)/11:0;
      const theta=PI*min(1,max(0,(j-11)/8));
      const fold=sin(8*PI*u+.64*t)+.36*cos(15*PI*u-1.37*t);
      const d=r+.025*t+.047*t*fold+.034*t*t;
      const k=x.length/3;
      x.push(.762*q*(1+.09*t*t)-t*.032,
        r*sin(theta)-t*((front?1.193:.842)+.058*q+.013*fold+.061*q*q),
        d*cos(theta));
      uv.push(u,j/n);
      if(i&&j){
        const l=k-stride-1;
        if(f)idx.push(l,l+1,k,l,k,k-1);
        else idx.push(l,k,l+1,l,k-1,k);
      }
    }
    for(const [start,step,count] of [[0,1,m],[m,stride,n],[face-1,-1,m],[stride*n,-stride,n]]){
      for(let i=0;i<=count;i++){
        const k=x.length/3;
        for(const f of [0,1]){
          const o=3*(start+step*i+f*face);
          x.push(x[o],x[o+1],x[o+2]);uv.push(i/count,f);
        }
        if(i)idx.push(k-2,k,k+1,k-2,k+1,k-1);
      }
    }
    geo[key]=a.surfaceGeometry(x,uv,idx);
    return key;
  }

  function wardrobe(){
    const X=-1.264,Z=-5.489;
    const {at,lay}=courtBay(a,X,Z,0);
    const foot=panel('Shoe',.105,.005,s=>{
      s.moveTo(-.307,.005);s.lineTo(-.207,.005);
      s.bezierCurveTo(-.203,.06,.204,.06,.207,.005);
      s.lineTo(.307,.005);s.lineTo(.295,.066);
      s.bezierCurveTo(.244,.11,.123,.062,.063,.147);
      s.lineTo(-.063,.147);s.bezierCurveTo(-.123,.062,-.244,.11,-.295,.066);
    });
    const support=courtCasting(a,tag+'ClothesPeg');
    support.pair([[.791,1.481,0,.027,.025],[.728,1.568,0,.023,.024],
      [.661,1.62,0,.02,.023],[.603,1.721,0,.025,.027]],elm,mat.oak,[],3);
    support.pair([[.778,1.712,0,.036,.035],[.916,1.718,0,.033,.035],
      [1.017,1.744,0,.032,.034],[1.052,1.786,0,.023,.031]],
      elm,mat.oak,[[.35,.003,old,mat.bronze]],4);
    support.finish(X,0,Z);
    const ferrule=turn('Ferrule',[[.002,0],[.039,0],[.044,.011],[.038,.027],[.03,.054],
      [.04,.066],[.039,.081],[.026,.095],[.002,.103]],12);
    for(const s of sides){
      const u=s*.788;
      put(foot,...at(u,0,0),1,1,1,elm,mat.oak,PI/2);
      lay('stile',u,.913,0,.077,1.66,.072,elm,mat.oak);
      for(const y of [.156,.212,1.59,1.696])lay('plate',u,y,0,.085,.023,.079,old,mat.bronze);
      lay(ferrule,u,1.721,0,1,1,1,old,mat.bronze);
      for(const j of sides)pin(at(u,.081,.228*j),at(u,.386,.008*j),.021,elm,mat.oak);
    }
    lay('rail',0,.263,0,1.561,.082,.049,ebony,mat.inkwood);
    lay('rail',0,.305,0,1.563,.016,.054,russet,mat.oak);
    roundBeam(at(-.814,1.726,0),at(.814,1.726,0),.043,russet,mat.oak,'pole');
    lay(stole(),-.173,1.726,0,1,1,1,0x587570,mat.cotton);
    const hem=geo[tag+'Stole'].attributes.position;
    for(const row of [0,1])for(let j=0;j<36;j++){
      const pt=i=>at(hem.getX(i)-.173,hem.getY(i)+1.726,hem.getZ(i)+.0046);
      const i=row*37+j;
      roundBeam(pt(i),pt(i+1),row?.003:.005,ivory,mat.cotton);
    }
    // A cord bears the turned handle. The separate loose hanks follow
    // the same binding and flare to slightly different lengths below it.
    const u=.469;
    for(const s of sides){
      pin(at(u,1.563,.073),at(u+s*.046,1.723,.022),.006,ivory,mat.cotton);
      pin(at(u+s*.046,1.723,.022),at(u,1.774,0),.006,ivory,mat.cotton);
    }
    lay('pole',u,1.344,.073,.032,.468,.032,russet,mat.oak);
    for(const y of [1.121,1.427,1.468,1.563])lay('pole',u,y,.073,.039,.021,.039,old,mat.bronze);
    lay(ferrule,u,1.064,.073,.91,.798,.91,jade,mat.jade);
    const brush=courtCasting(a,tag+'Whisk');
    for(let i=0;i<11;i++){
      const q=2.4*i,w=.052*sin(q),d=.042*cos(q);
      brush.leaf([[.39*w,.01,.39*d,.009,.009],[.82*w,-.098,.82*d,.018,.015],
        [.016+1.17*w,-.237,1.17*d,.017,.016],[.04+1.46*w,-.39,1.34*d,.012,.013],
        [.094+1.89*w,-.527+.043*sin(2*q),1.92*d,.002,.003]],
        i%3?ivory:0xb3a487,mat.cotton,[],2);
    }
    brush.finish(X+u,1.075,Z+.073);
  }

  function jar(x,y,z,s,colour){
    const pot=turn('TeaCrock',[[.002,.009],[.094,.009],[.098,0],[.116,0],[.12,.023],
      [.145,.048],[.152,.08],[.153,.184],[.149,.21],[.137,.227],[.119,.235],
      [.119,.253],[.106,.253],[.104,.23],[.131,.197],[.13,.074],[.107,.03],[.002,.03]]);
    const cover=turn('Seal',[[.002,0],[.126,0],[.13,.009],[.129,.026],[.119,.031],
      [.103,.039],[.034,.044],[.024,.058],[.028,.069],[.021,.077],[.002,.077]]);
    put(pot,x,y,z,s,s,s,colour,mat.china);
    put(cover,x,y+.251*s,z,s,s,s,elm,mat.oak);
    // Register both narrow bands with the facets of the clay body.
    const hoop=tag+'Hoop';
    if(!geo[hoop])geo[hoop]=new T.CylinderGeometry(.5,.5,1,24);
    for(const h of [.078,.194])
      put(hoop,x,y+h*s,z,.309*s,.009*s,.309*s,old,mat.bronze);
  }

  function vase(x,y,z,s,colour){
    const bottle=turn('Bottle',[[.002,.012],[.088,.012],[.089,0],[.109,0],[.112,.023],
      [.104,.041],[.114,.078],[.135,.132],[.146,.18],[.147,.217],[.138,.253],
      [.115,.283],[.087,.301],[.066,.327],[.058,.368],[.058,.408],[.069,.435],
      [.079,.441],[.08,.453],[.068,.46],[.057,.452],[.047,.42],[.045,.37],
      [.049,.333],[.073,.295],[.117,.25],[.13,.21],[.104,.111],[.08,.042],[.002,.042]],32);
    put(bottle,x,y,z,s,s,s,colour,mat.china);
    put('pole',x,y+.032*s,z,.225*s,.009*s,.225*s,p.iron,mat.bronze);
  }

  function sprig(x,y,z){
    const twigs=courtCasting(a,tag+'Bough');
    twigs.leaf([[0,.041,0,.016,.016],[-.021,.527,0,.012,.013],[.061,.637,.016,.012,.011],
      [.145,.661,.01,.011,.01],[.169,.792,-.009,.009,.008],[.288,.922,-.011,.007,.006],
      [.302,1.019,0,.003,.004]],elm,mat.oak,[],3);
    twigs.leaf([[-.009,.539,0,.009,.009],[-.073,.643,0,.008,.008],[-.213,.706,.022,.007,.007],
      [-.254,.794,.013,.006,.006],[-.375,.821,.011,.002,.004]],ebony,mat.inkwood,[],3);
    twigs.leaf([[.166,.779,-.007,.007,.007],[.069,.849,.017,.005,.005],
      [.041,.948,.035,.003,.003]],elm,mat.oak,[],3);
    const buds=[[-.375,.821,.011],[-.254,.794,.013],[-.213,.706,.022],[.302,1.019,0],
      [.288,.922,-.011],[.041,.948,.035],[.069,.849,.017],[.145,.661,.01]];
    buds.forEach(([u,v,d],i)=>{
      const w=(i%2?.095:.074)*(i%3?1:-1);
      twigs.leaf([[u,v,d,.004,.004],[u+w*.51,v+.046,d-.026,.021,.008,.35],
        [u+w*1.21,v+.072,d-.054,.002,.002,.76]],jade,mat.jade,[],3);
      put('bead',x+u,y+v,z+d,.039,.034,.04,i%2?0xc4a792:ivory,mat.blossom);
      if(i%2)for(let j=0;j<5;j++){
        const f=j*PI*.4;
        put('bead',x+u+.022*sin(f),y+v+.022*cos(f),z+d+.006,.028,.035,.022,
          0xd6bfaa,mat.blossom,0,-f);
      }
    });
    twigs.finish(x,y,z);
  }

  function casework(x,y,z,s,colour){
    const piece=(name,u,h,d,w,t,b,c,k)=>put(name,x+u*s,y+h*s,z+d*s,w*s,t*s,b*s,c,k);
    piece('rail',0,.081,0,.496,.162,.317,colour,mat.jade);
    piece('rail',0,.175,0,.502,.026,.327,russet,mat.oak);
    for(const j of sides){
      piece('stile',.184*j,.082,.159,.022,.153,.009,old,mat.bronze);
      piece('rail',.184*j,.19,0,.022,.006,.315,old,mat.bronze);
    }
    piece('plate',0,.137,.164,.056,.061,.013,old,mat.bronze);
    piece('bead',0,.129,.172,.027,.025,.02,p.brass,mat.gilt);
  }

  function cabinet(){
    const x=5.699,z=-5.615;
    const {lay}=courtBay(a,x,z,0);
    const shelf=(u,y,w)=>{
      lay('rail',u,y-.022,0,w,.044,.465,elm,mat.oak);
      lay('rail',u,y-.025,.234,w-.019,.014,.012,russet,mat.oak);
    };
    const arch=panel('CloudShoulder',.05,.004,s=>{
      s.moveTo(-.548,0);s.lineTo(-.548,-.427);
      s.bezierCurveTo(-.439,-.388,-.518,-.246,-.422,-.237);
      s.bezierCurveTo(-.28,-.224,-.376,-.109,-.227,-.12);
      s.bezierCurveTo(-.136,-.117,-.049,-.053,.064,-.068);
      s.bezierCurveTo(.204,-.086,.148,-.151,.293,-.15);
      s.bezierCurveTo(.497,-.144,.357,-.324,.548,-.321);
      s.lineTo(.548,0);
    });
    const apron=panel('Spandrel',.04,.004,s=>{
      s.moveTo(-.38,0);s.lineTo(-.38,-.191);
      s.bezierCurveTo(-.315,-.175,-.351,-.095,-.232,-.071);
      s.bezierCurveTo(-.147,-.046,.143,-.046,.232,-.071);
      s.bezierCurveTo(.351,-.095,.315,-.175,.38,-.191);
      s.lineTo(.38,0);
    });
    for(const s of sides){
      for(const d of sides){
        const v=.199*d;
        for(const w of [.58,1.411]){
          lay('stile',s*w,1.222,v,.086,2.369,.07,elm,mat.oak);
          lay('plate',s*w,.031,v,.105,.062,.096,ebony,mat.inkwood);
          lay('plate',s*w,.072,v,.097,.023,.084,old,mat.bronze);
        }
        lay(apron,s*.995,2.386,v,1,1,1,ebony,mat.inkwood);
      }
      lay('stile',s*1.412,1.406,0,.034,1.948,.042,russet,mat.oak);
      for(const h of [.302,1.546,2.338])lay('rail',s*1.412,h,0,.059,.061,.386,elm,mat.oak);
      for(const h of (s<0?[1.169,1.791]:[1.024,1.599]))shelf(s*.997,h,.827);
      lay('rail',s*.997,.328,.005,.763,.341,.408,ebony,mat.inkwood);
      lay('rail',s*.997,.326,.218,.693,.277,.035,jade,mat.jade);
      lay('plate',s*.997,.331,.239,.097,.069,.013,old,mat.bronze);
      lay('bead',s*.997,.332,.262,.059,.047,.046,p.brass,mat.bronze);
    }
    // The asymmetric arch over the tall central bay has a second,
    // recessed arris. The side openings start at different heights.
    for(const j of sides)lay(arch,0,2.383,.196*j,1,1,1,elm,mat.oak);
    lay(arch,0,2.353,.143,1,.991,.91,old,mat.bronze);
    for(const [h,w] of [[.184,2.96],[.561,2.952],[2.433,3.003]])shelf(0,h,w);
    lay('rail',0,2.449,0,3.078,.034,.529,ebony,mat.inkwood);
    lay('rail',0,2.47,0,3.031,.012,.502,old,mat.bronze);
    shelf(0,.946,1.11);
    lay('rail',0,.342,-.194,1.11,.339,.053,ebony,mat.inkwood);
    for(let i=-4;i<=4;i++)lay('stile',i*.112,.351,.171,.025,.349,.033,elm,mat.oak);
    casework(x-.995,.561,z,1.12,indigo);
    jar(x-1.158,1.169,z,.874,glaze);
    jar(x-.841,1.169,z,.684,0xa49778);
    vase(x-.959,1.791,z,.776,0x637e81);
    casework(x-.123,.561,z,.971,jade);
    vase(x,.946,z,1.046,glaze);
    sprig(x,.946,z);
    jar(x+1.03,.561,z,1.043,0x8e7361);
    casework(x+.989,1.024,z,1.057,indigo);
    casework(x+.961,1.024+1.057*.193,z-.004,.928,0x755440);

    // The jade disc is pierced right through. Two forked stops catch
    // its lower rim, with the rear upright visible through the aperture.
    const bi=turn('Disc',[[.087,-.021],[.184,-.021],[.201,-.013],[.206,0],[.201,.013],
      [.184,.021],[.087,.021],[.078,.012],[.078,-.012],[.087,-.021]],44,true);
    lay('rail',.988,1.623,0,.514,.048,.226,ebony,mat.inkwood);
    lay('stile',.988,1.787,-.058,.041,.336,.055,elm,mat.oak);
    lay(bi,.988,1.893,-.008,1,1,1,0x628b7d,mat.jade,0,PI/2);
    for(const j of sides){
      const u=.988+.139*j;
      lay('stile',u,1.692,0,.057,.146,.098,elm,mat.oak);
      lay('plate',u,1.753,.036,.069,.048,.034,old,mat.bronze);
    }
  }

  function burner(x,y,z){
    // Three short feet carry the thrown bowl. The spaces between
    // the bronze ribs of the cover are open all the way to the ash.
    const belly=turn('Censer',[[.003,0],[.097,0],[.133,.011],[.171,.038],[.19,.063],
      [.191,.092],[.177,.121],[.146,.143],[.145,.154],[.163,.163],[.166,.177],
      [.159,.188],[.14,.188],[.134,.168],[.124,.145],[.156,.114],[.169,.077],
      [.154,.055],[.127,.034],[.092,.027],[.003,.027]],36);
    const knob=turn('LotusBud',[[.002,0],[.082,0],[.082,.014],[.051,.025],[.031,.043],
      [.037,.063],[.029,.079],[.012,.087],[.002,.099]],20);
    const toe=turn('CenserFoot',[[.002,0],[.029,0],[.034,.009],[.027,.023],
      [.024,.034],[.035,.065],[.002,.073]],12);
    const {at,lay}=courtBay(a,x,z,-.127);
    for(let j=0;j<3;j++){
      const q=2*j*PI/3;
      lay(toe,.103*sin(q),y,.103*cos(q),1,1,1,old,mat.bronze);
    }
    lay(belly,0,y+.046,0,1,1,1,0x648579,mat.china);
    lay('pole',0,y+.151,0,.32,.009,.32,0x786b5c,mat.ashlar);
    lay(knob,0,y+.296,0,1,1,1,old,mat.bronze);
    const rib=panel('Vent',.017,.002,s=>{
      s.moveTo(.054,.302);
      s.bezierCurveTo(.089,.292,.112,.225,.152,.226);
      s.lineTo(.157,.235);s.bezierCurveTo(.109,.252,.119,.309,.054,.313);
    });
    for(let j=0;j<16;j++)put(rib,...at(0,y,0),1,1,1,old,mat.bronze,PI*j/8);
    const handles=courtCasting(a,tag+'Handles');
    handles.pair([[.172,.154,0,.016,.022],[.229,.165,0,.012,.017],
      [.264,.219,0,.011,.016],[.251,.254,0,.01,.015],[.218,.244,0,.01,.014],
      [.198,.203,0,.011,.016],[.15,.197,0,.012,.019]],
      old,mat.bronze,[[0,.002,p.brass,mat.gilt]],3);
    handles.finish(x,y,z,-.127);
  }

  function consoleTable(){
    const x=2.002,z=-5.63;
    const {at,lay}=courtBay(a,x,z,0);
    const slab=panel('Curl',.552,.006,s=>{
      s.moveTo(-1.22,.878);s.bezierCurveTo(-1.204,.787,-1.179,.789,-1.092,.789);
      s.lineTo(1.092,.789);s.bezierCurveTo(1.179,.789,1.204,.787,1.22,.878);
      s.lineTo(1.187,.9);s.quadraticCurveTo(1.164,.842,1.092,.842);
      s.lineTo(-1.092,.842);s.quadraticCurveTo(-1.164,.842,-1.187,.9);
    });
    const knee=panel('Splay',.083,.005,s=>{
      s.moveTo(.961,.005);s.lineTo(1.083,.005);
      s.bezierCurveTo(1.066,.126,.972,.161,.963,.326);
      s.bezierCurveTo(.962,.47,1.012,.658,1.008,.776);
      s.lineTo(.879,.776);s.bezierCurveTo(.905,.56,.848,.296,.921,.164);
      s.quadraticCurveTo(.963,.107,.961,.005);
    });
    const cheek=panel('Apron',.049,.004,s=>{
      s.moveTo(-.927,.777);s.lineTo(-.927,.541);
      s.bezierCurveTo(-.798,.538,-.87,.655,-.726,.642);
      s.bezierCurveTo(-.529,.618,-.438,.707,-.344,.703);
      s.bezierCurveTo(-.16,.68,.16,.68,.344,.703);
      s.bezierCurveTo(.438,.707,.529,.618,.726,.642);
      s.bezierCurveTo(.87,.655,.798,.538,.927,.541);s.lineTo(.927,.777);
    });
    lay(slab,0,0,0,1,1,1,russet,mat.oak);
    lay('rail',0,.782,0,2.218,.021,.479,ebony,mat.inkwood);
    for(const s of sides){
      for(const j of sides)put(knee,...at(0,0,.201*j),1,1,1,elm,mat.oak,s>0?0:PI);
      lay(cheek,0,0,.197*s,1,1,1,elm,mat.oak);
      lay('rail',0,.759,.228*s,2.011,.012,.019,old,mat.bronze);
      lay('rail',.943*s,.709,0,.074,.129,.442,elm,mat.oak);
      lay('rail',.935*s,.263,0,.056,.047,.396,elm,mat.oak);
      lay('plate',1.009*s,.039,.201,.12,.023,.096,old,mat.bronze);
    }
    lay('rail',0,.266,0,1.89,.039,.056,elm,mat.oak);
    const y=.848;
    burner(x-.231,y,z);
    casework(x+.667,y,z-.01,.862,indigo);
    // A rest for two bamboo incense measures and their shallow dish.
    const rest=turn('Dish',[[.002,.005],[.064,.005],[.066,0],[.073,0],[.074,.011],
      [.11,.024],[.107,.033],[.087,.026],[.059,.019],[.002,.019]]);
    lay(rest,-.829,y,.057,1,1,1,ivory,mat.china);
    for(const j of sides)pin(at(-.955,y+.037,.05+.018*j),at(-.72,y+.035,.073+.018*j),
      .005,russet,mat.oak);
  }

  function wallScroll(){
    const x=11.417,z=-1.835,y=2.086;
    const {at,lay}=courtBay(a,x,z,-PI/2);
    // A single nail is set in the high rail. The two short wall returns
    // prevent the weighted spindle from swinging towards the low tables.
    pin(at(0,3.163,-.21),at(0,3.163,.052),.018);
    lay('bead',0,3.163,.055,.055,.051,.026,old,mat.bronze);
    for(const s of sides){
      pin(at(0,3.161,.022),at(.716*s,y+.766,.002),.0065,elm,mat.cotton);
      pin(at(.693*s,y-.766,-.235),at(.693*s,y-.766,.002),.018,old,mat.bronze);
      const h=y+.766*s;
      roundBeam(at(-.938,h,0),at(.938,h,0),.034,elm,mat.oak,'pole');
      for(const j of sides){
        pin(at(.889*j,h,0),at(.928*j,h,0),.039,old,mat.bronze);
        lay('bead',.948*j,h,0,.059,.065,.065,jade,mat.jade);
      }
      lay('stile',.803*s,y,.004,.083,1.497,.013,0x8b886a,mat.cotton);
      lay('rail',0,y+.664*s,.006,1.569,.139,.011,0xaca17e,mat.cotton);
      lay('rail',0,y+.585*s,.009,1.569,.014,.014,old,mat.cotton);
    }
    lay('box',0,y,0,1.677,1.533,.008,0xb6a98b,mat.cotton);
    lay('box',0,y,.007,1.531,1.17,.009,0xdbcfae,mat.folio);
    // Narrow layers of cut, tinted silk form distant and near ridges.
    // Each edge tucks under the next layer at the bottom margin.
    const hill=(id,d,c,trace)=>{
      const bottom=-.53-3*(d-.013);
      const key=panel(id,.0035,0,s=>{
        s.moveTo(-.745,bottom);trace(s);s.lineTo(.745,bottom);
      });
      lay(key,0,y,d,1,1,1,c,mat.cotton);
    };
    hill('Haze',.013,0xa4ad99,s=>{
      s.lineTo(-.745,.038);s.bezierCurveTo(-.576,.042,-.513,.188,-.404,.167);
      s.bezierCurveTo(-.29,.183,-.258,.324,-.157,.334);
      s.bezierCurveTo(-.073,.28,-.146,.177,.074,.151);
      s.bezierCurveTo(.181,.141,.31,-.151,.513,.034);
      s.quadraticCurveTo(.654,.118,.745,.09);
    });
    hill('Ridge',.016,0x728c7f,s=>{
      s.lineTo(-.745,-.089);s.bezierCurveTo(-.559,.006,-.57,-.018,-.47,-.019);
      s.bezierCurveTo(-.279,-.06,-.304,.173,-.203,.206);
      s.bezierCurveTo(-.11,.174,-.141,-.117,.197,-.136);
      s.quadraticCurveTo(.329,-.185,.497,-.091);s.lineTo(.745,-.053);
    });
    hill('Shore',.019,0x506e66,s=>{
      s.lineTo(-.745,-.195);s.bezierCurveTo(-.451,-.307,-.458,-.284,-.095,-.372);
      s.bezierCurveTo(.089,-.443,.272,-.283,.366,-.301);
      s.bezierCurveTo(.659,-.328,.513,.009,.745,.071);
    });
    lay('pole',.358,y+.292,.013,.167,.004,.167,0xb98b60,mat.cotton,0,PI/2);
  }

  function teaShelf(){
    const x=11.292,z=-4.013;
    const {at,lay}=courtBay(a,x,z,-PI/2);
    const cleat=panel('Bracket',.043,.003,s=>{
      s.moveTo(-.339,0);s.lineTo(.127,0);s.lineTo(.127,-.049);
      s.bezierCurveTo(-.027,-.055,.02,-.139,-.085,-.139);
      s.bezierCurveTo(-.213,-.14,-.219,-.282,-.339,-.292);
    });
    for(const j of sides){
      // The bracket's local X points into the room, towards -X.
      put(cleat,...at(.365*j,1.523,0),1,1,1,elm,mat.oak,PI);
      lay('stile',.365*j,1.362,-.319,.073,.358,.064,ebony,mat.inkwood);
      lay('bead',.365*j,1.227,-.282,.03,.03,.019,old,mat.bronze);
    }
    lay('rail',0,1.543,0,1.152,.049,.328,elm,mat.oak);
    lay('rail',0,1.553,.163,1.146,.015,.009,old,mat.bronze);
    jar(x,1.5675,z-.233,.781,0x708c85);
    vase(x,1.5675,z+.162,.915,0x8a9784);
  }

  lantern();
  wardrobe();
  consoleTable();
  cabinet();
  teaShelf();
  wallScroll();
}
