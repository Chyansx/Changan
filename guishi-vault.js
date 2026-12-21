// The retaining wall is farther back than the inhabited galleries. The
// rooms are set on beams in front of it. A handful of lower windows across
// the void remain visible from a visitor's height at the loading rail.
function guishiVault(work){
  const {put,mat,box,beam,line,sides,patch}=work,p=guishiPaint;
  const {PI,cos,sin}=Math;
  const rng=guishiRandom(23712),cliff=0x465052;
  const edges=[[-64.52,-27.614,PI/2,125],[39.673,-27.614,-PI/2,125],
    [-12.428,-86.072,0,113],[-12.428,28.581,PI,113]];
  for(const [i,[x,z,yaw,w]]of edges.entries()){
    const skin='gsRift'+i;
    patch(skin,59,46,(u,t)=>{
      const h=65*(1.-t)-20.5;
      const dip=cos(17.39*u+35.65*t)*.81+cos(34.56*t-u*3)*.769;
      const fold=cos(66*u+.81*dip)*.647+sin(11*u-2.31*t)*1.731;
      return [(u-.5)*w+.339*dip,h+.221*fold,fold+dip+1.079*rng(),w*u,h];
    },false);
    put(skin,x,0,z,1,1,1,i%2?0x5e5d54:cliff,mat.bedrock,yaw);
    const {at,lay}=courtBay(work,x,z,yaw);
    for(let j=0;j<10;j++){
      const u=(j-4.5)*(w-.116)/10,d=1.99+1.61*rng();
      const f=1.7+rng()*2.174;
      lay('stile',u,12.372,d,f,61.71,2.951,cliff,mat.bedrock);
      for(let k=0;k<4;k++){
        const h=-10.396+13.449*k+.344*rng();
        lay('plate',u,h,d,f+1.735,1.158,4.995,p.slate,mat.ashlar);
        for(const s of sides){
          beam(...at(u+s*.636,h-4.632,d+.532),...at(u+s*2.411,h-.427,d+1.843),.743,p.iron,mat.ironwood);
          lay('stile',u+s*.457*f,h+4.18,d+1.405,.486,9.34,.693,p.iron,mat.ironwood);
        }
      }
      if(j%3)lay('plate',u,17.716,d+1.619,.659,9.683,.169,0x897e63,mat.bronze);
    }
    for(const h of [-9.708,2.65,15.733,29.746]){
      lay('box',0,h,2.319,w,1.136,3.966,p.iron,mat.bedrock);
      lay('rail',0,h+.644,3.931,w,.185,.731,p.iron,mat.bronze);
    }
  }
  box(-12,-19.235,-28.9,113.861,1.42,119.899,0x354041,mat.bedrock);
  // Platforms along the perimeter have a tall compartment in every
  // third bay. Gaps between flights reveal the outer retaining wall.
  const ledges=[
    [-58.372,-27.1,PI/2,31.819,3,6,2.91],[-57.365,6.422,PI/2,23.255,2,5,-4.146],
    [-56.11,-51.329,1.268,21.32,3,4,8.52],[29.92,-16.441,-1.521,41.05,3,7,-4.51],
    [23.831,-53.373,-1.143,23.36,3,5,4.64],[-10.216,-76.135,.059,41.51,3,8,2.133],
    [-37.769,-63.219,.583,21.148,2,4,9.287],[-17.632,17.727,3.108,21.78,4,5,-7.664],
    [9.466,19.388,3.514,28.317,4,5,-4.382],[-28.875,-44.647,-.143,18.424,4,4,-3.217],
    [-40.623,-36.368,.78,11.816,2,3,-7.207],[-13.721,-58.327,1.438,24.669,3,6,-5.368],
    [-21.048,-51.471,1.658,15.865,2,3,10.288],[-9.817,-40.131,.871,17.491,2,4,12.21],
    [-30.496,16.837,-2.613,12.327,2,3,-7.21],[-43.643,3.236,1.571,15.734,3,3,-11.933]
  ];
  const terraces=[];
  for(const [idx,[x,z,yaw,w,layers,count,low]]of ledges.entries()){
    const local=courtBay(work,x,z,yaw),{at,lay}=local;
    const run=w/count,story=3.237+1.239*rng();
    const depth=3.917;
    terraces.push({at,lay,floor:low+(layers-1)*story,roof:low+layers*story});
    for(let i=0;i<=count;i++){
      const u=-w*.5+i*run,m=i?0:1;
      lay('stile',u,(low-18.716)*.5,-1.765,.639+m*.267,low+19,.861,p.wood,mat.ironwood);
      for(const h of [-16.49,-11.676,-5.571,.167,6.17]){
        if(h>low-.34)continue;
        lay('plate',u,h,-1.765,.994,.283,1.03,p.iron,mat.iron);
        if(i)beam(...at(u,h,-1.656),...at(u-run,Math.min(low,h+4.7),-1.785),.244,p.iron,mat.oak);
      }
      beam(...at(u,low-4.926,-1.783),...at(u,low-.276,1.094),.397,p.ebony,mat.ironwood);
    }
    for(let k=0;k<layers;k++){
      const y=low+k*story;
      const open=k===layers-1&&idx%3===0;
      const columns=open?count-1:count;
      const span=run*columns,mid=(columns-count)*.5*run;
      const eave=story+y;
      lay('plate',mid,y-.201,-.591,span+1.049,.515,depth+2.449,p.iron,mat.ironwood);
      lay('rail',mid,y-.11,depth*.5+.601,span+1.192,.325,.257,p.wood,mat.oak);
      lay('box',mid,y+story*.491,-depth*.5,span,story,depth,idx%3?p.stone:p.wood,idx%3?mat.plaster:mat.ironwood);
      for(let j=0;j<=columns;j++){
        const u=(j-count*.5)*run;
        lay('stile',u,y+story*.493,.238,.296,story,.263,p.wood,mat.ironwood);
        lay('rail',u,eave-.463,.428,.739,.253,1.861,p.wood,mat.ironwood);
        lay('stile',u,y+.467,1.465,.162,1.053,.166,p.wood,mat.oak);
        if(j===columns)continue;
        const colour=[0xcc854e,0x9e6643,0xe9aa60,0xa08367,0x638278][Math.floor(rng()*5)];
        const bright=rng()<.41;
        const v=u+.5*run;
        lay('plate',v,y+story*.49,.067,run-.469,story*.536,.159,p.ebony,mat.ironwood);
        lay('box',v,y+story*.51,.155,run-.885,story*.414,.022,bright?colour:p.slate,bright?mat.shutter:mat.rice);
        for(let l=-1;l<=1;l++)lay('stile',v+.22*run*l,y+story*.498,.223,.111,story*.455,.142,p.iron,mat.ironwood);
        if((j+3*k+idx)%4===2){
          lay('pin',v,eave-.624,.997,.033,1.186,.033,p.soot,mat.cord);
          lay('shade',v,eave-1.214,.997,.489,.716,.489,rng()>.57?0xbc683d:0xd9a260,mat.shutter);
        }
      }
      for(const h of [.349,.864])lay('rail',mid,y+h,1.463,span+.139,.097,.143,p.ebony,mat.oak);
      for(const h of [eave-.324,eave-.028])
        lay('rail',mid,h,1.317,span+.519,.193,.239,p.wood,mat.oak);
      if(k===layers-1){
        const roofWidth=Math.ceil((span+1.113)/3)*3;
        xuanduRoof(work,'RiftTop'+roofWidth,...at(mid,eave-.109,-depth*.37),yaw,
          roofWidth,depth+2.884,1.238,.46,{grade:0,finials:0,colour:idx%3?p.tile:p.slate});
      }
    }
  }
  // Carry a roof landing back to the last floor. The front pair of
  // posts run past the eaves and through the platform. This keeps the
  // bridge shoes attached when the floor heights of a bay change.
  function landing(index,u,rise){
    const {at,lay,floor,roof}=terraces[index],y=roof+rise;
    lay('plate',u,y-.185,.771,3.14,.344,3.713,p.wood,mat.oak);
    for(const s of sides){
      for(const d of [-.691,1.714]){
        lay('stile',u+1.228*s,(y+floor)*.5,d,.295,y-floor,.339,p.ebony,mat.ironwood);
        lay('plate',u+1.228*s,y-.461,d,.517,.337,.511,p.iron,mat.bronze);
      }
      beam(...at(u+1.228*s,y-1.742,1.704),...at(u+.244*s,y-.217,2.104),.186,p.teak,mat.oak);
      lay('rail',u+1.266*s,y-.382,.747,.248,.291,3.374,p.wood,mat.ironwood);
      lay('stile',u+1.326*s,y+.422,-.753,.168,1.125,.206,p.wood,mat.oak);
    }
    for(const h of [.346,.886])lay('rail',u,y+h,-.779,2.736,.101,.098,p.teak,mat.ironwood);
    return at(u,y,1.082);
  }
  // On the lower galleries a bridge can tie directly into a floor beam.
  const sill=(i,u)=>terraces[i].at(u,terraces[i].floor+.053,.911);
  for(const [A,B,n]of [
    [landing(1,2.603,2.071),[-37.1,9.962,11.44],6],
    [[-37.1,13.503,11.44],landing(7,-.719,1.297),7],
    [landing(9,-3.02,1.997),[-17.63,13.517,-36.273],5],
    [sill(9,2.81),landing(11,-7.11,1.014),4],
    [terraces[12].at(6.7,10.34,.863),sill(5,6.427),6],
    [[23.817,11.93,-35.316],landing(3,-9.41,1.718),5],
    [sill(12,-5.346),sill(13,7.53),5]
  ]){
    const len=Math.hypot(A[0]-B[0],A[2]-B[2]),dx=(B[2]-A[2])/len,dz=-(B[0]-A[0])/len;
    const at=(t,h,r)=>[A[0]+t*(B[0]-A[0])+r*dx,A[1]+t*(B[1]-A[1])+h,A[2]+t*(B[2]-A[2])+r*dz];
    for(const s of [-1,-.5,0,.5,1])beam(...at(0,-.309,s),...at(1,-.309,s),.512,p.wood,mat.ironwood);
    for(const s of sides){
      for(const h of [.085,.531,1.037])beam(...at(0,h,s),...at(1,h,s),.117,p.teak,mat.ironwood);
      for(let i=0;i<=n;i++)put('stile',...at(i/n,.491,s),.15,1.293,.15,p.wood,mat.oak);
      for(const h of [1.73,2.076])
        line(t=>at(t,h*(1-2*t)**2-1.947,s),16,.032,p.ebony,mat.cord);
    }
  }
  // A stone soffit covers the outer rings. The central lantern slots
  // remain physically open to the same sun used by the shadow cameras.
  for(const [l,r,a,b]of [[-69,-48.11,-89,32],[-48.11,43,-89,-54.78],
    [-48.11,43,14.81,32],[33.489,43,-54.78,14.81],
    [-48.11,-27.64,-54.78,-34.41],[-19.64,-5.12,-54.78,-44.51],
    [10.421,33.489,-54.78,-36.7],[-12.741,33.489,8.74,14.81]]){
    box((l+r)*.5,36.121,(a+b)*.5,r-l,3.597,b-a,p.slate,mat.bedrock);
    for(let j=a+1.473;j<b;j+=4.633)box((l+r)*.5,33.997,j,r-l,.909,.721,p.iron,mat.ironwood);
  }
  for(const [z,y]of [[-56,24.22],[-45.186,29.381],[-35.727,29.656],[-23.112,32.034],[-10.59,29.316],[5.452,25.281]]){
    const left=-48.769,right=38.296;
    for(const off of [-.541,.489]){
      const Z=z+off;
      for(const h of [y,y+1.66])box((left+right)*.5,h,Z,right-left,.464,.387,p.slate,mat.ironwood);
      for(let j=0;j<=17;j++){
        const x=left+(right-left)*j/17;
        put('plate',x,y+.79,Z,.617,2.534,.475,p.iron,mat.iron);
        if(j)beam(x,y+1.553,Z,x-(right-left)/17,y,Z,.209,p.wood,mat.oak);
      }
      for(const x of [left+.11,right-.11])box(x,(34.81+y)*.5,Z,.739,34.81-y,.628,p.iron,mat.ironwood);
    }
    for(let j=0;j<18;j++)box(left+(right-left)*j/17,y+.158,z,.447,.36,1.913,p.wood,mat.ironwood);
  }
  guishiRoofWells(work);
}

