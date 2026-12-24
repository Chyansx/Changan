// All stations below are relative to the centre of the existing gate.
// Register the millimetre-scale fittings with the same world-space cells
// as the piers. Only the silhouettes remain in memory across the city.
function mingdeSector(shape,x,z){
  if(Math.abs(x)>32)return Math.sign(x)*(Math.abs(x)>83?3:2);
  if(z>CHANGAN.southGate+19)return x<0?4:5;
  return Math.abs(x)<6?0:Math.sign(x);
}

function buildMingde(work){
  const {sides,put,box,beam,patch,wood,stone,brass}=work;
  const gate=CHANGAN.southGate;
  work.origin.z=gate;
  const near=(x,z,draw)=>work.near(x,z+gate,d=>{
    d.origin.z=gate;
    draw(d);
  });
  const red=0x823a2b,wine=0x542327,dark=0x33212a,jade=0x2d4e4b,
    bronze=0x966039,gold=0xcd9752,iron=0x353339,slate=0x4a5160,
    ash=0x77787c,lime=0xaba090,roof=0x223341;
  const kit={...work,near,red,wine,dark,jade,bronze,gold,iron,slate,ash,lime,roof};
  const {PI,sin,cos,abs}=Math;

  // A battered revetment. Separate face normals at the four arrises
  // keep the coursing square and the side facing the moat in shade.
  for(const [name,batter] of [['mingdeScarp',.118],['mingdeDais',.213]]){
    const edges=[[-1,1],[1,1],[1,-1],[-1,-1],[-1,1]];
    patch(name,7,1,(u,t)=>{
      const i=Math.round(u*7),[x,z]=edges[Math.floor((i+1)/2)];
      return [.5*x*(1-batter*t),t,.5*z*(1-batter*t),i%2,t];
    });
  }
  // One cut length per hanging. Tension at the head and different hem
  // weights leave the two tails slightly out of phase in the sea breeze.
  for(const [i,name] of ['mingdeSash','mingdeTail','mingdeSwag'].entries()){
    patch(name,20,i===2?10:27,(u,v)=>{
      const a=2*u-1,t=1-v;
      if(i===2){
        const arch=sin(u*PI),weight=(.44+.56*t);
        return [u-.5,-.58*arch*weight-.125*t+.014*sin(19*u)*t,
          .347*arch+.12*sin(15*u+4*t)*sin(t*PI)+.084*cos(34*t-2*u),u,v];
      }
      const angle=i?1:-1,fold=.77*sin(u*13.1-.86*t)+.46*sin(u*24+1.3*t)+.205*cos(u*38.2+4*t);
      const lift=t*t*(.095-.118*(1-abs(a))+.025*fold+.012*a);
      return [.5*a*(.97+.072*t)+angle*(.276*t*t+.056*sin(5*t)*t),-t+.48*lift,
        1.57*t*t+.29*sin(7.4*t)*t+(.193+.371*t)*fold,u,v];
    });
  }

  // A tongued ridge and its four hips use the same parametric section as
  // the city's tiled roof. The drip rails bend up with the actual eave.
  function eaves(x,y,z,w,d,h,rank=0){
    const k=Math.min(1.38,w/25),e=.32*h;
    put('roof',x,y,z,w,h,d,rank===2?0x202e39:roof,3);
    box(x,y-.27*k,z,w*.858,.574*k,d*.826,dark,wood);
    box(x,y-.561*k,z,w*.822,.211*k,d*.781,wine,wood);
    box(x,y+h+.076*k,z,w*.602,.442*k,.589*k,iron,stone);
    box(x,y+h+.324*k,z,w*.615,.097*k,.285*k,bronze,brass);
    function corner(s,f,t,r=0){
      return [x+s*w*(.29+.21*t),y+h*(1-t)**2+e*t**3+r,z+d*.5*f*t];
    }
    function lip(side,u,r){
      const [a,b]=[[u,1],[1,-u],[-u,-1],[-1,u]][side];
      return [x+w*.5*a,y+e*abs(u)**5+r*k,z+d*.5*b];
    }
    for(const s of sides){
      beam(x+s*w*.288,y+h+.161*k,z,x+s*(w*.314+.34*k),y+h+.921*k,z,.344*k,bronze,brass);
      if(rank){
        put('finBlade',x+s*w*.297,y+h+.212*k,z,.884*k,1.827*k,1.524*k,bronze,brass,s*PI*.5);
        put('bead',x+s*w*.303,y+h+.279*k,z,.924*k,.945*k,.552*k,jade,brass);
      }
      for(const f of sides){
        let last=corner(s,f,0,.097*k);
        const count=rank?5:3;
        for(let i=1;i<=count;i++){
          const next=corner(s,f,i/count,.097*k);
          beam(...last,...next,.219*k,rank?bronze:slate,rank?brass:stone);
          last=next;
        }
        if(rank)beam(...last,x+s*(w*.5+.524*k),y+e+.765*k,z+f*(d*.5+.522*k),.19*k,gold,brass);
      }
    }
    const steps=rank?[-1,-.9,-.8,-.6,0,.6,.8,.9,1]:[-1,-.79,-.55,.55,.79,1];
    for(let f=0;f<4;f++){
      for(let i=1;i<steps.length;i++){
        beam(...lip(f,steps[i-1],-.148),...lip(f,steps[i],-.148),.35*k,wine,wood);
      }
    }
    if(!rank)return;
    near(x,z,drawing=>{
      const {beam,put}=drawing;
      for(let f=0;f<4;f++){
        for(let i=1;i<steps.length;i++){
          beam(...lip(f,steps[i-1],-.32),...lip(f,steps[i],-.32),.124*k,bronze,brass);
        }
        const length=f%2?d:w;
        const n=Math.ceil(length/.513);
        for(let i=0;i<n;i++){
          const u=2*(i+.5)/n-1,a=f*PI*.5,pt=lip(f,u,-.021);
          const low=lip(f,u,-.447);
          const dir=[sin(a),cos(a)],r=length/n;
          put('pole',pt[0]+.017*dir[0],pt[1],pt[2]+.017*dir[1],
            .54*r,.255*k,.54*r,0x414751,stone,a,0,PI/2);
          put('box',low[0]-.73*k*dir[0],low[1],low[2]-.73*k*dir[1],
            .498*r,.231*k,1.357*k,i%2?red:wine,wood,a,0,.078);
          if(abs(u)<.78||!rank)continue;
          const p=lip(f,u,-.51);
          beam(p[0]-.19*dir[0],p[1],p[2]-.19*dir[1],
            x+.793*(p[0]-x),y-.601*k,z+.793*(p[2]-z),.181*k,wine,wood);
        }
      }
      for(const s of sides)for(const f of sides){
        const a=Math.atan2(s,f);
        for(let i=0;i<5;i++){
          const t=.748+i*.046;
          const [X,H,Z]=corner(s,f,t,.156*k);
          put('socket',X,H+.177*k,Z,.376*k,.668*k,.424*k,bronze,brass,a);
          put('finBlade',X,H+.287*k,Z,.337*k,(.55+i*.061)*k,.44*k,gold,brass,a);
        }
      }
    });
  }

  // The bottom block stands on the post cap. Each higher pair of arms
  // steps farther out to carry the purlin, with open space between them.
  function bracket(d,x,y,z,k,a=0){
    const {box,beam,put}=d;
    const at=(u,v,w)=>[x+k*(u*cos(a)+w*sin(a)),y+k*v,z+k*(w*cos(a)-u*sin(a))];
    const bar=(u,v,l,w,h,b,c,m=wood)=>box(...at(u,v,l),w*k,h*k,b*k,c,m,a);
    bar(0,.109,.01,.712,.298,.79,red);
    bar(0,.361,.271,1.842,.244,.414,wine);
    for(const s of sides){
      bar(.682*s,.579,.268,.413,.202,.505,bronze,brass);
      bar(.682*s,.778,.561,.231,.232,1.421,red);
      bar(.682*s,.998,1.059,.382,.22,.372,jade);
      beam(...at(.505*s,.467,.167),...at(1.138*s,1.111,.77),.186*k,red,wood);
    }
    bar(0,.768,.99,.438,.31,1.844,wine);
    bar(0,1.166,1.147,2.717,.263,.369,red);
    bar(0,1.434,1.599,.597,.376,.811,red);
    put('filet',...at(0,.761,1.927),.31*k,.23*k,.091*k,gold,brass,a);
    beam(...at(0,.104,.032),...at(0,1.517,2.197),.271*k,red,wood);
  }

  // Closed paper shades with a separate cap, suspended body and tassel.
  function lantern(x,y,z,r,drop,tint=0xffc475){
    put('shaft',x,y,z,r,1.38*r,r,tint,5);
    if(drop>.03)box(x,y+.683*r+drop/2,z,.05*r,drop,.05*r,bronze,brass);
    if(r>.77)work.halo(x,y,z,3.74*r,0xba5520);
    near(x,z,d=>{
      for(const s of sides){
        d.put('collar',x,y+.687*s*r,z,r*.928,.128*r,.928*r,dark,wood);
        d.put('pole',x,y+.628*s*r,z,1.009*r,.036*r,1.009*r,bronze,brass);
      }
      d.put('octRoof',x,y+.821*r,z,1.183*r,.216*r,1.183*r,jade,brass);
      d.put('bead',x,y-.838*r,z,.187*r,.237*r,.187*r,gold,brass);
      d.put('skirt',x,y-1.147*r,z,.143*r,.47*r,.143*r,red,41);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        d.box(x+.497*r*sin(a),y,z+.497*r*cos(a),.021*r,1.298*r,.023*r,
          i%2?bronze:wine,wood,a);
      }
    });
  }

  Object.assign(kit,{lantern,eaves,bracket});
  mingdeWalls(kit);
  mingdePortal(kit);
  mingdeBridge(kit);
  mingdeWharf(kit);
  mingdePassage(kit);
}
