// Offline visual check. Run separately from the route tests, on a GPU.
// --all covers all reference views. --out=DIR saves full-frame pairs and 50% overlays.
// --discrete uses the GPU launcher's first-use quality and Edge preference.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const args=process.argv.slice(2);
const portable=args.includes('--portable'),all=args.includes('--all'),discrete=args.includes('--discrete');
const out=args.find(s=>s.startsWith('--out='))?.slice(6);
const root=path.resolve(__dirname,'..');
const width=2560,height=1440;
const streets=all?['city','city/core','city/south','city/willows']:['city'];
const details=all?['terrace','city/honglu/tally','pavilion','guishi','omen/crest','taiji/seat']:['terrace'];

// Read inside the animation callback while the drawing buffer is still valid.
// A street can draw only indexed instances. Fence polls draw nothing at all.
function capture(){
  const gl=WebGL2RenderingContext.prototype,raf=window.requestAnimationFrame;
  let draws=0,armed=false,mark=-1,last=0;
  const frames=[];
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
    const draw=gl[name];
    gl[name]=function(...args){draws++;return draw.apply(this,args)};
  }
  window.arm=x=>{frames.length=0;mark=x;armed=false};
  window.settled=()=>draws&&performance.now()-last>650&&document.getElementById('status').hidden;
  addEventListener('pointermove',e=>{
    if(e.buttons===1&&e.clientX===mark){armed=true;mark=-1}
  },true);
  window.requestAnimationFrame=cb=>raf.call(window,t=>{
    const before=draws;
    cb(t);
    if(draws===before)return;
    last=performance.now();
    if(!armed||!document.getElementById('status').hidden)return;
    const src=document.querySelector('canvas'),image=document.createElement('canvas');
    image.width=innerWidth;image.height=innerHeight;
    image.getContext('2d',{willReadFrequently:true,alpha:false}).drawImage(src,0,0,innerWidth,innerHeight);
    frames.push({image,w:src.width,h:src.height,t});
    if(frames.length===5)armed=false;
  });
  window.result=save=>{
    armed=false;
    if(frames.length<2)throw Error('Missing live frame or rest frame at '+location.hash);
    const pixels=frame=>frame.image.getContext('2d').getImageData(0,0,innerWidth,innerHeight).data;
    function diff(a,b){
      let abs=0,signed=0,hot=0;
      for(let i=0;i<a.length;i+=4){
        const x=(a[i]+2*a[i+1]+a[i+2]-b[i]-2*b[i+1]-b[i+2])/4;
        abs+=Math.abs(x);signed+=x;if(Math.abs(x)>12)hot++;
      }
      return [abs,signed,100*hot].map(v=>+(v/(a.length/4)).toFixed(3));
    }
    const first=frames[0],end=frames.at(-1),a=pixels(first),b=pixels(end);
    const steps=[],hotspots=[],timing=[],shots={};
    let previous=a;
    for(const frame of frames.slice(1)){
      const current=frame===end?b:pixels(frame);
      const [d,,hot]=diff(current,previous);
      steps.push(d);hotspots.push(hot);timing.push(Math.round(frame.t-first.t));
      previous=current;
    }
    let changed=0,peak=0;
    for(let i=0;i<a.length;i+=4){
      const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
      if(delta){changed++;peak=Math.max(peak,delta)}
    }
    if(save){
      const jpg=c=>c.toDataURL('image/jpeg',.97).split(',')[1];
      shots.motion=jpg(first.image);shots.still=jpg(end.image);
      const ctx=end.image.getContext('2d');
      ctx.globalAlpha=.5;ctx.drawImage(first.image,0,0);shots.over=jpg(end.image);
    }
    const context=document.querySelector('canvas').getContext('webgl2');
    const capture=[first.w,first.h,end.w,end.h,frames.length];
    frames.length=0;
    return {capture,level:diff(a,b),steps,hotspots,timing,changed,peak,shots,
      gl:context.getError(),lost:context.isContextLost(),pose:location.hash,quality:document.querySelector('#quality').value};
  };
}

