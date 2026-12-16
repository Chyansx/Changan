// The height datum for the joinery is the surface of the woven mat.
// Local +X points towards the sitter's back. Rotate the opposite seat
// as a unit so the return arms and the pierced splat keep their handedness.
function jingweiDesks(work){
  const {T,geo,mat,put,sides,surfaceGeometry,turned,roundBeam}=work;
  const {deskLevel,matRise,deskWidth,deskRun,chairReach,seam,desks,top}=jingweiPlan;
  const {PI,cos,sin,abs,max,sign}=Math;
  const floor=deskLevel+matRise,H=top-matRise,W=deskWidth/2,L=deskRun/2;
  const legX=W-.126,legZ=L-.134,border=.034,cap=.112;
  const red=0x773332,oxblood=0x61292a,edge=0x502425;
  const brass=0x94613c,bronze=0x65473b;
  const planks=[0x803b38,0x843d39,0x7d3936,0x813a37,0x874141];
  geo.jwDeskBoard=chamferedBlock(T,.001,.052,.006);

  // The same tooling cuts the end aprons and the upright back panel.
  function carve(name,shape,depth,radius){
    const g=new T.ExtrudeGeometry(shape,{curveSegments:4,depth:depth-2*radius,
      bevelSize:radius,bevelThickness:radius,bevelSegments:1});
    g.translate(0,0,radius-depth/2);
    geo[name]=g;
  }
  const corner=new T.Shape();
  corner.moveTo(-cap+.002,-.004);
  corner.lineTo(-.01,-.004);corner.lineTo(-.004,-.01);
  corner.lineTo(-.004,-cap+.002);corner.lineTo(-border+.002,-cap+.002);
  corner.lineTo(-border+.002,-border+.002);corner.lineTo(-cap+.002,-border+.002);
  corner.closePath();
  carve('jwDeskCorner',corner,.042,.002);
  geo.jwDeskCorner.rotateX(-PI/2);

  const apron=new T.Shape(),end=legX-.04;
  apron.moveTo(-end,0);apron.lineTo(-end,-.313);
  apron.bezierCurveTo(-.382,-.311,-.432,-.242,-.339,-.242);
  apron.quadraticCurveTo(-.292,-.239,-.268,-.267);
  apron.bezierCurveTo(-.186,-.26,-.224,-.197,-.107,-.208);
  apron.bezierCurveTo(-.052,-.212,-.053,-.251,0,-.256);
  apron.bezierCurveTo(.053,-.251,.052,-.212,.107,-.208);
  apron.bezierCurveTo(.224,-.197,.186,-.26,.268,-.267);
  apron.quadraticCurveTo(.292,-.239,.339,-.242);
  apron.bezierCurveTo(.432,-.242,.382,-.311,end,-.313);
  apron.lineTo(end,0);apron.closePath();
  carve('jwDeskApron',apron,.044,.005);
  const knee=new T.Shape();
  knee.moveTo(0,0);knee.lineTo(.197,0);knee.lineTo(.197,-.015);
  knee.bezierCurveTo(.152,-.065,.122,-.012,.077,-.078);
  knee.bezierCurveTo(.039,-.118,.077,-.152,.018,-.19);
  knee.lineTo(0,-.19);knee.closePath();
  carve('jwDeskKnee',knee,.036,.004);

  function desk(x,z,index){
    const timber=(shape,u,v,t,w,h,d,c,yaw=0,k=mat.lacquer)=>
      put(shape,x+u,floor+v,z+t,w,h,d,c,k,yaw);
    // The full-length boards run along Z. Their bevels expose a fine
    // shadow line over the darker substrate; nothing sits on the top.
    const width=2*(W-border)/3;
    for(let i=0;i<3;i++){
      timber('jwDeskBoard',(i-1)*width,H-.021,0,2*(L-border),.042,width,
        planks[(i+2*index)%planks.length],PI/2);
    }
    timber('jwDeskBoard',0,H-.049,0,deskRun-.023,.014,deskWidth-.023,edge,PI/2);
    timber('jwDeskBoard',0,H-.073,0,deskRun-.119,.034,deskWidth-.119,oxblood,PI/2);
    timber('jwDeskBoard',0,H-.096,0,deskRun-.091,.016,deskWidth-.091,red,PI/2);
    for(const s of sides){
      timber('rail',s*(W-border/2),H-.021,0,2*(L-cap),.042,border,red,PI/2);
      timber('rail',0,H-.021,s*(L-border/2),2*(W-cap),.042,border,red);
      // The shallow continuous long rail leaves room for knees. Each
      // deeper end board is shouldered between the two square posts.
      timber('rail',s*legX,H-.15,0,2*legZ-.078,.102,.056,oxblood,PI/2);
      timber('rail',s*legX,H-.197,0,2*legZ-.077,.019,.063,red,PI/2);
      timber('jwDeskApron',0,H-.103,s*legZ,1,1,1,oxblood);
      timber('jwDeskApron',0,H-.123,s*(legZ+.022),.902,.813,.37,red);
      timber('rail',0,.154,s*legZ,2*legX-.074,.058,.053,edge);
      timber('rail',0,H-.127,s*.474,2*legX-.045,.052,.066,edge);
      for(const t of sides){
        const u=s*legX,v=t*legZ;
        const yaw=s>0?(t<0?0:-PI/2):(t<0?PI/2:PI);
        timber('jwDeskCorner',s*W,H-.021,t*L,1,1,1,bronze,yaw,mat.steel);
        put('pin',x+s*(W-.076),floor+H-.021,z+t*(L-.004),
          .012,.008,.012,brass,mat.gilt,0,0,PI/2);
        put('pin',x+s*(W-.004),floor+H-.021,z+t*(L-.076),
          .012,.008,.012,brass,mat.gilt,0,PI/2);
        timber('stile',u,(H-.051)/2,v,.08,H-.145,.08,red);
        timber('stile',u,.026,v,.088,.052,.088,edge);
        timber('box',u,.052,v,.084,.009,.084,bronze,0,mat.steel);
        timber('jwDeskKnee',u,H-.2,t*(legZ-.04),1,1,1,red,t*PI/2);
        // Stagger the through tenons so the end and side rails do not
        // compete for the same mortise. Dark end grain stands just proud.
        timber('box',u,H-.149,t*(legZ-.016),.028,.04,.119,edge,0,mat.woodEnd);
        for(const y of [.154,H-.259]){
          timber('box',s*(legX-.015),y,v,.117,.032,.026,edge,0,mat.woodEnd);
        }
      }
    }
  }

  // Rings share vertices around their perimeter. Closing the profile
  // makes a hollow stretcher; capping both ends makes a solid seat.
  function loft(name,rings,closed=false){
    const xyz=[],uv=[],faces=[],n=rings[0].length;
    for(let i=0;i<rings.length;i++)for(let j=0;j<n;j++){
      xyz.push(...rings[i][j]);uv.push(j/n,i/(rings.length-1));
      if(i||closed){
        const a=i*n+j,b=i*n+(j+1)%n,k=i?n:-(rings.length-1)*n;
        faces.push(a-k,a,b,a-k,b,b-k);
      }
    }
    if(!closed){
      const k=(rings.length-1)*n;
      for(const row of [0,k]){
        const mid=xyz.length/3,centre=new T.Vector3();
        for(const p of rings[row/n])centre.add(new T.Vector3(...p));
        xyz.push(...centre.multiplyScalar(1/n).toArray());uv.push(.5,row?1:0);
        for(let i=0;i<n;i++){
          const a=row+i,b=row+(i+1)%n;
          if(row)faces.push(mid,b,a);else faces.push(mid,a,b);
        }
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,faces);
  }
  function seatPart(name,profile,open=false){
    const curve=(a,p)=>sign(a)*abs(a)**p;
    loft(name,profile.map(([x,y,z])=>Array.from({length:28},(_,i)=>{
      const a=i*PI/14,c=cos(a),p=open?1:c<0?.65:.84;
      return [x*curve(c,p),y,z*curve(sin(a),p)];
    })),open);
  }
  seatPart('jwDeskStretcher',[[.353,.103,.444],[.358,.111,.449],[.358,.147,.449],
    [.351,.153,.442],[.306,.153,.397],[.303,.146,.394],[.303,.103,.394]],true);
  seatPart('jwDeskSkirt',[[.326,.296,.42],[.353,.303,.445],[.354,.317,.446],
    [.348,.322,.44],[.348,.371,.44],[.357,.377,.453]]);
  seatPart('jwDeskSeat',[[.35,.372,.444],[.372,.382,.466],[.376,.397,.47],
    [.371,.416,.465],[.359,.423,.453],[.342,.423,.436]]);
  seatPart('jwDeskPad',[[.288,.419,.377],[.298,.433,.387],
    [.286,.448,.375],[.254,.453,.34],[.151,.455,.195]]);
  turned('jwDeskFoot',[[.036,0],[.039,.014],[.037,.033],[.029,.041],
    [.028,.091],[.034,.1],[.034,.155],[.028,.166],[.034,.29],[.043,.3],[.043,.321]],10);
  turned('jwDeskSpindle',[[.46,-.5],[.5,-.455],[.43,-.402],[.309,-.37],
    [.33,.33],[.44,.399],[.47,.5]],9);
  geo.jwDeskFoot.normalizeNormals();
  geo.jwDeskSpindle.normalizeNormals();

  // The yoke rises behind the shoulders, sweeps down to the elbows,
  // then turns up again at the two hand rests. Keep each cross section
  // perpendicular in plan, even where the arms open up at the front.
  function yoke(a){
    const tip=max(0,(abs(a)-1.594)/.706);
    return [.387*cos(a)-.053*tip*tip,.816+.101*cos(a*1.35)+.034*tip**3,
      .46*sin(a)+sign(a)*.062*tip*tip];
  }
  function section(a,r,h){
    const [x,y,z]=yoke(a),left=yoke(a-.001),right=yoke(a+.001);
    const angle=Math.atan2(left[0]-right[0],right[2]-left[2]);
    return Array.from({length:12},(_,i)=>{
      const b=i*PI/6,d=r*cos(b);
      return [x+d*cos(angle),y-h*sin(b),z+d*sin(angle)];
    });
  }
  const arms=[];
  for(let i=-22;i<=22;i++){
    const a=2.3*i/22,t=max(0,(abs(a)-1.88)/.42);
    arms.push(section(a,.035+.008*t,.033-.005*t));
  }
  for(const [a,r,h] of [[2.329,.036,.023],[2.354,.02,.014],[2.361,.01,.007]]){
    arms.unshift(section(-a,r,h));arms.push(section(a,r,h));
  }
  loft('jwDeskYoke',arms);
  // Narrow sleeves clasp the two shoulder splices.
  for(const s of sides){
    loft('jwDeskCuff'+s,[-.038,-.03,.03,.038].map(a=>
      section(s*2.3*9/22+a,abs(a)>.03?.033:.038,abs(a)>.03?.031:.036)));
  }

  const back=new T.Shape();
  back.moveTo(-.112,0);
  back.bezierCurveTo(-.089,.107,-.048,.127,-.065,.234);
  back.bezierCurveTo(-.068,.3,-.129,.335,-.114,.409);
  back.quadraticCurveTo(-.108,.447,-.082,.489);
  back.lineTo(.082,.489);
  back.quadraticCurveTo(.108,.447,.114,.409);
  back.bezierCurveTo(.129,.335,.068,.3,.065,.234);
  back.bezierCurveTo(.048,.127,.089,.107,.112,0);
  back.closePath();
  const drop=new T.Path();
  drop.moveTo(0,.204);
  drop.bezierCurveTo(-.008,.268,-.067,.323,-.052,.365);
  drop.quadraticCurveTo(-.04,.393,0,.427);
  drop.quadraticCurveTo(.04,.393,.052,.365);
  drop.bezierCurveTo(.067,.323,.008,.268,0,.204);
  back.holes.push(drop);
  carve('jwDeskSplat',back,.044,.005);
  geo.jwDeskSplat.rotateY(-PI/2).rotateZ(-.132).translate(.319,.413,0);

  function chair(x,z,s){
    const yaw=s>0?0:PI;
    const at=([u,y,v])=>[x+s*u,floor+y,z+s*v];
    const part=(name,c,k=mat.lacquer)=>put(name,x,floor,z,1,1,1,c,k,yaw);
    part('jwDeskStretcher',edge);
    part('jwDeskSkirt',oxblood);
    part('jwDeskSeat',red);
    part('jwDeskPad',0x60443d,mat.felt);
    part('jwDeskSplat',oxblood);
    part('jwDeskYoke',0x8b3834);
    for(const t of sides){
      part('jwDeskCuff'+t,brass,mat.gilt);
      for(const u of sides){
        put('jwDeskFoot',...at([u*.226,0,t*.307]),1,1,1,oxblood,mat.lacquer);
      }
      for(const [angle,u,v] of [[.941,.219,.35],[1.545,.008,.424],[2.123,-.218,.377]]){
        roundBeam(at([u,.41,t*v]),at(yoke(t*angle)),.03,edge,mat.lacquer,'jwDeskSpindle');
      }
    }
  }

  desks.forEach(([x,z],i)=>{
    for(const s of sides){
      desk(x+s*(seam/2+W),z,2*i+(s>0?1:0));
      chair(x+s*chairReach,z+.044+.026*sin(3.47*i+s),s);
    }
  });
}
