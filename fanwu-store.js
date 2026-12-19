// All the ledges of the store stand on the same axis. The lathe follows
// a *closed* section so the inner face can be seen from the aisle below.
function fanwuBand(work,name,profile,colour,finish,n=96){
  work.turned(name,[...profile,profile[0]],n);
  work.put(name,0,0,0,1,1,1,colour,finish);
}

function fanwuStore(work){
  const {T,geo,put,mat,turned,sides,roundBeam}=work;
  const {PI,sin,cos,tan}=Math,arc=PI/8;
  const cinnabar=0x823d2e,rose=0x502627,night=0x2a2121,walnut=0x583727;
  const teal=0x265750,ash=0x5d6260,bronze=0x705039,brass=0xb5844d,gold=0xdcb271;
  const ring=(...args)=>fanwuBand(work,...args);
  const rad=fanwuPlan.core;
  ring('fwDrumPlinth',[[.94,.006],[rad-.074,.006],[rad,.041],[rad,.101],
    [rad-.072,.141],[rad-.19,.153],[rad-.202,.227],[rad-.29,.291],[.94,.291]],0x827973,mat.stoneHall);
  ring('fwVaultSkirt',[[3.79,.26],[4.384,.26],[4.417,.315],[4.424,.399],[4.366,.447],
    [4.322,.45],[4.299,.782],[4.407,.817],[4.434,.879],[4.377,.948],[3.79,.948]],teal,mat.jadePaint);
  ring('fwVaultBrass',[[4.227,.419],[4.393,.428],[4.39,.469],[4.218,.47]],bronze,mat.gilt);
  ring('fwVaultFoot',[[4,.887],[4.439,.876],[4.441,.923],[4.364,.988],[4.228,1.03],[3.86,1.042]],brass,mat.gilt);
  put('drum',0,3.01,0,7.493,5.905,7.493,night,mat.blackwood);
  ring('fwVaultHead',[[3.612,4.623],[3.942,4.623],[4.033,4.657],[4.076,4.741],
    [4.297,4.832],[4.317,4.949],[4.224,4.993],[4.14,4.997],[4.14,6.257],[3.619,6.257]],walnut,mat.blackwood);
  ring('fwVaultThread',[[4.118,4.932],[4.33,4.918],[4.346,4.968],[4.301,5.004],[4.117,5.003]],brass,mat.gilt);
  turned('fwFlute',[[.223,.86],[.229,1.072],[.172,1.193],[.166,1.358],
    [.133,1.418],[.124,4.298],[.158,4.394],[.163,4.548],[.204,4.642],[.202,4.818]],16);
  geo.fwShieldRing=new T.TorusGeometry(.362,.032,7,36);
  geo.fwWheel=new T.TorusGeometry(.242,.027,7,32);
  // Store doors sit behind the piers. The alternating shallow/deep sockets
  // of each pier carry the lower drum; the shadow gaps stay open at the top.
  const w=2*3.808*tan(arc/2);
  for(let i=0;i<16;i++){
    const a=arc*i,s=sin(a),c=cos(a),k=a+arc/2;
    const {lay,at}=courtBay(work,s*3.813,c*3.813,a);
    const x=3.915*sin(k),z=3.915*cos(k);
    put('fwFlute',x,0,z,1,1,1,i%4?0x70432e:0x894c30,mat.lacquer,k);
    for(const y of [1.211,4.43]){
      put('pole',x,y,z,.373,.127,.373,bronze,mat.steel,k);
      for(const t of sides)put('pole',x,y+t*.076,z,.35,.031,.35,brass,mat.gilt,k);
    }
    // A brass-faced stop under each overhanging roundel.
    put('plate',x,4.728,z,.347,.362,.531,rose,mat.lacquer,k);
    put('plate',4.153*sin(k),4.799,4.153*cos(k),.267,.113,.166,brass,mat.gilt,k);
    lay('box',0,2.808,-.112,w+.012,3.905,.221,i%4?rose:walnut,mat.blackwood);
    for(const t of sides){
      const u=t*w*.241;
      lay('plate',u,2.868,-.005,w*.467,3.467,.099,i%2?0x69342a:0x77372d,mat.lacquer);
      lay('plate',u,2.82,.042,w*.313,3.083,.039,0x422329,mat.blackwood);
      lay('plate',u,2.823,.069,w*.286,3.032,.021,i%3?0x582a22:0x512325,mat.lacquer);
      for(const l of sides){
        lay('stile',u+l*w*.168,2.814,.072,.027,3.178,.038,bronze,mat.gilt);
        lay('rail',u,2.814+1.594*l,.07,w*.341,.034,.034,brass,mat.gilt);
        lay('shield',u,2.814+1.31*l,.121,.077,.211,.052,bronze,mat.gilt);
      }
      lay('stile',u,2.829,.098,.029,2.42,.024,brass,mat.gilt);
      if(i%4===2)continue;
      lay('plate',t*.121,2.115,.121,.17,.246,.048,brass,mat.gilt);
      lay('bead',t*.125,2.167,.155,.053,.059,.098,gold,mat.gilt);
      lay('fwWheel',t*.125,2.103,.186,.266,.293,.34,0x966137,mat.gilt);
    }
    for(const [h,b,d,C,K]of [[1.08,.131,.206,rose,mat.lacquer],[1.174,.036,.22,brass,mat.gilt],
      [4.49,.176,.186,cinnabar,mat.lacquer],[4.381,.021,.189,brass,mat.gilt]]){
      lay('rail',0,h,.055,w-.083,b,d,C,K);
    }
    lay('stile',0,2.782,.082,.066,3.181,.122,bronze,mat.steel);
    lay('box',0,5.551,.334,1.623,1.113,.141,rose,mat.lacquer);
    lay('plate',0,5.553,.406,1.396,.891,.07,ash,mat.plaster);
    for(const side of sides){
      lay('stile',.73*side,5.562,.457,.089,1.051,.075,night,mat.lacquer);
      lay('rail',0,5.554+side*.49,.452,1.494,.095,.089,walnut,mat.lacquer);
      lay('box',side*.513,5.551,.473,.04,.872,.05,rose,mat.lacquer);
    }
    lay('fwShieldRing',0,5.547,.465,1.156,.982,.83,walnut,mat.lacquer);
    lay('fwWheel',0,5.547,.476,1.224,1.039,.793,bronze,mat.gilt);
    lay('rail',0,5.547,.503,.988,.061,.056,night,mat.lacquer);
    lay('stile',0,5.547,.509,.084,.78,.059,night,mat.lacquer);
    lay('plate',0,5.547,.529,.157,.157,.065,brass,mat.gilt,PI/4);
    // Low keeper under the upper set of guide wheels.
    for(const l of sides){
      roundBeam(at(.048*l,5.602,.501),at(.218*l,5.713,.498),.018,walnut,mat.steel);
      roundBeam(at(.05*l,5.501,.501),at(.206*l,5.38,.498),.018,walnut,mat.steel);
    }
  }
}
