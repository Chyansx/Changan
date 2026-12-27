// A pair of bent castings leave a long open centre. Each station gives
// the position, half width and half depth in the plane of the bracket.
// The collars sample these same curves, so they stay square to the metal.
function hongluArmCurves(){
  function curve(A,B,C,D){
    return t=>{
      const u=1-t;
      const sample=i=>u**3*A[i]+3*t*u*u*B[i]+3*t*t*u*C[i]+t**3*D[i];
      const slope=i=>u*u*(B[i]-A[i])+2*t*u*(C[i]-B[i])+t*t*(D[i]-C[i]);
      return [sample(0),sample(1),sample(2),sample(3),Math.atan2(slope(1),slope(0))];
    };
  }
  const bow=curve([.11,0,.358,.305],[2.34,3.215,.249,.276],
    [5.038,5.121,.127,.198],[7.9,5.312,.149,.201]);
  const brace=curve([.134,-.756,.183,.22],[2.09,1.155,.141,.171],
    [4.68,4.46,.095,.11],[7.214,5.237,.085,.094]);
  return {curve,bow,brace};
}

function hongluArmForms(T,geo,patch,lathe){
  const {sin,cos}=Math,{curve,bow,brace}=hongluArmCurves();
  // Sweep a chamfered section along a series of cubic segments. Wrap
  // the last face back to the first vertex, including the narrow tips.
  const section=[[-1,-.71],[-1,.71],[-.917,.94],[-.74,1],[.74,1],[.917,.94],
    [1,.71],[1,-.71],[.917,-.94],[.74,-1],[-.74,-1],[-.917,-.94]];
  function casting(name){
    const pos=[],uv=[],full=[],distant=[];
    function sweep(path,n,profile=section){
      const start=pos.length/3,m=profile.length;
      for(let i=0;i<=n;i++){
        const t=i/n,[x,y,r,b,a]=path(t);
        for(let j=0;j<m;j++){
          const [k,v]=profile[j];
          pos.push(x-sin(a)*r*k,y+cos(a)*r*k,b*v);
          uv.push(t,j/m);
        }
      }
      function join(out,step){
        const base=start+n*m;
        for(let j=1;j<m-1;j++)
          out.push(start,start+j,start+j+1,base,base+j+1,base+j);
        for(let i=0;i<n;i+=step)for(let j=0;j<m;j++){
          const a=start+i*m+j,b=start+i*m+(j+1)%m;
          out.push(a,a+step*m,b,b,a+step*m,b+step*m);
        }
      }
      join(full,1);
      join(distant,2);
    }
    function finish(){
      const g=geo[name]=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(full);
      g.computeVertexNormals();
      g.userData.profiles=[[9,distant]];
    }
    return {sweep,finish};
  }
  const body=casting('hongluArm'),inlay=casting('hongluFillet');
  body.sweep(bow,48);
  body.sweep(brace,40);
  // Paired bronze lines leave a raised gold vein in the middle.
  // Turn the section over on the far cheek to preserve winding.
  const strip=[[-.192,.956],[-.137,1.061],[.117,1.062],[.192,.953]];
  for(const q of [-1,1]){
    for(const offset of [-.384,.384]){
      inlay.sweep(bow,48,strip.map(([k,v])=>[k*q+offset,v*q]));
    }
    inlay.sweep(brace,40,[[-.46,.941],[-.395,1.083],[.351,1.083],[.41,.941]]
      .map(([k,v])=>[k*q,v*q]));
  }

  // A stout heel, an open bud between the two rails and a curled leaf
  // turning away from the pendant. The free ends taper in both axes.
  function tendril(...points){
    const count=(points.length-1)/3,segments=[];
    for(let j=0;j<count;j++)segments.push(curve(...points.slice(3*j,3*j+4)));
    body.sweep(t=>{
      const k=Math.min(count-1,Math.floor(t*count));
      return segments[k](t*count-k);
    },count*10);
  }
  tendril([.23,-.653,.167,.166],[.87,-.747,.154,.152],[1.38,-.46,.116,.146],
    [1.46,.107,.119,.14],[1.505,.476,.105,.116],[1.948,.52,.082,.093],
    [2.177,.307,.019,.027]);
  tendril([.66,.769,.138,.169],[1.004,.316,.132,.16],[1.323,.337,.089,.128],
    [1.728,.893,.096,.139]);
  tendril([2.23,1.441,.117,.117],[2.695,1.917,.091,.125],[2.988,1.61,.108,.122],
    [3.018,1.292,.091,.101],[3.037,1.126,.071,.089],[3.196,1.063,.059,.065],
    [3.356,1.153,.012,.015]);
  tendril([4.129,3.296,.139,.139],[4.84,3.808,.132,.133],[5.674,3.799,.137,.129],
    [5.827,3.357,.109,.118],[5.998,2.861,.117,.117],[5.389,2.752,.092,.091],
    [5.306,3.082,.077,.092],[5.256,3.287,.071,.086],[5.479,3.391,.055,.071],
    [5.549,3.249,.042,.049]);
  tendril([5.75,3.518,.095,.117],[6.05,3.101,.097,.099],[6.417,3.205,.155,.103],
    [6.731,3.711,.013,.02]);
  tendril([5.235,4.187,.077,.093],[5.797,4.527,.078,.095],[5.822,3.769,.122,.119],
    [6.309,4.013,.023,.034]);
  body.finish();
  inlay.finish();
}