async function inspect(page,url){
  const failures=[],results=[];
  page.setDefaultTimeout(65000);
  page.on('pageerror',e=>failures.push(e.message));
  page.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-400))});
  page.on('request',r=>{
    if(!r.url().startsWith('file:')&&!/^(blob|data):/.test(r.url()))failures.push(r.url().slice(0,100));
  });
  await page.addInitScript(capture);
  const ready=async()=>{
    await page.waitForFunction(()=>window.settled?.()||document.querySelector('#status button'));
    assert.deepEqual(failures,[]);
    assert(await page.locator('#status').isHidden(),await page.locator('#status').textContent());
  };
  for(const quality of discrete?['fixed']:['fine','fixed','light']){
    // Reloading after a real settings change checks preference persistence.
    if(results.length){
      await page.keyboard.press('h');await page.locator('#help').click();
      await page.selectOption('#quality',quality);await page.keyboard.press('Escape');
      await ready();await page.reload();
    }else await page.goto(url+(discrete?'?defaultQuality=fixed':'')+'#'+details[0]);
    await ready();
    assert.equal(await page.locator('#quality').inputValue(),quality);
    if(!results.length){
      await page.locator('#help').click();
      console.log(await page.locator('#adapter').textContent()||'Renderer information unavailable');
      await page.keyboard.press('Escape');await ready();
    }
    await page.keyboard.press('h');
    for(const site of [...details,...streets]){
      await page.evaluate(async k=>{
        if(location.hash!=='#'+k)location.hash=k;
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      },site);
      await ready();
      const x=Math.round(width*.47),y=height/2;
      const target=await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.tagName,[x,y]);
      assert.equal(target,'CANVAS');
      await page.evaluate(x=>arm(x),x);
      await page.mouse.move(x,y);await page.mouse.down();
      await page.mouse.move(x+48,y+12,{steps:5});await page.mouse.move(x,y,{steps:8});
      await page.mouse.up();await ready();
      const {shots,...r}=await page.evaluate(save=>result(save),!!out);
      const key=site.replaceAll('/','-')+'-'+quality;
      assert.equal(r.pose,'#'+site);assert.equal(r.quality,quality);
      assert(!r.gl&&!r.lost,key+' context');
      if(quality==='fixed')assert.deepEqual(r.capture.slice(0,4),[width,height,width,height],key);
      if(quality==='fixed'&&streets.includes(site)){
        // On some drivers even two stationary redraws differ by a few
        // low bits. Bound the affected area and the largest channel change.
        console.log(key,'changed pixels',r.changed,'peak RGB delta',r.peak);
        assert(r.changed<width*height/10000&&r.peak<=4,key+' changed after release');
      }else{
        assert.equal(r.steps.length,4,key+' incomplete refinement');
        // A single jump to the final image or a flash before it is ready
        // fails even when the two endpoints happen to be close.
        assert(Math.max(...r.steps)<Math.max(1.5,r.level[0]*.8),key+' abrupt transition '+r.steps);
      }
      console.log(key,r.capture.join('/'),'end',r.level[0],'steps',r.steps.join('/'));
      results.push({key,...r});
      if(out)for(const [label,b64] of Object.entries(shots))
        fs.writeFileSync(path.join(out,key+'-'+label+'.jpg'),Buffer.from(b64,'base64'),{flag:'wx'});
    }
  }
  if(out)fs.writeFileSync(path.join(out,'capture.json'),JSON.stringify(results,null,2),{flag:'wx'});
  assert.deepEqual(failures,[]);
  console.log(results.length,'offline drag and release pairs passed');
}
async function run(){
  if(out)fs.mkdirSync(out);
  const folder=portable?fs.mkdtempSync(path.join(os.tmpdir(),'changan-motion-')):root;
  const entry=path.join(folder,portable?'长安城-全城漫游.html':'index.html');
  let browser;
  try{
    if(portable)fs.copyFileSync(path.join(root,path.basename(entry)),entry);
    const flags=['--mute-audio'];
    if(discrete)flags.push('--force_high_performance_gpu');
    browser=await chromium.launch({channel:process.env.CHANNEL||'msedge',args:flags});
    const page=await browser.newPage({offline:true,viewport:{width,height},reducedMotion:'no-preference'});
    await inspect(page,pathToFileURL(entry).href);
  }finally{
    await browser?.close();
    if(portable){fs.rmSync(entry,{force:true});fs.rmdirSync(folder)}
  }
}
run().catch(error=>{console.error(error);process.exitCode=1});
