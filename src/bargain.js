// Requests, merchant replies and winning holds are separate records.
const req = (i) => byId(S.requests, i)
const moneyField = (n, t, v) =>
  txt(n, t, v, 'inputmode="decimal" pattern="[0-9]{1,7}([.,][0-9]{1,2})?" required')
const left = (t) => {
  const s = Math.max(0, Math.ceil((t - now()) / 1000))
  return Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's'
}
const timer = (t) => `<b class="time" data-until="${t}">${left(t)}</b>`
const labelReq = (r) => r.lines.map((l) => l.qty + ' × ' + l.name).join(', ')
const modeName = (r) => (r.all ? 'All-in budget' : 'Goods budget')
// A payment already submitted but not reconciled is not an unpaid reservation.
const bargainPaymentPending = (r) => S.hold?.rid === r.id && unresolved()
const bargainStatus = (r) => bargainPaymentPending(r) ? 'Payment under review' : r.status
const mockAddress = '14 Spekboom Lane, Aloe Park, GP'
const newLine = (name = '') => ({ name, qty: 1, state: 2, flex: 0 })
function draft() {
  if (!S.draft) S.draft = { key: uid(), lines: [newLine()], budget: '', all: 0, ride: 0 }
  return S.draft
}
function budgetHint(d) {
  const amount = cents(d.budget)
  const line = d.lines[0], p = prod(d.item)
  const qty = Number(line.qty)
  if (d.lines.length===1 && visible(p) && line.name===d.listingName && +line.state===+p.used &&
      Number.isInteger(qty) && qty>=1 && qty<=10 && p.options[d.variant]!=null) {
    const listed = qty * unit(p,d.variant)
    return [Math.min(100,100*(amount||0)/listed), 'Listed goods · '+price(listed)+(d.ride?' before delivery':'')]
  }
  const ready = d.lines.filter(l=>l.name.trim() && Number.isInteger(+l.qty) && +l.qty>=1 && +l.qty<=10).length
  const done = ready + Number(amount>0 && amount>=sum(d.lines,l=>+l.qty))
  return [100*done/(d.lines.length+1), 'Draft progress · '+done+' of '+(d.lines.length+1)+' complete']
}
function meter(percent) {
  return '<div class="bid-meter" aria-hidden="true"><i style="width:'+percent+'%"></i></div>'
}
function newRequest() {
  if(S.pendingBid)return title('Start a Bargain','bargain')+note('Checking your post with the local shops. Your list is saved. Reconnect to continue.')
  const p = prod(q.get('item') ?? -1)
  if (visible(p) && !S.draft) {
    S.draft = {
      ...draft(),
      key: uid(),
      item: p.id,
      lines: [
        {
          ...newLine(
            p.name + (window.localBargains ? ' · '+p.options[0] : p.options.length > 1 ? ' ' + (p.options[q.get('v')] || p.options[0]) : ''),
          ),
          state: +p.used,
        },
      ],
      variant: Number(q.get('v')) || 0,
      budget: String(unit(p, Number(q.get('v')) || 0) / 100),
    }
    S.draft.listingName = S.draft.lines[0].name
  }
  const d = draft()
  const [fill,hint] = budgetHint(d)
  return (
    title('Start a Bargain', 'bargain') + (S.area!==0 ? note('Bargain posting is unavailable in your selected area. You may keep a private draft, then choose an eligible area before posting. '+B('area','Choose area','link'),true) : '') +
    (visible(p) && d.item !== p.id
      ? note('Existing draft kept. ' + B('useProduct:' + p.id, 'Replace with ' + esc(p.name), 'link'))
      : '') +
    `<div class="narrow stack bargain-editor"><div class="draft-intro">${ic('bargain',22)}<b>One shop supplies your whole list.</b></div>
 ${field(
   'draft',
   'draft',
   box('<div class="between"><h3>'+ic('card',19)+' Your budget</h3><small id="bid-count">'+d.lines.length+' item'+(d.lines.length===1?'':'s')+'</small></div>'+
     moneyField('budget','Total budget (R)',d.budget)+meter(fill)+'<small id="budget-hint">'+hint+'</small>','budget-card') +
   d.lines
     .map((l, i) =>
       box(
         `<div class="between"><h3>${ic('orders',18)} Item ${i + 1}</h3>${d.lines.length > 1 ? B('removeItem:' + i, ic('close',16)+' Remove', 'link danger') : ''}</div>${txt('name' + i, 'Item and specifications', l.name, 'maxlength="96" placeholder="e.g. 260 L fridge" required')}<div class="pairgrid"><div><label for="bid-qty${i}">Quantity</label><div class="bid-step">${B('bidQty:'+i+':down','−','','aria-label="Decrease item '+(i+1)+' quantity"')}<input id="bid-qty${i}" name="qty${i}" type="number" required min="1" max="10" inputmode="numeric" value="${esc(l.qty)}">${B('bidQty:'+i+':up','+','','aria-label="Increase item '+(i+1)+' quantity"')}</div></div>${select('state' + i, 'Condition', ['New', 'Second-hand', 'New or second-hand'], l.state)}${select('flex' + i, 'Requirements', ['Exact specifications', 'Alternatives by offer'], l.flex)}</div>`,
       ),
     )
     .join('') +
     soft('addItem', ic('plus', 18) + ' Add another item') +
     box(
       '<h3>'+ic('truck',20)+' Collection or delivery</h3>' +
         select(
           'all',
           'What does it cover?',
           ['Goods only · delivery extra', 'All-in · includes delivery'],
           d.all,
         ) +
         select('ride', 'Fulfilment', ['Collect from shop', 'LocalRide delivery'], d.ride) +
         `<p id="drop">${+d.ride ? 'Sample destination · ' + mockAddress + ' · Ground floor' : ''}</p>${pair(areas[S.area], B('area', 'Change area', 'link'))}<small>Open for 24 hours. A qualifying exact match reserves your items for 60 minutes. No automatic payment. Use fictional details only.</small>`,
     ) +
     sub('Review request '+ic('arrow',18)),
 )}${window.localBargains ? '' : B('sample', 'Use R 5,000 example', 'link')}</div>`
  )
}
actions.bidQty = (i,direction) => {
  const field = $('#bid-qty'+i)
  if(direction==='up') field.stepUp()
  else field.stepDown()
  field.dispatchEvent(new Event('input',{bubbles:true}))
  rollNumber(field)
}
function capture() {
  const f = $('#draft')
  if (!f) return
  const d = draft(),
    data = Object.fromEntries(new FormData(f))
  d.lines = d.lines.map((_, i) => ({
    name: data['name' + i],
    qty: data['qty' + i],
    state: +data['state' + i],
    flex: +data['flex' + i],
  }))
  Object.assign(d, { budget: data.budget, all: +data.all, ride: +data.ride })
  const [percent,hint] = budgetHint(d)
  $('#draft .bid-meter i').style.width = percent+'%'
  $('#budget-hint').textContent = hint
  $('#drop').textContent = d.ride ? 'Sample destination · ' + mockAddress + ' · Ground floor' : ''
  persist()
}
document.addEventListener('input', (e) => {
  if (e.target.closest('#draft')) capture()
})
const terms = (r) =>
  `<div class="stack">${r.lines.map((l) => pair(esc(l.name) + ' × ' + l.qty, ['New', 'Second-hand', 'Either'][l.state] + (l.flex ? ' · Flexible' : ' · Exact'))).join('')}${pair(modeName(r), price(r.limit))}<small>Aloe Park · ${r.ride ? 'LocalRide · Ground floor' : 'Customer collection'}</small></div>`
