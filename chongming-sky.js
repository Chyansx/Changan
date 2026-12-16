// Four deep diagonal bents shorten the clear span of the room. The two
// nearest the entrance rest on the seal piers. At the back two rising
// braces transfer the same load into the chamfered corners of the hall.
function chongmingTrusses(work){
  const {T,geo,put,mat,sides,roundBeam}=work;
  const {steel,gilt,stoneHall:stone,lacquer}=mat;
  const iron=0x2b3340,black=0x232936,blue=0x3f4958,slate=0x545965;
  const old=0x796044,brass=0xb8975d,light=0xc8c1a9,ash=0x879090;
  const p=chongmingPlan;
  const arm=new T.Shape();
  arm.moveTo(-.671,.47);
  arm.lineTo(10.006,.47);
  arm.lineTo(10.006,-.372);
  arm.lineTo(8.614,-.409);
  arm.bezierCurveTo(7.276,-.475,6.515,-1.426,6.227,-2.267);
  arm.lineTo(5.852,-2.267);
  arm.lineTo(5.852,-2.784);
  arm.lineTo(4.981,-2.784);
  arm.quadraticCurveTo(2.733,-3.242,2.667,-6.252);
  arm.lineTo(2.189,-6.252);
  arm.lineTo(2.189,-7.831);
  arm.lineTo(-.617,-7.831);
  arm.closePath();
  geo.courtReach=new T.ExtrudeGeometry(arm,{
    depth:.532,curveSegments:7,bevelThickness:.068,bevelSize:.083,bevelSegments:1
  }).translate(0,0,-.266);
  // One recessed fret per side. Cut the eye out of the same piece so
  // that none of the returning strokes have coincident faces.
  const line=pts=>pts.map(([x,y])=>new T.Vector2(x,y));
  const pattern=new T.Shape(line([
    [.059,39.699],[7.756,39.699],[7.756,40.464],[8.388,40.464],
    [8.388,43.293],[7.239,43.293],[7.239,43.936],[5.842,43.936],
    [5.842,44.599],[4.461,44.599],[4.461,44.361],[5.604,44.361],
    [5.604,43.698],[7.001,43.698],[7.001,43.055],[8.15,43.055],
    [8.15,40.702],[7.756,40.702],[7.756,41.141],[6.807,41.141],
    [6.807,40.464],[7.518,40.464],[7.518,39.937],[.059,39.937]
  ]));
  pattern.holes.push(new T.Path(line([
    [7.045,40.702],[7.045,40.903],[7.518,40.903],[7.518,40.702]
  ])));
  geo.courtFret=new T.ExtrudeGeometry(pattern,{
    depth:.218,bevelSize:.022,bevelThickness:.025,bevelSegments:1
  }).translate(0,0,-.109);
  chongmingCourse(work,'sealStackHead',.818,[
    [2.553,37.36],[2.832,37.504],[2.832,37.772],[2.694,37.893],
    [2.694,38.351],[3.136,38.515],[3.164,38.826],[3.312,38.886],[3.312,39.174]
  ]);
  for(const s of sides){
    put('sealStackHead',p.seal*s,0,p.sealZ,1,1,1,blue,steel,Math.PI/4);
    const {lay}=chongmingBay(work,p.seal*s,p.sealZ,-s*.75*Math.PI);
    for(const a of sides){
      for(const [y,d]of [[37.617,2.821],[38.748,3.134]]){
        lay('rail',0,y,a*d,4.581,.118,.152,brass,gilt);
      }
      lay('stile',a*2.172,38.215,2.646,.247,.978,.237,old,gilt);
      lay('shield',a*2.172,38.174,2.807,.218,.492,.118,brass,gilt);
    }
  }

  for(const s of sides)for(const h of sides){
    const yaw=-s*Math.PI*(h>0?.75:.25);
    const {at,lay}=chongmingBay(work,s*14.172,h*14.172,yaw);
    // Ledger ends enter the wall at depth -10.54. Slender pins go
    // through two broad clamps where a timber is left visible below.
    for(const d of [-6.124,.156]){
      lay('rail',0,40.825,d,17.623,2.252,d<0?1.111:1.83,iron,steel);
      lay('rail',0,40.184,d-.03,17.792,.179,d<0?1.206:1.972,old,gilt);
    }
    for(let i=-3;i<=3;i++){
      const u=i*2.37;
      lay('box',u,40.624,-5.105,.575,1.088,11.886,blue,steel);
      lay('box',u,40.121,-5.118,.597,.195,11.638,black,steel);
      if(i%2===0){
        lay('stile',u,44.294,-6.121,.621,6.399,.661,slate,stone);
        lay('stile',u,44.311,-5.772,.093,6.218,.145,brass,gilt);
      }
    }
    for(const a of sides){
      // In section the carved soffit rises out of two small steps to
      // take the last few metres of the projecting beam.
      const A=at(a*4.427,39.748,-10.294);
      put('courtReach',...A,1,1,1,slate,stone,yaw-Math.PI/2);
      put('courtReach',...A,.934,.939,1.176,iron,steel,yaw-Math.PI/2);
      lay('plate',a*4.427,32.201,-9.631,1.045,.812,2.27,iron,steel);
      lay('plate',a*4.427,32.182,-9.547,1.081,.127,2.309,old,gilt);
      lay('rail',a*4.427,37.347,-5.11,1.02,.254,1.04,brass,gilt);
      for(const v of [2.572,7.614]){
        lay('stile',a*v,44.038,.066,1.043,8.811,1.402,black,steel);
        lay('stile',a*v,44.147,.756,.871,8.244,.284,blue,lacquer);
        for(const y of [40.37,46.746]){
          lay('plate',a*v,y,.517,1.269,.574,1.292,iron,steel);
          // The outer foot carries the returning fret instead of a boss.
          if(y>41||v<7)lay('plate',a*v,y,1.174,.498,.487,.117,brass,gilt,Math.PI/4);
        }
      }
    }
    // The two blue standards land on the lower step, below the
    // articulated light-coloured key pattern on the apron.
    lay('box',0,39.421,0,17.747,.72,2.973,iron,steel);
    lay('rail',0,39.283,1.469,17.839,.227,.276,old,gilt);
    lay('rail',0,39.477,1.496,17.976,.134,.281,ash,stone);
    lay('box',0,43.471,.598,17.46,7.481,.627,black,lacquer);
    for(let i=-4;i<=4;i++){
      const u=i*1.899;
      lay('box',u,43.336,.902,1.853,6.647,.332,i%3===0?blue:iron,steel);
      lay('plate',u,46.322,1.007,.896,.992,.302,black,steel);
      lay('shield',u,46.351,1.147,.28,.609,.121,brass,gilt);
    }
    for(const a of sides){
      put('courtFret',...at(0,0,1.17),1,1,1,ash,stone,yaw+(a<0?Math.PI:0));
      lay('plate',a*4.36,44.479,1.189,.457,.467,.338,light,stone);
      for(const y of [45.315,47.104]){
        lay('rail',a*4.321,y,1.056,8.607,.219,.265,old,gilt);
      }
      for(let j=0;j<3;j++){
        const v=a*(.267+j*.672);
        lay('plate',v,41.144,1.043,.28,.725,.302,black,steel);
        roundBeam(at(v,40.921,1.184),at(v,41.377,1.184),.069,brass,gilt,'pin');
      }
    }
    lay('plate',0,39.837,1.2,.327,.302,.334,light,stone);
  }
}

