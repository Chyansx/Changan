// Distances on each half of a desk are measured from the joint. The
// second coordinate always increases towards the entrance, on both sides.
function jingweiWriting(work){
  const {put,mat,turned,patch}=work,{PI,sin,cos,max}=Math;
  const {desks,deskLevel,top}=jingweiPlan,y=deskLevel+top;
  const copper=0xac7740,brass=0xc99c59,patina=0x8d734c,ebony=0x33262a;
  const paper=0xe6d6ad,buff=0xd6bc83,cream=0xeee2c4;
  const indigo=0x354351,moss=0x616547,umber=0x794634,jade=0x4d726b;

  // A stepped bronze foot, a baluster and a separate rolled wax pan.
  turned('jwDeskWriteFoot',[
    [.063,0],[.071,.003],[.073,.008],[.072,.013],[.066,.016],[.055,.016],
    [.053,.019],[.053,.023],[.048,.025],[.044,.025],[.039,.028],[.036,.034],
    [.027,.039],[.021,.04],[.021,.044],[.016,.046],[.009,.046]
  ],20);
  turned('jwDeskWriteStem',[
    [.014,.043],[.016,.048],[.014,.054],[.01,.058],[.008,.084],
    [.011,.094],[.016,.098],[.018,.103],[.016,.108],[.011,.111],
    [.01,.118],[.015,.124],[.019,.126],[.019,.13]
  ],14);
  turned('jwDeskWritePan',[
    [.009,.124],[.018,.125],[.024,.129],[.035,.131],[.043,.136],
    [.046,.143],[.046,.146],[.044,.148],[.041,.146],[.038,.14],
    [.033,.137],[.024,.135],[.021,.136],[.021,.149],[.019,.154],[.014,.155]
  ],18);
  turned('jwDeskWriteWax',[
    [.015,.146],[.015,.274],[.0155,.285],[.014,.292],
    [.011,.291],[.008,.287],[.002,.286]
  ],14);
  const flame=[[0,-.5],[.32,-.46],[.473,-.384],[.5,-.285],[.441,-.146],
    [.276,.024],[.137,.229],[.055,.378],[0,.5]];
  patch('jwDeskFlame',10,flame.length-1,(u,t)=>{
    const [r,h]=flame[Math.round(t*(flame.length-1))],a=2*PI*u;
    return [.081*t*t-r*sin(a),h,r*cos(a),u,t];
  },false);
  function light(x,z,y){
    put('jwDeskWriteFoot',x,y,z,1,1,1,patina,mat.gilt);
    put('jwDeskWriteStem',x,y,z,1,1,1,brass,mat.gilt);
    put('jwDeskWritePan',x,y,z,1,1,1,copper,mat.gilt);
    put('jwDeskWriteWax',x,y,z,1,1,1,0xffefd7,mat.wickWax);
    put('pin',x,y+.293,z,.005,.019,.005,0x221a19,mat.steel);
    put('jwDeskFlame',x,y+.3195,z,.022,.057,.022,0xffe6a3,mat.flame);
  }

  // The page and its plain reverse share a cut edge. The height is zero
  // on the back of a flat leaf and at the valleys of an accordion fold.
  const thickness=.004;
  function stock(name,n,rows,lift){
    const point=(u,t,face)=>[u-.5,lift(u,t)+face*thickness,t-.5,u,1-t];
    patch(name,n,rows,(u,t)=>point(u,t,1),false);
    patch(name+'Back',n,rows,(u,t)=>point(1-u,t,0),false);
    const count=2*(n+rows);
    patch(name+'Cut',count,1,(u,t)=>{
      const i=Math.round(u*count);
      if(i<=n)return point(i/n,0,t);
      if(i<=n+rows)return point(1,(i-n)/rows,t);
      if(i<=2*n+rows)return point((2*n+rows-i)/n,1,t);
      return point(0,(count-i)/rows,t);
    },false);
  }
  stock('jwDeskWriteLeaf',8,6,(u,t)=>
    .19*max(0,u-t-.738)**2+.114*max(0,t-u-.78)**2);
  stock('jwDeskWritePleat',16,4,(u,t)=>
    (.013+.003*t)*(1-Math.abs(2*((2*u)%1)-1))+.002*sin(4*PI*u)**2);

  // The ink sits inside the turned lip, below its crest.
  turned('jwDeskWriteStone',[
    [.388,0],[.452,.06],[.491,.22],[.5,.75],[.493,.915],[.471,1],
    [.421,.996],[.398,.904],[.387,.76],[.349,.56],[.304,.49]
  ],18);
  const ridge=[[-.081,0],[-.077,.026],[-.063,.052],[-.056,.058],
    [-.043,.045],[-.031,.066],[-.021,.061],[-.008,.035],[0,.0325],
    [.008,.035],[.023,.053],[.035,.058],[.047,.042],[.057,.046],
    [.064,.041],[.074,.023],[.078,0]];
  patch('jwDeskWriteRest',ridge.length-1,12,(u,t)=>{
    const [z,h]=ridge[Math.round(u*(ridge.length-1))],a=2*PI*t;
    const r=Math.min(.019,h*.68);
    return [r*cos(a),h*(1+sin(a))*.5,z,u,t];
  },false);
  turned('jwDeskWriteBrush',[
    [.001,0],[.006,.002],[.008,.006],[.007,.048],[.008,.268],[.009,.283],[.007,.288]
  ],12);
  turned('jwDeskWriteHair',[
    [.008,.296],[.0105,.305],[.0102,.316],[.008,.327],[.004,.338],[.0004,.352]
  ],10);

  // Lay objects in the writer's frame. Local +X is the right hand and
  // local -Z points across the paper towards the other seat.
  function seat(index,side){
    const [X,Z]=desks[index];
    light(X+side*.282,Z-.988,y);
    return tools(X,Z,y,side*PI/2,side);
  }
  function tools(X,Z,y,yaw,side=1){
    function at(d,z,a=0){
      return courtBay(work,X+side*d,Z+z,yaw+a).lay;
    }
    function page(d,z,w,h,a=0,tint=paper,level=0,fold=false){
      const shape=fold?'jwDeskWritePleat':'jwDeskWriteLeaf',lay=at(d,z,a);
      const draw=(name,color,kind)=>lay(name,0,y+level,0,w,1,h,color,kind);
      draw(shape,tint,mat.register);
      draw(shape+'Back',buff,mat.sheet);
      draw(shape+'Cut',buff,mat.folio);
    }
    function ink(d,z,a){
      const lay=at(d,z,a);
      lay('jwDeskWriteStone',0,y,0,.209,.037,.148,0x444243,mat.stoneHall);
      lay('pole',0,y+.016,0,.164,.019,.116,0x191922,mat.steel);
    }
    function brush(d,z,a){
      const lay=at(d,z,a),tilt=PI/2-.1385;
      const heel=.008*sin(tilt)-.006*cos(tilt);
      // The butt touches the table. The other end rests in the central
      // notch of the celadon mountain, leaving the hairs clear.
      lay('jwDeskWriteRest',-.078,y,0,1,1,1,jade,mat.china);
      const part=(name,l,w,h,tint,kind)=>
        lay(name,.16-l*sin(tilt),y+heel+l*cos(tilt),0,w,h,w,tint,kind,tilt);
      part('jwDeskWriteBrush',0,1,1,0x986039,mat.lacquer);
      part('pole',.289,.021,.022,ebony,mat.lacquer);
      part('pole',.281,.022,.005,brass,mat.gilt);
      part('jwDeskWriteHair',0,1,1,0x292225,mat.felt);
    }
    function seal(d,z,a){
      const lay=at(d,z,a);
      lay('plate',0,y+.017,0,.063,.034,.063,0x953c2d,mat.lacquer);
      lay('plate',0,y+.036,0,.058,.006,.058,copper,mat.gilt);
      lay('bead',0,y+.054,0,.041,.045,.032,0x769082,mat.china);
    }
    function weight(d,z,a,length=.253,level=0){
      const lay=at(d,z,a);
      lay('rail',0,y+level+.01,0,length,.02,.034,ebony,mat.lacquer);
      for(const s of [-1,1])lay('plate',s*(length*.5-.028),y+level+.02,0,
        .014,.004,.026,copper,mat.gilt);
    }
    // Boards, text block and cloth spine are separate. The inscription
    // slip and fastening sit on the uppermost cover only.
    function books(d,z,a,colors,scale=1,tied=false){
      const w=.323*scale,h=.406*scale;
      colors.forEach((color,i)=>{
        const shift=i%2,lay=at(d+.012*shift,z-.016*shift,a+.052*shift);
        const base=y+i*.046;
        for(const v of [.003,.043])lay('rail',0,base+v,0,w,.006,h,color,mat.book);
        lay('rail',-.002,base+.023,0,w-.014,.034,h-.012,0xc0ad8e,mat.folio);
        lay('stile',w*.5-.007,base+.023,0,.019,.044,h,color,mat.book);
        if(i!==colors.length-1)return;
        const upper=base+.046;
        lay('rail',-.315*w,upper+.0015,-.17*h,.133*w,.003,.48*h,buff,mat.sheet);
        lay('box',-.315*w,upper+.0035,-.009*h,.067*w,.002,.061*h,0x964633,mat.lacquer);
        if(tied){
          lay('rail',0,upper+.002,0,.018,.004,h,0x9d845a,mat.felt);
          for(const s of [-1,1])lay('plate',0,base+.023,s*(h*.5-.002),
            .018,.046,.009,0x9d845a,mat.felt);
          lay('bead',0,upper+.008,0,.032,.016,.026,brass,mat.gilt);
        }else{
          for(const f of [-.365,-.128,.128,.365]){
            lay('rail',w*.5-.012,upper+.001,f*h,.031,.004,.008,buff,mat.felt);
            lay('box',w*.5+.003,base+.023,f*h,.005,.046,.008,buff,mat.felt);
          }
        }
      });
    }
    return {page,ink,brush,seal,weight,books};
  }

  // Back rows have broad ledgers. Towards the door, work in progress
  // gives way to tied packets and narrower folded returns.
  const layouts=[
    [
      ({page,ink,weight})=>{
        page(.61,.265,.887,1.005,-.017);
        weight(.613,.662,PI/2,.27,thickness);
        ink(.714,-.416,-.21);
      },
      ({page,brush,seal})=>{
        page(.613,.172,.832,.958,.012,cream);
        page(.706,-.499,.298,.413,-.07,buff);
        brush(.936,.871,.056);
        seal(.329,-.568,.126);
      }
    ],[
      ({page,ink,brush,seal})=>{
        page(.579,.182,.913,.93,.018);
        ink(.47,-.5,.218);
        brush(1.158,.123,-.03);
        seal(.731,-.453,-.214);
      },
      ({page,weight,books})=>{
        page(.625,.181,.892,.954,-.023,cream);
        weight(.699,.139,PI/2-.022,.478,thickness);
        books(.871,-.618,.063,[moss],.86);
      }
    ],[
      ({page,brush,weight})=>{
        page(.592,.353,.676,.969,-.022);
        weight(.541,.636,PI/2,.253,thickness);
        brush(.523,-.363,-1.37);
      },
      ({page,ink,seal})=>{
        page(.307,.198,.938,.352,.014,paper,0,true);
        page(.764,.081,1.044,.438,-.099,cream,0,true);
        ink(.884,-.747,.223);
        seal(.45,-.58,.2);
      }
    ],[
      ({page,weight,ink})=>{
        page(.641,.301,.71,1.039,.016,paper);
        weight(.702,.611,PI/2,.278,thickness);
        ink(.417,-.38,-.16);
      },
      ({page,ink,brush,seal})=>{
        page(.651,.271,.717,1.014,-.011,cream);
        ink(.942,-.716,.072);
        seal(.487,-.367,.23);
        brush(.836,.843,-1.216);
      }
    ],[
      // The broad left folio is open right up to the joint. On the
      // opposite desk a narrow yellow docket rests on the large sheet.
      ({page,books,seal,brush})=>{
        page(.518,.214,.784,.856,-.014,cream);
        books(.766,-.679,-.112,[indigo],.827,true);
        seal(.286,-.403,.225);
        brush(1.156,.136,-.039);
      },
      ({page,weight,ink,brush})=>{
        page(.679,.201,.862,.889,.02,paper);
        page(.651,.385,.382,.154,-.216,buff,thickness);
        weight(.638,-.307,PI/2-.021,.236);
        ink(.768,-.728,-.189);
        brush(.489,.834,.948);
      }
    ],[
      ({page,ink,brush})=>{
        page(.662,.122,.369,.517,.068,buff);
        ink(.939,-.389,.247);
        brush(.374,-.42,-.661);
      },
      ({page,books,seal})=>{
        page(.345,-.133,.562,.319,-.032,cream);
        books(.779,-.093,-.061,[umber,moss],1.066,true);
        books(.854,.536,.037,[indigo,indigo],1.142);
        seal(.643,-.733,.298);
      }
    ],[
      ({books,page,weight})=>{
        books(.932,-.71,-.102,[indigo,umber,indigo],.929,true);
        page(.609,.185,.939,.892,.033);
        weight(.544,-.377,PI/2-.038);
      },
      ({page,ink,brush})=>{
        page(.43,.076,.973,.461,.057,cream,0,true);
        page(.922,-.071,.553,.349,-.06,buff);
        ink(.618,.835,.273);
        brush(.907,-.701,1.287);
      }
    ],[
      // Small angled slips, then two unfolded concertinas with the
      // bound copies set behind them near the light.
      ({page,brush,weight,ink})=>{
        page(.59,.157,.43,.239,.468,cream);
        page(.286,.19,.353,.119,-.106,buff);
        weight(.45,.568,PI/2-.022,.283);
        brush(.456,-.51,1.421);
        ink(.908,-.584,.098);
      },
      ({page,books,seal})=>{
        page(.462,.222,1.182,.243,.028,cream,0,true);
        page(.784,.118,1.012,.334,-.04,paper,0,true);
        books(.815,-.616,-.374,[indigo,moss],.76,true);
        seal(.293,-.624,.301);
      }
    ],[
      ({books,page,brush,seal})=>{
        books(.977,-.94,.035,[umber,indigo,moss],1.101);
        page(.618,.141,.854,.926,.078,cream);
        brush(.476,-.631,-1.531);
        seal(.714,.767,-.289);
      },
      ({books,page,ink})=>{
        books(.896,-.905,-.153,[indigo,indigo],1.069,true);
        page(.573,.183,.856,.862,-.046);
        page(.551,.88,.313,.525,.097,buff);
        ink(.47,-.483,.219);
      }
    ],[
      ({page,ink,brush,weight})=>{
        page(.572,.045,.926,.982,-.013,cream);
        ink(.728,-.685,.325);
        weight(.553,.444,PI/2,.305,thickness);
        brush(.673,.878,-.967);
      },
      ({books,page,seal})=>{
        books(.777,.743,-.058,[moss,umber],.984,true);
        page(.502,-.085,.924,.629,.056,paper,0,true);
        seal(.992,-.393,.152);
      }
    ]
  ];
  layouts.forEach(([left,right],index)=>{
    left(seat(index,-1));
    right(seat(index,1));
  });

  // Single-sided desks on the outer gallery have space at the far end
  // for a branched candle stand, and are read looking towards the aisle.
  const {sideDesks,sideTop,clerkTop,clerkZ,head}=jingweiPlan;
  sideDesks.forEach(([x,z],i)=>{
    const s=Math.sign(x),y=sideTop;
    const {page,ink,brush,books,seal,weight}=tools(x,z,y,s*PI/2,s);
    page(.052,.073,.921,.847,-.026,paper);
    if(i%2)page(-.127,-.09,.397,.199,-.084,buff,thickness);
    else weight(.207,.387,PI/2-.021,.281,thickness);
    ink(.365,.816,.192);
    brush(-.498,.276,.016);
    books(-.014,1.243,.086,[indigo,umber],.907,true);
    books(.343,-.812,-.063,[moss,indigo,umber],.96);
    seal(-.303,.879,.11);
    light(x-.301*s,z-.682,y);
    const a=x-.208*s,b=z-1.249;
    put('jwDeskWriteFoot',a,y,b,1.332,1.16,1.332,ebony,mat.steel);
    put('pole',a,y+.107,b,.034,.151,.034,0x645134,mat.gilt);
    put('rail',a,y+.177,b,.234,.043,.046,0x826339,mat.gilt);
    for(const j of [-1,0,1]){
      const u=a+j*.098,h=y+(j?.186:.227);
      put('pin',u,y+.19,b,.021,.081,.021,copper,mat.gilt);
      put('jwDeskWritePan',u,h-.099,b,.839,.817,.839,brass,mat.gilt);
      put('jwDeskWriteWax',u,h-.105,b,.868,.882,.868,0xffe6c1,mat.wickWax);
      put('pin',u,h+.154,b,.005,.017,.005,ebony,mat.steel);
      put('jwDeskFlame',u,h+.178,b,.021,.052,.021,0xffdb8b,mat.flame);
    }
  });
  const principal=tools(head,clerkZ,clerkTop,PI);
  principal.page(.018,0,.864,.628,.014,cream);
  principal.page(.19,.012,.199,.559,-.09,buff,thickness);
  principal.weight(-.277,-.253,0,.227,thickness);
  principal.brush(-.587,.169,1.43);
  principal.seal(-.574,-.219,.133);
  principal.ink(.618,.174,.264);
  principal.books(.929,-.089,-.025,[umber,moss,indigo],1.007,true);
  principal.books(-.986,-.024,.047,[indigo,indigo],1.083);
}