function propose(r, m, goods, fee, exact = false) {
  const pieces = sum(r.lines, (l) => +l.qty),
    each = Math.floor(goods / pieces)
  return {
    id: uid(),
    m,
    goods,
    fee,
    exact,
    expires: now() + 120 * min,
    status: 'pending',
    lines: r.lines.map((l, i) => ({
      ...l,
      state: l.state === 1 ? 1 : 0,
      amount: each * l.qty + (i ? 0 : goods - each * pieces),
    })),
  }
}
function offers(r) {
  const fee = r.ride ? 35000 : 0
  r.offers.push(
    propose(r, 2, Math.max(10000, r.limit + 25000 - (r.all ? fee : 0)), fee),
    propose(r, 6, Math.max(12000, r.limit + 11000 - (r.all ? fee : 0)), fee),
  )
  notify('Two counteroffers to review', 'request/' + r.id, 'Bargain')
}
const live = (r, o) =>
  !!o &&
  r.status === 'open' &&
  r.expires > now() &&
  o.status === 'pending' &&
  o.expires > now() &&
  eligible(
    o.m,
    o.lines.some((l) => l.state === 1),
  ) &&
  local(o.m) &&
  o.lines.length === r.lines.length &&
  o.lines.every(
    (l, i) =>
      (r.secret ? l.requested : l.name) === r.lines[i].name &&
      +l.qty === +r.lines[i].qty &&
      (r.lines[i].state === 2 || l.state === r.lines[i].state),
  ) &&
  o.fee != null &&
  (!r.ride || S.scenario !== 'quote') &&
  o.goods > 0 &&
  sum(o.lines, (l) => l.amount) === o.goods &&
  (!o.exact || o.goods + (r.all ? o.fee : 0) <= r.limit)
