// The long axis of the punt is u. The loading side faces +d. All of the
// sweeps below share the deck datum, including the two ceiling clevises.
function guishiShip(work){
  const {T,geo,put,mat:m,sides,turned,surfaceGeometry}=work,p=guishiPaint;
  const {sin,cos,PI,abs,sqrt,min,max}=Math,tau=2*PI;
  const x0=-30.87,z0=-12.6,yaw=2.18;
  const bay=courtBay(work,x0,z0,yaw),{at,lay}=bay;
  const {roundBeam:bar,beam,put:place}=xuanduLocalKit(work,at,yaw);
  const local=(x,y,z)=>[(x-x0)*cos(yaw)-(z-z0)*sin(yaw),y,(x-x0)*sin(yaw)+(z-z0)*cos(yaw)];
  const rand=guishiRandom(71839),lerp=(a,b,t)=>a+(b-a)*t;
  const between=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
  const beamAt=(a,b,w,c=p.wood,k=m.oak)=>beam(...a,...b,w,c,k);
  const collar=(a,b,t,l,r,c=p.brass,k=m.bronze)=>
    bar(between(a,b,t-l/2),between(a,b,t+l/2),r,c,k,'pole');
  const stud=(a,r=.05,c=p.brass,k=m.bronze)=>lay('bead',...a,r,r,r,c,k);
  function lathe(key,profile,n){
    turned(key,profile,n);
    geo[key].normalizeNormals();
  }
  const elbow=courtCasting(work,'gsJunkFillet');
  const metalEdge=[[.61,.013,p.brass,m.bronze],[-.61,.013,p.brass,m.bronze]];
  const runs=new Map();
  function stock(c,k){
    const id='gsJunk'+k+'_'+c.toString(16);
    if(!runs.has(id))runs.set(id,{c,k,pos:[],uv:[],idx:[]});
    return runs.get(id);
  }
  const pitch=stock(p.ebony,m.inkwood),elm=stock(p.teak,m.oak);
  const iron=stock(p.iron,m.iron),brass=stock(p.brass,m.bronze);
  const copper=stock(p.copper,m.copper),rope=stock(0x725039,m.hawser);
  const hemp=stock(0x9a7956,m.hawser),cane=stock(p.elm,m.bamboo);
  const binding=stock(0x54352a,m.leather),seal=stock(p.patina,m.verdigris);

  // The second skin follows the first at a physical offset. Return the
  // exposed edges into it so an open hatch or a sail also reads from below.
  function skin(batch,n,h,sample,thick=0){
    const {pos,uv,idx}=batch,base=pos.length/3,step=n+1,count=step*(h+1);
    for(const back of thick?[0,1]:[0]){
      for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
        const u=i/n,v=j/h,a=pos.length/3;
        const [x,y,z,s=u,t=v]=sample(u,v,-thick*back);
        pos.push(x,y,z);uv.push(s,t);
        if(i&&j){
          const b=a-step-1;
          if(back)idx.push(b,a,b+1,b,a-1,a);
          else idx.push(b,b+1,a,b,a,a-1);
        }
      }
    }
    if(!thick)return;
    const edge=(a,b)=>idx.push(a,b+count,b,a,a+count,b+count);
    for(let i=0;i<n;i++){
      const a=base+i,b=a+h*step;
      edge(a,a+1);edge(b+1,b);
    }
    for(let j=0;j<h;j++){
      const a=base+j*step,b=a+n;
      edge(a+step,a);edge(b,b+step);
    }
  }

  // A single closed tube per run, with a transported cross-section. The
  // cap is tucked inside the knot or under a ferrule on the receiving part.
  function strand(batch,path,n,r,segments=6){
    const {pos,uv,idx}=batch,start=pos.length/3;
    const pts=Array.from({length:n+1},(_,i)=>new T.Vector3(...path(i/n)));
    const tangent=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3();
    const loop=pts[0].distanceToSquared(pts[n])<1e-10;
    let len=0;
    for(let j=0;j<=n;j++){
      const a=pts[j],radius=typeof r==='function'?r(j/n):r,k=pos.length/3;
      tangent.subVectors(pts[loop&&j===n?1:min(j+1,n)],pts[loop&&!j?n-1:max(j-1,0)]).normalize();
      if(!j)side[abs(tangent.y)>.87?'z':'y']=1;
      else len+=a.distanceTo(pts[j-1]);
      up.crossVectors(tangent,side).normalize();
      side.crossVectors(up,tangent);
      for(let i=0;i<segments;i++){
        const angle=tau*i/segments,x=radius*cos(angle),y=radius*sin(angle);
        if(!loop||j<n){
          pos.push(a.x+x*side.x+y*up.x,a.y+x*side.y+y*up.y,a.z+x*side.z+y*up.z);
          uv.push(i/segments,batch.k===m.hawser?len/guishiRopePitch(radius):len);
        }
        const b=k+i,c=k+(i+1)%segments,end=loop&&j===n?n*segments:0;
        if(j)idx.push(b-segments,c-segments,c-end,b-segments,c-end,b-end);
      }
    }
    if(loop)return;
    for(let j=2;j<segments;j++){
      const end=start+n*segments;
      idx.push(start,start+j,start+j-1,end,end+j-1,end+j);
    }
  }
  function sweep(batch,controls,n,r,segments){
    const curve=new T.CatmullRomCurve3(controls.map(a=>new T.Vector3(...a)));
    strand(batch,t=>curve.getPoint(t).toArray(),n,r,segments);
  }
  function stay(a,b,sag,r=.024,material=rope){
    strand(material,t=>{
      const c=between(a,b,t);
      c[1]-=4*t*(1-t)*sag;
      return c;
    },10,r);
  }

  // The chine is broad in the middle but turns to a near vertical stem at
  // the nose. A separate solid strake overlaps the one below like a lap joint.
  const extent=u=>max(0,(abs(u)-1.81)/2);
  const deck=u=>5.068+(u>0?.56:-.226)*extent(u)**1.68;
  function hull(t,h,s,extra=0){
    const u=-3.56+7.32*t+(2*t-1)*.201*(h-1);
    const belly=sin(PI*t),low=3.664+.099*u+.671*(2*t-1)**4;
    const width=.127+(.276+1.052*sqrt(1.34*h-.34*h*h))*(.056+.944*belly**.564);
    return [u,lerp(low,deck(u),h),s*(width+extra)];
  }
  function keel(){
    const wood=[elm,stock(p.wood,m.oak),stock(0x683f31,m.ironwood)];
    for(const s of sides){
      for(let i=0;i<6;i++){
        skin(i===0?copper:wood[[0,1,2,1,0,1][i]],44,4,(a,b,off)=>{
          const t=s>0?a:1-a,h=(i+b*b*.978+.019*b)/6;
          return [...hull(t,h,s,off+.055*(1-b)**2),t*4,b];
        },.087);
        strand(i===4?brass:pitch,t=>hull(t,i/6,s,.029),44,i===4?.029:.022);
      }
      strand(pitch,t=>hull(t,1,s,.023),48,.116,10);
      strand(copper,t=>hull(t,.898,s,.054),44,.059,8);
      strand(brass,t=>hull(t,.954,s,.111),44,.016);
      strand(seal,t=>hull(t,.25,s,.062),44,.043);
      for(const t of [.064,.163,.277,.391,.5,.617,.732,.841,.934]){
        strand(iron,v=>hull(t,v*v,s,.064),15,.048,8);
        for(const h of [.194,.54,.796])stud(hull(t,h,s,.105),.078);
      }
      // Scarfed outer rubbing strips and the short projecting bow cheeks.
      elbow.leaf([[-3.75,4.82,.29*s,.061,.084],[-3.21,4.68,.862*s,.109,.106],
        [-2.32,4.56,1.278*s,.132,.124],[-1.71,4.539,1.407*s,.113,.11],
        [-1.24,4.62,1.473*s,.043,.066]],p.wood,m.oak,metalEdge);
      elbow.leaf([[.104,4.561,1.438*s,.051,.056],[1.08,4.677,1.496*s,.138,.101],
        [2.28,4.981,1.392*s,.179,.126],[3.255,5.169,1.134*s,.171,.12],
        [3.968,5.472,1.081*s,.106,.091],[4.228,5.678,1.013*s,.019,.036]],
        p.ebony,m.ironwood,metalEdge);
      for(const t of [.658,.772,.898,.959]){
        const a=hull(t,.781,s),b=[a[0],a[1]+.017,s*(1.412-.591*(t-.6))];
        beamAt(a,b,.136);
        stud(b,.118,p.copper,m.copper);
      }
    }
    // Deck and keel close the hull across its full breadth. The butt
    // seams are staggered and backed with a continuous layer of caulking.
    const across=(u,v,h)=>between(hull(u,h,1),hull(u,h,-1),v);
    skin(pitch,44,2,(u,v)=>across(u,v,1));
    skin(pitch,44,2,(u,v)=>across(u,1-v,0));
    for(let i=0;i<24;i++){
      skin(wood[i%3],2,5,(u,v,o)=>{
        const t=(i+u*.978)/24,[x,y,z]=across(t,v,1);
        return [x,y+.063+o-.008*sin(v*PI),z,v,u];
      },.074);
    }
    for(const s of sides){
      const t=s>0?1:0;
      skin(iron,2,8,(u,v)=>across(t,s>0?u:1-u,v));
      const a=hull(t,0,s),b=hull(t,1,s);
      beamAt([a[0],a[1]-.041,0],[b[0]+s*.08,b[1]+.19,0],.384,p.ebony,m.ironwood);
      strand(pitch,t=>hull(t,0,s,.01),46,.092,8);
    }
    for(const t of [.1,.243,.39,.5,.655,.809,.938]){
      bar(hull(t,0,-1,.123),hull(t,0,1,.123),.084,p.iron,m.iron,'pole');
    }
    elbow.leaf([[-3.75,4.944,0,.063,.078],[-3.147,3.98,0,.138,.136],
      [-1.49,3.571,0,.148,.161],[.48,3.558,0,.175,.164],
      [2.55,3.828,0,.142,.135],[3.319,4.311,0,.14,.133],
      [3.827,5.223,0,.045,.093]],p.iron,m.iron,metalEdge,6);
  }

  function cabin(){
    const base=5.164,top=6.713,eave=1.062;
    // The circular lights are seated in dark, deep rebates. A pierced
    // bronze rim and timber grating stand proud of the paper pane.
    lathe('gsJunkLight',[[.377,-.066],[.472,-.071],[.502,-.029],[.507,.008],
      [.491,.042],[.448,.056],[.427,.083],[.384,.081],[.359,.047],
      [.349,.012],[.356,-.05],[.377,-.066]],40);
    function light(u,y,d,s){
      lay('gsAxle',u,y,d,.841,.116,.841,p.soot,m.inkwood,0,PI/2);
      lay('gsAxle',u,y,d+.046*s,.648,.043,.648,0xc0a37c,m.rice,0,PI/2);
      lay('gsJunkLight',u,y,d+.091*s,.881,.868,.881,p.copper,m.bronze,0,s*PI/2);
      lay('gsHoop',u,y,d+.151*s,.701,.701,.519,p.brass,m.gilt);
      for(let j=-1;j<=1;j++){
        const span=2*sqrt(.338**2-(.152*j)**2);
        lay('stile',u+.152*j,y,d+.092*s,.032,span,.043,p.ebony,m.inkwood);
        if(j)lay('rail',u,y+.152*j,d+.11*s,span,.032,.031,p.wood,m.oak);
      }
      for(let j=0;j<10;j++)stud([u+.407*cos(tau*j/10),y+.407*sin(tau*j/10),d+.132*s],.049);
    }
    for(const s of sides){
      const d=s*eave;
      for(let i=0;i<5;i++){
        lay('rail',0,base+.156+i*.302,d,3.396,.31,.149,
          [p.wood,0x76513b,p.teak,p.wood,p.ebony][i],m.oak);
      }
      for(const u of [-1.654,-.533,.533,1.654]){
        lay('stile',u,5.931,d+.076*s,.134,1.677,.153,p.wood,m.ironwood);
        for(const y of [5.373,6.476]){
          lay('plate',u,y,d+.09*s,.17,.082,.177,p.iron,m.iron);
          stud([u,y,d+.179*s],.052);
        }
      }
      for(const [y,h,c]of [[5.232,.177,p.ebony],[5.415,.071,p.teak],[6.523,.084,p.teak],[6.63,.148,p.wood]])
        lay('rail',0,y,d+s*.08,3.752,h,.199,c,m.oak);
      if(s>0){
        light(.996,5.997,d+.114,s);
        light(-1.018,5.997,d+.114,s);
        for(const sign of sides){
          const u=sign*.23;
          lay('plate',u,5.917,1.171,.449,1.173,.064,p.green,m.jade);
          for(let i=0;i<3;i++)
            lay('stile',u+.136*(i-1),5.788,1.208,.126,.816,.046,i===0?p.wood:p.teak,m.oak);
          for(const y of [5.526,6.093])lay('rail',u,y,1.244,.464,.065,.037,p.iron,m.iron);
          for(let i=0;i<3;i++)lay('rail',u,6.262+.093*i,1.228,.442,.057,.086,p.wood,m.oak,0,-.418);
          stud([.083*sign,5.876,1.255],.097);
          lay('gsLoop',.083*sign,5.823,1.285,.122,.144,.123,p.copper,m.bronze);
        }
      }else{
        light(0,5.971,d-.106,s);
        for(const sign of sides)for(let i=0;i<6;i++)
          lay('rail',sign*1.092,5.652+i*.126,-1.202,.944,.089,.133,p.teak,m.oak,0,.373);
      }
      // Curved bargeboards conceal the end grain of the lapped tile beds.
      const u=s*1.645;
      for(let j=0;j<5;j++)place('rail',u,5.33+.301*j,0,2.151,.309,.134,
        j%2?p.teak:p.wood,m.oak,PI/2);
      const [X,,Z]=at(u+s*.105,0,0);
      const sideBay=courtBay(work,X,Z,yaw+s*PI/2);
      guishiWindow(work,sideBay,0,5.974,0,1.534,.738,3,1,1);
      const inner=roofHeight(u,0)-.15;
      for(let i=-5;i<=5;i++){
        const d=.193*i,h=roofHeight(u,(abs(d)+.081)/1.467)-6.647;
        lay('stile',u,6.542+h*.5,d,.154,h,.202,abs(i)%2?p.wood:p.teak,m.oak);
      }
      lay('stile',u+s*.093,(inner+6.531)/2,0,.123,inner-6.531,.162,p.ebony,m.inkwood);
      for(const sign of sides)beamAt([u+s*.102,6.562,sign*1.121],[u+s*.102,inner-.109,0],.083);
      lay('rail',0,6.737,s*1.058,3.349,.31,.141,p.ebony,m.inkwood,.064);
      for(const x of [-1.553,-.526,.526,1.553]){
        lay('plate',x,6.582,s*1.231,.149,.124,.451,p.teak,m.oak);
        beamAt([x,6.338,s*1.136],[x,6.618,s*1.402],.078,p.ebony);
        lay('plate',x,6.581,s*1.457,.113,.091,.022,p.brass,m.bronze);
      }
    }
  }

  function roofHeight(u,q){
    const kick=(abs(u)/2.134)**5;
    return 6.804+.064*u+1.013*max(0,1-q)**1.59+kick*(.105+.185*q**3);
  }
  function roof(){
    const tile=stock(0x475354,m.glaze);
    const roofPoint=(u,q,s,raise=0)=>[u,roofHeight(u,q)+raise,s*q*(1.46+.085*(abs(u)/2.134)**4)];
    for(const s of sides){
      const point=(a,b,h=0)=>roofPoint((2*a-1)*2.134,s>0?1-b:b,s,h);
      skin(pitch,40,12,(a,b,o)=>[...point(a,b,o),a*4,b],.129);
      // The centre-to-centre distance of two caps is constant on both
      // slopes. The glaze receives tile coordinates, not stretched metres.
      skin(tile,120,21,(a,b,o)=>{
        const ch=a*20,cap=cos(ch*tau),row=(s>0?b:1-b)*7;
        const lip=.024+.067*max(0,cap)**.68+.014*cap+.005*cos(row*tau);
        return [...point(a,b,lip+o),ch,row];
      },.039);
      for(let j=0;j<=20;j++){
        const u=(j/10-1)*2.134,[x,y,z]=roofPoint(u,1,s);
        lay('pole',x,y+.016,z+.033*s,.143,.107,.143,p.slate,m.glaze,0,PI/2);
        lay('pin',x,y+.016,z+.091*s,.09,.028,.09,j%4?p.iron:p.brass,m.bronze,0,PI/2);
        if(j%2===0)strand(elm,t=>roofPoint(x,t,s,-.136),12,.049);
      }
      strand(elm,t=>roofPoint((2*t-1)*2.134,1,s,-.111),36,.074,8);
      strand(brass,t=>roofPoint((2*t-1)*2.134,1.035,s,-.081),36,.022);
      for(const v of sides){
        const x=2.134*v;
        strand(pitch,t=>roofPoint(x,t,s,.017),18,.109,10);
        strand(copper,t=>roofPoint(x,t,s,.097),18,.035,8);
        const end=roofPoint(x,1,s);
        sweep(copper,[end,[x+.052*v,end[1]+.067,end[2]+s*.081],
          [x+.119*v,end[1]+.245,end[2]+s*.138]],8,t=>.082-.07*t,9);
      }
    }
    for(const [stock,r,off]of [[pitch,.117,.086],[brass,.037,.184]])
      strand(stock,t=>roofPoint(4.268*t-2.134,0,1,off),36,r,12);
    for(const s of sides){
      const end=roofPoint(2.127*s,0,1,.088);
      elbow.leaf([[end[0]-.272*s,end[1]-.041,0,.073,.092],
        [...end,.114,.098],[end[0]+s*.212,end[1]+.133,0,.083,.061],
        [end[0]+s*.228,end[1]+.352,0,.014,.026]],p.iron,m.iron,metalEdge);
    }
  }

  // Twenty shaped gores are sewn from alternating bolts. The oily upper
  // cap bears on a bamboo basket. Its two sets of diagonal lashings share
  // the same knot stations, even where the cloth swells between the hoops.
  function bladder(){
    const fabric=[stock(0x465b56,m.cloth),stock(0x506660,m.cloth),
      stock(0x424e4b,m.leather),stock(0x536d66,m.leather)];
    const hem=stock(0x997957,m.stitch),count=20,neck=1.409;
    const cx=.147,cy=10.964,cz=-.38;
    function bag(a,b,o=0){
      const c=cos(b),sn=sin(b);
      const full=.02*(1-cos(count*a))+.009*cos(3*a+5*b)+.004*sin(40*a+11*b);
      const r=c**.89*(1+.075*sn+full)+o*c;
      return [cx-.111*sn+1.602*r*sin(a),cy+(1.928+o)*sn,cz+1.377*r*cos(a)];
    }
    const eq=.217;
    for(let i=0;i<count;i++){
      const start=tau*i/count;
      for(const cap of [false,true]){
        const index=cap?2+(i%4===0?1:0):i%2;
        skin(fabric[index],6,cap?14:18,(u,v)=>{
          const a=start+tau*u/count,b=cap?lerp(eq,neck,v):lerp(-neck,eq,v);
          return [...bag(a,b,cap?.014:0),u,v];
        });
      }
      strand(i%2?binding:cane,t=>bag(start,lerp(-neck,neck,t),.019),30,i%2?.014:.023);
    }
    for(const b of [-1.276,-.71,eq,.819,1.329]){
      const r=b===eq?.037:.023;
      strand(b===eq?binding:cane,t=>bag(t*tau,b,.028),80,r,7);
      if(b===eq||b===-.71)strand(hem,t=>bag(t*tau,b+.031,.032),80,.011);
    }
    // A replacement gore retains a short hand-sewn reinforcing patch.
    skin(stock(0x855641,m.leather),12,8,(u,v,o)=>{
      const a=lerp(-1.301,-.665,u)+.036*v,b=lerp(-.607,-.332,v)+.023*sin(5*u);
      return [...bag(a,b,.034+o),u,v];
    },.03);
    for(let i=0;i<11;i++)for(const b of [-.576,-.364]){
      const a=lerp(-1.247,-.679,i/10);
      // Both tips pierce the lining. Only the raised stitch is visible.
      const beta=b+.012*sin(i*.5);
      strand(hem,t=>bag(a+.037*t,beta+.023*t,.011+.041*sin(PI*t)),5,.008);
    }
    const knots=14,step=tau/knots;
    for(let i=0;i<knots;i++){
      const a=i*step;
      for(const sign of sides){
        strand(rope,t=>bag(a+sign*t*step*3,lerp(eq,1.332,t),.057),28,.018);
      }
      for(let j=0;j<=6;j++){
        const knot=bag(a+(j%2)*step*.5,lerp(eq,1.332,j/6),.061);
        stud(knot,j%3===0?.077:.053,j%3===0?p.iron:p.teak,j%3===0?m.iron:m.cord);
      }
      if(i%2===0)strand(hemp,t=>bag(a,lerp(-1.28,eq,t),.044),20,.017);
    }
    // Four bridles cradle the reinforcing belt at its quarter points.
    for(const s of sides)for(const v of sides){
      const lat=s*(v>0?.879:PI-.879);
      const hook=bag(lat,eq,.049),neckLine=bag(lat,-.718,.036);
      const point=[s<0?-1.862:2.739,12.752,v*1.722];
      bar(hook,point,.024,p.teak,m.cord,'pin');
      collar(hook,point,.097,.097,.043);
      const toe=[s<0?-2.299:2.867,s<0?4.827:5.07,v*1.682];
      const brace=between(point,toe,.616);
      stay(neckLine,brace,.216,.019,hemp);
      stud(hook,.115,p.copper,m.copper);
      stud(neckLine,.084,p.copper,m.copper);
    }
    for(const sign of sides){
      const [x,y,z]=bag(0,sign*neck);
      const size=sign>0?.791:.723;
      lay('gsAxle',x,y,z-.5*size*.779,size,.133,size*.879,p.iron,m.iron);
      lay('gsAxle',x,y+sign*.057,cz,size*.852,.08,size*.754,p.copper,m.copper);
      lay('gsAxle',x,y+sign*.1,cz,size*.537,.067,size*.472,p.brass,m.bronze);
    }
    // Bellows and a flanged bronze stopcock face the quay. A lined duct
    // returns over the ridge to the warm-air chamber behind the stokehole.
    const valve=bag(.051,-.246);
    const [u,y,d]=valve;
    for(const [dz,r,len,c,k]of [[-.061,.453,.374,p.ebony,m.leather],
      [.091,.408,.109,p.copper,m.copper],[.147,.331,.089,p.iron,m.iron],
      [.21,.259,.095,p.patina,m.verdigris],[.268,.079,.13,p.brass,m.bronze]]){
      lay('gsAxle',u,y,d+dz,r*2,len,r*2,c,k,0,PI/2);
    }
    lay('gsHoop',u,y,d+.328,.422,.422,.866,p.brass,m.bronze);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      stud([u+.367*cos(a),y+.367*sin(a),d+.147],.068);
      if(i<2)lay('rail',u,y,d+.328,.425,.039,.037,p.copper,m.copper,a+.232);
    }
    lay('gsLoop',u-.39,y,d+.12,.113,.145,.116,p.copper,m.copper);
    sweep(hemp,[[u-.39,y,d+.12],[-.512,9.424,1.191],[-.287,7.953,1.643],
      [-.461,6.657,1.59],[-.565,5.777,1.291]],24,.019);
    const pipe=new T.CatmullRomCurve3([[cx+.11,9.071,cz],[.363,8.604,cz],
      [1.029,8.571,-.337],[1.931,9.01,-.516],[2.393,8.894,-.567],
      [2.573,8.056,-.609],[2.612,6.132,-.613],[2.672,5.243,-.557]].map(a=>new T.Vector3(...a)));
    const tube=t=>pipe.getPointAt(t).toArray();
    strand(copper,tube,68,t=>.181+.145*sin(min(1,t*1.6)*PI)**2,16);
    for(let i=0;i<17;i++){
      const t=.015+.0597*i,r=.195+.147*sin(min(1,t*1.6)*PI)**2;
      bar(tube(t-.005),tube(t+.005),r,i%4?p.iron:p.brass,i%4?m.iron:m.bronze,'gsAxle');
    }
  }

  function suspension(){
    // Designated iron pins at the building interface. The lifting tails
    // divide outside the bladder and bear on the long through-timbers.
    const heads=[local(-31.55,13.2,-11.65),local(-31.55,13.2,-15.4)];
    heads.forEach(([u,y,d],j)=>{
      const s=j===0?-1:1;
      lay('gsAxle',u,y,d,.213,.256,.213,p.iron,m.iron);
      lay('pole',u,y-.121,d,.271,.067,.271,p.copper,m.copper);
      const a=[u,y-.084,d],bottom=s<0?4.827:5.07;
      const arm=v=>[s<0?-2.299:2.867,bottom,v*1.682];
      bar(arm(-1),arm(1),.124,p.ebony,m.ironwood,'gsAxle');
      for(const v of sides){
        const b=[s*(j===0?1.862:2.739),12.752,v*1.722],c=arm(v);
        bar(a,b,.041,p.iron,m.iron,'pole');
        bar(b,c,.039,0x563e31,m.cord,'pole');
        for(const t of [.032,.906,.967])collar(b,c,t,.034,.064,p.iron,m.iron);
        stud(b,.157,p.copper,m.copper);
        bar([c[0],bottom,v*1.497],c,.151,p.copper,m.copper,'pole');
        lay('gsLoop',c[0],bottom+.091,c[2],.173,.239,.2,p.brass,m.bronze);
        const tie=[s<0?-1.298:2.524,s<0?4.632:5.023,v*(s<0?1.419:1.291)];
        bar(between(b,c,.785),tie,.026,p.teak,m.cord,'pin');
        stud(tie,.117,p.copper,m.copper);
      }
    });
  }

  function stove(){
    const [u,y,d]=local(-31.223,5.794,-15.193);
    // The stokehole is a recessed cup on a cantilevered iron hearth. The
    // annular casting turns back into the opening and shades its upper edge.
    lathe('gsJunkKiln',[[.031,-1.03],[.313,-1.014],[.431,-.928],[.509,-.781],
      [.537,-.583],[.571,-.313],[.568,-.119],[.598,-.068],[.589,.041],
      [.529,.094],[.477,.098],[.424,.076],[.409,.018],[.415,-.183],
      [.383,-.263],[.034,-.354]],48);
    lay('gsJunkKiln',u,y,d,1,1,1,p.copper,m.copper,0,PI/2);
    lay('gsHoop',u,y,d+.079,1.091,1.091,1.651,p.brass,m.bronze);
    lay('gsHoop',u,y,d+.044,.859,.859,1.21,p.iron,m.iron);
    lay('gsAxle',u,y,d-.194,.761,.061,.761,0xe47531,m.emberHot,0,PI/2);
    for(let i=0;i<14;i++){
      const a=i*tau/14;
      stud([u+.494*cos(a),y+.494*sin(a),d+.106],.063,p.iron,m.iron);
    }
    for(const z of [-.235,-.763]){
      const r=z<-.5?.532:.594;
      lay('gsAxle',u,y,d+z,2*r,.087,2*r,p.iron,m.iron,0,PI/2);
      for(const s of sides)lay('plate',u+s*.314,5.302,d+z,.181,.306,.174,p.iron,m.iron);
    }
    for(const s of sides){
      const x=u+s*.441;
      lay('plate',x,5.184,d-.419,.127,.144,1.46,p.iron,m.iron);
      beamAt([x,4.632,.847],[x,5.157,d+.173],.116,p.iron,m.iron);
    }
    lay('plate',u,5.225,d-.407,1.269,.093,1.502,p.slate,m.ashlar);
    for(let i=0;i<17;i++){
      const x=(rand()-.5)*.546,h=.087+.107*rand();
      lay('ember',u+x,y-.281+x*x+.087*rand(),d-.117+.165*rand(),
        h*1.263,h*.81,h,i%3?p.soot:0xee8f3d,i%3?m.coal:m.emberHot,i*.315);
    }
    const fire=stock(0xfaa141,m.flame);
    for(let i=0;i<7;i++){
      const x=(i-3)*.079,len=.172+.248*rand(),phase=i*2.51;
      skin(fire,10,7,(s,t)=>{
        const angle=s*tau,r=.059*(1.021-t)**.565*(1+.242*sin(6*t));
        return [u+x+.053*sin(5*t+phase)*t+r*sin(angle),y-.224+x*x+len*t,
          d-.079+.043*cos(phase)+r*cos(angle),s,t];
      });
    }
    // A grate traps the embers, while a hood projects over the flue.
    for(const v of [-.186,.151]){
      const w=sqrt(.451**2-v*v);
      bar([u-w,y+v,d+.041],[u+w,y+v,d+.041],.022,p.iron,m.iron,'pole');
    }
    skin(iron,24,7,(s,t,o)=>{
      const a=(s-.5)*2.381,r=.605+.062*t+o;
      return [u+r*sin(a),y+r*cos(a),d-.439+.784*t-.079*t*t*sin(a)**2,s,t];
    },.047);
    sweep(copper,[[u,y+.337,d-.86],[u,6.434,.335],[2.569,6.726,.166],
      [2.615,6.731,-.512],[2.612,6.434,-.611]],22,.116,12);
    for(const z of [.138,-.371])
      lay('pole',2.583,6.717,z,.31,.062,.31,p.iron,m.iron,0,PI/2);
  }

  function windlass(){
    const u=-3.493,y=4.937,d=.059;
    // The outer rim runs true to the bearings. The offset crank has a
    // shorter return stroke and drives the take-up drum under the hull.
    lathe('gsJunkRim',[[.904,-.069],[.973,-.089],[1.013,-.064],[1.021,-.034],
      [1.001,0],[1.021,.042],[1.009,.073],[.967,.096],[.91,.083],
      [.894,.042],[.894,-.043],[.904,-.069]],64);
    lay('gsJunkRim',u,y,d,1,1,1,p.iron,m.iron,0,PI/2);
    lay('ring',u,y,d+.084,1.918,1.918,1.83,p.brass,m.bronze);
    const hub=[u+.14,y-.21,d];
    for(let j=0;j<7;j++){
      const angle=tau*j/7+.088;
      const edge=[u+.931*cos(angle),y+.931*sin(angle),d];
      beamAt(hub,edge,.077,j===0?p.copper:p.teak,j===0?m.copper:m.oak);
      stud([edge[0],edge[1],edge[2]+.085],.067);
    }
    lay('gsAxle',...hub,.41,.367,.41,p.copper,m.copper,0,PI/2);
    lay('gsAxle',u,y,d-.438,.171,1.444,.171,p.iron,m.iron,0,PI/2);
    lay('gsAxle',u,y,d+.201,.196,.38,.196,p.brass,m.bronze,0,PI/2);
    lay('plate',u+.075,y-.112,d+.234,.174,.417,.093,p.iron,m.iron,.586);
    const aft=[u-.249,4.927,-1.334],head=[u-1.159,6.077,-.74];
    const cross=[-2.042,4.254,-.835];
    beamAt(cross,head,.221,p.teak);
    beamAt(cross,aft,.143,p.ebony);
    beamAt(aft,[u,y,-.883],.194);
    for(const t of [.379,.668,.943])collar(cross,head,t,.045,.169,p.iron,m.iron);
    stay(head,[-1.631,6.774,-1.196],.119,.022);
    const spindle=[-1.235,3.664,-.983],stop=[.473,3.664,-.983];
    bar(spindle,stop,.157,p.wood,m.oak,'gsAxle');
    for(const t of [.092,.921]){
      const a=between(spindle,stop,t);
      beamAt(a,[a[0],4.401,-.65],.176,p.iron,m.iron);
      collar(spindle,stop,t,.059,.255,p.copper,m.copper);
    }
    strand(hemp,t=>[lerp(-.947,.195,t),3.664+.174*sin(t*tau*17),-.983-.174*cos(t*tau*17)],238,.036);
    stay([-.953,3.664,-1.158],[-1.043,-2.047,-1.236],.113,.036,hemp);
    stay([.202,3.664,-1.158],[.139,-2.032,-1.184],.158,.032);
    for(const t of [.236,.805]){
      const a=between(spindle,stop,t);
      stay([u-.083,y,-.994],a,.342,.032);
    }
  }

  function hopper(){
    const x=-2.673,d=.512,y=3.271;
    // An actual hollow bronze scoop with a rolled-over lip, a wear shoe
    // and a second trunnion at the inboard end of the tipping axis.
    lathe('gsJunkScoop',[[.143,-.594],[.498,-.566],[.729,-.419],[.913,-.179],
      [.984,.143],[.987,.293],[1.033,.344],[1.041,.411],[1.007,.449],
      [.953,.449],[.922,.414],[.921,.283],[.899,.092],[.82,-.166],
      [.653,-.36],[.481,-.456],[.143,-.476]],48);
    lay('gsJunkScoop',x,y,d,1.179,1.141,.713,p.copper,m.bronze);
    lay('gsAxle',x,y-.604,d,.709,.173,.536,p.iron,m.iron);
    lay('gsHoop',x,y+.482,d,2.369,1.452,1.453,p.brass,m.bronze,0,PI/2);
    lay('gsHoop',x,y-.19,d,2.148,1.287,1.571,p.patina,m.verdigris,0,PI/2);
    for(let j=0;j<14;j++){
      const a=tau*j/14,point=(r,h)=>[x+1.179*r*sin(a),y+1.141*h,d+.713*r*cos(a)];
      sweep(iron,[point(.194,-.573),point(.54,-.543),point(.879,-.229),
        point(.986,.124),point(.977,.31)],16,.033);
      stud(point(1.038,.386),.067);
    }
    const a=[x-1.26,y+.154,d],b=[x+1.26,y+.154,d];
    bar(a,b,.087,p.iron,m.iron,'gsAxle');
    for(const t of [.039,.96]){
      const q=between(a,b,t),stop=[q[0]+.313,4.793,t<.5?.312:1.393];
      collar(a,b,t,.055,.168,p.copper,m.copper);
      bar(q,stop,.054,p.iron,m.iron,'pole');
      collar(q,stop,.808,.13,.081);
      stud(stop,.224,p.copper,m.copper);
    }
    for(const t of [.201,.817]){
      const a=[lerp(x-.75,x+.75,t),y+.348,d+.595];
      const b=[a[0]+.183,4.821,1.226];
      stay(a,b,.084,.027,hemp);
      stud(a,.102,p.iron,m.iron);
    }
    const tail=[x,y-.66,d];
    sweep(rope,[tail,[x+.375,2.502,-.17],[x+1.285,2.357,-.477],
      [x+1.519,1.41,-.512],[x+1.417,-2.028,-.578]],28,.029);
  }

  function sail(){
    const a=[-1.833,4.948,-.872],b=[-1.631,11.741,-.818];
    bar(a,b,.092,p.teak,m.oak,'gsAxle');
    for(const t of [.043,.224,.419,.954,.983])collar(a,b,t,.018,.116);
    function cloth(u,t,o=0){
      const lee=lerp(-3.23,-1.893,t)+.087*sin(PI*t);
      const spar=between(a,b,.068+.885*t);
      const x=lerp(lee,spar[0],u);
      const y=spar[1]-(1-u)*(.71-.354*t)+.079*sin(PI*u);
      const fold=sin(u*PI)*(.206*sin(PI*t)+.064*sin(7*PI*t)+.033*sin(tau*u*4+t));
      return [x,y,spar[2]+fold+.071*(1-u)*sin(2.4*t)+o];
    }
    const sailcloth=stock(0xb58a60,m.cloth),dyed=stock(0x904635,m.cloth);
    for(let i=0;i<7;i++){
      skin(i%3===0?dyed:sailcloth,13,6,(u,v,o)=>{
        const t=(i+.002+.996*v)/7;
        return [...cloth(u,t,o),u,t*3];
      },.022);
    }
    for(let j=0;j<=7;j++){
      const t=j/7;
      strand(cane,u=>cloth(u,t,.018),16,j%7===0?.051:.029);
      const c=cloth(0,t),e=cloth(1,t);
      stud(c,.099,p.teak,m.bamboo);
      collar(a,b,.068+.885*t,.009,.118,p.ebony,m.cord);
      if(j%2===1){
        const h=[e[0]-.048,e[1]+.17,e[2]+.056];
        stay(h,[e[0]-.149,e[1]-.061,e[2]+.061],.017,.015,hemp);
      }
    }
    strand(hemp,t=>cloth(0,t),22,.029);
    strand(rope,t=>cloth(.157,t,.019),28,.011);
    stay(cloth(0,0),[-3.61,4.88,-.409],.049,.023);
    stay(cloth(0,1),b,.041,.025);
    stay(b,[-3.752,4.927,-1.334],.484,.022);
    stay(b,[-2.299,4.827,1.682],.616,.023);
  }

  function undercarriage(){
    // A removable rudder board hangs on two iron gudgeons below the high
    // end. The outside stave is a later repair with a different stain.
    const heel=[2.459,2.694,.074],post=[2.208,4.569,.074];
    bar(heel,post,.092,p.ebony,m.ironwood,'gsAxle');
    for(const t of [.129,.579,.728]){
      const q=between(heel,post,t);
      collar(heel,post,t,.049,.141,p.iron,m.iron);
      if(t>.51)beamAt(q,[q[0]-.393,4.098,.088],.102,p.iron,m.iron);
    }
    function board(u,v,o=0){
      const [x,y,z]=between(heel,post,.042+.579*v);
      const width=.434+.498*(1-v)**.741+.041*sin(3*PI*v);
      return [x+.026+width*u,y-.183*u*(1-v)+.239*u*u*v,z+.093+o+.031*sin(PI*u)];
    }
    for(let i=0;i<4;i++){
      skin(i===3?elm:pitch,3,14,(u,v,o)=>[...board((i+.984*u)/4,v,o),u,v],.179);
    }
    for(const t of [.186,.822])for(const s of sides){
      const face=u=>board(u,t,s===1?.01:-.182);
      strand(iron,face,8,.047);
      for(const u of [.173,.552,.861])stud(face(u),.124,p.copper,m.copper);
    }
    strand(copper,t=>board(.985,t,-.081),16,.096,9);
    for(const s of sides)stay(board(.916,.831,s===1?0:-.17),[2.616,4.532,.682*s],.126,.022);

    // Lifting block below the deck, with separate cheek plates around
    // the rope groove. The strap follows the axle back into the hull.
    const x=-.862,y=3.093,d=.441;
    for(const s of sides){
      lay('gsAxle',x,y,d+s*.153,.799,.068,.799,p.copper,m.bronze,0,PI/2);
      lay('gsHoop',x,y,d+s*.191,.652,.652,.752,p.brass,m.bronze);
      const z=d+s*.246;
      lay('plate',x,y+.312,z,.179,.952,.103,p.iron,m.iron,.092);
      stud([x,y,z+s*.055],.172,p.copper,m.copper);
      const hook=[x-.042,3.713,z];
      beamAt(hook,[x+.171,4.132,z+.163*s],.125,p.wood,m.oak);
    }
    lay('gsAxle',x,y,d,.579,.277,.579,p.ebony,m.ironwood,0,PI/2);
    lay('gsAxle',x,y,d,.143,.711,.143,p.patina,m.verdigris,0,PI/2);
    sweep(hemp,[[x-.128,3.667,d],[x-.317,3.228,d],[x-.271,2.914,d],
      [x,2.76,d],[x+.271,2.914,d],[x+.312,3.257,d],[x+.202,3.702,d]],26,.044);
    // Protective leather lashing at the two exposed deck collars.
    for(const [u,v]of [[-2.299,4.827],[2.867,5.07]]){
      for(const s of sides){
        strand(binding,t=>[u+.164*sin(tau*5*t),v+.164*cos(tau*5*t),s*(1.341+.179*t)],64,.022);
      }
    }
  }

  keel();
  cabin();
  roof();
  bladder();
  suspension();
  stove();
  windlass();
  hopper();
  sail();
  undercarriage();
  elbow.finish(x0,0,z0,yaw);
  for(const [name,{pos,uv,idx,c,k}]of runs){
    geo[name]=surfaceGeometry(pos,uv,idx);
    lay(name,0,0,0,1,1,1,c,k);
  }
}
