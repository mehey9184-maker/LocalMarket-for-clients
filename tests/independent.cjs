const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async()=>{
 const b = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 let failures=0;
 try{
 for(const width of (process.env.LM_WIDTH ? [Number(process.env.LM_WIDTH)] : [320,390,768,1440])){
 const p=await b.newPage({viewport:{width,height:844}});
 const requests=[],errors=[];
 await p.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort()});
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(6000);
 const url='file://'+process.cwd()+'/LocalMarket.html';
 const go=async r=>{await p.evaluate(r=>location.hash=r,r);await p.waitForFunction(r=>route===r,r)};
 const act=async k=>p.locator('[data-do="'+k+'"]:visible').first().click();
 const starts=async k=>p.locator('[data-do^="'+k+':"]:visible').first().click();
 const submit=async k=>p.locator('form[data-form="'+k+'"]:visible button:not([type=button])').first().click();
 const has=async s=>p.getByText(s,{exact:false}).filter({visible:true}).first().waitFor();
 const check=async(name,f)=>{try{await f();console.log(width,'PASS',name);if(width===390&&['Sold-out variant recovery','Expired unknown-payment reservation clarity'].includes(name)){if(name==='Sold-out variant recovery')await p.getByText('This size is sold out.',{exact:false}).first().scrollIntoViewIfNeeded();await p.screenshot({path:'evidence/independent-after-'+width+'-'+name.replace(/[^a-z0-9]/gi,'-')+'.png'})}}catch(e){failures++;console.log(width,'FAIL',name,e.message);await p.screenshot({path:'evidence/independent-'+width+'-'+name.replace(/[^a-z0-9]/gi,'-')+'.png'});}};
 await p.goto(url);
 await go('product/1');
 await p.locator('[name=variant]').selectOption('3');
 await has('Sold out');
 await check('Sold-out variant recovery',async()=>{
  assert.equal(await p.locator('#add').count(),0);
  assert.equal(await p.locator('main [data-do=area]:visible').count(),0,'Local sold-out variant incorrectly offers change-area action');
  assert(await p.locator('main').innerText().then(s=>s.includes('Choose another size')));
 });
 await act('area');await act('loc:2');await go('product/0');
 await check('Browse-only guard',async()=>{
  await has('Browse only in your area');assert.equal(await p.locator('#add').count(),0);
  assert.equal(await p.evaluate(()=>S.cart.length),0);
 });
 await act('area');await act('loc:0');await go('new');await act('sample');
 await p.selectOption('[name=all]','1');await p.selectOption('[name=ride]','1');await submit('draft');await act('signin');await submit('draft');await starts('post');await has('Shop responses');
 await starts('exact');await has('Reserved for you');
 let rid=await p.evaluate(()=>S.requests[0].id);
 await check('Exact reservation not paid',async()=>{
  assert.deepEqual(await p.evaluate(()=>[S.requests[0].winner.goods,S.requests[0].winner.fee,S.orders.length]),[465000,35000,0]);
  assert.match(await p.locator('main').innerText(),/5,000.00/);
  assert.equal(await p.locator('main').getByText('Payment confirmed',{exact:true}).count(),0);
 });
 await starts('handoff');await has('Simulate payment');
 await act('lab');await p.selectOption('[name=payMode]','unknown');await submit('sim');await starts('pay');await has('Check payment status');
 await act('lab');await act('clock:61');await go('request/'+rid);
 await check('Expired unknown-payment reservation clarity',async()=>{
  assert.match(await p.locator('main').innerText(),/Payment result unknown|Payment status unknown|Payment under review/);
  assert.equal(await p.locator('main [data-do^="cancelReq:"]').count(),0,'Cancellation should not be offered while payment outcome unknown');
 });
 await go('checkout');await starts('reconcile');await has('Track orders');
 await check('Payment reconciliation once',async()=>{assert.deepEqual(await p.evaluate(()=>[S.orders.length,S.receipts.length,S.receipts[0].total,S.requests[0].status]),[1,1,500000,'converted']);});
 await go('product/0');await submit('add');await p.locator('dialog a[href="#cart"]').click();
 await go('product/1');await submit('add');await p.locator('dialog a[href="#cart"]').click();
 await go('fulfilment');await p.locator('[name=plan0][value="1"]').check();await p.selectOption('[name=destination]','1');
 await check('Fulfilment options and no buyer card fee',async()=>{
  assert.deepEqual(await p.locator('.methods').first().locator('label span').allTextContents(),['Collect at shopFree','LocalRide delivery+ R 350.00']);
  await act('begin');await has('Simulate payment');
  const txt=await p.locator('main').innerText();
  assert(!/pay at shop|merchant delivery|processing fee|card surcharge/i.test(txt));
  assert.match(txt,/4,498.00/);
 });
 await starts('pay');await has('Track orders');
 await check('Multi-order receipt',async()=>{
  assert.deepEqual(await p.evaluate(()=>[S.receipts.at(-1).ids.length,S.receipts.at(-1).total,S.orders.length]),[2,449800,3]);
  assert.deepEqual(await p.evaluate(()=>S.orders.slice(0,2).map(o=>o.ride).sort()),[false,true]);
 });
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 await p.close();
 }
 }finally{await b.close()}
 console.log('Independent failures',failures);process.exitCode=failures?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
