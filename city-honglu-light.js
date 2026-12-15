// A flared paper sleeve held between two split cane hoops. Keep the
// longitudinal UV proportional to height so the fine reeds in the paper
// finish stay evenly spaced over the rounded shoulders.
function hongluLightForms(T,geo,patch,lathe){
  const {PI,sin,cos,hypot}=Math;
  lathe('courtShade',[[0,-.5],[.349,-.5],[.386,-.478],[.407,-.419],[.431,-.307],
    [.459,-.161],[.481,.024],[.495,.217],[.5,.353],[.493,.412],[.468,.463],
    [.427,.489],[.386,.5],[0,.5]],[0,2,6,8,11,13],[0,2,4,6,8,9,11,13],32,[8,31],[8,16]);
  const {uv,position}=geo.courtShade.attributes;
  for(let i=0;i<uv.count;i++)uv.setY(i,position.getY(i)+.5);

  // A raised curling strap, seen edge-on under the lamp and broadside
  // under the cantilever. Its section follows the tangent of the scroll.
  patch('courtScroll',40,8,(u,t)=>{
    const a=PI*(2.55*u-.55),b=2*PI*t,r=.042+.435*u;
    const dx=.435*cos(a)-2.55*PI*r*sin(a),dy=.435*sin(a)+2.55*PI*r*cos(a);
    const w=(.033+.029*(1-u)**3)*cos(b)/hypot(dx,dy);
    return [r*cos(a)-dy*w,r*sin(a)+dx*w,.5*sin(b),u,t];
  });
  // The free silk ends open below the knot and bend together in the air.
  patch('courtFringe',48,10,(u,t)=>{
    const a=2*PI*u,r=(.183+.26*t+.026*sin(PI*t))*(1+.087*cos(12*a+.64*t));
    return [r*sin(a)+.31*t*t,-t*(1+.049*cos(7*a)+.026*sin(13*a)),r*cos(a)-.16*t*t,u,t];
  });
}

