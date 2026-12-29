// Loaded only on the paired loopback server. The tab keeps the fictional buyer identity.
;(()=>{
  const kindFor=t=>Object.keys(localTypes).find(k=>localTypes[k][0]===Number(t.m))
  const reference=t=>t.context.startsWith('shop/')?'shop/'+kindFor(t):t.context
  async function post(body){
    S.chatBuyer??=crypto.randomUUID()
    persist()
    const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...body,buyer:S.chatBuyer}),signal:AbortSignal.timeout(5000)})
    if(!response.ok)throw Error(String(response.status))
    return response.json()
  }
  function redraw(){
    if(!S.user)return
    // Update only the counter outside chat so an incoming reply never resets a form.
    const count=S.threads.filter(t=>threadOf(t.id)&&t.unread).length
    for(const link of document.querySelectorAll('a.nav[href="#messages"]')){
      link.querySelector('.count')?.remove()
      link.setAttribute('aria-label',count?'Inbox '+count:'Inbox')
      if(count){
        const badge=document.createElement('b')
        badge.className='count'
        badge.textContent=count
        link.append(badge)
      }
    }
    if(dlg.open||!['thread','messages'].includes(page))return
    const input=$('#send [name=msg]')
    const options=$('.lc-head details')?.open
    const focused=input&&document.activeElement===input
    const searching=document.activeElement?.matches('.lc-filter input')
    render()
    if(searching)queueMicrotask(()=>document.querySelector('.lc-filter input')?.focus())
    if(options&&$('.lc-head details'))$('.lc-head details').open=true
    const fresh=$('#send [name=msg]')
    if(focused&&fresh){
      fresh.value=input.value
      fresh.focus({preventScroll:true})
      fresh.setSelectionRange(input.selectionStart,input.selectionEnd)
    }
  }
  function merge(t,row){
    const messages=row.messages.map(m=>({id:m.key,mine:m.from==='buyer',text:m.text,at:m.at,
      read:m.read,reply:m.reply,file:m.file,product:m.product,status:m.from==='buyer'?room.status(m):'Shop reply'}))
    const unseen=messages.some(m=>!m.mine&&!t.messages.some(x=>x.id===m.id&&!x.mine))
    const pending=t.messages.filter(m=>m.mine&&!messages.some(x=>x.mine&&x.id===m.id))
    t.shared=row.id
    t.label=row.label
    if(row.card!==undefined)t.card=row.card
    t.typing=row.typing
    t.unread=row.messages.some(m=>m.from==='shop'&&!m.read)
    t.messages=messages.concat(pending)
    if(unseen&&route!=='thread/'+t.id){
      t.unread=true
      notify('New shop reply','thread/'+t.id,'Message')
    }
  }
  let revision=0,polling=false
  async function sync(){
    if(!S.user||!navigator.onLine||!online()||polling)return
    if(!S.chatBuyer){if(offline){offline=false;redraw()}return}
    const start=revision
    polling=true
    try{
      const rows=await post({op:'list'})
      if(start!==revision||!S.user)return
      let changed=offline
      offline=false
      for(const row of rows){
        const t=S.threads.find(t=>threadOf(t.id)===t&&kindFor(t)===row.kind&&reference(t)===row.context&&(t.offerId??null)===row.offer)
        if(!t)continue
        if(row.blocked!==S.blocked.includes(t.m)){
          S.blocked=row.blocked?[...S.blocked,t.m]:S.blocked.filter(m=>m!==t.m)
          changed=true
        }
        if(row.blocked)continue
        room.ack(post,row,'buyer')
        const before=JSON.stringify(t)
        merge(t,row)
        if(before!==JSON.stringify(t))changed=true
      }
      if(changed){persist();redraw()}
    }catch{if(!offline){offline=true;redraw()}}
    finally{polling=false}
  }
  const room=window.ChatRoom
  let offline=false
  const heading=t=>t.context.startsWith('request/')?'Bargain #'+t.context.split('/')[1].slice(0,8):t.label||contextName(t.context)||'Product'
  function pane(t){
    const blocked=S.blocked.includes(t.m),name=seller(t.m).name
    const [topic,target]=t.context.split('/')
    const p=topic==='product'&&prod(target)
    const offer=quotedOffer(t)
    const initial=topic==='product'&&p?{available:p.stock,price:p.price}:null
    const card=t.card===undefined?initial:t.card
    let links=A(t.context,'View '+(topic==='request'?'Bargain':topic))
    if(p&&card)links+=A('new?item='+target,'Start a Bargain')
    if(offer){
      links+=A('offer/'+target+'/'+t.offerId,card?.status==='pending'?'Review offer':'View terms','lc-review')
      if(card?.status==='pending'&&offer.status==='pending')links+=B('decline:'+target+':'+t.offerId,'Decline','')
    }
    if(topic==='order')links+=A('support?order='+target,'Get help')
    const header='<div class="lc-head">'+A('messages',room.icon('back'),'','aria-label="Back to inbox"')+
      '<span class="lc-avatar">'+esc(name.split(/\s+/).map(s=>s[0]).join('').slice(0,2))+'</span><div><strong>'+esc(name)+
      '</strong><small>Local shop · '+(blocked?'Blocked':offline?'Offline':'Practice chat')+'</small></div>'+
      '<details><summary>Options</summary><div>'+B('block:'+t.id,blocked?'Unblock':'Block','')+
      A('support?thread='+t.id,'Report conversation')+'</div></details></div>'
    const log=room.log(t.shared||t.id,t.messages,m=>room.bubble(m,m.mine,
      m.status==='Failed'?B('resend:'+t.id+':'+m.id,'Retry',''):'',true),m=>!m.mine&&!m.read,!offline&&!blocked&&t.typing)
    const quick=['Is this available?','When can I collect?']
    const composer='<div class="lc-tools">'+B('shareListing',room.icon('bag')+' Share product','')+quick.map(s=>'<button type="button" data-suggest="'+s+'">'+s+'</button>').join('')+'</div>'+
      '<form id="send" class="lc-compose" data-form="send"><input name="msg" aria-label="Message" maxlength="300" autocomplete="off" required placeholder="Write a message…" value="'+esc(t.draft)+'">'+
      '<button>'+room.icon('send')+' Send</button></form>'
    return header+room.card({...t,label:t.label||heading(t),card},links,p?photo(p):'')+
      '<div role="status">'+(offline?'Connection interrupted. Your draft stays here.':'')+'</div>'+log+
      (blocked?note('Shop blocked.'):composer)
  }
  function draw(t){
    const rows=S.threads.filter(x=>threadOf(x.id)).sort((a,b)=>(b.messages.at(-1)?.at||0)-(a.messages.at(-1)?.at||0))
    const list=rows.map(x=>A('thread/'+x.id,room.icon(room.kind(x))+'<span>'+esc(seller(x.m).name)+'<small>'+esc(heading(x))+
        '</small><small>'+esc(x.draft?'Draft · '+x.draft:x.messages.at(-1)?.text||'Ask the shop')+'</small></span>'+
        (x.unread?'<em>New</em>':''),'lc-row','aria-current="'+(x===t)+'"')).join('')
    queueMicrotask(()=>{
      room.bind()
      room.search(S.chatBuyer,rows)
      if(t)room.extras({
        id:t.id,thread:t.shared,messages:t.messages,
        fetchFile:body=>post({...body,kind:kindFor(t)}),
        async sendFile(message){
          if(!canWrite()||!eligible(t.m)||threadOf(t.id)!==t||S.blocked.includes(t.m)||S.scenario==='chat')throw Error()
          revision++
          try{
            const row=await post({...envelope(t),...message})
            if(threadOf(t.id)===t){merge(t,row);persist();redraw()}
          }finally{revision++}
        }
      })
      document.querySelectorAll('[data-suggest]').forEach(b=>b.onclick=()=>{
        const input=$('#send input')
        if(!input.value)input.value=b.dataset.suggest
        input.focus()
        input.dispatchEvent(new Event('input',{bubbles:true}))
      })
      const input=$('#send input')
      if(input)input.oninput=()=>room.typing(post,t.shared,kindFor(t))
    })
    return room.layout(list||'<p>Open a product and choose Ask the shop.</p>',t?pane(t):'')
  }
  actions.shareListing=()=>{
    const t=threadOf(id)
    if(!t||!canWrite()||S.blocked.includes(t.m))return
    const items=publicList().filter(p=>p.m===Number(t.m))
    modal('Share a product', '<p>Choose a listing to send to this shop.</p><div class="stack">'+
      (items.map(p=>B('sendListing:'+p.id,esc(p.name+' · '+p.options[0])+' · '+price(p.price),'btn soft')).join('')||'No current listings.')+'</div>')
  }
  actions.sendListing=key=>{
    const t=threadOf(id),p=prod(key)
    if(!dlg.open||!t||!canWrite()||!p||p.m!==Number(t.m)||S.blocked.includes(t.m))return
    dlg.close()
    const pending=t.messages.find(x=>x.mine&&x.product?.id===p.id&&['Sending','Failed'].includes(x.status))
    if(pending)return pending.status==='Failed'?deliver(t,pending):toast('Already sending.')
    const message={id:uid(),text:'I’m asking about this listing.',product:{id:p.id,name:p.name,variant:p.options[0]},status:'Failed',mine:true,at:now()}
    t.messages.push(message)
    deliver(t,message)
  }
  views.messages=()=>draw()
  views.thread=()=>threadOf(id)?draw(threadOf(id)):missing()
  window.addEventListener('offline',()=>{offline=true;redraw()})
  function envelope(t){
      const [type,id]=t.context.split('/')
      const proof=type==='request'?req(id)?.secret:type==='order'?byId(S.orders,id)?.token:undefined
      return {op:'send',kind:kindFor(t),context:reference(t),offer:t.offerId,proof}
  }
  window.sharedChat={
    async send(t,x){
      if(!x.key)x.reply=room.takeReply(t.id)
      x.id=x.key??=crypto.randomUUID()
      x.status='Sending'
      persist()
      render()
      revision++
      try{
        if(!navigator.onLine||S.scenario==='chat')throw Error()
        const row=await post({...envelope(t),reply:x.reply,key:x.key,text:x.text,product:x.product?.id})
        if(threadOf(t.id)!==t)return
        // A later response may have already included this message.
        if(t.messages.includes(x))merge(t,row)
      }catch(e){
        x.status='Failed'
        toast(e.message==='404'?'Check this item or order in the local shop.':'Delivery unconfirmed. Retry safely when connected.')
      }finally{revision++;persist();redraw()}
    },
    async block(t,blocked=!S.blocked.includes(t.m)){
      if(!S.user||!online())return toast('Reconnect to change messaging.')
      try{
        revision++
        await post({op:'block',kind:kindFor(t),blocked})
        revision++
        S.blocked=blocked?[...new Set([...S.blocked,t.m])]:S.blocked.filter(m=>m!==t.m)
        persist()
        if(page==='settings')render()
        else redraw()
      }catch{toast('Block status unconfirmed. Reconnect and retry.')}
    }
  }
  setInterval(sync,2200)
  window.addEventListener('online',sync)
  window.addEventListener('focus',sync)
})()
