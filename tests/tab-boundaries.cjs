const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844}}),a=await ctx.newPage()
  const url=pathToFileURL('LocalMarket.html').href
  await a.goto(url);await a.waitForFunction(()=>previewReady)
  await a.evaluate(()=>{S.user=true;addLine(1,0,1);S.destination=1;S.plans[1]=1;begin();persist();render()})
  const hold=await a.evaluate(()=>S.hold.id)
  const fresh=await ctx.newPage();await fresh.goto(url);await fresh.waitForFunction(()=>previewReady)
  assert.equal(await fresh.evaluate(()=>S.user),false)
  const popupPromise=a.waitForEvent('popup')
  await a.evaluate(url=>window.open(url,'_blank'),url)
  const copy=await popupPromise;await copy.waitForLoadState();await copy.waitForFunction(()=>previewReady)
  const copyBefore=await copy.evaluate(()=>({user:S.user,hold:S.hold?.id||null}))
  await a.evaluate(()=>{S.offset+=16*min;tick();persist();render()})
  assert.equal(await a.evaluate(()=>S.hold),null)
  const copyAfter=await copy.evaluate(()=>({user:S.user,hold:S.hold?.id||null}))
  // A duplicate/opener can inherit a snapshot, but it is never authoritative shared state.
  assert.deepEqual(copyBefore,copyAfter);assert.equal(copyBefore.user,false);assert.equal(copyBefore.hold,null);assert.equal(await copy.getByText(/Separate preview tab/).count(),1)
  console.log(JSON.stringify({hold,freshTabGuest:true,copyBefore,copyAfter,firstTabHoldExpired:true,duplicateIsolated:true,sharedState:false}))
  await ctx.close()
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
