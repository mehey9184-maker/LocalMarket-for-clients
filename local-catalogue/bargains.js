// Only injected by the loopback rehearsal. A random per-request capability stays in the buyer tab.
;(()=>{
  window.localBargains=true
  let busy=false,polling=false,revision=0
  const original={...actions}
  async function send(input){
    const res=await fetch('/api/bargains',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(input),signal:AbortSignal.timeout(5000)})
    if(!res.ok)throw Error(String(res.status))
    return res.json()
  }
  function install(data,secret){
    const current=req(data.id)
    if(current?.status==='converted')return
    // Don't replace the accepted terms while checkout reconciles a lost payment response.
    if(data.status==='converted'&&S.hold?.rid===data.id)return
    const offers=data.offers.map(o=>({...o,lines:o.lines.map((l,i)=>({...l,
      requested:data.lines[i].name,name:l.name+' · '+l.variant}))}))
    const r={...data,secret,offers,budget:String(data.limit/100),
      winner:offers.find(o=>o.id===data.winner?.id)}
    if(current&&JSON.stringify(current)===JSON.stringify(r))return
    if(current)S.requests[S.requests.indexOf(current)]=r
    else S.requests.unshift(r)
    if(S.hold?.rid===r.id&&r.status!=='reserved'&&!unresolved())S.hold=null
    if(current&&r.status==='reserved'&&current.status!=='reserved')
      notify('Stock held for 60 minutes. Review checkout.','request/'+r.id,'Bargain')
    if(current&&r.offers.length>current.offers.length&&r.status==='open')
      notify('New offer to review','request/'+r.id,'Bargain')
    persist()
    if(!dlg.open&&page==='offer'&&id===r.id&&r.status!=='open')return go('request/'+r.id)
    if(!dlg.open&&['request','bargain','offer','checkout'].includes(page))render()
  }
  async function post(){
    const pending=S.pendingBid
    if(!pending||busy||!S.user||!online()||!navigator.onLine)return
    busy=true
    try{
      const result=await send(pending)
      if(S.pendingBid!==pending)return
      delete S.pendingBid
      if(S.draft?.key===pending.key)S.draft=null
      install(result,pending.secret)
      if(page==='new'||page==='bargain')go('request/'+result.id)
      else toast('Bargain posted. View it in My requests.')
    }catch(e){
      if(e.message==='422'||e.message==='409'){
        delete S.pendingBid
        if(page==='new')render()
        toast('Check your list and budget. Your draft is saved.')
      }else toast('Checking whether your request reached the shops. Reconnecting…')
      persist()
    }finally{busy=false}
  }
  actions.post=k=>{
    const d=S.draft
    if(!S.user||S.area||!d||d.key!==k||!online())return
    if(!S.pendingBid){
      const {limit,ride,all}=d
      const lines=d.lines.map(({name,qty,state,flex})=>({name,qty:Number(qty),state,flex}))
      S.pendingBid={op:'post',key:k,secret:crypto.randomUUID(),draft:{limit,ride,all,lines}}
      persist()
    }
    dlg.close()
    render()
    post()
  }
  async function decide(op,i,offer){
    const r=req(i)
    if(!r?.secret)return original[op==='cancel'?'cancelYes':op](i,offer)
    if(!S.user||!navigator.onLine||!online()||busy||unresolved())return toast('Reconnect and check current status first.')
    if(op==='accept'&&!live(r,byId(r.offers,offer)))return toast('Check the latest offer and area.')
    busy=true
    revision++
    if(dlg.open)dlg.close()
    try{
      const data=await send({op,secret:r.secret,offer})
      install(data,r.secret)
      go('request/'+i)
    }catch{toast('Check the latest Bargain status before retrying.')}
    finally{busy=false;sync()}
  }
  actions.accept=(i,k)=>decide('accept',i,k)
  actions.decline=(i,k)=>decide('decline',i,k)
  actions.cancelYes=i=>decide('cancel',i)
  for(const key of ['exact','refreshOffers'])actions[key]=i=>{if(!req(i)?.secret)original[key](i)}
  async function sync(){
    if(!S.user||!navigator.onLine||!online()||busy)return
    if(S.pendingBid)return post()
    if(polling)return
    polling=true
    const start=revision
    try{
      for(const r of S.requests.filter(r=>r.secret&&['open','reserved'].includes(r.status))){
        const result=await send({op:'read',secret:r.secret})
        if(start!==revision||!S.user)return
        if(req(r.id)===r)install(result,r.secret)
      }
    }catch{/* Recheck server state on reconnect. Never infer a hold from a failed request. */}
    finally{polling=false}
  }
  window.addEventListener('online',sync)
  window.addEventListener('load',sync)
  setInterval(sync,2000)
})()
