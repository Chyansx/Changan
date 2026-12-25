// The main tower and the two smaller, distant lights share a folded
// blossom. Open ribs and a luminous, translucent skin leave sky between
// the tips even when the viewer is looking back from the palace.
function festivalLights(T,geo,vertexShader,noise,grain){
  const {patch}=surfaceBuilder(T,geo,new Set());
  // Ribs sit on the eight corners. The copper panels below are rotated
  // by half a sector and follow the apothem of each face.
  geo.beaconShaft=new T.CylinderGeometry(.302,.5,1,8);
  patch('lightPetal',12,18,(u,t)=>{
    const a=2*u-1,s=Math.sin(Math.PI*t),shoulder=Math.sin(Math.PI*t*.86);
    const w=(.012+Math.pow(s,.57))*(.78+.31*t);
    return [a*w*.5,t-.073*w*a*a-.049*Math.exp(-14*a*a)*t**5,
      shoulder*.78+.43*t+.113*w*a*a-.068*w*Math.exp(-22*a*a),u,t];
  });
  // The tassel supports are attached to the rim on one end and to a
  // corner post on the other. One shape serves all four quadrants.
  patch('lightSilk',8,22,(u,t)=>{
    const fold=Math.sin(Math.PI*t),a=2*u-1;
    return [a*(.49+.32*fold)+.13*fold*Math.sin(6*t),-t-.203*fold+
      .018*fold*Math.sin(9*u+3*t),t,u,t];
  });
  return new T.ShaderMaterial({
    vertexShader,uniforms:{grain:{value:grain}},side:T.DoubleSide,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true,
    fragmentShader:noise+`
      varying vec3 world,n,paint;
      varying vec2 st;
      flat varying float mode;
      void main(){
        float u=abs(2.*st.x-1.),v=st.y;
        float aa=clamp(fwidth(u),.008,.54);
        float edge=1.-smoothstep(.012,.054+aa,1.-u);
        float tip=smoothstep(.54,1.,v);
        float fold=1.-smoothstep(.016,.048+aa,u);
        float mist=noise(world.xz*2.31+world.y*.8);
        float vein=cos((u+.161*sin(v*6.28))*36.);
        float threads=pow(.5+.5*vein,9.)*(1.-smoothstep(.046,.19,aa));
        float sparkle=pow(mist,4.)*2.37;
        float core=pow(1.-v,3.);
        float facing=abs(dot(normalize(cameraPosition-world),normalize(n)));
        vec3 c=mix(paint,vec3(.65,.95,1.),.31+tip*.54);
        float a=.034+.21*core+.044*mist+.078*threads+.069*(1.-facing);
        a+=(.39*edge+.14*fold)*(.32+tip+sparkle);
        a+=(.125+.58*sparkle)*tip*tip;
        gl_FragColor=vec4(c,a*mode*.79);
      }`
  });
}

function festivalBlossom({put,halo},x,y,z,s,seed){
  const {sin,cos,PI}=Math;
  const rand=cityRandom(seed);
  for(let row=0;row<2;row++){
    const count=row?7:9;
    for(let i=0;i<count;i++){
      const a=2*PI*(i+.33*row)/count;
      const width=s*(row?5.4:7.7),height=s*(row?14.7:10.8)*(1+.105*sin(i*23));
      const depth=s*(row?4.74:9.49);
      put('lightPetal',x+s*sin(a),y,z+s*cos(a),width,height,depth,row?0x439bfc:0x3a8ce5,row?.76:.8,a);
      // Bright fragments collect on the edges, fading into an irregular
      // spray behind the tip. Use the same points when viewed in the river.
      for(let k=0;k<19;k++){
        const t=.29+rand()*.71,w=Math.sin(t*PI),out=rand()>.5?1:-1;
        const side=width*out*(.48*Math.pow(w,.57)+.124*(rand()-.5));
        const r=s+depth*(.78*sin(PI*.86*t)+.43*t+.11*w)+s*.77*(rand()-.5);
        const X=x+r*sin(a)+side*cos(a),Z=z+r*cos(a)-side*sin(a);
        const Y=y+height*(t-.073*w)+s*(rand()-.48);
        const dot=s*(.1+.46*rand()**2);
        put('ember',X,Y,Z,dot,1.5*dot,dot,0xbfeeff,1,a,.48);
        if(k%4===0)halo(X,Y,Z,3.4*dot,0x7cceff);
      }
    }
  }
  for(let i=0;i<48;i++){
    const t=rand(),a=rand()*2*PI,r=(2+rand()*10)*s;
    const X=x+r*cos(a)+6*t*s,Z=z+r*sin(a),Y=y+s*(11+8*t);
    const w=s*(.09+.26*rand());
    put('ember',X,Y,Z,w,w*1.3,w,0xc2e6ff,1,a);
  }
  for(const [h,size,tint] of [[.2,10,0xd7ffff],[1.8,18,0x7bdfff],[3.3,31,0x468bee],[6,40,0x234c93]])
    halo(x,y+h*s,z,size*s,tint);
}

