const {chromium}=require('playwright'), assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
try{for(const width of [320,390,768,1440]){
 const p=await b.newPage({viewport:{width,height:844},hasTouch:width<500,reducedMotion:'reduce'}),errors=[],net=[];
 await p.route(/^https?:/,r=>{net.push(r.request().url());return r.abort()});p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7000);
 const file='file://'+process.cwd()+'/LocalMarket.html',act=async k=>p.locator('[data-do="'+k+'"]:visible').first().click(),starts=async k=>p.locator('[data-do^="'+k+':"]:visible').first().click(),link=async k=>p.locator('a[href="#'+k+'"]:visible').first().click(),submit=async f=>p.locator('form[data-form="'+f+'"]:visible button:not([type=button])').first().click(),has=async s=>p.getByText(s,{exact:false}).filter({visible:true}).first().waitFor(),go=async r=>{await p.evaluate(r=>location.hash=r,r);await p.waitForFunction(r=>route===r,r)},fit=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 const shot=async name=>{await fit();await p.screenshot({path:'evidence/sprint-'+name+'-'+width+'.png'})};
 await p.goto(file);await has('Confirm or change area');
 await act('area');await p.locator('dialog .mock-map').waitFor();await act('loc:2');await has('Browse only here');assert.equal(await p.locator('main a[href="#new"]').count(),0);await act('area');await act('loc:0');await has('Finds near you');
 for(const term of ['refrigerator','frige','couch']){await p.locator('input[name=term]').fill(term);await submit('search');await has(term==='couch'?'Karoo leather sofa':'Kopano 260 L fridge');await has('Showing related search matches')}
 await shot('search');
 // Each catalogue product has two distinct image assets and reachable gallery.
 for(let i=0;i<16;i++){await go('product/'+i);const gallery=p.locator('main .product-gallery');await gallery.waitFor();assert.equal(await gallery.locator('.gallery-thumb').count(),2);const src=await gallery.locator('.gallery-photo').getAttribute('src');await act('galleryPick:'+i+':1');assert.notEqual(await gallery.locator('.gallery-photo').getAttribute('src'),src);await act('galleryPick:'+i+':0');await fit();}
 await go('product/2');await shot('gallery');
 const gal=p.locator('main .product-gallery');
 if(width<500){
  const session=await p.context().newCDPSession(p);const r=await gal.locator('.gallery-stage').boundingBox();let x=r.x+r.width*.8,y=r.y+r.height*.45;
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-95,y}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.waitForFunction(()=>document.querySelector('main .gallery-count').textContent.includes('2 /'));
  await p.waitForTimeout(500);
 }else{await gal.locator('.gallery-stage').focus();await p.keyboard.press('ArrowRight');await has('2 / 2')}
 await act('zoom:2');await p.locator('dialog .zoom-gallery').waitFor();await shot('zoom');await p.locator('dialog [data-do="galleryStep:2:1"]').click();await p.locator('dialog [data-do=close]').click();
 await act('share:2');assert.match(await p.locator('dialog input[name=shareLink]').inputValue(),/#product\/2$/);await act('close');
 await link('shop/2');await p.locator('main .mock-map').waitFor();await has('Demo schematic');await shot('shop-map');
 await p.locator('main input[name=shopterm]').fill('fridge');await submit('shopSearch');await has('Kopano 260 L fridge');assert.equal(await p.locator('main article').count(),1);
 await go('policies');await has('Shopping and buyer help');await shot('policies');
 // Two-shop ordinary cart / sticky totals and no customer fee.
 await go('product/0');await submit('add');await p.locator('dialog a[href="#cart"]').click();await go('product/1');await submit('add');await p.locator('dialog a[href="#cart"]').click();await has('4,148.00');await shot('cart');
 if(width<=730){assert(await p.locator('.mobile-commerce-bar').isVisible());assert.deepEqual(await p.locator('.mobile-commerce-bar a').count(),1)}
 await link('fulfilment');await act('signin');await has('Collection or delivery');await p.locator('[name=plan0][value="1"]').check();await p.selectOption('[name=destination]','1');await act('map:area:delivery');await p.locator('dialog .mock-map').waitFor();await act('close');await act('begin');await has('4,498.00');await shot('checkout');
 assert.equal(await p.locator('[data-do^="pay:"]:visible').count(),1);
 if(width<=730){const r=await p.locator('.checkout-pay-action').boundingBox();assert(r.y+r.height<=844&&r.y>600)}
 await starts('pay');await has('Track orders');assert.deepEqual(await p.evaluate(()=>[S.orders.length,S.receipts[0].total]),[2,449800]);await shot('receipt');
 await go('addresses');await has('Saved addresses');await act('preferAddress:2');await p.reload();await has('Preferred address');assert.equal(await p.evaluate(()=>S.preferredAddress),2);await shot('addresses');
 // Actual simulated Bargain conversion retains accepted offer and links back after reload.
 await go('new');await act('sample');await p.selectOption('[name=all]','1');await p.selectOption('[name=ride]','1');await submit('draft');await starts('post');await has('Shop responses');await shot('offers');await starts('exact');await has('Reserved for you');await starts('handoff');await has('Simulate payment');await starts('pay');await has('Track orders');await has('View accepted Bargain');await shot('bargain-receipt');
 const origin=await p.evaluate(()=>S.receipts.at(-1).bargainId);const child=await p.evaluate(()=>S.receipts.at(-1).ids[0]);await go('order/'+child);await has('View accepted Bargain');await act('map:'+await p.evaluate(()=>S.orders.find(o=>o.id===id).m)+':delivery');await p.locator('dialog .mock-map').waitFor();await act('close');await p.reload();await link('request/'+origin);await has('Accepted Bargain');await has('5,000.00');await shot('bargain-origin');assert.equal(await p.evaluate(()=>S.requests.find(x=>x.id===id).accepted.goods),465000);
 assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
 console.log(width,'PASS 16 two-photo galleries, touch/keyboard/zoom, aliases and typo search, maps, share, shop search, cart totals, checkout, policy, address prefs, immutable Bargain handoff');
 await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
