// Executes the shipped mock state transitions in a disposable in-memory tab.
const fs = require('fs'),
  vm = require('vm'),
  assert = require('node:assert/strict')
const ctx = vm.createContext({
  assert,
  console,
  structuredClone,
  Intl,
  URLSearchParams,
  sessionStorage: { getItem: () => null, setItem: () => {} },
  document: { addEventListener() {} },
  setInterval() {},
  actions: {},
  forms: {},
  views: {},
  go() {},
  render() {},
  toast() {},
  modal() {},
  dlg: { close() {} },
  page: 'home',
  id: '',
  q: new URLSearchParams(),
})
for (const n of ['domain', 'discovery', 'bargain', 'commerce', 'private'])
  vm.runInContext(fs.readFileSync('src/' + n + '.js', 'utf8'), ctx)
vm.runInContext(
  `
let passed=0
function test(title,run){S=seed();S.user=true;run();console.log('PASS',title);passed++}
function bundle(all=1,ride=1){
 const r={id:uid(),limit:500000,all,ride,lines:['Fridge','Cupboard','Bed'].map(x=>newLine(x)),expires:now()+1440*min,status:'open',offers:[]}
 S.requests.push(r);offers(r);return r
}
function cart2(){assert(addLine(0,0,1));assert(addLine(1,1,1))}
function held(){cart2();assert(begin());return S.hold}
function charge(h,result='success'){S.payMode=result;assert(pay(h.id));return conclude(h.id,h.attempt)}
test('cents and rounding inputs',()=>{assert.equal(cents('1,05'),105);assert.equal(cents('12.345'),null);assert.equal(cents('-1'),null)})
test('merchant fee only and refund-adjusted commission',()=>{const t=totals(500000,35000,100000,1000);assert.deepEqual([t.commission,t.merchant,t.customer],[20000,379000,435000]);assert.equal(totals(500000,35000).processor,null)})
test('guest cannot pay or reserve',()=>{cart2();const r=bundle();S.user=false;assert(!begin());assert(!exact(r))})
test('unsupported shop and customer area',()=>{assert(!addLine(10,0,1));cart2();S.area=2;assert(!begin());assert(!exact(bundle()))})
test('inactive seller and second-hand scope',()=>{seller(2).active=false;assert(!visible(prod(2)));assert(!exact(bundle()));seller(2).active=true;seller(2).used=false;assert(!addLine(2,0,1));assert(visible(prod(8)))})
test('expiry of seller before pay',()=>{let h=held();seller(0).active=false;assert(!pay(h.id))})
test('variant limits',()=>{assert(!addLine(1,3,1));assert.equal(unit(prod(1),2),69900);assert(!addLine(1,0,7))})
test('stock lost on second group prevents entire checkout',()=>{cart2();prod(1).stock=0;assert(!begin());assert.equal(S.cart.length,2);assert(!S.hold)})
test('price change after hold',()=>{let h=held();prod(0).price++;assert(!pay(h.id));assert.equal(S.orders.length,0)})
test('blocked stairs and unknown LocalRide quote',()=>{cart2();S.plans[0]=1;S.destination=1;S.stairs=1;assert(!begin());S.stairs=0;S.scenario='quote';assert(!begin());S.scenario='normal';assert(begin());S.scenario='quote';assert(!pay(S.hold.id))})
test('ordinary hold expires without emptying cart',()=>{let h=held();S.offset+=16*min;tick();assert(!pay(h.id));assert.equal(S.cart.length,2);assert(begin())})
test('ordinary checkout duplicate submit and callback',()=>{let h=held();assert(!begin());assert(pay(h.id));assert(!pay(h.id));assert(conclude(h.id,h.attempt));assert(!conclude(h.id,h.attempt));assert.equal(S.orders.length,2);assert.equal(S.receipts.length,1)})
test('failed payment and stale callback',()=>{let h=held();assert(!charge(h,'fail'));let old=h.attempt;assert(pay(h.id));assert(!conclude(h.id,old));assert(conclude(h.id,h.attempt))})
test('unknown payment survives expiry and reconciles once',()=>{let h=held();assert(!charge(h,'unknown'));S.offset+=20*min;tick();assert(unresolved());assert(!pay(h.id));assert(conclude(h.id,h.attempt,true));assert(!conclude(h.id,h.attempt,true))})
test('offline changes no orders',()=>{let h=held();S.network='offline';assert(!pay(h.id));assert(!exact(bundle()));assert.equal(S.orders.length,0)})
test('one child issue after payment preserves ledger',()=>{const h=held();assert(charge(h,'partial'));assert.equal(S.orders.filter(o=>o.issue).length,1);assert.equal(S.receipts[0].total,sum(S.orders,totalFor));assert(!stepOrder(S.orders[0],0))})
test('all-in exact known 4650 + 350',()=>{let r=bundle();assert(exact(r));assert.equal(r.winner.goods,465000);assert.equal(r.winner.fee,35000);assert(r.until-now()<=60*min)})
test('goods-only budget excludes delivery',()=>{let r=bundle(0);assert(exact(r));assert.equal(totalFor(r.winner),535000)})
test('all-in over ceiling or missing quote rejected',()=>{let r=bundle();assert(!live(r,propose(r,2,465000,45000,true)));assert(!live(r,propose(r,2,465000,null,true)));S.scenario='quote';assert(!exact(r))})
test('partial bundle and quantity changes rejected',()=>{let r=bundle(),o=r.offers[0];o.lines[0].qty=2;assert(!reserve(r,o));o.lines.shift();assert(!reserve(r,o))})
test('two exact events same turn',()=>{let r=bundle();assert(exact(r,6));assert(!exact(r,2));assert.equal(r.winner.m,6)})
test('exact beats late buyer',()=>{let r=bundle();assert(exact(r));assert(!reserve(r,r.offers[1]))})
test('buyer first, immutable snapshot and duplicate',()=>{let r=bundle(),o=r.offers[1];assert(reserve(r,o));let cost=r.winner.goods;o.goods=100;assert(!exact(r));assert(!reserve(r,o));assert.equal(r.winner.goods,cost)})
test('offer expires separately',()=>{let r=bundle();S.offset+=121*min;tick();assert(!reserve(r,r.offers[0]));assert(exact(r))})
test('expired request during valid hold',()=>{let r=bundle();S.offset+=1439*min;assert(exact(r));S.offset+=2*min;tick();assert.equal(r.status,'reserved');S.offset+=59*min;tick();assert.equal(r.status,'expired')})
test('unknown Bargain payment prevents reopening',()=>{let r=bundle();exact(r);actions.handoff(r.id);let h=S.hold;assert(!charge(h,'unknown'));S.offset+=61*min;tick();assert.equal(r.status,'reserved');assert(!exact(r,6));assert(conclude(h.id,h.attempt,true));assert.equal(r.status,'converted');assert.equal(S.orders.length,1);assert.equal(S.receipts[0].total,500000)})
test('same order event replay and unpaid handover denied',()=>{charge(held());let o=S.orders[0];assert(stepOrder(o,0));assert(!stepOrder(o,0));assert(!stepOrder(o,3));o.payment='Unknown';assert(!stepOrder(o,1))})
test('LocalRide assignment and collection differ, terminal cannot regress',()=>{cart2();S.plans[0]=1;S.destination=1;begin();charge(S.hold);let o=S.orders.find(x=>x.ride);for(let i=0;i<4;i++)assert(stepOrder(o,i));assert.equal(o.events.at(-1).title,'LocalRide assigned');for(let i=4;i<7;i++)assert(stepOrder(o,i));assert(completed(o));assert(!stepOrder(o,7));assert(!stepOrder(o,0))})
test('conversation ownership excludes other fixtures',()=>{S.threads.push({id:'x',owner:'someone else'});assert.equal(threadOf('x'),undefined)})
console.log(passed,'mock rules passed')
`,
  ctx,
)
