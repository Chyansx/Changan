// The old masonry ends in two offset vaults. The market store turns
// through a right angle here, with its own loading floor at street level.
function guishiNorth(work){
  const {T,geo,mat,put,beam,line,roundBeam,sides,surfaceGeometry}=work;
  const {PI,sin,cos,min,max,hypot,floor,ceil,abs}=Math;
  const p=guishiPaint,rand=guishiRandom(914703),tau=2*PI;
  const front=12.205;
  const north=courtBay(work,0,0,0),east=courtBay(work,front,-59.65,-PI/2);
  const pick=a=>a[floor(rand()*a.length)];
  const stone=()=>pick([0x626461,0x64645d,0x6a6b63,0x686865,0x737167,0x626865]);
  const timber=()=>pick([0x644538,0x684938,0x724b38,0x594036,0x714f3f]);
  const ash=0x535957,smoke=0x474f4e,bronze=0x8e6e4b;
  const bast=0x957151,slate=0x414f51,lichen=0x55655f;
  const brace=(b,a,z,w,c=p.wood)=>beam(...b.at(...a),...b.at(...z),w,c,mat.ironwood);
  const rope=(b,path,n,r,c=bast)=>line(t=>b.at(...path(t)),n,r,c,mat.cord);
  const board=(b,u,y,d,w,h,t,c=timber(),k=mat.oak)=>
    b.lay(w>2*h?'rail':h>2*w?'stile':'plate',u,y,d,w,h,t,c,k);

  // The cut faces of an arch have distinct normals at the bevels. Curves
  // with different radii can still share one draw per finish.
  const cuts=new Map();
  function stoneCut(col){
    if(cuts.has(col))return cuts.get(col);
    const xyz=[],uv=[],faces=[];
    function face(a,b,c,d){
      const k=xyz.length/3;
      xyz.push(...a,...b,...c);uv.push(0,0,1,0,1,1);faces.push(k,k+1,k+2);
      if(d){xyz.push(...d);uv.push(0,1);faces.push(k,k+2,k+3)}
    }
    const cut={xyz,uv,faces,face};
    cuts.set(col,cut);
    return cut;
  }
  function vault(b,l,r,spring,rise,top,d,thick,width,n){
    const mid=(l+r)/2,rx=(r-l)/2-width;
    const point=(a,t,z)=>b.at(mid-(rx+t)*cos(a),spring+(rise+t)*sin(a),d+z);
    function sweep(col,lo,hi,steps,section){
      const {face}=stoneCut(col);
      let prev;
      for(let j=0;j<=steps;j++){
        const row=section(lo+(hi-lo)*j/steps),m=row.length;
        if(prev)for(let k=0;k<m;k++){
          const q=(k+1)%m;
          face(prev[k],row[k],row[q],prev[q]);
        }
        if(!j||j===steps){
          const centre=[0,1,2].map(i=>row.reduce((sum,v)=>sum+v[i],0)/m);
          for(let k=0;k<m;k++){
            const a=row[k],z=row[(k+1)%m];
            if(j)face(centre,z,a);else face(centre,a,z);
          }
        }
        prev=row;
      }
    }
    // A continuous dark barrel remains behind the joints. The infill
    // above it shares the very same stations all the way to the tie beam.
    sweep(smoke,0,PI,n*3,a=>[
      point(a,0,-.076),point(a,width,-.076),point(a,width,-thick),point(a,0,-thick)
    ]);
    sweep(ash,0,PI,n*3,a=>{
      const end=z=>b.at(mid-(rx+width)*cos(a),top,d+z);
      return [point(a,width,-.04),end(-.04),end(-thick+.012),point(a,width,-thick+.012)];
    });
    for(let i=0;i<n;i++){
      const centre=2*i===n-1,w=width+(centre?.059:0),z=centre?.074:.009+.024*rand();
      const cut=.009+.007*rand(),low=centre?-.046:-.022;
      sweep(centre?0x827d6d:pick([0x73736a,0x656963,0x696963,0x797769]),
        PI*(i+.016)/n,PI*(i+.984)/n,3,a=>[
          point(a,low+cut,z),point(a,w-cut,z),point(a,w,z-cut),
          point(a,w,-.09),point(a,low,-.09),point(a,low,z-cut)
        ]);
    }
    // A second arris catches a narrow strip of light inside the opening.
    sweep(0x696963,0,PI,n*3,a=>[
      point(a,-.045,-.145),point(a,.01,-.145),point(a,.01,-.23),
      point(a,-.052,-.23),point(a,-.059,-.181)
    ]);
  }

  // Local coursing stops at the spring line. The key courses and the
  // footing project independently of the unbroken rubble core.
  function pier(b,l,r,base,spring,d,t){
    const u=(l+r)/2,w=r-l,h=spring-base,n=ceil(h/.425);
    b.lay('box',u,base+h/2,d-.5*t-.022,w,h,t-.054,smoke,mat.ashlar);
    for(let j=0;j<n;j++){
      const dy=h/n,y=base+(j+.5)*dy;
      const edge=!j||j===n-1,reach=edge?.058:rand()*.023;
      b.lay('plate',u,y,d-.238+reach,w-.007,dy-.006,.489,stone(),mat.ashlar);
      if(edge)b.lay('rail',u,y+(j?.29:-.28)*dy,d-.067,w+.019,.058,.302,
        j?0x7d796d:ash,mat.ashlar);
    }
  }

  // Eight mitres form an open cell. The inner and outer arrises step
  // back from the face, so daylight passes all the way through each hole.
  {
    const xyz=[],uv=[],faces=[];
    const outline=[[-.232,-.5],[.232,-.5],[.5,-.232],[.5,.232],
      [.232,.5],[-.232,.5],[-.5,.232],[-.5,-.232]];
    const rim=[[1,-.5],[1,.32],[.959,.5],[.843,.5],[.804,.32],[.804,-.5]];
    for(let i=0;i<8;i++){
      const a=outline[i],b=outline[(i+1)%8];
      for(let j=0;j<rim.length;j++){
        const k=xyz.length/3,[r,z]=rim[j],[R,Z]=rim[(j+1)%rim.length];
        xyz.push(a[0]*r,a[1]*r,z,b[0]*r,b[1]*r,z,b[0]*R,b[1]*R,Z,a[0]*R,a[1]*R,Z);
        uv.push(0,0,1,0,1,1,0,1);faces.push(k,k+1,k+2,k,k+2,k+3);
      }
    }
    geo.gsNorthPierce=surfaceGeometry(xyz,uv,faces);
    geo.gsNorthEye=new T.TorusGeometry(.5,.058,6,20);
  }
  function lattice(b,u,y,d,w,h,n,rows,lit=false){
    const dx=(w-.08)/n,dy=(h-.08)/rows;
    if(lit)b.lay('box',u,y,d-.059,w-.056,h-.061,.033,0xb28e68,mat.window);
    for(const s of sides){
      board(b,u,y+s*(h-.059)/2,d,w,.079,.118,p.wood);
      board(b,u+s*(w-.056)/2,y,d,.073,h,.123,p.ebony);
    }
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const x=u+(i-(n-1)/2)*dx,v=y+(j-(rows-1)/2)*dy;
      b.lay('gsNorthPierce',x,v,d,dx-.013,dy-.012,.062,timber(),mat.ironwood);
      if(i)b.lay('box',x-dx/2,v,d-.003,.026,dy,.066,p.wood,mat.oak);
      if(j)b.lay('box',x,v-dy/2,d+.002,dx,.025,.069,p.teak,mat.oak);
      if(i&&j)b.lay('plate',x-dx/2,v-dy/2,d+.041,.055,.055,.028,bronze,mat.bronze,PI/4);
    }
  }

  // The hinge line is also the origin of the open leaves. Both faces
  // have framed planks, with a forged pintle carrying each strap.
  function leaf(b,u,base,d,w,h,sign,turn=0){
    const [x,,z]=b.at(u,base,d),[X,,Z]=b.at(u+1,base,d);
    const q=courtBay(work,x,z,Math.atan2(z-Z,X-x)+sign*turn),{lay}=q;
    const centre=sign*w/2,joint=base+h*.626,planks=ceil((w-.12)/.218);
    const height=joint-base-.109;
    for(let i=0;i<planks;i++){
      const width=(w-.126)/planks,a=sign*(.063+width*(i+.5));
      lay('stile',a,base+.061+height/2,-.01,width-.003,height,.083,timber(),mat.ironwood);
    }
    lattice(q,centre,(joint+base+h)/2,0,w-.153,base+h-joint-.093,max(2,floor(w/.359)),2);
    for(const s of sides)board(q,centre+s*(w/2-.05),base+h/2,0,.099,h,.163,p.wood);
    for(const v of [.066,h*.238,h*.626,h-.057]){
      board(q,centre,base+v,.039,w-.057,.117,.127,timber(),mat.ironwood);
      if(turn)board(q,centre,base+v,-.067,w-.093,.088,.078,p.ebony);
    }
    for(const v of [base+.262,joint-.185,base+h-.198]){
      lay('pole',0,v,.085,.057,.243,.057,p.iron,mat.iron);
      for(const s of sides)lay('pole',0,v+.083*s,.085,.073,.028,.073,bronze,mat.bronze);
      const len=min(.434,w*.438),tip=sign*len;
      lay('rail',tip/2,v,.093,len,.074,.032,0x6d5943,mat.bronze);
      lay('plate',tip,v,.091,.092,.092,.04,p.patina,mat.verdigris,PI/4);
      for(const t of [.22,.615,1])
        lay('pin',tip*t,v,.115,.023,.021,.023,p.brass,mat.bronze,0,PI/2);
    }
    const latch=sign*(w-.159),y=base+h*.439;
    lay('plate',latch,y,.053,.172,.214,.051,bronze,mat.bronze,PI/4);
    lay('pole',latch,y,.085,.163,.032,.163,p.patina,mat.verdigris,0,PI/2);
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      lay('pin',latch+.066*cos(a),y+.066*sin(a),.106,.02,.018,.02,p.brass,mat.bronze,0,PI/2);
    }
    lay('bead',latch,y,.129,.072,.076,.109,p.brass,mat.bronze);
    lay('gsNorthEye',latch,y-.084,.169,.182,.193,.165,bronze,mat.bronze,.026,.148);
  }
  function doors(b,l,r,base,d,h,open=false){
    for(const s of sides){
      const u=s<0?l:r;
      board(b,u,base+h/2,d-.081,.16,h+.045,.21,p.ebony);
      leaf(b,u,base+.061,d,(r-l)/2-.006,h-.085,-s,open?(s<0?.998:1.291):0);
    }
    board(b,(l+r)/2,base+.043,d-.033,r-l+.18,.086,.341,stone(),mat.ashlar);
    board(b,(l+r)/2,base+h,d-.052,r-l+.238,.176,.282,p.teak);
    if(open){
      for(const s of sides){
        const x=s<0?l:r;
        brace(b,[x,base+h+.515,d-.118],[x-.527*s,base+h+.02,d-.118],.103);
        board(b,x,base+h+.184,d-.042,.117,.688,.159,p.wood);
        board(b,x,base+h,d+.087,.136,.198,.04,p.iron,mat.iron);
        for(const v of [-.052,.052])b.lay('pin',x,base+h+v,d+.115,.026,.032,.026,bronze,mat.bronze,0,PI/2);
      }
    }
  }


  // The unglazed heel and the return inside the rim are part of the same
  // thrown pot. Cloth seals are pulled down into a groove under the lip.
  work.turned('gsNorthUrn',[[.086,.008],[.303,.003],[.32,.031],[.321,.065],[.34,.101],
    [.426,.283],[.481,.524],[.487,.636],[.464,.713],[.399,.791],[.296,.848],
    [.243,.896],[.238,.939],[.284,.952],[.284,.982],[.261,1],[.226,.989],
    [.209,.942],[.208,.882],[.291,.81],[.362,.766]],20);
  geo.gsNorthUrn.normalizeNormals();
  function jar(b,u,y,d,w,h,col,open=false){
    const {lay}=b;
    lay('gsNorthUrn',u,y,d,w,h,w,col,col===p.celadon?mat.crackle:mat.pottery);
    lay('pole',u,y+.387*h,d,w*.48,h*.774,.48*w,p.soot,mat.pottery);
    if(open)return;
    lay('cap',u,y+.963*h,d,.624*w,.141*h,.624*w,rand()>.5?0x845341:0x9a825d,mat.cloth);
    lay('gsNorthEye',u,y+.922*h,d,.61*w,.61*w,.3*w,p.teak,mat.cord,0,PI/2);
    lay('pole',u,y+1.036*h,d,w*.332,.033,w*.332,p.ebony,mat.oak);
    for(const s of sides)rope(b,t=>[u+s*w*(.36-.146*t+.12*sin(PI*t)),y+h*(.809+.092*t),d],
      8,.014,0x775a44);
  }
  function casework(b,u,y,d,w,h,t){
    const {lay}=b;
    lay('plate',u,y+h/2,d,w-.025,h-.021,t-.018,p.ebony,mat.ironwood);
    const n=ceil(h/.245);
    for(let i=0;i<n;i++)board(b,u,y+h*(i+.5)/n,d+t/2,w-.039,h/n-.006,.048,timber());
    for(const s of sides){
      const x=u+s*(w/2-.068);
      board(b,x,y+h/2,d+t/2+.033,.09,h,.077,p.teak);
      board(b,u,y+h/2+s*(h/2-.042),d,w,.085,t+.022,p.wood);
      for(const v of [.097,h-.097])lay('pin',x,y+v,d+t/2+.074,.023,.02,.023,p.iron,mat.iron,0,PI/2);
      lay('box',u+w*.257*s,y+h*.5,d+.019,.027,h+.013,t+.069,p.iron,mat.iron);
    }
    lay('plate',u,y+h-.12,d+t/2+.031,.129,.15,.044,bronze,mat.bronze);
    lay('pin',u,y+h-.095,d+t/2+.067,.038,.057,.032,p.brass,mat.bronze,0,PI/2);
  }

  // A short cleat stands clear of the face of the post. All the turns
  // bear on its shank, including the free end under the binding.
  function hank(b,u,y,d,scale){
    const {at,lay}=b;
    roundBeam(at(u,y,d-.065),at(u,y,d+.206),.034,p.ebony,mat.ironwood,'pole');
    lay('pin',u,y,d+.21,.053,.18,.049,bronze,mat.bronze);
    const pt=t=>{
      const a=tau*t,h=.246*scale*(1+.061*sin(t*7.4));
      return [u+scale*(.134*sin(a)+.015*sin(2.5*a)),y+.052-h*(1-cos(a)),d+.022+t*.024];
    };
    rope(b,t=>pt(t*5),118,.014);
    rope(b,t=>[u+.056*sin(8*t),y+.052-.374*t,d+.142+.056*t],11,.013);
    for(const s of sides)
      rope(b,t=>[u+.151*scale*cos(tau*t),y-.081+s*.014,d+.087+.093*sin(tau*t)],17,.011,p.ebony);
  }
  function lamp(b,u,hook,d,y,w,h,tint){
    const a=b.at(u,hook,d);
    guishiLantern(work,...b.at(u,y,d),w,h,hook-y-h/2,tint,true);
    put('gsNorthEye',...a,.072,.089,.092,p.iron,mat.iron,.354);
  }

  // The long rails cross the floor timbers rather than floating outside
  // the gallery. The two-level infill alternates solid and pierced panels.
  function rail(b,l,r,y,d,panels,blind){
    const span=(r-l)/panels;
    for(const [dy,h,t,c]of [[.131,.134,.143,p.ebony],[.638,.091,.133,p.wood],[.894,.127,.167,p.teak]])
      board(b,(l+r)/2,y+dy,d,r-l,h,t,c);
    for(let j=0;j<=panels;j++){
      const u=l+span*j;
      board(b,u,y+.478,d,.104,.956,.121,p.wood);
      b.lay('plate',u,y+.961,d,.144,.071,.162,p.iron,mat.bronze);
      if(!j)continue;
      const x=u-span/2;
      if(blind&&j%3===1){
        b.lay('plate',x,y+.39,d-.013,span-.07,.402,.074,timber(),mat.ironwood);
        b.lay('plate',x,y+.395,d+.039,.206,.206,.048,lichen,mat.jade,PI/4);
      }else{
        for(const s of sides){
          const u=x+span*.269*s;
          b.lay('box',u,y+.389,d,.053,.46,.082,p.teak,mat.oak);
          b.lay('box',u,y+.391,d+.011,span*.452,.054,.083,p.wood,mat.oak);
        }
        b.lay('gsNorthPierce',x,y+.392,d,.361,.407,.084,p.teak,mat.oak);
      }
    }
  }

  // North intake. The edge of the old landing varies by a few millimetres
  // across each plank. The sill bridges its last course at z=-59.929.
  const floorY=2.185,main=6.565;
  put('box',6.781,2.095,-63.761,10.842,.11,7.67,smoke,mat.ashlar);
  for(let i=0;i<13;i++){
    const z=-59.884-(i+.5)*.588;
    const spans=i%2?[1.359,3.126,5.102,7.227,9.564,12.202]:[i?1.359:1.631,4.19,6.273,8.48,10.753,12.202];
    for(let j=1;j<spans.length;j++){
      const l=spans[j-1],r=spans[j];
      put('plate',(l+r)/2,2.165,z,r-l-.006,.04,.584,stone(),mat.ashlar);
    }
  }
  put('rail',6.921,2.122,-59.874,10.536,.151,.239,0x776e62,mat.ashlar);
  put('rail',5.762,2.218,-60.034,3.842,.083,.46,p.ebony,mat.ironwood);
  for(const s of sides){
    const x=5.762+s*1.633;
    put('plate',x,2.226,-60.008,.111,.089,.473,p.iron,mat.iron);
    put('pin',x,2.269,-59.917,.037,.023,.037,bronze,mat.bronze);
  }
  // The west nib is set behind the last cross stair. There is deliberately
  // a solid cheek behind the large shaft at (9.38,-58.634).
  const spring=4.492,cap=6.316;
  for(const [l,r]of [[1.354,1.94],[3.235,3.627],[7.887,8.383],[10.23,10.554],[11.908,12.198]])
    pier(north,l,r,floorY,spring,-60.024,.778);
  // Iron cramps bridge the repaired joints on the two outside jambs.
  for(const [x,y]of [[3.411,2.951],[3.411,3.336],[8.135,3.721],[11.995,2.956]]){
    put('plate',x,y,-59.989,.052,.247,.049,p.iron,mat.iron);
    for(const s of sides){
      put('plate',x,y+.107*s,-59.996,.128,.052,.054,0x645546,mat.iron);
      put('pin',x,y+.107*s,-59.963,.024,.021,.024,bronze,mat.bronze,0,0,PI/2);
    }
  }
  for(const [l,r,y,h,w,n]of [[1.94,3.235,spring,.743,.177,9],
    [3.627,7.887,spring,1.379,.328,17],[10.554,11.908,spring,.816,.18,9]]){
    vault(north,l,r,y,h,cap,-60.012,.776,w,n);
    for(const u of [l+w/2,r-w/2])pier(north,u-w/2,u+w/2,floorY,spring,-59.941,.916);
  }
  for(const [l,r]of [[1.355,1.94],[3.235,3.627],[7.887,10.554],[11.908,12.198]])
    pier(north,l,r,spring,cap,-60.025,.76);
  put('box',9.303,(floorY+spring)/2,-60.481,1.874,spring-floorY,.548,smoke,mat.ashlar);
  for(let j=0;j<6;j++)
    board(north,9.304,floorY+.193+.384*j,-60.211,1.87,.379,.338,stone(),mat.ashlar);
  for(const x of [1.507,12.028])
    put('box',x,6.307,-63.878,.297,8.285,6.875,ash,mat.ashlar);
  put('box',6.787,6.292,-67.216,10.796,8.3,.617,smoke,mat.ashlar);

  // The counterweight doors are held open against the reveal. A second,
  // narrower arch turns the sightline east towards the shuttered room.
  doors(north,4.097,7.432,2.212,-60.92,2.337,true);
  for(const x of [3.562,7.936]){
    put('box',x,4.209,-63.777,.171,4.083,6.264,ash,mat.ashlar);
    for(const z of [-60.971,-63.394,-66.43]){
      board(north,x,4.209,z,.39,4.077,.355,p.ebony);
      put('plate',x,2.412,z,.46,.457,.478,stone(),mat.ashlar);
      put('plate',x,2.681,z,.42,.094,.418,bronze,mat.bronze);
    }
  }
  pier(north,3.599,4.35,floorY,4.241,-63.287,.608);
  pier(north,4.35,4.587,floorY,4.241,-63.248,.642);
  pier(north,7.693,7.93,floorY,4.241,-63.248,.642);
  vault(north,4.35,7.93,4.241,1.136,6.191,-63.268,.607,.237,13);
  put('box',3.978,5.204,-63.595,.774,1.962,.627,ash,mat.ashlar);
  put('box',5.838,4.292,-66.644,4.411,4.246,.58,p.ebony,mat.inkwood);
  doors(north,5.56,7.414,floorY,-66.216,2.568);
  lattice(north,4.627,3.763,-66.173,1.271,1.616,3,3,true);
  for(const x of [3.89,5.362,7.647])board(north,x,4.281,-66.134,.197,4.214,.197,p.teak);
  for(const z of [-61.318,-62.497,-64.618,-65.774]){
    board(north,5.749,6.032,z,4.663,.321,.272,p.wood);
    for(const s of sides)brace(north,[5.749+s*2.15,5.271,z],[5.749+s*1.371,6.021,z],.157);
  }
  lamp(north,7.186,5.947,-62.497,4.493,.362,.568,0xd18c52);
  lamp(north,4.781,5.944,-65.774,4.069,.289,.416,0xe3aa6c);
  casework(north,4.416,floorY,-65.262,.943,.618,.713);
  jar(north,4.243,floorY+.617,-65.215,.442,.491,p.celadon);

  // Two smaller inspection bays flank the opening. The east one sits
  // at eye level beside the pier and is seen very close from the landing.
  for(const [l,r,d]of [[1.77,3.446,-60.926],[10.423,12.021,-61.453]]){
    const u=(l+r)/2,w=r-l;
    put('box',u,4.212,d-.278,w+.114,4.066,.342,p.ebony,mat.ironwood);
    for(const x of [l,r])board(north,x,4.226,d,.193,4.124,.186,p.wood);
    if(l<3){
      lattice(north,u,3.853,d+.041,1.407,1.692,3,3,true);
      casework(north,2.249,floorY,-60.541,.671,.542,.559);
      jar(north,2.262,floorY+.54,-60.487,.39,.508,0x73513f,true);
      jar(north,2.918,floorY,-60.235,.58,.873,0x6a4537);
    }else{
      doors(north,10.575,11.878,floorY,d+.084,2.308);
      board(north,u,4.783,d+.055,w,.374,.108,p.wood);
      const side=courtBay(work,10.434,-61.021,PI/2);
      board(side,0,3.498,0,.892,2.627,.131,p.ebony);
      hank(side,.062,3.795,.071,.804);
      jar(north,10.915,floorY,-60.416,.503,.624,0x596a62);
      put('rail',11.188,5.334,-60.943,1.781,.212,.232,p.wood,mat.oak);
      lamp(north,11.457,5.256,-60.943,4.497,.243,.339,0xd09a5e);
    }
  }


  function floorFrame(b,l,r,y,d,depth,posts){
    const u=(l+r)/2,w=r-l;
    b.lay('box',u,y-.121,d-depth/2,w,.242,depth,p.ebony,mat.plank);
    for(const [v,a,h,t,c]of [[-.325,-.243,.308,.32,p.wood],[-.181,-.039,.176,.127,p.teak],
      [-.067,-.024,.061,.137,lichen]])board(b,u,y+v,d+a,w,h,t,c);
    for(const x of posts){
      b.lay('box',x,y-.377,d-depth/2,.261,.29,depth-.024,p.wood,mat.oak);
      b.lay('plate',x,y-.34,d-.379,.37,.229,.869,p.teak,mat.ironwood);
      b.lay('plate',x,y-.344,d+.065,.281,.157,.045,p.iron,mat.iron);
    }
  }
  function gallery(b,posts,base,h,d,back,lights){
    const top=base+h;
    for(const [j,x]of posts.entries()){
      for(const depth of [d,back]){
        board(b,x,base+h/2,depth,.242,h,.256,p.wood,mat.ironwood);
        b.lay('plate',x,base+.159,depth,.313,.318,.316,ash,mat.ashlar);
      }
      board(b,x,top-.442,d-.055,.643,.194,.573,p.teak);
      b.lay('box',x,top-.365,(d+back)/2,.17,.185,d-back+.446,p.ebony,mat.ironwood);
      for(const s of sides){
        if(!j&&s<0||j===posts.length-1&&s>0)continue;
        brace(b,[x,top-1.312,d],[x+s*.917,top-.403,d],.153);
      }
      if(!j)continue;
      const l=posts[j-1],w=x-l,u=(x+l)/2;
      if(j%3!==0||b===north)rail(b,l+.107,x-.107,base,d,ceil(w/1.53),j%2);
      else{
        for(let i=0;i<2;i++)
          rope(b,t=>[l+t*w,base+.617-.349*i-.167*4*t*(1-t),d],11,.023);
      }
      if(lights.includes(j)){
        guishiWindow(work,b,u,base+h*.495,back+.009,w-.32,1.552,max(3,ceil(w/.782)),2,1);
        b.lay('box',u,base+h/2,back-.216,w,h,.256,p.ebony,mat.inkwood);
      }else if(j%2){
        b.lay('box',u,base+h/2,back-.163,w,h,.277,slate,mat.plaster);
        for(let k=1;k<7;k++)
          b.lay('box',l+k*w/7,base+h*.49,back+.024,.073,h*.89,.104,timber(),mat.oak);
      }else{
        for(const s of sides)
          brace(b,[u+s*w*.459,base+.094,back],[u-s*w*.459,top-.237,back],.156);
      }
    }
  }
  const spans=[1.965,3.794,7.925,10.384,11.741];
  floorFrame(north,1.401,12.141,main,-59.76,7.487,spans);
  gallery(north,spans,main,3.856,-60.421,-62.827,[1,3]);
  floorFrame(north,1.399,12.135,10.421,-59.924,7.394,spans);
  // A full-height opening in the upper frame leaves sky between the
  // upper tie and the cargo loft. The centre has no intermediate sill.
  const upper=[2.033,4.039,8.243,11.676];
  for(const [j,x]of upper.entries()){
    for(const z of [-61.039,-65.832]){
      put('box',x,13.512,z,.434,6.182,.452,ash,mat.ashlar);
      for(const v of [10.736,13.341,16.046])
        put('plate',x,v,z,.624,.261,.62,stone(),mat.ashlar);
      if(!j)continue;
      const left=upper[j-1];
      for(const s of sides){
        const x0=s<0?left:x;
        brace(north,[x0,14.515,z],[x0-s*min(1.151,(x-left)*.466),16.146,z],.277);
      }
      if(j===2)continue;
      board(north,(left+x)/2,13.568,z,x-left,.437,.37,p.ebony);
      for(let k=1;k<=5;k++)
        put('box',left+(x-left)*k/6,14.893,z,.095,2.52,.149,p.wood,mat.oak);
    }
    put('box',x,16.277,-63.492,.318,.369,6.947,p.ebony,mat.ironwood);
  }
  rail(north,2.117,11.567,10.421,-60.703,7,true);
  board(north,6.721,16.329,-61.026,9.979,.442,.456,p.wood);
  board(north,6.721,16.316,-65.856,9.971,.379,.422,p.wood);

  // The eastern sill changes level beside the top stair. Its piers bear
  // down on the pavement, including those supporting the raised floor.
  const E=east.lay,edge=guishiPlan.market.end+59.65;
  put('box',12.065,6.284,-60.072,.286,8.205,.913,ash,mat.ashlar);
  E('box',.16,6.186,-.523,.312,8.294,1.052,smoke,mat.ashlar);
  const posts=[.403,3.384,edge,9.678,12.949,16.673,20.18];
  const baseAt=i=>i<2?2.135:.134;
  E('box',edge/2,1.026,-2.841,edge,2.052,5.673,ash,mat.ashlar);
  for(const [l,r,y]of [[0,edge,2.135],[edge,20.593,.134]]){
    const n=ceil((r-l)/.742);
    // Let the dressed stone lap the timber landing above and the
    // slightly rotated paving below. The two sills meet at the riser.
    const lip=l===0?front-guishiPlan.terrace.right+.062:.047;
    E('box',(l+r)/2,y-.067,(lip-5.712)/2,r-l,.134,5.712+lip,smoke,mat.ashlar);
    for(let i=0;i<n;i++)
      E('plate',l+(i+.5)*(r-l)/n,y-.06,(lip-1.0095)/2,(r-l)/n-.006,.14,1.0095+lip,stone(),mat.ashlar);
  }
  E('box',10.324,6.298,-5.538,20.524,12.596,.432,smoke,mat.ashlar);
  for(const x of [.164,20.411]){
    E('box',x,6.316,-3.216,.308,12.632,4.937,ash,mat.ashlar);
    for(const d of [-.918,-3.363,-5.328])board(east,x,6.211,d,.303,12.421,.378,p.ebony);
  }
  for(const [i,x]of posts.entries()){
    const bottom=baseAt(i),h=main-bottom;
    if(i<=2){
      pier(east,x-.311,x+.311,bottom,4.386,-.269,.899);
      pier(east,x-.311,x+.311,4.386,6.263,-.269,.899);
    }else{
      board(east,x,bottom+h/2,-.471,.336,h,.341,p.wood,mat.ironwood);
      E('plate',x,bottom+.112,-.472,.578,.236,.563,stone(),mat.ashlar);
      E('plate',x,bottom+.309,-.47,.471,.173,.474,ash,mat.ashlar);
      for(const y of [.533,.667,2.895,5.583]){
        E('plate',x,bottom+y,-.472,.374,.076,.386,p.iron,mat.iron);
        E('pin',x,bottom+y,-.272,.047,.061,.047,bronze,mat.bronze,0,PI/2);
      }
      if(i<6)brace(east,[x,5.024,-.471],[x+1.178,6.169,-.471],.18);
      brace(east,[x,5.024,-.471],[x-1.178,6.169,-.471],.18);
    }
    board(east,x,bottom+h/2,-2.388,.274,h,.333,p.ebony);
    E('box',x,6.007,-2.894,.225,.261,5.44,p.wood,mat.oak);
    if(!i)continue;
    const left=posts[i-1],u=(x+left)/2,w=x-left,y=baseAt(i-1);
    if(i<=2){
      const l=left+.311,r=x-.311;
      for(const a of [l+.122,r-.122])pier(east,a-.122,a+.122,y,4.386,-.249,.997);
      vault(east,l,r,4.386,.917,6.281,-.179,.816,.244,11);
      E('box',u,4.219,-2.672,w,4.207,.357,p.wood,mat.ironwood);
      if(i===1){
        doors(east,u-.986,u+.986,y,-1.647,2.667);
        lattice(east,u,5.259,-1.714,2.293,.659,5,1,true);
        for(const s of sides)board(east,u+s*1.126,4.917,-1.931,.156,1.637,.563,p.ebony);
        jar(east,u-.615,y,-.789,.563,.793,0x714e3b);
      }else{
        lattice(east,u,3.948,-2.452,2.674,1.641,6,3,true);
        casework(east,u+.413,y,-1.247,1.209,.713,.817);
        jar(east,u+.278,y+.711,-1.163,.483,.609,0x624338,true);
        jar(east,u-.61,y,-1.103,.586,.828,p.celadon);
        lamp(east,u-.413,5.456,-1.423,4.432,.338,.497,0xce8947);
        board(east,u,5.468,-1.429,w,.198,.216,p.wood);
        for(const s of sides)
          E('box',u+s*(w/2-.138),5.41,-1.672,.152,.181,1.707,p.ebony,mat.oak);
      }
      continue;
    }
    // A taller open bay interrupts the lower clerestory. Its paired
    // struts support the winding drum over the stack of travelling cases.
    if(i===4){
      for(const s of sides)
        brace(east,[u+s*1.52,.294,-4.7],[u-s*1.44,5.926,-4.7],.197);
      lattice(east,u,3.326,-4.925,w-.212,2.114,6,3);
      for(const s of sides)board(east,u+s*1.443,3.067,-4.945,.169,5.884,.176);
      casework(east,u+.661,y,-1.521,1.118,.781,.791);
      casework(east,u+.726,y+.781,-1.578,.901,.553,.601);
      casework(east,u-.521,y,-2.696,1.197,.648,.879);
      jar(east,u+.154,y,-.696,.483,.717,0x734e39);
      continue;
    }
    const back=i===5?-1.626:-2.195;
    E('box',u,3.197,back-.37,w,6.184,.419,slate,mat.plaster);
    board(east,u,3.219,-1.433,w,.197,2.295,p.ebony);
    board(east,u,3.186,-.297,w,.167,.174,p.teak);
    if(i===5){
      doors(east,u-1.175,u+1.175,y,back+.102,2.397);
      for(const s of sides){
        board(east,u+s*1.448,1.647,back+.063,.422,3.014,.319,p.wood);
        jar(east,u+s*1.35,y,back+.616,.611,s>0?.81:.61,s>0?0x75634d:0x584638,s<0);
      }
      lattice(east,u,2.866,back,2.451,.51,6,1);
      lamp(east,u-1.199,3.166,-.736,2.442,.337,.446,0xe2a961);
      hank(east,x,1.941,-.286,1.23);
    }else{
      for(let k=1;k<=10;k++)
        E('stile',left+w*(k-.5)/10,1.642,back,w/10-.008,3.016,.134,timber(),mat.ironwood);
      for(const v of [.369,1.031,2.747])board(east,u,v,back+.096,w,.14,.132,p.wood);
      if(i===6){
        lattice(east,u,1.894,back+.118,2.488,1.262,5,2,true);
        casework(east,u-.529,y,-1.069,1.216,.759,.771);
        jar(east,u+.483,y,-1.059,.594,.909,0x776a57);
      }
    }
    guishiWindow(work,east,u,4.629,back-.065,w-.313,1.637,5,i===5?2:0,1);
    rail(east,left+.151,x-.151,3.312,-.489,3,true);
  }


  {
    const u=(posts[3]+posts[4])/2,d=-.868,y=4.979;
    board(east,u,5.846,d,3.588,.261,.344,p.wood);
    for(const s of sides){
      const x=u+s*.518;
      board(east,x,5.428,d,.137,1.121,.189,p.wood);
      brace(east,[x,y+.068,d],[x+.441*s,5.865,d],.108);
      E('plate',x,y,d,.166,.313,.294,p.iron,mat.iron);
    }
    E('gsAxle',u,y,d,.136,1.414,.136,p.wood,mat.ironwood,PI/2);
    E('gsAxle',u,y,d,.296,.776,.296,timber(),mat.plank,PI/2);
    for(const s of sides){
      E('gsAxle',u+s*.391,y,d,.551,.076,.551,p.ebony,mat.oak,PI/2);
      E('gsNorthEye',u+s*.396,y,d,.549,.541,.337,bronze,mat.bronze,PI/2);
    }
    rope(east,t=>[u-.319+.633*t,y+.158*sin(24*PI*t),d+.158*cos(24*PI*t)],156,.025);
    rope(east,t=>[u+.314+t*1.325,y-3.424*t-.24*sin(PI*t),d+.158+.452*t],19,.023);
    hank(east,posts[4],1.558,-.26,1.459);
  }
  floorFrame(east,.031,20.553,main,-.128,5.521,posts);
  gallery(east,posts,main,3.512,-1.067,-3.645,[2,5]);
  floorFrame(east,.046,20.542,10.077,-.673,5.027,posts);
  for(const [j,x]of posts.entries()){
    for(const d of [-1.135,-4.873]){
      E('box',x,11.419,d,.281,2.749,.264,p.wood,mat.oak);
      E('plate',x,12.611,d,.479,.173,.43,p.teak,mat.ironwood);
      if(!j)continue;
      const l=posts[j-1],w=x-l,u=(x+l)*.5;
      if(j%3===2){
        brace(east,[x,10.109,d],[l,12.598,d],.174);
        brace(east,[l,10.109,d],[x,12.598,d],.174);
      }else{
        E('box',u,11.46,d-.124,w,2.724,.144,p.ebony,mat.ironwood);
        for(let k=0;k<8;k++)
          E('box',l+w*(k+.5)/8,11.538,d,w/8-.027,2.276,.123,timber(),mat.oak);
      }
    }
    E('box',x,12.774,-2.671,.23,.369,5.863,p.wood,mat.oak);
  }
  for(const d of [-1.135,-4.873])board(east,10.245,12.811,d,19.878,.34,.381,p.wood);
  for(const [col,{xyz,uv,faces}]of cuts){
    const key='gsNorthStone'+col.toString(16);
    geo[key]=surfaceGeometry(xyz,uv,faces);
    put(key,0,0,0,1,1,1,col,mat.ashlar);
  }

  // The channels, stepped fascia and soffit use the same end stations.
  // A shorter tiled apron leaves the southern corner clear of the inn.
  function roof(b,name,l,r,front,y,depth,rise,lift,shed=false){
    const w=r-l,n=ceil(w/.352),cols=n*4,rows=shed?4:8,key='gsNorth'+name;
    const thickness=shed?.121:.168;
    function edge(q,t){
      const e=max(0,1-min(q,1-q)*w/2.134);
      const v=shed?t:1-abs(2*t-1);
      return [l+q*w,y+rise*v*(.379+.621*v**1.263)+lift*e**2.637*(1-.939*v)**2,
        front-t*depth];
    }
    function pt(i,j,bottom=false){
      const [x,h,d]=edge(i/cols,j/rows);
      const bulge=.017+.049*max(0,cos(tau*i/4))**.692;
      return [x,h+(bottom?-thickness:bulge),d];
    }
    const xyz=[],uv=[],faces=[];
    function strip(n,m,sample,reverse){
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const a=xyz.length/3,h=a-n-2;
        xyz.push(...sample(i,j));uv.push(i/4,j*depth/(rows*.343));
        if(!i||!j)continue;
        if(reverse)faces.push(h,a,a-n-1,h,a-1,a);
        else faces.push(h,a-n-1,a,h,a,a-1);
      }
    }
    strip(cols,rows,pt,false);
    strip(cols,rows,(i,j)=>pt(i,j,true),true);
    for(const end of [0,1]){
      strip(cols,1,(i,j)=>pt(i,end*rows,j),!end);
      strip(rows,1,(i,j)=>pt(end*cols,i,j),!!end);
    }
    geo[key]=surfaceGeometry(xyz,uv,faces);
    b.lay(key,0,0,0,1,1,1,slate,mat.glaze);
    for(const t of shed?[0]:[0,1]){
      for(let j=0;j<n;j++){
        const [u,,d]=edge((j+.5)/n,t),[x,a]=edge(j/n,t),[X,A]=edge((j+1)/n,t);
        const angle=Math.atan2(A-a,X-x);
        b.lay('rail',u,(a+A)*.5-thickness,d,hypot(X-x,A-a)+.006,.113,.124,
          j%5?p.ebony:p.wood,mat.ironwood,angle);
        if(t===0&&j)b.lay('pin',x,a-.047,d+.025,.123,.119,.123,smoke,mat.pottery,0,PI/2);
      }
    }
    if(!shed){
      // Short queen posts and raking pairs carry the lining back to
      // the cross ties. The two slopes meet over the same post head.
      const support=b===north?upper:posts;
      for(const x of support){
        const q=(x-l)/w;
        const under=t=>{
          const [a,v,z]=edge(q,t);
          return [a,v-thickness-.058,z];
        };
        for(let j=0;j<rows;j++)brace(b,under(j/rows),under((j+1)/rows),.163);
        for(const t of [.252,.5,.748]){
          const [,v,z]=under(t),tie=y-.265;
          b.lay('box',x,(tie+v)/2,z,.217,v-tie+.09,.23,p.ebony,mat.ironwood);
        }
      }
      board(b,(l+r)/2,y+rise+.064,front-depth/2,w,.202,.253,slate,mat.glaze);
      for(const s of sides)
        board(b,(l+r)/2+s*(w/2-.396),y+rise+.183,front-depth/2,.757,.156,.294,
          smoke,mat.pottery);
    }
  }
  roof(north,'VaultRoof',1.375,12.18,-59.721,16.531,7.83,1.998,.311);
  roof(east,'StoreRoof',.042,20.559,1.044,12.995,6.724,1.817,.359);
  roof(east,'Apron',.046,17.392,.937,6.476,2.091,.621,.188,true);
  for(const x of posts.slice(0,-1)){
    for(const s of sides){
      const u=x+s*.117;
      E('plate',u,6.274,.174,.178,.211,1.407,p.wood,mat.ironwood);
      E('plate',u,6.355,.763,.224,.149,.246,bronze,mat.bronze);
    }
    E('box',x,6.328,-.39,.457,.313,.714,p.ebony,mat.oak);
  }
}
