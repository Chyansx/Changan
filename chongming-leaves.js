// The leaves are separate castings. Local x runs from the opening to the
// pivot. Turning the left leaf through pi also exposes the finished reverse.
function chongmingLeaves(work){
  const {T,geo,mat,put,turned,roundBeam,sides}=work;
  const {PI,cos,sin,sqrt}=Math;
  const plane=40.28,width=3.17,pivot=3.065,eye=4.5,radius=.76;
  const iron=0x242935,blue=0x313848,bronze=0x56453a;
  const umber=0x926036,gold=0xc99650,honey=0xe6bc71;
  const castings=[];
  function cast(name,shapes,depth,bevel,color,kind){
    const key='gateLeaf'+name;
    const g=new T.ExtrudeGeometry(shapes,{
      curveSegments:12,depth:depth-2*bevel,bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:2
    });
    geo[key]=g.translate(0,0,bevel-depth*.5);
    castings.push([key,color,kind]);
  }

  // Offset both edges by the specified half width. At an angular fold
  // intersect the two offset lines so a narrow return keeps its width.
  function band(points){
    const left=[],right=[],normals=[];
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i];
      normals.push(new T.Vector2(y-v,u-x).normalize());
    }
    points.forEach(([x,y,w],i)=>{
      const a=normals[Math.max(0,i-1)],b=normals[Math.min(i,normals.length-1)];
      const m=a.clone().add(b).multiplyScalar(.5*w/(1+a.dot(b)));
      left.push(new T.Vector2(x+m.x,y+m.y));
      right.push(new T.Vector2(x-m.x,y-m.y));
    });
    return new T.Shape(left.concat(right.reverse()));
  }
  function sweep(n,point){
    return band(Array.from({length:n+1},(_,i)=>point(i/n)));
  }
  function crest(x){
    if(x<0)return 9.65-.69*x+.9*x*x;
    const t=x/pivot;
    return 9.65-2.35*t*(.875+.98*t-.855*t*t);
  }
  function arch(r,w){
    return sweep(48,t=>{
      const a=(t-.5)*PI;
      return [.026+r*cos(a),eye+r*sin(a),w];
    });
  }
  function lintel(x0,x1,dy,w){
    return sweep(36,t=>{
      const x=x0+(x1-x0)*t;
      return [x,crest(x)+dy,x<0?w*(1+1.28*x):w];
    });
  }
  cast('Crown',[
    lintel(-.462,pivot,0,.103),arch(radius+.037,.076)
  ],.158,.008,iron,mat.steel);
  cast('Frets',[
    lintel(.023,pivot,-.215,.037),arch(radius+.145,.029)
  ],.087,.004,blue,mat.steel);
  cast('Thread',[
    lintel(-.452,pivot,.017,.013),arch(radius+.045,.016)
  ],.17,.002,honey,mat.gilt);

  // The backing curls around the clear opening. Three different casting
  // depths let the folds pass over each other beneath the dark staves.
  const stem=new T.Shape();
  stem.moveTo(.048,.076);
  stem.lineTo(.048,3.733);
  stem.bezierCurveTo(.46,3.739,.804,4.08,.804,eye);
  stem.bezierCurveTo(.804,4.92,.46,5.261,.048,5.267);
  stem.lineTo(.048,9.11);
  stem.bezierCurveTo(.275,8.53,.249,7.13,.253,6.26);
  stem.bezierCurveTo(.26,5.52,1.056,5.39,1.056,4.5);
  stem.bezierCurveTo(1.056,3.72,.296,3.42,.242,2.76);
  stem.bezierCurveTo(.185,2.05,.198,.91,.205,.076);
  stem.closePath();
  const wave=new T.Shape();
  wave.moveTo(.094,.995);
  wave.bezierCurveTo(.75,.952,1.152,.58,1.54,.085);
  wave.lineTo(1.323,.085);
  wave.bezierCurveTo(.988,.572,.627,.87,.094,.886);
  wave.closePath();
  cast('Bronze',[
    wave,
    band([[.155,8.71,.028],[.641,7.52,.095],[.412,7.29,.086],[.15,7.395,.037]]),
    band([[.549,5.405,.03],[.926,5.808,.097],[.935,6.42,.047],[.698,6.676,.024]]),
    band([[.452,3.438,.042],[1.251,4.229,.117],[1.251,5.36,.056],[1.027,5.611,.026]])
  ],.049,.004,umber,mat.gilt);

  const breaker=new T.Shape();
  breaker.moveTo(.44,.091);
  breaker.bezierCurveTo(.873,.705,1.378,.677,1.876,.595);
  breaker.bezierCurveTo(2.332,.519,2.628,.576,2.949,.884);
  breaker.lineTo(2.979,.866);
  breaker.bezierCurveTo(2.728,.496,2.29,.379,1.82,.48);
  breaker.bezierCurveTo(1.311,.581,.936,.5,.696,.091);
  breaker.closePath();
  const curl=new T.Shape();
  curl.moveTo(.492,.757);
  curl.bezierCurveTo(.883,1.177,1.53,1.064,1.784,.56);
  curl.lineTo(1.653,.525);
  curl.bezierCurveTo(1.457,.979,.963,1.083,.564,.725);
  curl.closePath();
  cast('Heart',[stem,curl],.034,.004,0xb48247,mat.gilt);
  cast('Folds',[
    breaker,
    band([[.055,9.185,.027],[.837,7.54,.113],[.466,7.176,.106],[.091,7.316,.07]]),
    band([[.105,2.688,.031],[.275,3.135,.108],[1.448,4.401,.119],
      [1.448,5.926,.077],[1.18,6.209,.018]]),
    band([[.167,6.07,.024],[.756,5.448,.098],[.788,5.009,.065]])
  ],.066,.004,gold,mat.gilt);
  cast('Chase',[
    band([[.103,9.095,.015],[.832,7.543,.023],[.465,7.192,.023],[.109,7.329,.012]]),
    band([[.221,3.032,.017],[.294,3.138,.023],[1.461,4.397,.028],
      [1.461,5.917,.016],[1.265,6.127,.012]]),
    band([[.162,8.168,.013],[.162,7.612,.022],[.389,7.38,.016]]),
    band([[.159,.118,.014],[.159,2.504,.018],[.213,2.814,.011]]),
    sweep(32,t=>[.916+1.866*t,.105+.258*sin(PI*t)+.06*t,.027+.027*sin(PI*t)]),
    sweep(24,t=>[1.933+.847*t,.075+.176*sin(PI*t)+.454*t*t,.033+.023*sin(PI*t)])
  ],.078,.002,honey,mat.gilt);

  turned('gateLeafKnuckle',[
    [.061,-.228],[.09,-.228],[.106,-.212],[.106,-.185],
    [.096,-.166],[.096,-.111],[.104,-.092],[.104,.092],
    [.096,.111],[.096,.166],[.106,.185],[.106,.212],[.09,.228],[.061,.228]
  ],20);
  for(const side of sides){
    const start=side<0?-11.265:10.425;
    const stretch=(side<0?3.125:3.215)/width,yaw=side<0?PI:0;
    const X=u=>start+side*u*stretch;
    const at=(x,y,z=0)=>[X(x),y,plane+z];
    for(const [key,color,kind] of castings)put(key,start,0,plane,stretch,1,1,color,kind,yaw);
    function member(key,x,y,z,w,h,d,color,kind=mat.steel,roll=0){
      put(key,...at(x,y,z),w*stretch,h,d,color,kind,yaw,roll);
    }

    // Cut the first four staves back to the middle of the forged return.
    const inner=.026,pitch=(pivot-inner)/14;
    for(let i=0;i<14;i++){
      const x=inner+i*pitch,h=crest(x),w=i===0?.071:.039;
      function stave(a,b){
        member('stile',x,(a+b)*.5,0,w,b-a,i===0?.136:.102,i%3===1?blue:iron);
      }
      if(x-inner<radius){
        const dy=sqrt((radius+.033)**2-(x-inner)**2);
        stave(.072,eye-dy);
        stave(eye+dy,h);
        if(i>0)for(const end of sides){
          const y=eye+end*dy;
          member('plate',x,y,0,.064,.061,.186,bronze);
          member('plate',x,y+end*.077,0,.054,.021,.122,umber,mat.gilt);
          for(const face of sides){
            member('bead',x,y,face*.093,.035,.035,.019,honey,mat.gilt);
          }
        }
      }else stave(.072,h);
      for(const y of [.135,h-.214]){
        member('plate',x,y,0,w+.024,.07,.124,bronze);
        member('plate',x,y-.018,0,w+.03,.014,.131,umber,mat.gilt);
      }
    }
    member('rail',pivot*.5,.057,0,pivot,.114,.16,iron);
    member('rail',pivot*.5,.081,0,pivot,.019,.173,bronze);
    member('pole',pivot,3.659,0,.144,7.318,.144,blue);
    member('pole',pivot,.057,0,.207,.106,.207,bronze);
    member('pole',pivot,.122,0,.171,.035,.171,umber,mat.gilt);
    member('bead',pivot,7.312,0,.163,.097,.163,bronze);

    // Each bearing seats against the jamb. Its cheek plates clasp the
    // outermost two bars, with a rivet head on both sides of each tenon.
    for(const y of [.384,3.549,6.939]){
      member('gateLeafKnuckle',pivot,y,0,1,1,1,bronze);
      member('plate',pivot+.058,y,0,.138,.315,.187,iron);
      for(const s of sides){
        member('pole',pivot,y+s*.159,0,.207,.025,.207,gold,mat.gilt);
        member('rail',pivot-.216,y,s*.067,.529,.121,.047,blue);
        member('plate',pivot-pitch*2,y,s*.068,.138,.138,.055,bronze,mat.steel,PI/4);
        for(const i of [1,2]){
          member('bead',pivot-i*pitch,y,s*.096,.069,.069,.039,i===2?gold:umber,mat.gilt);
        }
      }
    }
    for(const s of sides){
      member('plate',inner,eye+s*(radius+.037),0,.088,.104,.169,bronze);
      member('plate',inner,eye+s*(radius+.037),0,.096,.018,.18,honey,mat.gilt);
      member('shield',.462,7.209,s*.038,.104,.14,.044,honey,mat.gilt);
      member('shield',.462,7.209,s*.057,.057,.089,.026,0x2b717b,mat.china);
    }

    // Only the inner paper core emits light. Leave the space above it
    // empty, inside the much taller suspended iron frame.
    const tip=-.446,light=side<0?8.587:8.196;
    const top=light+.802,base=light-.209;
    member('bead',tip,crest(tip),0,.073,.068,.112,gold,mat.gilt);
    member('pin',tip,(crest(tip)+top)*.5,0,.013,crest(tip)-top,.013,bronze);
    member('shield',tip,top+.105,0,.07,.124,.07,honey,mat.gilt);
    for(const y of [base,top])for(const s of sides){
      member('rail',tip,y,s*.118,.405,.028,.024,iron);
      member('rail',tip+s*.191,y,0,.024,.028,.251,iron);
    }
    for(const s of sides)for(const z of [-.118,.118]){
      const x=tip+s*.191;
      member('stile',x,(top+base)*.5,z,.025,top-base,.024,iron);
      roundBeam(at(x,top,z),at(tip,top+.134),.01,iron,mat.steel);
      roundBeam(at(x,base,z),at(tip,base-.115),.01,bronze,mat.steel);
      member('bead',x,base,z,.034,.04,.034,gold,mat.gilt);
      member('stile',tip+s*.078,light,z*.658,.014,.326,.014,bronze);
    }
    member('plate',tip,light,0,.155,.314,.155,0xffdf97,mat.lamp);
    for(const s of sides){
      member('plate',tip,light+s*.165,0,.199,.031,.199,iron);
      member('plate',tip,light+s*.179,0,.174,.014,.174,honey,mat.gilt);
    }
    // A crosspiece under the lamp carries its foot on both cheeks.
    member('rail',tip,base-.003,0,.391,.027,.061,iron);
    member('plate',tip,base+.014,0,.113,.043,.113,bronze);
    member('bead',tip,base-.111,0,.087,.083,.087,honey,mat.gilt);
    member('shield',tip,base-.179,0,.047,.113,.047,gold,mat.gilt);
  }
}
