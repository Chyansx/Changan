// The long silk tails are held by an open brass hoop below the lantern.
// The wind is modelled in the cut and twist of the ribbons, so the still
// frame and the view in motion use exactly the same geometry.
function yanwuLanterns(work){
  const {mat,put,turned,sides,patch,roundBeam}=work;
  const {PI,cos,sin}=Math,tau=2*PI;
  const brass=0xcb9b5b,old=0x8e6043,iron=0x4a3831,metal=mat.gilt;
  const paper=mat.skyLantern;
  patch('ywSkyFire',12,6,(s,t)=>{
    const a=s*tau;
    const r=[.267,.312,.408,.433,.398,.328,.23][Math.round(t*6)];
    return [sin(a)*r,-.686+1.231*t,-cos(a)*r,s,t];
  });
  const small=[[26.485,17.991,-55,1.228],[16.707,23.399,-39,.789],[24.168,15.003,-24,1.09],
    [23.61,21.033,-36,.626],[32.385,20.452,-47,1.005],[-8.985,14.978,-62,1.067],
    [-1.121,17.764,-52,.913],[33.622,15.073,-43,.639],[-.372,22.46,-62,.434],
    [27.041,23.76,-45,.38],[-10.043,22.24,-35,.522],[19.17,16.321,-68,.612],
    [12.628,25.652,-94,.842],[-18.2,24.5,-29.65,.728],[-43.51,30.23,1.33,.891],
    [-32.2,19.86,14.07,.473],[-22.25,28.54,31.56,.655],[-12.6,22.82,39.82,.552],
    [25.39,25.93,52.46,.931],[8.745,28.311,57.68,.749],[36.3,22.82,12.9,.716],
    [27.751,17.89,-4.76,.821],[37.31,23.35,-13.962,.627]];
  for(const [i,[x,y,z,s]] of small.entries()){
    const slope=.136*sin(i*1.214);
    put('ywSkyFire',x,y,z,s,s,s,i%3?0xe2593e:0xf47545,paper,0,slope);
    for(const d of sides){
      const h=d>0?.539:-.678;
      put('pin',x-h*s*sin(slope),y+h*s*cos(slope),z,s*.529,s*.076,s*.529,old,metal,0,slope);
    }
    const a=x+.687*s*sin(slope);
    put('pin',a,y-.876*s,z,.029*s,.432*s,.029*s,iron,mat.steel);
    put('bead',a,y-1.014*s,z,.128*s,.236*s,.129*s,0x963c2b,mat.felt);
  }
  turned('ywSkyCirclet',[[1.166,-.089],[1.33,-.105],[1.39,-.059],[1.386,.059],
    [1.341,.091],[1.214,.073],[1.163,-.017]],24);
  patch('ywSkySilk',32,12,(u,t)=>{
    const a=u*tau,r=(1.808+.289*sin(t*PI)+.624*t)*(1+.018*cos(8*a));
    return [sin(a)*r,-.487+4.121*t,-cos(a)*r,u,t];
  });
  for(const d of sides){
    const name=d<0?'ywSkyLappet':'ywSkyTail';
    patch(name,6,26,(u,t)=>{
      const w=(.136+.062*sin(t*PI*1.4)+.037*t)*(2*u-1);
      const a=d*.652+t*6.375;
      const x=d*.552-(d<0?5.515:2.156)*t**1.473-d*.316*sin(5.414*t);
      const z=1.061+.451*sin(5.447*t)*t;
      return [x+w*cos(a),-2.31-t*(d<0?4.897:6.424)+w*.138*sin(a),
        z+w*sin(a)+w*w*.492,u,t];
    });
  }
  for(const [i,[x,y,z,scale]] of [[40.585,30.287,-55,1.142],[8.994,28.156,-63,.732]].entries()){
    const yaw=-.263,roll=i?-.217:-.301;
    function pt(u,v,d){
      const a=(u*cos(roll)-v*sin(roll))*scale;
      return [x+a*cos(yaw)+scale*d*sin(yaw),y+scale*(u*sin(roll)+v*cos(roll)),
        z-a*sin(yaw)+scale*d*cos(yaw)];
    }
    const lay=(name,u,h,d,w,t,l,c,k)=>put(name,...pt(u,h,d),w*scale,t*scale,l*scale,c,k,yaw,roll);
    lay('ywSkySilk',0,0,0,1,1,1,i?0x419099:0x32669b,mat.paper);
    lay('pole',0,3.588,0,4.87,.084,4.87,0x53778c,mat.felt);
    for(const [h,r,c]of [[3.475,1.791,brass],[-.425,1.349,brass],[-1.761,1.091,old],[-2.348,.89,iron]]){
      lay('ywSkyCirclet',0,h,0,r,1,r,c,metal);
    }
    lay('orb',0,-1.133,0,2.139,2.289,2.139,0xffac56,mat.lamp);
    lay('cap',0,-2.163,0,1.121,.357,1.121,iron,metal);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      const at=(r,h)=>pt(r*cos(a),h,r*sin(a));
      const cord=(r,h,R,H,w,c)=>roundBeam(at(r,h),at(R,H),scale*w,c,metal);
      cord(1.81,-.442,1.482,-1.825,.065,old);
      cord(1.485,-1.736,1.161,-2.36,.063,brass);
      if(j%3===0)cord(1.181,-2.348,.417,-2.197,.056,old);
      if(j%2===0){
        cord(1.81,-.445,2.372,1.441,.036,brass);
        cord(2.372,1.441,2.457,3.559,.046,brass);
        lay('shield',1.814*cos(a),-.614,1.814*sin(a),.298,.512,.284,old,metal);
      }
    }
    for(const d of sides){
      lay(d<0?'ywSkyLappet':'ywSkyTail',0,0,0,1,1,1,d<0?0x437a75:0x286562,mat.felt);
      lay('bead',d*.552,-2.335,1.067,.245,.238,.246,brass,metal);
    }
  }
}
