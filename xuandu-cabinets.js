// The floor of the study is the vertical datum. All furniture bays face +d.
function xuanduCabinets(a){
  const {geo,mat,sides,roundBeam,line,surfaceGeometry}=a;
  const {sin,cos,PI,abs,max,min}=Math;
  const {dais}=xuanduPlan.study,p=xuanduPaint;
  const ink=0x362b26,elm=0x563a2b,walnut=0x6b4b36,wire=0x9b7948;
  const reed=0xb79261,cream=0xdacbae,celadon=0x608077,blue=0x445962;
  const bay=(x,z,yaw=0)=>courtBay(a,x,z,yaw);
  const pole=(A,B,r,c=elm,k=mat.oak)=>roundBeam(A,B,r,c,k,'pole');
  function rod({at,lay},x,y,z,w,r){
    pole(at(x-w/2,y,z),at(x+w/2,y,z),r,ink,mat.inkwood);
    for(const s of sides){
      const u=x+s*(w/2-.029);
      lay('pole',u,y,z,2.35*r,.041,2.35*r,wire,mat.bronze,PI/2);
      lay('bead',u+s*.029,y,z,.032,2.26*r,2.26*r,walnut,mat.lacquer);
    }
  }

  // Continuous tube over the spindle, a weighted fall and a return inside
  // the hem. The two faces meet along the cut edges. Border yarns occupy
  // their own cells so there is no second surface fighting the silk.
  function silk({lay},key,x,y,z,w,h,r,colour,binding,thread,phase,full=false){
    const n=full?32:20,m=full?24:14,end=10+m;
    const stops=[0,.011,.036,.042];
    for(let i=1;i<n-6;i++)stops.push(.042+.916*i/(n-6));
    stops.push(.958,.964,.989,1);
    const hem=.009,thick=.0017;
    function stitch(i,j,f){
      const u=stops[i],q=2*u-1;
      if(j<10){
        const angle=-PI/2+max(0,j-2)*PI/8;
        return [q*w/2,(r+f*thick)*cos(angle)-max(0,2-j)*.048,(r+f*thick)*sin(angle)];
      }
      const t=min(j-10,m)/m;
      const weight=t*t*(3-2*t),free=sin(PI*t);
      const a=PI*q+.37*free+.19*q*sin(5*t+phase);
      const bend=.029*sin(1.43*a+phase)+.016*cos(3.87*a-.53*t+phase)+.006*sin(7*a+t);
      const wave=.047*free+.023*weight;
      const angle=max(0,j-end)*PI/6;
      return [q*w*(.5-.014*weight)+w*wave*.39*sin(4*t+phase),
        -h*t-w*(.015*(1-q*q)*free+.014*weight*sin(2.1*a+phase)+.011*q*weight)
          -(hem+f*thick)*sin(angle),
        r+w*((1-(1-t)**3)*bend+wave*cos(4*t+phase)+.012*q*q*weight)
          +(hem+f*thick)*cos(angle)-hem];
    }
    const batches=[colour,binding,thread].map(c=>({c,xyz:[],uv:[],idx:[],ids:new Map()}));
    function quad(tone,edge,...corners){
      const {xyz,uv,idx,ids}=batches[tone];
      const [A,B,C,D]=corners.map(([i,j,f])=>{
        const id=(i+j*(n+1))*16+edge*2+f;
        if(!ids.has(id)){
          ids.set(id,xyz.length/3);
          xyz.push(...stitch(i,j,f));
          uv.push(stops[i],(j-10)*h/(m*w));
        }
        return ids.get(id);
      });
      idx.push(A,B,C,A,C,D);
    }
    for(let j=0;j<end+6;j++){
      for(let i=0;i<n;i++){
        const side=min(i,n-1-i),band=min(j-10,end-1-j);
        let tone=side===2||band===1?2:side<2||band<=0?1:0;
        if(full&&band===3&&side>3&&side%3!==0)tone=2;
        quad(tone,0,[i,j,1],[i,j+1,1],[i+1,j+1,1],[i+1,j,1]);
        quad(tone,0,[i,j,0],[i+1,j,0],[i+1,j+1,0],[i,j+1,0]);
        if(!j)quad(1,1,[i,0,1],[i+1,0,1],[i+1,0,0],[i,0,0]);
        if(j===end+5)quad(1,2,[i,j+1,1],[i,j+1,0],[i+1,j+1,0],[i+1,j+1,1]);
      }
      quad(1,3,[0,j,1],[0,j,0],[0,j+1,0],[0,j+1,1]);
      quad(1,4,[n,j,1],[n,j+1,1],[n,j+1,0],[n,j,0]);
    }
    for(const [i,{c,xyz,uv,idx}]of batches.entries()){
      const id='xtShelf'+key+i;
      geo[id]=surfaceGeometry(xyz,uv,idx);
      lay(id,x,y-.08*r,z,1,1,1,c,mat.cotton);
    }
  }

  function westWindow(){
    const b=bay(-3.96,-2.584,1.465),{at,lay}=b;
    const y=3.642;
    rod(b,0,y,0,1.558,.025);
    silk(b,'Hanging',0,y,0,1.107,1.979,.026,0x778f91,0x345651,0x998e6c,1.4,true);
    for(const s of sides){
      // The ties land on the two existing ceiling joists.
      const u=s*.693,[x]=at(u,y,0);
      const joist=s>0?-3.093:-2.108;
      a.put('plate',x,3.801,joist,.109,.025,.087,p.iron,mat.bronze);
      a.put('pin',x,3.773,joist,.031,.044,.031,wire,mat.bronze);
      for(const f of sides){
        pole([x,3.76,joist],at(u,y,f*.023),.0047,reed,mat.cotton);
      }
      lay('pole',u,y,0,.058,.025,.058,reed,mat.cotton,PI/2);
    }
  }

  // A shaped shoulder carries the ends of both free-standing clothes rails.
  const shoulder=courtCasting(a,'xtShelfShoulder');
  shoulder.pair([[.003,.175,0,.019,.018],[.031,.103,0,.022,.021],
        [.079,.062,0,.016,.019],[.12,.048,0,.012,.017],[.143,.024,0,.009,.014]],elm,mat.oak,[],3);
  function trestle({at,lay},yaw,span,top,foot){
    const base=dais;
    for(const s of sides){
      const x=span*s;
      shoulder.finish(...at(x,base+.058,0),yaw+PI/2);
      for(const f of sides)
        lay('plate',x,base+.014,f*(foot/2-.041),.084,.028,.071,ink,mat.inkwood);
      lay('plate',x,base+.044,0,.08,.044,foot,elm,mat.oak);
      lay('plate',x,base+.069,0,.085,.012,foot*.71,wire,mat.bronze);
      lay('stile',x,base+.067+(top-base-.067)/2,0,.047,top-base-.067,.048,ink,mat.inkwood);
      for(const y of [base+.096,base+.157,top-.109,top-.025])
        lay('plate',x,y,0,.056,.016,.057,wire,mat.bronze);
      lay('bead',x,top+.023,0,.048,.059,.048,walnut,mat.lacquer);
    }
    lay('rail',0,base+.139,0,span*2,.041,.034,elm,mat.oak);
  }

  function deskSilk(){
    const b=bay(-1.766,-3.513),{at,lay}=b;
    trestle(b,0,.561,1.832,.358);
    const crest=courtCasting(a,'xtShelfArm');
    crest.leaf([[-.694,-.006,0,.022,.024],[-.468,-.013,0,.019,.022],
      [-.092,.003,0,.017,.021],[.184,.033,0,.019,.021],[.457,.094,0,.026,.027],
      [.553,.11,0,.034,.026],[.633,.152,0,.016,.019]],ink,mat.inkwood,[[0,.0028,wire,mat.bronze]],5);
    crest.finish(...at(0,1.827,0));
    lay('stile',.561,1.891,0,.034,.126,.042,elm,mat.oak);
    rod(b,-.106,1.714,0,1.221,.015);
    silk(b,'Ivory',-.132,1.714,0,.765,.903,.0157,0xc5cec4,0x94aaa2,0xb5b697,3.252);
    for(const u of [-.584,.389]){
      const h=u<0?1.815:1.908;
      for(const f of sides)pole(at(u,h,0),at(u,1.712,f*.013),.0035,wire,mat.cotton);
      lay('pole',u,1.714,0,.037,.02,.037,wire,mat.bronze,PI/2);
    }
    // A second spindle passes through two tenons ahead of the upper cloth.
    for(const s of sides){
      lay('plate',s*.561,1.33,.063,.034,.036,.148,elm,mat.oak);
      lay('pin',s*.561,1.336,.135,.022,.024,.022,wire,mat.bronze,0,PI/2);
    }
    rod(b,.056,1.33,.11,1.374,.017);
    silk(b,'Linen',.153,1.33,.11,.649,.554,.018,0xd3d8ca,0x9cae9f,0xbeb998,4.6);
  }

  function robe(){
    const yaw=-.675,b=bay(3.412,-2.788,yaw),{at,lay}=b;
    trestle(b,yaw,.348,2.208,.436);
    rod(b,0,2.206,0,1.065,.026);
    silk(b,'Sash',-.045,2.206,0,.431,1.355,.027,0x53796f,0x354c4a,0xb29b67,.59);
    // Loose ties, glazed beads and a silk hank hang from the forward peg.
    const x=.349,z=.22,y=1.616;
    pole(at(x,2.145,0),at(x,2.145,z+.033),.014);
    lay('bead',x,2.15,z+.034,.042,.051,.042,wire,mat.bronze);
    for(const s of sides){
      pole(at(x,2.146,z+s*.016),at(x,y+.053,z),.0036,0x467b72,mat.cotton);
    }
    pole(at(x,y+.077,z),at(x,y-.141,z),.005,p.patina,mat.cotton);
    for(const [dy,d,c]of [[.064,.031,p.celadon],[0,.098,0x6eae99],[-.073,.042,0x4d8a83],
        [-.117,.03,0x96b99e]]){
      lay('bead',x,y+dy,z,d,d*1.06,d,c,mat.china);
      lay('pole',x,y+dy-d*.493,z,d*.64,.009,d*.64,wire,mat.bronze);
    }
    lay('silkKnot',x,y-.139,z,.096,.351,.096,0x30556b,mat.cotton);
    lay('silkThreads',x,y-.139,z,.096,.351,.096,0x497789,mat.cotton);
    lay('pole',x,y-.219,z,.064,.019,.064,wire,mat.bronze);
  }

  // Stiles pass through the shelves. Each deck has a recessed apron,
  // end-grain pegs and a narrow moulding just below the reading surface.
  const knee=courtCasting(a,'xtShelfKnee');
  knee.leaf([[0,-.142,0,.019,.02],[.025,-.089,0,.017,.022],[.079,-.058,0,.012,.019],
    [.156,-.046,0,.009,.018],[.199,-.023,0,.007,.018]],elm,mat.oak,[[0,.002,wire,mat.bronze]],3);
  function framework(b,yaw,width,depth,floor,levels,cells){
    const {at,lay}=b,half=width/2-.054,side=depth/2-.055,top=levels.at(-1);
    for(const s of sides){
      const x=s*half;
      for(const f of sides){
        const d=f*side;
        lay('stile',x,(floor+top-.038)/2,d,.052,top-floor-.056,.057,ink,mat.inkwood);
        lay('plate',x,floor+.021,d,.069,.042,.076,elm,mat.oak);
        lay('plate',x,floor+.044,d,.064,.009,.066,wire,mat.bronze);
        knee.finish(...at(x,top,d),s<0?yaw:yaw+PI);
      }
      for(const y of [floor+.107,top-.077]){
        lay('rail',x,y,0,.041,.052,2*side,elm,mat.oak);
        for(const f of sides)
          lay('pin',x,y,f*(side+.029),.014,.008,.014,walnut,mat.oak,0,PI/2);
      }
    }
    for(const [j,y]of levels.entries()){
      const rim=y===top||j===0;
      lay('rail',0,y-.021,0,width-(rim?0:.06),.042,depth-(rim?0:.062),walnut,mat.oak);
      for(const s of sides){
        const d=s*(side+(rim?.048:.019));
        lay('box',0,y-.028,d,width-(rim?.012:.068),.005,.018,wire,mat.bronze);
        lay('rail',0,y-.056,s*side,half*2,.034,.034,elm,mat.oak);
        for(const f of sides)
          lay('plate',s*half,y-.054,f*(side+.028),.023,.019,.01,walnut,mat.oak);
      }
      if(!j)continue;
      const bottom=levels[j-1],h=y-bottom-.042,cy=bottom+h/2;
      for(let i=1;i<cells;i++)
        lay('stile',2*half*(i/cells-.5),cy,0,.035,h,depth-.147,elm,mat.oak);
      // Alternate an open back and a shallow panel to retain the rolls.
      if(j%2){
        lay('rail',0,cy,-side,2*half-.024,h,.022,0x48362d,mat.inkwood);
        for(const s of sides)
          lay('rail',0,cy+s*(h/2-.038),-side+.011,half*2,.024,.026,elm,mat.oak);
      }else lay('rail',0,bottom+.082,-side,2*half,.055,.033,ink,mat.inkwood);
    }
    if(levels.length===1)
      lay('rail',0,floor+.107,-side,2*half,.05,.038,elm,mat.oak);
  }

  function books({at,lay},x,y,z,count,seed){
    const colours=[blue,0x70503a,0x4f6863,0x72674f,0x394654];
    const start=y;
    for(let i=0;i<count;i++){
      const k=i+seed,u=x+.009*sin(2.12*k),d=z;
      const w=.347-.013*i,h=.037+.005*cos(k),l=.286;
      const col=colours[k%colours.length];
      lay('box',u,y+h/2,d,w-.01,h-.006,l-.009,cream,mat.folio);
      lay('box',u,y+h*.63,d,w-.009,.0014,l-.007,0xb8a582,mat.folio);
      for(const f of sides)
        lay('rail',u,y+h/2+f*(h/2-.002),d,w,.004,l,col,mat.cotton);
      const spine=u-w/2+.005;
      lay('box',spine,y+h/2,d,.011,h-.002,l-.001,col,mat.cotton);
      if(i===count-1){
        lay('box',spine+.018,y+h+.0005,d,.002,.0016,l-.027,cream,mat.cotton);
        for(let j=-2;j<=2;j++){
          const t=d+j*(l-.028)/4;
          lay('box',spine+.006,y+h+.0005,t,.026,.0017,.0024,cream,mat.cotton);
          lay('box',spine-.006,y+h/2,t,.002,h+.001,.0024,cream,mat.cotton);
        }
        lay('box',u+w/2-.043,y+h+.001,d-.021,.039,.002,l*.54,p.pale,mat.folio);
        for(const s of sides)
          lay('box',u+w/2-.043+s*.017,y+h+.002,d-.021,.0014,.0006,l*.51,col,mat.cotton);
      }
      y+=h;
    }
    // The ochre fastening goes round the stack, with a projecting bone toggle.
    const u=x-.051;
    for(const s of sides)
      lay('plate',u,start+(y-start)/2,z+s*.145,.027,y-start,.006,reed,mat.cotton);
    lay('box',u,y+.002,z,.027,.004,.296,reed,mat.cotton);
    lay('box',u,start+.001,z,.027,.002,.296,reed,mat.cotton);
    pole(at(u-.028,y-.033,z+.151),at(u+.028,y-.033,z+.151),.0055,p.pale,mat.folio);
    lay('plate',u,y-.033,z+.152,.014,.018,.009,elm,mat.lacquer);
  }

  // Bound scrolls lie in a grooved cradle, their rollers facing the aisle.
  function rolls({lay},x,y,z,n){
    const r=.044,d=.371,pitch=.092;
    lay('rail',x,y+.012,z,n*pitch+.046,.024,.23,elm,mat.oak);
    for(const s of sides){
      lay('rail',x+s*(n*pitch/2+.006),y+.037,z,.017,.037,.221,walnut,mat.lacquer);
    }
    for(let j=0;j<2*n-1;j++){
      const upper=j>=n,u=x+pitch*(upper?j-n-(n-2)/2:j-(n-1)/2);
      const h=y+.0255+r+(upper?.07846:0),v=z+.007*cos(2*j),col=j%3===0?0xc5b48f:cream;
      lay('pole',u,h,v,2*r,d,2*r,col,mat.folio,0,PI/2);
      lay('pole',u,h,v,.027,d+.057,.027,ink,mat.inkwood,0,PI/2);
      lay('pole',u,h,v,2*r+.003,.028,2*r+.003,j%2?reed:celadon,mat.cotton,0,PI/2);
      for(const f of sides){
        lay('pole',u,h,v+f*(d/2-.016),2*r+.001,.009,2*r+.001,wire,mat.cotton,0,PI/2);
        lay('pole',u,h,v+f*(d/2+.004),.043,.008,.043,walnut,mat.lacquer,0,PI/2);
        lay('pin',u,h,v+f*(d/2+.026),.031,.011,.031,wire,mat.bronze,0,PI/2);
      }
    }
  }

  // The large open case has four independent sides, a lining and a lid
  // turning around the actual centre of the two bronze hinges.
  function casework({at,lay},x,y,z,w,d,h,open=false){
    const front=z+d/2,back=z-d/2,half=w/2;
    const wall=open?.026:.017;
    lay('rail',x,y+.012,z,w,.024,d,elm,mat.oak);
    const edge=y+h;
    if(open){
      for(const s of sides){
        lay('rail',x,y+h/2,z+s*(d-wall)/2,w-.004,h-.015,wall,elm,mat.oak);
        lay('plate',x+s*(w-wall)/2,y+h/2,z,wall,h-.012,d-.044,elm,mat.oak);
        lay('rail',x,edge-.011,z+s*(d-wall)/2,w,.022,wall+.004,walnut,mat.lacquer);
        lay('rail',x+s*(w-wall)/2,edge-.011,z,wall+.004,.022,d-2*wall,walnut,mat.lacquer);
      }
      lay('plate',x,y+.029,z,w-.054,.013,d-.054,0x436257,mat.cotton);
    }else{
      lay('plate',x,y+(h+.021)/2,z,w-.007,h-.021,d-.007,0x3c3933,mat.inkwood);
      lay('rail',x,edge-.015,z,w,.018,d,walnut,mat.oak);
    }
    const theta=open?-1.954:0;
    function lid(shape,u,v,t,sw,sh,sd,c,k){
      lay(shape,x+u,edge+.007+v*cos(theta)-t*sin(theta),
        back+t*cos(theta)+v*sin(theta),sw,sh,sd,c,k,0,theta);
    }
    lid('rail',0,.008,d/2,w+.012,.03,d+.009,elm,mat.oak);
    lid('plate',0,.025,d/2,w-.036,.012,d-.047,walnut,mat.lacquer);
    if(open){
      lid('plate',0,-.008,d/2,w-.074,.012,d-.074,0x6b5241,mat.oak);
      for(const f of sides){
        lid('box',0,-.014,d/2+f*(d/2-.054),w-.103,.003,.004,wire,mat.bronze);
        lid('box',f*(half-.053),-.014,d/2,.004,.003,d-.104,wire,mat.bronze);
      }
    }
    for(const s of sides){
      const u=x+s*w*.31;
      pole(at(u-.04,edge+.007,back),at(u+.04,edge+.007,back),.011,wire,mat.bronze);
      lay('plate',u,edge-.027,back,.068,.063,.009,p.iron,mat.bronze);
      lid('plate',s*w*.31,.032,.037,.048,.006,.072,wire,mat.bronze);
      lay('plate',x+s*(half-.029),y+h/2,front,.034,h-.008,.007,p.iron,mat.bronze);
      for(const f of sides)
        lay('bead',x+s*(half-.029),y+h/2+f*h*.31,front+.004,.009,.009,.006,wire,mat.gilt);
      lid('plate',s*(half-.029),.023,d/2,.034,.005,d+.009,wire,mat.bronze);
    }
    lay('plate',x,edge-.05,front+.002,.084,.084,.009,wire,mat.bronze,PI/4);
    lay('plate',x,edge-.05,front+.007,.04,.052,.006,p.iron,mat.bronze);
    lay('pin',x,edge-.049,front+.017,.019,.021,.019,wire,mat.bronze,0,PI/2);
    lid('plate',0,.008,d+.004,.047,.038,.011,p.iron,mat.bronze);
    if(!geo.xtShelfPull)geo.xtShelfPull=new a.T.TorusGeometry(1,.142,6,16);
    lay('xtShelfPull',x,edge-.075,front+.024,.021,.029,.023,wire,mat.bronze);
  }

  function brushPot({at,lay},x,y,z){
    const id='xtShelfBrushPot';
    if(!geo[id]){
      const section=[[.064,0],[.078,.002],[.081,.012],[.077,.02],[.083,.128],
        [.089,.167],[.087,.177],[.078,.177],[.076,.157],[.068,.024],[.064,.018],[.064,0]];
      a.turned(id,section,24);
      geo[id].normalizeNormals();
    }
    lay(id,x,y,z,1,1,1,0x759488,mat.china);
    lay('pole',x,y+.01,z,.134,.018,.134,0x789488,mat.china);
    for(const [h,d]of [[.014,.161],[.148,.173],[.167,.18]])
      lay('pole',x,y+h,z,d,.004,d,wire,mat.bronze);
    for(let i=0;i<5;i++){
      const t=2.399*i,L=.337+.063*sin(i*1.7);
      const pos=q=>at(x+(.027+q*.052)*cos(t),y+.018+q*L,z+(.027+q*.061)*sin(t));
      pole(pos(0),pos(.829),.008,i%2?walnut:ink,mat.lacquer);
      pole(pos(.78),pos(.818),.0098,wire,mat.bronze);
      pole(pos(.812),pos(.865),.01,ink,mat.inkwood);
      line(q=>pos(.865+.135*q),6,q=>.011-.01*q*q,i%2?0x5f5544:0x968971,mat.cotton,'pin');
    }
  }

  function cabinets(){
    const east=-PI/2,west=PI/2;
    const front=bay(3.533,-1.136,east);
    framework(front,east,.696,.583,0,[.172,.569,.974,1.376,1.817,2.207],1);
    casework(front,0,.172,.021,.461,.348,.222);
    rolls(front,-.017,.569,.012,4);
    books(front,.031,.974,.043,5,1);
    casework(front,-.012,1.376,.029,.396,.304,.171);
    rolls(front,.007,1.817,-.011,3);

    const back=bay(3.509,-4.712,east);
    framework(back,east,2.157,.577,dais,[.554,.953,1.366,1.77],3);
    for(const x of [-.682,.682]){
      casework(back,x,.554,.035,.522,.371,.255);
      if(x<0){
        rolls(back,x,.953,.004,4);
        books(back,x,1.366,.035,4,1);
      }else{
        books(back,x,.953,.052,5,3);
        rolls(back,x,1.366,.009,3);
      }
    }
    books(back,.019,.554,.047,5,2);
    casework(back,0,.953,.012,.416,.335,.16);
    books(back,-.053,1.366,.054,3,4);
    brushPot(back,.793,1.77,.037);

    const sill=bay(-3.823,-3.054,west);
    framework(sill,west,1.762,.589,dais,[.898],1);
    rolls(sill,-.556,.898,.022,3);
    brushPot(sill,-.181,.898,-.054);
    books(sill,.141,.898,.076,4,3);
    casework(sill,.579,.898,-.044,.346,.286,.133);

    const trunk=bay(-3.745,-4.944,west);
    framework(trunk,west,1.523,.586,dais,[.591],1);
    casework(trunk,0,.591,0,1.368,.509,.254,true);
    casework(trunk,-.348,.6265,.014,.471,.332,.214);
    rolls(trunk,.031,.6265,.002,2);
    books(trunk,.396,.6265,.025,6,0);
  }
  westWindow();
  deskSilk();
  robe();
  cabinets();
}
