// A north-up sketch of the current storey. Repaint the local streets
// and solids only when the visitor leaves the cached neighbourhood.
function createCityChart(canvas,camera,getWorld,walks){
  const ctx=canvas.getContext('2d'),r=canvas.width*.5;
  const tile=document.createElement('canvas'),size=Math.round(1.48*r);
  tile.width=tile.height=2*size;
  const pen=tile.getContext('2d');
  const {abs,max,min,hypot,PI}=Math;
  const spots=walks.map(({goal,area,place})=>{
    const {name,href,point:[x,z,y]}=goal;
    return {x,z,y,name,href,area,place,door:area&&goal.note==='进门'};
  });
  let anchor,drawn;
  function paint(world,pos,level,room){
    const site=citySites.byId.get(room);
    let span=site?min(62,max(20,(site.right-site.left)*.62)):134;
    if(!site){
      // Show local passages around a shopfront. Hysteresis keeps the
      // chart steady while crossing the threshold to a broader street.
      const reach=anchor?.span===48?44:31;
      if(level< -1||spots.some(p=>!p.place&&abs(p.y-level)<4&&hypot(p.x-pos.x,p.z-pos.z)<reach))span=48;
    }
    const scale=r/span,x=pos.x,z=pos.z,margin=size/scale;
    anchor={x,z,level,span,room,scale};
    pen.setTransform(scale,0,0,scale,size-x*scale,size-z*scale);
    pen.fillStyle='#0e202c';
    pen.fillRect(x-margin-1,z-margin-1,2*margin+2,2*margin+2);
    const visible=(u,v,a,b)=>min(u,a)<=x+margin&&max(u,a)>=x-margin&&
      min(v,b)<=z+margin&&max(v,b)>=z-margin;
    if(level> -1&&level<(room?4.5:18)){
      pen.fillStyle='#20516a';
      for(const [u,v,a,b] of outerCity.water){
        if(!visible(u,v,a,b))continue;
        pen.beginPath();pen.roundRect(u,v,a-u,b-v,min(16,(b-v)*.22,(a-u)*.22));pen.fill();
      }
      pen.lineCap='round';
      for(const s of outerCity.segments){
        if(!visible(s.x,s.z,s.x+s.dx,s.z+s.dz))continue;
        pen.strokeStyle=s.walk?'#61524a':'#41403e';
        pen.lineWidth=max(4/scale,s.width);
        pen.beginPath();pen.moveTo(s.x,s.z);pen.lineTo(s.x+s.dx,s.z+s.dz);pen.stroke();
      }
      pen.strokeStyle='#96816a';pen.lineWidth=1.8/scale;
      for(const [u,v,a,b,width] of outerCity.bridges){
        if(!visible(u,v,a,b))continue;
        const w=width*.5;
        pen.strokeRect(u===a?u-w:u,v===b?v-w:v,u===a?width:a-u,v===b?width:b-v);
      }
    }
    if(span<=65){
      const bySite=new Map();
      world.floor.outlines(x,z,level,margin,(lot,u,v,w,d,c,s)=>{
        let path=bySite.get(lot);
        if(!path)bySite.set(lot,path=new Path2D());
        const a=w*c,b=w*s,h=d*c,k=d*s;
        path.moveTo(u-a+k,v-b-h);path.lineTo(u+a+k,v+b-h);
        path.lineTo(u+a-k,v+b+h);path.lineTo(u-a-k,v-b+h);path.closePath();
      });
      pen.fillStyle='#40515a';
      for(const [lot,path] of bySite){
        pen.save();
        if(lot){
          pen.beginPath();
          const frame=()=>pen.rect(lot.x+lot.left,lot.z+lot.back,lot.right-lot.left,lot.front-lot.back);
          frame();pen.clip();
          // Slice the same openings as the depth and foot tests at
          // waist height, including the ramp under the western quay.
          const h=level-lot.y+.86;
          for(const [u,y,v,U,Y,V,slope=0] of lot.cuts){
            let start=v,end=V;
            if(slope){
              const lo=(h-Y)/slope,hi=(h-y)/slope;
              start=max(v,v+min(lo,hi));end=min(V,v+max(lo,hi));
            }else if(h<=y||h>=Y)continue;
            if(end<=start)continue;
            pen.beginPath();frame();pen.rect(lot.x+u,lot.z+start,U-u,end-start);
            pen.clip('evenodd');
          }
        }
        pen.fill(path);pen.restore();
      }
    }
    // Underground streets and upper switchbacks share horizontal
    // coordinates with other paths. Keep only the local altitude band.
    pen.lineCap='round';pen.lineJoin='round';
    const flat=new Path2D(),stairs=new Path2D(),through=new Path2D();
    for(const {a,b,road} of world.network.edges){
      if(!visible(a.x,a.z,b.x,b.z)||level>max(a.y,b.y)+3.8||level<min(a.y,b.y)-3.8)continue;
      const up=abs(a.y-b.y)>.48&&abs(a.y-b.y)>hypot(a.x-b.x,a.z-b.z)*.1;
      const path=up?stairs:road?through:flat;
      path.moveTo(a.x,a.z);path.lineTo(b.x,b.z);
    }
    pen.lineWidth=3.3/scale;pen.strokeStyle='#c8a575';pen.stroke(through);
    pen.lineWidth=span>=100?2.6/scale:4.6/scale;pen.strokeStyle='#ab9275';pen.stroke(flat);
    pen.lineWidth=7/scale;pen.strokeStyle='#d6b487';pen.lineCap='butt';
    pen.setLineDash([2.7/scale,2.4/scale]);pen.stroke(stairs);pen.setLineDash([]);
  }
  function dot(x,y,radius,color,door){
    ctx.beginPath();
    if(door){
      ctx.moveTo(x,y-radius);ctx.lineTo(x+radius,y);ctx.lineTo(x,y+radius);ctx.lineTo(x-radius,y);ctx.closePath();
    }else ctx.arc(x,y,radius,0,2*PI);
    ctx.strokeStyle='#0a1a26';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle=color;ctx.fill();
  }
  function guide(trip,pos,scale){
    if(!trip?.route.length)return;
    let turn;
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(0,0);
    for(let i=trip.segment;i<trip.route.length;i++){
      const p=trip.route[i];
      const x=(p.x-pos.x)*scale,y=(p.z-pos.z)*scale;
      ctx.lineTo(x,y);
      if(hypot(x,y)>r*1.25||abs(p.y+1.72-pos.y)>6)break;
      if(!turn&&hypot(x,y)>35&&i+1<trip.route.length){
        const a=trip.route[i-1],b=trip.route[i+1];
        const dot=(p.x-a.x)*(b.x-p.x)+(p.z-a.z)*(b.z-p.z);
        if(dot<(p.d-a.d)*(b.d-p.d)*.8)turn={x,y};
      }
    }
    ctx.lineWidth=12;ctx.strokeStyle='#42311d';ctx.stroke();
    ctx.lineWidth=7;ctx.strokeStyle='#ffce6d';ctx.stroke();
    if(turn)dot(turn.x,turn.y,7,'#ffe7ac');
  }
  return function draw(current,trip){
    if(canvas.hidden)return;
    const pos=camera.position,angle=camera.rotation.y,world=getWorld();
    const room=citySites.roomAt(pos),level=world.stance(pos)?.y??pos.y-1.72;
    if(!anchor||anchor.room!==room||abs(anchor.level-level)>.83||
       hypot(pos.x-anchor.x,pos.z-anchor.z)>.4*anchor.span)paint(world,pos,level,room);
    const {scale,span}=anchor;
    const target=trip?.goal;
    if(drawn?.anchor===anchor&&drawn.angle===angle&&drawn.goal===target&&drawn.route===trip?.route&&
        drawn.x===pos.x&&drawn.z===pos.z)return;
    drawn={anchor,angle,goal:target,route:trip?.route,x:pos.x,z:pos.z};
    ctx.setTransform(1,0,0,1,r,r);
    ctx.drawImage(tile,(anchor.x-pos.x)*scale-size,(anchor.z-pos.z)*scale-size);
    guide(trip,pos,scale);
    const names=[];
    for(const p of spots){
      const goal=target?.href===p.href;
      if(abs(p.y-level)>4||!goal&&(target||p.place?.id==='core'))continue;
      const x=(p.x-pos.x)*scale,y=(p.z-pos.z)*scale,d=hypot(x,y);
      if(d>r-9||d<24)continue;
      if(!goal&&!p.door){
        if(room&&p.area!==room)continue;
        if(!room&&(span>65?!p.place:p.place?.id===current.id))continue;
      }
      const text=p.door&&p.area===room&&!goal?'出口':p.name;
      const priority=goal?0:p.door?1:p.place?.id===current.id?2:3;
      names.push({x,y,d,text,priority,door:p.door,goal});
    }
    names.sort((a,b)=>a.priority-b.priority||a.d-b.d);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.font='600 31px "Microsoft YaHei",sans-serif';
    const placed=[],points=[];
    for(const {x,y,text,door,goal} of names){
      if(points.length>=6)break;
      if(points.some(p=>hypot(x-p.x,y-p.y)<26)||
        placed.some(p=>abs(p.x-x)<p.w+9&&abs(p.y-y)<25))continue;
      dot(x,y,goal?11:door?9:5,goal||door?'#ffcf78':'#e5c398',door);
      points.push({x,y});
      if(placed.length>=2||text.length>5)continue;
      const w=ctx.measureText(text).width*.5;
      for(const dy of [y<0?-28:28,y<0?28:-28]){
        const b=y+dy;
        if(abs(b)>r-25||b< -104)continue;
        const bound=Math.sqrt((r-8)**2-(abs(b)+16)**2)-w;
        if(bound<0||abs(x)>bound+28)continue;
        const a=min(bound,max(-bound,x));
        if(abs(a)<w+25&&abs(b)<46||placed.some(p=>abs(p.x-a)<p.w+w+10&&abs(p.y-b)<40)||
          points.some(p=>abs(p.x-a)<w+9&&abs(p.y-b)<25))continue;
        ctx.strokeStyle='#081925';ctx.lineWidth=7;ctx.strokeText(text,a,b);
        ctx.fillStyle=door||goal?'#ffe0a2':'#fff0d6';ctx.fillText(text,a,b);
        placed.push({x:a,y:b,w});break;
      }
    }
    ctx.fillStyle='#faddaa';ctx.strokeStyle='#091823';ctx.lineWidth=6;
    ctx.strokeText('北',0,23-r);ctx.fillText('北',0,23-r);
    ctx.rotate(-angle);
    const arc=2*Math.atan(Math.tan(camera.fov*PI/360)*camera.aspect);
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,66,-PI/2-arc/2,-PI/2+arc/2);
    ctx.fillStyle='#8bffff32';ctx.fill();
    ctx.lineWidth=5;ctx.fillStyle='#9cfcff';
    ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(-15,16);ctx.lineTo(0,10);ctx.lineTo(15,16);
    ctx.closePath();ctx.stroke();ctx.fill();
  };
}
