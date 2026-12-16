// The four hanging tablets over the lectern have an open centre. They
// can be read from behind too: every strip, bracket and end cap has depth.
function councilTablets(work,f){
  const {put,patch,mat,sides}=work;
  const {gilt,steel,lacquer}=mat;
  const {piece,ink,oak,iron,brass,honey}=f;
  const {sin,cos,PI}=Math;
  const copper=0xba7841,old=0x724632,edge=0xd4964d;
  // A cupped foot above a long point; its cheeks are folded forward
  // across the ends of the thin strips. Brass edging follows the scoop.
  const foot=(u,v)=>{
    const q=(u-.5)*2;
    return [.419*q,.321+.336*q*q+(.23-.128*q*q)*v,.063+.041*(1-q*q)*sin(PI*v),u,v];
  };
  patch('tabletFoot',26,6,foot);
  patch('tabletEdge',26,2,(u,v)=>{
    const [x,y,z]=foot(u,.061*v);
    return [x,y-.019+.041*v,z+.006,u,v];
  });
  patch('tabletEye',18,6,(u,v)=>{
    const a=(u-.5)*PI,r=sin(v*PI);
    return [.277*(.01+r)*sin(a),.333+.327*v,.077+.073*cos(a)*r,u,v];
  });
  patch('tabletGlyph',1,1,(u,v)=>[u-.5,v-.5,0,u,v]);
  patch('tabletNib',10,8,(u,v)=>{
    const a=u*PI*2,w=.012+.069*v*v;
    return [w*cos(a),.447*v,w*sin(a),u,v];
  });
  patch('tabletPinion',9,3,(u,v)=>{
    const w=.096*sin(PI*u)+.001;
    return [.032+.226*u+w*(v-.5),.36+.295*u,.087+.065*(1-u)*sin(v*PI),u,v];
  });
  function tablet(x,y,z,a,top,k,seed,end=9.708){
    const {part,block,point,line}=piece(x,y,z,a,k);
    const length=(top-y)/k;
    const strips=length-.879,crest=length-.147;
    // Suspension bars continue into the top sockets. The collar can
    // be seen between the bronze petals, even from a low viewpoint.
    for(const s of sides){
      block(s*.363,length*.5+.217,0,.063,length-.393,.116,oak);
      block(s*.392,length*.5+.251,0,.024,length-.519,.128,copper,gilt);
      for(const t of sides){
        block(s*.342,length*.5+.261,t*.065,.037,length-.501,.021,brass,gilt);
        block(s*.367,length*.5+.343,t*.066,.011,length-.712,.027,honey,gilt);
      }
      part('plate',s*.373,.691,0,.134,.169,.168,old,steel,0,PI/4);
      part('shield',s*.371,.698,.089,.082,.116,.039,honey,gilt);
      part('plate',s*.354,crest,0,.117,.337,.183,copper,gilt);
    }
    for(const [v,w,h,d,col,m]of [[crest,.832,.086,.185,ink,lacquer],[crest-.112,.789,.097,.132,copper,gilt],
      [crest+.114,.79,.077,.203,edge,gilt],[.56,.749,.106,.111,iron,steel]]){
      block(0,v,0,w,h,d,col,m);
    }
    for(let j=0;j<4;j++){
      const u=(j-1.5)*.158,v=.568+strips*.5;
      const d=.011*cos(j*3.425+seed);
      part('stile',u,v,d,.112,strips+.061,.042,j%2?old:0x50372b,steel);
      for(const s of sides){
        // The low byte carries a constant atlas-column ID per slat.
        // No world coordinate crosses a character boundary on a tilt.
        const glyph=0x70cbc0+(j+seed*5)%12;
        part('tabletGlyph',u,v,d+.0237*s,.096,strips,.012,glyph,mat.glyph,s>0?0:PI);
        part('pin',u+.058*s,v,d,.016,strips+.092,.019,edge,gilt);
        for(const [h,r] of [[.738,.034],[.851,.016],[crest-.262,.028],[crest-.414,.017]]){
          part('bead',u,h,d+.021*s,r,r,.025,honey,gilt);
        }
      }
      for(const h of [.634,crest-.205])block(u,h,d,.129,.071,.065,j%2?brass:copper,gilt);
    }
    part('tabletNib',0,0,0,1,1,1,old,steel);
    for(const t of sides){
      const yaw=t===1?0:PI;
      part('tabletFoot',0,0,0,1,1,1,copper,gilt,yaw);
      part('tabletEdge',0,0,0,1,1,1,ink,steel,yaw);
      part('tabletEye',0,0,0,1,1,1,edge,gilt,yaw);
      part('tabletPinion',0,0,0,1,1,1,iron,steel,yaw);
      part('shield',0,.445,t*.132,.067,.277,.052,ink,steel);
      line([0,.196,0],[0,.417,.151*t],.017,ink,steel);
    }
    // Split collar around the suspension. The four central hangers all
    // have the same top datum. The outer ones continue up to the rafters.
    for(const h of [length*.402+.312,length*.787+.224]){
      for(const s of sides){
        block(s*.359,h,0,.1,.082,.142,ink);
        block(s*.36,h+.03,0,.108,.022,.155,brass,gilt);
        part('pin',s*.36,h,0,.037,.157,.037,honey,gilt,0,0,PI/2);
      }
    }
    line([-.288,crest-.028,0],[0,crest+.178,0],.038,brass);
    line([.288,crest-.028,0],[0,crest+.178,0],.038,brass);
    const cable=end-top;
    const [px,py,pz]=point(0,crest,0);
    put('pole',px,(py+end)*.5,pz,.094*k,end-py,.094*k,iron,steel);
    put('pole',px,end-.036,pz,.199*k,.144,.199*k,brass,gilt);
    put('pole',px,top,pz,.237*k,.105,.237*k,brass,gilt);
    if(cable>1)for(const h of [.121,.201,.74,.862]){
      put('pole',x,top+h*cable,z,.127,.125,.127,brass,gilt);
    }
  }
  tablet(0,3.206,1.477,.081,9.137,1,0);
  tablet(0,3.206,-1.39,-.032,9.047,1.024,1);
  tablet(-1.38,3.568,.22,PI*.5,9.246,.862,2);
  tablet(1.267,3.568,-.28,-PI*.5,9.246,.851,3);
  councilPlan.hanging.forEach((info,i)=>tablet(...info,4+i,13.477));
}
