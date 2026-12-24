// The return is outside the painted frame. It follows the skew of the
// observation box all the way to the ground, with a walk below the seats.
function yanwuReturn(work){
  const {put,mat,sides,box}=work;
  const {PI}=Math;
  const {x,z,y,yaw,west}=yanwuPlan.lodge;
  const {track}=yanwuPlan;
  const {lay,at}=courtBay(work,x,z,yaw);
  const mid=(west+4.38)*.5;
  const stone=mat.stoneHall,wood=mat.lacquer,brass=0xb98243;
  const buff=0xbe936f,cream=0xe6cfab,ash=0x926b50;
  const dark=0x51271f,umber=0x693222,cinnabar=0x97442b,blue=0x315557;
  const ends=[-27.747,4.459],span=ends[1]-ends[0],along=(ends[0]+ends[1])*.5;
  const step=2.443;
  lay('box',along,.5*(step+track),3.893,span,step-track+.025,8.514,buff,mat.curb);
  for(const [h,t,v,c] of [[track+.222,.42,.558,ash],[track+.59,.371,.457,buff],
    [1.341,.235,.434,ash],[1.807,.721,.371,blue],[2.233,.169,.488,buff],[2.376,.154,.603,cream]]){
    lay('box',along,h,-.358,span+.036,t,v,c,stone);
  }
  // The east bay now belongs to the return stair. The old third bay
  // used to run through the stair and out across the avenue.
  for(const [i,[start,end]] of [[-27.72,-6.018],[-6.018,ends[1]]].entries()){
    const n=i?3:6,w=end-start,u=(start+end)*.5;
    const h=i?14.778:9.489;
    // Load-bearing back wall is set behind the forward colonnade.
    lay('box',u,(h+step)*.5,5.327,w,h-step,5.376,0xbc8e67,mat.curb);
    for(const level of [5.824,9.409]){
      lay('box',u,level,3.911,w+.012,.279,8.328,dark,wood);
      lay('rail',u,level-.243,-.141,w,.236,.195,cinnabar,wood);
      lay('box',u,level-.172,-.207,w,.043,.115,brass,mat.gilt);
      if(level===5.824){
        const [px,,pz]=at(u,level,.123);
        yanwuParapet(work,px,pz,yaw,w-.264,level+.134);
      }
    }
    for(let j=0;j<=n;j++){
      const left=start+.233+(w-.466)*j/n;
      for(const d of [.664,7.836]){
        lay('stile',left,(step+h)*.5,d,.391,h-step+.07,.432,umber,wood);
        lay('plate',left,step+.231,d,.578,.511,.642,ash,stone);
        for(const level of [5.257,8.896]){
          lay('plate',left,level,d,.513,.291,.663,cinnabar,wood);
          lay('plate',left,level+.217,d-.163,.966,.212,.843,dark,wood);
          lay('box',left,level+.053,d-.119,.529,.083,.977,brass,mat.gilt);
        }
      }
      lay('stile',left,.581,-.479,.395,3.738,.426,ash,stone);
      if(j===n)continue;
      const run=(w-.466)/n,c=left+run*.5;
      for(const f of [step,5.917]){
        lay('plate',c,f+1.492,2.597,run-.364,2.853,.164,0x542a23,wood);
        lay('rail',c,f+.441,2.469,run-.262,.162,.178,cinnabar,wood);
        lay('rail',c,f+2.691,2.462,run-.262,.182,.205,cinnabar,wood);
        for(const t of sides){
          const a=c+t*run*.222;
          lay('plate',a,f+1.559,2.503,run*.394,1.975,.122,
            f===step?0x7d3825:0xb89062,f===step?wood:mat.window);
          for(let k=-2;k<=2;k++)lay('box',a+k*run*.076,f+1.596,2.421,.027,2.11,.066,umber,wood);
          lay('box',a,f+1.584,2.417,run*.391,.053,.077,umber,wood);
        }
      }
      lay('plate',c,.415,-.387,run-.752,1.633,.131,ash,stone);
      lay('plate',c,.418,-.451,run-.895,1.485,.092,0xc3a17b,mat.plaster);
      lay('shield',c,1.786,-.552,.431,.462,.142,brass,mat.gilt);
    }
    if(i===1)continue;
    const [a,,b]=at(u,0,3.932);
    yanwuHip(work,a,10.05,b,w+1.185,9.703,1.827,true,yaw);
    lay('box',u,10.524,3.914,w-.872,2.278,5.661,0x9a5837,wood);
    for(const d of sides){
      const offset=3.914+2.788*d;
      lay('rail',u,11.136,offset,w-.484,.642,.286,dark,wood);
      for(let j=0;j<4*n;j++)lay('box',start+(j+.5)*w/(4*n),11.071,offset,.107,.991,.439,cinnabar,wood);
    }
    yanwuHip(work,a,12.075,b,w+.532,7.726,2.039,true,yaw);
  }
  // The slot below the gong box has a timber grille at the back, so
  // sky can be seen through both flanks of the upper loggia.
  for(const f of [9.557,12.165]){
    lay('plate',mid,f,3.31,10.922,.324,7.97,umber,wood);
    lay('rail',mid,f-.154,-.378,11.312,.247,.479,dark,wood);
    lay('rail',mid,f-.208,-.641,11.191,.046,.078,brass,mat.gilt);
    for(const j of [-3,-2,-1,0,1,2,3]){
      const u=mid+1.528*j;
      lay('pole',u,f+1.683,.107,.258,3.398,.258,cinnabar,wood);
      lay('plate',u,f+.224,.107,.363,.41,.42,buff,stone);
      lay('plate',u,f+2.456,.107,.475,.197,.648,dark,wood);
      if(f>10)for(const v of sides)lay('box',u+v*.193,14.912,.148,.165,.183,1.361,umber,wood);
    }
    const [px,,pz]=at(mid,f,-.229);
    yanwuParapet(work,px,pz,yaw,10.202,f+.152);
    for(let j=-15;j<=15;j++){
      const u=mid+j*.321;
      lay('stile',u,f+1.374,2.533,.139,2.535,.166,dark,wood);
      if(j%3===0)lay('plate',u,f+1.711,2.461,.393,.539,.106,brass,mat.gilt);
    }
  }
  for(const [h,w,d,t,c,k] of [[15.007,10.322,7.223,.341,dark,wood],
    [15.247,10.713,7.445,.164,brass,mat.gilt],[15.509,10.889,7.884,.373,umber,wood],
    [y+5.131,11.623,8.177,.456,dark,wood]]){
    lay('plate',mid,h,3.116,w,t,d,c,k);
  }
  const [capX,,capZ]=at(mid,0,2.052);
  yanwuHip(work,capX,y+5.813,capZ,12.453,8.281,2.528,true,yaw);
  lay('box',mid,y+6.382,2.362,8.971,1.899,5.787,cinnabar,wood);
  for(const s of sides)lay('box',mid,y+6.996,2.362+2.881*s,9.29,.463,.416,umber,wood);
  yanwuHip(work,capX,y+7.809,capZ,11.169,7.674,2.531,true,yaw);
  // Close the two returns to the streets while leaving clearance below
  // the south stair and around the end of the western arcade.
  for(const [a,b,x,w]of [[31.91,36.809,-20.785,3.344],[31.865,46.986,21.387,1.503]]){
    const c=(a+b)*.5,d=b-a,h=8.275;
    box(x,(track+h)*.5,c,w,h-track+.041,d,0xbd9678,mat.curb);
    box(x,h,c,w+.351,.286,d+.136,umber,wood);
    const n=Math.ceil(d/4.065);
    for(let i=0;i<n;i++){
      const v=a+d*(i+.5)/n;
      for(const s of sides){
        box(x+s*w*.5,4.016,v,.315,7.886,.459,cream,stone);
        put('plate',x+s*w*.5,7.893,v,.681,.623,.796,cinnabar,wood);
      }
    }
    yanwuHip(work,x,h+.328,c,d+.986,w+.908,1.281,true,-PI*.5);
  }
}
