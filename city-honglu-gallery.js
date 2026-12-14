// Assemble each triptych as one small timber lattice. The rear paper,
// bronze latch and sill are separate so the transom casts real shadows.
function hongluScreenForms(T,geo){
  const strip=new T.BoxGeometry(),{position,normal,uv}=strip.attributes;
  for(const [name,diamond] of [['hongluCross',false],['hongluKey',true]]){
    const pos=[],norm=[],tex=[],faces=[],mid=[],far=[];
    function slat(x,y,w,h,a=0,level=0){
      const c=Math.cos(a),s=Math.sin(a),start=pos.length/3;
      for(let i=0;i<position.count;i++){
        const u=position.getX(i)*w,v=position.getY(i)*h;
        const nx=normal.getX(i),ny=normal.getY(i);
        pos.push(x+c*u-s*v,y+s*u+c*v,.081*level+position.getZ(i)*(.91-.127*level));
        norm.push(c*nx-s*ny,s*nx+c*ny,normal.getZ(i));
        tex.push(uv.getX(i),uv.getY(i));
      }
      for(const id of strip.index.array){
        faces.push(start+id);
        if(level<2)mid.push(start+id);
        if(level===0)far.push(start+id);
      }
    }
    for(const s of [-1,1]){
      slat(0,s*.261,1,.032);
      slat(0,s*.424,1,.019);
      slat(0,s*.307,1,.012,0,1);
    }
    for(let i=-1;i<=1;i++){
      const x=.332*i;
      for(const s of [-1,1]){
        slat(x+s*.121,0,.013,.827,0,1);
        for(const y of [-.364,.364])slat(x+s*.065,y,.018,.12,0,2);
        if(diamond){
          for(const q of [-1,1])slat(x+.053*s,.087*q,.015,.214,-s*q*.548,2);
          slat(x,.219*s,.104,.012,0,2);
        }else{
          slat(x+s*.044,0,.013,.504,0,2);
          slat(x,.158*s,.25,.016,0,2);
          slat(x,.114*s,.19,.012,0,2);
        }
      }
    }
    const g=geo[name]=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    g.setIndex(faces);
    g.userData.profiles=[[21,far],[61,mid]];
  }
  strip.dispose();
}

