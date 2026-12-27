// Repeat-shopping review features. All activity is synthetic and scoped to this tab.
const repeatPrefs=()=> S.prefs.repeat ||= {sizes:{},shops:[],categories:[],recommend:false}
const watchKey=(p,v)=>p.id+':'+v
function watched(p,v){return S.user&&S.watches?.[watchKey(p,v)]}
function watchButton(p,v){
 return S.user?B('watch:'+p.id+':'+v,watched(p,v)?'Stop stock & price alerts':'Watch price & stock','btn soft','aria-pressed="'+!!watched(p,v)+'"'):''
}
actions.watch=(i,v)=>{
 const p=prod(i);v=Number(v)
 if(!canWrite()||!visible(p)||!Number.isInteger(v)||p.options[v]==null)return toast('Sign in and reconnect to watch this item.')
 S.watches??={};const k=watchKey(p,v)
 if(S.watches[k])delete S.watches[k]
 else S.watches[k]={id:p.id,v,option:p.options[v],price:unit(p,v),stock:stock(p,v)>0}
 render();toast(S.watches[k]?'In-app alerts enabled for this selection':'Watch removed')
}
function checkWatches(){
 if(!S.user||!online()||S.scenario!=='normal')return
 for(const w of Object.values(S.watches||{})){
  const p=prod(w.id)
  if(!visible(p)||S.blocked.includes(String(p.m))||p.options[w.v]!==w.option)continue
  const currentPrice=unit(p,w.v),available=stock(p,w.v)>0
  const link='product/'+p.id+'?variant='+encodeURIComponent(w.option)
  if(currentPrice<w.price)notify(p.name+' · '+w.option+' price dropped to '+price(currentPrice),link,'Shopping')
  if(available&&!w.stock)notify(p.name+' · '+w.option+' back in stock',link,'Shopping')
  w.price=currentPrice;w.stock=available
 }
}
function watchList(){
 if(!S.user)return ''
 const entries=Object.values(S.watches||{})
 return entries.length?box('<h2>Watching for changes</h2><small>In-app demo alerts only; changes are checked when browsing or reconnecting.</small>'+
 entries.map(w=>{
  const p=prod(w.id),ok=visible(p)&&p.options[w.v]===w.option
  return '<div class="between line"><div>'+ (ok?A('product/'+p.id+'?variant='+encodeURIComponent(w.option),esc(p.name),'link'):'Unavailable listing')+'<small>'+esc(w.option)+' · '+(ok?price(unit(p,w.v)):'Unavailable')+'</small></div>'+B('unwatch:'+w.id+':'+w.v,'Remove','link')+'</div>'
 }).join('')):''
}
actions.unwatch=(i,v)=>{if(!S.user)return;delete (S.watches||{})[i+':'+v];render()}
actions.follow=(i)=>{
 if(!canWrite()||!eligible(i)||S.blocked.includes(String(i)))return toast('Shop unavailable.')
 const p=repeatPrefs(),m=+i
 p.shops=p.shops.includes(m)?p.shops.filter(x=>x!==m):[...p.shops,m]
 render()
}
function followButton(m){return S.user?B('follow:'+m.id,(S.prefs.repeat?.shops||[]).includes(m.id)?'Unfollow shop':'Follow shop','btn soft','aria-pressed="'+(S.prefs.repeat?.shops||[]).includes(m.id)+'"'):''}
function preferencePage(){
 const p=repeatPrefs()
 return title('My shopping preferences','account')+'<div class="narrow stack">'+box('<h2>Make shopping easier</h2><p>Optional preferences stay in this demo tab. They never automatically select a purchase or send marketing.</p>'+field('repeat-preferences','repeatPrefs',
 select('shoe','Preferred shoe size',[['','Not set'],...['UK 6','UK 7','UK 8','UK 9'].map(x=>[x,x])],p.sizes.shoe||'')+
 select('clothing','Preferred clothing size',[['','Not set'],...['S','M','L','XL'].map(x=>[x,x])],p.sizes.clothing||'')+
 '<h3>What do you like shopping for?</h3>'+cats.map((x,i)=>'<label class="row"><input type="checkbox" name="category'+i+'" '+(p.categories.includes(i)?'checked':'')+'>'+esc(x)+'</label>').join('')+
 '<label class="row"><input name="recommend" type="checkbox" '+(p.recommend?'checked':'')+'> Show personalised picks on Home</label>'+sub('Save preferences')))+
 box('<h2>Followed shops</h2>'+(p.shops.filter(i=>eligible(i)).map(i=>'<div class="between">'+A('shop/'+i,esc(seller(i).name),'link')+B('follow:'+i,'Unfollow shop','link')+'</div>').join('')||'<p>Follow a shop from its storefront.</p>'))+
 box('<h2>Privacy</h2><p>Clear sizes, categories and followed shops at any time. This does not remove orders or your saved items.</p>'+B('clearRepeat','Clear preferences','btn soft'))+'</div>'
}
forms.repeatPrefs=d=>{
 if(!canWrite())return toast('Reconnect to save preferences.')
 const p=repeatPrefs()
 p.sizes={shoe:['UK 6','UK 7','UK 8','UK 9'].includes(d.shoe)?d.shoe:'',clothing:['S','M','L','XL'].includes(d.clothing)?d.clothing:''}
 p.categories=cats.map((_,i)=>i).filter(i=>d['category'+i]==='on');p.recommend=d.recommend==='on'
 render();toast('Shopping preferences saved')
}
actions.clearRepeat=()=>{if(!S.user)return;delete S.prefs.repeat;render();toast('Shopping preferences cleared')}
function preferredSize(p){
 if(!S.user||p.options.length<2)return ''
 const size=S.prefs.repeat?.sizes?.[p.options[0].startsWith('UK')?'shoe':'clothing']
 return size&&p.options.includes(size)?'<small>Preferred size: '+esc(size)+'. '+A('product/'+p.id+'?variant='+encodeURIComponent(size),'Choose preferred size','link')+'</small>':''
}
function recommendationSection(){
 const p=S.prefs.repeat
 if(!S.user||!p?.recommend)return ''
 const matches=publicList().filter(x=>(p.categories.includes(x.c)||p.shops.includes(x.m))&&hasStock(x)&&!S.blocked.includes(String(x.m))&&(S.area!==0||local(x.m))).slice(0,4)
 return matches.length?head('Picked for your preferences','preferences','Edit preferences')+'<small>Based only on the categories and shops you chose.</small>'+cards(matches):''
}
function reorderPlan(o){
 if(!S.user||!o||!completed(o)||o.issue||o.cancelled)return []
 return o.lines.map((l,j)=>{
  const p=prod(l.id),mapped=p&&Number.isInteger(l.v)&&p.options[l.v]===l.option&&+p.m===+o.m
  const existing=mapped?S.cart.find(x=>x.id===p.id&&x.v===l.v):null
  const reason=!mapped?'Item or exact variant cannot be identified':!visible(p)||!local(p.m)?'Unavailable in your area':S.blocked.includes(String(p.m))?'Shop blocked':stock(p,l.v)<l.qty+(existing?.qty||0)?'Not enough stock':existing&&existing.amount!==unit(p,l.v)?'Update existing cart price first':''
  return {key:j,l,p,reason,amount:mapped?unit(p,l.v):null}
 })
}
actions.reorder=i=>{
 const o=byId(S.orders,i),plan=reorderPlan(o)
 if(!plan.length)return toast('Only completed orders with a recorded catalogue selection can be reordered.')
 modal('Buy again · review current prices',field('repeat-order','repeatOrder',
 '<input type="hidden" name="order" value="'+esc(i)+'">'+plan.map(a=>'<label class="row"><input type="checkbox" name="line'+a.key+'" '+(a.reason?'disabled':'checked')+'><div><strong>'+esc(a.l.name)+'</strong><small>'+esc(a.l.option||'Original offer')+' · × '+a.l.qty+' · '+esc(a.reason||price(a.amount)+' each')+'</small></div></label>').join('')+
 '<small>Current products, stock and prices are checked again when you add. No charge or reservation is created; delivery is quoted separately.</small>'+sub('Add selected items to cart')))
}
forms.repeatOrder=d=>{
 const o=byId(S.orders,d.order),selected=reorderPlan(o).filter(x=>d['line'+x.key]==='on')
 if(!canWrite()||S.hold||interruptedReceipt()||!selected.length||selected.some(x=>x.reason))return toast('Check selected items, your connection and pending checkout.')
 const old=structuredClone(S.cart)
 for(const a of selected){if(!addLine(a.p.id,a.l.v,a.l.qty)){S.cart=old;return toast('Cart unchanged. Check available stock and price.')}}
 dlg.close();go('cart');toast('Added available items at current prices')
}
function reorderLink(o){return completed(o)&&!o.issue&&!o.cancelled?soft('reorder:'+o.id,'Buy again'):''}
function reviewEntries(m,i){
 return (S.reviews||[]).filter(r=>r.m===+m&&(i==null||r.pid===+i))
}
function reviewSummary(m,i){
 const entries=reviewEntries(m,i)
 if(!entries.length)return '<p>No purchase-linked demo reviews yet.</p>'
 return '<p><b>'+ (sum(entries,r=>r.rating)/entries.length).toFixed(1)+' / 5</b> · '+entries.length+' simulated purchase review'+(entries.length===1?'':'s')+'</p>'+
 entries.slice(0,4).map(r=>'<div class="line stack"><strong>'+r.rating+' / 5 · Demo purchase completed</strong><p>'+esc(r.text)+'</p>'+(typeof r.photo==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r.photo)?'<img class="review-photo" src="'+r.photo+'" alt="Sample review attachment">':'')+'<small>Fictional customer review · '+when(r.at)+'</small></div>').join('')
}
function reviewCandidates(o){
 if(!S.user||!o||!completed(o)||o.issue||o.cancelled)return []
 return o.lines.filter(l=>Number.isInteger(l.id)&&prod(l.id)&&+prod(l.id).m===+o.m&&!(S.reviews||[]).some(r=>r.order===o.id&&r.pid===l.id))
}
actions.reviewOrder=i=>{
 const o=byId(S.orders,i),ls=reviewCandidates(o)
 if(!ls.length)return toast('No eligible unreviewed items in this completed demo order.')
 modal('Review your demo purchase',field('purchase-review','purchaseReview','<input type="hidden" name="order" value="'+esc(i)+'">'+select('product','Item',ls.map(l=>[l.id,l.name]),ls[0].id)+select('rating','Rating',[[5,'5 · Excellent'],[4,'4 · Good'],[3,'3 · OK'],[2,'2 · Poor'],[1,'1 · Bad']],5)+'<label>Review (fictional details only)<textarea name="review" maxlength="300" required></textarea></label><label>Optional sample photo (PNG, JPG, WebP · max 160 KB)<input type="file" name="photo" accept="image/png,image/jpeg,image/webp"></label><small>Only use fictional sample photos. It stays in this tab, not public or uploaded. Real customer photos need secure storage and moderation.</small>'+sub('Save demo review')))
}
forms.purchaseReview=async d=>{
 const o=byId(S.orders,d.order),l=reviewCandidates(o).find(l=>l.id===+d.product),rating=+d.rating,text=String(d.review||'').trim()
 if(!canWrite()||!l||!Number.isInteger(rating)||rating<1||rating>5||!text||text.length>300)return toast('Review unavailable; check completed purchase and details.')
 const state=S,file=d.photo
 let photo
 if(file instanceof File&&file.size){
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>160*1024)return toast('Choose a PNG, JPG or WebP under 160 KB.')
  if((S.reviews||[]).filter(r=>r.photo).length>=8)return toast('Demo photo limit reached. Submit a text review instead.')
  try{
   const bitmap=await createImageBitmap(file);bitmap.close()
   photo=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})
  }catch{return toast('This image could not be opened. Choose another sample photo.')}
 }
 if(S!==state||!canWrite()||!reviewCandidates(o).some(x=>x.id===l.id))return toast('Review state changed; check the purchase again.')
 S.reviews??=[];S.reviews.unshift({order:o.id,m:+o.m,pid:l.id,rating,text,at:now(),...(photo?{photo}:{})});dlg.close();render();toast('Demo review recorded')
}
function reviewLink(o){return reviewCandidates(o).length?soft('reviewOrder:'+o.id,'Review purchased item'):''}
// Quote and delivery estimate are explicitly preview data, not a real courier promise.
function trackingEstimate(o){
 if(completed(o)||o.cancelled)return ''
 if(o.delay)return '<small>Previous estimate withdrawn while delayed. Await the next merchant/LocalRide update.</small>'
 if(o.issue)return '<small>Estimate unavailable during merchant review.</small>'
 return o.estimate?'<small>Demo '+(o.ride?'delivery':'ready for collection')+' estimate: '+when(o.estimate)+' · not guaranteed.</small>':'<small>Timing unconfirmed. Await a shop/LocalRide update.</small>'
}
actions.estimateOrder=i=>{
 const o=byId(S.orders,i)
 if(!canWrite()||!o||completed(o)||o.delay||o.issue||o.cancelled||o.step<1)return toast('No estimate can be issued for this order.')
 const eta=now()+(o.ride?120:60)*min
 if(o.estimate&&o.estimate>=now()&&Math.abs(o.estimate-eta)<min)return toast('Estimate already recorded.')
 o.estimate=eta;o.events.push({title:'Demo estimate updated',date:now()});notify('Estimated '+(o.ride?'delivery':'collection readiness')+' · '+i,'order/'+i,'Order');render()
}
function caseProgress(t){
 const stages=['Submitted','Under review','Awaiting customer evidence','Review decision recorded']
 const ix=Number(t.reviewStep)||0
 return '<div class="stack case-progress"><strong>Case status: '+stages[ix]+'</strong><ol class="timeline">'+stages.slice(0,ix+1).map((s,i)=>'<li>'+s+'<small>'+when(i===0?t.at:t.reviewTimes?.[i-1]||t.at)+'</small></li>').join('')+'</ol>'+
 (ix<3?B('caseNext:'+t.id,'Simulate next case update','btn soft'):'<small>Demo review recorded. A real return, refund or cancellation is not confirmed.</small>')+'</div>'
}
actions.caseNext=i=>{
 const o=currentSupportOrder(),t=orderCase(o,i)
 if(!canWrite()||!t||t.reviewStep>=3)return toast('Case update unavailable.')
 t.reviewStep=(t.reviewStep||0)+1;t.reviewTimes??=[];t.reviewTimes.push(now());notify('Case #'+i+' status updated','order/'+o.id,'Support');render()
}
function repeatMilestone(){
 const orders=S.orders.filter(o=>completed(o)&&!o.cancelled).length
 return box('<h2>Your shopping activity</h2>'+pair('Completed demo orders',String(orders))+'<small>No loyalty points or discounts are promised. Rewards require an approved and sustainable business model.</small>')
}
Object.assign(views,{preferences:preferencePage})

