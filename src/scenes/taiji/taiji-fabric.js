// Follow the cushion of air at the bottom of a riser, then bend tightly
// around its nosing. Length is accumulated on the cloth, so the weave and
// the two borders never start over on a vertical face.
function taijiRunner(work){
  const {patch,put,mat}=work,p=taijiPlan,{sin,cos,PI,abs}=Math;
  const path=[];
  let length=0;
  function edge(z,y,soft=0){
    const last=path.at(-1);
    if(last)length+=Math.hypot(last.z-z,last.y-y);
    path.push({z,y,soft,length});
  }
  function flat(end,y){
    const start=path.at(-1).z,n=Math.ceil((start-end)/.232);
    for(let i=1;i<=n;i++)edge(start+(end-start)*i/n,y+.027,Math.min(1,i*.5,(n-i)*.5));
  }
  edge(p.end-.052,.004);edge(p.end-.019,.006);edge(p.end,.013);
  edge(p.end-.003,.024);edge(p.end-.035,.029);edge(p.end-.093,.027);
  let heel=0;
  for(const {z,n,run,y} of p.flights){
    for(let j=n-1;j>=0;j--){
      const lip=z+j*run,h=y-j*p.step;
      flat(lip+.114,heel);
      edge(lip+.078,heel+.031);edge(lip+.046,heel+.044);
      edge(lip+.035,heel+.063);edge(lip+.039,h-.006);
      edge(lip+.036,h+.013);edge(lip+.024,h+.024);
      edge(lip+.004,h+.03);edge(lip-.034,h+.028);
      heel=h;
    }
  }
  flat(-25.763,heel);edge(-25.778,heel+.019);edge(-25.773,heel+.006);
  const half=p.carpet,m=40;
  const rim=[[-.059,.001],[-.021,.001],[-.006,.004],[0,.012],[-.003,.022],[-.012,.026],
    [-.024,.027],[-.04,.027],[-.073,.028],[-.159,.027],[-.237,.027],[-.306,.027],[-.417,.027]];
  const cols=m+rim.length*2;
  patch('tjRun',cols,path.length-1,(u,v)=>{
    const i=Math.round(u*cols),k=Math.min(i,cols-i);
    const {z,y,soft,length:d}=path[Math.round(v*(path.length-1))];
    const [set,h]=k<rim.length?rim[k]:[-.502-(k-rim.length)*(half-.502)*2/m,.027];
    const x=(i<m/2+rim.length?-1:1)*(half+set);
    const hem=Math.max(0,1+set/.261);
    const loose=.0045*sin(.63*d+.905)+.0023*cos(1.717*d+x)+.00136*cos(3.41*d);
    const phase=d+3.46*x+.9*cos(.63*d-.32*x);
    const ripple=.00071*sin(phase*3.1)+.00092*sin(phase*1.03)+.00126*cos(.35*phase+2.533);
    const drift=.0043*sin(d*.717+x*1.166)+.0024*cos(d*2.849-x);
    const curl=hem*hem*soft*Math.max(0,loose+.0021);
    return [x+drift+hem*loose*.553,y+(h-.027)+soft*ripple+curl,z,(x/half+1)*.5,d];
  });
  put('tjRun',0,0,0,1,1,1,0xa83137,mat.runner);
}

