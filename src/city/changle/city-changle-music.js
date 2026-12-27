// A lute against the moon, with one little bronze bell for each of the ten airs.
function changleMusicBox(work,X,Y,Z,angle){
  const {sin,cos,PI,hypot,atan2,round}=Math, half=PI/2;
  const {wood,brass,sides}=work;
  const lacquer=0x702728,rose=0x993d2a,ebony=0x321f2a,ink=0x152537,blue=0x18505a,
        patina=0x457d72,bronzeware=0x925536,copper=0xc57e46,gilding=0xe9ae58,
        gold=0xffd583,ivory=0xf6e4bc,celadon=0xa8dbc3,steel=0xc9b799;

  // Each section follows the same eight mitres. The rolled edges are small
  // enough to keep a broad flat surface on each of the four lacquered sides.
  function mitres(name,section){
    const rows=section.length-1;
    work.patch(name,24,rows,(u,v)=>{
      const [inset,z]=section[round(v*rows)];
      if(inset===null)return [0,0,z,u,v];
      const x=.45-inset,y=.277-inset,r=.054-(2-Math.SQRT2)*inset;
      const corners=[[x-r,y],[x,y-r],[x,-y+r],[x-r,-y],[-x+r,-y],[-x,-y+r],[-x,y-r],[-x+r,y]];
      const i=round(u*24),k=Math.floor(i/3)%8,[a,b]=corners[k],[p,q]=corners[(k+1)%8];
      const ease=.003/hypot(p-a,q-b),f=[0,ease,1-ease][i%3];
      return [(a+(p-a)*f)/.9,(b+(q-b)*f)/.554,z,u,v];
    });
  }
  mitres('changleMusicPanel',[[null,-.5],[.006,-.5],[0,-.34],[0,.32],[.005,.48],[.009,.5],[null,.5]]);
  mitres('changleMusicFrame',[[.035,-.45],[.031,-.5],[.005,-.5],[0,-.42],[0,.416],
    [.004,.482],[.008,.5],[.029,.5],[.035,.43],[.035,-.45]]);
  // A raised bead on the inside of the lid, the bell rail and the front inlay
  // all use the same continuous, upturned line.
  const sweep=t=>.26*cos(t*2*PI)+.21*cos(t*4*PI)+.9*t*t-.38;
  work.patch('changleMusicSweep',48,6,(u,v)=>{
    const a=2*PI*v;
    return [u-.5,sweep(2*u-1)+.076*sin(a),.5*cos(a),u,v];
  });
  // Hollow fell, lip and shoulder. The clappers sit inside the flared mouths.
  const bell=[[.406,0],[.5,0],[.5,.078],[.42,.144],[.344,.783],
    [.285,.94],[.154,1],[0,1],[0,.881],[.239,.81],[.321,.183],[.406,0]];
  work.patch('changleMusicBell',12,bell.length-1,(u,v)=>{
    const [r,y]=bell[round(v*(bell.length-1))],a=2*PI*u;
    return [r*sin(a),y,r*cos(a),u,v];
  });
  // A shallow pear-shaped soundboard, with two bevels at its edge.
  const outline=[[0,0],[.47,.035],[.806,.103],[.971,.204],[1,.318],
    [.933,.447],[.74,.575],[.45,.723],[.242,.847],[.188,.97],[0,1]];
  work.patch('changleMusicLute',16,outline.length-1,(u,v)=>{
    const [w,y]=outline[round(v*(outline.length-1))],a=2*PI*u;
    return [.5*w*sin(a),y,.5*Math.tanh(3*cos(a)),u,v];
  });

  // Same module on both wheels. The shallow, tapered teeth clear the root
  // of the opposite wheel, with a half-tooth offset on the pinion.
  const module=.008,driveR=12*module,pinionR=7*module;
  function wheel(name,count,r){
    const flank=[[-.5,-1.2],[-.32,-1.2],[-.27,-.48],[-.147,.86],
                 [.147,.86],[.27,-.48],[.32,-1.2]];
    work.patch(name,count*flank.length,8,(u,v)=>{
      const n=round(u*count*flank.length),[phase,level]=flank[n%flank.length];
      const a=(Math.floor(n/flank.length)+phase)*2*PI/count;
      const tip=r+level*module,root=r*.665,b=.00145;
      const [rad,y]=[[root,.392],[root+b,.5],[tip-b,.5],[tip,.392],[tip,-.392],
        [tip-b,-.5],[root+b,-.5],[root,-.392],[root,.392]][round(v*8)];
      return [sin(a)*rad/(2*r),y,cos(a)*rad/(2*r),u,v];
    });
  }
  wheel('changleMusicDrive',24,driveR);
  wheel('changleMusicPinion',14,pinionR);

  // Offset the timber towards the left to keep the key inside the footprint.
  const ca=cos(angle),sa=sin(angle);
  function parts(kit){
    return (shape,x,y,z,w,h,l,c,m=brass,yaw=0,roll=0,pitch=0)=>{
      x-=.071;z+=.055;
      kit.put(shape,X+ca*x+sa*z,Y+y,Z+ca*z-sa*x,w,h,l,c,m,angle+yaw,roll,pitch);
    };
  }
  const hingeY=.298,hingeZ=-.271,lean=-.163,cl=cos(lean),sl=sin(lean),mid=.277;
  // Heights are measured from the hinge. Relief depth starts at the panel.
  const panelAt=(v,t)=>[hingeY+cl*v-sl*(t-.034),hingeZ+sl*v+cl*(t-.034)];
  const cover=draw=>(shape,x,v,t,w,h,l,c,m=brass,roll=0,pitch=0)=>
    draw(shape,x,...panelAt(v,t),w,h,l,c,m,0,roll,lean+pitch);
  const put=parts(work),lid=cover(put);
  const body=(shape,y,w,h,l,c,m)=>put(shape,0,y,0,w,l,h,c,m,0,0,-half);
  const panel='changleMusicPanel',frame='changleMusicFrame';
  for(const s of sides)for(const q of sides){
    put('frustum',.367*s,.017,.202*q,.086,.034,.086,bronzeware);
    put('collar',.367*s,.036,.202*q,.098,.019,.098,gilding);
  }
  body(panel,.057,.916,.04,.568,ebony,wood);
  body(panel,.08,.906,.01,.561,gilding);
  body(frame,.183,.9,.198,.554,lacquer,wood);
  body(panel,.105,.841,.039,.493,ink,wood);
  body(frame,.11,.905,.013,.559,bronzeware);
  body(frame,.261,.906,.009,.56,gilding);
  body(frame,.282,.912,.021,.566,ebony,wood);
  body(frame,.293,.902,.005,.556,gilding);
  lid(panel,0,mid,-.018,.9,.554,.02,lacquer,wood);
  lid(panel,0,mid,-.006,.846,.5,.012,blue,wood);
  lid(frame,0,mid,.014,.9,.554,.051,ebony,wood);
  lid(frame,0,mid,.016,.891,.545,.052,gilding);
  lid(frame,0,mid,.023,.882,.536,.044,rose,wood);
  lid('shaft',0,mid,.009,.34,.021,.34,bronzeware,brass,0,half);
  lid('shaft',0,mid,.019,.319,.006,.319,ink,wood,0,half);
  lid('shaft',0,mid,.022,.26,.004,.26,celadon,25,0,half);
  for(const s of sides){
    put('shaft',s*.291,hingeY,hingeZ,.036,.125,.036,bronzeware,brass,0,-half);
    put('filet',s*.291,.256,-.281,.069,.078,.013,copper);
    lid('filet',s*.291,.041,-.029,.067,.086,.012,copper);
  }

  const drumX=-.11,drumY=.199,drumZ=-.076,drumR=.084,gearX=.292;
  const keyZ=drumZ+driveR+pinionR,keyY=.182;
  put('shaft',drumX,drumY,drumZ,drumR*2,.469,drumR*2,copper,brass,0,-half);
  put('pole',-.037,drumY,drumZ,.029,.708,.029,bronzeware,brass,0,-half);
  put('filet',gearX,.175,0,.212,.106,.371,blue,brass);
  put('filet',drumX,.172,.157,.485,.096,.034,patina,brass,.174);
  put('collar',.458,keyY,keyZ,.097,.048,.097,gilding,brass,0,-half);
  put('shaft',.464,keyY,keyZ,.027,.177,.027,copper,brass,0,-half);
  for(const s of sides){
    put('lip',.559,keyY+s*.038,keyZ,.111,.081,.159,gilding,brass,0,s*.214);
    put('filet',drumX+.265*s,.161,drumZ,.04,.076,.088,patina);
    put('collar',drumX+.264*s,drumY,drumZ,.074,.047,.074,gilding,brass,0,-half);
    put('shaft',drumX+.232*s,drumY,drumZ,.176,.012,.176,gilding,brass,0,-half);
  }
  put('filet',0,.184,.28,.163,.112,.014,ebony,wood);
  put('socket',0,.184,.296,.088,.032,.088,gilding,brass,0,0,half);
  put('bead',0,.184,.312,.042,.044,.021,patina,23);

  work.near(X,Z,d=>{
    const add=parts(d),face=cover(add);

    // The two right-angle shafts enter the same sealed transfer case. Leave
    // the top open above it so the wheel rims and their true mesh are visible.
    add('filet',gearX,.226,0,.219,.01,.375,bronzeware);
    add('filet',gearX,.231,0,.203,.006,.36,ink,brass);
    for(const s of sides)for(const q of sides)
      add('honey',gearX+.086*s,.236,q*.16,.016,.007,.016,gilding);
    for(const [shape,r,z,phase,arms] of [
      ['changleMusicDrive',driveR,keyZ,0,6],['changleMusicPinion',pinionR,drumZ,PI/14,4]
    ]){
      const y=.253;
      add('shaft',gearX,.24,z,.036,.056,.036,bronzeware);
      add('collar',gearX,.238,z,.054,.012,.054,patina);
      add(shape,gearX,y,z,2*r,.019,2*r,shape==='changleMusicDrive'?gilding:copper,brass,phase);
      for(let i=0;i<arms;i++){
        const a=2*PI*i/arms+phase+.21;
        add('filet',gearX+.417*r*sin(a),y,z+.417*r*cos(a),r*.136,.014,.59*r,copper,brass,a);
        add('pole',gearX+.763*r*sin(a),y+.01,z+.763*r*cos(a),.006,.004,.006,gold);
      }
      add('collar',gearX,y+.003,z,.046,.027,.046,bronzeware);
      add('honey',gearX,y+.019,z,.028,.014,.028,gilding);
      add('pole',gearX,y+.027,z,.014,.004,.014,patina);
    }
    add('collar',.492,keyY,keyZ,.043,.024,.043,bronzeware,brass,0,-half);
    add('socket',.524,keyY,keyZ,.048,.036,.048,gilding,brass,0,half);
    add('collar',.554,keyY,keyZ,.034,.04,.034,copper,brass,0,-half);
    add('bead',.555,keyY,keyZ+.012,.019,.019,.012,celadon,23);

    // Each pin occupies the same lateral track as its reed. Stagger the
    // chords in time, leaving the gap between two beats at the comb tips.
    const track=i=>drumX+(i-11.5)*.0182;
    const air=[8,10,13,15,17,13,10,8,5,8,10,13,15,13,10,8,
               10,13,17,20,22,20,17,15,13,10,13,15,17,13,10,5];
    const harmony=[6,9,12,14,16,11,7,9,14,16,18,21,18,16,12,11];
    for(let beat=0;beat<48;beat++){
      const a=2*PI*beat/48,notes=[air[beat%air.length],beat%5];
      notes.push(beat%3?harmony[beat%harmony.length]:beat%2?19:23);
      for(const note of notes){
        const r=drumR+.004;
        add('pole',track(note),drumY+r*cos(a),drumZ+r*sin(a),.0068,.013,.0068,gold,brass,0,0,a);
      }
    }
    for(const s of sides){
      const x=drumX+.265*s;
      add('filet',x,.13,drumZ,.055,.019,.141,bronzeware);
      for(const q of sides)add('honey',x,.142,drumZ+.056*q,.012,.011,.012,gold);
      add('pole',x,.222,drumZ,.017,.034,.017,copper);
      add('socket',x,.239,drumZ,.026,.012,.026,gold);
      add('shaft',drumX+.243*s,drumY,drumZ,.059,.014,.059,bronzeware,brass,0,-half);
      for(const u of [.218,.224])
        add('shaft',drumX+u*s,drumY,drumZ,.17,.003,.17,bronzeware,brass,0,-half);
    }
    // Moving the bridge along the row progressively shortens the free
    // reeds while keeping their tips on a line parallel to the barrel.
    const rake=.174,bridge=x=>.157-Math.tan(rake)*(x-drumX);
    for(let i=0;i<24;i++){
      const x=track(i),z=bridge(x),length=z-.0035,rise=.034,pitch=atan2(rise,length);
      add('filet',x,.236,z-length*.5,.014,.005,hypot(length,rise)+.004,i%5?steel:ivory,brass,0,0,pitch);
      if(i<10)add('filet',x,.249-.011*(.02/length),.023,.012,.007,.027-i*.0015,bronzeware,brass,0,0,pitch);
    }
    add('filet',drumX,.228,.157,.486,.017,.036,gilding,brass,rake);
    add('filet',drumX,.237,.157,.452,.006,.021,bronzeware,brass,rake);
    for(let i=-3;i<=3;i++){
      const x=drumX+i*.072;
      add('honey',x,.24,bridge(x),.014,.011,.014,gold);
      add('box',x,.246,bridge(x),.008,.002,.002,ink,brass,.79*i);
    }

    // Hinge knuckles on the back, folding stays just inside the two rims.
    // The upper pivots follow the same rotation as the lid, even in profile.
    for(const s of sides){
      const x=.291*s;
      for(const q of sides){
        add('collar',x+.046*q,hingeY,hingeZ,.044,.029,.044,gilding,brass,0,-half);
        add('filet',x+.046*q,.274,-.279,.022,.05,.014,bronzeware);
        add('pole',x+.021*q,.235,-.289,.011,.011,.011,gold,brass,0,0,half);
        face('pole',x+.019*q,.064,-.037,.011,.011,.011,gold,brass,0,half);
      }
      add('filet',x,.305,-.298,.06,.039,.047,copper);
      const [topY,topZ]=panelAt(.209,.058);
      const pivots=[[.31,-.017],[.391,-.15],[topY,topZ]];
      add('filet',s*.428,.3,-.017,.029,.021,.072,copper);
      face('filet',s*.421,.209,.049,.031,.068,.019,copper);
      for(let i=0;i<3;i++){
        const [y,z]=pivots[i];
        if(i<2){
          const [yy,zz]=pivots[i+1];
          add('filet',s*(.405+i*.011),(y+yy)/2,(z+zz)/2,.009,hypot(yy-y,zz-z),.017,
            i?copper:gilding,brass,0,0,atan2(zz-z,yy-y));
        }
        add('pole',s*.414,y,z,.026,.033,.026,bronzeware,brass,0,half);
        add('honey',s*.397,y,z,.015,.006,.015,gold,brass,0,half);
      }
    }

    // A rail curves up towards the ears of the frame. Five bells on either
    // side hang at their own pitch lengths, with ivory beads in the mouths.
    const wave='changleMusicSweep',rail=.757,high=.344;
    face(wave,0,high,.004,rail,.081,.011,gilding);
    face(wave,0,high+.014,.003,rail,.081,.009,bronzeware);
    face(wave,0,.142,.003,rail,.055,.01,copper);
    face(wave,0,.16,.004,rail,.055,.011,gilding);
    for(const s of sides){
      for(let i=0;i<5;i++){
        const x=s*(.197+.041*i),y=high+.081*sweep(2*x/rail);
        const h=.093-.012*i,w=.035-.001*i;
        face('pole',x,y-.021,.011,.005,.044,.005,gilding);
        face('bead',x,y,.009,.014,.014,.009,gold);
        face('collar',x,y-.039,.011,.017,.014,.017,patina);
        face('changleMusicBell',x,y-.04-h,.011,w,h,.02,i%2?copper:gilding);
        face('pole',x,y-.045-h*.54,.011,.004,h*.94+.012,.004,bronzeware);
        face('bead',x,y-.052-h,.011,.011,.013,.01,ivory,25);
        face('bead',x,y-.039-h*.55,.018,.008,.015,.006,celadon,23);
        face('ember',x,.148+.055*sweep(2*x/rail),.009,.013,.024,.008,gold);
      }
      for(const q of sides){
        const x=.369*s,v=mid+.184*q;
        face('filet',x,v,.005,.039,.039,.013,bronzeware,brass,PI/4);
        face('bead',x,v,.014,.021,.021,.011,celadon,23);
        for(let i=0;i<3;i++){
          const a=(q===1?PI:0)-s*q*(.24+.407*i);
          face('finBlade',x,v,.007,.017,.041+.012*i,.009,i===1?patina:gilding,brass,a);
        }
      }
      face('filet',s*.386,mid,.004,.005,.324,.009,gilding);
      face('filet',0,mid+s*.203,.004,.677,.005,.009,gilding);
    }
    // The moon masks the centre of both rails. The four strings span an
    // actual bridge and nut, standing proud of the fret tops.
    face('milled',0,mid,.02,.337,.337,.338,gilding);
    face('wire',0,mid,.023,.274,.274,.478,gold);
    for(let i=0;i<20;i++){
      const a=i*PI/10;
      face('ember',.147*sin(a),mid+.147*cos(a),.023,.009,.018,.008,
        i%5?gilding:celadon,i%5?brass:25,-a);
    }
    const tilt=-.372,ct=cos(tilt),st=sin(tilt);
    const lute=(shape,x,y,z,w,h,l,c,m=brass,a=0)=>
      face(shape,x*ct-y*st,mid+x*st+y*ct,z,w,h,l,c,m,tilt+a);
    lute('filet',0,.107,.025,.031,.184,.015,ebony,wood);
    lute('changleMusicLute',0,-.168,.026,.148,.217,.011,gilding);
    lute('changleMusicLute',0,-.159,.031,.13,.199,.007,ivory,0);
    lute('filet',0,-.116,.036,.057,.014,.007,rose,wood);
    lute('filet',0,.169,.035,.035,.008,.009,gold);
    for(let i=0;i<9;i++)
      lute('filet',0,.04+.013*i,.034,.028,.004,.005,gilding);
    for(const s of sides){
      lute('bead',.036*s,-.073,.034,.012,.028,.005,blue,wood,-s*.32);
      lute('bead',.043*s,-.088,.034,.007,.009,.004,blue,wood);
      for(const v of [.131,.153]){
        lute('filet',.02*s,v,.024,.025,.006,.007,copper);
        lute('bead',.032*s,v,.024,.009,.014,.012,ivory,25);
      }
    }
    for(let i=0;i<4;i++)lute('filet',(i-1.5)*.0055,.026,.039,.0019,.291,.002,bronzeware);
    lute('filet',-.009,.199,.026,.023,.044,.013,gilding,brass,.52);
    lute('bead',-.019,.218,.029,.026,.023,.015,patina,23);

    // Brass shoes are fitted to the mitres, leaving the four flat faces
    // clear for inlaid strips. The clasp repeats the lid's little moon.
    for(const s of sides)for(const q of sides){
      const a=atan2(s,q);
      add('filet',s*.426,.184,q*.253,.065,.157,.012,bronzeware,brass,a);
      add('filet',s*.43,.184,q*.257,.047,.094,.007,patina,brass,a);
      for(const h of [.128,.241])
        add('pole',s*.431,h,q*.258,.014,.009,.014,gold,brass,a,0,half);
      add('bead',s*.433,.184,q*.26,.019,.039,.009,celadon,23,a);
      add('filet',s*.065,.184+q*.04,.29,.011,.011,.009,gilding,brass,0,PI/4);
    }
    for(const s of sides){
      const x=.229*s;
      add('filet',x,.184,.278,.269,.114,.01,bronzeware);
      add('filet',x,.184,.282,.255,.099,.009,blue,wood);
      add(wave,x,.177,.287,.229,.032,.008,gilding);
      add(wave,x,.187,.287,.229,.032,.008,copper);
      add('socket',x,.184,.293,.049,.019,.049,gilding,brass,0,0,half);
      add('bead',x,.184,.302,.023,.023,.011,celadon,23);
      for(const q of sides){
        for(let k=0;k<3;k++){
          const a=q*(1.2+.442*k);
          add('finBlade',x+.021*q,.184,.288,.017,.055-k*.009,.009,k===1?ivory:gilding,k===1?0:brass,0,-a);
        }
        add('filet',s*.451,.183+q*.059,0,.009,.006,.394,copper);
        if(s<0)add('filet',0,.18+q*.054,-.278,.733,.006,.009,copper);
      }
      const v=s>0?-.105:0;
      add('milled',s*.452,.183,v,.086,.086,.19,gilding,brass,s*half);
      add('socket',s*.454,.183,v,.063,.015,.063,copper,brass,s*half,0,half);
      add('bead',s*.462,.183,v,.013,.034,.034,patina,23);
    }
    // The catch folds over the lip opposite the hinges. The two leaves on
    // its back share the line of the brass border around the outer panel.
    face(frame,0,mid,-.028,.879,.533,.005,copper);
    face(frame,0,mid,-.03,.864,.518,.006,ebony,wood);
    face('filet',0,.529,-.034,.092,.059,.012,bronzeware);
    face('filet',0,.555,.005,.092,.014,.085,gilding);
    face('lip',0,.559,.072,.066,.072,.156,gilding,brass,0,half);
    for(const s of sides){
      face('pole',s*.027,.514,-.04,.011,.008,.011,gold,brass,0,half);
      face('filet',s*.214,mid,-.029,.217,.005,.006,copper);
      for(const q of sides)
        face('ember',s*(.214+q*.109),mid,-.031,.033,.017,.011,gilding);
    }
    face('milled',0,mid,-.03,.181,.181,.24,gilding);
    face('milled',0,mid,-.031,.151,.151,.196,copper);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      face('finBlade',.01*sin(a),mid+.01*cos(a),-.029,.039,.055,.012,
        i%2?bronzeware:gilding,brass,a+PI,PI);
    }
    face('bead',0,mid,-.034,.041,.041,.019,celadon,23);
  });
}
