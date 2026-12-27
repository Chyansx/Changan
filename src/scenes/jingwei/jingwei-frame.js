// The long openwork frieze is carried outside the six piers. The ends
// of the transverse beams pick up the gallery roof and the banner rails.
function jingweiFrame(work){
  const {T,geo,put,mat,sides,box}=work;
  const {PI,abs,ceil}=Math,angle=PI/2;
  const p=jingweiPlan,{steel,gilt,lacquer}=mat;
  const beam=0x422b2b,red=0x62322d,ink=0x27232c,ridge=0x30222a;
  const copper=0x94613a,bronze=0x724934,brass=0xc58a4a;
  const centre=(p.front+p.back)/2,length=p.front-p.back+.19;
  // This pierced spandrel sits on two of the short uprights over the lintel.
  const spandrel=new T.Shape();
  spandrel.moveTo(-.5,1);
  spandrel.lineTo(-.5,.008);
  spandrel.lineTo(-.456,.008);
  spandrel.bezierCurveTo(-.452,.697,-.255,.902,0,.902);
  spandrel.bezierCurveTo(.255,.902,.452,.697,.456,.008);
  spandrel.lineTo(.5,.008);
  spandrel.lineTo(.5,1);
  spandrel.closePath();
  geo.jwCove=new T.ExtrudeGeometry(spandrel,
    {curveSegments:7,depth:.17,bevelSegments:1,bevelThickness:.012,bevelSize:.006});
  geo.jwCove.translate(0,0,-.085);
  // Three gilt seed cases share a silhouette with the stitching on the
  // hem. A narrow edge remains raised around the dark heart of each lobe.
  function blossom(key,scale){
    const paths=[];
    for(const s of [-1,0,1]){
      const lobe=new T.Shape(),r=abs(s),a=s*1.117;
      const X=.034*s,Y=.009-.026*r;
      const h=.264-.029*r,w=.128-.006*r;
      function at(u,y){
        return [X+scale*(w*u*Math.cos(a)+h*y*Math.sin(a)),
          Y+scale*(-w*u*Math.sin(a)+h*y*Math.cos(a))];
      }
      lobe.moveTo(...at(0,.026));
      lobe.bezierCurveTo(...at(-.812,.274),...at(-.611,.629),...at(-.132,.886));
      lobe.lineTo(...at(0,.997));
      lobe.bezierCurveTo(...at(.321,.743),...at(1.041,.411),...at(0,.026));
      paths.push(lobe);
    }
    const slab=geo[key]=new T.ExtrudeGeometry(paths,{depth:.014,bevelEnabled:false,curveSegments:4});
    slab.translate(0,0,-.006);
  }
  blossom('jwBlossom',1);
  blossom('jwRecess',.727);
  geo.jwFrieze=chamferedBlock(T,.0007,.021,.027);

  // Three stringers run behind the nearest piers. In the next bay
  // the lower two stop in the capitals, opening the view to the windows.
  const rows=[6.037,6.928,7.924];
  for(const s of sides){
    const px=s<0?p.piers[0][0]:p.piers[1][0],x=px+s*.704;
    const zs=[p.back+.152,...p.piers.filter(([u])=>s*u>0).map(a=>a[1]).sort((a,b)=>a-b),p.front-.12];
    const bay=courtBay(work,x,0,-s*angle);
    const lay=(shape,z,h,d,w,H,t,c,k=lacquer)=>bay.lay(shape,s*z,h,d,w,H,t,c,k);
    const mid=(zs[1]+zs[2])/2,opening=zs[2]-zs[1];
    const start=centre-length/2,end=centre+length/2;
    const spans=[[start,zs[1]+.101],[zs[2]-.101,end]];
    for(const [j,y]of rows.entries()){
      const runs=j===2?[[start,end]]:spans;
      for(const [a,b]of runs){
        const z=(a+b)/2,w=b-a;
        lay('jwFrieze',z,y,0,w,.476+.02*j,.352,ridge);
        lay('rail',z,y+.013,.179,w,.019,.016,brass,gilt);
        lay('rail',z,y+.235+.01*j,.012,w,.048,.383,beam);
        lay('rail',z,y-.223-.01*j,.009,w,.045,.367,0x211c23);
      }
    }
    lay('jwFrieze',mid,7.518,0,opening,.302,.232,beam);
    lay('rail',mid,7.374,.013,opening,.04,.268,copper,gilt);
    lay('rail',mid,7.436,.116,opening,.016,.018,brass,gilt);
    for(let i=1;i<zs.length;i++){
      const left=zs[i-1],right=zs[i],len=right-left;
      const count=ceil(len/2.132),pitch=len/count;
      for(let j=0;j<count;j++){
        const a=left+pitch*j,z=a+pitch*.5;
        lay('jwCove',z,8.166,0,pitch-.025,1.173,1,beam);
        lay('stile',a,8.767,0,.132,1.212,.233,ridge);
        if(!j||i!==2&&j%2===0){
          lay('stile',a,7.002,-.033,.315,2.833,.362,beam);
          for(const y of [6.481,7.414]){
            lay('plate',a,y,.145,.594,.284,.121,bronze,gilt);
            lay('plate',a,y,.202,.531,.245,.031,0x483031);
            lay('plate',a,y,.219,.463,.176,.013,copper,gilt);
            lay('plate',a,y,.229,.434,.156,.013,ink,steel);
            lay('shield',a,y,.241,.205,.251,.049,brass,gilt);
          }
        }
      }
      const motifs=Math.max(1,Math.round(len/4.44)),levels=i===2?[rows[2]]:rows;
      for(let j=0;j<motifs;j++){
        const z=left+(j+.11)*len/motifs;
        for(const y of levels){
          lay('jwBlossom',z,y-.084,.183,1.047,1.111,1.293,brass,gilt);
          lay('jwRecess',z,y-.06,.196,1.047,1.111,1.,0x623a31);
          lay('bead',z,y+.042,.205,.05,.077,.025,bronze,gilt);
        }
      }
    }
    // A stepped stack of bearing blocks carries the cross beam at each capital.
    for(const z of zs.slice(1,-1)){
      lay('stile',z,7.475,-.192,.43,3.913,.368,0x341e24);
      for(const [y,w,h,d,c,k]of [[9.454,1.699,.183,1.583,beam,lacquer],
        [9.592,1.823,.112,1.701,bronze,gilt],[9.753,1.991,.221,1.624,ridge,lacquer],
        [9.964,1.621,.221,1.478,red,lacquer],[10.124,2.257,.137,2.027,beam,lacquer],
        [10.318,2.524,.272,2.174,ridge,lacquer]]){
        lay('plate',z,y,.71,w,h,d,c,k);
      }
    }
    lay('jwFrieze',centre,9.726,0,length,.824,.733,beam);
    lay('rail',centre,9.344,.009,length,.067,.783,ink,steel);
    lay('rail',centre,9.447,.376,length,.032,.031,copper,gilt);
    lay('jwFrieze',centre,10.655,.36,length,1.096,1.596,beam);
    lay('rail',centre,10.264,.516,length,.217,1.127,ridge);
    // Outer purlins parallel the paper windows.
    lay('jwFrieze',centre,10.571,-3.22,length,.826,.571,ridge);
  }

  const timberSpan=2*p.width+.233;
  const trusses=[p.back+.594,-19.348,-14.873,-8.33,-1.785,5.138,12.79,18.066,p.front-.46];
  for(const z of trusses){
    put('jwFrieze',0,10.887,z,timberSpan,.976,.852,beam,lacquer);
    put('jwFrieze',0,9.985,z,timberSpan,.882,.722,red,lacquer);
    put('rail',0,9.613,z,timberSpan,.146,.792,bronze,gilt);
    put('jwFrieze',0,9.398,z,timberSpan,.347,.814,ridge,lacquer);
    put('rail',0,9.231,z,timberSpan,.089,.852,ink,steel);
    for(const x of [-10.2,-6.109,6.109,10.2]){
      put('plate',x,9.415,z,.774,.435,.881,0x49302a,lacquer);
      for(const s of sides)put('stile',x+.31*s,9.404,z,.062,.409,.895,copper,gilt);
    }
  }
  // Coffers and ribs are visible when looking up from a writing seat.
  box(0,11.528,centre,timberSpan,.521,length,0x382629,lacquer);
  for(let i=-6;i<=6;i++){
    put('jwFrieze',2*i,11.154,centre,length,.269,.23,red,lacquer,angle);
    put('rail',2*i,11.032,centre,length,.036,.248,ink,steel,angle);
    put('rail',2*i,11.008,centre,length,.023,.052,bronze,gilt,angle);
  }
  for(let i=1;i<trusses.length;i++){
    const z=trusses[i-1],d=trusses[i]-z,n=ceil(d/1.94);
    for(let k=1;k<n;k++){
      put('rail',0,11.187,z+d*k/n,timberSpan,.187,.178,beam,lacquer);
    }
  }
}

