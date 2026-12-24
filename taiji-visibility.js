// The foreground pavement and the load-bearing walls span tens of metres.
// A cell at the edge of the screen cannot reliably cover them. Test the
// four limiting rays through an inset rectangle on each solid face instead.
function taijiSightlines(T,scene){
  const mask=roomOccupancy(T,scene,'horizon',271);
  const p=taijiPlan,c=taijiCourt;
  let eye,below,clip;
  function slab({min:a,max:b},y,half,back,front){
    const dy=y-eye.y;
    if(dy>0?a.y<=y:b.y>=y)return false;
    const near=dy/(dy>0?a.y-eye.y:b.y-eye.y);
    const far=dy/(dy>0?b.y-eye.y:a.y-eye.y);
    return eye.x+(a.x-eye.x)*(a.x<eye.x?near:far)>-half&&
      eye.x+(b.x-eye.x)*(b.x>eye.x?near:far)<half&&
      eye.z+(a.z-eye.z)*(a.z<eye.z?near:far)>back&&
      eye.z+(b.z-eye.z)*(b.z>eye.z?near:far)<front;
  }
  function panel({min:a,max:b},z,half,low,high){
    const dz=z-eye.z;
    if(dz>0?a.z<=z:b.z>=z)return false;
    const near=dz/(dz>0?a.z-eye.z:b.z-eye.z);
    const far=dz/(dz>0?b.z-eye.z:a.z-eye.z);
    return eye.x+(a.x-eye.x)*(a.x<eye.x?near:far)>-half&&
      eye.x+(b.x-eye.x)*(b.x>eye.x?near:far)<half&&
      eye.y+(a.y-eye.y)*(a.y<eye.y?near:far)>low&&
      eye.y+(b.y-eye.y)*(b.y>eye.y?near:far)<high;
  }
  function covered(box){
    if(box.max.y<clip-.017)return true;
    if(below||eye.y>.69&&box.max.y<-.041){
      // taijiFloor has two different widths at the jamb. Test each
      // continuous area, leaving the entire joint clear at the stair.
      if(slab(box,-.041,p.edge.side-.08,p.back,p.apron-.234)||
          slab(box,-.041,29.12,p.back,p.edge.face-.074))return true;
      // The sloping stone bed reaches this height behind the first nose.
      if(below&&eye.z>p.apron+.53&&panel(box,p.apron+.067,c.half-.07,c.level-.319,-.31))return true;
    }
    // The roof lantern is left open. Only the solid rectangles of the
    // southern high floor, the storey above it and the porch are used.
    if(Math.abs(eye.y-32.89)>.69&&slab(box,32.89,40.31,-25.09,42.09))return true;
    if(Math.abs(eye.y-23.61)>.69&&slab(box,23.61,33.62,p.lantern.edge+.08,42.31))return true;
    if(Math.abs(eye.z-p.porch)>.54&&panel(box,p.porch,40.29,15.14,21.38))return true;
    if(Math.abs(eye.z-39.8)>.69&&panel(box,39.8,37.16,23.95,32.97))return true;
    // A ray above the outer course and below the ridge must pierce the
    // south pitch. Stay clear of the hips, ridge seam and upturned ends.
    if(eye.z>61.83&&eye.y>20.72&&box.max.z<50.35&&
        panel(box,60.97,33.12,20.72,Infinity)&&panel(box,50.35,33.12,-Infinity,24.78))return true;
    if(Math.abs(eye.y-15.15)>.69&&slab(box,15.15,13.07,p.rows[4]+.05,p.porch-.06))return true;
    if(eye.z> -30.7&&panel(box,-31.27,34.02,-10.65,32.21))return true;
    return false;
  }
  roomSightlines(T,scene,{
    refresh(camera){
      eye=camera.position;
      below=eye.y<-.69;
      clip=eye.y<c.water?c.water:-Infinity;
      mask.refresh(camera,clip);
    },
    hidden(bounds){
      return covered(bounds)||mask.hidden(bounds);
    }
  });
}
