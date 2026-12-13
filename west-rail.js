/* The line is straight and level through the station. Both running rails,
   the ribbed fascia, the platform edges and the axles share the gauge. */
function buildWestRail(kit,shop){
  const {T,mat,put,patch,box,line,beam,roundBeam,joinery,turned,sides}=kit;
  const {ink,ebony,wine,brown,red,teal,brass,gilt,bronze,cream,stone,coal,lamp,roof}=shop;
  const {metal,block}=mat;
  const {PI,sin,cos}=Math;
  const deck=westHeight(0),gauge=.948,railY=deck+.183;
  const spans=[];
  // A ribbed section swept normal to the horizontal tangent avoids gaps
  // between rigid boxes at each change of grade or heading.
  function viaduct(id,points,parts,stations,cars,distant=false){
    const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
    const ls=path.getLength();
    const sections=Array.from({length:parts+1},(_,i)=>{
      const t=i/parts,p=path.getPointAt(t),v=path.getTangentAt(t);
      // The first frame of either approach is perpendicular to the
      // station. A curved centreline alone would leave its outer lip open.
      const a=!i&&!distant?(v.x<0?PI:0):Math.atan2(-v.z,v.x);
      return {p,dir:shop.frame(p.x,p.y,p.z,a),a,grade:v.y/Math.hypot(v.x,v.z)};
    });
    for(const [i,{p}] of sections.entries()){
      spans.push({x:p.x,y:p.y,z:p.z,pier:stations.includes(i)});
    }
    // Adjacent strips share both endpoints down each side of the web.
    const web=[[0,1.552],[-.051,1.556],[-.306,1.468],[-.396,1.48],
      [-.951,1.347],[-1.124,1.395],[-1.586,.99]];
    const finish=[[wine,0],[red,0],[gilt,metal],[teal,0],[brass,metal],[red,0]];
    function strip(key,a,b,c,k){
      const name=id+key;
      patch(name,parts,1,(u,v)=>{
        const {dir}=sections[Math.round(u*parts)];
        const [h,w]=v?b:a;
        return [...dir(0,h,w),u*ls,v];
      });
      put(name,0,0,0,1,1,1,c,k);
    }
    strip('crown',[0,-1.552],[0,1.552],ebony,0);
    strip('soffit',[-1.586,-.99],[-1.586,.99],ink,0);
    for(const s of sides){
      const edge=web.map(([y,w])=>[y,w*s]);
      for(const [j,[c,k]] of finish.entries())strip('edge'+s+'_'+j,edge[j],edge[j+1],c,k);
      if(!distant){
        for(const t of sides){
          const w=s*gauge+t*.091;
          strip('rail'+s+'_'+t,[0,w],[.183,w],bronze,metal);
        }
        strip('steel'+s,[.183,s*gauge-.093],[.183,s*gauge+.093],0xe6c897,metal);
      }
    }
    if(!distant)for(let i=0;i<parts;i++){
      const {dir:p,a}=sections[i];
      box(...p(0,.041,0),.208,.098,2.66,0x613529,0,a);
      for(const s of sides){
        const A=p(0,-.458,1.467*s),B=sections[i+1].dir(0,-.892,1.372*s);
        beam(...A,...B,.082,brass,metal);
        if(i%2===0)put('bead',...A,.146,.123,.136,gilt,metal);
      }
    }
    // Use the same position and bearing for the far parked cars.
    for(const i of cars){
      const {dir,a,grade,p:{x,y,z}}=sections[i];
      const rail=distant?0:.183;
      box(x,y+rail+.691,z,4.598,.397,2.586,ebony,0,a);
      box(x,y+rail+1.711,z,4.213,1.861,2.417,wine,0,a);
      roof(x,y+rail+3.012,z,5.684,3.826,1.357,false,a,'shopRoof',0x26525b);
      for(const s of sides){
        for(const t of sides){
          const h=rail+.321+grade*1.577*t;
          put('pole',...dir(1.577*t,h,s*gauge),.648,.574,.648,bronze,metal,a,0,PI/2);
          put('bead',...dir(1.577*t,h,s*1.271),.301,.301,.143,gilt,metal,a);
          put('bead',...dir(2.267*t,rail+1.979,s*1.471),.342,.513,.34,0xff9d38,mat.wick);
        }
        box(...dir(0,rail+1.77,s*1.213),3.936,1.042,.081,cream,mat.lattice,a);
        box(...dir(0,rail+.781,s*1.298),4.712,.143,.121,brass,metal,a);
        box(...dir(0,rail+1.098,s*1.251),4.31,.242,.139,teal,mat.frieze,a);
        for(let j=-2;j<=2;j++)box(...dir(j,rail+1.767,s*1.292),.108,1.474,.124,red,0,a);
        box(...dir(2.107*s,rail+1.794,0),.092,1.041,1.711,cream,mat.lattice,a);
      }
    }
    for(const i of stations){
      const {p:{x,y,z},dir,a}=sections[i];
      const Y=y-1.161,d=distant?1.081:1;
      for(const [lo,W,D,H,c,k] of [[.325,3.88,3.91,.811,coal,block],[.889,3.27,3.41,.397,stone,block],
        [1.267,2.53,2.573,.471,bronze,metal],[(1.44+Y)/2,1.665,1.873,Y-1.44,wine,0],
        [Y-1.721,2.1,2.153,.473,teal,0],[Y-1.422,2.33,2.41,.191,gilt,metal],[Y-.479,3.57,3.031,.557,red,0]]){
        box(x,lo,z,W*d,H,D*d,c,k,a);
      }
      for(const s of sides){
        for(const f of sides){
          const base=dir(.657*s,-4.653,.743*f),tip=dir(4.327*s,-1.451,1.195*f);
          beam(...base,...tip,.424,red);
          beam(...dir(.657*s,-4.328,.994*f),...dir(4.321*s,-1.278,1.438*f),.111,brass,metal);
          put('shield',...dir(2.791*s,-2.768,1.174*f),.532,1.661,.328,gilt,metal,a,-s*.526);
        }
        box(...dir(0,-y*.5-1.031,s*1.016),.373,y-4.754,.173,0x235050,0,a);
        if(!distant){
          box(...dir(0,-1.674,s*1.484),4.057,.476,.157,teal,mat.frieze,a);
          for(const t of sides){
            beam(...dir(.913*t,-3.769,1.073*s),...dir(2.433*t,-1.619,1.316*s),.231,0x47302c);
            box(...dir(.633*t,-y*.5-.706,s*.971),.127,y-4.123,.151,bronze,metal,a);
          }
          put('pole',...dir(0,-2.976,1.187*s),.947,.196,.947,teal,mat.patina,a,0,PI/2);
          put('boss',...dir(0,-2.976,1.291*s),.847,.847,1,brass,mat.endTile,a+(s<0?PI:0));
        }
      }
    }
  }

  for(const s of sides){
    // The side rails rise gradually above the second line of shops.
    const leads=[[23,deck,0],[25.5,deck+.073,-.058],[34,9.174,-3],[45,14.431,-4],[53,18.346,7],[56,21.267,28],
      [53,23.218,55],[66,24.831,79],[95,25.438,94],[155,25.703,98]];
    viaduct('mainLine'+s,leads.map(([x,y,z])=>[s*x,y,z+(x>34&&s<0?(x-34)*.163:0)]),147,[8,24,42,61,88,113,135],[s<0?39:54]);
    for(const dir of [-1,1]){
      box(11.5*s,deck-.672,dir*1.484,23.02,1.31,.27,wine);
      box(11.5*s,deck-.858,dir*1.609,23.031,.173,.084,brass,metal);
    }
    box(s*11.5,deck-.817,0,23.013,1.558,2.821,ebony);
    box(s*11.5,railY-.089,gauge,23,.178,.184,brass,metal);
    box(s*11.5,railY-.089,-gauge,23,.178,.184,brass,metal);
    for(let j=0;j<26;j++)box(s*(j+.5)*23/26,deck+.053,0,.22,.099,2.64,0x532c21);
  }
  viaduct('highLine',[[-271,33.271,-84],[-129,32.721,-49],[-78,29.997,-43],[-38,22.44,-34],
    [0,19.772,-28],[41,22.673,-39],[62,27.471,-59],[116,25.32,-78],[163,21.887,-130],
    [203,19.716,-241]],193,Array.from({length:23},(_,i)=>6+8*i),[92,112],true);

  // The loaded car has a separate covered cab and a low flat bed. The
  // gold rim touches the rail and the spokes radiate from a common hub.
  const radius=.513,axleY=railY+radius,bedY=axleY+.534;
  const cx=westPlan.tram;
  turned('axleRim',[[.385,-.115],[.472,-.114],[.512,-.076],[.513,.072],
    [.486,.107],[.39,.104],[.373,.081],[.373,-.089],[.385,-.115]],28);
  function axle(x){
    put('pole',x,axleY,0,.172,2.334,.172,coal,metal,0,0,PI/2);
    for(const s of sides){
      const z=gauge*s;
      put('axleRim',x,axleY,z,1,1,1,bronze,metal,0,0,PI/2);
      put('ring',x,axleY,z+s*.11,.926,.926,.926,gilt,metal);
      put('pole',x,axleY,z,.32,.407,.32,teal,metal,0,0,PI/2);
      put('bead',x,axleY,z+s*.217,.219,.219,.107,brass,metal);
      for(let i=0;i<8;i++){
        const a=PI*i/4;
        box(x+.261*sin(a),axleY+.261*cos(a),z,.055,.29,.104,brass,metal,0,-a);
      }
    }
  }
  function bed(x,w){
    for(const s of sides)axle(x+s*(w*.5-.861));
    for(const [h,H,d,c,k] of [[-.211,.274,2.519,wine,0],[-.113,.125,2.676,brass,metal],
      [.047,.215,2.907,teal,0],[.177,.086,2.981,gilt,metal],[.269,.129,2.872,0x834429,mat.board]]){
      joinery(x,bedY+h,0,w,H,d,c,k);
    }
    for(const f of sides)for(const s of sides){
      line(t=>[x+s*(w/2+t*.616),bedY+.077+.331*t*t,1.373*f],8,.093,brass,metal);
      put('bead',x+s*(w/2+.629),bedY+.439,1.371*f,.21,.22,.196,gilt,metal);
    }
  }
  bed(cx,7.302);
  const cart=cx+7.491;
  bed(cart,5.171);
  roundBeam([cx+3.544,bedY,0],[cart-2.326,bedY,0],.128,bronze,metal,'pole');
  const floor=bedY+.338;
  box(cx,floor+1.192,0,6.042,2.342,2.224,ebony);
  for(const s of sides){
    const z=1.167*s;
    for(let i=-3;i<=3;i++){
      const x=cx+i;
      box(x,floor+1.351,z,.113,2.699,.129,red);
      if(i===3)continue;
      // The paper sits behind a projecting wooden sash. Its two lights
      // by three share the pitch of the smaller lattice drawn on the paper.
      const mid=floor+1.399;
      box(x+.5,mid,z,.858,1.386,.087,cream,mat.lattice);
      for(const side of [-1,0,1]){
        joinery(x+.5+side*.429,mid,z+.067*s,.036,1.393,.044,side?wine:0x663824);
      }
      for(const j of [-1.5,-.5,.5,1.5]){
        joinery(x+.5,mid+j*.462,z+.069*s,.856,.032,.048,brown);
      }
      for(const j of [-1,0,1])put('bead',x+.5,mid+j*.462,z+.095*s,.053,.08,.031,brass,metal);
      box(x+.5,floor+.408,z+.113*s,.828,.475,.072,teal,mat.frieze);
      box(x+.5,floor+2.308,z+.098*s,.842,.27,.08,red,mat.weave);
      for(const Y of [.688,2.117])box(x+.5,floor+Y,z+.067*s,.891,.042,.066,brass,metal);
    }
    box(cx,floor+.277,z+.129*s,6.475,.146,.119,brass,metal);
    box(cx,floor+2.521,z,6.62,.19,.29,wine);
    for(const j of sides){
      put('pin',cx+j*3.137,floor+1.236,z,.169,2.417,.169,red);
      lamp(cx+j*3.515,floor+1.964,1.241*s,.39,.582,0xffbe51,.207);
      box(cx+j*3.078,floor+1.382,s*.449,.083,1.787,.753,cream,mat.lattice);
    }
    for(const j of [-1,0,1]){
      const x=cx+s*j*.631;
      box(x,floor+2.443,s*1.567,.124,.172,.636,bronze,metal);
      shop.coin([21,23,29][j+1],x,floor+2.331,s*1.912,.552,s>0?0:PI);
    }
    for(const j of sides){
      const X=cx+j*2.214;
      shop.swag(X,floor+2.574,s*1.486,2.236,.572,0,red);
    }
  }
  roof(cx,floor+2.752,0,7.902,3.527,1.127);
  for(const s of sides){
    const x=cx+s*3.938;
    // The return grows out of the end slope, not above the tile line.
    const tip=t=>[cx+s*(2.76+1.696*t),floor+3.079-.832*t+1.429*t*t,0];
    line(tip,13,t=>.19-.118*t,0x245452,mat.patina);
    line(t=>{const [X,Y,Z]=tip(t);return [X,Y+.144-.081*t,Z]},13,.042,gilt,metal);
    put('shield',...tip(1),.159,.514,.17,brass,metal,0,-s*.751);
    for(const f of sides){
      roundBeam([cx+3.164*s,floor+2.805,1.471*f],[x,floor+3.079,1.736*f],.074,teal,mat.patina);
    }
  }
  for(let i=0;i<4;i++){
    for(const s of sides){
      const x=cart+(i-1.5)*1.187,z=.604*s,h=1.17+(i%3)*.283;
      joinery(x,floor+h*.5,z,1.142,h,1.041,i%2?0x965638:0xbc743c,mat.board);
      for(const d of sides){
        box(x+d*.376,floor+h*.5,z,.069,h+.024,1.06,0x523324,mat.cord);
        box(x,floor+h*.5,z+d*.394,1.153,h+.042,.081,brass,metal);
      }
      if(i>0&&i<3)put('roll',x,floor+h+.211,z,.42,1.192,.42,i===1?teal:red,mat.roll,0,0,PI/2);
    }
  }
  return spans;
}
