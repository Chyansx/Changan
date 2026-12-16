// Local +Z runs down the bill. The beak tip is the origin of every instance.
function yuanKites(work){
  const {T,geo,mat,put,surfaceGeometry}=work;
  const {sin,cos,PI,abs}=Math;
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const X=v(1,0,0), Y=v(0,1,0), Z=v(0,0,1);
  const sides=[-1,1];
  const ink=[0x35425c,mat.steel],blue=[0x637693,mat.steel],silver=[0xafbed1,mat.steel],
    pearl=[0xd9e0ea,mat.china],ivory=[0xf4f0e5,mat.china],gold=[0xf0c47a,mat.gilt],
    glaze=[0x36b9dd,mat.aqua];

  function build(fine){
    // A closed hull for each part, one indexed batch per finish. U circles
    // the section, V follows its axis from socket to tip.
    const batches=new Map();
    function loft(finish,steps,count,section,tip){
      if(!batches.has(finish))batches.set(finish,{xyz:[],uv:[],idx:[],seams:[]});
      const {xyz,uv,idx,seams}=batches.get(finish);
      function vertex(p,u,t){
        xyz.push(p.x,p.y,p.z);
        uv.push(u,t);
        return xyz.length/3-1;
      }
      let previous;
      for(let j=0;j<=steps;j++){
        const t=j/steps,start=xyz.length/3;
        if(tip&&j===steps){
          const k=vertex(tip,.5,1);
          for(let i=previous;i<previous+count;i++)idx.push(i,i+1,k);
          break;
        }
        const ring=section(t,j),center=v(0,0,0);
        for(let i=0;i<=count;i++){
          const a=i===count?0:2*PI*i/count;
          const p=ring(cos(a),sin(a));
          vertex(p,i/count,t);
          if(i<count)center.add(p);
          if(i&&j){
            const k=previous+i,l=start+i;
            idx.push(k-1,k,l,k-1,l,l-1);
          }
        }
        previous=start;
        seams.push(start,start+count);
        if(!j||j===steps){
          const k=vertex(center.multiplyScalar(1/count),.5,t);
          for(let i=start;i<start+count;i++)j?idx.push(k,i,i+1):idx.push(k,i+1,i);
        }
      }
    }

    // A stable local frame permits both bent quills and turned metalwork.
    function frame(path,t,normal){
      const d=path(Math.min(1,t+.001)).sub(path(Math.max(0,t-.001))).normalize();
      const h=normal.clone().cross(d).normalize();
      return [path(t),h,d.cross(h)];
    }
    function swept(finish,path,normal,radius,steps,count,end=false){
      loft(finish,steps,count,t=>{
        const [p,h,n]=frame(path,t,normal),r=radius(t);
        return (c,s)=>p.clone().addScaledVector(h,r*c).addScaledVector(n,r*s);
      },end?path(1):null);
    }
    function spindle(finish,a,b,profile,count=14){
      const d=b.clone().sub(a).normalize(),h=(abs(d.x)<.86?X:Y).clone().cross(d).normalize();
      const n=d.cross(h);
      loft(finish,profile.length-1,count,(_,j)=>{
        const [t,r]=profile[j],p=a.clone().lerp(b,t);
        return (c,s)=>p.clone().addScaledVector(h,r*c).addScaledVector(n,r*s);
      });
    }
    function ferrule(finish,a,b,r,count=14){
      spindle(finish,a,b,[[0,.83*r],[.22,r],[.8,r],[1,.85*r]],count);
    }
    const curve=(a,b,bow)=>t=>a.clone().lerp(b,t).addScaledVector(bow,4*t*(1-t));

    // An asymmetric, cambered lenticular section leaves a fine cutting
    // edge and a broad ridge. The spine seats into the underside.
    function vane(finish,a,b,bow,normal,width,depth,trim,steps=10){
      const path=curve(a,b,bow);
      const at=t=>{
        const [p,h,n]=frame(path,t,normal);
        const f=.46*(1-t)+.8*sin(PI*t)**.77;
        return (c,s)=>p.clone().addScaledVector(h,c*f*width)
          .addScaledVector(n,(s*(.56+.44*abs(s))-.52*c*c)*f*depth);
      };
      loft(finish,fine?steps:3,fine?10:4,at,b);
      if(!fine||!trim)return;
      const spine=t=>at(.04+.84*t)(0,-.94);
      swept(trim,spine,normal,t=>depth*(.27-.19*t),steps-2,5,true);
      if(trim===gold){
        const edge=t=>at(.09+.84*t)(-Math.sign(b.x),0);
        swept(gold,edge,normal,t=>depth*(.27-.13*t),steps-2,5,true);
      }
    }

    // The keel, breast and neck share stations. Plates and luminous
    // inlays follow the same changing circumference as the cast body.
    function body(t){
      const f=sin(PI*t),r=f**.72;
      const y=.873-.34*t-.046*f,z=-1.259+.862*t;
      return (c,s)=>v((.037+.133*r)*s,y-(.034+.116*r)*c,z);
    }
    loft(fine?ink:blue,fine?26:8,fine?28:8,body);
    if(fine){
      function skin(t,theta,offset){
        const c=cos(theta),s=sin(theta);
        return body(t)(c,s).addScaledVector(v(s,-c,0),offset);
      }
      for(const side of sides){
        for(let j=0;j<3;j++){
          const path=t=>skin(.81-.62*t-.055*j,
            side*(1.12+.48*j+.3*sin(PI*t)+.34*t),.008+.014*sin(PI*t));
          vane(j===1?silver:blue,path(0),path(1),path(.5).sub(path(0).lerp(path(1),.5)),
            v(side,.01+.38*j,0),.064+.009*j,.023,j===1?gold:ink);
        }
        const line=t=>skin(.26+.51*t,side*(.46+.42*sin(PI*t)-.1*sin(2*PI*t)),.002);
        swept(gold,line,X,t=>.0035+.011*sin(PI*t),16,7);
        swept(glaze,t=>line(t).add(v(side*.006,-.007,0)),X,t=>.002+.008*sin(PI*t),16,7);
        const scale=t=>skin(.61-.49*t,side*(.28+.09*sin(PI*t)),.006);
        swept(blue,scale,X,t=>.006+.02*sin(PI*t),14,8);
      }
      const keel=t=>skin(.15+.72*t,0,.001);
      swept(silver,keel,X,t=>.004+.014*sin(PI*t),18,8);
      swept(glaze,t=>keel(t).add(v(0,-.014,0)),X,t=>.002+.006*sin(PI*t),16,6);
    }

    // A nape of nested collars lets the head dip below the raised shoulders.
    const neck=v(0,.599,-.55),chin=v(0,.486,-.338);
    spindle(blue,neck,chin,[[0,.064],[.35,.081],[.66,.063],[1,.061]],fine?16:7);
    if(fine){
      const collar=t=>neck.clone().lerp(chin,t);
      ferrule(gold,collar(.26),collar(.36),.086);
      ferrule(silver,collar(.36),collar(.56),.083);
      ferrule(glaze,collar(.56),collar(.65),.073);
    }
    const crown=v(0,.576,-.448),nose=v(0,.459,-.208);
    spindle(pearl,crown,nose,[[0,.03],[.19,.074],[.39,.095],[.59,.092],[.8,.065],[1,.026]],fine?20:7);
    const bill=curve(v(0,.486,-.263),v(0,0,0),v(0,.021,.03));
    swept(ink,bill,X,t=>.035*(1-t)**.8+.004,fine?12:4,fine?10:5,true);
    if(fine){
      const ridge=t=>bill(t).addScaledVector(v(0,.46,.89),.032*(1-t)**.8+.003);
      swept(gold,ridge,X,t=>.007*(1-t)+.001,11,6,true);
      ferrule(gold,bill(.09),bill(.135),.037);
      vane(ink,v(0,.562,-.369),v(0,.436,-.156),v(0,.032,.01),Y,.079,.024,null,8);
      for(const side of sides){
        const eye=d=>v(side*(.077+d),.495,-.277+.28*d);
        ferrule(ink,eye(-.034),eye(.013),.048);
        ferrule(gold,eye(.009),eye(.021),.039);
        ferrule(ink,eye(.02),eye(.024),.031);
        spindle(glaze,eye(.022),eye(.036),[[0,.024],[.42,.022],[.83,.015],[1,.006]]);
        vane(silver,v(side*.047,.553,-.25),v(side*.106,.657,-.48),
          v(side*.016,.034,.004),Y,.034,.017,gold,8);
      }
      vane(blue,v(0,.582,-.292),v(0,.704,-.423),v(0,.024,.001),Y,.043,.019,null,7);
    }

    // Three stepped pairs fan out from a turned tail socket. The inner
    // streamers droop while the shorter outer pair lift off the back.
    if(fine){
      const stern=t=>v(0,.802+.07*t,-1.046-.195*t);
      ferrule(silver,stern(0),stern(.92),.09);
      ferrule(gold,stern(.7),stern(.82),.096);
      ferrule(ink,stern(.82),stern(1),.084);
    }
    for(const side of sides){
      for(const [x,y,z,w,finish] of [[.043,.77,-1.634,.047,pearl],
        [.131,.798,-1.55,.052,blue],[.185,.887,-1.47,.048,silver]]){
        vane(finish,v(side*x*.22,.848,-1.158),v(side*x,y,z),v(side*.015,.038,0),
          Y,w,.017,finish===blue?gold:blue,9);
      }
    }

    // The tips lie on a swept arc; the trailing primaries have appreciable
    // depth even though the far wing is seen almost edge-on from the floor.
    const tips=[
      [1.175,1.39,-.409,.081,ivory],[1.081,1.314,-.527,.086,silver],
      [.962,1.255,-.681,.091,pearl],[.811,1.167,-.809,.094,silver],
      [.646,1.098,-.882,.088,pearl],[.526,1.058,-.988,.082,silver],
      [.397,1.012,-1.02,.076,pearl],[.276,.956,-.972,.062,silver]
    ];
    for(const side of sides){
      const wing=(x,y,z)=>v(side*x,y,z);
      const normal=wing(-.44,1,-.12);
      const hub=wing(.207,.91,-.54);
      const axis=t=>wing(.207,.91,-.54+t);
      // The two stays leave a triangular opening beneath the axle.
      for(const s of sides){
        const foot=wing(.109+s*.016,.715,-.744+.072*s);
        const arm=curve(foot,axis(s*.047),wing(.019,.018,-.028));
        swept(fine?blue:silver,arm,X,t=>.019+.011*(1-t),fine?7:2,fine?9:5);
        if(fine){
          ferrule(gold,arm(.13),arm(.26),.034,10);
          ferrule(silver,arm(.72),arm(.87),.028,10);
        }
      }
      if(fine){
        const shoulder=t=>wing(t,.74,-.728);
        ferrule(ink,shoulder(.076),shoulder(.161),.075);
        ferrule(gold,shoulder(.148),shoulder(.169),.063);
        ferrule(blue,shoulder(.163),shoulder(.18),.054);
        ferrule(glaze,shoulder(.178),shoulder(.19),.024);
      }
      for(let i=0;i<tips.length;i++){
        const [x,y,z,w,finish]=tips[i];
        const a=wing(.353-.022*i,1.004-.019*i,-.477-.026*i);
        const b=wing(x,y,z),bow=wing(.016-.005*i,-.038+.006*i,-.036+.008*i);
        vane(fine?finish:i%2?pearl:silver,a,b,bow,normal,w,.022,i===0?gold:blue,12);
      }

      // A blue-steel spar is visible beneath the leading edge. Coverts
      // clasp both faces of the fan, with the outer row overlapping the root.
      const wrist=wing(.648,1.109,-.424);
      const spar=curve(hub,wrist,wing(.022,.018,.012));
      swept(blue,spar,normal,t=>.044-.027*t,fine?10:3,fine?10:5);
      if(fine)swept(gold,t=>spar(t).add(wing(0,.003,.041-.027*t)),normal,t=>.008-.004*t,10,6);
      for(const face of fine?sides:[-1]){
        for(let i=0;i<6;i++){
          const [x,y,z]=tips[i+1];
          const base=wing(.254-.008*i,.95-.013*i,-.507-.02*i);
          const end=base.clone().lerp(wing(x,y,z),.61);
          end.addScaledVector(normal,.038*face);
          vane(i%2?pearl:silver,base,end,wing(.014,.029*face-.023,.006),normal,
            .066-.003*i,.018,i%2?blue:null,8);
        }
        if(fine)for(let i=0;i<4;i++){
          const end=wing(.49-i*.069,.998-.034*i,-.512-.082*i).addScaledVector(normal,.065*face);
          vane(i%2?blue:pearl,hub,end,wing(.02,.027*face,.008),normal,.05,.02,i===0?gold:null,7);
        }
      }
      if(fine){
        ferrule(ink,axis(-.102),axis(.093),.091,20);
        for(const end of sides){
          const cap=t=>axis(end*t);
          ferrule(gold,cap(.079),cap(.103),.089,20);
          ferrule(blue,cap(.099),cap(.12),.078,20);
          ferrule(glaze,cap(.117),cap(.126),.056,18);
          ferrule(ink,cap(.124),cap(.136),.04);
          ferrule(gold,cap(.134),cap(.145),.024,8);
        }
      }else{
        ferrule(blue,axis(-.08),axis(.083),.096,7);
        ferrule(glaze,axis(.078),axis(.111),.062,7);
      }
    }

    const parts=[];
    for(const [[color,kind],{xyz,uv,idx,seams}] of batches){
      const key=(fine?'kiteClose':'kiteFar')+parts.length;
      const g=geo[key]=surfaceGeometry(xyz,uv,idx);
      // The UV seam needs duplicate vertices but their normals must agree.
      const nm=g.attributes.normal,n=v(0,0,0),m=v(0,0,0);
      for(let i=0;i<seams.length;i+=2){
        const a=seams[i],b=seams[i+1];
        n.fromBufferAttribute(nm,a).add(m.fromBufferAttribute(nm,b)).normalize();
        nm.setXYZ(a,n.x,n.y,n.z);
        nm.setXYZ(b,n.x,n.y,n.z);
      }
      parts.push([key,color,kind]);
    }
    return parts;
  }
  const close=build(true),far=build(false);
  return (x,y,z,size=1,yaw=0,roll=0,pitch=0,fine=true)=>{
    for(const [key,color,kind] of fine?close:far){
      put(key,x,y,z,size,size,size,color,kind,yaw+.77,roll,pitch);
    }
  };
}
