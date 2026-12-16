// The long axis of each writing surface is local X. Local +Z points into
// the hall, so both seats face their own desk with the same joinery.
function jingweiSides(work){
  const {T,geo,mat,put,sides,patch,surfaceGeometry,roundBeam}=work;
  const {sin,cos,hypot,PI}=Math;
  const p=jingweiPlan,floor=p.sideLevel+.013,top=p.sideTop-floor;
  const timber=mat.lacquer,red=0x66332b,brown=0x4c2724,umber=0x331e20;
  const ebony=0x292126,iron=0x3e3736,brass=0x9e7447,oldGold=0xb88c55;

  // Horizontal sections of a solid. The lips roll over to vertical sides,
  // while the two caps have flat normals and planar UVs right out to the edge.
  function slab(name,w,d,r,profile,steps=2){
    const xyz=[],uv=[],faces=[],count=4*(steps+1);
    function ring(y,inset){
      const offset=xyz.length/3,rad=Math.max(.002,r-inset);
      for(let j=0;j<4;j++)for(let i=0;i<=steps;i++){
        const a=(j+i/steps)*PI/2;
        const x=(j===0||j===3?1:-1)*(w/2-inset-rad)+rad*cos(a);
        const z=(j<2?1:-1)*(d/2-inset-rad)+rad*sin(a);
        xyz.push(x,y,z);
        uv.push(x/(w-2*inset)+.5,z/(d-2*inset)+.5);
      }
      return offset;
    }
    for(const row of profile){
      const base=ring(...row);
      if(!base)continue;
      for(let i=0;i<count;i++){
        const a=base+i,b=base+(i+1)%count;
        faces.push(a-count,a,b,b,b-count,a-count);
      }
    }
    for(const side of sides){
      const row=side<0?profile[0]:profile.at(-1),start=ring(...row),centre=start+count;
      xyz.push(0,row[0],0);uv.push(.5,.5);
      for(let i=0;i<count;i++){
        const a=start+i,b=start+(i+1)%count;
        if(side>0)faces.push(centre,b,a);
        else faces.push(centre,a,b);
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,faces);
  }

  slab('jwScribeRug',4.864,3.346,.046,[[0,.005],[.006,0],[.011,.002],[.013,.009]]);
  slab('jwScribeTop',3.211,1.343,.029,[
    [-.098,.041],[-.086,.026],[-.079,.024],[-.073,.024],[-.063,.008],
    [-.052,0],[-.013,0],[-.004,.003],[0,.011]
  ],3);
  slab('jwScribeLeg',.135,.13,.014,[
    [.041,.016],[.071,.009],[.092,.009],[.121,.015],[.192,.013],
    [.531,.004],[.564,0],[.682,0]
  ],1);
  slab('jwScribeSeat',.708,.627,.067,[[.379,.021],[.389,.006],[.4,0],[.43,0],[.441,.012]],3);
  slab('jwScribeCushion',.614,.537,.094,[
    [.44,.028],[.449,.008],[.462,0],[.476,.004],[.49,.029],[.497,.092]
  ],4);

  // The cut on the lower edge of the apron leaves wood at the leg joints
  // and a shallow arch over the sitter's knees.
  function apron(name,span){
    const a=span/2,q=new T.Shape();
    q.moveTo(-a,0);q.lineTo(a,0);q.lineTo(a,-.213);
    for(const s of [1,-1]){
      const x=u=>s*(a-u);
      if(s>0){
        q.lineTo(x(.037),-.213);
        q.bezierCurveTo(x(.05),-.151,x(.126),-.17,x(.136),-.124);
        q.quadraticCurveTo(x(.198),-.127,x(.21),-.101);
        q.lineTo(x(.278),-.101);q.lineTo(x(.308),-.08);
        q.quadraticCurveTo(0,-.045,-x(.308),-.08);
      }else{
        q.lineTo(x(.278),-.101);q.lineTo(x(.21),-.101);
        q.quadraticCurveTo(x(.198),-.127,x(.136),-.124);
        q.bezierCurveTo(x(.126),-.17,x(.05),-.151,x(.037),-.213);
        q.lineTo(-a,-.213);
      }
    }
    q.closePath();
    geo[name]=new T.ExtrudeGeometry(q,{depth:.052,curveSegments:5,
      bevelSize:.005,bevelThickness:.006,bevelSegments:1}).translate(0,0,-.026);
  }
  apron('jwScribeFront',2.621);
  apron('jwScribeEnd',.963);

  function desk({lay},end){
    lay('jwScribeTop',0,top,0,1,1,1,red,timber);
    lay('rail',0,top-.11,0,3.046,.031,1.206,umber,timber);
    lay('rail',0,top-.135,0,3.083,.024,1.242,brown,timber);
    for(const s of sides){
      lay('jwScribeFront',0,top-.144,s*.534,1,1,1,brown,timber);
      end.lay('jwScribeEnd',0,top-.144,s*1.364,1,1,1,brown,timber);
      lay('rail',0,top-.11,s*.604,3.045,.007,.008,brass,mat.gilt);
      lay('box',s*1.524,top-.11,0,.008,.007,1.208,brass,mat.gilt);
      end.lay('rail',0,.165,s*1.364,1.002,.073,.074,brown,timber);
      for(const t of sides){
        const x=s*1.364,z=t*.534;
        lay('jwScribeLeg',x,0,z,1,1,1,umber,timber);
        lay('plate',x,.031,z,.121,.062,.119,iron,mat.steel);
        lay('plate',x,.065,z,.123,.012,.121,brass,mat.gilt);
        lay('plate',x,.543,z,.14,.026,.135,brown,timber);
        // Dark shoulders and proud end grain at both through mortises.
        for(const y of [.165,.614]){
          const dz=t*(y<.2?.055:.065);
          lay('plate',x,y,z+dz,.066,.049,.01,ebony,timber);
          lay('plate',x,y,z+dz+t*.005,.054,.037,.009,red,timber);
        }
        lay('plate',x+s*.067,.609,z,.012,.055,.064,ebony,timber);
        lay('plate',x+s*.074,.609,z,.01,.042,.049,red,timber);
        lay('pin',x+s*.08,.609,z,.013,.012,.013,brass,mat.gilt,PI/2);
      }
    }
    lay('rail',0,.161,.534,2.658,.06,.062,umber,timber);
  }

  // A continuous bent rail dips from the crest to the hand rests. The
  // balusters finish at points on the same centreline as the bent wood.
  function bow(a,r=0){
    return [(.336+r)*sin(a),.91-.158*(1-cos(a))+.027*(a/2.02)**6,-(.296+r)*cos(a)];
  }
  patch('jwScribeBow',10,32,(u,v)=>{
    const a=2.02*(2*v-1),b=2*PI*u;
    const [x,y,z]=bow(a,.033*cos(b));
    return [x,y-(.031+.008*cos(a))*sin(b),z,u,v];
  },false);
  function splat(u,v){
    const w=.063+.043*(2*v-1)**2,d=.024-.006*sin(PI*v);
    return [w*cos(u*PI*2),.427+.483*v,-.291+.043*sin(PI*v)+d*sin(u*PI*2),u,v];
  }
  patch('jwScribeSplat',12,12,splat,false);

  function chair({lay,at}){
    lay('jwScribeSeat',0,0,0,1,1,1,brown,timber);
    lay('jwScribeCushion',0,0,0,1,1,1,0x743c39,mat.felt);
    lay('jwScribeBow',0,0,0,1,1,1,red,timber);
    lay('jwScribeSplat',0,0,0,1,1,1,umber,timber);
    for(const s of sides){
      const x=s*.237,z=s*.21;
      lay('rail',0,.354,z,.49,.068,.046,brown,timber);
      lay('rail',0,s>0?.123:.161,z,.492,.043,.045,umber,timber);
      lay('plate',x,.352,0,.049,.071,.427,brown,timber);
      lay('plate',x,.145,0,.041,.039,.427,umber,timber);
      for(const t of sides){
        lay('stile',x,.21,t*.21,.062,.386,.062,umber,timber);
        lay('plate',x,.018,t*.21,.069,.036,.069,iron,mat.steel);
      }
      for(const a of [.785,1.34,1.87]){
        const [u,y,v]=bow(s*a),r=a===1.34?.015:.024;
        const lower=at(u*.947,.425,v*.95),upper=at(u,y,v);
        roundBeam(lower,upper,r,brown,timber,'pole');
        roundBeam(at(u*.947,.439,v*.95),at(u*.953,.469,v*.956),r+.004,brass,mat.gilt,'pole');
      }
      lay('bead',...bow(s*2.02),.073,.065,.073,red,timber);
      // A pair of narrow brass fillets follows the waist of the splat.
      work.line(t=>at(...splat(.25+s*.093,.038+.906*t)),10,.0045,brass,mat.gilt,'pin');
    }
  }

  // One pierced frieze per leaf keeps the diamond joints continuous, with
  // a bevel on the reveal as well as on both faces of the open work.
  function fret(name,pitch,count){
    const q=new T.Shape(),left=-pitch*count/2;
    q.moveTo(left,-.019);
    for(const s of sides){
      for(let j=0;j<count;j++){
        const u=-s*(left+(j+.5)*pitch);
        q.lineTo(u,s*.117);q.lineTo(u-s*pitch/2,s*.019);
      }
      q.lineTo(s*left,-s*.019);
    }
    q.closePath();
    for(let i=0;i<count;i++){
      const u=left+(i+.5)*pitch,w=pitch/2-.022,hole=new T.Path();
      hole.moveTo(u,-.078);hole.lineTo(u+w,0);hole.lineTo(u,.078);
      hole.lineTo(u-w,0);hole.closePath();q.holes.push(hole);
    }
    geo[name]=new T.ExtrudeGeometry(q,{depth:.021,bevelSize:.002,
      bevelThickness:.002,bevelSegments:1}).translate(0,0,-.0105);
  }

  // A pair of shallow returns brings the end leaves in from the window.
  // The posts sit on transverse shoes at the actual folds between leaves.
  const hinges=[[10.789,-2.214],[11.39,-1.564],[11.39,-.676],[11.166,.049]];
  function screen(hand,z){
    for(let i=0;i<hinges.length;i++){
      const [x,v]=hinges[i];
      const {lay}=station(hand*x,z+v,-hand*PI/2);
      lay('plate',0,.036,0,.136,.072,.428,ebony,timber);
      lay('plate',0,.089,0,.112,.049,.245,brown,timber);
      lay('stile',0,.931,0,.079,1.702,.079,ebony,timber);
      lay('plate',0,1.784,0,.084,.052,.084,iron,mat.steel);
      for(const h of [.139,1.707]){
        lay('plate',0,h,0,.086,.049,.086,brass,mat.gilt);
        lay('pin',0,h,.044,.019,.012,.019,oldGold,mat.gilt,0,PI/2);
      }
      if(!i)continue;
      const [a,b]=hinges[i-1],run=hypot(x-a,v-b),angle=Math.atan2(-hand*(v-b),x-a);
      const leaf=station(hand*(x+a)/2,z+(v+b)/2,angle);
      const rail=(h,height,depth,col)=>leaf.lay('rail',0,h,0,run-.037,height,depth,col,timber);
      rail(.225,.135,.056,umber);
      rail(1.47,.061,.052,ebony);
      rail(1.751,.098,.068,ebony);
      for(const h of [.256,1.733]){
        leaf.lay('box',0,h,h<1?.028:.034,run-.064,.009,.009,brass,mat.gilt);
      }

      // Sunlight passes through the long slots and the open lozenges.
      // No translucent backing or luminous paint is needed.
      const count=run>.8?5:4,pitch=(run-.078)/count;
      const name='jwScribeFret'+i;
      if(!geo[name])fret(name,pitch,count);
      leaf.lay(name,0,1.601,0,1,1,1,umber,timber);
      for(let j=0;j<count;j++){
        const u=(j+.5-count/2)*pitch;
        leaf.lay('stile',u,.862,0,pitch*.714,1.184,.032,j%2?brown:0x60332b,timber);
        leaf.lay('stile',u-.316*pitch,.863,.016,.009,1.173,.008,brass,mat.gilt);
        leaf.lay('plate',u,.316,.016,.046,.048,.013,iron,mat.steel,PI/4);
      }
    }
  }

  function station(x,z,yaw){
    const bay=courtBay(work,x,z,yaw);
    return {
      lay:(shape,u,y,d,...rest)=>bay.lay(shape,u,floor+y,d,...rest),
      at:(u,y,d)=>bay.at(u,floor+y,d)
    };
  }
  for(const [x,z] of p.sideDesks){
    const hand=Math.sign(x),yaw=-hand*PI/2;
    put('jwScribeRug',hand*10.15,p.sideLevel,z,1,1,1,0x74313c,mat.rug,yaw);
    desk(station(x,z,yaw),station(x,z,yaw+PI/2));
    chair(station(hand*10.501,z,yaw));
    screen(hand,z);
  }
}
