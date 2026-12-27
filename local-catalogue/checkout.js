// Loaded only in the loopback pair. Keep Bargain handoffs on the standalone flow.
;(()=>{
  const standalone={...actions}
  let saving=false,tracking=false
  async function request(body){
    const r=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:AbortSignal.timeout(6000)})
    if([404,409,422].includes(r.status))return {state:'unavailable'}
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
        go('cart')
        if(op!=='release')toast('Stock, hold or price changed. Please review your cart.')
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
    if(!h?.token)return standalone.release()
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
      if(['Rejected','Cancelled'].includes(item.status)){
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
  window.requestCancellation=async(o,d)=>{
    if(!navigator.onLine)return toast('Reconnect to submit. Your draft is saved.')
    if(sending.has(o.id))return
    sending.add(o.id)
    try{
      const from=Object.keys(stepsByStatus).find(k=>stepsByStatus[k]===o.step)
      const result=await request({op:'cancel',token:o.token,id:o.id,from,details:d.details.trim(),file:!!d.file})
      if(result.state!=='paid'){
        await sync()
        toast('Check the latest order status before resubmitting.')
        return
      }
      updateOrders(o.token,result)
      toast('Cancellation request received. Check order status for the decision.')
    }catch{
      toast('Connection interrupted. Check the order before retrying. Your draft is saved.')
    }finally{sending.delete(o.id)}
  }
  async function sync(){
    if(!online()||!navigator.onLine||tracking||saving)return
    if(S.hold?.sync)return submit(S.hold,S.hold.sync)
    if(!S.user)return
    tracking=true
    try{
      const open=S.orders.filter(o=>o.token&&!completed(o))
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