actions.watchDemo=mode=>{
 if(!S.user||!online())return toast('Reconnect to use the preview.')
 const w=Object.values(S.watches||{})[0],p=w&&prod(w.id)
 if(!p||!visible(p)||p.options[w.v]!==w.option)return
 if(mode==='price')p.price=Math.max(100,p.price-1000)
 else {if(p.options.length===1)p.stock=p.stock?0:3;else {p.counts??={};p.counts[w.v]=stock(p,w.v)?0:3}}
 dlg.close();render()
}

// A duplicated tab may inherit sessionStorage, including a pending payment snapshot.
// Use an origin-scoped lease to isolate duplicate preview tabs rather than sharing payment state.
const previewLeaseKey='lm-review-tab-lease-v1'
let previewReady=false,duplicatePreview=false
async function startPreviewSession(){
 const finish=()=>{previewReady=true;render(true)}
 const makeToken=()=>globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random()
 let token
 try{
  token=sessionStorage.getItem(previewLeaseKey)||makeToken()
  sessionStorage.setItem(previewLeaseKey,token)
 }catch{volatile=true;finish();return}
 const isolate=()=>{
  // Clear only the copied tab's state, never touch the original tab or its payment.
  S=seed();scrolls={};duplicatePreview=true
  sessionStorage.setItem(previewLeaseKey,makeToken());persist()
 }
 if(!navigator.locks?.request){
  if(window.opener&&S.user)try{isolate()}catch{volatile=true}
  finish();return
 }
 const claim=()=>navigator.locks.request('localmarket-review/'+token,{ifAvailable:true},async lock=>{
  if(!lock){
   isolate()
   token=sessionStorage.getItem(previewLeaseKey)
   // Claim a new token and finish only when the duplicate owns its own lease.
   return claim()
  }
  finish()
  // The browser releases this lease on document destruction, including ordinary reload.
  await new Promise(()=>{})
 })
 claim().catch(()=>{
  if(window.opener&&S.user)try{isolate()}catch{volatile=true}
  finish()
 })
}
