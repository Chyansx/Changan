// The sleeve, selvages and lower turn-back are part of the same sheet. The
// embroidery follows the face UVs around the folds, including on the reverse.
function chongmingDamask(work){
  const {mat,put,patch,turned,line,roundBeam,sides}=work;
  const {sin,cos,PI,round,min,max,hypot,acosh,asinh,sqrt}=Math;
  const steel=0x394053,brass=0xae7940,gold=0xdab272,ink=0x192344;
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

  // Three extra columns on each side turn a narrow allowance behind the face.
  const inset=[0,-.006,-.007,-.001],back=[0,.0035,.01,.015];
  function selvage(s,count,width){
    const i=round(s*(count+6))-3,k=max(0,-i,i-count);
    const u=max(0,min(1,i/count)),offset=(1-2*u)*inset[k];
    return {u,offset,returnDepth:back[k],tex:u+(1-2*u)*back[k]/width};
  }

  turned('gateSatinFerrule',[[.033,0],[.049,.009],[.05,.028],[.042,.038],
    [.045,.095],[.059,.107],[.057,.124],[.039,.135],[.011,.155]],14);
  function banner(id,x,bottom,z,w,ceiling,yaw,cut,setback,phase,colour=id%2?0x1d2d50:ink){
    const key='gateSatinFlag'+id,h=ceiling-bottom-.126,r=.048;
    const cols=30,rows=42,c=cos(yaw),s=sin(yaw);
    if(!work.geo[key])patch(key,cols+6,rows+14,(f,t)=>{
      const {u,offset,returnDepth,tex}=selvage(f,cols,w);
      const j=round(t*(rows+14))-3,v=max(0,min(1,j/rows));
      const q=2*u-1,free=ease((h*(1-v)-.18)/1.16);
      const drift=sin(PI*v)*free,depth=setback*ease(v);
      const X=(u-.5)*w+offset+.022*drift*cos(4*v+phase)-s*depth;
      let Y=h*v+(1-v)**3*(cut*q+.036*q*q+.017*sin(PI*3*q+phase)*q);
      // Long ridges carry most of the weight. Smaller creases die out at
      // the stitch line beneath the rod and open slightly at the free edge.
      const a=PI*q+.29*sin(4.1*v+phase)*q+.28*drift;
      const ridge=.047*sin(1.49*a+phase)+.017*sin(3.76*a-.57*v+phase);
      const crease=.009*cos(6.54*a+1.41*v+phase)+.024*q*q;
      let Z=c*depth+free*w*(ridge+crease)+.055*drift*sin(4*v+phase)-returnDepth;
      // Measure the embroidery in cloth widths. Narrow and tall standards
      // share the same proportions at the bottom without stretching the bud.
      let length=h*v;
      if(j<0){
        // Flatten the corner where the turned edges meet.
        Y+=(u===0||u===1)?.004*j:inset[-j];
        Z-=back[-j];
        length=back[-j];
      }else if(j>rows){
        // Wrap over the spindle, then draw the stitch back to the sheet.
        const row=j-rows,angle=min(8,row)*PI/8;
        const drop=[0,.074,.166,.236][max(0,row-8)];
        Y+=(r-returnDepth)*sin(angle)-drop;
        Z=c*depth-r+(r-returnDepth)*cos(angle);
        // Leave space for both selvages in the turned sleeve.
        if(row>8)Z+=(.059+.031*ease(min(u,1-u)*8))*ease(drop/.236);
        length=h+r*angle+drop;
      }
      return [X,Y,Z,tex,length/w];
    });
    put(key,x,bottom,z,1,1,1,colour,mat.silkHall,yaw);

    const at=(u,dy=0)=>[x+c*u-s*r,bottom+h+dy,z+setback-s*u-c*r];
    const edge=w*.5;
    roundBeam(at(-edge-.115),at(edge+.115),.032,steel,mat.steel,'pole');
    for(const side of sides){
      const pin=side*(edge+.071);
      put('gateSatinFerrule',...at(side*(edge+.003)),1,1,1,brass,mat.gilt,yaw,-side*PI/2);
      put('stile',...at(pin,.079),.069,.169,.087,steel,mat.steel,yaw);
      put('plate',...at(pin,.125),.134,.042,.162,brass,mat.gilt,yaw);
      put('bead',...at(side*(edge+.154)),.042,.056,.056,gold,mat.gilt,yaw);
    }
  }
  // The rods sit over the supported part of each beam. The drops end in
  // slightly different bias cuts, with the taller pair framing the lanterns.
  banner(0,-8.84,10.15,42.18,1.051,17.78,.785,.302,-.083,.54);
  banner(1,8.71,10.22,42.18,1.056,17.78,-.551,-.232,-.067,1.89);
  banner(2,-10.69,10.39,48.1,1.214,15.864,-.139,-.079,.172,2.72);
  banner(3,-12.65,7.835,48.1,1.495,15.864,.224,-.141,.018,.26);
  banner(4,13.23,8.686,48.6,1.313,15.864,.67,.247,-.223,1.28);
  for(const z of [62.58,71.46])for(const side of sides){
    banner(side<0?5:6,11.85*side,9.98,z,1.36,15.864,-side*.346,-side*.095,0,1.12+side*.83);
  }
  // The blue pair hang from the opposing rear lintels of the skylight.
  banner(7,-17.841,20.651,-9.618,1.821,39.061,.636,-.051,-.036,.933,0x366792);
  banner(8,16.741,19.453,-12.536,1.846,39.061,-.678,.073,.064,1.675,0x436e9b);

  // Solve the two branches of a hanging chain for the given low point.
  // Signed arc length gives even cloth spacing on both the bend and the rise.
  function chain(span,left,right){
    let lo=0,hi=span*span/min(left,right);
    for(let i=0;i<32;i++){
      const a=(lo+hi)/2;
      if(a*(acosh(1+left/a)+acosh(1+right/a))<span)lo=a;
      else hi=a;
    }
    const a=hi,start=sqrt(left*(2*a+left)),end=sqrt(right*(2*a+right));
    const length=start+end,run=a*asinh(start/a);
    return v=>{
      const b=v*length-start,d=hypot(a,b);
      return {x:run+a*asinh(b/a),rise:d-a,dx:a/d,dy:b/d,arc:v*length,distance:length*min(v,1-v)};
    };
  }

  // A cinched bronze socket holds the gathered end. Its axis follows the
  // local cloth tangent, with a short pin to the column or the beam above.
  turned('gateSatinSocket',[[.008,-.5],[.451,-.5],[.5,-.432],[.5,-.336],
    [.418,-.284],[.408,.284],[.5,.336],[.5,.432],[.451,.5],[.008,.5]],16);
  function fasten(x,y,z,dir,{dx,dy},size,upper){
    const roll=-Math.atan2(dir*dx,dy);
    const w=.186*size,d=.292*size,h=.168*size;
    put('gateSatinSocket',x,y,z,w,h,d,steel,mat.steel,0,roll);
    const anchor=upper?[x,y+.195,z]:[x-.283*dir,y,z];
    roundBeam([x,y,z],anchor,.044*size,brass,mat.gilt,'pole');
    if(upper)put('plate',x,17.772,z,.219*size,.047,.261*size,steel,mat.steel);
    for(const hand of sides){
      // Two strands cross on the neck of the socket under the front stud.
      line(t=>{
        const a=t*PI*2,b=hand*.034*size*sin(a);
        const r=w*(.441+.025*hand)*sin(a);
        return [x+dir*dx*b+dy*r,y+dy*b-dir*dx*r,z+d*(.44+.026*hand)*cos(a)];
      },16,.011*size,hand===1?gold:brass,mat.gilt);
      put('bead',x,y,z+hand*d*.445,.078*size,.091*size,.051*size,brass,mat.gilt);
    }
    put('shield',x,y,z+d*.521,.039*size,.066*size,.021*size,0x36808b,mat.china,0,roll);
  }

  function drape(name,x,y,z,X,Z,low,width,turn,thin){
    const dir=Math.sign(X-x),top=17.651,scale=thin?.747:1;
    const path=chain(Math.abs(X-x),y-low,top-low);
    const cols=thin?22:30,rows=thin?76:96,key='gateSatin'+name;
    const stations=Array.from({length:rows+1},(_,i)=>{
      const v=i/rows,p=path(v),bow=sin(PI*v);
      const open=ease((p.distance-.065)/(thin?.99:1.27));
      const angle=open*(turn*(.48-.52*cos(2*PI*(v-.18)))+.129*cos(4.9*v));
      return {...p,v,open,ca:cos(angle),sa:sin(angle),
        X:dir*(p.x+(thin?0:.226*bow)),Y:p.rise+low-y,
        Z:(Z-z)*v+(thin?-.058:.175)*bow};
    });
    patch(key,cols+6,rows,(f,t)=>{
      const {X,Y,Z,dx,dy,v,open,ca,sa,arc}=stations[round(t*rows)];
      const {u,offset,returnDepth,tex}=selvage(f,cols,width);
      const q=u-.5,along=q*(.191*scale*(1-open)+width*open)+offset;
      // Converging pleats follow the pull at both ends. The twist carries
      // their relief from the underside of the loop onto its long face.
      const a=q*PI*2+.285*open*sin(6*v+3*q);
      const broad=.046*sin(1.52*a+.61*v)+.028*q*q;
      const tight=.029*sin(3.59*a+.86)+.008*cos(6.34*a-1.7*v);
      const fold=scale*(open*broad+(1-.526*open)*tight)-returnDepth;
      const lift=along*sa+fold*ca;
      return [X-dir*dy*lift,Y+dx*lift,Z+along*ca-fold*sa,tex,arc/width];
    });
    put(key,x,y,z,1,1,1,thin?0x202b47:0x1c2b50,mat.sash);
    fasten(x,y,z,dir,stations[0],scale,false);
    fasten(X,top,Z,dir,stations[rows],scale,true);
  }
  drape('West',-14.69,11.85,41.45,-9.73,41.69,9.864,1.32,.348,false);
  drape('East',13.91,11.81,41.45,9.92,41.69,10.21,1.32,.591,false);
  drape('WestInner',-14.88,11.39,39.68,-9.44,40.73,11.342,.718,.349,true);
  drape('EastInner',14.1,11.39,39.68,9.68,40.73,11.282,.718,.471,true);
}
