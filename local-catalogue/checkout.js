// Loaded only in the loopback pair. Bargain reservations already have a server hold.
;(()=>{
  const standalone={...actions}
  let saving=false,tracking=false
  async function request(body){
    const r=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:AbortSignal.timeout(6000)})
    if(r.status===409)return r.json()
    if([404,422].includes(r.status))return {state:'unavailable'}
    if(!r.ok)throw Error('Checkout unavailable')
    return r.json()
  }
  function review(h){
    return h.groups.map(g=>({
      kind:Object.keys(localTypes).find(k=>localTypes[k][0]===g.m),
      m:g.m,goods:g.goods,ride:g.ride,fee:g.fee,destination:S.destination||0,stairs:!!h.stairs,
      lines:g.lines.map(({id,amount,qty})=>({id,amount,qty}))
    }))
  }
  async function submit(h,op){
    if(saving||S.hold!==h)return
    saving=true
    try{
      if(!online()||!navigator.onLine)throw Error()
      const result=await request({token:h.token,op,groups:op==='hold'?h.request:undefined,partial:h.result==='partial'})
      if(S.hold!==h)return
      if(result.state==='paid'){
        h.remote=result.orders
        h.attempt??=uid()
        h.payment='pending'
        if(h.result==='fail')h.result='success'
        finish(h.id,h.attempt,op!=='pay')
      }else if(result.state==='held'){
        h.until=result.until+S.offset
        delete h.sync
        h.payment='ready'
        persist()
        if(op==='hold')go('checkout')
        else render()
      }else{
        S.hold=null
        persist()
        go(h.rid?'request/'+h.rid:'cart')
        if(op!=='release')toast(result.state==='closed'?'Shop closed. Your basket is saved.':h.rid?'Check the latest Bargain status.':'Stock, hold or price changed. Please review your cart.')
      }
      tag=''
      loadCatalogue()
    }catch{
      if(S.hold!==h)return
      if(op==='pay'||op==='status')h.payment='unknown'
      persist()
      render()
      toast(h.sync?'Reconnecting to check your hold…':'Check the original payment when reconnected.')
    }finally{saving=false}
  }
  // The demo clock may advance ahead of the database. Release a simulated
  // expired hold too, without allowing the clock to cancel an uncertain payment.
  actions.clock=n=>{
    const h=S.hold
    if(h?.token&&!unresolved()&&!saving&&h.until<=now()+Number(n)*min){
      h.sync='release'
      submit(h,'release')
    }
    standalone.clock(n)
  }
  actions.begin=()=>{
    if(closedShops().length)return toast('Shop closed. Your basket is saved.')
    if(saving||!navigator.onLine||!S.sharedCatalogue||!begin())return toast('Recheck connection, delivery and stock.')
    const h=S.hold
    h.token=crypto.randomUUID()
    h.sync='hold'
    h.request=review(h)
    persist()
    submit(h,'hold')
  }
  actions.release=()=>{
    const h=S.hold
    if(!h?.token||h.rid)return standalone.release()
    if(saving||!canWrite()||unresolved()||h.sync)return toast('Reconnect and check checkout status first.')
    h.sync='release'
    persist()
    submit(h,'release')
  }
  actions.pay=k=>{
    const h=S.hold
    if(!h?.token)return standalone.pay(k)
    if(saving||!navigator.onLine||!pay(k))return render()
    render()
    setTimeout(()=>{
      if(S.hold!==h||h.payment!=='pending')return
      if(h.result==='fail')return finish(k,h.attempt)
      submit(h,'pay')
    },h.result==='slow'?5000:750)
  }
  actions.reconcile=k=>{
    const h=S.hold
    if(!h?.token)return standalone.reconcile(k)
    if(h.id===k&&h.payment==='unknown'&&canWrite())submit(h,'status')
  }
  const stepsByStatus={'Paid · demo':0,Accepted:1,Preparing:2,Ready:3,Collected:4,'Handed to LocalRide':5,Delivered:7}
  const sending=new Set()
  function updateOrders(token,result){
    let changed=false,updated=false
    for(const item of result.orders||[]){
      const o=S.orders.find(o=>o.id===item.id&&o.token===token)
      if(!o || (o.revision||0)>=item.revision)continue
      updated=true
      o.revision=item.revision
      o.approved=item.approved||0
      for(const c of item.cases||[]){
        let t=S.tickets.find(t=>t.key==='order'&&t.ctx===o.id&&t.reason===c.title)
        if(t?.shared===c.id && t.history.length===c.entries.length-1)continue
        if(!t){
          t={id:uid(),key:'order',ctx:o.id,reason:c.title}
          S.tickets.unshift(t)
        }
        const [initial,...history]=c.entries
        Object.assign(t,{shared:c.id,status:c.status,history,at:initial.at,details:initial.message,
          file:initial.evidence,stage:c.stage})
        if(o.helpDraft?.reason===t.reason&&o.helpDraft.details.trim()===initial.message)delete o.helpDraft
        if(history.some(e=>e.sender==='Sample buyer'&&e.message===t.followupDraft?.trim()))delete t.followupDraft
        notify(t.reason+' · '+t.status,'order/'+o.id,'Support')
        changed=true
      }
      const step=stepsByStatus[item.status]
      let title=''
      if(step>o.step){
        o.step=step
        title=steps(o)[step]
      }
      const c=item.cancellation
      if(c && c.state!==o.cancellation){
        let t=S.tickets.find(t=>t.key==='order'&&t.ctx===o.id&&t.reason==='Request cancellation')
        if(!t){
          t={key:'order',ctx:o.id,id:uid(),reason:'Request cancellation',details:c.details,
            file:c.file,at:c.at,stage:o.events.at(-1).title}
          S.tickets.unshift(t)
          if(o.helpDraft?.reason===t.reason)delete o.helpDraft
        }
        o.cancellation=t.decision=c.state
        if(c.state!=='Declined'||!title)title=c.state==='Pending'?'Cancellation requested':'Cancellation '+c.state.toLowerCase()
      }
      if(!o.closed && ['Rejected','Cancelled'].includes(item.status)){
        o.closed=item.status
        o.issue=false
        title=item.status==='Rejected'?'Order rejected by shop':'Order cancelled'
      }
      if(title){
        o.events.push({title,date:item.at})
        notify(title+' · '+o.id,'order/'+o.id,'Order')
        changed=true
      }
    }
    if(updated)persist()
    if(changed){
      if(!dlg.open&&['order','orders','confirmation','support'].includes(page))render()
      loadCatalogue()
    }
  }
  async function submitCase(o,d,fields,confirmation){
    if(!navigator.onLine)return toast('Reconnect to submit. Your draft is saved.')
    if(sending.has(o.id))return
    sending.add(o.id)
    try{
      const result=await request({token:o.token,id:o.id,details:d.details.trim(),file:!!d.file,...fields})
      if(result.state!=='paid'){
        await sync()
        return toast('Check the latest order and case before retrying.')
      }
      updateOrders(o.token,result)
      toast(confirmation)
    }catch{toast('Connection interrupted. Check the order and case history before retrying.')}
    finally{sending.delete(o.id)}
  }
  window.requestAfterSales=(o,d,t)=>{
    if(/https?:|www\.|@|\d(?:[\s-]*\d){6}|whats\s*app|pay me/i.test(d.details))
      return toast('Use sample details only. Omit contact and payment information.')
    return submitCase(o,d,{op:'support',task:t?'reply':'open',reason:d.reason,
      caseId:t?.shared,revision:t?t.history.length+1:undefined},'Saved to the local case.')
  }
  window.requestCancellation=(o,d)=>{
    const from=Object.keys(stepsByStatus).find(k=>stepsByStatus[k]===o.step)
    return submitCase(o,d,{op:'cancel',from},'Cancellation request received. Check order status for the decision.')
  }
  async function sync(){
    if(!online()||!navigator.onLine||tracking||saving)return
    if(S.hold?.sync)return submit(S.hold,S.hold.sync)
    if(!S.user)return
    tracking=true
    try{
      // Returns and disputes can be opened after handover or order closure.
      const selected=currentSupportOrder()
      const past=page==='orders' && q.get('tab')==='past'
      const open=S.orders.filter(o=>o.token && (!completed(o) || past || o===selected ||
        (page==='confirmation' && o.ref===id) || (page==='support' && !selected)))
      for(const token of new Set(open.map(o=>o.token))){
        const result=await request({op:'status',token})
        updateOrders(token,result)
      }
    }catch{/* Read-only status polling retries on reconnect. */}
    finally{tracking=false}
  }
  window.addEventListener('online',sync)
  window.addEventListener('load',sync)
  setInterval(sync,2000)
})()