function jingweiStandards(work){
  const {mat,put,sides,turned}=work;
  const {banner}=courtSilk(work,mat.flag);
  const gold=0xc09253;
  turned('jwCord',[[.006,0],[.012,.013],[.012,.079],[.015,.084],[.015,.107],
    [.031,.117],[.033,.139],[.029,.154],[.015,.172],[.014,.192],[.006,.202]],12);
  function standard(id,x,z,w,y,yaw,cut,phase,colour,top=9.187,setback=.033){
    const [u,h,v]=banner(id,x,y,z,w,top,yaw,cut,setback,phase,colour);
    const d=w*.234,l=w*.574,grip=d/.117;
    put('jwCord',u,h+.016,v,grip,1,grip,gold,mat.gilt,0,Math.PI);
    put('bead',u,h-.057,v,.053,.069,.056,0x8c3624,mat.lacquer);
    put('silkKnot',u,h-.146,v,d,l,d,0x443832,mat.tassel,yaw);
    put('silkThreads',u,h-.146,v,d,l,d,0x29282d,mat.tassel,yaw);
    put('pole',u,h-.146-.232*l,v,d*.493,l*.071,d*.493,gold,mat.gilt);
  }
  for(const s of sides){
    for(let i=0;i<3;i++){
      const left=s<0,id=(left?'W':'E')+i;
      const x=left?[-5.982,-5.149,-4.446][i]:[5.312,4.633,4.014][i];
      const y=left?[3.652,4.946,6.283][i]:[3.969,5.107,6.174][i];
      const z=-1.506-i*.263,w=left?.636:.552;
      const yaw=-s*(.093-i*.044),bias=s*(.013+.004*i);
      const phase=.488+1.717*i+.316*s,colour=left?0x2d2932:0x282736;
      standard(id,x,z,w,y,yaw,bias,phase,colour);
      standard(id,x,z-13.088,w,y,yaw,bias,phase,colour);
    }
    // The pair by the door frames the approach. Its hems clear the
    // frieze below and the central path at standing eye level.
    const x=s>0?6.104:-5.94;
    const lintel=12.79;
    // A cheek covers the front of the cross beam. The shorter cloth
    // first hangs clear of the cheek, then falls back below the beam.
    put('rail',x,9.581,lintel+.447,1.228,.12,.166,0x37232a,mat.lacquer);
    standard('Door'+s,x,lintel,.803,7.211,-s*.044,-s*.032,.876+s,0x241e30,9.537,.539);
  }
}
