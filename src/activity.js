// Tab-private, simulated activity. Keep distinct merchants and accepted quote history separate.
let dockOpen=false,dockKey='',dockSignature=''
function acceptedThread(o){
 const r=o?.bargainId&&req(o.bargainId)
 return r?.accepted&&S.threads.find(t=>t.owner==='naledi'&&+t.m===+o.m&&t.context==='request/'+r.id&&t.offerId===r.accepted.id)
}
function activityEntries(){
 if(!S.user)return []
 const list=[]
 const add=(e)=>{e.t=S.threads.find(t=>t.owner==='naledi'&&+t.m===+e.m&&t.context===e.context&&t.offerId===e.offerId);list.push(e)}
 if((S.hold&&!S.hold.rid)||interruptedReceipt())add({key:'checkout',title:'Checkout',status:unresolved()||interruptedReceipt()?'Check original payment':'Reservation held',until:!unresolved()&&!interruptedReceipt()?S.hold?.until:null,target:'checkout'})
 for(const o of S.orders.filter(o=>!completed(o)&&o.cancelled!==true))add({key:'order/'+o.id,title:seller(o.m).name,status:o.events.at(-1).title,target:'order/'+o.id,m:o.m,context:'order/'+o.id,ref:o.id,previous:acceptedThread(o)})
 for(const r of S.requests){
  if(r.status==='reserved'&&r.winner){const o=r.winner;add({key:'reserved/'+r.id,title:seller(o.m).name,status:bargainPaymentPending(r)?'Payment under review':'Bargain reserved',until:bargainPaymentPending(r)?null:r.until,target:'request/'+r.id,m:o.m,context:'request/'+r.id,offerId:o.id,ref:'Bargain '+r.id,resume:r.id})}
  else if(r.status==='open'){
   const offers=r.offers.filter(o=>o.status==='pending'&&o.expires>now())
   if(!offers.length)add({key:'request/'+r.id,title:'Bargain '+r.id,status:'Waiting for responses',target:'request/'+r.id,until:r.expires})
   for(const o of offers)add({key:'offer/'+o.id,title:seller(o.m).name,status:'Bargain offer available',target:'offer/'+r.id+'/'+o.id,until:o.expires,m:o.m,context:'request/'+r.id,offerId:o.id,ref:'Offer '+o.id})
  }
 }
 return list
}
function refreshNavBadges(){
 for(const [path,label,n] of [['messages','Inbox',S.user?S.threads.filter(t=>t.owner==='naledi'&&t.unread).length:0],['notifications','Alerts',S.user?S.alerts.filter(a=>!a.read).length:0]])
 for(const a of root.querySelectorAll('header a[href="#'+path+'"]')){
  a.setAttribute('aria-label',label+(n?' '+n:''))
  let b=a.querySelector('.count')
  if(n){if(!b){b=document.createElement('b');b.className='count';a.append(b)}b.textContent=n}else b?.remove()
 }
}
const dockEntry=()=>activityEntries().find(e=>e.key===dockKey)
function dockMessages(t,retry=true){
 return t?.messages.map(x=>'<div class="bubble '+(x.mine?'mine':'')+'">'+esc(x.text)+'<small>'+esc(x.status)+' · '+when(x.at)+'</small>'+(retry&&x.status==='Failed'?B('dockRetry:'+t.id+':'+x.id,'Retry','link'):'')+'</div>').join('')||'<p>No messages yet.</p>'
}
function refreshActivity(force=false){
 const el=$('#activity-dock');if(!el)return
 refreshNavBadges()
 const entries=activityEntries()
 if(!entries.length||document.body.classList.contains('lm-blocking')){
  if(!entries.length){dockOpen=false;dockKey=''}
  el.hidden=true;el.replaceChildren();dockSignature='';return
 }
 if(!entries.some(e=>e.key===dockKey))dockKey=(entries.find(e=>e.resume)||entries[0]).key
 const e=entries.find(x=>x.key===dockKey)
 const unread=[...new Set(entries.flatMap(x=>[x.t,x.previous]).filter(Boolean))].filter(t=>t.unread).length
 const sensitive=['checkout','fulfilment','auth','thread'].includes(page)
 if(sensitive)dockOpen=false
 const panel=dockOpen&&!sensitive
 const signature=JSON.stringify([panel,dockKey,unread,entries.map(x=>[x.key,x.title,x.status,x.until,x.t?.id,x.t?.messages,x.previous?.messages]),online(),S.blocked])
 el.hidden=false
 if(!force&&signature===dockSignature)return
 const focus=el.contains(document.activeElement)?document.activeElement:null
 const focusName=focus?.name,focusAction=focus?.dataset.do
 const log=el.querySelector('.dock-log'), scroll=log?.scrollTop,atEnd=log&&log.scrollHeight-log.scrollTop-log.clientHeight<28
 dockSignature=signature
 const time=e.until?timer(e.until):''
 const canChat=e.m!=null&&eligible(e.m)&&!S.blocked.includes(String(e.m))
 el.innerHTML=panel?'<section class="dock-panel" aria-label="Active shopping conversation"><div class="dock-heading"><div><small>ACTIVE SHOPPING · DEMO</small><strong>'+esc(e.title)+'</strong></div>'+B('dockToggle',ic('close'),'icon','aria-label="Minimize activity"')+'</div>'+
 (entries.length>1?select('dockChoice','Switch activity',entries.map(x=>[x.key,x.title+' · '+(x.ref||x.status)]),dockKey):'')+
 '<div class="dock-status"><strong>'+esc(e.status)+'</strong> '+time+'<div class="row">'+A(e.target,'View '+(e.context?.startsWith('order/')?'order':'details'),'link')+(e.resume?B('handoff:'+e.resume,'Resume checkout','link'):e.key==='checkout'?A('checkout','Resume checkout','link'):'')+'</div></div>'+
 (canChat?'<div class="dock-log stack" role="log" aria-label="Conversation">'+(e.previous?'<details><summary>Accepted Bargain conversation</summary>'+dockMessages(e.previous,false)+'</details>':'')+dockMessages(e.t)+'</div>'+
 (e.t?field('dock-send','dockSend','<label>Message<input name="dockMsg" autocomplete="off" maxlength="300" required placeholder="Ask the shop…" value="'+esc(e.t.draft||'')+'"></label>'+sub('Send')):B('dockStart','Start chat','btn'))+(e.t?A('thread/'+e.t.id,'Open full conversation','link'):''):'<small>'+(e.m!=null?'Messaging unavailable for this shop.':'No merchant conversation yet.')+'</small>')+'</section>':
 '<button type="button" class="dock-chip" data-do="dockToggle" aria-label="'+(sensitive?'View active shopping details':'Open active shopping chat')+'" aria-expanded="false">'+ic('messages',22)+'<span><b>'+esc(entries.length>1?'Activity · '+entries.length:e.title)+'</b><small>'+esc(e.until?'Time remaining':e.status)+'</small></span>'+time+(unread?'<span class="dock-unread">'+unread+'</span>':'')+'</button>'
 const next=el.querySelector('.dock-log')
 if(next)next.scrollTop=log&&!atEnd?scroll:next.scrollHeight
 if(focusName)el.querySelector('[name="'+focusName+'"]')?.focus({preventScroll:true})
 else if(focusAction)Array.from(el.querySelectorAll('[data-do]')).find(n=>n.dataset.do===focusAction)?.focus({preventScroll:true})
}
actions.dockToggle=()=>{
 if(!S.user)return
 if(['checkout','fulfilment','auth','thread'].includes(page)){const e=dockEntry();if(e)go(e.target);return}
 dockOpen=!dockOpen
 const e=dockEntry();if(dockOpen&&e?.t)e.t.unread=false
 refreshActivity(true);persist();$('#activity-dock [data-do="dockToggle"]')?.focus({preventScroll:true})
}
actions.dockStart=()=>{
 const e=dockEntry()
 if(!e||e.m==null||!canWrite()||!eligible(e.m)||S.blocked.includes(String(e.m)))return toast('Messaging unavailable.')
 if(e.offerId&&!quotedOffer({m:e.m,context:e.context,offerId:e.offerId}))return
 if(!e.t)S.threads.unshift({id:uid(),m:String(e.m),context:e.context,offerId:e.offerId,owner:'naledi',messages:[]})
 refreshActivity(true);persist();$('#dock-send input')?.focus()
}
forms.dockSend=d=>{const e=dockEntry();if(e?.t&&dockOpen)sendThread(e.t,d.dockMsg)}
actions.dockRetry=(i,k)=>{const e=dockEntry();if(dockOpen&&e?.t?.id===i)deliver(e.t,byId(e.t.messages,k))}
document.addEventListener('change',({target})=>{
 if(target.name!=='dockChoice'||!activityEntries().some(e=>e.key===target.value))return
 dockKey=target.value;if(dockEntry()?.t)dockEntry().t.unread=false;refreshActivity(true);persist()
})
document.addEventListener('input',({target})=>{
 if(target.name!=='dockMsg'||target.form?.id!=='dock-send')return
 const t=dockEntry()?.t;if(!S.user||!t||S.blocked.includes(t.m))return
 if(validMessage(target.value))t.draft=target.value;else delete t.draft;persist()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dockOpen&&!dlg.open){dockOpen=false;refreshActivity(true);$('#activity-dock .dock-chip')?.focus()}})
