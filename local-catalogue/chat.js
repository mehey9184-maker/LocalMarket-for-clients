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
    const focused=input&&document.activeElement===input
    render()
    const fresh=$('#send [name=msg]')
    if(focused&&fresh){
      fresh.value=input.value
      fresh.focus({preventScroll:true})
      fresh.setSelectionRange(input.selectionStart,input.selectionEnd)
    }
  }
  function merge(t,row){
    const messages=row.messages.map(m=>({id:m.key,mine:m.from==='buyer',text:m.text,at:m.at,
      status:m.from==='buyer'?'Sent':'Shop reply'}))
    const unseen=messages.some(m=>!m.mine&&!t.messages.some(x=>x.id===m.id&&!x.mine))
    const pending=t.messages.filter(m=>m.mine&&!messages.some(x=>x.mine&&x.id===m.id))
    t.shared=row.id
    t.label=row.label
    t.messages=messages.concat(pending)
    if(unseen&&route!=='thread/'+t.id){
      t.unread=true
      notify('New shop reply','thread/'+t.id,'Message')
    }
  }
  let revision=0,polling=false
  async function sync(){
    if(!S.user||!S.chatBuyer||!navigator.onLine||!online()||polling)return
    const start=revision
    polling=true
    try{
      const rows=await post({op:'list'})
      if(start!==revision||!S.user)return
      let changed=false
      for(const row of rows){
        const t=S.threads.find(t=>threadOf(t.id)===t&&kindFor(t)===row.kind&&reference(t)===row.context&&(t.offerId??null)===row.offer)
        if(!t)continue
        if(row.blocked!==S.blocked.includes(t.m)){
          S.blocked=row.blocked?[...S.blocked,t.m]:S.blocked.filter(m=>m!==t.m)
          changed=true
        }
        if(row.blocked)continue
        const before=JSON.stringify(t)
        merge(t,row)
        if(before!==JSON.stringify(t))changed=true
      }
      if(changed){persist();redraw()}
    }catch{/* Keep the last confirmed conversation. */}
    finally{polling=false}
  }
  window.sharedChat={
    async send(t,x){
      const [type,id]=t.context.split('/')
      const proof=type==='request'?req(id)?.secret:type==='order'?byId(S.orders,id)?.token:undefined
      x.id=x.key??=crypto.randomUUID()
      x.status='Sending'
      persist()
      render()
      revision++
      try{
        if(!navigator.onLine||S.scenario==='chat')throw Error()
        const row=await post({op:'send',kind:kindFor(t),context:reference(t),offer:t.offerId,proof,key:x.key,text:x.text})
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
