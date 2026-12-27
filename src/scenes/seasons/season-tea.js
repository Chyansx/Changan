// Small props are full meshes so the glaze highlights, cut rim of a
// cup and gap under the handle survive a low, oblique inspection.
function buildSeasonTea(kit){
  const {T,geo,mat,put,box,joinery,turned,disk,patch,line,brass,bronze,gold,sides}=kit;
  const {sin,cos,PI,max,pow}=Math,tau=2*PI;
  const {soil,table:[cx,cz]}=seasonPlan;
  const {board,metal,tableware}=mat;
  const rose=0x633226,walnut=0x3f2421,glaze=0x408c7f,enamel=0xc3cdac;
  const seat=soil+.057,top=seat+.418;
  // Plaited straw, folded cloth and the red binding along the edge.
  joinery(cx,seat-.028,cz,3.064,.056,1.472,0xb5834b,mat.matting);
  for(const s of sides){
    for(const u of [1.411,1.479]){
      box(cx+s*u,seat+.002,cz,.019,.006,1.422,0x86342a,board);
    }
    box(cx,seat+.002,cz+s*.682,3.001,.006,.034,rose,board);
    joinery(cx+s*1.048,seat+.049,cz,.671,.101,.732,0xb75935,mat.matting);
    joinery(cx+s*1.048,seat+.114,cz,.651,.046,.697,0xe6bf7e,mat.matting);
    for(const d of sides){
      box(cx+s*1.048,seat+.081,cz+d*.351,.616,.022,.015,0xdaad64,mat.metal);
    }
  }
  for(const [y,w,h,d,c,k] of [[.398,1.191,.04,.853,rose,board],[.372,1.154,.019,.814,brass,metal],
    [.349,1.121,.036,.778,walnut,board],[.309,1.034,.053,.711,rose,board]]){
    joinery(cx,seat+y,cz,w,h,d,c,k);
  }
  for(const i of sides)for(const j of sides){
    const x=cx+i*.467,z=cz+j*.297;
    joinery(x,seat+.153,z,.101,.303,.105,walnut,board);
    joinery(x,seat+.048,z,.132,.077,.124,bronze,metal);
    joinery(x,seat+.028,z,.157,.051,.141,rose,board);
    line(t=>[x-i*.227*t,seat+.176+.114*sin(1.57*t),z+j*.049],11,.025,rose,board);
    line(t=>[x-i*.227*t,seat+.157+.106*sin(1.57*t),z+j*.069],11,.006,brass,metal);
    put('shield',x,seat+.262,z+.056*j,.091,.146,.043,brass,metal);
  }
  for(const s of sides){
    box(cx,top+.002,cz+s*.391,1.137,.003,.004,brass,metal);
    box(cx+s*.566,top+.002,cz,.004,.003,.778,brass,metal);
  }
  const rot=(name,x,y,z,s,c,k=tableware)=>put(name,x,y,z,s,s,s,c,k);
  turned('cup',[[.001,.002],[.029,.001],[.032,.004],[.032,.009],[.028,.011],[.031,.016],
    [.047,.024],[.056,.036],[.061,.052],[.064,.068],[.063,.071],[.059,.071],[.057,.058],
    [.052,.041],[.043,.029],[.023,.022],[.001,.021]],42);
  turned('saucer',[[.001,0],[.054,0],[.058,.006],[.079,.009],[.094,.016],[.098,.02],
    [.098,.023],[.091,.021],[.082,.016],[.062,.013],[.041,.013],[.001,.014]],44);
  // Interpolate a melon-shaped profile instead of attaching raised stripes.
  const points=[[.001,0],[.066,.001],[.075,.007],[.076,.016],[.065,.023],[.092,.031],
    [.117,.047],[.137,.074],[.143,.108],[.131,.139],[.111,.163],[.079,.181],
    [.065,.191],[.064,.201],[.066,.204],[.068,.208],[.062,.212],[.059,.194],[.001,.18]];
  const section=new T.CatmullRomCurve3(points.map(([r,y])=>new T.Vector3(r,y,0)));
  patch('vessel',120,56,(u,t)=>{
    const a=tau*u,v=section.getPoint(t);
    const flute=.5-.5*cos(12*a);
    const r=v.x*(1-.037*flute**2*max(0,sin((v.y-.023)*PI/.157))**1.36);
    return [r*sin(a),v.y,r*cos(a),u,t];
  });
  turned('lid',[[.001,.201],[.074,.207],[.078,.214],[.075,.218],[.042,.23],
    [.018,.236],[.012,.241],[.013,.248],[.023,.253],[.021,.266],[0,.274]],46);
  const x=cx-.157,z=cz-.124;
  rot('vessel',x,top,z,1,glaze);
  rot('lid',x,top,z,1,glaze);
  for(const [y,d] of [[.007,.148],[.19,.131],[.214,.157],[.237,.036]]){
    put('ring',x,top+y,z,d,d,d,brass,metal,0,0,PI/2);
  }
  // The tapered spout has a dark inner wall. The handle is kept open.
  patch('spout',32,29,(u,t)=>{
    const a=tau*u,r=.013+.038*(1-t)**2+.004*t**12;
    const bend=t*1.41;
    return [.086+.176*t-.02*sin(PI*t)-r*cos(a)*sin(bend),
      .079+.146*t*t+.004*sin(2*PI*t)+r*cos(a)*cos(bend),r*sin(a),u,t];
  });
  rot('spout',x,top,z,1,glaze);
  put('bead',x+.26,top+.221,z,.029,.008,.029,walnut,board,0,-.169);
  put('ring',x+.262,top+.225,z,.035,.035,.035,gold,metal,0,-.16,PI/2);
  const handle=new T.CatmullRomCurve3([[.081,.174],[.168,.198],[.211,.171],
    [.209,.117],[.17,.071],[.092,.054]].map(([u,v])=>new T.Vector3(-u,v,0)));
  geo.grip=new T.TubeGeometry(handle,48,.0156,18,false);
  rot('grip',x,top,z,1,glaze);
  for(const t of [.237,.264,.732,.759]){
    const p=handle.getPointAt(t);
    const dir=handle.getTangentAt(t);
    put('ring',x+p.x,top+p.y,z,.032,.032,.032,brass,metal,PI/2,0,Math.atan2(-dir.y,dir.x));
  }
  for(const s of sides){
    const X=cx+s*.394,Z=cz+.044*s;
    rot('saucer',X,top,Z,1,enamel);
    rot('cup',X,top+.013,Z,1,s>0?glaze:enamel);
    for(const [h,d] of [[.021,.194],[.084,.124],[.023,.066]]){
      put('ring',X,top+h,Z,d,d,d,brass,metal,0,0,PI/2);
    }
    disk(X,top+.066,Z,.0578,.0014,0x854320,mat.tea);
    for(const j of [-1,0,1]){
      put('bead',X+.019*j,top+.0668,Z+.021*sin(j*2+s),.016,.0008,.003,0x673014,board,.69*j+.43*s);
    }
  }
  // A 24-division enamel inlay beside the cups. Its small index and the
  // controller select the same sector, including when the view is restored.
  const dialX=cx+.226,dialZ=cz-.182;
  disk(dialX,top+.009,dialZ,.128,.017,bronze,metal);
  disk(dialX,top+.019,dialZ,.12,.005,0x2e5554,mat.dial);
  for(const d of [.239,.22,.128,.061]){
    put('ring',dialX,top+.022,dialZ,d,d,d,brass,metal,0,0,PI/2);
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    box(dialX+.101*sin(a),top+.023,dialZ+.101*cos(a),.003,.005,i%6?.014:.032,i%6?brass:gold,metal,a);
  }
  put('bead',dialX,top+.026,dialZ,.045,.018,.045,0x9ce2cd,tableware);
  // Folded paper under a slightly irregular seal, with a beaten cord on
  // the lower fold. The small winged visitor is poised on the upper edge.
  const x0=cx+.054,z0=cz+.187,angle=-.171;
  const at=(u,v,w)=>[x0+u*cos(angle)+w*sin(angle),top+v,z0-u*sin(angle)+w*cos(angle)];
  joinery(...at(0,.004,0),.411,.007,.207,0xffe9bd,mat.paperFold,angle);
  for(const s of sides){
    line(t=>at(s*t*.201,.008,-.101*t),12,.00133,0xa57a56,board);
    line(t=>at(s*t*.201,.008,.098*t),12,.00096,0xb99164,board);
    box(...at(.183*s,.008,0),.002,.002,.198,0xb69360,metal,angle);
  }
  patch('imprint',48,8,(u,v)=>{
    const a=tau*u,r=v*(.036+.003*sin(5*a)+.003*cos(3*a));
    return [r*sin(a),.011+.004*sin(PI*pow(v,4)),r*cos(a),u,v];
  });
  rot('imprint',...at(0,.002,0),1,0xbd2819,mat.seal);
  put('ring',...at(0,.016,0),.048,.048,.048,0xe74428,mat.seal,0,0,PI/2);
  for(let j=0;j<5;j++){
    const a=j*tau/5;
    put('bead',...at(.011*sin(a),.014,.011*cos(a)),.009,.004,.016,0xf76233,mat.seal,a);
  }
  const insect=(u,v,w)=>at(.152+u,.011+v,-.047+w);
  put('orb',...insect(0,.026,0),.009,.01,.05,0x294454,metal,angle,.066,.334);
  put('bead',...insect(0,.036,-.025),.012,.012,.012,0x363448,metal);
  for(const s of sides){
    line(t=>insect(s*.013*t,.036+.012*t,-.02-.024*t),8,.00084,bronze,metal);
    for(let j=0;j<3;j++)line(t=>insect(s*.017*t,.025-.024*t*t,(j-1)*.017),5,.00069,bronze,metal);
    for(const k of sides){
      const key='foldedWing'+s+'_'+k;
      const wing=(u,v)=>{
        const a=(u-.5)*1.814+k*.611;
        const r=(k>0?.046:.061)*v*(.636+.454*max(0,sin(PI*u))**.608+.04*cos(u*17));
        const h=.983+.123*s+.113*k;
        return insect(s*r*cos(a)*cos(h),.027+r*cos(a)*sin(h)+.003*sin(v*PI),r*sin(a));
      };
      patch(key,20,9,(u,v)=>[...wing(u,v),u,v]);
      put(key,0,0,0,1,1,1,0x93f4e6,mat.wing);
      for(let i=0;i<5;i++)line(t=>wing(i/4,t),7,.000367,0x246874,metal);
    }
  }
}