function reserve(r, o) {
  if (!S.user || !online() || !live(r, o) || !r.offers.includes(o) || o.lines.some((l) => +l.qty > 10))
    return false
  // This synchronous transition is the single winner in the tab's mock repository.
  o.status = 'accepted'
  r.winner = structuredClone(o)
  r.until = now() + 60 * min
  r.status = 'reserved'
  for (const other of r.offers) if (other.status === 'pending') other.status = 'withdrawn'
  notify('Bundle reserved for 60 minutes', 'request/' + r.id, 'Bargain')
  return true
}
function exact(r, m = 2) {
  if (!r || r.status !== 'open' || S.area !== 0 || !online() || !S.user) return false
  const fee = r.ride ? 35000 : 0
  const o = propose(r, m, r.limit - (r.all ? fee : 0), fee, true)
  if (!live(r, o) || r.lines.some((l) => +l.qty > 10) || o.goods < sum(r.lines, (l) => +l.qty))
    return false
  r.offers.push(o)
  return reserve(r, o)
}
function tick() {
  let changed = false
  for (let r of S.requests) {
    if (r.secret) continue
    if (r.status === 'reserved' && r.until <= now() && !(S.hold?.rid === r.id && unresolved())) {
      r.status = 'open'
      byId(r.offers, r.winner.id).status = 'expired'
      r.winner = null
      changed = true
      notify('Unpaid hold released', 'request/' + r.id, 'Bargain')
    }
    if (r.status === 'open' && r.expires <= now()) {
      r.status = 'expired'
      changed = true
      notify('Request expired', 'request/' + r.id, 'Bargain')
    }
    for (let o of r.offers)
      if (o.status === 'pending' && (o.expires <= now() || r.status !== 'open')) {
        o.status = 'expired'
        changed = true
      }
  }
  if (S.hold && S.hold.until <= now() && !unresolved()) {
    S.hold = null
    changed = true
  }
  return changed
}
const budgetDifference = (r, o) => o.goods + (r.all ? o.fee : 0) - r.limit
function compareOffers(r) {
  const current = r.offers.filter(o => live(r, o))
  if (current.length < 2) return ''
  const totals = current.map(o=>o.goods+o.fee)
  const lowest = Math.min(...totals), hasHigher = totals.some(t=>t>lowest)
  const largest = Math.max(r.limit,...current.map(o=>r.limit+budgetDifference(r,o)))
  return '<details class="bid-compare"><summary>'+ic('compare',19)+' Compare offers (' + current.length + ')</summary><small class="bid-legend">Marker · '+modeName(r)+' '+price(r.limit)+'</small><div class="bid-grid">' +
    current.map(o => {
      const diff = budgetDifference(r, o)
      const delta = diff ? price(Math.abs(diff)) + (diff > 0 ? ' above ' : ' below ') + modeName(r).toLowerCase() : 'On budget'
      const best = o.goods+o.fee===lowest && hasHigher
      return '<div class="bid-quote'+(best?' lowest':'')+'"><strong>'+ic('store',17)+' '+esc(seller(o.m).name)+'</strong>'+
        '<div class="between"><b>'+price(o.goods+o.fee)+'</b>'+(best?pill('Lowest total'):'')+'</div>'+
        offerGauge(r,o,largest)+'<small class="'+(diff>0?'above-budget':'')+'">'+delta+'</small>'+
        '<small>Goods '+price(o.goods)+' · '+(r.ride?'LocalRide ':'Collection ')+price(o.fee)+'</small>'+
        '<small>Valid until '+when(o.expires)+'</small>'+
        A('offer/'+r.id+'/'+o.id,'Review this offer '+ic('arrow',16),'link')+'</div>'
    }).join('') + '</div></details>'
}
function offerGauge(r,o,scale) {
  const compared = r.limit+budgetDifference(r,o)
  const max = scale || Math.max(compared,r.limit)
  return '<div class="bid-scale" aria-hidden="true">'+meter(100*compared/max)+
    '<span style="left:'+100*r.limit/max+'%"></span></div>'
}
function offerTerms(r, o, reviewing=false) {
  const diff = budgetDifference(r, o)
  const delta = diff ? price(Math.abs(diff))+(diff>0?' above ':' below ')+modeName(r).toLowerCase() : 'On budget'
  return `<h3>${ic('store',19)} ${esc(seller(o.m).name)} · Aloe Park</h3>${pill(o.exact ? 'Exact match' : 'Counteroffer')}
    ${reviewing?'':'<div class="offer-glance">'+pair('Offer total',price(o.goods+o.fee))+offerGauge(r,o)+'<small class="'+(diff>0?'above-budget':'')+'">'+delta+'</small></div>'}
    ${o.lines.map(l=>pair(esc(l.name)+' × '+l.qty+' · '+(l.state?'Second-hand':'New'),price(l.amount))).join('')}
    ${pair('Goods',price(o.goods))}${pair(r.ride?'LocalRide · ground floor':'Collection',price(o.fee))}`

}
function bargain() {
  return (
    title('Bargain') +
    `<div class="narrow stack">${box(`<h2>What’s on your list?</h2><p>Set one budget for one or more items. The first shop to match every requirement reserves the bundle. You can also review and accept a counteroffer.</p>${S.area===0 ? (S.draft ? '' : btn('new', 'Start a Bargain ' + ic('arrow')))+(window.localBargains ? A('home','Browse products','link') : B('sample', 'Try a fridge, cupboard and bed for R 5,000', 'link')) : note('Browse only here. '+B('area','Choose eligible area','link'))}`, 'highlight')}
 ${S.draft ? btn('new', ic('bargain')+' Continue draft') : ''}<h2>My requests</h2>${!S.user ? btn('auth?next=bargain', 'Sign in to view requests') : S.requests.length ? S.requests.map((r) => A('request/' + r.id, pill(bargainStatus(r)) + `<h3>${esc(labelReq(r))}</h3>` + pair(modeName(r), price(r.limit)) + (r.winner ? bargainPaymentPending(r) ? '<small>Check the original payment before retrying.</small>' : timer(r.until) : r.status === 'open' ? r.offers.filter((o) => o.status === 'pending').length + ' available offers' : ''), 'box stack')).join('') : empty('No requests yet', 'Your private requests will appear here.')}</div>`
  )
}
function request() {
  const r = req(id)
  if (!r) return missing()
  const pendingPayment = bargainPaymentPending(r)
  return (
    title('Bargain #' + r.id.slice(0,8), 'bargain') +
    `<div class="narrow stack">${box(pill(bargainStatus(r)) + (r.secret&&!navigator.onLine?note('Offline · Last saved status. Reconnect to confirm stock.',true):'') + terms(r) + (r.status === 'open' ? '<small>Request expires ' + when(r.expires) + '</small>' : ''))}
 ${
   r.status === 'reserved'
     ? box(
         (pendingPayment ? '<h2>Payment under review</h2>' : '<h2 class="won-bid">'+ic('check',22)+' Reserved for you</h2>') +
           offerTerms(r, r.winner) +
           (pendingPayment
             ? note('Payment result unknown or still being checked. Your reservation stays protected while the original payment is reconciled. Do not pay again or cancel.', true) + B('handoff:' + id, 'Check payment status')
             : note('Not yet paid. No order has been created.') + pair('Pay by ' + when(r.until), timer(r.until)) + B('handoff:' + id, 'Review checkout') + soft('cancelReq:' + id, 'Cancel reservation')),
       )
     : r.status === 'converted'
       ? (r.accepted ? box('<h2>Accepted Bargain</h2>'+offerTerms(r,r.accepted)+note('Paid order created. These are the accepted terms.')) : '') + btn('confirmation/' + r.ref, 'View purchase')
       : r.status === 'open'
         ? `<h2>Shop responses</h2>${compareOffers(r)}<div class="row">${r.secret?'':soft('exact:' + id, 'Simulate exact match')}${B('cancelReq:' + id, 'Cancel request', 'link danger')}</div>
 ${r.offers.some((o) => o.status === 'pending') ? '' : r.secret ? note('Waiting for local shops. New offers appear here automatically.') : note('No current offers. Wait, request fresh offers or revise your list. ' + B('refreshOffers:' + id, 'Simulate offers', 'link'))}
 ${r.offers.filter(o=>!r.secret||o.status!=='superseded').map((o) => box(offerTerms(r, o) + (o.status === 'pending' ? `<small>Valid until ${when(o.expires)}</small>${btn('offer/' + id + '/' + o.id, ic('bargain')+' Review counteroffer')}${soft('chat:' + o.m + ':request/' + id + ':' + o.id, ic('messages',18)+' Message shop')}` : pill(o.status)))).join('')}`
         : ''
 }
 ${['open', 'expired', 'cancelled'].includes(r.status) ? soft('revise:' + id, 'Copy to a new draft') : ''}</div>`
  )
}
function offer() {
  const r = req(id),
    o = r && byId(r.offers, extra)
  if (!o) return missing()
  const diff = budgetDifference(r,o)
  const difference = diff ? price(Math.abs(diff))+(diff>0?' above budget. Accept only if you agree.':' below budget.') : 'On budget.'
  return (
    title('Review offer', 'request/' + id) + box(pair('Your '+modeName(r).toLowerCase(),price(r.limit))+pair('Offer total',price(o.goods+o.fee))+offerGauge(r,o)+'<small class="'+(diff>0?'above-budget':'')+'">'+difference+(!r.all&&r.ride?' Delivery is extra to your goods budget.':'')+'</small>','offer-overview') +
    `<div class="split">${box('<h2>Your request</h2>' + terms(r))}${box(offerTerms(r, o, true) + (live(r, o) && online() ? `<small>Valid until ${when(o.expires)}. Acceptance reserves the full bundle for 60 minutes at this total.</small>${B('accept:' + id + ':' + o.id, ic('check',18)+' Accept for ' + price(o.goods + o.fee))}${soft('decline:' + id + ':' + o.id, 'Decline offer')}${soft('chat:' + o.m + ':request/' + id + ':' + o.id, ic('messages',18)+' Ask shop')}` : note('Offer unavailable · ' + o.status + '. Check your area, quote and request status.', true)) + A('request/' + id, 'Back to request', 'link'))}</div>`
  )
}
forms.draft = () => {
  capture()
  const d = draft()
  d.limit = cents(d.budget)
  if(window.localBargains&&d.lines.some(l=>l.state===1))return toast('Only new stock is listed in the local shops.')
  if (!d.limit || d.limit < sum(d.lines, (l) => +l.qty))
    return toast('Enter a positive budget covering each item.')
  if (d.lines.some((l) => !l.name.trim())) return toast('Name each item.')
  if (S.area || !online()) return toast('Choose Aloe Park and reconnect before posting.')
  if (!S.user) return go('auth?next=new')
  if (d.lines.some((l) => +l.qty > 10))
    return toast('This demo can match up to 10 units per item. Reduce the quantity to simulate offers.')
  modal(
    'Review your request',
    box(
      terms(d) +
        `<p>One shop, all items. Open for 24 hours. ${window.localBargains?'Shared with local practice shops only.':'Simulated replies only.'}</p>` +
        B('post:' + d.key, 'Post Bargain') +
        soft('close', 'Edit request'),
    ),
  )
}
Object.assign(actions, {
  useProduct: (i) => {
    if (visible(prod(i))) {
      S.draft = null
      render()
    }
  },
  sample: () => {
    S.draft = {
      key: uid(),
      budget: '5000',
      lines: ['Fridge', 'Cupboard', 'Double bed'].map((x) => newLine(x)),
      ride: 0,
      all: 0,
    }
    go('new')
  },
  addItem: () => {
    capture()
    draft().lines.push(newLine())
    render()
      const added=$('#draft [name=name' + (draft().lines.length - 1) + ']')
      added.closest('.box').classList.add('reveal')
      added.focus()
  },
  removeItem: (i) => {
    capture()
    const lines = draft().lines
    if(lines.length<=1)return
    lines.splice(+i, 1)
    render()
    $('#draft [name=name'+Math.min(+i,lines.length-1)+']').focus()
  },
  post: (k) => {
    if (!S.user || !online() || S.area || !S.draft || S.draft.key !== k) return
    const r = {
      ...structuredClone(S.draft),
      id: uid(),
      status: 'open',
      expires: now() + 1440 * min,
      offers: [],
    }
    S.requests.unshift(r)
    S.draft = null
    offers(r)
    go('request/' + r.id)
  },
  refreshOffers: (i) => {
    let r = req(i)
    if (online() && r?.status === 'open' && !r.offers.some((o) => o.status === 'pending')) {
      offers(r)
      render()
    }
  },
  accept: (i, k) => {
    const r = req(i)
    if (!r || !reserve(r, byId(r.offers, k)))
      toast('Offer no longer eligible or stock limited to 10 units.')
    go('request/' + i)
  },
  exact: (i) => {
    if (!exact(req(i))) toast('Check area, stock (up to 10), budget and delivery quote.')
    render()
  },
  decline: (i, k) => {
    const r = req(i),
      o = byId(r.offers, k)
    if (!online() || !live(r, o)) return toast('Offer unavailable')
    o.status = 'declined'
    go('request/' + i)
  },
  cancelReq: (i) => {
    if (!online() || unresolved()) return toast('Reconnect and resolve pending payments first.')
    modal(
      'Cancel this Bargain?',
      box(
        'This closes the request and releases any unpaid reservation.' +
          B('cancelYes:' + i, 'Confirm cancellation') +
          soft('close', 'Go back'),
      ),
    )
  },
  cancelYes: (i) => {
    const r = req(i)
    if (!online() || unresolved() || !['open', 'reserved'].includes(r.status)) return
    r.status = 'cancelled'
    r.offers.forEach((o) => {
      if (['pending', 'accepted'].includes(o.status)) o.status = 'withdrawn'
    })
    r.winner = null
    if (S.hold?.rid === i) S.hold = null
    dlg.close()
    render()
  },
  revise: (i) => {
    const { lines, budget, ride, all } = req(i)
    S.draft = { key: uid(), lines: structuredClone(lines), budget, ride, all }
    go('new')
  },
})
Object.assign(views, { bargain, new: newRequest, request, offer })
setInterval(() => {
  if (tick()) {
    persist()
    if (['request', 'offer', 'checkout', 'bargain', 'cart', 'thread'].includes(page) && !dlg.open) render()
  }
  document.querySelectorAll('[data-until]').forEach((el) => (el.textContent = left(+el.dataset.until)))
}, 1000)
