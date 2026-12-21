// The front sill is 2.5 mm higher than the counter. Seat the turned feet
// behind that lip and carry the two cloth drops on the projecting beam ends.
function guishiWicks(work){
  const {geo,mat,turned,roundBeam,surfaceGeometry,sides}=work,p=guishiPaint;
  const {cos,sin,PI}=Math,tau=2*PI;
  const yaw=-.12,{at,lay}=courtBay(work,-20.636,-29.997,yaw);
  const casting=courtCasting(work,'gsWicksFillet');
  const top=6.547,brass=0xaa7c4a,bronze=0x785036;
  for(let i=0;i<2;i++)
    lay('gsCounter'+(i+2),0,top-.0745,1.275+i*.267,3.975,.149,.265,p.wood,mat.plank);
  function turn(name,profile,n=28){
    turned('gsWicks'+name,profile,n);
    geo['gsWicks'+name].normalizeNormals();
  }

  // A deep spun foot returns inside the shade. The two beads at its rim
  // take the ends of the splints. A second turning forms the open smoke hood.
  turn('Foot',[[.066,0],[.096,0],[.102,.003],[.104,.011],[.101,.015],
    [.091,.017],[.099,.028],[.116,.035],[.121,.039],[.121,.046],
    [.115,.051],[.093,.051],[.088,.041],[.066,.022],[.066,0]]);
  turn('Hood',[[.089,-.007],[.111,-.007],[.12,-.004],[.123,.003],
    [.121,.011],[.114,.012],[.107,.01],[.087,.015],[.061,.026],
    [.043,.041],[.041,.054],[.045,.056],[.044,.062],[.029,.062],
    [.029,.038],[.053,.019],[.089,-.002],[.089,-.007]]);
  // The paper is stretched between ten steamed bamboo splints. Give it
  // a shallow hollow between splints and a slight set from the old hoops.
  const ribs=10;
  function paper(a,t,inside){
    const belly=sin(PI*t),r=.103+.083*belly**.73;
    const flute=.0051*(cos(ribs*a)-1)+.0018*sin(3*a+1.23*t);
    const radius=r+belly*flute-(inside?.0031:0);
    return [sin(a)*radius,.044+.266*t+.002*sin(a*4)*belly,cos(a)*radius];
  }
  {
    const xyz=[],uv=[],faces=[],cols=ribs*6,rows=16,band=rows*2+2;
    for(let j=0;j<band;j++){
      const inside=j>rows,t=(inside?band-1-j:j)/rows;
      for(let i=0;i<cols;i++){
        const a=j*cols+i,b=j*cols+(i+1)%cols;
        const next=((j+1)%band-j)*cols;
        xyz.push(...paper(tau*i/cols,t,inside));uv.push(i/cols,t);
        faces.push(a,b,a+next,b,b+next,a+next);
      }
    }
    geo.gsWicksMulberry=surfaceGeometry(xyz,uv,faces);
  }

  // Each pane has a rebate, a bevel on the front and an inner face.
  // The two flared ends meet the rings, leaving the central lights flat.
  const oct=PI/4;
  const stile=[[.102,.046],[.146,.092],[.149,.113],
    [.149,.237],[.146,.262],[.102,.308]];
  {
    const xyz=[],uv=[],faces=[];
    const form=[[.1,.046],[.139,.083],[.145,.097],[.145,.256],
      [.139,.269],[.1,.308],[.093,.307],[.132,.265],[.138,.254],
      [.138,.099],[.132,.087],[.093,.047]];
    for(let j=0;j<form.length;j++){
      const [r,y]=form[j],next=((j+1)%form.length-j)*4;
      for(const [i,t] of [.024,.066,.934,.976].entries()){
        const x=(t-.5)*2*r*sin(oct/2),z=r*cos(oct/2);
        const a=4*j+i,b=4*j+(i+1)%4;
        xyz.push(x,y,z+((i===1||i===2)&&j<6?.002:0));
        uv.push(t,(y-.046)/.262);
        if(i!==3)faces.push(a,b,a+next,b,b+next,a+next);
      }
    }
    const half=form.length/2;
    for(const i of [0,3])for(let j=0;j<half-1;j++){
      const a=4*j+i,b=4*(form.length-1-j)+i;
      if(i)faces.push(a,b,a+4,b,b-4,a+4);
      else faces.push(a,a+4,b,b,a+4,b-4);
    }
    geo.gsWicksLight=surfaceGeometry(xyz,uv,faces);
  }

  function lamp(u,d,w,h,angle,lean,color,faceted,lit){
    const [x,,z]=at(u,top,d);
    const bay=courtBay(work,x,z,yaw+angle);
    const point=(a,b,c)=>bay.at(a*w,top+b*h,c*w);
    const metal=faceted?bronze:p.ebony;
    bay.lay('gsWicksFoot',0,top,0,w,h,w,metal,mat.bronze);
    bay.lay('gsAxle',0,top+.018*h,0,.165*w,.024*h,.165*w,p.soot,mat.iron);
    bay.lay('gsWicksHood',0,top+.31*h,0,w,h,w,metal,mat.bronze);
    for(const [y,size] of [[.039,.241],[.314,.244]]){
      bay.lay('gsHoop',0,top+y*h,0,size*w,size*w,.208*h,brass,mat.bronze,0,PI/2);
    }
    if(faceted){
      for(let i=0;i<8;i++){
        const face=i*oct,a=face+oct*.5;
        const green=lit&&(i===1||i===5);
        work.put('gsWicksLight',x,top,z,w,h,w,green?0x537d71:color,
          lit?mat.glass:mat.crackle,yaw+angle+face);
        casting.leaf(stile.map(([r,y])=>[...point(r*sin(a),y,r*cos(a)),.007*w,.006*w]),
          bronze,mat.bronze,[],2);
      }
    }else{
      bay.lay('gsWicksMulberry',0,top,0,w,h,w,color,mat.paper);
      for(let i=0;i<ribs;i++){
        const line=Array.from({length:13},(_,j)=>[
          ...point(...paper(tau*i/ribs,j/12,false)),.0033*w,.003*w]);
        casting.leaf(line,0x875738,mat.bamboo,[],1);
      }
    }
    // Both ends of the bail pivot in the wide lip of the hood. One handle
    // leans towards the street, another folds back over a cold lantern.
    const handle=[[-.112,.001],[-.129,.042],[-.121,.097],[-.083,.134],
      [-.042,.149],[.042,.149],[.083,.134],[.121,.097],[.129,.042],[.112,.001]];
    const bent=(x,y)=>point(x,.314+y*cos(lean)*w/h,y*sin(lean));
    casting.leaf(handle.map(([a,b])=>[...bent(a,b),.0058*w,.0055*w]),
      brass,mat.bronze,[],3);
    for(const s of sides){
      bay.lay('bead',s*.119*w,top+.314*h,0,.028*w,.024*w,.024*w,p.brass,mat.bronze);
    }
    roundBeam(bent(-.044,.149),bent(.044,.149),.009*w,p.wood,mat.bamboo,'pole');
  }
  lamp(-1.486,1.462,1.045,.874,.213,.38,0xa44931,false,false);
  lamp(-.623,1.47,1.118,1.206,-.183,-.21,0xb8854e,true,true);
  lamp(-.192,1.532,.76,.648,-.324,.681,0xd3b78a,false,false);
  lamp(.668,1.496,.976,.878,.217,.59,0x568078,true,false);

  // Oiled bungs sit below the rolled lips. The side lugs join the
  // shoulders below a pair of tight hemp windings.
  turn('Flask',[[.033,0],[.067,0],[.071,.005],[.071,.013],[.064,.017],
    [.075,.026],[.098,.056],[.108,.102],[.11,.139],[.104,.167],
    [.089,.188],[.072,.2],[.05,.211],[.046,.224],[.046,.237],
    [.056,.24],[.058,.249],[.055,.255],[.037,.255],[.036,.218],
    [.043,.204],[.07,.188],[.089,.172],[.097,.142],[.095,.1],
    [.082,.065],[.059,.034],[.033,.026],[.033,0]]);
  function flask(u,d,w,h,color,kind){
    lay('gsWicksFlask',u,top,d,w,h,w,color,kind);
    lay('gsAxle',u,top+.018*h,d,.1*w,.019*h,.1*w,color,kind);
    lay('cap',u,top+.25*h,d,.093*w,.053*h,.093*w,p.teak,mat.oak);
    lay('pole',u,top+.277*h,d,.082*w,.014*h,.082*w,p.wood,mat.ironwood);
    for(const s of sides){
      lay('gsLoop',u+s*.093*w,top+.183*h,d,.064*w,.062*h,.125*w,color,kind);
      lay('gsLoop',u,top+(.224+s*.005)*h,d,.096*w,.096*w,.084*h,
        s<0?p.wood:p.elm,mat.cord,0,PI/2);
    }
  }
  flask(-1.105,1.53,.843,.827,0x829584,mat.crackle);
  flask(.154,1.416,1.255,1.077,0x89553a,mat.sienna);
  flask(1.256,1.45,1.438,1.272,0x54443b,mat.pottery);
  flask(1.568,1.532,.891,1.048,0x9ca994,mat.crackle);

  // The straps pass beside the heads of the old bronze pins. Fix the
  // spindle to these extensions so the sleeve clears the front fascia.
  const axle=6.38,depth=1.865;
  for(const [u,s] of [[-1.742,1],[-.624,-1]]){
    const x=u+s*.054;
    lay('plate',x,6.358,1.824,.038,.041,.134,p.iron,mat.iron);
    lay('plate',x,axle,depth,.041,.06,.053,bronze,mat.bronze);
    lay('pin',x,6.353,1.893,.018,.02,.018,brass,mat.bronze,0,PI/2);
    roundBeam(at(x-s*.041,axle,depth),at(x-s*.065,axle,depth),
      .022,brass,mat.bronze,'pole');
  }
  roundBeam(at(-1.749,axle,depth),at(-.617,axle,depth),.0141,p.teak,mat.bamboo,'pole');

  // Trace the front from the weighted hem, over the bamboo, then back
  // down to the seam. The cut edges close the gap between the two skins.
  function drop(key,x,width,length,phase,color){
    const cols=32,rows=16,end=rows+13,stride=cols+1;
    const xyz=[],uv=[],faces=[],layer=stride*(end+1);
    function cloth(u,j,side){
      const a=PI*u,edge=.0022*side;
      const X=x+width*u;
      if(j>=rows){
        const q=j-rows,t=PI*Math.min(10,q)/10,r=.016+edge;
        if(q<=10)return [X,axle+sin(t)*r,depth+r*cos(t)];
        const f=(q-10)/3,[bx,by,bz]=cloth(u,rows-3,-1);
        return [X+(bx-X)*f,axle+(by-axle)*f,
          depth-r+(bz-depth+.016-.0015)*f*f];
      }
      const v=1-j/rows;
      const tension=sin(PI*v/2);
      const ridge=sin(4.3*a+.67*v+phase)+.42*sin(8*a-v+phase);
      const bend=.018*ridge+.009*cos(2*a+.5*v)+.0023*sin(16*a+v);
      const hem=length+.014*sin(a)+.008*ridge+.011*cos(1.26*a+phase);
      return [X+v*v*(.013*cos(a+phase)+.009),axle-hem*v,
        depth+.016+edge+tension*(.013+bend)+.031*v*v*sin(a+.74)];
    }
    for(const side of sides)for(let j=0;j<=end;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,k=xyz.length/3;
      xyz.push(...cloth(u,j,side));uv.push(u,j/rows);
      if(i&&j){
        const a=k-stride-1,b=k-stride,c=k-1;
        if(side>0)faces.push(a,b,c,c,b,k);
        else faces.push(a,c,b,c,k,b);
      }
    }
    function edge(a,b){faces.push(a,b,b+layer,a,b+layer,a+layer)}
    for(let i=0;i<cols;i++){
      edge(i,i+1);edge(end*stride+i+1,end*stride+i);
    }
    for(let j=0;j<end;j++){
      edge((j+1)*stride,j*stride);edge(j*stride+cols,(j+1)*stride+cols);
    }
    geo[key]=surfaceGeometry(xyz,uv,faces);
    lay(key,0,0,0,1,1,1,color,mat.cloth);
    // Both lips of the rolled hem follow the actual cut. The spaced
    // running stitches pierce the cloth just above its reinforced edge.
    const point=(u,j)=>at(...cloth(u,j,1));
    for(const j of [0,.48]){
      const r=j?.0028:.0048;
      const seam=Array.from({length:cols+1},(_,i)=>[...point(i/cols,j),r,r]);
      casting.leaf(seam,j?0xbd8552:0x663628,mat.stitch,[],1);
    }
    for(const u of [0,1]){
      const line=Array.from({length:rows+1},(_,j)=>[...point(u,j),.0035,.0035]);
      casting.leaf(line,0x663628,mat.stitch,[],1);
    }
    for(const j of [1,rows-3])for(let i=0;i<cols;i+=2){
      roundBeam(point(i/cols,j),point((i+1)/cols,j),.0019,p.elm,mat.stitch,'pin');
    }
  }
  drop('gsWicksSienna',-1.64,.512,.286,.21,0x99492f);
  drop('gsWicksOchre',-1.095,.374,.219,1.71,0xab6336);
  casting.finish();
}
