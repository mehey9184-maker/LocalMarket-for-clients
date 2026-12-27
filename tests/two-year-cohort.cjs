/* Deterministic fictional cohort. 100 independently seeded logical shoppers, 24 monthly visits each.
   Runs actual app domain functions inside Chromium; not 100 humans, not a load test or demand forecast. */
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const cohorts=['Budget watcher','Repeat essentials shopper','Fashion/size shopper','Browse-only distant shopper','Bulky LocalRide shopper','Unreliable-network buyer','Bargain hunter','After-sales customer','Privacy-conscious shopper','Multi-shop basket shopper']
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM})
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()})
 await p.goto(pathToFileURL('LocalMarket.html').href);await p.waitForFunction(()=>previewReady)
 const rows=[]
 for(let j=0;j<100;j++){
 const row=await p.evaluate(({j,cohorts})=>{
  const kind=j%10
  S=seed();S.user=true;S.areaConfirmed=true
  const row={id:'C'+String(j+1).padStart(3,'0'),segment:cohorts[kind],visits:0,checkouts:0,orders:0,completed:0,watchAlerts:0,reorders:0,reviews:0,cases:0,protectedFailures:0,paymentRecoveries:0,bargainReservations:0,activeEnd:0,complaints:[],checks:0,failures:[]}
  const check=(ok,desc)=>{row.checks++;if(!ok)row.failures.push('Month '+(row.visits)+': '+desc)}
  const pref=repeatPrefs();pref.recommend=kind!==8;pref.categories=[kind%6];pref.shops=[kind%7];pref.sizes={shoe:'UK 8',clothing:'M'}
  const preferred=kind===2?1:kind===4?2:kind===1?3:kind===0?5:(j%6)
  const variant=preferred===1?2:0
  let last=null
  const payHold=(mode='success',recover=false)=>{
   const h=S.hold;if(!h)return false
   S.payMode=mode
   if(!pay(h.id))return false
   const attempt=h.attempt
   let done=conclude(h.id,attempt)
   if(recover){check(!done&&S.hold?.payment==='unknown','unknown payment not converted');check(!pay(h.id),'unknown payment cannot repeat');done=conclude(h.id,attempt,true);if(done)row.paymentRecoveries++}
   if(mode==='fail'){check(!done&&S.hold?.payment==='failed','decline not charged');S.payMode='success';check(pay(h.id),'retry allowed after decline');done=conclude(h.id,h.attempt)}
   if(!done)return false
   row.checkouts++
   const receipt=byId(S.receipts,h.id)
   check(!!receipt&&receipt.ids.length===h.groups.length,'distinct child order per merchant')
   check(!conclude(h.id,attempt,true),'replayed callback not converted')
   check(new Set(S.orders.map(o=>o.id)).size===S.orders.length,'unique orders')
   check(receipt.total===sum(h.groups,totalFor),'receipt equals checkout total')
   S.receiptCheck=null
   for(const oid of receipt.ids){
    const o=byId(S.orders,oid);row.orders++
    if(!o.issue){while(!completed(o)){const step=o.step;check(stepOrder(o,step),'legal progression');check(!stepOrder(o,step),'old stage retry blocked')}
    row.completed++;check(!stepOrder(o,o.step),'terminal cannot advance');last=o}
   }
   return true
  }
  const refill=(p,v)=>{if(p.options.length===1)p.stock=Math.max(p.stock,5);else{p.counts??={};p.counts[v]=Math.max(stock(p,v),5)}}
  for(let m=0;m<24;m++){
   row.visits++;S.offset=m*30*24*60*min;S.network='online';S.scenario='normal';S.area=0;tick()
   const p=prod(preferred);refill(p,variant);S.cart=[];S.plans={};S.destination=1;S.stairs=0
   if(kind===0||kind===2){
    const k=watchKey(p,variant)
    S.watches??={}
    if(!S.watches[k])S.watches[k]={id:p.id,v:variant,option:p.options[variant],price:unit(p,variant),stock:stock(p,variant)>0}
    const old=S.alerts.filter(a=>a.group==='Shopping').length
    p.price=Math.max(100,p.price-100);checkWatches();checkWatches()
    let newCount=S.alerts.filter(a=>a.group==='Shopping').length
    check(newCount===old+1,'one price alert per observed drop')
    if(p.options.length===1)p.stock=0;else p.counts[variant]=0
    checkWatches();refill(p,variant);checkWatches();checkWatches()
    check(S.alerts.filter(a=>a.group==='Shopping').length===newCount+1,'one restock alert per transition')
    row.watchAlerts+=2
   }
   if(kind===3){
    S.area=1+(m%3);check(!addLine(p.id,variant,1),'browse-only order blocked')
    check(!begin(),'browse-only checkout blocked');row.protectedFailures++
   }else if(kind===6){
    const r={id:uid(),status:'open',lines:[newLine('Sample bookshelf')],limit:50000,all:0,ride:0,expires:now()+1440*min,offers:[]}
    S.requests.unshift(r);offers(r);check(exact(r),'eligible exact match reserved');row.bargainReservations++
    check(!exact(r),'second winner rejected')
    if(m%3===0){S.offset+=61*min;tick();check(r.status==='open'&&!r.winner,'unpaid hold expired and released');row.protectedFailures++}
    else{
     const w=r.winner
     S.hold={id:uid(),rid:r.id,until:r.until,address:mockAddress,payment:'ready',groups:[{m:w.m,lines:w.lines.map(l=>({...l,total:l.amount})),goods:w.goods,ride:r.ride,fee:w.fee}]}
     check(payHold(),'Bargain checkout converts')
     check(r.status==='converted'&&r.accepted?.id===w.id,'accepted offer retained')
     check(reorderPlan(last).every(x=>x.reason),'unmapped Bargain lines cannot silently reorder')
    }
   }else if(kind===8){
    S.prefs.history=true;S.recent=[p.id];S.prefs.repeat.recommend=false
    check(recommendationSection()==='','recommendations disabled')
    S.user=false;check(activityEntries().length===0&&recommendationSection()===''&&watchList()==='','signed out private activity hidden')
    S.user=true;delete S.recent;delete S.prefs.repeat;repeatPrefs()
   }else if(m%2===0||kind===1||kind===9||kind===5||kind===7){
    if(kind===1&&last&&m>0){
     const plan=reorderPlan(last)
     check(plan.length&&plan.every(x=>!x.reason),'eligible previous order maps exact variant')
     for(const item of plan)check(addLine(item.p.id,item.l.v,item.l.qty),'reorder adds current price')
     row.reorders++
    }else check(addLine(p.id,variant,1),'add available catalogue item')
    if(kind===9){const other=prod((p.m===3)?5:3);refill(other,0);check(addLine(other.id,0,1),'second merchant adds')}
    if(kind===4){S.plans[p.m]=1;S.stairs=1;check(!begin(),'unsupported bulky stairs blocked');row.protectedFailures++;S.stairs=0}
    if(kind===5){S.network='offline';check(!begin(),'offline checkout blocked');row.protectedFailures++;S.network='online'}
    check(begin(),'valid checkout held')
    const mode=kind===5?(m%3===0?'unknown':'fail'):'success'
    check(payHold(mode,mode==='unknown'),'payment completes after validated recovery')
    if(kind===7&&last){
     const t={id:uid(),key:'order',ctx:last.id,reason:'Request a return',details:'Fictional case',at:now()}
     S.tickets.unshift(t);row.cases++
     check(orderCase(last,t.id)===t,'case scoped to order')
     check(last.payment==='Confirmed','request alone does not refund payment')
    }
    if(kind===2&&last){
     const l=reviewCandidates(last)[0]
     check(!!l,'completed purchase review eligible')
     if(l){S.reviews??=[];S.reviews.unshift({order:last.id,m:+last.m,pid:l.id,rating:4,text:'Fictional cohort review',at:now()});row.reviews++;check(!reviewCandidates(last).some(x=>x.id===l.id),'one review per purchased item')}
    }
   }
   check(!volatile,'storage remained available')
   persist()
   const saved=restore()
   check(saved.orders.length===S.orders.length&&saved.alerts.length===S.alerts.length,'tab snapshot restores history')
   check(JSON.stringify(saved.prefs)===JSON.stringify(S.prefs),'preferences restore')
   if(S.orders.length)check(S.orders.every(o=>o.payment==='Confirmed'),'only paid orders created')
  }
  row.activeEnd=activityEntries().length
  const needs=[
   ['I need alerts while the app is closed, not only when I reopen it.'],
   ['I want to repeat purchases across devices and compare actual household spending.'],
   ['Show real fit and photo reviews from other verified buyers, not only my own demo reviews.'],
   ['I can browse nationally but still cannot order in my region. Tell me when my area launches.'],
   ['I need a confirmed bulky delivery slot and charges for stairs or installation before I pay.'],
   ['Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks.'],
   ['Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed.'],
   ['Tell me when a real cancellation, refund or return is approved, with a support response deadline.'],
   ['Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab.'],
   ['Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket.']
  ]
  row.complaints=needs[kind]
  if(row.failures.length)row.complaints.unshift('Automated scenario failed: '+row.failures[0])
  return row
 },{j,cohorts})
 rows.push(row)
 if((j+1)%10===0)console.log('Completed',j+1,'of 100 fictional 24-month journeys')
 }
 assert.deepEqual(errors,[])
 const totals=Object.fromEntries(['visits','checkouts','orders','completed','watchAlerts','reorders','reviews','cases','protectedFailures','paymentRecoveries','bargainReservations','checks'].map(k=>[k,rows.reduce((n,r)=>n+r[k],0)]))
 const failures=rows.flatMap(r=>r.failures.map(f=>({id:r.id,failure:f})))
 const report={method:'100 independently seeded logical shoppers in Chromium; 24 simulated monthly visits each; actual application domain functions, deterministic scenarios. No actual customers, elapsed time, traffic, or market forecast.',totals,failures,rows}
 fs.writeFileSync(process.env.REPORT||'/tmp/lm-two-year-cohort.json',JSON.stringify(report,null,2))
 console.log(JSON.stringify({totals,failures:failures.slice(0,20),failedChecks:failures.length},null,2))
 assert.equal(failures.length,0)
 await b.close()
}
run().catch(e=>{console.error(e);process.exitCode=1})