// The projecting boxes hang from the rear and side buildings of one
// open court. Local +Z points into the well, +X runs along each frontage.
function buildCourtGalleries(work,x,{courtRoof,galleryEdge,screenBay}){
  const {PI,atan2,hypot}=Math,turn=PI/2;
  const {sides,box,put,beam,stone,brass,wood,slate,rock,timber,wine}=work;
  const {frame,bracket,lamp}=breweryStock(work);
  const red=0x773326,lacquer=0x552330,walnut=0x46262a,ink=0x232330,sea=0x24504b,
    pine=0x1e6857,gold=0xe9ac60,bronze=0xa06940;
  // Close the back of a balcony with a pair of folding screens. Carved
  // metal corner pieces overlap the rails and expose the dark end grain.
  function shutter(d,p,a,y,z,w,h,open){
    const {put,box}=d;
    for(const s of sides){
      const u=w*.25*s;
      box(...p(u,y,z),w*.491,h,.206,open?ink:lacquer,wood,a);
      for(let j=-2;j<=2;j++)
        box(...p(u+j*w*.088,y,z+.141),.098,h*.927,.12,open?timber:red,wood,a);
      for(const t of sides){
        box(...p(u,y+t*h*.417,z+.181),w*.465,.2,.152,walnut,wood,a);
        box(...p(u,y+t*h*.376,z+.234),w*.473,.038,.077,bronze,brass,a);
        const X=s*w*.458,Y=y+t*h*.449;
        put('tablet',...p(X,Y,z+.227),.379,.391,.15,sea,brass,a);
        put('bead',...p(X,Y,z+.325),.101,.112,.085,gold,brass,a);
      }
      box(...p(u-s*w*.208,y,z+.221),.104,h*.902,.137,sea,wood,a);
      put('milled',...p(.193*s,y-.203,z+.357),.324,.386,1.85,bronze,brass,a);
    }
  }

  // A scrolled capital, gilt knee and nested fret beneath every end post.
  function fret(d,p,a,u,y,z,dir,s){
    const bar=(v,h,w,l,c,t=.066)=>d.put('filet',...p(u+dir*v*s,y+h*s,z),w*s,l*s,t*s,c,brass,a);
    bar(.678,0,1.694,.14,gold);
    bar(.064,-.493,.132,1.169,gold);
    bar(.421,-.317,.731,.104,bronze);
    bar(.772,-.586,.107,.648,gold);
    bar(.556,-.892,.543,.102,gold);
    bar(.312,-.709,.092,.387,gold);
    bar(.46,-.512,.392,.096,gold);
    bar(1.112,-.223,.127,.517,bronze);
    bar(1.337,-.493,.539,.083,gold);
    d.put('bead',...p(u,y,z+.052*s),.18*s,.187*s,.132*s,gold,brass,a);
  }
  function cornice(X,Z,a,y,w,thick){
    const p=frame(X,Z,a);
    box(...p(0,y-.282,.068),w,.608,.526,walnut,wood,a);
    box(...p(0,y+.171,.127),w+.314,.338,.779,sea,wood,a);
    box(...p(0,y+.378,.157),w+.471,.103,.874,bronze,brass,a);
    work.near(X,Z,d=>{
      const bays=Math.ceil(w/4.8);
      const span=w/bays;
      d.put('brocade',...p(0,y-.264,.341),w-.164,.419,1,pine,thick?11:8,a);
      d.box(...p(0,y-.573,.354),w+.176,.102,.157,bronze,brass,a);
      for(let j=0;j<=bays;j++){
        const u=j*span-w*.5;
        d.put('filet',...p(u,y-.094,.435),.337,1.085,.378,sea,brass,a);
        d.put('tablet',...p(u,y-.145,.667),.338,.398,.13,gold,brass,a,PI/4);
        if(thick&&j<bays)for(const s of sides)
          fret(d,p,a,u+(s>0?.154:span-.154),y-.686,.315,s,.691);
      }
    });
  }
  function bay(X,Z,a,y,w,h,depth,style){
    const p=frame(X,Z,a),front=depth-.436,top=y+h;
    const roof=style==='roof',closed=style==='closed',pole=style==='tall';
    const [U,,V]=p(0,0,front);
    // Lower and upper lintels carry the ends of the joists. Widely
    // spaced brackets leave a visible cavity below the floor.
    box(...p(0,y-.289,depth*.468),w+.292,.612,depth*1.122,walnut,wood,a);
    box(...p(0,y+.082,depth*.495),w+.59,.181,depth*1.091,sea,wood,a);
    box(...p(0,top-.241,depth*.429),w+.653,.749,depth*1.174,wine,wood,a);
    box(...p(0,(y+top)*.5,.267),w-.35,h-.34,.719,ink,wood,a);
    if(roof||pole){
      const [cx,,cz]=p(0,0,depth*.486);
      courtRoof(cx,cz,top+.141,w+3.3,roof?2.869:3.377,depth+3.72,a);
    }else{
      box(...p(0,top+.009,depth*.464),w+.876,.211,depth*1.159,sea,brass,a);
      box(...p(0,top+.165,depth*.469),w+.533,.167,depth*1.082,rock,16,a);
      galleryEdge(U,V,top+.237,a,w+.244,3);
    }
    const clear=w*.5-.329;
    for(const q of sides){
      const u=q*clear;
      put('filet',...p(u,y+h*.491,front),.71,h+.236,.711,q<0?red:lacquer,wood,a);
      put('filet',...p(u,y+h*.491,.572),.842,h+.271,.863,lacquer,wood,a);
      box(...p(u,y-.617,depth*.494),.569,.578,depth*1.123,red,wood,a);
      box(...p(u,top-.455,depth*.476),.604,.578,depth*1.096,sea,wood,a);
      beam(...p(u,y-.695*depth,.034),...p(u,y-.341,front),.692,timber,wood);
      box(...p(u,y-.697*depth,.279),.883,.812,.942,red,wood,a);
      const [xx,,zz]=p(u+q*.361,y,front*.512);
      if(closed){
        box(...p(u,y+h*.495,front*.5),.534,h-.34,front-.19,lacquer,wood,a);
        screenBay(xx,zz,a+q*turn,y+h*.525,front*.71,h*.685,false);
      }else{
        galleryEdge(xx,zz,y+.16,a+q*turn,front-.29,2);
        box(...p(u,y+h*.728,front*.156),.353,h*.419,front*.271,walnut,wood,a);
      }
      if(!roof&&!pole)galleryEdge(xx,zz,top+.23,a+q*turn,front-.046,2);
      if(closed||pole)box(...p(u,top-.924,front+.375),.396,2.334,.26,sea,brass,a);
    }
    cornice(U,V,a,top-.233,w+.274,true);
    cornice(U,V,a,y-.244,w+.425,false);
    if(closed)box(...p(0,y+.49*h,front-.5),w-.729,h-.277,.412,lacquer,wood,a);
    else galleryEdge(U,V,y+.144,a,w-.786,3);
    work.near(U,V,d=>{
      const {box,put,beam}=d;
      const reveal=closed?front-.212:.737;
      shutter(d,p,a,y+.493*h,reveal,w-1.263,h-1.355,!closed);
      const n=Math.ceil(w/.673);
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5);
        box(...p(u,y-.51,.47*depth),.249,.491,depth*1.07,walnut,wood,a);
        put('filet',...p(u,y-.616,front+.418),.223,.234,.342,bronze,brass,a);
        if(roof||pole)box(...p(u,top-.578,depth*.46),.178,.239,depth*1.132,timber,wood,a);
      }
      for(const q of sides){
        const u=q*clear;
        bracket(d,...p(u,top-.758,front-.276),a,1.524);
        bracket(d,...p(u,y-.694,front-.782),a,1.311);
        put('filet',...p(u,y-.438,front+.506),.761,.826,.432,sea,brass,a);
        for(const h0 of [.386,.623,h-1.57,h-1.217])
          put('filet',...p(u,y+h0,front),.79,.145,.773,h0>.5?bronze:gold,brass,a);
        put('filet',...p(u,y+h*.517,front+.363),.148,h*.684,.081,pine,brass,a);
        put('filet',...p(u-q*.14,y+h*.517,front+.362),.048,h*.714,.08,bronze,brass,a);
        // A nested secondary knee and split shoe follow each diagonal.
        const base=y-.692*depth;
        beam(...p(u-q*.34,base+.13,.13),...p(u-q*.34,y-.673,front-.06),.171,bronze,brass);
        beam(...p(u,base-.12,.184),...p(u,y-.527,front*.661),.421,walnut,wood);
        box(...p(u,base+.186,.37),.981,.831,.937,lacquer,wood,a);
        box(...p(u-q*.19,y-1.063,front*.388),.107,1.754,front*.372,red,wood,a);
        put('tablet',...p(u,base+.162,.864),.776,.539,.196,bronze,brass,a);
        fret(d,p,a,u-q*.316,top-1.078,front+.372,-q,1.01);
        if(closed)fret(d,p,a,u-q*.301,y+1.26,front+.17,-q,.73);
      }
      if(!closed){
        // Reed screen on the upper third with rolled hem and silk pulls.
        const blind=h*(roof?.174:.263);
        for(let i=0;i<2;i++){
          const u=(i-.5)*(w-1.36)/2,total=(w-1.465)*.5;
          const drop=blind*(i===0?.831:1);
          const z=front-.224,H=top-.831;
          put('brocade',...p(u,H-drop*.5,z),total,drop,1,0xaa7441,66,a);
          put('shaft',...p(u,H-drop,z),.214,total+.252,.214,0xb27d43,wood,a,turn);
          for(const s of sides){
            const X=u+total*.369*s;
            put('collar',...p(X,H-drop,z),.272,.119,.27,gold,brass,a,turn);
            box(...p(X,H-drop*.518,z+.068),.064,drop,.063,walnut,wood,a);
            box(...p(X,H-drop-.247,z),.041,.534,.047,bronze,brass,a);
            put('hongluBell',...p(X,H-drop-.614,z),.228,.276,.217,gold,brass,a);
          }
        }
      }
    });
  }

  function facade(X,Z,a,w,base,h,bays,seed){
    const p=frame(X,Z,a),step=w/bays;
    const bright=seed%3===1;
    box(...p(0,base+.508,0),w+.036,1.017,.47,walnut,wood,a);
    box(...p(0,base+h-.548,.088),w+.123,.966,.518,lacquer,wood,a);
    box(...p(0,base+h-1.067,.232),w+.14,.108,.344,sea,brass,a);
    for(let j=0;j<bays;j++){
      const u=(j+.5)*step-w*.5;
      const [xx,,zz]=p(u,0,.067);
      const lit=bright&&j===Math.abs(seed)%bays||(j*5+seed*3+11)%13===2;
      screenBay(xx,zz,a,base+h*.521,step-.978,h*.566,lit);
      const tall=seed%2&&j%2;
      if(tall)box(...p(u,base+h*.255,.31),step-.93,.407*h,.321,timber,wood,a);
    }
    for(let j=0;j<=bays;j++){
      const u=j*step-w*.5;
      box(...p(u,base+h*.5,.097),.62,h+.009,.843,(j+seed)%4===0?sea:red,wood,a);
      box(...p(u,base+h-1.168,.319),.806,.418,.747,sea,wood,a);
      box(...p(u,base+.456,.254),.859,.931,.657,timber,wood,a);
    }
    work.near(X,Z,d=>{
      for(let j=0;j<=bays;j++){
        const u=j*step-w*.5;
        d.put('filet',...p(u,base+.918,.346),.871,.107,.659,bronze,brass,a);
        d.put('filet',...p(u,base+h-1.332,.321),.874,.109,.886,gold,brass,a);
        if(j===bays)break;
        d.put('brocade',...p(u+step*.5,base+h-.457,.358),step-.696,.553,1,sea,11,a);
        for(const s of sides){
          const t=u+step*.5+s*(step*.5-.698);
          d.box(...p(t,base+1.377,.451),.24,.637,.251,sea,wood,a);
          d.box(...p(t,base+1.68,.471),.31,.089,.292,bronze,brass,a);
        }
      }
    });
  }

  function rear(){
    // The wall behind the crest is continuous at the top, relieved by
    // deep returns and two recessed storeys below its cornice.
    const Z=99.12,back=92.24,front=106;
    box(x,35.638,Z,35.932,24.356,13.754,0x4b2531,wood);
    const levels=[23.46,31.46,39.93,47.816];
    for(let i=0;i<3;i++){
      const y=levels[i],h=levels[i+1]-y;
      facade(x,front,0,35.52,y,h,6,i+2);
      facade(x,back,PI,35.74,y,h,6,i+3);
      box(x,y-.297,Z,36.448,.538,14.492,timber,wood);
      if(i>0){
        box(x,y-.233,107.387,35.914,.414,3.294,walnut,wood);
        galleryEdge(x,108.933,y,0,35.302,10);
        for(let j=-3;j<=3;j++){
          const X=x+j*5.237;
          beam(X,y-2.157,106.014,X,y-.291,108.671,.412,timber,wood);
        }
      }
    }
    // Set the high cornice back behind the floating rooms so the open
    // strip above the drum can be seen from the steps and the rear seats.
    for(const s of sides){
      const X=x+25.791*s;
      box(X,23.964,Z,15.732,47.686,13.688,wine,wood);
      box(X,1.328,Z,16,2.623,14.025,slate,stone);
      for(let j=0;j<5;j++){
        const y=2.639+j*9.036;
        facade(X,92.274,PI,15.026,y,9.036,3,1+j);
        facade(x+33.65*s,Z,s*turn,13.477,y,9.036,2,j+2);
      }
      facade(X,105.981,0,15.027,37.38,10.428,3,6);
    }
    cornice(x,106.517,0,47.447,67.794,false);
    courtRoof(x,Z,47.816,72.832,4.792,18.868);
    // The boxes do not form a symmetrical grid. From the drum steps the
    // lower room is framed against the unlit upper room behind it.
    bay(x-9.12,106.55,0,31.485,7.44,6.077,7.07,'closed');
    bay(x+8.975,106.52,0,26.04,7.83,6.147,6.881,'roof');
    bay(x-17.936,105.856,0,36.478,8.616,6.812,8.987,'open');
    bay(x+18.633,105.911,0,38.116,7.28,6.811,6.347,'closed');
  }

  function peak(X,y,Z,span,rise,edge){
    put('hongluCrownTiles',X,y,Z,span,rise,span,pine,3);
    put('hongluCrownLining',X,y,Z,span,rise,span,edge,brass);
    work.near(X,Z,d=>{
      const scale=span/16;
      for(let j=0;j<8;j++){
        const ridge=t=>{
          const [u,v,w]=hongluRoofPoint(j/8,t,true);
          return [X+span*u,y+rise*v,Z+span*w];
        };
        for(let k=0;k<12;k++)d.beam(...ridge(k/12),...ridge((k+1)/12),.128*scale,k>5?bronze:gold,brass);
        d.put('finBlade',...ridge(1),.686*scale,1.536*scale,1.189*scale,gold,brass,j*PI/4-PI/8);
      }
    });
  }

  function corner(s){
    const X=x+s*26.346,Z=115.999,a=-s*turn,top=s<0?36.176:37.746;
    box(X,top*.5,Z,15.06,top,20.652,0x4e2530,wood);
    box(X,1.218,Z,15.326,2.396,20.916,slate,stone);
    const stages=[2.414,10.42,18.419,26.531,top];
    for(let i=0;i<4;i++){
      const y=stages[i],h=stages[i+1]-y;
      facade(X,126.347,0,14.51,y,h,3,3+i*s);
      facade(X-s*7.562,Z,a,20.353,y,h,4,4+i);
      facade(X+s*7.56,Z,-a,20.351,y,h,4,7-i);
      box(X,y-.299,Z,15.57,.546,21.046,timber,wood);
      if(i===1||i===3)box(X,y-.101,Z,15.78,.216,21.394,bronze,brass);
    }
    // The tall tile peak is carried by a square, open lantern storey.
    const crown=top+8.146;
    box(X,top-.312,Z,16.221,.712,21.38,walnut,wood);
    box(X,top+.079,Z,16.437,.129,21.526,sea,brass);
    box(X,top+4.122,Z,8.711,8.243,9.106,0x582133,wood);
    for(const f of sides){
      for(const q of sides){
        const u=X+5.018*f,v=Z+5.114*q;
        put('shaft',u,top+4.119,v,.831,8.197,.831,red,wood);
        put('socket',u,top+.437,v,1.443,.711,1.443,sea,brass);
        screenBay(X+f*1.962,Z+4.553*q,q>0?0:PI,top+4.217,3.22,5.493,f===s&&q===-1);
        screenBay(X+4.355*f,Z+2.041*q,f*turn,top+4.061,3.38,5.319,f===s&&q===1);
      }
      galleryEdge(X,Z+10.617*f,top+.112,f>0?0:PI,15.993,5);
      galleryEdge(X+7.989*f,Z,top+.125,f*turn,21.158,6);
    }
    const rise=s<0?18.2:22.53;
    peak(X,crown,Z,18.516,rise,bronze);
    box(X,crown-.375,Z,12.967,.83,12.951,timber,wood);
    box(X,crown-.965,Z,12.411,.388,12.48,sea,brass);
    put('collar',X,crown+rise,Z,2.124,.741,2.124,gold,brass);
    put('finial',X,crown+rise+1.433,Z,1.131,2.614,1.131,bronze,brass);
    work.near(X,Z,d=>{
      for(const f of sides)for(const q of sides){
        const u=X+5.018*f,v=Z+5.114*q;
        for(const k of [.853,6.695,7.193])d.put('collar',u,top+k,v,1.037,.238,1.037,bronze,brass);
        bracket(d,u,crown-1.03,v,atan2(f,q),2.329);
      }
    });
    // A change in scale between the side landing and the suspended
    // rooms is visible over both the courtroom desks and the side drums.
    bay(x+s*18.846,113.36,a,s<0?27.56:31.18,7.283,5.687,5.938,s<0?'closed':'roof');
    bay(x+s*23.349,126.387,0,12.42,5.828,4.434,3.396,'open');
  }

  function stair(X,z0,z1,lo,hi,width,steps){
    const step=(z1-z0)/steps,rise=(hi-lo)/steps;
    const mid=(z0+z1)*.5,sign=Math.sign(step),L=hypot(z1-z0,hi-lo);
    const angle=-atan2(hi-lo,Math.abs(z1-z0))*sign;
    for(let i=0;i<steps;i++){
      const y=lo+(i+.5)*rise,z=z0+(i+.5)*step;
      box(X,y-.072,z,width,rise+.144,Math.abs(step),i%2?0x73534a:0x805649,30);
    }
    box(X,(lo+hi)*.5-.618,mid,width,.853,L,walnut,wood,0,0,angle);
    for(const s of sides){
      const u=X+s*width*.5;
      box(u,(lo+hi)*.5-.156,mid,.349,.627,L+.081,sea,wood,0,0,angle);
      beam(u,lo+1.043,z0,u,hi+1.043,z1,.16,bronze,brass);
      for(let j=0;j<=steps;j+=4){
        const y=lo+j*rise,Z=z0+j*step;
        box(u,y+.538,Z,.189,1.311,.195,red,wood);
        put('finial',u,y+1.317,Z,.355,.491,.355,gold,brass);
        if(j>4&&j<steps-4&&j%12===0){
          put('shaft',u,y*.5-.224,Z,.44,y-.26,.44,lacquer,wood);
          put('socket',u,.583,Z,.911,.953,.922,slate,stone);
        }
      }
    }
    work.near(X,mid,d=>{
      for(let j=0;j<steps;j++){
        const y=lo+(j+1)*rise,Z=z0+j*step;
        d.put('filet',X,y-.028,Z,width-.06,.054,.078,bronze,brass);
        for(const s of sides)if(j%4!==0){
          const u=X+s*width*.5;
          d.box(u,y+.314,Z,.083,.817,.097,walnut,wood);
        }
      }
      for(const s of sides){
        const u=X+s*width*.5;
        d.beam(u,lo+.791,z0,u,hi+.791,z1,.11,sea,brass);
      }
    });
  }

  function side(s){
    const a=-s*turn,Z=145.216,X=x+s*32.57;
    const inside=x+s*28.764;
    const floors=[1.18,9.66,17.18,25.686,34.363,42.926];
    const top=floors.at(-1),span=37.814;
    box(X,.637,Z,7.981,1.273,span+.147,slate,stone);
    box(X,top*.5+.584,Z,7.593,top-1.202,span,lacquer,wood);
    for(let i=0;i<5;i++){
      const y=floors[i],h=floors[i+1]-y;
      facade(inside,Z,a,span-.563,y,h,6,4-i);
      facade(x+36.384*s,Z,-a,span-.548,y,h,6,1+i);
      facade(X,164.136,0,7.178,y,h,1,i+3);
      box(X,y-.314,Z,7.911,.591,span+.307,timber,wood);
      if(i===0)continue;
      // The inside stringer is 25.52 m off the centre line. Recess the
      // gallery behind it until the stair reaches the cross landing.
      const end=x+s*26.41,depth=Math.abs(end-inside)+.359;
      box((end+inside)/2,y-.302,Z,depth,.616,span-.251,walnut,wood);
      // Leave two openings where the public staircase meets the landing.
      const rail=(z,w)=>galleryEdge(end,z,y,a,w,Math.ceil(w/4.24));
      if(i===1){rail(133.53,13.873);rail(155.51,16.781)}
      else if(i===2){rail(142.61,32.179);rail(162.788,1.957)}
      else rail(Z,span-.509);
      for(let j=0;j<8;j++){
        const z=129.114+j*4.639;
        box((end+inside)*.5,y-.613,z,depth+.492,.411,.437,red,wood);
        if(i===1&&j<3||i===2&&j>4)continue;
        beam(inside,y-2.184,z,end,y-.362,z,.365,timber,wood);
      }
    }
    // The outer wall carries a second roof and a narrow lookout.
    courtRoof(X,Z,top,41.21,4.572,12.616,a);
    cornice(inside,Z,a,top-.451,span,true);
    cornice(x+s*36.39,Z,-a,top-.44,span,false);
    const split=s<0?19.064:19.481;
    bay(inside,131.372,a,split,8.019,7.224,6.736,s<0?'tall':'closed');
    if(s<0){
      bay(inside,141.16,a,30.717,9.658,6.663,8.149,'open');
      bay(inside,151.832,a,21.37,7.866,6.136,7.319,'closed');
    }else{
      bay(inside,138.173,a,30.717,7.723,6.663,6.688,'closed');
      bay(inside,157.933,a,22.629,8.182,6.316,7.969,'roof');
    }
    bay(inside,158.933,a,32.713,6.172,5.483,5.419,'open');
    // The two lantern galleries extend into the court at different levels.
    const y=s<0?24:22.7,z=s<0?141.8:139.8;
    const lip=x+s*22;
    const p=frame(inside,z,a);
    box(...p(0,y,3.367),6.283,.958,7.082,walnut,wood,a);
    box(...p(0,y+.595,3.426),6.538,.243,7.091,sea,brass,a);
    galleryEdge(lip,z,y+.726,a,6.249,2);
    cornice(lip,z,a,y-.376,6.572,false);
    for(const q of sides){
      const v=z+q*2.716;
      const [u,,w]=p(q*2.712,0,6.316);
      beam(inside,y-5.196,w,u,y-.48,w,.753,timber,wood);
      box((lip+inside)*.5,y-.785,v,7.054,.582,.461,red,wood);
      galleryEdge((lip+inside)*.5,v,y+.703,q>0?0:PI,6.719,2);
      put('filet',lip,y-.459,v,.661,1.861,.576,bronze,brass);
    }
    // The stairs descend on opposite sides of the well in two flights.
    const X0=x+s*23.835;
    box(x+s*25.07,.598,145.422,6.912,1.165,36.595,rock,stone);
    stair(X0,127.337,142.882,1.18,9.66,3.379,40);
    box(x+s*25.643,9.24,144.766,7.029,.84,3.776,walnut,wood);
    galleryEdge(x+s*22.201,144.771,9.66,a,3.688,1);
    stair(X0,146.648,159.58,9.66,17.18,3.379,36);
    box(x+s*24.168,16.758,160.673,4.947,.844,2.192,walnut,wood);
    galleryEdge(x+s*21.725,160.673,17.18,a,2.024,1);
    for(const t of [159.667,161.591])
      beam(inside,11.676,t,x+21.838*s,16.911,t,.572,walnut,wood);
    // The shaded underside of the stairs hosts smaller staffed bays.
    // The upper lanterns stand on the gallery, clear of the handrail.
    for(const [z,y,w] of [[143.86,5.677,4.312],[150.183,7.738,5.966],[157.632,7.738,6.362]]){
      const X=x+s*25.936,p=frame(X,z,a);
      box(...p(0,1.986,-1.124),w,1.714,2.586,walnut,wood,a);
      box(...p(0,y,-1.087),w+.45,.428,2.91,red,wood,a);
      box(...p(0,y+.289,-1.011),w+.754,.191,3.348,sea,brass,a);
      box(...p(0,2.941,-1.057),w+.218,.227,2.945,sea,wood,a);
      for(const t of sides)put('shaft',...p(t*w*.471,(2.916+y)*.5,.11),.282,y-2.723,.282,red,wood);
      work.near(X,z,d=>{
        d.put('brocade',...p(0,2.108,.194),w-.413,.988,1,sea,11,a);
        d.put('brocade',...p(0,y-.084,.372),w-.237,.344,1,lacquer,8,a);
        for(const t of sides){
          const u=t*w*.394;
          d.box(...p(u,y-.621,-.254),.046,.937,.046,bronze,brass,a);
          lamp(d,...p(u,y-1.468,-.254),.53,0xe0aa65);
          bracket(d,...p(t*w*.471,y-.267,.128),a,.927);
        }
      });
    }
  }

  // The east tower is set forward of the gallery. Its two viewing
  // boxes are stacked on a tall pier with a passage underneath.
  function eastTower(){
    const X=x+20.947,Z=147.536,width=7.768,base=23.838,top=39.583;
    const a=-turn,p=frame(X,Z,a);
    box(X,.845,Z,2.137,1.69,6.968,slate,stone);
    for(const s of sides){
      const z=Z+s*2.838;
      put('filet',X,base*.517,z,1.387,base-.682,1.511,lacquer,wood);
      put('filet',X,2.019,z,1.876,1.816,1.874,walnut,wood);
      put('filet',X,1.409,z,2.218,.495,2.173,rock,stone);
      for(const y of [3.021,8.817,15.19,19.92,22.471])
        put('filet',X,y,z,1.574,.282,1.666,sea,brass);
      beam(X,14.381,z,X-2.774,base-.117,z,.757,timber,wood);
      beam(X,16.612,z,X+3.113,base-.466,z,.55,red,wood);
      work.near(X,z,d=>{
        for(const t of sides){
          const u=z+t*.556;
          d.put('shaft',X-.727,12.869,u,.374,19.896,.374,red,wood);
          d.put('socket',X-.727,3.274,u,.681,.724,.681,sea,brass);
          for(const y of [3.691,8.764,15.174,19.972,22.115])
            d.put('collar',X-.727,y,u,.477,.157,.477,bronze,brass);
        }
        for(const [low,high] of [[3.937,8.541],[9.021,14.658],[15.507,19.637]]){
          d.put('tablet',X-.709,(high+low)/2,z,.716,high-low,.156,walnut,wood,a);
          d.put('brocade',X-.795,(high+low)/2,z,.625,high-low-.397,1,sea,11,a);
          for(const h of [low+.126,high-.126])
            d.put('filet',X-.862,h,z,1.542,.162,.233,gold,brass,a);
        }
        bracket(d,X,base-1.14,z,a,2.273);
      });
    }
    for(const y of [8.863,15.149,19.963]){
      box(X,y,Z,1.103,.641,5.519,walnut,wood);
      box(X-.219,y+.351,Z,.843,.112,5.691,sea,brass);
      for(const s of sides)beam(X,y-1.673,Z+s*2.698,X,y-.153,Z+s*.842,.367,red,wood);
    }
    box(X,22.488,Z,1.285,1.982,5.615,walnut,wood);
    cornice(X-.689,Z,a,22.233,6.071,true);
    box(X,base-.41,Z,6.977,.942,width+.285,walnut,wood);
    box(X,base+.121,Z,7.389,.188,width+.684,sea,wood);
    box(X,base+3.811,Z,5.958,7.426,width-.517,0x4c1f2a,wood);
    for(const s of sides){
      facade(X,Z+s*3.641,s>0?0:PI,5.968,base+.161,7.324,1,s+2);
      const [u,,v]=p(3.283*s,0,2.959);
      put('filet',u,base+3.699,v,.661,7.549,.661,red,wood);
    }
    bay(X-2.956,Z,a,base+.136,width-.523,6.981,4.036,'open');
    box(X,31.388,Z,7.561,.565,8.436,sea,wood);
    box(X+1.936,35.338,Z,2.967,7.767,6.185,lacquer,wood);
    for(const s of sides){
      galleryEdge(X,Z+s*4.051,31.76,s>0?0:PI,7.322,2);
      for(const t of sides){
        const u=X+s*3.086,v=Z+t*3.268;
        put('shaft',u,35.384,v,.667,7.726,.667,red,wood);
        put('socket',u,32.073,v,1.133,.934,1.133,bronze,brass);
        work.near(u,v,d=>{
          bracket(d,u,38.986,v,atan2(s,t),1.815);
          for(const y of [32.568,37.601,38.215])d.put('collar',u,y,v,.773,.139,.773,gold,brass);
        });
      }
    }
    galleryEdge(X-3.639,Z,a,31.734,7.942,3);
    box(X,top-.445,Z,8.792,.876,8.919,walnut,wood);
    box(X,top-.026,Z,9.435,.242,9.396,bronze,brass);
    const rise=15.426;
    peak(X,top,Z,14.171,rise,gold);
    put('socket',X,top+rise,Z,1.572,.844,1.572,sea,brass);
    put('finial',X,top+rise+1.49,Z,1.028,2.551,1.028,gold,brass);
  }

  // Join the long stair to a pair of low service galleries. Their roof
  // line steps down toward the public entry, leaving the street in sight.
  function entrance(s){
    const a=-s*turn,X=x+s*30.81,Z=171.504;
    const base=1.18,deck=9.66,ledge=17.18,high=s>0?34.48:29.13;
    const dark=0x4d2531;
    box(X,.632,Z,11.046,1.264,14.737,slate,stone);
    box(X,(base+ledge)/2,Z,10.716,ledge-base,14.691,dark,wood);
    for(const y of [deck,ledge]){
      const lo=y===deck?base:deck;
      facade(X-s*5.371,Z,a,14.159,lo,y-lo,3,s>0?4:5);
      facade(X+s*5.378,Z,-a,14.382,lo,y-lo,3,s>0?7:4);
      facade(X,178.876,0,10.519,lo,y-lo,2,s>0?2:1);
      box(X,y-.391,Z,11.269,.513,15.107,walnut,wood);
      box(X-s*1.763,y-.107,Z+.322,14.324,.293,15.984,sea,brass);
      box(X-s*1.764,y+.051,Z+.369,14.18,.122,15.831,rock,16);
      galleryEdge(X-s*8.796,Z+.341,y+.127,a,15.664,4);
      galleryEdge(X-s*1.673,179.795,y+.127,0,14.161,4);
      for(let j=-1;j<=1;j++){
        const z=Z+4.954*j;
        beam(X-s*5.236,y-2.663,z,X-s*8.761,y-.307,z,.504,walnut,wood);
        put('filet',X-7.018*s,y-.451,z,.499,.433,4.279,red,wood,a);
      }
    }
    // The setback gives the high box a view over the entry landing.
    const upper=x+s*32.635;
    box(upper,(ledge+high)/2,170.579,7.298,high-ledge,12.361,dark,wood);
    for(let i=0;i<2;i++){
      const h=(high-ledge)*.5;
      facade(upper-s*3.674,170.579,a,11.93,ledge+i*h,h,2,i+3);
      facade(upper,176.764,0,7.041,ledge+i*h,h,1,i+4);
      facade(upper+s*3.661,170.579,-a,11.972,ledge+i*h,h,2,i+1);
    }
    bay(upper-s*3.681,169.225,a,s>0?24.394:21.983,8.417,6.938,7.364,'roof');
    courtRoof(upper,170.573,high,14.922,3.142,11.08,a);
    for(const q of sides){
      const u=X+s*(q>0?-3.699:3.731);
      box(u,5.146,179.24,.781,8.124,.841,red,wood);
      put('socket',u,.698,179.24,1.42,1.379,1.428,rock,stone);
    }
    // Green tile eyebrows over the corner serving hatches.
    for(const [u,z,y,w] of [[X-6.791*s,Z,7.046,11.837],[X-6.534*s,Z+2.661,14.261,8.578]]){
      put('tile',u,y,z,w,1.357,3.882,pine,3,a);
      box(u,y-.222,z,w-.142,.32,3.681,timber,wood,a);
      cornice(u-1.684*s,z,a,y-.472,w-.231,false);
      work.near(u,z,d=>{
        for(const q of sides){
          const v=z+(w*.5-.541)*q;
          bracket(d,u+1.031*s,y-.534,v,a,1.633);
          d.beam(u+1.307*s,y-2.346,v,u-1.231*s,y-.286,v,.339,red,wood);
          d.put('finBlade',u-s*1.876,y+.319,z+q*w*.5,.518,.883,.768,bronze,brass,atan2(-s,q));
        }
      });
    }
  }

  function portico(){
    const s=-1,a=turn,X=x-19.935,Z=136.629;
    const p=frame(X,Z,a),w=8.591,y=11.682;
    const sill=5.789;
    // Leave space behind each portico for the lower stair and the
    // adjoining diagonal knees. Both open onto the public square.
    box(X,1.065,Z,3.597,1.211,w-.588,rock,stone);
    box(X,2.103,Z,3.394,1.374,w-.773,walnut,wood);
    box(X,2.852,Z,3.646,.211,w-.549,sea,brass);
    for(const q of sides){
      const u=(w*.5-.776)*q;
      for(const v of [-1.133,1.327]){
        put('shaft',...p(u,(2.882+y)/2,v),.504,y-2.686,.504,red,wood);
        put('socket',...p(u,3.184,v),.877,.641,.877,slate,stone);
        for(const h of [3.527,sill, y-1.018])put('collar',...p(u,h,v),.609,.18,.609,bronze,brass);
      }
      box(...p(u,4.298,.029),.156,2.656,2.482,walnut,wood,a);
      screenBay(X,Z+s*u+.12*q*s,q*s>0?0:PI,4.267,1.821,1.772,false);
    }
    box(...p(0,sill-.182),w-.738,.436,3.511,walnut,wood,a);
    box(...p(0,y-.352),w-.646,.509,3.644,walnut,wood,a);
    box(...p(0,sill-.023,1.827),w-.396,.279,.436,sea,wood,a);
    galleryEdge(X-1.462*s,Z,sill+.052,a,w-1.35,3);
    box(...p(0,(y+5.16)/2,-1.307),w-1.136,y-6.212,.279,timber,wood,a);
    for(const q of sides)screenBay(X+s*1.15,Z+q*(w*.212),a,7.61,w*.302,2.816,q===1);
    courtRoof(X,Z,y,w+1.484,2.134,6.271,a);
    cornice(X-s*1.712,Z,a,y-.557,w-.267,true);
    work.near(X,Z,d=>{
      const {box,put,beam}=d;
      // A dark hanging directory marks the office next to the west stair.
      const U=X+.581,V=Z-1.193;
      box(U-.527,10.858,V,1.936,.225,.298,walnut,wood);
      put('bead',U,11.278,V,.497,.531,.487,bronze,brass);
      put('shaft',U,10.574,V,.159,1.008,.163,bronze,brass);
      put('tablet',U,8.633,V,1.249,3.581,.378,sea,wood,.168);
      for(const q of sides){
        const az=q>0?.168:PI+.168;
        const side=frame(U,V,az);
        put('brocade',...side(0,8.673,.204),.948,3.058,1,0x472436,63,az);
        for(const t of sides){
          put('filet',...side(.549*t,8.633,.227),.094,3.469,.102,bronze,brass,az);
          put('tablet',...side(0,8.633+t*1.63,.227),1.166,.113,.108,gold,brass,az);
        }
      }
      for(const q of sides){
        const u=(w*.5-.776)*q;
        bracket(d,...p(u,y-.656,1.163),a,1.714);
        box(...p(u,4.12,.423),.469,2.397,1.749,red,wood,a);
        for(const h of [3.089,5.481,sill+.167])
          put('filet',...p(u,h,1.44),.627,.147,.552,gold,brass,a);
        beam(...p(u,sill-1.341,1.37),...p(u,sill-.18,1.967),.277,bronze,brass);
      }
      box(...p(0,3.751,1.436),w-1.56,1.611,.236,ink,wood,a);
      box(...p(0,4.622,1.431),w-1.484,.205,.414,walnut,wood,a);
      for(let i=-4;i<=4;i++){
        const u=(w-1.581)*i/9;
        put('tablet',...p(u,3.84,1.617),(w-1.955)/9,1.469,.229,i%2?lacquer:red,wood,a);
        put('brocade',...p(u,3.923,1.741),(w-2.58)/9,.781,1,sea,8,a);
      }
      put('brocade',...p(0,y-1.63,1.448),w-2.464,1.079,1,wine,11,a);
      put('filet',...p(0,y-1.65,1.311),w-2.307,1.376,.241,red,wood,a);
      for(const v of [-1,1])put('filet',...p(0,y-1.644+v*.62,1.477),w-2.224,.071,.148,gold,brass,a);
    });
  }

  // The upper swags span the tower pins. Each long pennon is
  // individually suspended from a bracket on the outer gallery.
  function silk(){
    const w=52.692,y=43.324,z=122.482,h=1.57/.31;
    put('hongluDrape',x,y,z,w,h*1.216,6.671,0xaa3439,41);
    put('hongluDrape',x,y+.526,z-1.643,w,h*.889,4.428,0x7c273b,41);
    for(const s of sides){
      const high=y+(s>0?1.57*1.216:0),X=x+s*w/2;
      put('shaft',X,high,z-1.173,.428,3.233,.428,walnut,wood,0,0,turn);
      put('socket',X,high,z,.947,.683,.947,bronze,brass,0,0,turn);
      put('collar',X,high,z+.413,.792,.201,.792,gold,brass,0,0,turn);
      const west=s<0;
      const U=x+(west?-18.16:18.811),Z=west?128.616:127.636;
      const height=west?27.287:25.102,angle=west?.372:-.332,width=west?2.719:2.077;
      const p=frame(U,Z,angle),suspension=height+.16;
      box(U,suspension,Z-1.63,.327,.388,4.19,timber,wood);
      box(X-s*6.526,suspension,126.189,4.322,.496,.731,walnut,wood);
      beam(U+s*1.99,height-2.148,126.331,U,suspension,Z+.236,.226,bronze,brass);
      put('shaft',U,height,Z,.166,width+1.267,.166,bronze,brass,angle,turn);
      put(west?'hongluWestSilk':'hongluEastSilk',U,height-.047,Z,width,
        west?20.16:16.478,west?6.36:5.891,west?0xc22e4b:0x7e2938,west?67:68,angle);
      work.near(U,Z,d=>{
        for(const q of sides){
          const u=(width*.5+.541)*q;
          d.put('finial',...p(u,height),.472,.807,.487,gold,brass,angle,-q*turn);
          d.beam(U,height+1.092,Z,...p(u,height),.078,bronze,brass);
          for(let j=0;j<3;j++)
            d.put('collar',...p(q*(.293+j*.377),height),.248,.136,.248,gold,brass,angle,turn);
        }
        d.put('shaft',U,height+.451,Z,.166,1.387,.166,red,wood);
        d.put('finial',U,height+1.207,Z,.464,.639,.464,gold,brass);
      });
    }
  }
  rear();
  for(const s of sides){corner(s);side(s);entrance(s)}
  eastTower();
  portico();
  silk();
}
