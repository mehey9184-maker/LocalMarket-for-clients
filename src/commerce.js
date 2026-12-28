const unresolved = () => ['unknown', 'pending'].includes(S.hold?.payment)
const groups = () =>
  [...new Set(S.cart.map((l) => l.m))].map((m) => {
    const lines = S.cart
      .filter((l) => l.m === m)
      .map((l) => ({
        ...l,
        name: prod(l.id)?.name,
        option: prod(l.id)?.options[l.v],
        state: Number(!!prod(l.id)?.used),
        total: l.amount * l.qty,
      }))
    const large = lines.some((l) => prod(l.id)?.large),
      ride = !!S.plans[m],
      goods = sum(lines, (l) => l.total)
    const fee = ride
      ? S.scenario === 'quote' || !local(m) || (large && S.stairs)
        ? null
        : large
          ? 35000
          : 6900
      : 0
    return { m, lines, large, ride, fee, goods }
  })
const problem = (l) =>
  !visible(prod(l.id)) || !local(l.m)
    ? 'Ordering is unavailable here'
    : l.qty > stock(prod(l.id), l.v)
      ? 'Insufficient stock'
      : unit(prod(l.id), l.v) !== l.amount
        ? 'Price changed'
        : ''
const problemCart = () => !S.cart.length || S.cart.some((l) => problem(l))
// A saved receipt with an interrupted confirmation must be checked, never submitted again.
const interruptedReceipt = () => S.receiptCheck && byId(S.receipts, S.receiptCheck)
const canHold = () => canWrite() && !problemCart() && !S.hold && !interruptedReceipt()
const totalFor = (g) => g.goods + g.fee
const totalBox = (arr) =>
  box(
    pair('Merchandise', price(sum(arr, (g) => g.goods))) +
      pair(
        arr.some(g => g.ride) ? 'LocalRide' : 'Collection',
        arr.some((g) => g.fee === null) ? 'Quote required' : price(sum(arr, (g) => g.fee)),
      ) +
      `<div class="line summary">${pair('Total', arr.some((g) => g.fee === null) ? 'Pending quote' : price(sum(arr, totalFor)))}</div><small>${arr.length} merchant order${arr.length === 1 ? '' : 's'} · One checkout</small>`,
  )
function cartLine(l) {
  const p = prod(l.id),
    i = S.cart.findIndex((x) => x.id === l.id && x.v === l.v),
    why = problem(l)
  if (!p || p.options[l.v] == null)
    return note('This item or size is no longer listed. ' + B('remove:' + i, 'Remove', 'link danger'), true)
  return `<div class="stack line"><div class="item">${photo(p, 'thumb')}<div class="grow">${A('product/' + l.id, esc(p.name), 'link')}<small>${esc(l.option)} · ${condition(p)}</small><b>${price(l.total)}</b></div></div>
 ${why ? note(why + (why === 'Price changed' ? ' ' + B('approvePrice:' + i, 'Update to ' + price(unit(p, l.v)) + ' each', 'link') : ''), true) : ''}
 <div class="between"><div class="row">${B('qty:' + i + ':-1', '−', 'icon', `aria-label="Decrease ${esc(p.name)}" ${l.qty <= 1 ? 'disabled' : ''}`)}<b>${l.qty}</b>${B('qty:' + i + ':1', '+', 'icon', `aria-label="Increase ${esc(p.name)}" ${l.qty >= stock(p, l.v) ? 'disabled' : ''}`)}</div>${B('remove:' + i, 'Remove', 'link danger')}</div></div>`
}
function cart() {
  const a = groups()
  return (
    title('Your cart') +
    (a.length ? box(pair('Combined basket',price(sum(a,g=>g.goods)))+'<small>Delivery calculated for each shop. Collection is free.</small>','mobile-summary-head') : '') +
    (a.length&&!problemCart()?mobileSummary('Goods total · delivery extra',price(sum(a,g=>g.goods)),S.hold || interruptedReceipt()?btn('checkout','Resume checkout'):btn('fulfilment','Choose fulfilment')):'')+
    (S.hold || interruptedReceipt() ? note('You have an existing checkout. ' + A('checkout', 'Resume checkout', 'link')) : '') +
    (!a.length
      ? empty(
          'Your cart is empty',
          'Find something you like from a local shop.',
          btn('home', 'Start shopping'),
        )
      : `<div class="split"><div class="stack">${a.map((g) => box(`<h2>${seller(g.m).name}</h2>${g.lines.map(cartLine).join('')}${pair('Goods subtotal', price(g.goods))}`)).join('')}</div><div class="stack">${totalBox(a)}<p>Collection is free. Choose collection or request a LocalRide quote for each shop. Your cart does not hold stock.</p>${problemCart() ? note('Review the highlighted items before checkout.', true) : '<div class="dt commerce-desktop-action">'+(S.hold || interruptedReceipt() ? btn('checkout', 'Resume checkout'):btn('fulfilment', 'Choose fulfilment'))+'</div>'}</div></div>`)
  )
}
function editCart(i, fn) {
  if (S.hold && !S.hold.rid) return toast('Release your checkout hold before editing.')
  if (!S.cart[i]) return
  fn(S.cart[i])
  render()
}
actions.qty = (i, n) =>
  editCart(i, (l) => {
    if ((+n < 0 && l.qty > 1) || (+n > 0 && l.qty < stock(prod(l.id), l.v))) l.qty += +n
  })