// Undyed silk under the gold couching has the same folds as the red silk.
// One panel, including its returned sides, uses a single set of UVs and a
// separate draw so the transparent layers sort correctly from both aisles.
function taijiSilks(work){
  const {mat,put,patch,sides}=work,b=taijiPaint,p=taijiPlan;
  const {sin,cos,PI,min,max,round}=Math;
  const clamp=t=>max(0,min(1,t));
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  function hang(id,x,z,yaw,w,bottom,ceiling,kind){
    const {lay}=courtBay(work,x,z,yaw);
    const h=ceiling-bottom-.136;
    const seam=[[-.004,-.027],[.002,-.018],[.003,-.008],[0,0]];
    const count=Math.ceil(w*(kind===2?28:18)),rows=Math.ceil(h*3.4),seed=(id*132.14+.715)%6.28;
    const name='tjVeil'+id;
    const weighted=kind===2;
    patch(name,count+6,rows+10,(u,v)=>{
      const i=round(u*(count+6))-3,j=round(v*(rows+10))-3;
      const a=clamp(i/count),t=clamp(j/rows);
      const end=max(-i,i-count,0),[dx,dz]=seam[3-end];
      const edge=2*a-1,span=1-edge*edge,loose=ease(h*(1-t)*.67);
      const fold=a*PI*(weighted?14.4:5.78)+.137*sin(6.43*t+seed+edge)+seed;
      const twist=.317*sin(5.961*a+3.432*t+seed)+.264*cos(11.461*a-2.013*t);
      const flute=sin(fold+twist)*.041+cos(1.714*fold-t)*.017+.0083*sin(3.68*fold+t*1.711);
      const drift=sin(PI*t)*(.067*cos(seed+2.7*t)-.021*sin(4*PI*t));
      const q=ease(t*2.773);
      // The hidden length in a fold is taken out of its projected width.
      const narrow=(weighted?.13:.041)*q*loose;
      let X=edge*(.5*w-narrow)+dx*edge+drift;
      let Y=h*t-.062*span*loose*(1-t)**3-.064*span*sin(PI*t);
      const bias=.015*sin(13.4*a-1.807*t+seed)+.009*sin(32.58*a+2.518*t-seed*.291);
      let Z=dz+loose*(flute*(weighted?3.04:1.382+.416*q)+drift+bias*span+
        .047*sin(edge*1.56-.7+seed)*(1-t));
      Y+=loose*(.023*edge*cos(seed)-.014*cos(fold+twist))*(1-t)**4;
      let g=h*t;
      if(j<0){
        const r=-j;
        Z-=[0,.006,.017,.024][r];Y+=[0,-.01,-.007,.036][r];g=Y;
      }else if(j>rows){
        const r=j-rows,angle=PI*min(r,6)/6;
        Y+=(.059+dz)*sin(angle)-(r>6?.169:0);
        Z=(.059+dz)*cos(angle)-.059;
        g+=angle*.059;
      }
      return [X,Y,Z,a+dx*edge/w,max(0,g)/w];
    });
    lay(name,0,bottom,0,1,1,1,weighted?b.vermilion:(id%3?b.wine:b.madder),weighted?mat.damaskSilk:mat.gauze);
    // Both drops on one side of the door share a spindle across the gap.
    if(kind===0&&id%2!==0)return;
    const shaft=kind?w:2*w+p.entry.gap;
    const y=ceiling-.136,centre=kind?0:Math.sign(x)*(shaft-w)/2;
    lay('pole',centre,y,-.059,.096,shaft+.326,.096,b.brass,mat.bronze,PI/2);
    for(const s of sides){
      const U=centre+s*(shaft/2+.102);
      lay('orb',centre+s*(shaft*.5+.188),y,-.059,.125,.116,.116,b.leaf,mat.gilt);
      lay('stile',U,y+.189,-.059,.081,.423,.095,b.ochre,mat.bronze);
      lay('plate',U,y+.239,-.059,.19,.16,.139,b.leaf,mat.gilt);
    }
  }
  taijiDrapes.forEach((v,i)=>hang(i,...v));
  // Drawn back at the north wall. The tall double fold leaves the seat
  // visible from the courtyard; the opening has no scripted movement.
  const ceiling=15.082,z=-16.83;
  for(const s of sides){
    hang(s>0?21:20,s*5.511,z,0,1.614,p.top+.318,ceiling,2);
    hang(s>0?23:22,s*6.825,z-.716,.26*s,1.416,p.top+.322,ceiling+.069,2);
  }
}