function buildFestivalTower(work,plot){
  const {x,z,crown}=plot;
  const {put,box,beam,halo,disc,level,stone,wood,brass,plaster,ink,red,wine,gold,timber,jade,amber,light}=work;
  const {PI,sin,cos}=Math;
  const bronze=0xa66a43,bone=0xcfb592,blue=0x254457;
  const at=(a,r,y,u=0)=>[x+r*sin(a)+u*cos(a),y,z+r*cos(a)-u*sin(a)];
  const tier=(y,r,h,c,m)=>disc(x,y,z,r,h,c,m);
  // A raised stone court on an existing plot, reached from the nearest
  // gallery. The west stair faces the tree-lined road to the court.
  const {front,rail}=beaconCourt(plot);
  level(x,.03,z,23.4,1.56,23.4,0x625565,stone);
  level(x,1.59,z,24,.36,24,bone,stone);
  for(let i=0;i<7;i++){
    const h=1.95*(7-i)/7;
    box(...at(front,12.25+i*.61,h*.5),7.2,h,.612,i%2?0xb09a87:0xa49389,stone,front);
  }
  for(const [y,r,h,c,m] of [
    [2.5,9.45,1.1,ink,stone],[3.25,9.59,.4,bronze,brass],[4.28,8.57,1.7,wine,wood],
    [5.12,8.93,.33,gold,brass],[6.7,7.65,3.17,timber,wood],[7.28,7.73,1.31,amber,2],
    [8.33,9.14,.6,jade,wood],[8.7,9.3,.14,bronze,brass]
  ])tier(y,r,h,c,m);
  const shoulder=crown-12;
  const base=8.7,height=shoulder-base;
  put('beaconShaft',x,base+height*.5,z,13.28,height,13.28,0x5e3540,wood);
  const facade=y=>6.64*Math.cos(PI/8)*(1-.396*(y-base)/height);
  tier(shoulder-3,4.08,7.12,wine,wood);
  for(let i=0;i<8;i++){
    const a=PI*i/4;
    const bar=(r,y,w,h,d,c,k)=>box(...at(a,r,y),w,h,d,c,k,a);
    bar(7.49,6.45,.618,3.84,.77,red,wood);
    beam(...at(a,7.37,6.84),...at(a,9.12,8.43),.48,bronze,brass);
    // Slender ivory ribs curve back out to carry the corbelled lantern house.
    const profile=[[6.67,8.72],[4.72,shoulder-9],[5.13,shoulder-5],[6.81,shoulder-2],[9.74,shoulder]];
    for(let k=1;k<profile.length;k++){
      const [r,h]=profile[k-1],[R,H]=profile[k];
      beam(...at(a,r,h),...at(a,R,H),1.24,bone,plaster);
      beam(...at(a,r+.605,h),...at(a,R+.605,H),.25,gold,brass);
    }
    for(const radius of [4.78,5.32])bar(radius,shoulder-9.19,1.46,.54,.93,bronze,brass);
    bar(5.51,shoulder-8,.63,1.99,.43,light,2);
    bar(8.57,shoulder+1.6,.57,3.33,.72,red,wood);
    bar(8.96,shoulder+1.73,.19,3.48,.16,gold,brass);
    put('ember',...at(a,8.45,shoulder-1.78),1.84,3.8,1.67,bronze,brass,a);
    put('ember',...at(a,8.83,shoulder-1.68),1.31,2.37,1.41,0xa0dbe4,1,a);
  }
  for(const [offset,r,h,c,m] of [
    [0,10.47,.82,ink,wood],[.51,10.97,.2,gold,brass],[.82,10.4,.4,wine,wood],
    [2.1,8.62,2.33,timber,wood],[2.06,8.66,1.71,0xffc06c,2],
    [3.43,10.16,.53,wine,wood],[3.83,10.64,.31,blue,wood],[4.09,10.61,.21,gold,brass],
    [6.24,6.55,4.13,wine,wood],[7.39,6.63,1.27,amber,2],
    [8.4,7.72,.68,jade,wood],[8.79,7.89,.16,gold,brass],
    [9.72,5.68,1.72,ink,wood],[10.59,6.16,.34,bronze,brass],
    [11.34,5.24,1.29,0x8cefff,1],[12.03,6.31,.21,bone,brass]
  ])tier(shoulder+offset,r,h,c,m);
  // Splayed metal rim, lanterns under each corner and a woven blue fall.
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    put('finBlade',...at(a,4.77,crown-2.46),3.91,3.36,3.71,bronze,brass,a);
    const post=i%2===1;
    if(post){
      const r=15.4,foot=1.95,H=21;
      const [X,,Z]=at(a,r,0);
      put('socket',X,foot+.54,Z,2.34,1.19,2.34,0x66575a,stone);
      put('pole',X,(foot+H)*.5,Z,.526,H-foot,.526,wine,wood);
      put('pole',X,H-.4,Z,1.01,1.74,1.01,bronze,brass);
      put('pole',X,H+.91,Z,.812,1.23,.812,light,5);
      put('finial',X,H+2.04,Z,1.21,1.42,1.21,gold,brass);
      halo(X,H+.86,Z,5.44,0xff822b);
      put('lightSilk',...at(a,6.21,crown-3.05),2.07,crown-3.05-H,r-6.21,0x31638c,2,a);
    }
    beam(...at(a,8.39,shoulder+3.3),...at(a,11.71,shoulder+5.14),.47,red,wood);
    put('finial',...at(a,11.68,shoulder+5.36),.86,1.36,.86,gold,brass,a);
    halo(...at(a,8.78,shoulder+2),7.3,0xc06327);
    // Frame the court and leave a stair opening on one side.
    if(i%2===0)for(const s of [-1,1]){
      const gap=Math.abs(sin(a-front))<.1&&cos(a-front)>0?3.81:0;
      const edge=10.25;
      for(const y of [2.25,3.12])
        beam(...at(a,rail,y,gap*s),...at(a,rail,y,edge*s),.205,y<3?wine:bronze,wood);
      for(let j=gap||s>0?0:1;j<3;j++)box(...at(a,rail,2.62,(gap+(edge-gap)*j/3)*s),.26,1.35,.26,red,wood);
    }
  }
  festivalBlossom(work,x,crown+.27,z,x<0?1.31:1.38,x<0?6031:8214);
  work.near(x,z,d=>{
    // Follow the ten actual flats of the lower plinth. Set the cast
    // fittings inside the overhang of the existing bronze drip course.
    for(let i=0;i<10;i++){
      const a=(i+.5)*PI/5;
      const panel=(r,h,u,w,H,l,c,m=brass)=>d.box(...at(a,r,h,u),w,H,l,c,m,a);
      for(const s of [-1,1]){
        panel(8.178,4.286,s*2.486,.179,1.691,.18,bronze);
        panel(8.168,4.286+s*.647,0,4.97,.121,.16,gold);
        for(let j=-2;j<=2;j++){
          const u=.926*j;
          d.beam(...at(a,8.193,4.28,u+.401*s),...at(a,8.193,4.788,u),.071,bronze,brass);
          d.beam(...at(a,8.193,4.28,u+.401*s),...at(a,8.193,3.778,u),.071,bronze,brass);
        }
      }
      for(let j=-2;j<=2;j++){
        panel(8.229,4.28,j*.926,.147,.459,.093,j?jade:gold);
        panel(9.007,2.523,j*1.14,1.106,.793,.075,0x494051,stone);
        d.put('facet',...at(a,9.133,3.248,j*1.14),.21,.222,.118,gold,brass,a);
      }
    }
    // Copper reeds in the recessed sides. Follow the taper, rather than
    // leaving the upper fittings floating free of the narrower drum.
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4;
      const tip=(p,u,off=0)=>{
        const y=base+p*height;
        return at(a,facade(y)+off,y,u);
      };
      const curve=[[.012,1.93],[.14,1.74],[.184,1.11],[.344,.83],
        [.564,.66],[.657,.91],[.692,1.16],[.81,1.32],[.93,1.22]];
      for(const s of [-1,1]){
        for(let j=1;j<curve.length;j++){
          const [v,u]=curve[j-1],[V,U]=curve[j];
          d.beam(...tip(v,u*s,.043),...tip(V,U*s,.043),.19,0x2c2d36,wood);
          d.beam(...tip(v,u*s,.143),...tip(V,U*s,.143),.074,0xc39058,brass);
        }
        for(const [v,h] of [[.15,.24],[.61,.49],[.61,.727]]){
          d.beam(...tip(v,0,.163),...tip(h,s*.56,.163),.112,gold,brass);
        }
        d.beam(...tip(.42,0,.193),...tip(.61,s*.511,.193),.069,bronze,brass);
        d.beam(...tip(.051,.256*s,.074),...tip(.123,.256*s,.074),.131,amber,2);
      }
      const mid=tip(.429,0,.17);
      d.put('ember',...mid,1.03,4.11,.59,bronze,brass,a,0,-.083);
      d.put('ember',...tip(.43,0,.35),.57,2.74,.37,0x3b928e,brass,a,0,-.083);
      d.beam(...tip(.064,0,.072),...tip(.392,0,.072),.096,gold,brass);
      for(const [y,r,t] of [[8.05,7.95,.41],[shoulder+1.17,8.79,.18],[crown-4.4,6.71,.16]]){
        d.box(...at(a,r,y),2.04,t,.37,jade,wood,a);
        d.box(...at(a,r+.12,y+t*.47),1.29,.105,.24,gold,brass,a);
      }
    }
    for(const s of [-1,1]){
      d.beam(...at(front,11.96,2.01,3.81*s),...at(front,16.25,.11,3.81*s),.45,bone,stone);
      for(const [r,y] of [[12.1,1.93],[16.06,.15]]){
        d.put('socket',...at(front,r,y+.26,3.81*s),.95,.62,.95,ink,stone);
        d.put('pole',...at(front,r,y+.97,3.81*s),.36,1.16,.36,wine,wood);
        d.put('pole',...at(front,r,y+1.61,3.81*s),.82,.81,.82,light,5);
        d.put('finial',...at(front,r,y+2.21,3.81*s),1.15,.65,1.15,bronze,brass);
        for(const [h,radius,t,c,m] of [[.622,.342,.081,bronze,brass],[.985,.21,.081,bronze,brass],
          [1.18,.461,.084,ink,wood],[1.267,.486,.038,gold,brass],[1.94,.487,.081,ink,wood],
          [2.016,.54,.023,gold,brass],[2.46,.129,.139,ink,brass]])
          d.disc(...at(front,r,y+h,3.81*s),radius,t,c,m);
        for(let j=0;j<5;j++){
          const a=PI*j*.4;
          d.box(...at(front,r+.412*cos(a),y+1.611,3.81*s+.412*sin(a)),.047,.683,.044,timber,wood,front+a);
        }
        d.halo(...at(front,r,y+1.62,3.81*s),4.56,0xff9345);
      }
    }
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      for(const [r,y,h] of [[7.57,6.64,3.19],[8.63,shoulder+2.1,2.28],[6.67,crown-4.64,1.76]]){
        d.box(...at(a,r,y),.31,h,.42,red,wood,a);
        for(const s of [-1,1])d.box(...at(a,r+.14,y+s*h*.397),.46,.133,.46,gold,brass,a);
      }
      if(i%2)continue;
      for(const s of [-1,1]){
        const top=at(a,9.3,shoulder+.28,s*1.21),end=at(a,9.3,shoulder-2.31,s*1.21);
        d.beam(...top,...end,.064,bronze,brass);
        const [X,Y,Z]=end;
        d.put('pole',X,Y-.635,Z,.77,1.26,.77,amber,5);
        for(const v of [-.01,-1.28])d.disc(X,Y+v,Z,.478,.129,timber,wood);
        d.box(X,Y-1.61,Z,.079,.62,.079,red,wood);
        d.halo(X,Y-.64,Z,3.71,0xff7432);
      }
    }
  });
}