function buildCourtLights(work){
  const {PI,sin,cos,hypot,atan2}=Math,turn=PI/2;
  const {sides,wood,brass}=work;
  const gold=0xe7a855,edge=0xffcf7b,bronze=0x9c5631,green=0x307f69,sea=0x225854,
    red=0x963326,oak=0x582823,ink=0x252733,cane=0xb57d45;

  function fixture(x,y,z,dir,reach,top,bottom,s,lit=true){
    const X=x+dir*reach,Y=bottom+1.132*s;
    const height=(top-Y)/s-.498;
    const p=(u,h,v=0)=>[X+u*s,Y+h*s,z+v*s];
    const radial=(a,r,h)=>p(r*sin(a),h,r*cos(a));
    const disk=(d,id,h,w,b,c,rx=0)=>d.put(id,...p(0,h),w*s,b*s,w*s,c,brass,0,0,rx);

    // The top pin and lower mortise share a single mounting plate.
    // Measure the elbows along the actual span, not the size of the cup.
    const at=(t,h,v=0)=>[x+dir*reach*t,y+h*s,z+v*s];
    const seat=(Y-y)/s-.49;
    const spine=[[0,0],[.34,-.093],[.71,seat-.122],[1,seat]];
    function spar(d,A,B,h,b,v,c,m=brass){
      const [a,l]=A,[e,k]=B,dx=dir*reach*(e-a),dy=s*(k-l);
      d.put('filet',...at((a+e)/2,(l+k)/2,v),hypot(dx,dy)+.27*h*s,h*s,b*s,c,m,0,atan2(dy,dx));
    }
    work.put('tablet',...at(0,-.437),.371*s,1.723*s,1.023*s,oak,wood);
    work.put('filet',...at(0,0),.697*s,.511*s,.718*s,sea,brass);
    work.put('filet',...at(0,-1.059),.643*s,.367*s,.653*s,bronze,brass);
    for(let i=1;i<spine.length;i++){
      spar(work,spine[i-1],spine[i],.283,.367,0,red,wood);
      spar(work,spine[i-1],spine[i],.079,.399,0,gold);
    }
    const knee=[.314,-.706];
    spar(work,[0,-1.056],knee,.167,.223,0,bronze);
    spar(work,knee,spine[1],.127,.206,0,green);
    spar(work,knee,spine[2],.144,.205,0,bronze);
    for(const [t,h] of [spine[1],spine[2],knee])
      work.put('shaft',...at(t,h),.392*s,.493*s,.392*s,sea,brass,0,0,turn);
    work.near(x+dir*reach*.36,z,d=>{
      for(const q of sides){
        for(let i=1;i<spine.length;i++){
          const raised=([t,h])=>[t,h+.119];
          spar(d,raised(spine[i-1]),raised(spine[i]),.037,.046,q*.182,edge);
        }
        for(const [t,h] of [spine[0],spine[1],spine[2],knee,[0,-1.056]]){
          const w=t===0?.369:.253;
          d.put('collar',...at(t,h,q*w),.302*s,.089*s,.302*s,gold,brass,0,0,q*turn);
          d.put('bead',...at(t,h,q*(w+.05)),.161*s,.161*s,.115*s,green,15);
        }
        for(const h of [.261,-.338,-.861,-1.218])
          d.put('bead',x+dir*.185*s,y+h*s,z+q*.406*s,.126*s,.116*s,.116*s,gold,brass);
        d.put('courtScroll',...at(.174,-.43,q*.091),reach*.309,.792*s,.066*s,gold,brass,
          dir>0?0:PI,-.35);
        d.put('bead',...at(.174,-.43,q*.122),.124*s,.124*s,.119*s,sea,brass);
      }
      // Paired ferrules sit square to each bent segment.
      for(let i=1;i<spine.length;i++){
        const [t,h]=spine[i-1],[T,H]=spine[i],a=atan2(s*(H-h),dir*reach*(T-t));
        for(const f of [.176,.824]){
          const point=at(t+f*(T-t),h+f*(H-h));
          d.put('filet',...point,.106*s,.334*s,.436*s,bronze,brass,0,a);
          d.put('filet',...point,.052*s,.352*s,.453*s,gold,brass,0,a);
        }
      }
    });

    // Tilt the entire cartridge about its foot, including its split cane
    // ribs, end plates, rolled lips and the tongues connecting to the pan.
    function shade(a,r,h,lean,w,b,colour){
      const ca=cos(a),sa=sin(a),c=cos(lean),l=sin(lean);
      const point=(t,u=0,v=0)=>{
        const R=r+t*l+v*c;
        return p(R*sa+u*ca,h+t*c-v*l,R*ca-u*sa);
      };
      const plate=(d,id,t,width,height,tint,m=brass)=>
        d.put(id,...point(t),width*s,height*s,width*s,tint,m,a,0,lean);
      plate(work,'courtShade',b/2,w,b,lit?colour:0xc2b99d,lit?5:46);
      plate(work,'collar',.009,w*.849,.137,sea);
      plate(work,'socket',-.103,w*.733,.142,bronze,brass);
      plate(work,'collar',b-.017,w*.889,.076,bronze);
      work.near(X,z,d=>{
        const hoop=(t,width,thickness,tint)=>d.put('milled',...point(t),width*s,width*s,
          thickness*s,tint,brass,a,0,lean+turn);
        hoop(.072,w*.849,.613,gold);
        hoop(b-.064,w*.931,.612,cane);
        hoop(b+.014,w*.891,.598,edge);
        plate(d,'shaft',-.019,w*.823,.071,green,13);
        plate(d,'collar',-.181,w*.419,.059,gold);
        plate(d,'socket',b+.044,w*.707,.063,sea);
        plate(d,'finial',b+.084,.117,.112,gold);
        hoop(b+.067,w*.416,.357,gold);
        for(let j=0;j<8;j++){
          const k=j*PI/4,u=sin(k)*w,v=cos(k)*w;
          const reed=(t,R)=>point(b*t,u*R,v*R);
          const knots=[reed(.03,.391),reed(.185,.431),reed(.37,.465),reed(.62,.49),
            reed(.855,.501),reed(.939,.482),reed(.98,.446)];
          for(let k=1;k<knots.length;k++)
            d.beam(...knots[k-1],...knots[k],.013*s,cane,wood);
          d.put('bead',...point(.018,u*.411,v*.411),.053*s,.055*s,.053*s,edge,brass);
          d.beam(...point(b+.086,u*.035,v*.035),...point(b+.032,u*.382,v*.382),.017*s,gold,brass);
        }
      });
    }

    // The four outboard lights have separate saddles. Their articulated
    // stems leave open slots through the underside of the lotus basket.
    disk(work,'socket',-.087,1.414,.462,sea,PI);
    disk(work,'collar',.157,1.458,.117,gold);
    disk(work,'shaft',-.48,.552,.728,bronze);
    disk(work,'collar',-.334,1.129,.179,green);
    disk(work,'collar',-.882,.587,.154,gold);
    disk(work,'socket',-1.037,.568,.19,sea,PI);
    shade(0,0,.358,0,.977,height,0xebce97);
    const phase=dir*.223;
    for(let i=0;i<4;i++){
      const a=phase+i*turn,h=[.074,.014,.105,.048][i],long=i%2===0;
      const stem=radial(a,.811,h-.146);
      work.beam(...radial(a,.291,-.466),...stem,.151*s,bronze,brass);
      work.put('lotusBlade',...radial(a+turn/2,.349,-.387),.628*s,.688*s,.779*s,green,brass,a+turn/2);
      // Preserve the spread of the four mouths when the paper is longer.
      const ratio=height/1.902,lean=Math.asin(sin(long?.281:.338)/ratio);
      shade(a,.781,h,lean,long?.732:.698,[1.637,1.412,1.714,1.341][i]*ratio,
        [0xe2be81,0xd3b479,0xe5c78e,0xdcb577][i]);
    }
    work.near(X,z,d=>{
      const ring=(h,w,c)=>d.put('milled',...p(0,h),w*s,w*s,1.271*s,c,brass,0,0,turn);
      ring(-.245,1.259,edge);
      ring(-.411,1.087,gold);
      ring(-.833,.663,bronze);
      d.put('petalDisc',...p(0,.222),1.242*s,1.242*s,s,sea,7,phase,0,-turn);
      ring(.221,1.305,bronze);
      disk(d,'shaft',.106,1.38,.109,green,13);
      for(let j=0;j<8;j++){
        const a=phase+j*PI/4;
        d.put('courtScroll',...radial(a,.414,-.629),.361*s,.635*s,.047*s,
          j%2?gold:bronze,brass,a,.371,.459);
        d.beam(...radial(a,.239,-.63),...radial(a,.441,-.63),.053*s,bronze,brass);
        d.put('bead',...radial(a,.441,-.63),.081*s,.086*s,.073*s,edge,brass,a);
        d.beam(...radial(a,.291,-.904),...radial(a+.129,.533,-.374),.048*s,gold,brass);
        if(j%2){
          d.put('finBlade',...radial(a,.386,-.362),.213*s,.642*s,.722*s,gold,brass,a);
          for(const q of sides)
            d.beam(...radial(a+q*.243,.573,-.173),...radial(a,.973,.277),.028*s,edge,brass);
        }else{
          d.put('collar',...radial(a,.718,-.198),.284*s,.173*s,.284*s,gold,brass,a,0,.296);
          for(const q of sides)
            d.beam(...radial(a+.128*q,.544,-.215),...radial(a+.134*q,.751,-.047),.047*s,green,brass);
        }
      }
    });

    // A suspended hollow chime and three silk pendants below the hub.
    const drop=-2.177,bar=(u,h)=>p(u*cos(phase),h,-u*sin(phase));
    disk(work,'shaft',-1.593,.048,1.068,gold);
    work.put('filet',...bar(0,drop),.967*s,.233*s,.334*s,red,wood,phase);
    for(const q of sides)
      work.beam(...bar(0,-1.786),...bar(q*.382,drop+.039),.046*s,bronze,brass);
    work.near(X,z,d=>{
      disk(d,'collar',-1.156,.293,.107,gold);
      disk(d,'bead',-1.809,.142,.178,green);
      for(const q of sides){
        d.put('tablet',...bar(q*.418,drop),.124*s,.304*s,.397*s,gold,brass,phase);
        d.put('brocade',...radial(phase,q*.175,drop),.723*s,.193*s,s,sea,13,phase+(q<0?PI:0));
        d.put('bead',...bar(q*.512,drop),.128*s,.151*s,.152*s,green,15);
      }
      for(const j of [-1,0,1]){
        const u=.337*j,h=drop-(j?.574:.821),w=j?.177:.243;
        d.beam(...bar(u,drop-.093),...bar(u,h+.124),.032*s,bronze,brass);
        d.put('hongluBell',...bar(u,h+.099),w*s,.216*s,w*s,gold,brass);
        d.put('bead',...bar(u,h),.116*s,.166*s,.119*s,green,15);
        d.put('collar',...bar(u,h-.082),.129*s,.073*s,.129*s,bronze,brass);
        d.put('courtFringe',...bar(u,h-.108),w*s,(j?.413:.672)*s,w*s,j?red:0xc63c27,42);
      }
    });
  }
  // Two higher lamps frame the view from the floor. The western arm
  // ends at a short return joist projecting from the upper landing.
  work.box(-273.675,34.867,128.489,.674,.711,5.335,oak,wood);
  work.beam(-273.675,31.776,126.065,-273.675,34.798,130.664,.528,oak,wood);
  work.put('filet',-273.675,34.813,130.647,.861,.253,.857,bronze,brass);
  fixture(-273.675,35.224,130.647,1,6.673,40.143,36.477,1.198);
  fixture(-231.683,15.516,142.779,-1,3.114,18.227,15.838,.672);
  fixture(-274,24,141.8,1,2.647,28.9,25.7,1);
  fixture(-223.138,18.157,167.687,-1,2.288,21.639,18.428,.949);
  fixture(-217.783,53.69,143.612,-1,1.041,57.231,53.594,1.042,false);
  // A shorter arm on the west landing hangs over the record office.
  fixture(-274.041,9.211,167.66,1,2.962,10.21,8.072,.651,false);
}
