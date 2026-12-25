// Manual integration check. --portable opens a solitary, offline HTML;
// --all also visits every camera through its actual directory link.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const portable=process.argv.includes('--portable'),all=process.argv.includes('--all');
const root=path.join(__dirname,'..');
const file=portable?'长安城-全城漫游.html':'index.html';

async function inspect(page){
  const panel=page.locator('#city-directory'),search=panel.locator('input');
  const click=s=>page.locator(s).first().click();
  const press=key=>page.keyboard.press(key);
  const hash=async expected=>{
    // The URL changes before hashchange draws the first frame. Wait for the
    // actual view and the background lighting, including during fast jumps.
    await page.waitForFunction(h=>location.hash===h||document.querySelector('#status button'),expected);
    await page.evaluate(async()=>{
      for(let i=0;i<2;i++)await new Promise(r=>requestAnimationFrame(r));
    });
    await page.waitForFunction(()=>document.querySelector('#status button')||
      document.querySelector('#status[hidden]')&&!document.querySelector('canvas[aria-busy=true]'));
    const state=await page.evaluate(()=>{
      const status=document.getElementById('status'),gl=document.querySelector('canvas').getContext('webgl2');
      return {error:status.hidden?'':status.textContent,context:!!gl&&!gl.isContextLost()&&!gl.getError()};
    });
    assert.deepEqual(state,{error:'',context:true},expected+' '+state.error);
  };
  const jump=async (query,to)=>{
    await press('/');
    assert(await search.evaluate(input=>document.activeElement===input));
    await search.fill(query);
    assert.equal(await panel.locator('a[data-to]').first().getAttribute('href'),to,query);
    await press('Enter');await hash(to);
    assert(!await panel.isVisible());
  };
  await hash('#city');
  await click('#map-directory');
  const result=await page.evaluate(()=>{
    const collect=sel=>[...document.querySelectorAll(sel)];
    const expected=cityPlaces.map(p=>'#city/'+p.id);
    const exterior=[],scenic=[];
    for(const [id,views] of cityCloseups)for(const v of views)
      (v.kind==='scenic'?scenic:exterior).push('#city/'+id+'/'+v.id);
    const rooms=collect('#settings > div[id$="-help"]:not(#city-help)').map(el=>'#'+el.id.slice(0,-5));
    const links=new Map(),panel=document.querySelector('#city-directory');
    const missing=[],problems=[];
    for(const tab of collect('#guide-pages button')){
      tab.click();
      for(const a of collect('#guide-content a[data-to]')){
        const name=a.getAttribute('aria-label'),label=a.textContent;
        if(!name||!label||!a.getClientRects().length)problems.push(a.hash+' inaccessible');
        if(!links.has(a.hash)||a.closest('.guide-group'))links.set(a.hash,{key:a.hash,tab:tab.textContent,label});
      }
    }
    for(const key of [...expected,...exterior,...scenic,...rooms,'#city','#tour','#city/mingde/walk','#night',
      '#night/1','#night/2','#night/3','#night/4'])
      if(!links.has(key))missing.push(key);
    // Every room must have a group of selectable cameras. Verify the labels
    // against the real room controls on entry in the exhaustive pass.
    const samples=[...links.values()];
    const count=k=>samples.filter(s=>s.key.startsWith(k+'/')).length;
    for(const r of rooms)if(!count(r))problems.push(r+' has no cameras');
    if(!panel.open)problems.push('index closed while browsing');
    return {missing,problems,rooms,exterior,scenic,expected,samples,indoor:rooms.reduce((n,k)=>n+count(k),0)};
  });
  const {missing,problems,rooms,exterior,scenic,expected,samples,indoor}=result;
  assert.deepEqual([...missing,...problems],[]);
  assert(expected.length>=32&&exterior.length>=256&&scenic.length>=30&&rooms.length>=18&&indoor>=123);
  console.log('Linked',expected.length,'places,',exterior.length,'exteriors,',scenic.length,'scenic stops,',rooms.length,'rooms,',indoor,'interior cameras,',samples.length,'unique destinations');
  for(const [query,key] of [
    ['太极宫','#taiji'],['座椅','#taiji/seat'],['番武库','#fanwu'],['长乐街','#city/changle'],
    ['长乐坊 馄饨','#city/changle/wonton'],['上元灯市','#city/changle/cross'],
    ['大理寺案牍库北墙','#archive/4'],['虞衡司轮徽','#omen/crest'],['鸿胪寺取号案','#city/honglu/tally'],
    ['天枢仰望','#city/tianshu/crown'],['西市市楼','#city/west/clock'],['货运线','#city/west/freight'],
    ['鼓楼','#city/south/drums'],['北苑水榭','#city/garden/islands'],['外围门楼','#city/core/north'],
    ['长乐坊 夜游 檐上','#night/4'],['港口','#city/port'],['诡市入口','#city/west/underpass'],
    ['地表不存在的假地名',null],['会议室','#council']
  ]){
    await search.fill(query);
    const match=await panel.locator('a[data-to]').evaluateAll(links=>links[0]?.hash??null);
    assert.equal(match,key,query);
  }
  for(const [state,word] of [['waiting','近景待建'],['partial','部分近景']]){
    const pins=await page.locator('.city-pin[data-progress="'+state+'"]').evaluateAll(list=>list.map(a=>a.hash));
    await search.fill(word);
    const matches=await panel.locator('a.guide-row').evaluateAll(list=>list.map(a=>a.hash));
    assert.deepEqual(matches.sort(),pins.sort(),word);
    assert.equal(await page.locator('#pin-key [data-progress="'+state+'"]').isVisible(),pins.length>0);
    if(state==='waiting')assert(!pins.some(pin=>exterior.some(e=>e.startsWith(pin+'/'))));
  }
  await search.fill('烛案');
  const same=await panel.locator('a[data-to]').evaluateAll(list=>list.map(a=>a.hash));
  assert(same.includes('#jingwei/ink')&&same.includes('#fanwu/candles'));
  await press('Escape');
  await click('#show-pins');assert(!await page.locator('#city-pins').isVisible());
  await click('#show-pins');assert(await page.locator('#city-pins').isVisible());
  for(const [selector,target] of [['[data-site="taiji"]','#taiji/seat'],['[data-site="guishi"]','#guishi'],
    ['.city-pin[href="#city/axis"]','#city/tianshu/crown'],['.city-pin[href="#city/changle"]','#night/4']]){
    await click(selector);
    assert(await panel.isVisible());
    assert(await panel.locator('[data-to="'+target+'"]').isVisible());
    assert.equal(await panel.locator('[aria-current]').count(),0);
    assert.equal(await panel.locator('output').textContent(),'当前 · 全城图');
    await press('Escape');await hash('#city');
  }
  await jump('天枢仰望','#city/tianshu/crown');
  await click('#level-up');await hash('#city/tianshu');
  assert(!await page.locator('#view-progress').isVisible());
  await click('#all-views');
  const tower=panel.locator('a[data-to^="#city/tianshu/"]');
  const landings=await tower.evaluateAll(links=>links.map(a=>a.hash));
  assert(landings.includes('#city/tianshu/ascent')&&landings.includes('#city/tianshu/crown'));
  await click('#guide-walk-mode');
  assert.deepEqual(await tower.evaluateAll(links=>links.map(a=>a.hash)),landings);
  assert.equal(await tower.locator('small').count(),2);
  assert.equal(await panel.locator('[data-to="#city/tianshu/crown"] small').textContent(),'地面观景');
  await click('#guide-view-mode');
  await click('[data-to="#city/tianshu/ascent"]');await hash('#city/tianshu/ascent');
  await press('Space');await hash('#city/tianshu/walk');
  await jump('大明宫','#city/palace');
  assert.equal(await page.locator('#view-progress:visible').textContent(),'部分近景');
  assert((await page.locator('#view-progress').getAttribute('title')).includes('朝堂内部待建'));
  await click('#district');await hash('#city/tianshu/walk');
  await press('Space');await hash('#city/tianshu');
  await press('m');await hash('#city');
  // Keyboard navigation from the actual dialog button restores focus
  // differently from the slash shortcut. Space must still hand off.
  await click('#map-directory');
  await search.fill('取号案');await press('Enter');await hash('#city/honglu/tally');
  await press('Space');await hash('#city/honglu/walk');
  await click('#place-guide');
  assert.equal(await panel.locator('[aria-current]').getAttribute('href'),'#city/honglu/tally');
  await click('#guide-walk-mode');
  assert.equal(await panel.locator('[aria-current]').getAttribute('href'),'#city/honglu/tally');
  await press('Escape');await click('#map-walk');await hash('#city/honglu');
  await jump('取号案','#city/honglu/tally');
  await click('#current-view');
  assert.equal(await panel.locator('.view-list a[aria-current]').getAttribute('href'),'#city/honglu/tally');
  await click('[data-to="#city/honglu/crown"]');await hash('#city/honglu/crown');
  await click('#map-next');await hash('#city/honglu/flight');
  await click('#map-prev');await hash('#city/honglu/crown');
  await jump('轮徽','#omen/crest');
  await jump('会议厅','#council');
  assert.equal(await page.locator('#level-up').getAttribute('href'),'#city/yuheng');
  assert.equal(await page.locator('#district').getAttribute('href'),'#city/honglu/crown');
  await press('2');await hash('#council/2');
  await page.goBack();await hash('#council');
  await page.goForward();await hash('#council/2');
  await press('v');await hash('#city/honglu/crown');
  await click('#level-up');await hash('#city/honglu');
  await press('g');await hash('#city/honglu/walk');
  await click('#walk-to');
  const roads=await panel.locator('a[data-to]').evaluateAll(list=>list.map(a=>a.hash));
  assert.deepEqual(roads.sort(),[...expected,...rooms].sort());
  const onFoot=await page.evaluate(()=>{
    const links=new Set();
    for(const tab of document.querySelectorAll('#guide-pages button')){
      tab.click();
      for(const a of document.querySelectorAll('#guide-content a[data-to]'))links.add(a.hash);
    }
    return [...links];
  });
  for(const key of [...roads,...exterior,...scenic,'#taiji/seat','#council/2','#guishi','#omen/4'])
    assert(onFoot.includes(key),key+' missing from the walking list');
  const views=samples.filter(s=>rooms.some(key=>s.key.startsWith(key+'/'))).map(s=>s.key);
  assert.deepEqual(onFoot.sort(),[...roads,...exterior,...scenic,...views,'#night/3'].sort());
  for(const [name,key]of [['会议厅','#council'],['取号案','#city/honglu/tally'],['车中看座','#city/station/seat'],
    ['夜游 长乐街','#night/3']]){
    await search.fill(name);
    assert.equal(await panel.locator('a[data-to]').first().getAttribute('href'),key);
    await click('#guide-view-mode');
    assert.equal(await search.inputValue(),name);
    assert.equal(await panel.locator('a[data-to]').first().getAttribute('href'),key);
    await click('#guide-walk-mode');
    assert.equal(await search.inputValue(),name);
  }
  await search.fill('上元夜游');
  assert.deepEqual(await panel.locator('a[data-to]').evaluateAll(list=>list.map(a=>a.hash)),['#night/3']);
  await search.fill('夜游 檐上');assert(await panel.locator('.nothing').isVisible());
  await click('.nothing button');
  assert.equal(await panel.locator('a[data-to]').first().getAttribute('href'),'#night/4');
  console.log('Verified',onFoot.length,'walking choices and switches to direct views');
  await press('Escape');await click('#walk-to');await click('[data-to="#city/west"]');
  await page.locator('#walk-route').waitFor();
  await click('#walk-route button');
  assert.equal(await page.locator('#walk-route button').textContent(),'继续');
  await page.keyboard.down('w');await page.locator('#walk-route').waitFor({state:'hidden'});await page.keyboard.up('w');
  await jump('御座','#taiji/seat');
  await press('g');await hash('#taiji/court');
  await press('p');await hash('#city/honglu/walk');
  // Take a step after entering. The room's return and camera keys must
  // keep working when navigation takes over from the fixed view.
  const takeOver=async()=>{
    await page.keyboard.down('w');
    // The fixed canvases give <main> no intrinsic box. Wait for the
    // actual street chart as well as the walking state.
    try{await page.locator('main.walking #walk-chart').waitFor()}
    finally{await page.keyboard.up('w')}
  };
  await press('v');await hash('#council');await takeOver();
  await press('v');await hash('#city/honglu/walk');
  await press('n');await hash('#guishi');await takeOver();
  await press('g');await hash('#guishi/gear');
  await page.goBack();await hash('#city/west/walk');
  await press('f');await hash('#guishi/tram');
  await page.goBack();await hash('#city/west/walk');
  await press('r');await hash('#guishi/ship');
  await page.goBack();await hash('#city/west/walk');
  await page.goBack();await hash('#city/honglu/walk');
  await press('m');await hash('#city');
  await click('#resume-pin');await hash('#city/honglu/walk');
  await press('m');await hash('#city');
  await click('#map-walk');await hash('#city/honglu/walk');
  await press('m');await hash('#city');
  await click('#tour');await hash('#tour');
  await click('#stops button:nth-child(4)');await press('6');await hash('#pavilion');
  await press('6');await hash('#tour');
  assert.equal(await page.locator('#progress').inputValue(),'600');
  await click('#tour');await hash('#city');
  await press('3');await hash('#night/3');
  await press('h');assert(!await page.locator('#map-directory').isVisible());
  await press('h');await click('#help');
  // Keep the fixed-resolution choice on the current lens, including
  // while actual keyboard input is reaching the renderer.
  await page.setViewportSize({width:1280,height:720});
  await page.selectOption('#quality','fixed');
  assert.match(await page.locator('#resolution').textContent(),/移动和静止均为 1280 × 720/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('changan.quality')),'fixed');
  await press('Escape');
  await page.keyboard.down('ArrowRight');
  try{
    const sizes=await page.evaluate(async()=>{
      const canvas=document.querySelector('canvas');
      const sizes=[];
      for(let i=0;i<5;i++){
        await new Promise(done=>requestAnimationFrame(done));
        sizes.push([canvas.width,canvas.height]);
      }
      return sizes;
    });
    assert.deepEqual(sizes,Array(5).fill([1280,720]));
  }finally{await page.keyboard.up('ArrowRight')}
  await hash('#night/3');
  await click('#help');
  await page.selectOption('#quality','light');
  await click('#map-sources');await press('Escape');assert(await page.locator('#settings').isVisible());
  await press('Escape');await press('m');await hash('#city');
  console.log('Search, keyboard, return, history, walking, tour and settings passed');
  for(const [width,height] of [[390,844],[844,390],[360,720],[570,316]]){
    await page.setViewportSize({width,height});
    await hash('#city');
    const missing=await page.evaluate(()=>cityPlaces.filter(p=>p.priority===1&&
      !document.querySelector('.city-pin[href="#city/'+p.id+'"]:not([hidden])')).map(p=>p.name));
    assert.deepEqual(missing,[],width+'px primary markers '+missing.join(' '));
    await click('.city-pin[href="#city/honglu"]');
    assert.equal(await panel.locator('output').textContent(),'当前 · 全城图');
    await click('[data-to="#city/honglu/tally"]');await hash('#city/honglu/tally');
    const broken=await page.evaluate(()=>[...document.querySelectorAll('.tools,.dock,header,.nameplate,#city-bar,button,a')].filter(e=>{
      const box=e.getBoundingClientRect();
      return e.offsetWidth&&e.offsetHeight&&(e.scrollWidth>e.clientWidth+2||box.x<-.1||box.right>innerWidth+.1);
    }).map(e=>e.id||e.textContent));
    assert.deepEqual(broken,[],width+'px overlap');
    await click('#current-view');
    await click('[data-to="#city/honglu/drum"]');await hash('#city/honglu/drum');
    await press('m');await hash('#city');
  }
  console.log('Compact screens passed');
  if(!all)return;
  await page.setViewportSize({width:864,height:486});
  // Test the room cameras together to avoid unnecessary world reloads.
  const order=['#night',...rooms];
  const group=k=>order.find(r=>k===r||k.startsWith(r+'/'))??'#city';
  const ordered=samples.slice().sort((a,b)=>order.indexOf(group(a.key))-order.indexOf(group(b.key)));
  let last='',count=0;
  for(const {key,tab,label} of ordered){
    const target=group(key);
    if(target!==last){last=target;console.log('Visiting',target,count+'/'+ordered.length)}
    await page.evaluate(({key,tab})=>{
      document.getElementById('map-directory').click();
      const b=[...document.querySelectorAll('#guide-pages button')].find(b=>b.textContent===tab);
      b.click();
      const link=[...document.querySelectorAll('#guide-content a[data-to]')].find(a=>a.hash===key);
      if(!link||!link.offsetWidth)throw Error('unreachable '+tab+' '+key);
      link.click();
    },{key,tab});
    await hash(key);
    if(target!=='#city'){
      const actual=await page.locator('nav button[aria-pressed=true]').textContent();
      if(key===target){
        const names=await page.locator('nav button:visible').allTextContents();
        for(const name of names)
          assert(samples.some(s=>s.key.startsWith(target+'/')&&s.label===name),target+' missing '+name);
      }else assert.equal(actual,label,key);
    }else if(exterior.includes(key)||scenic.includes(key))assert((await page.title()).includes(label),key+' '+label);
    count++;
  }
  console.log('Opened all',count,'unique destinations');
}