actions.remove = (i) => editCart(i, () => S.cart.splice(i, 1))
actions.approvePrice = (i) => editCart(i, (l) => (l.amount = unit(prod(l.id), l.v)))
const methods = (g) =>
  select('plan' + g.m, 'Fulfilment', ['Collect at shop · Free', 'LocalRide delivery'], +g.ride)
function fulfilment() {
  if (S.destination==null&&[1,2].includes(Number(S.preferredAddress))) S.destination=Number(S.preferredAddress)
  if (S.hold || interruptedReceipt()) return empty('Checkout already in progress', '', btn('checkout', 'Resume checkout'))
  if (problemCart()) return empty('Your cart needs attention', '', btn('cart', 'Review cart'))
  const a = groups(),
    ride = a.some((g) => g.ride)
  const blocked = !online() ? 'Reconnect to review checkout. Your cart is still here.' :
    ride && !S.destination ? 'Choose a sample delivery address above or switch to collection.' :
    a.some(g => g.fee == null) ? 'Choose collection for shops without a delivery quote.' : ''
  return (
    title('Collection or delivery', 'cart') +
    `<div class="split"><div class="stack">
 ${a
   .map((g) =>
     box(`<h2>${seller(g.m).name}</h2>${pair('Goods', price(g.goods))}${methods(g)}
 ${g.ride ? (g.large ? '<p>Bulky load · van and loading help required. This demo covers ground-floor access only.</p>' : '') + (g.fee === null ? note('No suitable quote. Choose collection or try again later.', true) : pair('LocalRide estimate', price(g.fee))) : '<p>Collect at '+esc(actualShopAddress(g.m))+' (fictional) after a ready notice. '+B('map:'+g.m+':shop','View map','link')+'</p>'}`),
   )
   .join('')}
 ${ride ? box(`<h3>Sample delivery address</h3>${select('destination', 'Aloe Park, GP', ['Choose a fictional address', mockAddress, '9 Rooibos Walk, Aloe Park, GP'], S.destination ?? S.preferredAddress ?? 0)}${select('stairs', 'Access', ['Ground floor', 'Stairs'], +!!S.stairs)}<small>No real address or location access needed. Timing is unconfirmed.</small>${B('map:area:delivery','View LocalRide route preview','btn soft')}`) : ''}</div>
 <div class="stack">${totalBox(a)}<small>Demo quotes lock for 15 minutes at review. You can release this hold before payment.</small>${blocked ? note(blocked,true) : ''}${B('begin', ic('orders')+' Review checkout', 'btn wide', blocked ? 'disabled' : '')}${A('cart', 'Return to cart', 'link')}</div></div>`
  )
}
document.addEventListener('change', (e) => {
  const { name, value } = e.target
  if (page !== 'fulfilment') return
  if (name.startsWith('plan')) S.plans[name.slice(4)] = +value
  else if (name === 'destination' || name === 'stairs') S[name] = +value
  else return
  render()
  $('[name=' + name + ']')?.focus({ preventScroll: true })
})
function begin() {
  if (!canHold()) return false
  const a = groups()
  if (a.some((g) => g.fee == null || (g.ride && !S.destination))) return false
  S.hold = {
    id: uid(),
    groups: a,
    until: now() + 15 * min,
    payment: 'ready',
    address: S.destination === 1 ? mockAddress : '9 Rooibos Walk, Aloe Park, GP',
    stairs: S.stairs,
  }
  return true
}
actions.begin = () => (begin() ? go('checkout') : toast('Recheck connection, delivery and stock.'))
actions.handoff = (i) => {
  tick()
  let r = req(i)
  if (interruptedReceipt()) return go('checkout')
  if (S.hold)
    return S.hold.rid === i
      ? go('checkout')
      : modal(
          'Existing checkout',
          box('Resolve the other checkout before continuing.' + btn('checkout', 'View checkout')),
        )
  if (!canWrite() || r?.status !== 'reserved' || !local(r.winner.m))
    return toast('Check your area, connection and reservation.')
  const w = r.winner
  S.hold = {
    id: uid(),
    rid: r.id,
    ...(r.secret ? {token:r.token} : {}),
    until: r.until,
    address: mockAddress,
    payment: 'ready',
    groups: [
      {
        m: w.m,
        lines: w.lines.map((l) => ({ ...l, total: l.amount })),
        goods: w.goods,
        ride: r.ride,
        fee: w.fee,
      },
    ],
  }
  go('checkout')
}
function release() {
  if (!canWrite() || unresolved()) return toast('Reconnect and check payment status first.')
  const r = S.hold?.rid
  S.hold = null
  go(r ? 'request/' + r : 'cart')
}
actions.release = release
const bill = (g) =>
  g.lines
    .map((l) =>
      pair(
        esc(l.name) +
          ' × ' +
          l.qty +
          (l.option && l.option !== 'Standard' ? ' · ' + esc(l.option) : '') +
          ' · ' +
          (l.state ? 'Second-hand' : 'New'),
        price(l.total),
      ),
    )
    .join('') +
  pair('Goods', price(g.goods)) +
  pair(g.ride ? 'LocalRide delivery' : 'Collection', price(g.fee)) +
  `<div class="summary line">${pair('Order total', price(totalFor(g)))}</div>`
