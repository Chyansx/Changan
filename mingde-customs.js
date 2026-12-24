// Local to the gate. The settled road is the top of the bridge deck.
// Keep load-bearing pieces in the permanent batches, including the parts
// of the rail that close the gaps between the bridge and the two jambs.
function mingdeCustoms(k){
  const {put,box,beam,near,sides,lantern,wood,stone,brass,red,wine,dark,jade,
    bronze,iron,slate,ash}=k;
  const {PI,cos,sin}=Math,turn=PI/2;
  const oak=0x704334,elm=0x4e3029,copper=0x996343,lead=0x454043;

  for(const s of sides){
    // The inner face of the pier is raked. Two timber struts transfer
    // the weight of the low paper lantern back into its stone cap.
    const edge=s*9.414;
    box(s*8.466,2.927,14.266,.274,1.326,.494,elm,wood);
    box(s*8.466,3.272,14.481,.276,.224,.644,red,wood);
    box(s*7.835,3.308,14.61,1.771,.153,.182,wine,wood);
    beam(s*8.446,2.527,14.457,s*7.611,3.316,14.608,.101,oak,wood);
    box(s*7.21,3.229,14.61,.133,.049,.142,bronze,brass);
    lantern(s*7.21,2.33,14.61,.446,.609,0xffd497);
    // The projecting guard stone keeps the low tassel above the plinth
    // and gives the same clearance before the tassel batch is loaded.
    put('filet',s*7.338,.625,14.603,.818,.612,.646,slate,stone);
    put('filet',s*7.338,.966,14.603,.833,.099,.671,ash,stone);
    put('octBase',s*7.338,1.066,14.603,.564,.117,.564,lead,brass);
    near(s*8.4,14.61,d=>{
      for(const y of [2.536,3.309]){
        d.box(s*8.47,y,14.476,.31,.082,.112,bronze,brass);
        d.put('bead',s*8.47,y,14.542,.073,.073,.047,copper,brass);
      }
      d.put('filet',s*7.012,3.307,14.61,.139,.189,.223,bronze,brass);
    });

    // The sill runs from the great jamb to the first bridge lamp. Each
    // section meets a post, leaving open air between the stone and rail.
    const Z=16.797;
    box(edge,.401,Z,.853,.181,4.681,slate,stone);
    box(edge,.542,Z,.811,.142,4.669,ash,stone);
    put('filet',edge,1.132,Z,.419,1.362,.435,red,wood);
    put('filet',edge,1.824,Z,.487,.111,.503,bronze,brass);
    for(const f of sides){
      const z=Z+f*1.261;
      box(edge,.754,z,.434,.301,2.23,slate,stone);
      box(edge,.949,z,.519,.114,2.241,ash,stone);
      box(edge,1.656,z+f*.095,.229,.152,2.409,wine,wood);
      box(edge,1.757,z+f*.095,.254,.058,2.414,bronze,brass);
      near(edge,z,d=>{
        for(let i=-2;i<=2;i++)
          d.box(edge,1.29,z+i*.411,.109,.601,.089,oak,wood);
        d.box(edge,1.172,z+f*.044,.147,.063,2.283,red,wood);
      });
    }

    // Copper-shod gate stop beside the folded leaf. A pivot is held
    // between two cheeks, with the short stay hooked over the socket.
    const seat=s*7.842,stop=9.417;
    put('filet',seat,.425,stop,.83,.213,.691,ash,stone);
    put('filet',seat,.559,stop,.643,.071,.482,lead,brass);
    for(const f of sides){
      put('filet',s*7.715,.868,stop+.124*f,.233,.569,.058,bronze,brass);
      near(seat,stop,d=>{
        d.put('bead',s*7.715,1.04,stop+.181*f,.103,.104,.046,copper,brass);
        d.put('pole',s*8.008,.602,stop+.159*f,.064,.029,.064,iron,brass);
      });
    }
    put('pole',s*7.715,1.04,stop,.089,.359,.089,iron,brass,0,0,turn);
    beam(s*7.715,1.04,stop,s*8.129,1.876,stop,.107,lead,brass);
    box(s*8.084,1.876,stop,.192,.281,.314,bronze,brass);

    // Panelled spandrels occupy the lower part of the two existing
    // shutters. Keep the lattice in the reveal between the stone sockets.
    for(const z of [-6.764,-1.794]){
      box(s*8.253,1.683,z,.278,2.653,3.661,elm,wood);
      put('filet',s*8.124,.534,z,.424,.424,3.515,slate,stone);
      box(s*8.061,2.961,z,.342,.139,3.744,oak,wood);
      box(s*8.042,2.494,z,.153,.741,3.489,dark,wood);
      for(const f of sides){
        box(s*8.049,1.449,z+f*.838,.157,1.213,1.587,wine,wood);
        box(s*8.039,1.449,z+f*1.758,.191,1.419,.132,red,wood);
      }
      near(s*8,z,d=>{
        for(let i=-5;i<=5;i++){
          const x=s*7.936;
          d.box(x,2.498,z+i*.321,.089,.74,.051,oak,wood);
          if(i===5)break;
          const a=z+i*.321;
          for(const f of sides)
            d.beam(x,2.504+.167*f,a,x,2.504-.167*f,a+.321,.036,oak,wood);
        }
        for(const h of [2.082,2.873])d.box(s*7.938,h,z,.178,.108,3.63,red,wood);
        for(const h of [.833,2.017])d.box(s*7.963,h,z,.09,.037,3.641,copper,brass);
        for(const f of sides){
          const centre=z+f*.838;
          d.put('filet',s*7.962,1.448,centre,.082,1.028,1.41,oak,wood);
          d.put('filet',s*7.929,1.448,centre,.061,.908,1.276,elm,wood);
        }
      });
    }
  }

  // Short threshold stones bed the heels of both posts.
  // The two outer slabs meet the inset metal lines in the original deck.
  // The middle is kept open for the uninterrupted north-south walk.
  for(const s of sides){
    put('filet',s*7.781,.373,.646,.937,.121,2.114,ash,stone);
    put('filet',s*7.781,.372,10.713,.942,.116,1.814,ash,stone);
    box(s*7.568,.439,.646,.209,.015,.56,iron,brass);
    for(const f of sides)put('pole',s*7.568,.452,.646+f*.178,.078,.017,.078,bronze,brass);
  }

  // A framed elm counter. The rear legs stand inboard of the long
  // bronze fillet on the bridge, both feet of each trestle on stone.
  const x=6.455,z=15.657,top=1.232;
  put('filet',x,top-.046,z,1.028,.092,2.348,elm,wood);
  for(const f of sides){
    const end=z+f*.981,leg=x+f*.352;
    box(leg,1.089,z,.079,.164,2.012,wine,wood);
    box(leg,.62,z,.049,.092,2.043,elm,wood);
    box(x,1.081,end,.751,.16,.078,oak,wood);
    box(x,.533,end,.765,.091,.093,elm,wood);
    for(const t of sides){
      const foot=x+t*.352;
      put('filet',foot,.751,end,.108,.804,.112,oak,wood);
      put('filet',foot,.361,end,.137,.082,.138,lead,brass);
      beam(foot,.813,end,foot,1.08,end-.249*f,.057,oak,wood);
    }
  }

  // A single unfolded sheet with two old fold lines and a lifting edge.
  k.patch('mingdePassSheet',32,8,(u,v)=>{
    const t=2*v-1;
    const fold=Math.max(0,1-32*Math.min(Math.abs(u-.3125),Math.abs(u-.6875)));
    const ripple=.0013*(1+sin(27*u+t*1.3))*Math.abs(t)**3;
    const lip=.012*(1-u)**24*(1+.36*t);
    return [u-.5+.26*lip,.003*fold+ripple+lip,.5*t+.002*sin(18*u)*t,u,1-v];
  });
  near(x,z,d=>{
    // Recessed edge mouldings, through tenons and split corner plates.
    for(const f of sides){
      const end=z+f*.981,leg=x+f*.352;
      d.box(x,top+.018,z+f*1.125,1.003,.051,.061,oak,wood);
      d.box(x,top-.041,z+f*1.174,.951,.012,.008,copper,brass);
      d.box(x+f*.51,top-.043,z,.013,.012,2.075,bronze,brass);
      d.box(leg,1.151,z,.156,.059,2.132,oak,wood);
      for(const t of sides){
        const foot=x+t*.352;
        d.put('filet',foot,.429,end,.123,.048,.13,copper,brass);
        d.put('filet',foot,.615,end+.062*f,.073,.053,.021,elm,wood);
        d.put('bead',foot-.055,.528,end,.023,.02,.024,copper,brass);
        d.box(x+t*.504,top-.045,z+f*1.011,.027,.084,.184,bronze,brass);
      }
    }
    // A flat writing board with two bronze weights along its edges.
    // Its right edge faces south. The seal impression and the upturned
    // stamp use the same carved matrix, mirrored in the print atlas.
    const pageX=6.412,pageZ=15.534,a=-1.393;
    d.put('filet',pageX,top+.011,pageZ,.677,.022,.453,jade,wood,a);
    d.put('filet',pageX,top+.024,pageZ,.655,.006,.425,0x67523c,wood,a);
    d.put('mingdePassSheet',pageX,top+.028,pageZ,.568,1,.346,0xe1c191,112,a);
    for(const f of sides){
      const u=f*.308;
      const X=pageX+u*cos(a),Z=pageZ-u*sin(a);
      d.put('filet',X,top+.037,Z,.031,.02,.309,bronze,brass,a);
      for(const t of sides)d.put('bead',X+.12*t*sin(a),top+.047,
        Z+.12*t*cos(a),.016,.008,.016,jade,15);
    }

    // An open seal box doubles as a cradle. Both the bevel of the
    // square foot and the pierced knob bear on the lining.
    const sealX=6.394,sealZ=15.975,tilt=.415;
    const lining=top+.021,half=.0545,back=.0185;
    const H=lining+half*cos(tilt)+back*sin(tilt);
    const seal=(v,w)=>[sealX+v*sin(tilt)-w*cos(tilt),H+v*cos(tilt)+w*sin(tilt),sealZ];
    d.put('filet',sealX+.024,top+.008,sealZ,.231,.016,.142,elm,wood);
    d.put('filet',sealX+.024,top+.018,sealZ,.206,.006,.117,0x50302b,0);
    for(const f of sides)d.put('filet',sealX+.024,top+.025,sealZ+f*.065,.229,.032,.012,oak,wood);
    d.put('filet',...seal(0,0),2*half,2*half,2*back,bronze,brass,-turn,0,-tilt);
    d.put('brocade',...seal(0,back+.001),.087,.087,1,0x9d4932,113,-turn,0,-tilt);
    d.put('collar',...seal(0,-.026),.073,.022,.072,copper,brass,-turn,0,turn-tilt);
    d.put('lip',...seal(0,-.061),.071,.066,.088,bronze,brass,0,-tilt);
    // Inkstone, a brush resting across two forked saddles, and the
    // small pool of cinnabar. The pool sits inside a separately turned lip.
    d.put('hkInkstone',6.683,top,15.029,.251,.051,.335,lead,stone,-.292);
    d.put('petalDisc',6.693,top+.024,14.997,.14,.192,1,0x19171c,0,-.292,0,-turn);
    for(const f of sides){
      const Z=15.616+f*.13;
      d.put('filet',6.785,top+.011,Z,.117,.021,.038,jade,15);
      for(const t of sides)d.beam(6.785,top+.018,Z,6.785+t*.032,top+.051,Z,.015,jade,15);
    }
    const brush=top+.042;
    d.put('shaft',6.785,brush,15.604,.018,.438,.018,oak,wood,0,0,turn);
    d.put('pole',6.785,brush,15.401,.021,.045,.021,copper,brass,0,0,turn);
    d.put('hkBrush',6.785,brush,15.339,.026,.084,.026,0x2c2220,0,0,0,turn);
    d.put('bead',6.785,brush,15.828,.019,.019,.025,lead,brass);
    d.put('socket',6.682,top+.023,16.046,.191,.046,.191,jade,15,0,0,PI);
    d.put('pole',6.682,top+.046,16.046,.153,.004,.153,0x8d3023,0);
    d.put('lip',6.682,top+.05,16.046,.188,.188,.198,bronze,brass,0,0,turn);

    // A sheaf beneath the lamp and two rolled copies held between
    // wooden cleats. Short bindings follow the roll, clear of the paper.
    const paper=0xc49f70;
    for(let i=0;i<3;i++){
      const X=6.276+i*.012,Z=14.984-i*.014;
      d.put('filet',X,top+.017+.032*i,Z,.319,.034,.391,i===0?elm:paper,i===0?wood:0,-.043*i);
    }
    d.put('hkFlap',6.3,top+.098,14.956,.319,.009,.391,0xd8b781,0,-.086);
    d.put('box',6.3,top+.108,14.956,.013,.005,.395,wine,0,-.086);
    d.put('hkSeal',6.307,top+.109,14.986,.059,.014,.057,0x963028,0);
    for(const f of sides){
      d.put('filet',x+.198*f,top+.019,16.436,.047,.038,.363,elm,wood);
      const Z=16.436+.074*f,r=.058;
      d.put('shaft',x,top+.038+r,Z,2*r,.548,2*r,f>0?paper:0xddbe8f,0,0,turn);
      d.put('pole',x,top+.038+r,Z,.041,.609,.041,elm,wood,0,turn);
      d.put('shaft',x,top+.038+r,Z,.12,.038,.12,f>0?jade:wine,0,0,turn);
      for(const t of sides){
        d.put('collar',x+t*.284,top+.038+r,Z,.05,.022,.05,bronze,brass,0,turn);
        d.put('lip',x+t*.2745,top+.038+r,Z,.092,.092,.052,0x9b7042,0,turn);
      }
    }
  });
}