async function run(){
  const folder=portable?fs.mkdtempSync(path.join(os.tmpdir(),'changan-guide-')):root;
  const entry=path.join(folder,file),base=pathToFileURL(folder+path.sep).href,url=pathToFileURL(entry).href;
  if(portable)fs.copyFileSync(path.join(root,file),entry);
  let browser,page;
  const errors=[],external=[];
  try{
    browser=await chromium.launch({channel:process.env.CHANNEL||'msedge'});
    page=await browser.newPage({viewport:{width:1100,height:685},offline:true,reducedMotion:'reduce'});
    page.setDefaultTimeout(45000);
    page.on('requestfailed',r=>errors.push('failed '+r.url().slice(-180)));
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-420))});
    page.on('request',r=>{
      const name=r.url();
      if((portable?name.split('#')[0]===url:name.startsWith(base))||/^(blob|data):/.test(name))return;
      external.push(name.slice(-180));
    });
    await page.goto(url+(portable?'':'#city'),{timeout:45000});
    await inspect(page);
    assert.deepEqual(errors,[]);
    assert.deepEqual(external,[]);
    console.log(portable?'Single local file':'Project entry','passed offline without external requests');
  }catch(err){
    if(page)console.error(await page.evaluate(()=>({
      hash:location.hash,title:document.title,status:document.querySelector('#status').textContent,
      modal:document.querySelector('dialog[open]')?.id
    })).catch(()=>({})),errors.slice(0,3));
    throw err;
  }finally{
    if(browser)await browser.close();
    if(portable){fs.unlinkSync(entry);fs.rmdirSync(folder)}
  }
}
run().catch(err=>{console.error(err);process.exitCode=1});
