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
  const red=0x714438,lacquer=0x54333b,walnut=0x473038,ink=0x262634,sea=0x2d504c,
    pine=0x316452,gold=0xdbb57b,bronze=0x996d49;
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
  function bay(X,Z,a,y,w,h,depth,style,passage=0){
    const p=frame(X,Z,a),front=depth-.436,top=y+h;
    const lookout=style==='pavilion',roof=style==='roof'||lookout;
    const closed=style==='closed',pole=style==='tall';
    const [U,,V]=p(0,0,front);
    // Lower and upper lintels carry the ends of the joists. Widely
    // spaced brackets leave a visible cavity below the floor.
    box(...p(0,y-.289,depth*.468),w+.292,.612,depth*1.122,walnut,wood,a);
    box(...p(0,y+.082,depth*.495),w+.59,.181,depth*1.091,sea,wood,a);
    box(...p(0,top-.241,depth*.429),w+.653,(roof||pole) ? .666 : .749,depth*1.174,wine,wood,a);
    box(...p(0,(y+top)*.5,.267),w-.35,h-.34,.719,ink,wood,a);
    if(roof||pole){
      const [cx,,cz]=p(0,0,depth*.486);
      if(lookout)courtRoof(cx,cz,top+.131,w+2.788,2.071,depth+2.816,a,0x223d33);
      else courtRoof(cx,cz,top+.141,w+3.3,roof?2.869:3.377,depth+3.72,a);
    }else{
      box(...p(0,top+.009,depth*.464),w+.876,.211,depth*1.159,sea,brass,a);
      box(...p(0,top+.165,depth*.469),w+.533,.167,depth*1.082,rock,16,a);
      galleryEdge(U,V,top+.237,a,w+.244,3);
    }
    const clear=w*.5-.329;
    // In an occupied gallery the corbel bears above the passage.
    // Its diagonal, nested knee and shoe share the same spring point.
    const spring=Math.max(y-.695*depth,passage+2.38);
    for(const q of sides){
      const u=q*clear;
      put('filet',...p(u,y+h*.491,front),.71,h+.236,.711,q<0?red:lacquer,wood,a);
      put('filet',...p(u,y+h*.491,.572),.842,h+.271,.863,lacquer,wood,a);
      box(...p(u,y-.617,depth*.494),.569,.578,depth*1.123,red,wood,a);
      box(...p(u,top-.455,depth*.476),.604,.578,depth*1.096,sea,wood,a);
      beam(...p(u,spring,.034),...p(u,y-.341,front),.692,timber,wood);
      box(...p(u,spring,.279),.883,.812,.942,red,wood,a);
      const [xx,,zz]=p(u+q*.361,y,front*.512);
      if(closed||lookout){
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
    else if(!lookout)galleryEdge(U,V,y+.144,a,w-.786,3);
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
        bracket(d,...p(u,y-.694,front-.782),a,Math.min(1.311,depth*.292));
        put('filet',...p(u,y-.438,front+.506),.761,.826,.432,sea,brass,a);
        for(const h0 of [.386,.623,h-1.57,h-1.217])
          put('filet',...p(u,y+h0,front),.79,.145,.773,h0>.5?bronze:gold,brass,a);
        put('filet',...p(u,y+h*.517,front+.363),.148,h*.684,.081,pine,brass,a);
        put('filet',...p(u-q*.14,y+h*.517,front+.362),.048,h*.714,.08,bronze,brass,a);
        // A nested secondary knee and split shoe follow each diagonal.
        const base=spring;
        beam(...p(u-q*.34,base+.13,.13),...p(u-q*.34,y-.673,front-.06),.171,bronze,brass);
        beam(...p(u,base-.12,.184),...p(u,y-.527,front*.661),.421,walnut,wood);
        box(...p(u,base+.186,.37),.981,.831,.937,lacquer,wood,a);
        box(...p(u-q*.19,y-1.063,front*.388),.107,1.754,front*.372,red,wood,a);
        put('tablet',...p(u,base+.162,.864),.776,.539,.196,bronze,brass,a);
        fret(d,p,a,u-q*.316,top-1.078,front+.372,-q,1.01);
        if(closed)fret(d,p,a,u-q*.301,y+1.26,front+.17,-q,.73);
      }
      if(!closed&&!lookout){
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
    // Set the high cornice behind the floating rooms.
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
    // Double roof beyond the hanging rooms. The long upper lights are
    // recessed panels with clipped corners, separated by broad pilasters.
    for(let k=0;k<2;k++){
      const ground=k?60.167:47.816,y=k?72.364:60.167,front=k?104.256:106.085;
      const W=k?62.135:67.427,H=y-ground;
      box(x,(ground+y)/2,Z,W,H,2*(front-Z),0x52454a,wood);
      const pitch=W/6;
      for(let j=0;j<6;j++){
        const u=x+pitch*(j-2.5),h=ground+H*.457;
        put('tablet',u,h,front+.066,pitch-1.921,5.958,.719,0x473641,wood);
        put('tablet',u,h,front+.416,pitch-2.574,5.255,.141,0xb69971,brass);
        put('tablet',u,h,front+.493,pitch-2.927,4.908,.126,0x3e3944,wood);
        put('tablet',u,h,front+.564,pitch-3.895,3.944,.062,0x8e755e,brass);
        put('tablet',u,h,front+.613,pitch-4.203,3.592,.064,0x52484e,wood);
        box(u,ground+.654,front+.523,pitch-.013,.562,1.196,walnut,wood);
      }
      for(let j=0;j<7;j++){
        const u=x+pitch*(j-3);
        box(u,ground+H*.5,front+.081,.964,H,.892,0x594048,wood);
        box(u,y-2.542,front+.648,1.418,1.218,1.529,sea,wood);
        beam(u,y-3.18,front+.394,u,y-.447,front+2.733,.638,walnut,wood);
        box(u,y-.911,front+1.347,1.561,.417,3.426,bronze,brass);
      }
      cornice(x,front+.993,0,y-.637,W+.972,false);
      if(k) courtRoof(x,Z,y,W+5.673,6.967,17.328);
      else{
        put('tile',x,y+.257,front+1.414,W+4.306,5.731,7.941,0x416a5b,3);
        box(x,y-.197,front+4.993,W+4.125,.267,.562,bronze,brass);
      }
    }
    // The boxes do not form a symmetrical grid. From the drum steps the
    // lower room is framed against the unlit upper room behind it.
    bay(x-9.12,106.55,0,31.485,7.44,6.077,7.07,'closed');
    bay(x+8.975,106.52,0,26.04,7.83,6.147,6.881,'roof');
    bay(x-17.936,105.856,0,36.478,8.616,6.812,8.987,'open');
    bay(x+18.633,105.911,0,38.116,7.28,6.811,6.347,'closed');
    // A smaller roof rises behind the high west standard.
    const X=x-13.946;
    box(X,35.281,112.573,6.304,9.474,11.631,0x56404a,wood);
    facade(X,118.411,0,5.881,31.318,8.675,1,4);
    cornice(X,118.862,0,39.907,7.124,true);
    galleryEdge(X,119.301,40.413,0,7.128,2);
    box(X,42.186,115.622,4.674,4.344,5.855,lacquer,wood);
    for(const s of sides){
      put('shaft',X+s*2.543,42.19,118.621,.456,4.496,.456,red,wood);
      put('collar',X+s*2.543,43.699,118.621,.567,.218,.567,bronze,brass);
    }
    screenBay(X,118.571,0,42.319,3.854,3.069,false);
    peak(X,44.337,115.617,10.455,11.539,bronze);
    put('finial',X,56.339,115.617,.714,1.199,.714,gold,brass);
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
    // The west corner has its own peak. The eastern roof is carried
    // closer to the court by the taller double cantilever below.
    box(X,top-.312,Z,16.221,.712,21.38,walnut,wood);
    box(X,top+.079,Z,16.437,.129,21.526,sea,brass);
    if(s>0){
      for(const f of sides){
        galleryEdge(X,Z+10.617*f,top+.158,f>0?0:PI,15.993,5);
        galleryEdge(X+7.989*f,Z,top+.158,f*turn,21.158,6);
      }
      bay(x+s*18.846,113.36,a,30.03,7.283,5.687,5.938,'roof');
      bay(x+s*23.349,126.387,0,12.42,5.828,4.434,3.396,'open');
      return;
    }
    const crown=top+8.146;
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
    courtRoof(X,Z,crown,17.053,3.163,17.13);
    box(X,crown-.375,Z,12.967,.83,12.951,timber,wood);
    box(X,crown-.965,Z,12.411,.388,12.48,sea,brass);
    work.near(X,Z,d=>{
      for(const f of sides)for(const q of sides){
        const u=X+5.018*f,v=Z+5.114*q;
        for(const k of [.853,6.695,7.193])d.put('collar',u,top+k,v,1.037,.238,1.037,bronze,brass);
        bracket(d,u,crown-1.03,v,atan2(f,q),2.329);
      }
    });
    // A change in scale between the side landing and the suspended
    // rooms is visible over both the courtroom desks and the side drums.
    bay(x+s*18.846,113.36,a,27.56,7.283,5.687,5.938,'closed');
    bay(x+s*23.349,126.387,0,12.42,5.828,4.434,3.396,'open');
  }

  // Run is signed in local Z. Rotating the frame carries the tread,
  // stringers, posts, handrails and brass nosings together.
  function stair(X,Z,run,lo,hi,width,steps,a=0,passage=false){
    const p=frame(X,Z,a),step=run/steps,rise=(hi-lo)/steps;
    const mid=run*.5,L=hypot(run,hi-lo);
    const angle=-atan2(hi-lo,Math.abs(run))*Math.sign(run);
    for(let i=0;i<steps;i++){
      const y=lo+(i+.5)*rise,z=(i+.5)*step;
      box(...p(0,y-.072,z),width,rise+.144,Math.abs(step),i%2?0x73534a:0x805649,30,a);
    }
    // A shallow soffit frees the passage under the first west run.
    // The paired posts on this run straddle the pedestrian crossing.
    box(...p(0,(lo+hi)*.5-(passage?.207:.618),mid),width,passage?.228:.853,L,walnut,wood,a,0,angle);
    for(const s of sides){
      const u=s*width*.5;
      box(...p(u,(lo+hi)*.5-(passage?.057:.156),mid),.349,passage?.423:.627,L+.081,sea,wood,a,0,angle);
      beam(...p(u,lo+1.043),...p(u,hi+1.043,run),.16,bronze,brass);
      for(let j=0;j<=steps;j+=4){
        const y=lo+j*rise,z=j*step;
        box(...p(u,y+.538,z),.189,1.311,.195,red,wood,a);
        put('finial',...p(u,y+1.317,z),.355,.491,.355,gold,brass,a);
        if(j>4&&j<steps-4&&(passage?j===16||j===28:j%12===0)){
          put('shaft',...p(u,y*.5-.224,z),.44,y-.26,.44,lacquer,wood);
          put('socket',...p(u,.583,z),.911,.953,.922,slate,stone);
        }
      }
    }
    const [cx,,cz]=p(0,0,mid);
    work.near(cx,cz,d=>{
      for(let j=0;j<steps;j++){
        const y=lo+(j+1)*rise,z=j*step;
        d.put('filet',...p(0,y-.028,z),width-.06,.054,.078,bronze,brass,a);
        if(j%4!==0)for(const s of sides)
          d.box(...p(s*width*.5,y+.314,z),.083,.817,.097,walnut,wood,a);
      }
      for(const s of sides){
        const u=s*width*.5;
        d.beam(...p(u,lo+.791),...p(u,hi+.791,run),.11,sea,brass);
      }
    });
  }

  // The upper gallery is a room on a deep podium. An inward-facing
  // switchback rises from the floor to the doors below its west eave.
  function eastLanding(X,Z,top,span){
    const a=-turn,centre=159.613,wall=x+26.578;
    const sill=11.122,cap=21.482,lo=1.18;
    box(X,top-.063,Z,7.667,.158,span-.014,rock,16);
    galleryEdge(x+36.251,Z,top+.041,turn,span-.343,10);
    // Blind south return and the string courses that step over its doors.
    const end=164.958;
    box(x+31.395,8.954,156.419,9.647,16.638,17.101,0x483941,wood);
    box(x+31.372,.632,156.391,9.861,1.263,17.339,slate,stone);
    box(x+31.369,top+.063,156.428,10.279,.264,17.648,rock,16);
    const p=frame(wall,156.458,a);
    for(const [y,b,w,v,c] of [[1.187,.438,17.425,.073,walnut],[3.194,.243,17.424,.14,sea],
        [9.207,.572,17.198,.081,walnut],[9.586,.162,17.443,.073,bronze],
        [15.241,.396,17.363,.131,lacquer],[16.192,.716,17.259,.227,sea]])
      box(...p(0,y,v),w,b,.674,c,wood,a);
    for(const q of sides){
      const z=156.392+q*8.321;
      box(wall-.114,8.991,z,.698,16.695,.783,walnut,wood);
      box(wall-.416,9.027,z,.198,16.712,.222,sea,wood);
      box(x+36.022,8.622,z,.533,16.884,.605,walnut,wood);
    }
    for(let j=-2;j<=2;j++){
      const v=j*3.109;
      for(const [y,h] of [[6.122,4.108],[12.839,3.977]]){
        put('tablet',...p(v,y,.126),2.885,h+.316,.428,walnut,wood,a);
        put('tablet',...p(v,y,.368),2.461,h,.187,ink,wood,a);
        put('tablet',...p(v,y,.482),2.041,h-.411,.114,0x373140,wood,a);
        work.near(wall,156.412+v,d=>{
          for(const s of sides){
            d.put('filet',...p(v+s*1.129,y,.487),.094,h-.364,.148,sea,brass,a);
            d.put('filet',...p(v,y+s*(h*.5-.189),.483),2.254,.106,.153,bronze,brass,a);
          }
          d.put('brocade',...p(v,y+h*.5-.826,.559),1.733,.664,1,0x425353,11,a);
        });
      }
    }
    cornice(wall-.074,156.403,a,16.891,17.647,true);
    cornice(x+31.329,end,0,16.872,9.756,false);
    galleryEdge(wall-.061,156.431,top+.212,a,17.217,5);
    galleryEdge(x+31.404,end+.128,top+.214,0,9.509,3);
    for(const u of [x+27.088,x+35.622]){
      put('filet',u,8.87,end+.066,.618,15.917,.392,0x432d38,wood);
      put('filet',u,8.932,end+.304,.267,15.918,.116,sea,wood);
    }
    box(x+31.324,8.884,end+.011,7.668,15.367,.13,0x927168,stone);
    box(x+31.366,10.733,end+.151,8.323,.233,.39,walnut,wood);

    // The two runs do not share a centre line. Both flights meet an
    // unobstructed landing before changing direction.
    const lower=x+21.352,upper=x+24.513,turnZ=147.761,half=5.588;
    // Recess the foundation under the circular paving. Coincident
    // stone and tile faces would alternate across the foot of the stair.
    work.level(x+24.243,0,151.684,7.298,1.134,20.773,rock,stone);
    stair(lower,152.532,turnZ-152.532,lo,half,2.769,20);
    const join=turnZ-2.758;
    box(x+22.919,half-.394,(join+turnZ)*.5,6.029,.789,turnZ-join,walnut,wood);
    // The gallery under the hanging office is built on the stair turn.
    // Both rails stop at the opening onto that deck.
    const west=x+20.37;
    box(x+22.417,2.911,139.212,4.088,3.544,11.674,0x594653,stone);
    box(x+22.417,4.695,139.212,4.291,.58,11.811,0x886f65,stone);
    box(x+22.421,5.068,139.212,4.417,.219,11.766,sea,wood);
    const start=133.43;
    box(x+22.377,5.388,(start+join)*.5,4.577,.399,join-start,0x8b776d,16);
    galleryEdge(west-.146,139.237,half,a,11.405,4);
    galleryEdge(x+21.998,133.536,half,PI,3.459,1);
    galleryEdge(x+25.018,145.069,half,PI,1.789,1);
    for(let j=0;j<4;j++){
      const z=134.862+j*2.873;
      put('tablet',west,3.236,z,2.412,2.573,.331,0x43353f,stone,a);
      put('tablet',west-.16,3.236,z,2.241,2.291,.184,0x7c6765,stone,a);
      work.near(west,z,d=>{
        d.put('brocade',west-.265,3.568,z,1.972,1.277,1,0x554048,11,a);
        d.put('tablet',west-.348,3.288,z,.657,.673,.157,sea,brass,a,PI/4);
        d.put('bead',west-.461,3.288,z,.177,.266,.268,bronze,brass);
      });
    }
    for(const s of sides){
      const u=x+22.919+s*2.923;
      galleryEdge(u,146.391,half,s*turn,2.492,1);
      for(const z of [145.279,147.389]){
        box(u,2.968,z,.449,4.179,.478,timber,wood);
        put('socket',u,1.457,z,.727,.647,.756,slate,stone);
      }
    }
    stair(upper,turnZ,156.899-turnZ,half,sill,2.917,28);
    box(x+24.978,sill-.382,158.899,4.377,.764,4.009,walnut,wood);
    galleryEdge(x+24.887,160.843,sill,0,4.035,1);
    galleryEdge(x+22.844,158.924,sill,a,3.836,1);
    for(const z of [157.329,160.408]){
      beam(wall-.213,7.195,z,x+22.91,sill-.439,z,.637,walnut,wood);
      box(x+24.727,sill-.846,z,4.326,.441,.627,sea,wood);
    }
    // Set a single green eyebrow over the landing, with a dark upper
    // doorway and no strip of lights running across the base.
    const entry=158.87;
    box(wall-.647,13.17,entry,.446,4.126,3.659,ink,wood);
    screenBay(wall-.888,entry,a,13.174,3.289,3.87,false);
    put('tile',wall-1.389,15.109,entry,6.344,1.029,3.542,0x386957,3,a);
    cornice(wall-2.786,entry,a,14.899,6.063,false);
    for(const s of sides){
      const z=entry+1.763*s;
      box(wall-1.004,12.93,z,.318,4.024,.349,red,wood);
      beam(wall-.874,13.103,z,wall-2.536,14.78,z,.322,timber,wood);
    }
    // The roofed chamber projects from two deep corbels. A strip of
    // sky remains visible between its underside and the parapet.
    const front=x+28.324;
    box(x+31.857,(top+cap)/2,centre,6.727,cap-top,7.512,walnut,wood);
    box(x+31.783,cap-.112,centre,7.257,.336,8.254,sea,wood);
    galleryEdge(x+32.175,163.624,cap+.062,0,6.996,2);
    galleryEdge(x+35.271,centre,cap+.062,turn,7.779,2);
    bay(front,centre,a,cap,6.728,4.967,5.259,'pavilion');
    // Recessed lookout over the balcony. The pair of half-open
    // shutters, rolled blind and silk pull sit behind the outer rail.
    const balcony=x+22.871;
    box(balcony,cap-.071,centre,1.334,.237,6.991,walnut,wood);
    galleryEdge(x+22.309,centre,cap+.149,a,6.681,2);
    box(balcony+.522,cap+2.376,centre-1.957,.466,4.068,1.739,lacquer,wood);
    box(balcony+.501,cap+2.397,centre+2.57,.451,4.126,.799,walnut,wood);
    work.near(balcony,centre,d=>{
      for(const s of sides){
        const z=centre+.598+s*1.434;
        const b=a+s*.894;
        const p=frame(balcony+.736,z,b);
        d.box(...p(0,cap+2.467),1.117,4.077,.138,lacquer,wood,b);
        for(const k of sides){
          d.put('filet',...p(k*.495,cap+2.475,.073),.097,4.052,.106,sea,wood,b);
          d.put('filet',...p(0,cap+2.453+k*1.799,.071),1.049,.134,.142,bronze,brass,b);
          d.put('tablet',...p(0,cap+2.416+k*.937,.11),.742,1.44,.101,walnut,wood,b);
        }
      }
      d.box(balcony+2.625,cap+1.652,centre+.597,.941,.109,2.181,walnut,wood);
      for(const z of [centre-.247,centre+1.441])d.box(balcony+2.64,cap+.867,z,.582,1.494,.198,lacquer,wood);
    });
    for(const s of sides){
      const z=centre+.598+s*1.632;
      put('filet',balcony-.011,cap+2.542,z,.389,4.541,.318,sea,wood);
      put('filet',balcony-.236,cap+2.522,z,.078,4.427,.162,bronze,brass);
      work.near(balcony,z,d=>fret(d,frame(balcony-.207,centre+.598,a),a,s*1.56,cap+4.523,.059,-s,.946));
    }
    put('brocade',balcony-.127,cap+4.174,centre+.598,3.064,.614,1,0x94734a,66,a);
    put('shaft',balcony-.223,cap+3.862,centre+.598,.139,3.24,.139,bronze,brass,0,0,turn);
    put('hongluStreamer',balcony-.433,cap+4.483,centre-1.805,.822,4.531,.541,0xc6c2ab,43,a);
    for(const q of sides){
      const z=centre+2.932*q;
      beam(front,17.482,z,x+23.024,cap-.479,z,.732,walnut,wood);
      beam(front,18.331,z,x+23.417,cap-.509,z,.286,sea,wood);
      box(x+25.968,cap-.759,z,5.416,.582,.823,lacquer,wood);
      put('filet',x+26.333,cap-1.15,z,5.171,.228,.674,sea,brass);
      work.near(front,z,d=>bracket(d,x+25.351,cap-1.043,z,a,1.348));
    }

    // Steps from the side aisle turn through a right angle on the low
    // stone platform. The upper run hugs the south return of the podium.
    const apron=3.686,landing=11.389,stairZ=166.504;
    box(x+20.039,1.697,stairZ,13.274,3.378,3.088,0x50414a,stone);
    box(x+20.039,3.351,stairZ,13.486,.258,3.254,walnut,wood);
    box(x+20.039,3.583,stairZ,13.423,.206,3.188,rock,16);
    cornice(x+20.018,168.031,0,3.241,13.284,false);
    stair(x+14.934,161.349,3.562,lo,apron,2.311,12);
    galleryEdge(x+13.393,stairZ,apron,a,2.941,1);
    galleryEdge(x+14.932,168.016,apron,0,3.026,1);
    stair(x+16.479,stairZ,10.097,apron,landing,2.647,36,turn);
    // An enclosed stringer on the court face and metal nosing along the rake.
    for(const q of sides){
      const zz=stairZ+q*1.309;
      const u=x+21.5275;
      const rake=atan2(landing-apron,10.097);
      box(u,(landing+apron)*.5+.321,zz,hypot(10.097,landing-apron),.796,.254,0x513943,wood,0,rake);
      beam(x+16.479,apron+.731,zz,x+26.576,landing+.731,zz,.116,sea,wood);
      const pier=x+30.756+q*3.797;
      box(pier,5.514,166.453,.614,10.945,.618,walnut,wood);
      put('socket',pier,.628,166.453,1.147,1.238,1.147,slate,stone);
      beam(pier,7.323,end,pier,11.018,167.937,.537,timber,wood);
    }
    box(x+30.832,11.023,166.422,8.511,.732,3.071,walnut,wood);
    galleryEdge(x+30.832,167.941,landing,0,8.481,3);
    galleryEdge(x+34.994,166.443,landing,turn,2.885,1);
    screenBay(x+31.714,end+.171,0,13.565,4.331,4.302,false);
    cornice(x+31.718,end+.543,0,15.879,5.395,false);
    // A raised arm leaves the upper edge of the podium itself free.
    beam(x+28.862,14.623,end,x+28.862,17.463,167.711,.739,walnut,wood);
    box(x+28.862,17.274,166.286,.894,.692,3.793,sea,wood);
    put('filet',x+28.862,17.769,167.687,1.286,.332,1.174,bronze,brass);
  }

  function side(s){
    const a=-s*turn,Z=145.216,X=x+s*32.57;
    const inside=x+s*28.764;
    const floors=s<0?[1.18,9.66,17.18,25.686,34.363,42.926]:[1.18,9.66,17.18];
    const top=floors.at(-1),span=37.814;
    box(X,.637,Z,7.981,1.273,span+.147,slate,stone);
    box(X,top*.5+.584,Z,7.593,top-1.202,span,lacquer,wood);
    for(let i=0;i<floors.length-1;i++){
      const y=floors[i],h=floors[i+1]-y;
      if(s<0)facade(inside,Z,a,span-.563,y,h,6,4-i);
      else facade(inside,137.017,a,20.663,y,h,3,4-i);
      facade(x+36.384*s,Z,-a,span-.548,y,h,6,1+i);
      if(s<0)facade(X,164.136,0,7.178,y,h,1,i+3);
      box(X,y-.314,Z,7.911,.591,span+.307,timber,wood);
      if(i===0||s>0)continue;
      // The inside stringer is 25.52 m off the centre line. Recess the
      // gallery behind it until the stair reaches the cross landing.
      const end=x+s*26.41,depth=Math.abs(end-inside)+.359;
      box((end+inside)/2,y-.324,Z,depth,.663,span-.251,walnut,wood);
      // Leave two openings where the public staircase meets the landing.
      const rail=(z,w)=>galleryEdge(end,z,y,a,w,Math.ceil(w/4.24));
      if(i===1){rail(134.648,16.109);rail(155.367,17.064)}
      else if(i===2){rail(142.979,32.917);rail(162.858,2.094)}
      else rail(Z,span-.509);
      for(let j=0;j<8;j++){
        const z=129.114+j*4.639;
        box((end+inside)*.5,y-.613,z,depth+.492,.411,.437,red,wood);
        if(i===1&&j<3||i===2&&j>4)continue;
        beam(inside,y-2.184,z,end,y-.362,z,.365,timber,wood);
      }
    }
    if(s<0){
      // The outer wall carries a second roof and a narrow lookout.
      courtRoof(X,Z,top,41.21,4.572,12.616,a);
      cornice(inside,Z,a,top-.451,span,true);
      cornice(x+s*36.39,Z,-a,top-.44,span,false);
      bay(inside,131.372,a,19.064,8.019,7.224,6.736,'tall');
      bay(inside,141.16,a,30.717,9.658,6.663,6.391,'open');
      bay(inside,151.832,a,21.37,7.866,6.136,4.893,'closed',floors[2]);
      bay(inside,158.933,a,32.713,6.172,5.483,5.419,'open');
      // Lamp gallery projecting over the west stair.
      const y=24,z=141.8;
      const lip=x+s*22;
      const p=frame(inside,z,a);
      box(...p(0,y,3.367),6.283,.958,7.082,walnut,wood,a);
      box(...p(0,y+.595,3.426),6.538,.243,7.091,sea,brass,a);
      galleryEdge(lip,z,y+.726,a,6.249,2);
      cornice(lip,z,a,y-.376,6.572,false);
      for(const q of sides){
        const v=z+q*2.716;
        const [u,,w]=p(q*2.712,0,6.316);
        beam(inside,y-4.671,w,u,y-.48,w,.753,timber,wood);
        box((lip+inside)*.5,y-.785,v,7.054,.582,.461,red,wood);
        galleryEdge((lip+inside)*.5,v,y+.703,q>0?0:PI,6.719,2);
        put('filet',lip,y-.459,v,.661,1.861,.576,bronze,brass);
      }
    }else{
      eastLanding(X,Z,top,span);
      return;
    }
    // The stairs descend on opposite sides of the well in two flights.
    const X0=x+s*23.835,toe=128.612,back=126.492,end=163.72;
    // Leave a stone turn around the foot of the stairs, between
    // the corner pilasters and the west drum. Keep the landing fixed.
    work.level(x+s*25.07,0,(back+end)*.5,6.912,1.134,end-back,rock,stone);
    stair(X0,toe,142.882-toe,1.18,9.66,3.379,40,0,true);
    box(x+s*25.643,9.24,144.766,7.029,.84,3.776,walnut,wood);
    galleryEdge(x+s*22.201,144.771,9.66,a,3.688,1);
    stair(X0,146.648,12.932,9.66,17.18,3.379,36);
    box(x+s*24.168,16.758,160.673,4.947,.844,2.192,walnut,wood);
    galleryEdge(x+s*21.725,160.673,17.18,a,2.024,1);
    // Return the railing into the wall where the lookout above the
    // small drum descends below head height. The lower walk continues.
    galleryEdge(inside+1.198,135.995,17.187,0,2.368,1);
    for(const y of [9.668,17.188])galleryEdge(inside+1.203,163.659,y,0,2.309,1);
    work.near(X0,144.717,d=>{
      // The corridor curves under the stairs. Paving joints, a low
      // skirting and hanging lamps lead back to the turn by the drum.
      for(let i=0;i<9;i++){
        const z=127.215+i*.833;
        d.box(inside+1.565,1.136,z,2.879,.024,.824,i%2?0x73605c:0x695e61,16);
      }
      for(const [y,z] of [[1.18,128.491],[1.18,133.673],[9.66,131.17],[9.66,143.613],[9.66,159.121],
        [17.18,139.743],[17.18,151.861],[17.18,161.553]]){
        const u=inside+1.468;
        d.box(u-.367,y+3.496,z,1.387,.153,.176,walnut,wood);
        d.beam(inside+.194,y+2.812,z,u-.213,y+3.488,z,.119,red,wood);
        d.put('shaft',u,y+3.214,z,.053,.527,.053,bronze,brass);
        lamp(d,u,y+2.693,z,.449,0xffdfa4);
      }
    });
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

  // The short green frames return across the end of the west portico
  // and the eastern passage behind the secondary drum. Keep the central
  // opening clear all the way up to the bronze birds.
  function aisleFrames(){
    const jade=0x326357;
    for(const west of [true,false]){
      const p=west?frame(x-21.536,140.56,0):frame(x+14.51,126.403,0);
      const span=west?3.248:4.052,cap=west?10.956:16.645;
      const [X,,Z]=p(span*.5,0);
      beam(...p(0,cap,1.039),...p(span,cap,1.039),.262,jade,wood);
      for(let i=0;i<=2;i++){
        const u=span*i/2;
        box(...p(u,cap*.5-.096),.277,cap-2.416,.341,jade,wood);
        put('socket',...p(u,1.413),.586,.592,.593,slate,stone);
        beam(...p(u,cap-1.394),...p(u,cap+.011,1.128),.323,jade,wood);
        work.near(X,Z,d=>{
          for(const h of [1.745,3.681,cap-1.491]){
            d.put('filet',...p(u,h),.316,.102,.392,bronze,brass);
            d.put('filet',...p(u,h+.127),.349,.153,.417,pine,wood);
          }
          d.beam(...p(u,cap-1.871,.14),...p(u,cap-.091,.941),.081,bronze,brass);
          d.put('filet',...p(u,cap+.038,1.041),.394,.343,.492,jade,wood);
          d.put('filet',...p(u,cap+.042,1.286),.237,.228,.066,gold,brass,0,PI/4);
        });
      }
      beam(...p(0,3.52),...p(span,3.52),.164,sea,wood);
    }
  }

  // The distant eastern wall is set behind a service lane. Its much
  // larger blind panels and stepped cornices are read across open air.
  function eastHall(){
    const X=x+51.119,Z=138.472,w=85.022,W=12.22,a=-turn;
    const inside=X-W*.5;
    const base=2.667,ledge=21.432,roof=53.576;
    box(X,base*.5,Z,W+.437,base,w+.55,slate,stone);
    box(X,(base+roof)*.5,Z,W,roof-base,w,0x49373b,wood);
    for(const s of sides){
      const xx=X+s*W*.5,b=s*turn;
      const p=frame(xx,Z,b);
      for(let i=0;i<2;i++){
        const step=(ledge-base)/2;
        facade(xx,Z,b,w-.332,base+i*step,step,13,i+2);
      }
      box(...p(0,ledge-.22,1.121),w+.649,.596,2.445,walnut,wood,b);
      galleryEdge(xx+s*2.196,Z,ledge+.079,b,w,21);
      for(let i=0;i<2;i++){
        const bottom=i===0?ledge:37.216,top=i===0?37.216:roof;
        const h=top-bottom,y=bottom+.5*h,n=7,step=w/n;
        put('tile',...p(0,top-1.306,1.14),w+1.385,1.421,4.089,0x275451,3,b);
        box(...p(0,top-.266,.782),w+.138,.726,1.963,walnut,wood,b);
        box(...p(0,top-1.374,2.818),w+1,.186,.526,bronze,brass,b);
        for(let j=0;j<n;j++){
          const u=(j+.5)*step-w*.5;
          const color=(i+j)%3?0x5d4946:0x6c5148;
          put('tablet',...p(u,y-.872),step-.614,h-1.946,.396,color,wood,b);
          put('tablet',...p(u,y-.618,.219),step-1.416,h-4.029,.277,0x34303a,wood,b);
          put('tablet',...p(u,y-.619,.351),step-2.767,h-5.335,.161,0x514245,wood,b);
          for(const t of sides){
            box(...p(u+t*(step/2-1.192),y-.605,.432),.182,h-5.67,.171,bronze,brass,b);
            box(...p(u,y-.605+t*(h/2-2.469),.432),step-3.394,.178,.17,bronze,brass,b);
            for(const k of sides)
              put('filet',...p(u+t*(step/2-1.49),y-.605+k*(h/2-2.761),.43),
                .187,.938,.182,bronze,brass,b,t*k*PI/4);
          }
          const [U,,V]=p(u,y);
          work.near(U,V,d=>{
            for(const t of sides){
              d.box(...p(u+t*(step/2-1.807),y-.613,.449),.123,h-6.374,.143,sea,brass,b);
              for(const k of sides){
                const dx=u+t*(step/2-2.279),dy=y-.601+k*(h/2-3.61);
                d.put('filet',...p(dx,dy,.462),.981,.938,.182,sea,brass,b,PI/4);
                d.put('filet',...p(dx,dy,.547),.562,.557,.145,bronze,brass,b,PI/4);
                d.put('bead',...p(dx,dy,.611),.251,.251,.192,gold,brass,b);
              }
            }
          });
        }
        for(let j=0;j<=n;j++){
          const u=j*step-w*.5;
          box(...p(u,y,.389),1.333,h,.982,red,wood,b);
          box(...p(u,y,.924),.469,h,.223,0x402431,wood,b);
          box(...p(u,top-2.943,1.131),1.946,.565,1.718,sea,wood,b);
          box(...p(u,top-2.557,1.351),2.812,.256,2.385,bronze,brass,b);
          beam(...p(u,top-5.014,.561),...p(u,top-1.318,2.996),.629,walnut,wood);
        }
      }
    }
    for(const s of sides){
      const zz=Z+s*w/2,q=s===1?0:PI;
      for(let j=0;j<5;j++){
        const h=(roof-base)/5;
        facade(X,zz,q,W-.519,base+j*h,h,2,j+1);
      }
      for(const y of [ledge,37.216]){
        box(X,y-.735,zz,W+1.967,1.618,1.984,walnut,wood);
        put('tile',X,y-.044,zz,W+3.049,1.489,3.336,sea,3,q);
      }
    }
    // Recessed clerestory. A long plane of green tile closes the
    // skyline behind the stepped roofs, above a narrow window band.
    box(X,roof+3.386,Z,W-.739,6.776,w-.593,0x5e5155,wood);
    for(const s of sides){
      const u=X+s*(W-.752)*.5;
      for(let j=-4;j<=4;j++){
        const z=Z+j*9.397;
        put('tablet',u,roof+3.251,z,7.948,4.229,.384,bronze,brass,s*turn);
        put('tablet',u+s*.189,roof+3.251,z,7.466,3.715,.154,0x4a4346,wood,s*turn);
      }
      cornice(u,Z,s*turn,roof+6.166,w-.142,false);
    }
    courtRoof(X,Z,roof+6.766,w+4.929,17.628,W+7.731,a);
    // A lower, stepped return frames the northern end of the side court.
    const U=inside+1.06;
    box(U-6.11,18.798,103.326,12.217,37.592,14.784,walnut,wood);
    courtRoof(U-6.122,103.33,37.591,15.141,3.319,17.086);
    for(let i=0;i<4;i++)
      facade(U-6.042,110.734,0,11.733,1.571+9*i,9,2,7-i);
  }

  // A smaller lantern tower stands one bay behind the double cantilever.
  // Its crosswalk is supported on both returns of the upper storey.
  function lanternTower(){
    const X=x+34.217,Z=143.612,ledge=32.146,top=39.192;
    box(X,24.631,Z,5.277,14.89,7.123,0x54393b,wood);
    box(X,ledge-.202,Z,6.591,.467,8.227,walnut,wood);
    for(const s of sides){
      const a=s*turn;
      facade(X+s*2.65,Z,a,6.824,17.278,7.197,1,2);
      facade(X+s*2.65,Z,a,6.824,24.475,7.194,1,3);
      facade(X,Z+s*3.569,s>0?0:PI,5.271,17.275,14.472,1,3);
      cornice(X+s*3.208,Z,a,ledge-.272,8.023,false);
      box(X+s*2.612,24.59,Z+s*3.532,.578,14.898,.582,sea,wood);
    }
    box(X,(ledge+top)/2,Z,4.624,top-ledge,5.052,lacquer,wood);
    for(const s of sides){
      const z=Z+2.851*s;
      screenBay(X,z,s>0?0:PI,35.498,4.231,4.489,false);
      screenBay(X+s*2.494,Z,s*turn,35.513,4.341,4.611,false);
      galleryEdge(X,Z+s*3.958,ledge+.065,s>0?0:PI,6.583,2);
      for(const t of sides){
        const u=X+t*2.593;
        put('shaft',u,35.612,z,.466,7.106,.466,red,wood);
        put('socket',u,32.51,z,.778,.771,.778,sea,brass);
        beam(u,37.685,z,u+.946*t,39.141,z+s*1.168,.359,walnut,wood);
      }
    }
    box(X,39.018,Z,6.877,.527,6.88,walnut,wood);
    peak(X,top,Z,12.843,11.583,bronze);
    for(const [y,w,h,c] of [[50.849,1.684,.414,sea],[51.141,1.443,.218,gold],
      [51.747,.714,.977,bronze],[52.454,.537,.731,sea],[52.931,.788,.197,gold]])
      put('collar',X,y,Z,w,h,w,c,brass);
    put('shaft',X,53.521,Z,.339,1.197,.339,walnut,wood);
    box(x+29.594,31.823,Z,4.414,.678,3.69,walnut,wood);
    for(const s of sides){
      const z=Z+s*1.786;
      galleryEdge(x+29.494,z,ledge+.054,s>0?0:PI,4.19,1);
      beam(x+31.69,27.249,z,x+27.836,31.657,z,.528,sea,wood);
    }
  }

  function eastRoof(X,Z,y){
    const {courses,rows,height,half}=hongluRidge;
    for(let j=0;j<4;j++)
      put('hongluHipFace'+j,X,y,Z,1,1,1,j%2?0x10161c:0x23342e,j%2?wood:3);
    put('hongluHipSoffit',X,y,Z,1,1,1,0x32212a,wood);
    for(const [h,w,b,c,m] of [[-1.04,10.14,.827,walnut,wood],[-1.13,10.321,.276,sea,wood],
      [-.974,10.364,.123,bronze,brass]])
      box(X,y+h,Z,w,b,w,c,m);
    // The stair-side plate runs out over the last post. Stepped brackets
    // carry its overhang above the two silk panels on the open return.
    beam(X-5.134,y-1.031,Z+4.523,X-6.874,y-.252,Z-4.692,.587,walnut,wood);
    for(let j=0;j<4;j++){
      const w=2.513-.473*j,h=y-.271-.237*j,z=Z-4.327+j*2.849;
      box(X-4.286-w*.5,h-.188,z,w,.528,.63,walnut,wood);
      box(X-4.286-w*.5,h-.47,z,w+.096,.132,.724,sea,wood);
      box(X-4.286-w*.423,h-.693,z,w*.828,.348,.589,lacquer,wood);
    }
    const u=X+hongluRidge.x,v=Z+hongluRidge.z,H=y+height;
    for(const [h,w,b,l,c,m] of [[-.127,.218,.339,.544,sea,wood],[.09,.421,.137,.614,gold,brass],
      [.278,.286,.266,.316,walnut,wood],[.429,.379,.163,.528,bronze,brass]])
      box(u,H+h,v,2*half+w,b,l,c,m);
    work.near(X,Z,d=>{
      for(const s of sides){
        const end=u+s*half;
        d.put('filet',end,H+.291,v,.326,.798,.624,bronze,brass);
        d.put('finBlade',end,H+.388,v,.526,.648,.811,gold,brass,s*turn);
        d.put('bead',end+s*.119,H+.513,v,.406,.58,.497,sea,brass);
      }
      d.beam(X-5.438,y-.957,Z+4.414,X-7.166,y-.166,Z-4.592,.087,0x886046,brass);
      for(let j=0;j<4;j++){
        const pt=(f,t,h=0)=>{
          const [dx,dy,dz]=hongluHip(j,f,t);
          return [X+dx,y+dy+h,Z+dz];
        };
        const lining=(f,t)=>{
          const [dx,dy,dz]=hongluSoffit(j,f,t);
          return [X+dx,y+dy-.026,Z+dz];
        };
        for(let k=0;k<rows;k++){
          const t=k/rows,next=(k+1)/rows;
          d.beam(...pt(1,t,.024),...pt(1,next,.024),.139,0x756148,brass);
        }
        for(let k=0;k<courses*2;k++){
          const f=k/courses-1,g=(k+1)/courses-1;
          d.beam(...pt(f,1,-.044),...pt(g,1,-.044),.133,0x976741,brass);
          d.beam(...pt(f,1,-.178),...pt(g,1,-.178),.149,sea,wood);
        }
        // Two curved fascias and fine battens on the soffit follow the
        // timber up the wing, all the way back to the top of the posts.
        for(let k=0;k<courses;k++){
          const f=k*2/courses-1,g=(k+1)*2/courses-1;
          for(const t of [1/3,2/3])
            d.beam(...lining(f,t),...lining(g,t),.098,t<.5?0x523434:walnut,wood);
          if(k%2===0)for(let i=1;i<6;i++)
            d.beam(...lining(f,i/6),...lining(f,(i+1)/6),.087,0x3f2932,wood);
          const m=(f+g)/2;
          const [x0,,z0]=pt(f,1),[x1,,z1]=pt(g,1);
          d.put('tileCap',...pt(m,1,.006),.219,.153,.209,k%5?pine:bronze,brass,atan2(z0-z1,x1-x0),0,turn);
        }
        const a=j*turn+PI/4;
        const end=pt(1,1,-.027);
        d.put('bead',...end,.379,.314,.37,bronze,brass);
        d.put('finBlade',...end,.387,.694,.548,bronze,brass,a);
        if(j%2){
          d.put('finial',...pt(1,1,.346),.345,.686,.336,gold,brass,a);
        }else{
          const p=frame(end[0],end[2],a);
          d.put('courtScroll',...p(0,end[1]+.252,-.254),1.152,.823,.329,bronze,brass,a+turn);
          d.put('finBlade',...pt(1,1,.041),.449,.624,.81,gold,brass,a);
        }
      }
    });
  }

  // The stepped pier carries the lower open office, the enclosed room
  // above it and the shifted lantern storey. The high passage returns to
  // the north gallery over the lower court, clear of the drum platform.
  function eastTower(){
    const X=x+24.628,Z=138.508,a=-turn;
    const layers=[
      [0,1.64,7.44,9.386,0,slate,stone],[1.64,2.38,7.086,9.11,0,rock,stone],
      [2.38,3.069,6.42,8.928,0,sea,wood],[3.069,9.468,5.753,8.117,.23,0x42313b,wood],
      [9.468,10.75,6.453,8.531,.009,walnut,wood],[10.75,14.662,7.733,9.134,-.497,0x51363a,wood],
      [14.662,15.258,8.296,9.89,-.71,sea,wood],[15.258,16.311,8.823,10.18,-.852,walnut,wood],
      [16.311,25.142,8.177,9.905,-.768,lacquer,wood],[25.142,34.31,8.886,10.767,-.937,0x4f373e,wood]
    ];
    for(const [lo,hi,w,l,dx,c,m] of layers)box(X+dx,(lo+hi)/2,Z,w,hi-lo,l,c,m);
    for(const s of sides){
      const z=Z+s*4.314;
      put('filet',X-2.835,6.291,z,.882,6.651,.81,walnut,wood);
      put('filet',X-3.286,6.252,z,.157,6.568,.793,sea,wood);
      beam(X-2.911,9.128,z,X-4.659,11.332,z,1.053,walnut,wood);
      put('filet',X-4.572,13.142,z,1.142,4.564,1.044,walnut,wood);
      beam(X-4.707,14.491,z,X-6.76,16.344,z,.884,walnut,wood);
      beam(X+.861,9.362,z,X+3.834,15.69,z,.874,timber,wood);
      for(const [dx,lo,hi] of [[-2.98,3.145,9.612],[-4.829,11.126,15.246]])
        put('filet',X+dx,(lo+hi)*.5,z+.353*s,.228,hi-lo,.379,bronze,brass);
      for(const [lo,hi] of [[3.372,9.146],[11.059,14.403]]){
        const u=X+(lo>10?-.443:.219),v=Z+s*(lo>10?4.603:4.088);
        screenBay(u,v,s>0?0:PI,(lo+hi)/2,4.818,hi-lo,false);
      }
      work.near(X,z,d=>{
        bracket(d,X-4.575,15.973,z,a,1.972);
        for(const [u,h] of [[X-2.889,3.495],[X-2.889,8.909],[X-4.617,11.388],[X-4.617,14.454]]){
          d.put('filet',u,h,z,1.263,.22,1.181,bronze,brass);
          d.put('filet',u,h+.248,z,1.272,.227,1.264,sea,brass);
        }
      });
    }
    facade(X-2.67,Z,a,7.446,3.143,6.265,2,6);
    facade(X+3.213,Z,turn,8.749,15.371,9.311,2,2);
    facade(X+3.519,Z,turn,9.761,25.246,8.977,2,7);
    screenBay(X-4.41,Z,a,12.706,6.437,2.996,false);
    cornice(X-4.822,Z,a,15.496,9.889,false);
    // A square cut-out under the first balcony and a second mortise
    // above it keep the silhouette stepped, even from the east stair.
    const base=17.341;
    bay(X-4.81,Z+.317,a,base,9.392,7.196,3.146,'open');
    cornice(X-5.561,Z+.121,a,25.337,10.768,true);
    // Frame the recessed waist between the two offset storeys. Heavy
    // corner posts continue through the rail to carry the upper balcony.
    const waist=frame(X-5.38,Z,a);
    box(...waist(0,29.372,.034),10.745,6.986,.324,walnut,wood,a);
    put('tablet',...waist(0,29.311,.181),8.874,5.573,.237,ink,wood,a);
    put('tablet',...waist(0,29.295,.298),8.343,5.061,.136,0x4a353d,wood,a);
    for(const q of sides){
      const u=q*4.876;
      put('filet',...waist(u,29.347,.357),.647,7.586,.726,lacquer,wood,a);
      put('filet',...waist(u,29.342,.716),.119,7.429,.103,sea,wood,a);
      work.near(X-5.38,Z,d=>{
        d.put('filet',...waist(0,29.302+q*2.342,.388),7.944,.083,.084,bronze,brass,a);
        d.put('filet',...waist(q*3.927,29.302,.394),.077,4.736,.089,bronze,brass,a);
        fret(d,waist,a,q*3.947,31.649,.46,-q,1.017);
        for(const y of [26.049,32.318]){
          d.put('filet',...waist(u,y,.369),.823,.243,.872,sea,brass,a);
          d.put('filet',...waist(u,y+.134,.373),.829,.065,.881,bronze,brass,a);
        }
      });
    }
    const high=23.096,Z0=143.258,RX=X-.596,depth=6.783;
    bay(RX,Z0,0,high,8.976,7.334,depth,'closed');
    for(const s of sides){
      const Y=RX+s*3.93;
      beam(Y,16.568,Z+4.32,Y,high-.474,Z0+depth-.789,.827,walnut,wood);
      beam(Y,19.621,Z+4.373,Y,high-.281,Z0+depth-.028,.373,sea,wood);
      put('filet',Y,high-1.037,Z0+depth*.419,.886,.783,depth+.631,walnut,wood);
      put('filet',Y,high-1.388,Z0+depth*.418,.684,.157,depth+.371,bronze,brass);
    }
    // Three individually cut parchment streamers hang off the outer sill.
    for(let j=-1;j<=1;j++){
      const u=RX+j*2.027,v=Z0+depth;
      put('shaft',u,high-.591,v,.223,1.328,.223,bronze,brass,0,0,turn);
      put('hongluStreamer',u,high-.609,v+.472,1.152,6.158+.399*(1-j),.703,0xf0dfbe,43,.097*j);
      put('collar',u,high-.586,v+.641,.427,.155,.427,gold,brass,0,0,turn);
    }

    const L=x+20.44,R=136.732,floor=34.359,top=44.201;
    // Offset gallery between the northeast roof and the tower. The
    // steps run along its exposed west edge, with a second deck behind.
    box(x+20.98,32.868,131.304,11.871,1.271,10.459,walnut,wood);
    for(const q of sides){
      const u=x+20.96+q*5.262;
      beam(u,26.609,125.931,u,32.804,131.996,1.173,walnut,wood);
      beam(u,26.108,137.313,u,32.708,131.828,.973,timber,wood);
      box(u,32.321,131.186,1.234,.968,10.634,lacquer,wood);
    }
    box(x+21.549,33.973,129.981,10.634,.941,7.47,walnut,wood);
    cornice(x+15.134,130.784,a,32.827,9.663,false);
    // The bottom step turns past the corner column. Continue the paving
    // and the outer stringer to the gap in the tower's western rail.
    box(x+13.829,floor-.204,133.65,2.779,.811,2.072,walnut,wood);
    box(x+13.726,floor+.257,133.65,2.529,.127,2.002,rock,16);
    galleryEdge(x+12.541,133.639,floor+.318,a,1.891,1);
    galleryEdge(x+13.807,134.574,floor+.32,0,2.526,1);
    beam(x+15.639,32.317,133.971,x+12.687,33.972,133.971,.526,walnut,wood);
    stair(x+14.065,132.652,-6.248,floor+.319,38.013,2.437,16);
    // The stair arrives inside a roofed cross-gallery on the return,
    // not at a blind plank beyond the outer wall.
    const cross=x+14.186;
    box(cross,37.525,121.342,10.053,.801,10.264,walnut,wood);
    box(cross,37.961,121.342,10.138,.107,10.367,sea,brass);
    box(cross,33.718,120.239,9.083,7.274,9.113,0x54373b,wood);
    box(cross,29.928,120.307,9.682,.541,9.243,walnut,wood);
    for(const z of [117.226,123.178]){
      beam(x+19.239,23.073,z,x+9.893,29.94,z,1.073,timber,wood);
      beam(x+18.846,27.388,z,x+11.031,29.418,z,.387,bronze,brass);
    }
    facade(x+9.562,120.336,a,8.863,30.183,7.033,2,3);
    facade(cross,124.819,0,8.861,30.165,7.155,2,6);
    galleryEdge(x+10.91,126.372,38.023,0,3.391,1);
    galleryEdge(x+17.364,126.372,38.023,0,3.649,1);
    galleryEdge(x+9.174,121.288,38.023,a,10.174,3);
    cornice(x+9.162,121.279,a,37.369,10.114,false);
    for(const s of sides){
      const u=cross+s*4.307;
      box(u,40.562,122.286,.362,5.084,.362,walnut,wood);
      box(u,40.562,116.828,.362,5.084,.362,red,wood);
      beam(u,41.231,122.286,u,42.827,123.926,.292,sea,wood);
    }
    courtRoof(cross,120.097,43.042,12.411,2.383,9.683);
    box(L+.559,floor-.525,R+.206,11.926,1.072,11.776,walnut,wood);
    box(L+.559,floor+.108,R+.206,12.243,.174,12.112,sea,brass);
    box(L+.559,floor+.252,R+.206,12.016,.139,11.89,rock,16);
    box(L+3.71,39.097,R,1.209,9.175,8.429,lacquer,wood);
    box(L,39.126,R-4.177,8.579,9.294,.612,ink,wood);
    box(L-4.095,39.091,R-2.303,.578,9.312,4.097,lacquer,wood);
    galleryEdge(L-5.406,R+1.79,floor+.342,-turn,8.134,3);
    galleryEdge(L+.574,R+6.036,floor+.344,0,11.804,4);
    cornice(L-5.446,R+.134,-turn,floor-.511,11.759,true);
    cornice(L+.546,R+6.038,0,floor-.522,11.775,true);
    for(const s of sides){
      for(const t of sides){
        const u=L+s*4.386,v=R+t*4.198;
        put('shaft',u,39.231,v,.868,9.888,.868,red,wood);
        put('socket',u,35.119,v,1.375,.973,1.375,bronze,brass);
        // Keep the corner capital under the wall plate. Long diagonal
        // struts here would project through the sharply upturned eave.
        box(u,42.674,v,1.196,.601,1.152,sea,wood);
        box(u,43.007,v,1.421,.217,1.424,bronze,brass);
        work.near(u,v,d=>{
          d.put('filet',u,42.583,v,.987,.968,.957,gold,brass);
          for(let j=0;j<2;j++){
            const a=j?atan2(s,0):atan2(0,t);
            const p=frame(u,v,a);
            d.put('filet',...p(0,42.587,.579),.783,.862,.178,0xefcd90,brass,a);
            d.put('tablet',...p(0,42.588,.687),.438,.421,.067,sea,brass,a,PI/4);
          }
          for(const y of [35.793,41.072,42.203,42.531])
            d.put('collar',u,y,v,.971,.14,.971,y===42.203?bronze:gold,brass);
        });
      }
      screenBay(L+1.759*s,R-4.486,PI,39.032,3.07,5.841,false);
      screenBay(L+4.374,R+1.852*s,turn,39.173,3.224,5.473,false);
    }
    const arch=(X,Z,a)=>{
      const f=frame(X,Z,a);
      for(const s of sides){
        const u=s*3.748;
        put('filet',...f(u,38.677),.645,9.864,.663,0x42725e,wood,a);
        put('filet',...f(u,38.523,.356),.184,9.479,.133,0xf7d798,brass,a);
        put('filet',...f(s*2.992,41.913),1.189,2.476,.563,sea,wood,a);
        beam(...f(s*2.497,40.116),...f(s*1.49,42.325),.275,bronze,brass);
        work.near(X,Z,d=>{
          fret(d,f,a,u,42.868,.369,-s,1.892);
          d.put('courtScroll',...f(s*2.47,41.793,.315),1.25,1.488,.137,gold,brass,a,s*.381);
          d.put('hongluBell',...f(s*2.88,40.686,.05),.384,.566,.384,gold,brass,a);
          for(let j=0;j<4;j++)
            d.put('tablet',...f(s*(3.655-j*.48),40.844+j*.529,.398),.461,.452,.245,gold,brass,a,PI/4);
        });
      }
      box(...f(0,42.995),8.739,.857,.932,lacquer,wood,a);
      put('brocade',...f(0,43.014,.471),8.376,.743,1,sea,8,a);
      put('filet',...f(0,42.575,.504),7.784,.174,.186,0xf4d089,brass,a);
      for(const s of sides){
        put('filet',...f(s*3.38,41.783,.373),.317,1.728,.379,0x548877,wood,a);
        put('filet',...f(s*3.127,42.093,.479),.177,1.117,.189,0xefcd90,brass,a);
      }
      galleryEdge(X,Z,34.691,a,7.65,2);
    };
    arch(L,R+4.387,0);
    arch(L-4.364,R,-turn);
    // A pair of split silk shades can be drawn across the side arch.
    put('shaft',L-4.941,42.407,R,.198,6.417,.198,bronze,brass,0,0,turn);
    for(const s of sides){
      put('hongluStreamer',L-4.948,42.413,R+s*1.435,2.631,7.221,1.694,
        s<0?0xc4a267:0x396374,43,-turn);
      put('collar',L-4.951,42.404,R+s*3.044,.379,.142,.379,gold,brass,0,0,turn);
    }
    eastRoof(L,R,top);
  }

  // Join the long stair to a pair of low service galleries. Their roof
  // line steps down toward the public entry, leaving the street in sight.
  function westEntry(){
    const s=-1,a=turn,X=x-30.81,Z=171.504;
    const base=1.18,deck=9.66,ledge=17.18,high=29.13;
    const dark=0x4d2531;
    box(X,.632,Z,11.046,1.264,14.737,slate,stone);
    box(X,(base+ledge)/2,Z,10.716,ledge-base,14.691,dark,wood);
    for(const y of [deck,ledge]){
      const lo=y===deck?base:deck;
      facade(X-s*5.371,Z,a,14.159,lo,y-lo,3,5);
      facade(X+s*5.378,Z,-a,14.382,lo,y-lo,3,4);
      facade(X,178.876,0,10.519,lo,y-lo,2,1);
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
    bay(upper-s*3.681,169.225,a,21.983,8.417,6.938,7.364,'roof');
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
    const w=52.692,y=48.324,z=121.198,h=1.57/.31;
    put('hongluDrape',x,y,z,w,h*1.216,6.671,0x76404b,41);
    put('hongluDrape',x,y+.526,z-1.643,w,h*.889,4.428,0x613440,41);
    for(const s of sides){
      const high=y+(s>0?1.57*1.216:0),X=x+s*w/2;
      const foot=s<0?44.327:37.901;
      put('shaft',X,(foot+high)*.5,z-2.453,.481,high-foot+.861,.481,walnut,wood);
      put('socket',X,foot+.198,z-2.453,.997,.669,.997,sea,brass);
      beam(X,high-2.176,z-2.453,X,high-.073,z-.553,.252,bronze,brass);
      put('finial',X,high+.799,z-2.453,.629,.881,.627,gold,brass);
      put('shaft',X,high,z-1.173,.428,3.233,.428,walnut,wood,0,0,turn);
      put('socket',X,high,z,.947,.683,.947,bronze,brass,0,0,turn);
      put('collar',X,high,z+.413,.792,.201,.792,gold,brass,0,0,turn);
      const west=s<0;
      // Small hangings further back on the inner gallery and the corner.
      // The first bracket is mortised into the gallery roof. The second
      // reaches out from one of the paired shafts supporting the tower.
      const tails=west?
        [[-16.266,122.193,23.491,15.082,1.412,.22,117.066,0x6a2236],
         [-15.657,120.542,18.351,10.143,1.036,-.23,116.213,0x661f35]]:
        [[15.753,123.128,20.866,13.456,1.209,-.242,116.186,0x5a2031],
         [19.191,138.344,15.372,5.485,1.199,-.269,138.448,0x633a42]];
      for(const [i,[u,v,h,H,w,b,start,c]] of tails.entries()){
        const xx=x+u,rail=frame(xx,v,b);
        const back=!west&&i===1?x+20.368:x+s*16.29;
        for(const [dy,col,r] of [[.136,walnut,.257],[.277,bronze,.108]])
          beam(back,h+dy,start,xx,h+dy,v,r,col,dy>.2?brass:wood);
        beam(back,h-1.379,start,xx,h+.089,v-.382,.171,bronze,brass);
        put('shaft',xx,h+.079,v,.142,w+.731,.142,bronze,brass,b,turn);
        put(west?'hongluWestTail':'hongluEastTail',xx,h+.039,v,w,H,i===0?3.228:2.614,c,
          i===0?68:67,b);
        for(const q of sides){
          put('finial',...rail(q*(w*.5+.31),h+.084),.313,.47,.31,bronze,brass,b,-q*turn);
          put('collar',...rail(q*(w*.5+.057),h+.084),.229,.097,.229,gold,brass,b,turn);
        }
      }
      const U=x+(west?-18.16:18.29),Z=west?127.931:127.636;
      const height=west?27.287:25.102,angle=west?.224:-.332,width=west?2.384:2.077;
      const p=frame(U,Z,angle),suspension=height+.16;
      box(U,suspension,Z-1.63,.327,.388,4.19,timber,wood);
      box(X-s*6.526,suspension,126.189,4.322,.496,.731,walnut,wood);
      beam(U+s*1.99,height-2.148,126.331,U,suspension,Z+.236,.226,bronze,brass);
      put('shaft',U,height,Z,.166,width+1.267,.166,bronze,brass,angle,turn);
      put(west?'hongluWestSilk':'hongluEastSilk',U,height-.047,Z,width,
        west?20.16:16.478,west?6.36:5.891,west?0x833b55:0x593140,west?67:68,angle);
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
  for(const s of sides){corner(s);side(s)}
  aisleFrames();
  westEntry();
  eastTower();
  lanternTower();
  eastHall();
  portico();
  silk();
}