// Sunlight enters through a real octagonal opening. The two deep ledges
// have continuous mitres, and the gaps between the upper mullions remain
// open to the sky, including in the baked shadow maps.
function chongmingLantern(work){
  const {T,geo,put,mat,sides}=work;
  const {gilt,steel,stoneHall:stone,lacquer}=mat;
  const iron=0x343849,blue=0x4e5869,ash=0x787c85,black=0x28303c;
  const bronze=0x765334,brass=0xbc9557;
  const {width,back,chamfer}=chongmingPlan;
  function outline(a,b=a,cut=Math.SQRT2*a){
    return [[a,cut-a],[cut-b,b],[b-cut,b],[-a,cut-a],[-a,a-cut],
      [b-cut,-b],[cut-b,-b],[a,a-cut]].map(([x,z])=>new T.Vector2(x,z));
  }
  function ring(name,outer,eye,y,h,c,k){
    const face=new T.Shape(outer);
    face.holes.push(new T.Path(outline(eye).reverse()));
    geo[name]=new T.ExtrudeGeometry(face,{depth:h,curveSegments:1,
      bevelEnabled:true,bevelSize:.032,bevelThickness:.033,bevelSegments:1}).rotateX(-Math.PI/2);
    put(name,0,y,0,1,1,1,c,k);
  }
  ring('lanternRoot',outline(width+.51,-back+.51,chamfer+.716),18.646,47.357,1.245,ash,stone);
  ring('lanternLower',outline(19.533),18.312,47.029,.449,iron,steel);
  ring('lanternMouth',outline(18.694),18.257,47.049,.157,brass,gilt);
  ring('lanternSeat',outline(23.319),18.423,48.557,.296,blue,stone);
  ring('lanternDado',outline(22.928),19.163,48.884,1.284,iron,steel);
  ring('lanternChine',outline(19.612),19.047,49.761,.208,bronze,gilt);
  ring('lanternSill',outline(23.176),18.838,50.206,.336,ash,stone);
  ring('lanternCrown',outline(23.102),18.762,57.613,.718,blue,stone);
  ring('lanternLintel',outline(21.915),18.504,57.397,.25,bronze,gilt);
  ring('lanternCornice',outline(23.763),18.026,58.268,.612,iron,steel);
  ring('lanternVerge',outline(19.073),17.828,58.256,.118,brass,gilt);

  const step=Math.PI/4,r=20.885,pitch=2*r*Math.tan(step/2)/8;
  for(let j=0;j<8;j++){
    const a=j*step;
    const {lay}=chongmingBay(work,-r*Math.sin(a),-r*Math.cos(a),a);
    const full=pitch*8;
    for(let i=-4;i<=3;i++){
      const u=i*pitch;
      const primary=i%2===0;
      lay('stile',u,54.074,0,primary?.625:.264,7.256,primary?.92:.607,
        primary?black:blue,lacquer);
      if(primary){
        for(const y of [51.047,57.057]){
          lay('plate',u,y,.081,1.153,.371,1.427,iron,steel);
          lay('plate',u,y,.769,.217,.238,.097,brass,gilt,step);
          lay('plate',u,y+.233,.101,1.08,.158,1.197,bronze,gilt);
        }
        lay('stile',u,54.124,.447,.176,5.661,.166,bronze,gilt);
      }
      for(const s of sides){
        const m=u+pitch*(.5+.137*s);
        lay('stile',m,54.124,-.343,.111,7.26,.249,ash,stone);
        for(const t of sides){
          lay('stile',m+s*.19,54.095+t*1.896,-.146,.106,1.427,.282,iron,steel,step*.373*s*t);
        }
      }
      if(j%2===0&&primary){
        // Pendants under the gallery can be seen edge-on through the opening.
        for(const s of sides)lay('stile',u+s*.295,46.741,.203,.291,1.516,.484,iron,steel);
        lay('plate',u,46.143,.252,1.307,.449,.746,blue,steel);
        lay('plate',u,46.024,.286,1.327,.097,.776,brass,gilt);
        lay('shield',u,45.886,.237,.493,.754,.518,bronze,gilt);
      }
    }
    for(const t of sides)for(const y of [1.276,2.547]){
      lay('rail',0,54.061+t*y,-.165,full+.036,.147,.353,iron,steel);
    }
    lay('rail',0,54.043,-.092,full+.065,.166,.475,brass,gilt);
  }
}
