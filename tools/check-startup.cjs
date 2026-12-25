// Manual integration check for a returning visitor and the offline entry.
// Use one temporary browser profile and a loopback server, never a user's cache.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {createServer}=require('node:http');
const {once}=require('node:events');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

const root=join(__dirname,'..'),entry=join(root,'index.html');
const html=readFileSync(entry,'utf8');
const assets=new Set(Array.from(html.matchAll(/(?:href|src)="([\w./-]+\.(?:js|css))(?:\?[^"]*)?"/g),m=>m[1]));
const counter='#city/yuheng/case';

async function check(){
  let unversioned=0,documents=0;
  const server=createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost'),name=url.pathname.slice(1);
    if(!name&&++documents===1){
      // Simulate the open tab from before either room was added. A link
      // that changes only the fragment stays on this obsolete document.
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end('<link rel="icon" href="data:,"><title>旧版长安</title>');
    }
    if(name==='prime'){
      res.setHeader('Content-Type','text/html');
      return res.end('<link rel="icon" href="data:,"><script src="scene-kit.js"></script>');
    }
    if(!name){
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(html);
    }
    if(!assets.has(name)){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':'text/css');
    if(name==='scene-kit.js'&&!url.search&&++unversioned===1){
      // Same file URL, previous API. A cache hit on this body would break
      // sign painting before the first frame of the city can be drawn.
      const stale=readFileSync(join(root,name),'utf8').replace('function signCharacter(','function oldPainter(');
      res.setHeader('Cache-Control','public, max-age=3600');
      return res.end(stale+'\nwindow.staleSceneKit=true;');
    }
    res.end(readFileSync(join(root,name)));
  });
  const browser=await chromium.launch({channel:process.env.CHANNEL||'msedge'});
  try{
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const base='http://127.0.0.1:'+server.address().port+'/';
    const errors=[];
    const page=await browser.newPage({viewport:{width:960,height:540},reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-600))});
    page.on('requestfailed',r=>errors.push(r.url()));
    await page.goto(base+'prime');
    assert(await page.evaluate(()=>window.staleSceneKit&&typeof signCharacter==='undefined'));
    await page.goto(base);
    await page.goto(base+'#omen');
    assert.equal(await page.title(),'旧版长安');
    for(const [label,url,title,hash,view] of [
      ['open tab',base+'?room=omen','征兆阁','#omen'],
      ['inset dial',base+'?room=omen&view=crest','征兆阁','#omen','轮徽'],
      ['shared link',base+'?room=council','会议厅','#council'],
      ['warm cache',base+counter,'西岸收核台',counter],
      ['local file',pathToFileURL(entry).href+counter,'西岸收核台',counter]
    ]){
      await page.goto(url);
      await page.waitForFunction(()=>document.querySelector('#status:is([hidden],:has(button))'),null,{timeout:15000});
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const state=await page.evaluate(()=>{
        const status=document.querySelector('#status'),canvas=document.querySelector('canvas');
        const gl=canvas.getContext('webgl2');
        return {title:document.title,error:status.hidden?'':status.textContent,
          old:!!window.staleSceneKit,paint:typeof signCharacter,context:gl&&!gl.isContextLost()&&gl.getError()===0};
      });
      assert.deepEqual(errors,[]);
      assert.equal(state.error,'');
      assert(state.title.includes(title),state.title);
      assert.equal(new URL(page.url()).hash,hash);
      assert.equal(new URL(page.url()).search,'');
      if(view){
        const selected=page.locator('nav button[aria-pressed=true]');
        assert.equal(await selected.textContent(),view);
        // Camera keys set a fragment. The button changes in hashchange,
        // which may run after Playwright receives the key-up response.
        for(const [key,link,label] of [['1','#omen/1','谛听门'],['f','#omen/crest',view]]){
          await page.keyboard.press(key);
          await page.waitForFunction(([hash,name])=>location.hash===hash&&
            document.querySelector('nav button[aria-pressed=true]')?.textContent===name,[link,label]);
          assert((await page.title()).includes(label));
        }
      }
      assert(!state.old&&state.paint==='function'&&state.context);
      console.log(label,'OK',state.title);
    }
    assert.equal(unversioned,1);
    assert.equal(documents,4);
  }finally{
    server.close();
    await browser.close();
  }
}
check().catch(e=>{console.error(e);process.exitCode=1});
