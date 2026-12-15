// Local +Z faces the street. The seam of every circular cut sits at the back.
function changleDress(work){
  const {PI,sin,cos,abs,round}=Math;
  const turn=u=>(u-.5)*2*PI;

  // The front breaks over a shoe, the back just clears the stones. Let the
  // brocade follow the last span of cloth exactly, including the lifted edge.
  function gown(u,t){
    const a=turn(u),s=sin(a),c=cos(a),p=a+.23*t-.12*t*t;
    const fold=(.006+.012*t)*(sin(8*p)+.56*sin(5*p+.4)+.29*cos(12*p));
    const step=.5+.5*cos(a-.37);
    const w=.147+.045*(1-(1-t)**8)+.049*t*t;
    const d=.111+.03*(1-(1-t)**7)+.052*t*t;
    return [(w+fold)*s+.019*t*sin(PI*t),-t*(.988-.057*step**4-.008*sin(6*p)),
      (d+fold)*c+.025*t*t*(step-.65),u,t];
  }
  work.patch('changleDressGown',28,7,gown);
  work.patch('changleDressHem',28,1,(u,v)=>{
    const k=.53+.28*v,a=turn(u),p=gown(u,6/7),q=gown(u,1);
    return [p[0]+k*(q[0]-p[0])+.003*sin(a),p[1]+k*(q[1]-p[1]),
      p[2]+k*(q[2]-p[2])+.003*cos(a),u,v];
  });

  // Sloping shoulder, ease across the blades and gathers above the girdle.
  const body=[[1.483,.056,.058],[1.45,.147,.086],[1.411,.198,.101],
    [1.329,.193,.128],[1.225,.17,.121],[1.119,.16,.119],
    [1.073,.16,.117],[1.025,.141,.104]];
  work.patch('changleDressCoat',18,body.length-1,(u,v)=>{
    const [y,w,d]=body[round(v*(body.length-1))],a=turn(u);
    const tuck=sin(PI*v)*(.006*sin(6*a+v)+.004*sin(9*a-3*v));
    return [(w+tuck)*sin(a),y+.008*sin(2*a)*sin(PI*v),
      (d+tuck)*cos(a)+.006*sin(PI*v),u,v];
  });

  // Each station specifies the middle of a lapel and a vector across
  // its bias cut. One continuous facing runs from underlap to nape to belt.
  const facing=[
    [.008,1.237,.129,.019,.012,0],[-.029,1.301,.139,.020,.012,.002],
    [-.065,1.377,.119,.022,.009,.003],[-.078,1.426,.087,.023,.006,.007],
    [-.074,1.455,.047,.022,.012,.001],[-.073,1.473,-.009,.019,.019,0],
    [-.051,1.484,-.052,.012,.021,.012],[0,1.489,-.069,0,.022,.016],
    [.051,1.484,-.052,-.012,.021,.012],[.073,1.473,-.009,-.019,.019,0],
    [.074,1.455,.047,-.022,.012,.001],[.078,1.426,.087,-.023,.006,.007],
    [.065,1.377,.119,-.022,.009,.003],[.034,1.308,.142,-.021,.011,.003],
    [-.008,1.238,.145,-.021,.014,-.002],[-.055,1.164,.127,-.02,.014,-.009],
    [-.091,1.101,.108,-.019,.013,-.013],[-.119,1.046,.069,-.016,.012,-.019]
  ];
  work.patch('changleDressLapel',facing.length-1,3,(u,v)=>{
    const [x,y,z,i,j,k]=facing[round(u*(facing.length-1))],s=2*v-1;
    const roll=.005*sin(PI*v);
    return [x+i*s,y+j*s+roll,z+k*s+(z>0?roll:-roll),u,v];
  });
  // Turned edges, shared by the waist wrap and both sleeve openings.
  work.patch('changleDressBand',14,4,(u,v)=>{
    const a=turn(u),r=[.438,.498,.489,.502,.436][round(4*v)];
    return [r*sin(a),.5-v+.07*sin(a+.8),r*cos(a),u,v];
  });
  work.patch('changleDressTie',4,5,(u,v)=>{
    const a=u-.5;
    return [a*(1-.25*v)+.18*sin(v*5),-v+.082*v*v*a,
      .16*sin(PI*v)+.041*sin(v*7+a*4)-.08*a*a,u,v];
  });

  // A cross section spans the outer fold and the hanging underside.
  // The last ring lies in the same plane as the cuff, including its tilt.
  const loose={pitch:-.67,y:-.54,z:.068,w:.077,d:.105,rows:[
    [.017,.001,.017,.001,0],[.007,.057,-.014,-.061,.057],
    [-.068,.087,-.083,-.096,.074],[-.193,.081,-.213,-.103,.07],
    [-.308,.096,-.357,-.079,.072],[-.402,.13,-.501,-.044,.081]
  ]};
  const raised={pitch:-1.62,y:-.211,z:.177,w:.071,d:.115,rows:[
    [.017,.001,.017,.001,0],[.007,.057,-.014,-.061,.057],
    [-.072,.087,-.105,-.106,.073],[-.117,.105,-.276,-.119,.071],
    [-.119,.118,-.403,-.061,.077],[-.113,.135,-.438,.039,.084],
    [-.104,.154,-.395,.135,.08]
  ]};
  function cutSleeve(name,{pitch,y,z,w,d,rows}){
    const h=d*sin(pitch),r=d*cos(pitch);
    const pattern=[...rows,[y-h,z+r,y+h,z-r,w],[y-h*.77,z+r*.77,y+h*.77,z-r*.77,w*.74]];
    work.patch(name,12,pattern.length-1,(u,v)=>{
      const a=turn(u),k=.5+.5*cos(a),i=round(v*(pattern.length-1));
      const [fy,fz,by,bz,x]=pattern[i];
      const tuck=i<rows.length?.006*sin(5*a+v)*sin(PI*v):0;
      return [(x+tuck)*sin(a),by+(fy-by)*k,bz+(fz-bz)*k+tuck*cos(a),u,v];
    });
  }
  cutSleeve('changleDressLoose',loose);
  cutSleeve('changleDressRaised',raised);

  // More meridians through the centre of the face than the back of the
  // skull. The brow shades a recessed eye plane without painted pupils.
  const meridian=[0,.137,.263,.404,.557,.755,.99,1.26,1.544,1.89,2.3,2.72,PI];
  const face=[
    [.228,0,0,-.016,0],[.21,.052,.069,-.013,0],[.181,.073,.09,-.008,0],
    [.147,.079,.096,-.004,.002],[.132,.078,.096,-.001,.004],
    [.121,.077,.093,-.002,.009],[.112,.076,.094,-.001,.013],
    [.098,.077,.093,.001,.018],[.084,.075,.092,.002,.024],
    [.077,.073,.089,.002,.009],[.063,.069,.086,.005,.004],
    [.052,.065,.083,.006,.006],[.043,.062,.079,.007,.002],
    [.021,.052,.067,.014,.003],[.005,.031,.043,.035,.003],[0,0,0,.047,0]
  ];
  work.patch('changleDressFace',24,face.length-1,(u,v)=>{
    const i=round(24*u)-12,j=round(v*(face.length-1));
    const a=Math.sign(i)*meridian[abs(i)],s=sin(a),c=cos(a);
    const [y,w,d,z,nose]=face[j];
    const orbit=[0,.13,.76,1,.77,.29,0][abs(i)]||0;
    const eye=[0,0,0,.002,.004,-.009,-.006,.002,.003][j]||0;
    const ear=abs(i)===8&&j>=5&&j<=10?.012*sin((j-4)*PI/7):0;
    return [(w+ear)*s,j===15?0:y+.004*(1-c)*Math.max(0,(j-11)/3),
      z+d*c+eye*orbit+nose*(i===0?1:abs(i)===1?.4:0),u,v];
  });
  work.patch('changleDressHair',18,6,(u,v)=>{
    const a=turn(u),c=cos(a),s=sin(a);
    const edge=.039+.143*Math.max(0,c)**.66-.018*Math.exp(-30*(abs(a)-1.32)**2);
    const line=round(6*v),sweep=.006*sin(a*3+.7);
    const y=[.25,.235,.217,.202,.134+.34*edge,edge+sweep,edge+sweep-.004][line];
    const r=[0,.57,.875,1,1.054,1.026,.42][line];
    return [.086*r*s,y,-.011+.104*r*c-.014*(1-c)*v,u,v];
  });

  // A small, flat-bottomed volume for cloth shoes, tied hair and hands.
  work.patch('changleDressFold',8,5,(u,v)=>{
    const a=turn(u),i=round(5*v),r=[0,.38,.5,.475,.391,0][i];
    return [r*sin(a),[.5,.375,.084,-.246,-.5,-.5][i],r*cos(a),u,v];
  });

  // A companion who would hit the previous canopy carries a furled
  // parasol instead. Test the actual tilted tip, not the feet of the pair.
  const opened=[];
  work.patch('changleDressFurled',32,9,(u,t)=>{
    const a=u*2*PI,p=sin(8*a+.655*t);
    const r=.018+.059*t+.016*t*p-.017*Math.exp(-((t-.667)**2)*199);
    return [r*sin(a),t-.033*t**6*p,r*cos(a),u,t];
  });
  return function dress(x,z,angle,scale,coat,skirt,umbrella){
    const c=cos(angle),s=sin(angle),gait=sin(z*1.32+x),turnHead=sin(x*2.1-z*.9);
    const side=gait>0?1:-1,style=cos(z*.73+angle);
    const height=.962+.355*(scale-.89),width=scale*(1+.046*cos(z+angle));
    const hair=style<0?0x251c24:0x201b25;
    const skin=style<-.4?0xb97b59:style>.2?0xd59c75:0xc98e68;
    const sash=coat===0x963133||coat===0xd59b71?0x623139:style<0?0x794637:0x825235;
    const edging=style<-.26?0xae7d55:style>.52?0xc49b69:0x92765c;
    function part(name,a,y,b,w,h,d,color,mode,yaw=0,roll=0,pitch=0){
      work.put(name,x+a*c+b*s,y,z+b*c-a*s,w,h,d,color,mode,angle+yaw,roll,pitch);
    }
    const fold='changleDressFold',band='changleDressBand';
    const hem=height*(.987+.012*style),hips=width*(1-.031*gait);
    for(const q of [-1,1]){
      part(fold,q*.093*width,.067,.043+q*.05*gait,.106*width,.134,.245,0x2d2630,92,q*.145);
    }
    part('changleDressGown',0,1.054*height,0,hips,hem,width,skirt,92,.126*gait);
    part('changleDressHem',0,1.054*height,0,hips,hem,width,sash,95,.126*gait);
    part('changleDressCoat',0,0,0,width,height,width,coat,92);
    part('changleDressLapel',0,.184*height,-.004,width*.79,height*.872,width,0xc7aa89,92);
    part('changleDressLapel',0,0,0,width,height,width,edging,95);
    part(band,0,1.049*height,0,.345*width,.104*height,.262*width,sash,95,0,.024*gait);
    const knot=side*.063*width;
    for(const q of [-1,1]){
      part('changleDressTie',knot,1.055*height,.114*width,.048*width,
        (.286+.064*q+.038*style)*height,.083, q<0?edging:sash,95,side*.28,q*.142-side*.046,-.175);
    }
    part(fold,knot,1.047*height,.12*width,.08*width,.065,.051,sash,95,0,.27*side);

    // Head, hairline and knot turn together about the base of the jaw.
    const yaw=.39*turnHead,pitch=.055+.085*style;
    function head(name,y,b,w,h,d,color,mode){
      const rise=y*cos(pitch)-b*sin(pitch),reach=y*sin(pitch)+b*cos(pitch);
      part(name,reach*sin(yaw)*height,(1.497+rise)*height,.018+reach*cos(yaw)*height,
        w*height,h*height,d*height,color,mode,yaw,0,pitch);
    }
    part('pole',0,1.479*height,.005,.111*height,.155*height,.109*height,skin,93,0,0,.088);
    head('changleDressFace',0,0,1,1,1,skin,93);
    head('changleDressHair',0,0,1,1,1,hair,94);
    if(style<-.28){
      head(fold,.197,-.097,.146,.169,.14,hair,94);
      head(fold,-.041,-.145,.134,.425,.083,hair,94);
    }else{
      const cap=style>.63;
      head(fold,.265,-.049,cap?.147:.117,cap?.125:.166,cap?.151:.13,cap?0x302533:hair,cap?92:94);
      head(band,.244,-.047,.14,.031,.147,cap?sash:edging,95);
    }

    for(const q of [-1,1]){
      const lift=q===side&&(umbrella!==0||style>.35);
      const cut=lift?raised:loose,arm=lift?-q*(umbrella?.21+.09*style:.76):q*(-.38+.39*turnHead);
      const roll=q*(lift?.018:.07+.032*q*gait);
      const ox=q*.169*width,oy=1.414*height;
      function sleevePoint(y,b){
        const dx=-sin(roll)*y;
        return [ox+(dx*cos(arm)+b*sin(arm))*height,oy+y*cos(roll)*height,
          (b*cos(arm)-dx*sin(arm))*height];
      }
      part(lift?'changleDressRaised':'changleDressLoose',ox,oy,0,height,height,height,coat,92,arm,roll);
      // Convert the cuff's local bend after shoulder roll to the YXZ order
      // used by the batch builder, keeping both rims concentric.
      const bend=sin(cut.pitch),rise=cos(cut.pitch);
      part(band,...sleevePoint(cut.y,cut.z),2.06*cut.w*height,.049*height,2.06*cut.d*height,
        edging,95,arm+Math.atan2(sin(roll)*bend,rise),
        Math.atan2(sin(roll),cos(roll)*rise),Math.asin(cos(roll)*bend));
      const hand=sleevePoint(lift?-.155:-.549,lift?.219:.147);
      part(fold,...hand,.066*height,(lift?.099:.122)*height,(lift?.109:.087)*height,skin,93,arm,roll,lift?-.19:-.61);

      if(lift&&umbrella){
        part(fold,hand[0]-q*.025*height,hand[1]+.023*height,hand[2]+.023*height,
          .031*height,.059*height,.042*height,skin,93,arm,-q*.51,-.45);
        // The shaft axis passes through the palm. Slide both the brass
        // tip and the existing paper surface along that same tilted axis.
        const lean=q*(.078+.043*turnHead),tilt=-.086+.043*style;
        const up=[-sin(lean),cos(lean)*cos(tilt),sin(tilt)*cos(lean)];
        const top=(2.368+.048*style-hand[1])/up[1],tail=.167;
        const shaft=t=>hand.map((n,i)=>n+t*up[i]);
        const diameter=1.418+.069*gait;
        const [a,,b]=shaft(top),X=x+a*c+b*s,Z=z+b*c-a*s,r=diameter*.5;
        if(opened.some(o=>Math.hypot(X-o.x,Z-o.z)<r+o.r+.058)){
          const roll=q*.146,tilt=-.063;
          const axis=[-sin(roll),cos(roll)*cos(tilt),sin(tilt)*cos(roll)];
          const along=t=>hand.map((v,i)=>v+t*axis[i]);
          const length=(hand[1]-.131)/axis[1];
          part('pole',...along((tail-length)*.5),.028,length+tail,.028,0x633e29,-1,0,roll,tilt);
          part('changleDressFurled',...along(.063-length),1,.733,1,umbrella,92,0,roll,tilt);
          part(band,...along(.551-length),.124,.044,.124,0x72432e,95,0,roll,tilt);
          part('pole',...along(.037-length),.053,.107,.053,0xaa753c,-4,0,roll,tilt);
        }else{
          opened.push({x:X,z:Z,r});
          part('pole',...shaft((top-tail)*.5),.022,top+tail,.022,0x593320,-1,0,lean,tilt);
          part('changleShade',...shaft(top),diameter,.318,diameter,umbrella,89,0,lean,tilt);
          part('pole',...shaft(top+.012),.048,.075,.048,0x996031,-4,0,lean,tilt);
        }
      }
    }
  };
}
