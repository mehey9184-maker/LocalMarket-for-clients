// Independent browser checks for the branded blocking loader.
const { chromium }=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 const file='file://'+process.cwd()+'/LocalMarket.html';
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lm-loader-'));
 try{
 for(const width of [320,390,768,1440]){
  const p=await b.newPage({viewport:{width,height:844},reducedMotion:'no-preference'});
  let requests=[],errors=[];
  await p.route(/^https?:/, r=>{requests.push(r.request().url());return r.abort()});
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(file);
  await p.locator('#lm-loader').waitFor({state:'hidden'});
  assert.equal(await p.locator('#root').evaluate(e=>e.inert),false);
  assert.equal(await p.locator('article').count(),8);
  await p.locator('[data-do=lab]:visible').first().click();
  await p.locator('dialog [name=scenario]').selectOption('loading');
  await p.locator('dialog form[data-form=sim] button:not([type=button])').click();
  await p.locator('#lm-loader').waitFor({state:'visible'});
  assert.equal(await p.locator('#root').evaluate(e=>e.inert),true);
  assert.equal(await p.locator('.skip').evaluate(e=>e.inert),true);
  assert.equal(await p.locator('#root').getAttribute('aria-busy'),'true');
  assert.equal(await p.evaluate(()=>document.elementFromPoint(5,5).closest('#lm-loader')?.id),'lm-loader');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'lm-loader-demo');
  assert.equal(await p.locator('#lm-loader-status').innerText(),'Loading products…');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  const t=async ms=>p.locator('.lm-loader-eyes').evaluate((g,time)=>{
   let a=g.getAnimations()[0]; a.pause();a.currentTime=time;
   return [new DOMMatrix(getComputedStyle(g).transform).e,new DOMMatrix(getComputedStyle(g).transform).d]
  },ms);
  const [left]=await t(700),[right]=await t(1500),[,blink]=await t(336);
  assert(left<-3&&right>3&&blink<.2,JSON.stringify({left,right,blink}));
  if(width===390){
   await t(700);await p.screenshot({path:'evidence/loader-390.png'});
   // Deterministic actual animation frames: no guessing or procedurally redrawing.
   const dir=process.env.LM_LOADER_FRAMES;
   if(dir){fs.mkdirSync(dir,{recursive:true});for(let i=0;i<42;i++){await t(i*2800/42);await p.screenshot({path:dir+'/'+String(i).padStart(3,'0')+'.png'});}}
  }
  await p.keyboard.press('Enter');
  await p.locator('#lm-loader').waitFor({state:'hidden'});
  assert.equal(await p.locator('#root').evaluate(e=>e.inert),false);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'main');
  assert.equal(await p.locator('article').count(),8);
  assert.deepEqual(requests,[]); assert.deepEqual(errors,[]);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(()=>{S.scenario='loading';render()});
  assert.equal(await p.locator('.lm-loader-eyes').evaluate(g=>getComputedStyle(g).animationName),'none');
  await p.locator('#lm-loader-demo').click(); await p.locator('#lm-loader').waitFor({state:'hidden'});
  console.log(width,'PASS startup, full-screen blocking, keyboard recovery, gaze/blinks, reduced motion, no network/page errors');
  await p.close();
 }
 // Deliberately broken, isolated bootstrap: leave the real early watchdog in place.
 const broken=fs.readFileSync('LocalMarket.html','utf8').replace(/<script>"use strict";[\s\S]*?<\/script>/,'<script>/* intentionally omitted app body for watchdog test */</script>');
 assert(broken.includes('lmStartupWatchdog')&&!broken.includes('function syncLoader'));
 const brokenFile=path.join(tmp,'failed.html');fs.writeFileSync(brokenFile,broken);
 const fail=await b.newPage({viewport:{width:390,height:844}});
 await fail.clock.install(); await fail.goto('file://'+brokenFile);
 await fail.locator('#lm-loader').waitFor({state:'visible'});
 assert.equal(await fail.locator('#lm-loader-reload').isHidden(),true);
 await fail.clock.fastForward(8100);
 await fail.locator('#lm-loader-reload').waitFor({state:'visible'});
 assert.match(await fail.locator('#lm-loader-status').innerText(),/couldn’t start/);
 assert.equal(await fail.locator('.lm-loader-eyes').evaluate(g=>getComputedStyle(g).animationName),'none');
 assert.equal(await fail.evaluate(()=>document.activeElement.id),'lm-loader-reload');
 console.log('PASS failed startup watchdog presents reload recovery');
 await fail.close();
 const nojs=await b.newPage({javaScriptEnabled:false});
 await nojs.goto(file);
 assert.equal(await nojs.locator('#lm-loader').isHidden(),true);
 assert.match(await nojs.locator('noscript').innerText(),/JavaScript enabled/);
 console.log('PASS disabled JavaScript displays instruction, not spinner');
 await nojs.close();
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
