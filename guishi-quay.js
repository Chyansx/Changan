// The crane stands over a pair of longitudinal baulks. Stone shoes carry
// them below the wharf. The hauling edge is darker, interrupted by hardwood
// bollards, ring bolts, timber rubbing strakes and a narrow drain.
function guishiQuay(work){
  const {mat,put,beam,roundBeam,box,sides,line}=work;
  const bay=courtBay(work,0,0,0),p=guishiPaint,rand=guishiRandom(66783);
  const {sin,cos,PI}=Math,tau=2*PI;
  const {west:W,north:N,south:S}=guishiPlan.wharf,E=guishiPlan.rail[0][0];
  const timber=[p.teak,0x775341,0x795141,0x82604b,0x83533d];
  const pick=()=>timber[Math.floor(rand()*timber.length)];
  const width=E-W;
  box((W+E)/2,-.282,(N+S)/2,width,.216,S-N,p.ebony,mat.inkwood);
  const span=(S-N)/109;
  for(let j=0;j<109;j++){
    const z=N+(j+.5)*span;
    const seam=W+3.26+(j%3)*1.776+.22*rand();
    const ends=[W+.37,seam,seam+5.413,E];
    for(let i=1;i<ends.length;i++){
      const left=ends[i-1],right=ends[i],w=right-left;
      guishiTreads(work,bay,(left+right)*.5,0,z,w-.009,.181,span,rand,1,.118);
    }
    const isDrain=j%10===4||j%10===5;
    put('plate',W+.181,-.077,z,.363,.176,span-.007,isDrain?p.iron:pick(),isDrain?mat.iron:mat.ironwood);
    if(isDrain)for(let k=-1;k<=1;k++)box(W+.185,.007,z+k*.093,.248,.021,.054,p.soot,mat.inkwood);
  }
  for(const x of [W+.17,-26.581,-23.41,-20.3,-17.389,-14.507,E-.181])
    box(x,-.564,(N+S)*.5,.436,.411,S-N,p.wood,mat.ironwood);
  for(let i=0;i<9;i++){
    const z=N+.434+i*(S-N-.868)/8;
    put('rail',(W+E)*.5,-.901,z,width+.449,.46,.472,p.ebony,mat.oak);
    for(const x of [W+.383,-26.426,-20.381,-14.494]){
      box(x,-7.631,z,.611,13.254,.632,p.wood,mat.ironwood);
      put('plate',x,-1.249,z,.842,.535,.889,p.wood,mat.oak);
      for(const y of [-1.483,-3.62,-7.141])put('plate',x,y,z,.692,.132,.702,p.iron,mat.iron);
      if(i)beam(x,-1.15,z,x,-4.186,z-4.477,.261,p.ebony,mat.ironwood);
      if(x<W+1)beam(x,-3.229,z,x+2.291,-1.1,z,.245,p.teak,mat.ironwood);
    }
    for(const d of [-.118,.118])
      put('pin',W-.225,-.91,z+d,.09,.056,.09,p.copper,mat.copper,0,Math.PI*.5);
  }
  for(const y of [-1.439,-3.948,-4.247,-8.006]){
    box(W+.072,y,(N+S)*.5,.399,.239,S-N,p.wood,mat.oak);
    box((W+E)*.5,y,S-.236,width,.271,.398,p.wood,mat.oak);
  }

  // The winch carries its own guard line, from -7.665 to -.823.
  guishiFence(work,[W+.209,N+.109],[W+.209,-8.072],.879,.879,11,false,false,true);
  guishiFence(work,[W+.209,-.436],[W+.209,S-.312],.879,.879,2,false,false,true);
  guishiFence(work,[W+.669,S-.199],[E-.187,S-.199],.957,.957,9);
  guishiFence(work,[W+.524,N+.197],[E-.18,N+.197],.939,.939,9);
  guishiFence(work,[E+.254,N+.152],[-9.653,N+.152],.893,.893,1);
  // Long running ropes pass behind the vertical stanchions, with a loose
  // second line on the exposed side below knee height.
  for(const [a,b,n]of [[N+.109,-8.072,11],[-.436,S-.312,2]]){
    const l=(b-a)/n;
    for(let j=0;j<n;j++)
      line(t=>[W+.221,.471-.382*t*(1-t),a+l*(j+t)],8,.022,0x8c704e,mat.cord,'pin');
  }
  for(const [x,z,r,yaw]of [[-28.144,-10.751,.135,.134],[-28.477,-17.575,.136,.461],
      [-28.416,-24.497,.128,-.246],[-27.222,2.411,.149,.271]]){
    const {at,lay}=courtBay(work,x,z,yaw);
    lay('plate',0,.067,0,.61,.143,.59,p.ebony,mat.ironwood);
    lay('gsAxle',0,.381,0,2*r,.718,2*r,p.wood,mat.oak);
    for(const h of [.189,.638,.716])
      lay('gsAxle',0,h,0,2.26*r,.063,2.26*r,h===.716?p.copper:p.iron,mat.bronze);
    for(const u of sides)for(const d of sides)
      lay('pin',u*.226,.144,d*.222,.039,.037,.039,p.brass,mat.bronze);
    lay('gsAxle',0,.584,0,.091,.536,.091,p.iron,mat.iron,PI*.5);
    // Two turns and a crossed third, with a loose tail laid down on deck.
    const wrap=t=>[cos(t)*(r+.019),.325+.0068*t+.021*sin(t*.4),sin(t)*(r+.019)];
    line(t=>at(...wrap(t*tau*3)),72,.021,0x977448,mat.cord,'pin');
    const off=wrap(0);
    line(t=>at(off[0]+.435*t,.323-.303*(2*t-t*t),.311*t-.068*sin(t*PI)),13,.02,0x977448,mat.cord,'pin');
    line(t=>{
      const a=t*tau*2.675-PI/2,k=.172-.114*t;
      return at(r+.454+cos(a)*k,.019+.009*sin(2*tau*t),.483+sin(a)*k);
    },60,.019,0x977448,mat.cord,'pin');
  }

  // The covered rail marks the berth. Lanterns hang seaward, so the
  // gangway between the posts and the freight stacks stays clear.
  for(const [x,z,turn]of [[-28.772,-24.83,-.02],[-27.9,3.051,-1.53],[-16.109,3.066,-1.78]]){
    const {at,lay}=courtBay(work,x,z,turn);
    lay('plate',0,.129,0,.379,.258,.386,p.stone,mat.ashlar);
    lay('stile',0,1.996,0,.192,3.78,.197,p.wood,mat.ironwood);
    for(const h of [.318,.455,2.772,3.521,3.851])lay('plate',0,h,0,.224,.066,.226,p.iron,mat.bronze);
    lay('rail',-.378,3.621,0,1.736,.144,.172,p.wood,mat.ironwood);
    beam(...at(0,2.77,0),...at(-.722,3.578,0),.108,p.teak,mat.oak);
    for(const u of [-1.092,.381]){
      lay('plate',u,3.626,0,.063,.17,.184,p.copper,mat.copper);
      lay('pin',u,3.626,0,.047,.212,.047,p.brass,mat.bronze,0,PI/2);
    }
    guishiLantern(work,...at(-.968,2.824,0),.492,.727,.418,0xd78f52,true);
    lay('gsLoop',0,1.201,.131,.137,.137,.142,p.brass,mat.bronze);
    lay('pin',0,1.278,.101,.063,.122,.063,p.iron,mat.iron,0,PI/2);
  }

  const colours=[0x724a37,0x805642,0x805033,0x835c45];
  function chest(bay,u,y,d,w,h,l,i){
    const {lay}=bay;
    lay('box',u,y+h*.51,d,w-.075,h*.944,l-.061,p.ebony,mat.inkwood);
    for(let j=0;j<5;j++){
      const t=(j+.5)/5-.5;
      for(const s of sides){
        lay('plate',u,y+(.5+t)*h,d+s*(l*.5-.029),w-.032,h/5-.004,.063,colours[(i+j)%4],mat.oak);
        lay('plate',u+s*(w*.5-.022),y+(.5+t)*h,d,.054,h/5-.004,l-.037,colours[(i+2*j)%4],mat.oak);
      }
      lay('plate',u,y+h-.022,d+l*t,w-.01,.047,l/5-.003,colours[(i+3*j)%4],mat.oak);
    }
    for(const s of sides){
      for(const k of sides){
        const x=u+s*w*.452,z=d+k*l*.461;
        lay('stile',x,y+h*.5,z,.084,h,.082,p.teak,mat.ironwood);
        for(const t of [.079,.91]){
          lay('plate',x,y+h*t,z,.112,.066,.119,p.iron,mat.iron);
          lay('pin',x,y+h*t,z,.024,.145,.024,p.brass,mat.bronze,0,.5*PI);
        }
        lay('stile',u+.289*w*s,y+h*.5,d+.507*l*k,.067,h+.002,.027,p.iron,mat.iron);
      }
      lay('rail',u+s*.289*w,y+h,d,.064,.021,l+.029,p.iron,mat.iron);
    }
    lay('plate',u,y+h*.62,d+l*.5,.124,.223,.037,p.copper,mat.bronze);
    lay('gsLoop',u,y+h*.62,d+l*.5+.039,.091,.125,.11,p.iron,mat.iron);
  }
  // The stacks turn with the old roller marks, each course narrower.
  for(const [x,z,yaw,n]of [[-27.341,-22.294,1.752,2],[-18.934,-28.663,-.398,1],
      [-19.923,2.267,2.821,2],[-15.386,-6.122,-1.811,1]]){
    const local=courtBay(work,x,z,yaw);
    chest(local,-.494,0,.024,.947,.584,.752,0);
    chest(local,.536,0,-.077,.947,.584,.752,1);
    if(n===2)chest(local,-.051,.592,-.113,.864,.538,.627,3);
  }
}