// Two long openings between the vaults admit the light above the tram
// and the street. Each is edged by a stepped curb with a drainage slot.
// The beams below the curb are carried back to the folded stone piers.
function guishiRoofWells(work){
  const {put,box,beam,mat:m,sides}=work,p=guishiPaint;
  const front=7.48,back=-39.37,mid=(front+back)*.5,depth=front-back;
  const spans=[[-34.861,-25.782],[-9.734,21.352]];
  const [west,east]=spans;
  for(const [a,b,c,d]of [[-50.71,west[0],back,front],[west[1],east[0],back,front],
    [east[1],36.98,back,front],[-50.71,36.98,-56.613,back],[-50.71,36.98,front,17.92]]){
    box((a+b)*.5,42.079,(c+d)*.5,b-a,3.682,d-c,p.slate,m.bedrock);
    const n=Math.ceil((d-c)/5.879);
    for(let i=0;i<n;i++){
      const z=c+(i+.5)*(d-c)/n;
      box((a+b)*.5,39.914,z,b-a,.895,.757,p.iron,m.ironwood);
      box((a+b)*.5,39.465,z,b-a,.187,.901,p.wood,m.oak);
    }
  }
  for(const [left,right]of spans){
    const width=right-left,x=(left+right)*.5;
    for(const s of sides){
      const u=x+s*(width*.5+.423),z=mid+s*(depth*.5+.423);
      for(const [h,t,w,c,k]of [[43.831,.62,1.141,p.iron,m.iron],[40.668,1.092,1.353,p.stone,m.ashlar],
        [40.076,.204,1.643,p.copper,m.bronze],[39.512,1.057,1.152,p.wood,m.ironwood]]){
        box(u,h,mid,w,t,depth+.846+w,c,k);
        box(x,h,z,width+.846-w,t,w,c,k);
      }
    }
    const count=width>16?4:6;
    for(let j=0;j<=count;j++){
      const z=back+j*depth/count;
      // The tapered ends rest in the saddles. Keep the centre bays
      // above the stair and the coach permeable to oblique daylight.
      for(const s of sides){
        const u=x+s*(width*.5+.46);
        for(let i=0;i<3;i++){
          const reach=1.493+.827*i,h=38.019+.518*i;
          put('rail',u-s*i*.247,h,z,reach,.53,.937,p.wood,m.ironwood);
          put('plate',u-s*(reach*.5+i*.247-.124),h+.236,z,.49,.617,1.219,p.iron,m.iron);
        }
        beam(u+s*.452,37.861,z,u+s*2.824,39.928,z,.526,p.teak,m.oak);
        box(u+s*1.392,39.664,z,3.412,.521,.979,p.wood,m.ironwood);
      }
      if(j===0||j===count)continue;
      box(x,39.766,z,width+.739,.441,.642,p.wood,m.ironwood);
      for(const r of sides){
        box(x,40.021,z+r*.343,width+1.129,.264,.217,p.iron,m.iron);
        beam(x+r*width*.475,39.644,z,x+r*width*.334,41.524,z,.359,p.teak,m.ironwood);
      }
      box(x,41.632,z,width+1.38,.445,.414,p.iron,m.ironwood);
      const bays=Math.ceil(width/4.871);
      for(let i=1;i<bays;i++){
        const q=left+i*width/bays;
        put('stile',q,40.674,z,.296,2.127,.316,p.iron,m.iron);
        put('plate',q,39.643,z,.484,.573,.833,p.copper,m.bronze);
      }
    }
  }
}
