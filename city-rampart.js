// Palace frontage in the city view. The raised procession, lamps at the
// waterline and the last stretch of wall at each side already have builders.
function buildPalaceEnclosure(work){
  const {put,box,level,beam,halo,sides,wood,brass,stone,plaster,
    ink,slate,rock,wine,red,timber,jade,tile,gold,amber}=work;
  const wallZ=-256.5,walk=14,clay=0x72404a,bronze=0xab663b,pale=0xb19788;
  const halfGate=palaceWharf.northHalf;

  function pendant(x,y,z,drop,r){
    put('pole',x,y,z,r,1.32*r,r,0xffba62,5);
    halo(x,y,z,r*5.3,0xe5661f);
    work.near(x,z,d=>{
      d.box(x,y+drop*.5,z,.063,drop,.063,timber,wood);
      for(const k of sides)d.put('pole',x,y+k*.68*r,z,r*.88,.124*r,r*.88,bronze,brass);
      d.put('pole',x,y-.98*r,z,r*.124,.52*r,r*.124,red,wood);
      d.put('bead',x,y-.785*r,z,r*.22,r*.29,r*.22,gold,brass);
    });
  }

  // Keep the main hip, edge and raised ends visible from across the water.
  // The diagonal seams sample the five rows of the city's curved roof mesh.
  function eaves(x,y,z,w,h,depth,crown){
    put('roof',x,y,z,w,h,depth,tile,3);
    box(x,y-.18,z,w*.89,.44,depth*.86,timber,wood);
    if(crown){
      box(x,y+h,z,w*.605,.25,.38,bronze,brass);
      for(const s of sides)beam(x+s*w*.295,y+h,z,x+s*(w*.302+.43),y+h+.68,z,.24,gold,brass);
    }
    for(const f of sides){
      const edge=z+f*depth*.49;
      box(x,y-.095,edge,w*.65,.24,.25,wine,wood);
      for(const s of sides){
        const u=x+s*w*.324,v=x+s*w*.434,tip=x+s*w*.5;
        beam(u,y-.08,edge,v,y+h*.136,edge,.238,wine,wood);
        beam(v,y+h*.136,edge,tip,y+h*.32,edge,.233,bronze,brass);
      }
    }
    work.near(x,z,d=>{
      for(const f of sides){
        const edge=z+f*depth*.49;
        d.box(x,y-.215,edge+f*.079,w*.656,.073,.198,bronze,brass);
        d.box(x+f*w*.49,y-.071,z,.22,.24,depth*.65,wine,wood);
        for(const s of sides){
          const tip=x+s*w*.5;
          const hip=t=>[x+s*w*(.29+.21*t),y+h*((1-t)**2+.32*t**3)+.054,z+f*depth*t*.5];
          for(let j=0;j<5;j++)d.beam(...hip(j/5),...hip((j+1)/5),.156,j===4?bronze:jade,j===4?brass:wood);
          d.beam(tip,y+h*.32,edge,tip+s*.29,y+h*.32+.41,edge+f*.23,.145,gold,brass);
          d.beam(x+s*w*.49,y-.065,z+f*depth*.32,tip,y+h*.32-.052,edge,.166,timber,wood);
        }
      }
    });
  }

  // Open colonnades alternate with enclosed upper chambers. A lower skirt
  // turns back under the next floor at the two double-eaved towers.
  function pavilion(x,y,z,w,depth,h,rise,window,crown=true,openCentre=false){
    const half=w*.383,face=depth*.344,top=y+h;
    // Three openings leave the middle bay over the gangway free of posts.
    const bays=openCentre?3:2*Math.ceil(half/4.67);
    if(window){
      level(x,y,z,w*.72,h,depth*.606,wine,wood);
      level(x,y+h*.264,z,w*.73,h*.51,depth*.623,window,2);
      box(x,y+.13,z,w*.874,.47,depth*.836,red,wood);
      box(x,y+.417,z,w*.88,.126,depth*.84,bronze,brass);
      for(const s of sides){
        box(x+s*half,y+h*.5,z,.57,h,.57,red,wood);
        box(x+s*half,y+h*.257,z,.41,.224,depth*.707,timber,wood);
      }
    }
    if(!crown)level(x,top,z,w*.59,rise*.8,depth*.552,ink,wood);
    for(const f of sides){
      const front=z+f*face;
      box(x,top-.633,front,w*.858,.514,.86,red,wood);
      box(x,top-.357,front+f*.364,w*.876,.223,.71,jade,wood);
      if(window)box(x,y+h*.256,front,w*.806,.228,.463,timber,wood);
      for(let i=0;i<=bays;i++){
        const u=x+half*(2*i/bays-1);
        box(u,y+h*.49,front,.54,h*.98,.54,red,wood);
        if(i===1||i===bays-1||(!window&&bays>6&&i===bays/2))
          pendant(u,top-1.83,front+f*.9,1.54,window?.95:.81);
      }
      work.near(x,front,d=>{
        d.box(x,top-.885,front+f*.35,w*.856,.094,.253,bronze,brass);
        for(let i=0;i<=bays;i++){
          const u=x+half*(2*i/bays-1);
          d.box(u,y+.253,front,.797,.534,.797,rock,stone);
          d.box(u,y+.61,front,.624,.19,.624,bronze,brass);
          d.box(u,top-1.08,front,.847,.32,.833,jade,wood);
          d.box(u,top-.808,front+f*.369,.522,.313,1.69,wine,wood);
          d.box(u,top-.755,front+f*1.2,.452,.212,.106,gold,brass);
          d.box(u,top-.577,front+f*.736,1.46,.204,.58,red,wood);
          d.beam(u,top-1.58,front,u,top-.524,front+f*.93,.237,timber,wood);
        }
      });
    }
    eaves(x,top,z,w,rise,depth,crown);
  }
  function waterHall(x,y,z,w,depth,upper){
    const h=4.83,top=y+h;
    pavilion(x,y,z,w,depth,h,upper?1.92:depth*.265,null,!upper,true);
    if(upper)pavilion(x,top+1.431,z,w*.81,depth*.85,4.36,3.23,amber);
    // Expose the underside of the roof. Tie the two rows of posts with
    // deep cross beams, inset bronze strips and a stepped central coffer.
    for(const s of sides){
      const u=x+s*w*.383;
      box(u,top-.61,z,.476,.561,depth*.801,red,wood);
      box(u,top-.922,z,.538,.112,depth*.815,bronze,brass);
      pendant(u-s*.31,top-1.91,z,1.63,.733);
    }
    work.near(x,z,d=>{
      for(let j=-3;j<=3;j++){
        const u=x+j*w*.383/3;
        d.box(u,top-.414,z,.246,.318,depth*.87,timber,wood);
        if(!(j%2))continue;
        d.box(u,top-.757,z,.375,.409,depth*.677,wine,wood);
        d.box(u,top-.974,z,.277,.069,depth*.672,bronze,brass);
        for(const f of sides){
          const v=z+f*depth*.344;
          d.beam(u,top-1.922,v,u,top-.865,v-f*1.487,.212,red,wood);
          d.put('collar',u,top-1.963,v,.78,.096,.78,bronze,brass);
          d.put('socket',u,y+.168,v,.958,.349,.958,0x998783,stone);
        }
      }
      for(let j=0;j<3;j++)for(const f of sides){
        const r=2.23-.451*j,v=top-.556-j*.129;
        const c=[jade,wine,bronze][j];
        d.box(x,v,z+f*r,2*r+.139,.23,.146,c,j===2?brass:wood);
        d.box(x+f*r,v,z,.146,.23,2*r-.126,c,j===2?brass:wood);
      }
      d.put('octBase',x,top-.801,z,2.411,.19,2.411,jade,brass);
      d.put('petalDisc',x,top-.909,z,2.017,2.017,1,0xbd8c50,7,0,0,Math.PI/2);
    });
  }

  // The skirt sits just behind the existing illuminated embankment. The
  // deep relief of the piers continues on the street side of the wall.
  function curtain(x,w){
    level(x,-.16,wallZ,w,10.16,10.32,clay,plaster);
    level(x,-.23,wallZ,w,3.36,11.54,slate,stone);
    level(x,3.13,wallZ,w,.416,11.84,rock,stone);
    if(w<6)return;
    const bays=Math.ceil(w/17.5);
    for(let i=0;i<bays;i++){
      const u=x+w*((i+.5)/bays-.5);
      for(const f of sides){
        const z=wallZ+f*5.37;
        level(u,.06,z,3.14,3.71,1.521,slate,stone);
        level(u,3.77,z,2.27,6.61,1.055,0x8a5a59,stone);
        level(u,9.43,z,2.751,1.33,1.489,0x542837,wood);
        beam(u,8.25,z+f*.29,u,10.88,z+f*.987,.524,red,wood);
        work.near(u,z,d=>{
          d.box(u,4.132,z,2.512,.332,1.314,pale,stone);
          d.box(u,9.439,z,2.952,.172,1.622,bronze,brass);
          for(const s of sides){
            d.box(u+s*.793,6.816,z+f*.542,.157,4.77,.132,bronze,brass);
            d.beam(u+s*.521,9.721,z+f*.68,u+s*1.821,10.92,z+f*.68,.317,wine,wood);
          }
        });
      }
    }
  }

  // Continue the 7.4 m mooring decks through the masonry. The upper landing
  // clears the bank rail. The steps descend northwards before the cross street.
  function passage(x){
    const floor=2.335,start=-257.6,run=5.94,steps=14;
    level(x,-.13,(start-249.03)*.5,7.4,floor+.13,-249.03-start,rock,stone);
    for(let j=0;j<steps;j++){
      const h=floor*(1-j/steps),dz=run/steps;
      level(x,-.077,start-(j+.5)*dz,7.4,h+.077,dz,j%4?rock:0x826e74,stone);
    }
    for(const s of sides){
      const u=x+s*3.41;
      const corner=Math.abs(x)===palaceLandings[0]&&x*s<0;
      const end=corner?palaceWharf.wingZ-1.52:-249.03;
      box(u,floor+.14,(start+end)*.5,.557,.283,end-start,slate,stone);
      box(u,floor+1.221,(start+end)*.5,.284,.246,end-start,red,wood);
      if(corner)box(u,floor+.663,end,.347,1.526,.369,wine,wood);
      beam(u,floor+.22,start,u,.22,start-run,.429,slate,stone);
      beam(u,floor+1.221,start,u,1.221,start-run,.231,red,wood);
      // The mooring deck owns the first pair of posts at z = -249.
      for(let j=1;j<=4;j++){
        const z=start-(j<2?4.285*(j-2):run*(j-2)/2);
        const y=floor*Math.min(1,(4-j)/2);
        box(u,y+.663,z,.347,1.526,.369,wine,wood);
      }
      level(x+s*4.47,.04,wallZ,.706,9.69,9.16,timber,wood);
    }
    for(const f of sides){
      const z=wallZ+f*5.32;
      box(x,9.794,z,11.6,1.118,1.553,red,wood);
      box(x,10.477,z,11.82,.299,1.67,bronze,brass);
      box(x,11.674,z,8.47,1.428,1.456,jade,wood);
      put('ember',x,11.674,z+f*.781,1.526,1.941,.569,gold,brass);
      for(const s of sides){
        const u=x+s*4.94;
        level(u,0,z,1.524,3.762,1.737,slate,stone);
        level(u,3.762,z,1.163,5.91,1.409,red,wood);
        beam(u,7.16,z,x+s*2.352,9.762,z,.748,wine,wood);
        pendant(u,7.541,z+f*.969,2.052,1.131);
      }
    }
    work.near(x,wallZ,d=>{
      for(let j=1;j<=7;j++)d.box(x,9.69,wallZ+(j-4)*1.268,9.56,.626,.491,timber,wood);
      for(const s of sides){
        const u=x+s*4.94;
        for(const f of sides){
          const z=wallZ+f*5.32;
          for(const y of [3.824,4.24,8.586,9.06])d.box(u,y,z,1.364,.171,1.55,bronze,brass);
          d.beam(u,7.01,z+f*.391,x+s*2.353,9.613,z+f*.391,.173,gold,brass);
          d.box(u,9.392,z+f*.84,1.285,.223,.756,jade,wood);
          d.box(x+s*2.654,11.66,z+f*.719,3.19,.122,.171,bronze,brass);
        }
        for(let j=0;j<=4;j++){
          const z=wallZ+1.76*(j-2);
          d.box(x+s*4.09,5.969,z,.182,7.17,.233,wine,wood);
          for(const y of [3.37,5.48,8.23])d.put('bead',x+s*3.977,y,z,.212,.245,.245,gold,brass);
        }
      }
    });
  }

  // Turn the exposed end of the parapet towards the processional stairs.
  // The far end steps south by 1.5 m to meet the outer wall at the bridge.
  function returns(s){
    const x=s*25.64,face=s*24.73;
    level(x,-.15,wallZ,3.26,3.481,12.578,slate,stone);
    level(x,3.331,wallZ,3.148,.463,12.718,pale,stone);
    level(x,3.794,wallZ,1.756,8.89,11.486,0x8b6063,plaster);
    level(x,12.684,wallZ,2.865,.724,12.46,wine,wood);
    level(x,13.408,wallZ,3.208,.612,12.957,rock,stone);
    level(s*24.849,14.02,wallZ,.813,.432,11.96,wine,wood);
    box(s*24.849,15.286,wallZ,.393,.266,11.947,red,wood);
    for(const f of sides){
      const z=wallZ+f*4.757;
      level(s*24.718,3.794,z,.849,8.95,1.044,red,wood);
      beam(s*24.61,10.304,z,s*24.61,12.97,z-f*2.55,.412,wine,wood);
      level(s*24.849,14,z,.644,1.714,.647,red,wood);
      level(s*24.849,15.714,z,.905,.213,.897,bronze,brass);
    }
    put('ember',face,8.27,wallZ,.647,7.81,4.172,bronze,brass);
    put('ember',face-s*.163,8.27,wallZ,.714,5.709,2.99,jade,brass);
    work.near(x,wallZ,d=>{
      for(const f of sides){
        const z=wallZ+f*4.757;
        for(const y of [4.12,9.97,12.05])d.box(s*24.718,y,z,1.067,.21,1.226,bronze,brass);
        d.beam(s*24.352,10.204,z,s*24.352,12.93,z-f*2.587,.118,gold,brass);
      }
      for(let i=-6;i<=6;i++)d.box(s*24.849,14.826,wallZ+i*.756,.159,.85,.175,timber,wood);
      d.put('ember',face-s*.327,8.27,wallZ,.732,3.624,1.207,gold,brass);
    });
    const joint=s*313.71;
    level(joint,-.15,-255.77,2.826,3.62,13.25,slate,stone);
    level(joint,3.47,-255.77,2.541,9.331,12.643,0x70495a,stone);
    level(joint,12.801,-255.77,2.849,1.328,13.725,rock,stone);
    for(const f of sides){
      const z=-255.77+f*5.925;
      level(joint,14.129,z,1.361,1.899,1.584,wine,wood);
      level(joint,16.028,z,1.545,.258,1.726,bronze,brass);
    }
  }

  // Two raised wings stand forward of the wall. A stone landing reaches
  // the outer corner of the original pier foot without entering the stairs.
  function wing(s){
    const x=s*36.5,z=-240.4;
    level(s*35.52,-.29,z,22.98,3.43,20.62,slate,stone);
    // A cross passage under the rear shoulder of the wing continues
    // at plinth level. Keep the high return to the battlements intact.
    const aisle=palaceWharf.wingZ;
    level(x,7.85,-249.01,11.78,5.537,6.52,clay,plaster);
    for(const q of sides){
      const v=aisle+q*1.485;
      box(x,7.665,v,16.86,.478,.49,wine,wood);
      box(x,7.394,v,16.93,.108,.517,bronze,brass);
      for(let j=-2;j<=2;j++){
        const u=x+3.85*j;
        level(u,3.14,v,.379,4.387,.36,red,wood);
        level(u,3.14,v,.579,.518,.56,slate,stone);
        box(u,7.197,v,.82,.359,.549,bronze,brass);
      }
    }
    for(let j=-2;j<=2;j++){
      const u=x+3.85*j;
      box(u,7.616,aisle,.357,.384,3.04,jade,wood);
      if(j%2)pendant(u,6.277,aisle,1.215,.826);
    }
    level(x,13.387,-248.67,12.08,.574,4.186,rock,stone);
    level(x,13.961,-247.151,4.131,3.121,.486,timber,wood);
    box(x,16.632,-247.471,4.525,.391,.592,red,wood);
    for(const q of sides){
      box(x+q*1.85,15.382,-247.439,.345,2.91,.421,red,wood);
      box(x+q*.876,15.706,-247.421,1.357,1.313,.116,0xc1814f,2);
      box(x+q*5.394,14.763,-249.021,.42,1.674,3.823,wine,wood);
      box(x+q*5.394,15.672,-249.021,.522,.201,3.96,bronze,brass);
    }
    level(x,3.14,z+.713,17.61,1.377,14.494,rock,stone);
    level(x,4.517,z+.164,15.41,12.844,13.062,0x916963,plaster);
    for(const [y,w,h,t,c,m] of [
      [16.94,16.02,.67,14.02,slate,stone],[17.61,17.33,.414,14.33,bronze,brass],
      [18.024,18.82,.796,14.93,wine,wood],[18.82,20.41,.69,15.11,jade,wood],
      [19.51,20.68,.24,15.34,gold,brass]
    ])level(x,y,z,w,h,t,c,m);
    for(const f of sides){
      const front=z+(f<0?-6.231:6.93);
      for(const q of sides){
        const u=x+q*7.15;
        level(u,4.44,front,1.793,12.641,1.77,pale,stone);
        level(u,4.37,front,2.18,.81,2.114,slate,stone);
        beam(u,13.57,front,x+q*9.736,18.98,front,.926,red,wood);
        beam(u,5.34,front+f*.893,u,13.82,front+f*.893,.275,bronze,brass);
      }
      const side=x+f*7.827;
      level(side,4.264,z,.477,11.593,4.92,0x60343a,wood);
      put('ember',side+f*.36,11.19,z,.825,8.18,4.69,bronze,brass);
      put('ember',side+f*.593,11.19,z,.939,5.789,3.28,jade,brass);
      for(const q of sides){
        beam(side,12.09,z+q*2.5,side+f*.384,17.6,z+q*5.87,.453,bronze,brass);
        pendant(side+f*.981,14.52,z+q*4.73,3.86,1.06);
      }
    }
    const face=z+6.9;
    level(x,4.48,face,10.628,12.559,.64,0x563344,wood);
    for(const q of sides){
      const u=x+q*4.78;
      beam(u,4.44,face+.41,u,12.233,face+.41,.348,bronze,brass);
      beam(u,12.18,face+.41,x,16.293,face+.41,.362,bronze,brass);
      pendant(u,13.88,face+1.092,4.614,1.22);
    }
    for(const [w,h,d,c,m] of [[6.01,10.53,.399,bronze,brass],[4.81,8.64,.663,jade,wood],
      [2.82,5.78,.917,gold,brass],[1.04,3.425,1.14,0x699e9d,brass]])
      put('ember',x,10.35,face+d,w,h,.812,c,m);
    work.near(x,z,d=>{
      // A pierced, stepped bronze setting can be seen best from the
      // bridge. Carry the gilded frame round both flanks of the pier.
      for(const f of sides){
        const edge=x+f*8.162;
        for(const [w,h,c] of [[.376,5.17,bronze],[.485,3.36,gold],[.56,2.05,0x3f8785]])
          d.put('ember',edge+f*w,11.19,z,.62,h,h*.432,c,brass);
        for(const q of sides){
          const v=z+q*4.73;
          d.box(edge+f*.402,18.15,v,1.55,.484,.655,wine,wood);
          d.box(edge+f*1.134,18.15,v,.168,.317,.46,gold,brass);
          d.box(edge,7.84,v,.52,6.82,.54,0x723732,wood);
          d.box(edge+f*.254,7.84,v,.132,6.74,.15,bronze,brass);
          d.beam(edge,10.89,v,edge,14.24,z+q*1.93,.29,bronze,brass);
          d.beam(edge,4.78,v,edge,7.98,z+q*1.61,.226,bronze,brass);
          const points=[[.24,5.56],[.24,6.65],[2.59,11.19],[1.29,13.67],[2.12,15.19]];
          for(let j=1;j<points.length;j++){
            const corner=([dz,y])=>[edge+f*.174,y,z+q*dz];
            d.beam(...corner(points[j-1]),...corner(points[j]),.187,gold,brass);
          }
          for(const y of [5.19,5.49,10.73])d.box(edge,y,v,.673,.126,.71,gold,brass);
        }
        for(let j=-3;j<=3;j++){
          const v=z+j*1.971;
          d.box(edge+f*.626,18.36,v,1.71,.477,.527,wine,wood);
          d.box(edge+f*1.521,18.36,v,.17,.288,.378,bronze,brass);
          d.beam(edge,16.58,v,edge+f*1.358,18.46,v,.322,red,wood);
        }
      }
      for(const f of sides)for(const q of sides){
        const u=x+q*7.15,v=z+(f<0?-6.231:6.93);
        for(const y of [5.277,13.63,16.28])d.box(u,y,v,1.994,.253,1.994,bronze,brass);
        d.beam(u+q*.399,13.7,v+f*.416,x+q*9.962,18.84,v+f*.416,.247,gold,brass);
        d.box(x+q*8.553,17.67,v,2.146,.672,1.321,wine,wood);
      }
      for(const q of sides){
        const u=x+q*4.78;
        d.box(u,18.385,face+.626,.589,.327,1.763,red,wood);
        d.box(u,18.36,face+1.503,.479,.227,.128,gold,brass);
        for(let j=0;j<3;j++)
          d.beam(x+q*(1.43+j*.994),5.636,face+.349,x+q*(2.22+j*.994),7.13+j*.691,face+.349,.127,bronze,brass);
      }
    });
    pavilion(x,19.75,z,23.41,17.62,5.72,2.65,0xfbb864,false);
    pavilion(x,27.47,z,18.93,13.88,4.66,3.54,0xd58c49);
  }

  for(const s of sides){
    // The adjoining city wall starts at |X| = 312.97, including its joint.
    const start=25.2,end=312.97,mid=s*(start+end)*.5,width=end-start;
    bankSections(start,end,palaceLandings,halfGate,(a,b)=>curtain(s*(a+b)*.5,b-a));
    for(const station of palaceLandings)passage(s*station);
    for(const [y,h,depth,c,m] of [[10,1.063,11.12,timber,wood],[11.063,1.916,11.64,wine,wood],
      [12.979,.657,12.21,jade,wood],[13.636,.364,12.79,rock,stone]])
      level(mid,y,wallZ,width,h,depth,c,m);
    returns(s);
    for(const f of sides){
      const z=wallZ+f*5.83;
      const count=44;
      const step=(width-.92)/count;
      const post=j=>start+.46+j*step;
      // Leave the short return to the front tower open between posts 1 and 2.
      for(const [a,b] of f>0?[[start,post(1)],[post(2),end]]:[[start,end]]){
        level(s*(a+b)*.5,walk,z,b-a,.47,.764,wine,wood);
        box(s*(a+b)*.5,walk+1.286,z,b-a,.26,.356,red,wood);
      }
      for(let j=0;j<=count;j++){
        const u=s*post(j);
        level(u,walk,z,.59,1.639,.594,red,wood);
        work.near(u,z,d=>{
          d.box(u,walk+1.683,z,.737,.167,.738,bronze,brass);
          d.box(u,walk+.528,z,.655,.192,.687,jade,wood);
          if(j===count||f>0&&j===1)return;
          d.box(u+s*step*.5,walk+.753,z,step,.124,.173,wine,wood);
          for(let k=1;k<5;k++)d.box(u+s*k*step/5,walk+.862,z,.146,.847,.181,timber,wood);
        });
      }
    }
    for(const [x,w,h,rise] of [[41.5,32,4.71,2.92],[89,44,4.16,2.78],[132,30,4.43,2.85],
      [199,32,4.07,2.61],[245,38,4.74,3.09],[303,19.6,3.81,2.42]])
      pavilion(s*x,walk,wallZ,w,12.4,h,rise,null);
    pavilion(s*167,walk,wallZ,27.43,13,5.12,2.35,0xe5a05d,false);
    pavilion(s*167,20.9,wallZ,20.67,10.77,4.65,3.49,0xc2814f);
    level(s*280,walk,wallZ,16.6,2.28,9.41,clay,plaster);
    pavilion(s*280,16.28,wallZ,21.23,12.2,4.91,3.65,0xf2b86f);
    wing(s);
  }
  return waterHall;
}