function blockedHold(h) {
  if (
    !h ||
    !canWrite() ||
    h.until <= now() ||
    S.area !== 0 ||
    h.groups.some(
      (g) =>
        !eligible(
          g.m,
          g.lines.some((l) => l.state),
        ) ||
        (g.ride && S.scenario === 'quote'),
    )
  )
    return true
  if (h.rid) return req(h.rid)?.status !== 'reserved'
  // The public stock count excludes the buyer's own database hold.
  if (h.token) return !!h.sync || h.groups.some(g => g.lines.some(l =>
    !visible(prod(l.id)) || !local(l.m) || unit(prod(l.id),l.v)!==l.amount)) || JSON.stringify(h.groups) !== JSON.stringify(groups())
  return problemCart() || JSON.stringify(h.groups) !== JSON.stringify(groups())
}
function checkout() {
  const h = S.hold
  const saved = interruptedReceipt()
  if (!h && saved)
    return title('Review checkout') + box(
      note('Confirmation interrupted for checkout #' + esc(saved.id) + '. Check the original payment before trying again.', true) +
      B('reconcile:' + saved.id, 'Check payment status'))
  if (!h)
    return empty(
      'No active checkout',
      'Your hold may have expired. Review your cart or Bargains.',
      btn('cart', 'Go to cart') + btn('bargain', 'My Bargains'),
    )
  const pending = unresolved()
  const payLabel=ic('card')+' '+(h.payment==='failed'?'Retry simulated payment · ':'Simulate payment · ')+price(sum(h.groups,totalFor))
  return (
    title('Review checkout') + box(pair(ic('cart')+' Checkout total',price(sum(h.groups,totalFor)))+'<small>One checkout · '+h.groups.length+' merchant order'+(h.groups.length===1?'':'s')+' · all shown charges included.</small>','checkout-total-head') +
    `<div class="split"><div class="stack">${h.groups.map((g) => box(`<h2>${seller(g.m).name}</h2>${bill(g)}<p>${g.ride ? h.address + (h.stairs ? ' · Stairs' : ' · Ground floor') : esc(actualShopAddress(g.m))+' (fictional) · Collect after a ready notice'}</p>`)).join('')}</div>
 <div class="stack">${totalBox(h.groups)}${box(`<h3>Simulated in-app payment</h3><small>No real money or payment details.</small>
 ${
   pending
     ? note(
         h.payment === 'pending'
           ? 'Checking payment…'
           : 'Payment result unknown. Check the original payment before trying again.',
         true,
       ) + (h.payment === 'unknown' ? B('reconcile:' + h.id, ic('card')+' Check payment status') : '')
     : pair('Reserved until ' + when(h.until), timer(h.until)) +
       (h.payment === 'failed'
         ? note('Payment declined. Your items are still here. Try again before the hold expires.', true)
         : '') +
       (blockedHold(h)
         ? note('Stock, price, area, connection or delivery changed. Review before paying.', true)
         : '<div class="checkout-pay-action">'+B('pay:'+h.id,payLabel,'btn wide')+'</div>') +
       soft('release', h.rid ? 'Back to reservation' : 'Release hold & edit cart')
 }`)}${B('lab', 'Payment test options', 'link')}</div></div>`
  )
}
function pay(k) {
  const h = S.hold
  if (!h || k !== h.id || unresolved() || blockedHold(h)) return false
  h.payment = 'pending'
  h.result = S.payMode
  S.payMode = 'success'
  h.attempt = uid()
  persist()
  return true
}
function conclude(k, attempt, check = false) {
  const h = S.hold
  if (!h || h.id !== k || h.attempt !== attempt || !unresolved() || S.receipts.some((e) => e.id === k))
    return false
  if (h.payment === 'unknown' && !check) return false
  if (!online() || (!check && h.result === 'unknown')) {
    h.payment = 'unknown'
    return false
  }
  if (h.result === 'fail') {
    h.payment = 'failed'
    tick()
    return false
  }
  const ids = []
  for (const [j, g] of h.groups.entries()) {
    const order = {
      ...structuredClone(g),
      ref: k,
      ...(h.rid ? {bargainId:h.rid} : {}),
      id: h.remote?.[j].id ?? ('LM' + uid()),
      ...(h.token ? {token:h.token} : {}),
      date: now(),
      payment: 'Confirmed',
      events: [],
      step: 0,
      settlement: totals(g.goods, g.fee),
      issue: h.remote?.[j].issue ?? (h.result === 'partial' && j === h.groups.length - 1),
    }
    order.events.push({
      title: order.issue ? 'Merchant issue · review pending' : 'Awaiting merchant acceptance',
      date: now(),
    })
    // Simulated checkout cannot mutate stock owned by the local merchant API.
    if (!h.rid && !S.sharedCatalogue)
      for (const l of g.lines) {
        const p = prod(l.id)
        if (p.options.length === 1) p.stock = Math.max(0, p.stock - l.qty)
        else {
          p.counts ??= {}
          p.counts[l.v] = Math.max(0, stock(p, l.v) - l.qty)
        }
      }
    S.orders.unshift(order)
    ids.push(order.id)
    notify('Payment confirmed · ' + order.id, 'order/' + order.id, 'Order')
  }
  S.receipts.push({ id: k, ids, total: sum(h.groups, totalFor), at: now(), ...(h.rid ? {bargainId:h.rid} : {}) })
  if (h.rid) {
    const r = req(h.rid)
    r.status = 'converted'
    r.ref = k
    r.accepted = structuredClone(r.winner)
    r.winner = null
  } else {
    S.cart = []
    S.plans = {}
  }
  S.hold = null
  // Store the receipt pointer in the same session snapshot as orders and stock.
  // A reload between saving and navigating can then recover this exact checkout.
  S.receiptCheck = k
  persist()
  return true
}
function finish(k, a, check = false) {
  if (S.hold?.id !== k || S.hold.attempt !== a) return
  const lost = !check && S.hold.result === 'lost'
  const done = conclude(k, a, check)
  if (done && !lost && page !== 'checkout') delete S.receiptCheck
  persist()
  if (page === 'checkout' && S.user) {
    if (done && !lost) go('confirmation/' + k)
    else render()
  } else if (done && S.user) toast(lost ? 'Check payment status in Orders.' : 'Payment confirmed. See Orders.')
}
actions.pay = (k) => {
  if (!pay(k)) return render()
  const hold = S.hold, attempt = hold.attempt
  render()
  setTimeout(() => {
    // Resetting the preview can reuse numeric IDs. Check the original object too.
    if (S.hold === hold && hold.payment === 'pending') finish(k, attempt)
  }, hold.result === 'slow' ? 5000 : 750)
}
actions.reconcile = (k) => {
  if (!canWrite()) return toast('Reconnect to check your payment.')
  if (interruptedReceipt()?.id === k) return go('confirmation/' + k)
  if (S.hold?.payment === 'unknown') finish(k, S.hold.attempt, true)
}
if (S.hold?.payment === 'pending') S.hold.payment = 'unknown'
function confirmation() {
  let x = byId(S.receipts, id)
  if (!x) return missing()
  if (S.receiptCheck === id) delete S.receiptCheck
  return (
    title('Payment confirmed', 'orders') +
    `<div class="narrow stack">${note('Simulation complete. No money moved. Each shop has a separate order.')}${box(
      pair('Checkout #' + x.id, price(x.total)) +
        x.ids
          .map((k) => {
            const o = byId(S.orders, k)
            return A(
              'order/' + k,
              pair(seller(o.m).name + ' · ' + k, price(totalFor(o))) +
                `<p>${o.events.at(-1).title} · ${o.ride ? 'LocalRide' : 'Collection'}</p><b class="link">View order →</b>`,
              'stack line',
            )
          })
          .join(''),
    )}${x.bargainId?A('request/'+x.bargainId,'View accepted Bargain #'+x.bargainId.slice(0,8),'link'):''}${btn('orders', 'Track orders')}${A('home', 'Keep shopping', 'link')}</div>`
  )
}
Object.assign(views, { cart, fulfilment, checkout, confirmation })