function buildHongluArms(work){
  const {PI,sin,cos,atan2,hypot}=Math,turn=PI/2;
  const {sides,wood,brass}=work,{bow,brace}=hongluArmCurves();
  const gold=0xf0b45d,edge=0xffdb8a,bronze=0xb26939,umber=0x78432a,
    teal=0x287569,jade=0x39a785,ink=0x203c41,red=0x993927,oak=0x573025;

  function arm(x,y,z,dir,s){
    const yaw=dir>0?0:PI,reach=7.9;
    const point=(u,h,v=0)=>[x+dir*u*s,y+h*s,z+dir*v*s];
    const radial=(a,r,h)=>point(reach+r*sin(a),h,r*cos(a));
    const put=(d,id,u,h,v,w,b,l,c,m=brass,ry=0,rz=0,rx=0)=>
      d.put(id,...point(u,h,v),w*s,b*s,l*s,c,m,yaw+ry,rz,rx);
    const hub=(d,id,h,w,b,c,m=brass,rx=0)=>put(d,id,reach,h,0,w,b,w,c,m,0,0,rx);

    // The posts have the same section. Only the projection and the rise
    // change at the east wall. The post ends .84 above the hinge datum.
    const post=.81/s;
    const band=(d,h,margin,b,c)=>
      put(d,'filet',-post/2,h,0,post+margin,b,post+margin,c);
    band(work,-.821,.158,.278,bronze);
    band(work,.586,.16,.248,bronze);
    band(work,.893,.227,.163,gold);
    put(work,'tablet',.092,-.123,0,.246,1.617,.873,ink);
    put(work,'filet',.161,-.725,0,.432,.352,.691,bronze);
    put(work,'shaft',.192,.123,0,.806,.934,.806,bronze,brass,0,0,turn);
    put(work,'hongluArm',0,0,0,1,1,1,gold);
    put(work,'filet',7.071,5.172,0,.801,.294,.487,bronze,brass,0,.138);

    work.near(x+dir*3.7*s,z,d=>{
      put(d,'hongluFillet',0,0,0,1,1,1,umber);
      for(const h of [-.912,-.736,.516,.681])band(d,h,.203,.042,edge);
      band(d,.927,.254,.042,edge);
      band(d,.983,.045,.074,teal);
      // Copper ears and a through pin clamp the stem to both faces.
      for(const q of sides){
        put(d,'filet',.035,-.142,q*.39,.421,1.322,.094,bronze);
        for(const [h,H] of [[-.67,-.821],[.472,.586]]){
          put(d,'bead',.256,h,q*.39,.102,.111,.109,edge);
          put(d,'bead',-post/2,H,q*(post*.5+.081),.131,.127,.106,gold);
        }
        put(d,'collar',.192,.123,q*.475,.73,.125,.73,gold,brass,0,0,q*turn);
        put(d,'petalDisc',.192,.123,q*.543,.621,.621,1,teal,7,q<0?PI:0);
        put(d,'milled',.192,.123,q*.549,.646,.646,.862,edge);
        put(d,'socket',.192,.123,q*.568,.287,.138,.287,gold,brass,0,0,q*turn);
        put(d,'bead',.192,.123,q*.62,.196,.196,.114,jade,15);
      }
      // Split straps bind the two spars. Leave the long slot visible
      // between the heel and the smaller strap by the lantern.
      for(const [curve,stations] of [[bow,[.128,.26,.635,.884]],[brace,[.37,.727]]]){
        for(const t of stations){
          const [u,h,r,b,a]=curve(t);
          put(d,'filet',u,h,0,.238,2*r+.074,2*b+.095,bronze,brass,0,a);
          for(const q of sides){
            put(d,'filet',u+.084*q*cos(a),h+.084*q*sin(a),0,.031,2*r+.099,2*b+.116,edge,brass,0,a);
            put(d,'bead',u,h,q*(b+.055),.111,.126,.093,jade,15,0,a);
          }
        }
      }
      for(const [t,k] of [[.26,.37],[.635,.727]]){
        const [u,h]=bow(t),[U,H]=brace(k);
        const a=atan2(H-h,U-u);
        put(d,'filet',(U+u)/2,(H+h)/2,0,hypot(U-u,H-h),.114,.194,bronze,brass,0,a);
        for(const q of sides){
          put(d,'bead',(U+u)/2,(H+h)/2,q*.094,.125,.121,.086,edge);
        }
      }
      for(const [u,h,r] of [[1.452,.107,.232],[2.674,1.686,.19],[5.548,3.248,.124],[5.83,3.373,.214]]){
        put(d,'shaft',u,h,0,r,.313,r,bronze,brass,0,0,turn);
        for(const q of sides)put(d,'bead',u,h,q*.152,r*.81,r*.81,.098,edge);
      }
    });

    // The outer tile, return and soffit share the exact eight lifted
    // corners of the court roofs. There is a short drum between tiers.
    const roofs=[[false,5.365,2.456,.497],[true,6.031,1.857,.764]];
    for(const [high,h,w,b] of roofs){
      const id=high?'hongluCrown':'hongluEave',lip=high?.021:.173;
      hub(work,id+'Tiles',h,w,b,high?0x207a6d:0x28685f,3);
      hub(work,id+'Lining',h,w,b,gold);
      hub(work,id+'Tiles',h-b*lip,w,b,oak,wood);
    }
    hub(work,'octBase',5.903,1.434,.317,red,wood);
    hub(work,'octBase',5.871,1.469,.063,gold);
    hub(work,'shaft',6.391,.149,.767,oak,wood);
    hub(work,'collar',6.769,.348,.124,bronze);
    hub(work,'finial',6.974,.363,.429,gold);
    hub(work,'octBase',5.293,1.441,.319,teal);
    hub(work,'octBase',5.478,1.357,.556,red,wood);
    hub(work,'socket',5.059,.852,.243,bronze,brass,PI);
    hub(work,'shaft',4.735,.08,.478,gold);
    hub(work,'collar',4.635,.339,.155,bronze);

    // The paper follows eight split-cane stiles, flaring towards the
    // top. A single complete sleeve supplies the night field with light.
    const low=2.693,high=4.383,w=1.226;
    hub(work,'frustum',(low+high)/2,w,high-low,0xeac183,5,PI);
    hub(work,'octBase',high,1.367,.155,red,wood);
    hub(work,'octRoof',4.517,1.381,.176,teal);
    hub(work,'octBase',low,1.173,.142,red,wood);
    hub(work,'octRoof',2.566,1.128,.157,teal,brass,PI);
    hub(work,'socket',2.424,.626,.163,bronze,brass,PI);
    hub(work,'bead',2.267,.199,.194,jade,15);
    hub(work,'collar',2.151,.214,.087,gold);
    hub(work,'courtFringe',2.143,.239,.611,red,42);
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4;
      work.beam(...radial(a,.411*w,low),...radial(a,.5*w,high),.061*s,oak,wood);
      work.beam(...radial(a,.37,5.174),...radial(a,1.177,5.428),.102*s,red,wood);
    }

    work.near(x+dir*reach*s,z,d=>{
      const ring=(h,w,b,c)=>put(d,'milled',reach,h,0,w,w,b,c,brass,0,0,turn);
      ring(6.831,.258,.529,edge);
      hub(d,'bead',6.982,.309,.167,jade,15);
      hub(d,'octBase',5.996,1.479,.061,bronze);
      hub(d,'octBase',5.182,1.515,.083,gold);
      hub(d,'petalDisc',5.12,1.283,1.283,teal,7,turn);
      ring(5.128,1.26,.86,edge);
      hub(d,'collar',4.936,.349,.139,gold);
      hub(d,'bead',4.797,.161,.176,jade,15);
      ring(4.604,.454,.547,gold);
      for(const h of [4.444,4.324,2.744,2.641])
        hub(d,'octBase',h,h>4?1.404:1.211,.041,gold);
      hub(d,'octBase',2.504,.76,.052,gold);
      ring(2.354,.395,.492,edge);
      hub(d,'hongluBell',2.32,.315,.183,gold);

      for(let i=0;i<8;i++){
        const a=(i+.5)*PI/4,R=(r,h)=>radial(a,r,h);
        const placed=(id,r,h,w,b,c,m=brass)=>
          d.put(id,...R(r,h),w*s,b*s,w*s,c,m,yaw+a);
        const rod=(A,B,r,c,m=brass)=>d.beam(...A,...B,r*s,c,m);
        // Copper caps cover the whole hip. Follow the curved opening
        // along the eaves as well, even at the two corners by the stem.
        for(const [high,h,w,b] of roofs){
          const at=(u,t)=>{
            const [X,Y,Z]=hongluRoofPoint((i+u)/8,t,high);
            return point(reach+X*w,h+Y*b+.008,Z*w);
          };
          const n=high?8:4;
          for(let j=0;j<n;j++)rod(at(1,j/n),at(1,(j+1)/n),high?.036:.045,gold);
          const steps=high?4:8;
          for(let j=0;j<steps;j++)rod(at(j/steps,1),at((j+1)/steps,1),high?.033:.041,edge);
        }
        placed('finBlade',.786,6.009,.108,.242,gold);
        placed('finBlade',1.097,5.418,.149,.321,gold);
        rod(R(.697,5.187),R(1.19,5.413),.05,edge);
        placed('bead',1.176,5.413,.137,.128,teal);
        // Hangers clear the shade even at the oblique north and
        // south corners. Alternate a bell tongue with longer red silk.
        const h=i%2?4.831:4.944;
        rod(R(1.176,5.426),R(1.176,h-.115),.024,bronze);
        placed('collar',1.176,h+.161,.071,.066,jade,15);
        placed('hongluBell',1.176,h,.193,.232,gold);
        placed('bead',1.176,h-.114,.074,.089,bronze);
        if(i%2)placed('courtFringe',1.176,h-.139,.128,.351,red,42);

        // Diagonal braces meet under the central ferrule. The lower
        // lattice projects a little beyond the eight paper panels.
        rod(R(.063,4.93),R(.493,4.493),.027,bronze);
        rod(R(.572,4.458),R(.086,4.63),.027,gold);
        placed('bead',.655,4.388,.129,.109,edge);
        placed('bead',.557,2.69,.102,.098,edge);
        rod(R(.411*w+.033,low),R(.5*w+.033,high),.019,gold);
        const face=i*PI/4;
        function reed(t,k){
          const r=w*(.411+.089*t)+.015;
          const u=r*cos(PI/8),v=r*sin(PI/8)*k;
          return point(reach+u*sin(face)+v*cos(face),low+(high-low)*t,u*cos(face)-v*sin(face));
        }
        rod(reed(0,0),reed(1,0),.018,0xa26631,wood);
        for(const q of sides){
          rod(reed(.789,q),reed(.951,q*.193),.026,oak,wood);
          rod(reed(.151,q),reed(.034,q*.146),.021,bronze);
        }
        rod(reed(.797,-1),reed(.797,1),.024,gold);
        rod(reed(.146,-1),reed(.146,1),.025,gold);
        d.put('bead',...reed(.797,0),.076*s,.124*s,.057*s,teal,15,yaw+face);
      }
    });
  }
  arm(-181.81,10.45,178.74,1,1);
  arm(-156.14,9.463,168.736,-1,.84);
}
