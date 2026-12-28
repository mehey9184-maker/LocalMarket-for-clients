const canWrite = () => S.user && online()
function auth() {
  return (
    title('Your demo account') +
    `<div class="narrow">${box(`<h2>Continue as Naledi</h2><p>This preview uses one fictional shopper with a simulated verified email. No login details needed.</p>${B('signin', 'Sign in to demo')}${A('home', 'Keep browsing', 'link')}`)}</div>`
  )
}
const nextAuth = (r) => 'auth?next=' + encodeURIComponent(r)
actions.signin = () => {
  if (!online()) return toast('Reconnect to sign in.')
  S.user = true
  const next = q.get('next') || route
  if (next.startsWith('talk/')) {
    const [, m, ...context] = next.split('/')
    actions.chat(m, context.join('/'))
    return
  }
  go(page === 'auth' && !q.get('next') ? 'account' : next)
}
const threadOf = (i) => S.threads.find((t) => t.id === i && t.owner === 'naledi')
function contextName(ctx) {
  const [type, i] = ctx.split('/')
  return type === 'product'
    ? prod(i)?.name
    : type === 'request'
      ? 'Bargain #' + i.slice(0,8)
      : type === 'order'
        ? 'Order #' + i
        : 'Storefront'
}
// Older conversations have no quote ID. Keep them request-level rather than guessing.
function quotedOffer(t) {
  if (!t.offerId || !t.context.startsWith('request/')) return
  const r = req(t.context.split('/')[1])
  return r?.offers.find(o => o.id === t.offerId && o.m === +t.m)
}
actions.chat = (m, context, offerId) => {
  if (!S.user) return go(nextAuth('talk/' + m + '/' + context))
  if (!online() || !eligible(m) || S.blocked.includes(m))
    return toast('Messaging unavailable. Check connection or blocked shops.')
  if (offerId && !quotedOffer({m, context, offerId})) return toast('Offer unavailable.')
  let t = S.threads.find(t => t.m === m && t.context === context && t.offerId === offerId && t.owner === 'naledi')
  if (!t) {
    t = { id: uid(), m, context, offerId, owner: 'naledi', messages: [] }
    S.threads.unshift(t)
  }
  go('thread/' + t.id)
}
function messages() {
  return (
    title('Inbox') +
    `<div class="narrow stack">${
      S.threads
        .filter((t) => threadOf(t.id))
        .map((t) =>
          A(
            'thread/' + t.id,
            pair(seller(t.m).name, t.unread ? 'Unread' : '') +
              `<p>${esc(t.label || contextName(t.context))}</p><small>${(quotedOffer(t) ? 'Offer #' + esc(t.offerId.slice(0,8)) + ' · ' : '') + ((t.draft ? 'Draft · ' : '') + esc(t.messages.at(-1)?.text || 'Start a conversation'))}</small>`,
            'box stack',
          ),
        )
        .join('') ||
      empty(
        'No messages yet',
        'Ask a shop a question from any product.',
        btn('search', 'Browse products'),
      )
    }</div>`
  )
}
function thread() {
  const t = threadOf(id)
  if (!t) return missing()
  t.unread = false
  const blocked = S.blocked.includes(t.m),
    r = t.context.startsWith('request/') && req(t.context.split('/')[1]),
    o = quotedOffer(t)
  return (
    title(seller(t.m).name, 'messages') +
    `<div class="narrow stack">${box(pair(A(t.context, esc(t.label || contextName(t.context)) + ' →', 'link'), B('block:' + id, blocked ? 'Unblock' : 'Block', 'link danger')) + `<small>${window.sharedChat?'Local shop chat.':'Private demo chat.'} Use fictional messages only. No payment by chat. ${A('support?thread=' + id, 'Report conversation', 'link')}</small>`)}
 ${o ? box(pair('Offer #' + esc(o.id.slice(0,8)) + ' · ' + o.status, price(o.goods + o.fee)) +
   pair('Goods', price(o.goods)) + pair(r.ride ? 'LocalRide' : 'Collection', price(o.fee)) +
   (o.status === 'pending' ? '<small>Valid until ' + when(o.expires) + '</small>' : '') +
   A('offer/' + r.id + '/' + o.id, 'View terms', 'link')) : ''}
 <div class="stack" role="log">${t.messages.map((x) => `<div class="bubble ${x.mine ? 'mine' : ''}">${esc(x.text)}<small>${window.sharedChat&&x.status==='Failed'?'Unconfirmed':x.status} · ${when(x.at)}</small>${x.status === 'Failed' ? B('resend:' + id + ':' + x.id, 'Retry', 'link') : ''}</div>`).join('') || '<p>Ask about condition, stock or collection.</p>'}</div>
 ${blocked ? note('Shop blocked.') : field('send', 'send', txt('msg', 'Message', t.draft || '', 'autocomplete="off" maxlength="300" required placeholder="Ask about this item…"') + sub('Send message'))}</div>`
  )
}
const validMessage = text => text.trim() && text.length <= 300 && !/https?:|www\.|@|\d(?:[\s-]*\d){6}|whats\s*app|pay me/i.test(text)
document.addEventListener('input', ({target}) => {
  if (page !== 'thread' || target.form?.id !== 'send' || target.name !== 'msg') return
  const t = threadOf(id)
  if (!t || !S.user || S.blocked.includes(t.m)) return
  if (validMessage(target.value)) t.draft = target.value
  else delete t.draft
  persist()
})
function deliver(t, x) {
  if (!t || !x?.mine || x.status !== 'Failed' || !eligible(t.m) || !canWrite() || S.blocked.includes(t.m))
    return toast('Reconnect or unblock the shop before sending.')
  if(window.sharedChat)return window.sharedChat.send(t,x)
  x.status = 'Sending'
  persist()
  render()
  setTimeout(() => {
    if (threadOf(t.id) !== t) return
    if (!canWrite() || !eligible(t.m) || S.blocked.includes(t.m) || S.scenario === 'chat') x.status = 'Failed'
    else {
      x.status = 'Sent'
      t.messages.push({
        id: uid(),
        mine: false,
        status: 'Simulated reply',
        at: now(),
        text: quotedOffer(t)
          ? 'Please check the linked terms. Changes need a new offer.'
          : 'Thanks for asking. Please check the listing for condition and checkout for current availability.',
      })
      t.unread = route !== 'thread/' + t.id
      notify('New shop reply', 'thread/' + t.id, 'Message')
    }
    persist()
    if (route === 'thread/' + t.id) {
      let v = $('[name=msg]')?.value
      render()
      if (v && $('[name=msg]')) $('[name=msg]').value = v
    }
  }, 420)
}
forms.send = (d) => {
  const t = threadOf(id),
    text = d.msg.trim()
  if (!online() || !t || !S.user) return toast('Reconnect to send.')
  if (!validMessage(text))
    return toast('Keep chat in the app. Omit contact and payment details.')
  if (S.blocked.includes(t.m) || !eligible(t.m)) return toast('Messaging unavailable.')
  const failed=t.messages.find(x=>x.mine&&x.text===text&&x.status==='Failed')
  if(window.sharedChat&&failed){
    delete t.draft
    return deliver(t,failed)
  }
  if (t.messages.some(x => x.mine && x.text === text && x.status === 'Sending'))
    return toast('This message is already sending.')
  delete t.draft
  let x = { id: uid(), text, status: 'Failed', mine: true, at: now() }
  t.messages.push(x)
  deliver(t, x)
}
actions.resend = (i, k) => {
  const t = threadOf(i)
  if (t && i === id && page === 'thread') deliver(t, byId(t.messages, k))
}
actions.block = (i) => {
  if(window.sharedChat)return window.sharedChat.block(threadOf(i))
  const m = threadOf(i).m
  S.blocked = S.blocked.includes(m) ? S.blocked.filter((x) => x !== m) : [...S.blocked, m]
  render()
}
for (const t of S.threads) for (const x of t.messages) if (x.status === 'Sending') x.status = 'Failed'
Object.assign(views, { auth, messages, thread })
const steps = (o) =>
  o.ride
    ? [
        'Awaiting merchant acceptance',
        'Order accepted',
        'Preparing goods',
        'Ready for dispatch',
        'LocalRide assigned',
        'Collected by LocalRide',
        'In transit',
        'Delivered',
      ]
    : [
        'Awaiting merchant acceptance',
        'Order accepted',
        'Preparing goods',
        'Ready for collection',
        'Collected',
      ]
const completed = (o) => !!o.closed || o.step === steps(o).length - 1
function orders() {
  const past = q.get('tab') === 'past',
    list = S.orders.filter((o) => completed(o) === past)
  return (
    title('Orders') +
    `<div class="narrow stack">${S.hold || interruptedReceipt() ? btn('checkout', ic('cart')+' Resume pending checkout') : ''}<div class="toolbar">${A('orders', 'Active', 'btn ' + (past ? 'soft' : ''))}${A('orders?tab=past', 'Past', 'btn ' + (!past ? 'soft' : ''))}</div>
 ${list.map((o) => A('order/' + o.id, `<div class="between"><h3>${seller(o.m).name}</h3>${pill(o.id)}</div><small>${when(o.date)} · ${o.ride ? 'LocalRide' : 'Collection'} · Payment ${o.payment.toLowerCase()}</small><p>${esc(o.lines.map((l) => l.name).join(', '))}</p>${pair(ic('orders')+' '+esc(o.events.at(-1).title), price(totalFor(o)))}<span class="link">Order details ${ic('arrow', 16)}</span>`, 'box stack')).join('') || empty(past ? 'No past orders' : 'No active orders', '', btn('home', 'Browse products'))}</div>`
  )
}
function stepOrder(o, expected) {
  if (
    !canWrite() ||
    !o ||
    o.token || o.issue ||
    o.payment !== 'Confirmed' ||
    completed(o) ||
    o.step !== +expected ||
    o.delay
  )
    return false
  o.step++
  o.events.push({ title: steps(o)[o.step], date: now() })
  notify(steps(o)[o.step] + ' · ' + o.id, 'order/' + o.id, 'Order')
  return true
}
actions.advance = (i, n) => {
  if (!stepOrder(byId(S.orders, i), n)) return toast('Update unavailable. Check payment and connection.')
  render()
}
actions.delay = (i) => {
  const o = byId(S.orders, i)
  if (!canWrite() || !o?.ride || o.token || o.issue || completed(o)) return toast('Check connection and order.')
  o.delay = !o.delay
  o.events.push({
    title: o.delay ? 'Delivery delayed · vehicle unavailable' : 'Resumed · ' + steps(o)[o.step],
    date: now(),
  })
  notify((o.delay?'Delivery delayed':'Delivery resumed')+' · '+i, 'order/' + i, 'Order')
  render()
}
function trackingSummary(o) {
  const latest = o.events.at(-1)
  const next = o.closed ? '' : o.cancellation === 'Pending' ? 'Merchant review' : o.issue ? 'Awaiting merchant review' : o.delay ? 'Waiting for delivery to resume' :
    completed(o) ? '' : steps(o)[o.step + 1]
  return '<div class="order-progress"><strong>' + ic('orders')+' '+esc(latest.title) + '</strong><small>Updated ' + when(latest.date) +
    (next ? ' · Next step · ' + esc(next) : '') + '</small></div>'
}

function order() {
  const o = byId(S.orders, id)
  if (!o) return missing()
  return (
    title('Order ' + o.id, 'orders') +
    `<div class="split"><div class="stack">${box(`<h2>${seller(o.m).name}</h2>${pair('Simulated payment', o.payment)}${bill(o)}${o.approved ? pair('Simulated refunds approved',price(o.approved)) +
      pair('Projected goods after refund',price(o.goods-o.approved)) +
      note('Original payment and delivery fee unchanged. No money moved.') : ''}${A('confirmation/' + o.ref, 'Checkout receipt #' + o.ref, 'link')}${o.bargainId?A('request/'+o.bargainId,'View accepted Bargain #'+o.bargainId.slice(0,8),'link'):''}${soft('chat:' + o.m + ':order/' + id, ic('messages')+' Message shop')}${btn('support?order=' + id, ic('help')+' Get order help')}`)}
 ${cases('order', id)}</div><div class="stack">${box(`<h2>${o.ride ? 'LocalRide tracking' : 'Collection'}</h2>${trackingSummary(o)}${o.closed ? note('Stock released. No refund has been confirmed. Use order help for payment review.') : o.cancellation === 'Pending' ? note('Fulfilment paused during cancellation review. Stock remains reserved.') : o.issue ? note('Review pending. Payment received, fulfilment unresolved. Contact support.', true) : o.ride ? `<p>${o.step >= 4 ? 'Tracking LR-' + o.id : 'Tracking not assigned'} · ${completed(o) ? 'Demo handover recorded' : 'Arrival time unconfirmed'}</p>` : `<p>${completed(o) ? 'Demo handover recorded' : o.step === 3 ? 'Collect at the Aloe Park shop counter with order ' + o.id + ' · '+esc(actualShopAddress(o.m))+' (fictional)' : 'Wait for the shop to mark the order ready.'}</p>`}
 ${B('map:'+o.m+':'+(o.ride?'delivery':'shop'),o.ride?'View route preview':'View collection map','btn soft wide')}<ol class="timeline">${o.events.map((e) => `<li>${e.title}<small>${when(e.date)}</small></li>`).join('')}</ol>
 ${!o.token && !o.issue && !completed(o) ? `<div class="stack highlight"><b>Preview fulfilment</b>${!o.delay ? soft('advance:' + id + ':' + o.step, 'Simulate · ' + steps(o)[o.step + 1]) : ''}${o.ride ? soft('delay:' + id, o.delay ? 'Simulate recovery' : 'Simulate delay') : ''}</div>` : ''}`)}</div></div>`
  )
}
const issues = [
  'Missing or wrong item',
  'Damage or defect',
  'Request a return',
  'Request a refund',
  'Delivery problem',
  'Dispute',
  'Report shop',
  'Report conversation',
  'Other',
]
function orderReasons(o) {
  const canCancel = !o.cancellation && !completed(o) && o.step < (o.ride ? 5 : 4)
  return [...issues.slice(0, 6), ...(canCancel ? ['Request cancellation'] : []), 'Other']
}

function caseHistory(t) {
  if (t.key !== 'order') return ''
  const entries = t.shared ? t.history.map(e =>
    '<li>' + esc(e.sender) + ' · ' + when(e.at) + '<p>' + esc(e.message) + '</p>' +
    (e.evidence ? '<small>Sample evidence recorded</small>' : '') + '</li>').join('') : (t.updates || []).map(u =>
    '<li>Details added · ' + when(u.at) + '<p>' + esc(u.details) + '</p></li>').join('')
  return '<details' + (t.followupDraft ? ' open' : '') + '><summary>Case history and follow-up</summary><ol class="timeline"><li>Submitted · ' +
    when(t.at) + (t.stage ? '<small>' + esc(t.stage) + '</small>' : '') + '</li>' + entries +
    '</ol>' + field('followup-' + t.id, 'followup',
      '<input type="hidden" name="ticket" value="' + esc(t.id) + '">' +
      '<label>Add information · sample details only<textarea name="details" rows="3" maxlength="500" required>' +
      esc(t.followupDraft || '') + '</textarea></label>' + sub(ic('messages')+' Add to case')) + '</details>'
}

function currentSupportOrder() {
  if (!S.user) return
  const ref = page === 'order' ? id : page === 'support' && q.has('order') ? q.get('order') : null
  return ref && byId(S.orders, ref)
}
function orderCase(o, ticket) {
  return o && S.tickets.find(t => t.key === 'order' && t.ctx === o.id && t.id === ticket)
}
document.addEventListener('input', ({target}) => {
  const f = target.form
  if (!f || !['case','followup'].includes(f.dataset.form)) return
  const o = currentSupportOrder()
  if (!o) return
  const d = Object.fromEntries(new FormData(f))
  if (f.dataset.form === 'case') {
    o.helpDraft = {reason:d.reason, details:d.details, file:!!d.file}
  } else {
    const ticket = orderCase(o, d.ticket)
    if (!ticket) return
    ticket.followupDraft = d.details
  }
  persist()
})
forms.followup = d => {
  const t = orderCase(currentSupportOrder(), d.ticket)
  if (!canWrite() || !t) return toast('Check your order and connection.')
  const details = d.details.trim()
  if (!details || details.length > 500) return toast('Enter up to 500 characters.')
  if (details === t.details || t.updates?.some(u => u.details === details))
    return toast('These details are already on the case.')
  if (t.shared && typeof requestAfterSales === 'function')
    return requestAfterSales(currentSupportOrder(), d, t)
  t.updates ??= []
  t.updates.push({at:now(), details})
  delete t.followupDraft
  notify('Details added to case #' + t.id, 'order/' + t.ctx, 'Support')
  render()
  toast('Details added for demo review')
}
function cases(type, i) {
  return S.tickets
    .filter((t) => t.key === type && t.ctx === i)
    .map((t) =>
      box(
        pair('Case #' + t.id, t.status || t.decision || 'Submitted') +
          `<p>${t.reason} · ${when(t.at)}</p><small>${t.file ? 'Sample evidence attached. ' : ''}${t.shared ? 'Local review only. No money has moved.' : t.decision ? 'Cancellation ' + t.decision.toLowerCase() + '. No refund confirmed.' : 'Awaiting review. No refund or cancellation has been confirmed.'}</small><details><summary>View request</summary><p>${esc(t.details)}</p></details>` + caseHistory(t),
      ),
    )
    .join('')
}
function support() {
  const k = ['order', 'shop', 'thread'].find((x) => q.has(x)),
    ctx = q.get(k)
  if (!k)
    return (
      title('Help & support') +
      `<div class="narrow stack">${box(`<h2>Need help with a purchase?</h2>${A("policies","Shopping and buyer help","link")}<p>Choose your order to request a cancellation, return or refund, or report an issue.</p>${btn('orders', ic('orders')+' Find an order')}<details><summary>Delivery and collection</summary><p>Track LocalRide or wait for the shop’s collection notice in your order. Your shops may be at different stages.</p></details><details><summary>How do I report a seller?</summary><p>Use Report shop on their storefront or Report conversation in your inbox.</p></details>`)}${S.user ? S.tickets.map((t) => A(t.key === 'order' ? 'order/' + t.ctx : 'support?' + t.key + '=' + t.ctx, 'Case #' + t.id + ' · ' + t.reason + ' · ' + (t.status || t.decision || 'Submitted'), 'link')).join('') : ''}</div>`
    )
  if (!S.user) return auth()
  const obj = k === 'order' ? byId(S.orders, ctx) : k === 'thread' ? threadOf(ctx) : seller(ctx)
  if (!obj) return missing()
  const reasons =
    k === 'thread'
      ? ['Report conversation']
      : k === 'shop'
        ? ['Report shop']
        : orderReasons(obj)
  const saved = k === 'order' && obj.helpDraft
  const stale = saved && !reasons.includes(saved.reason)
  return (
    title('Get help', k === 'order' ? 'order/' + ctx : 'home') +
    `<div class="narrow stack">${pair(k === 'order' ? 'Order ' + ctx : 'Shop', seller(k === 'shop' ? +ctx : obj.m).name)}${k === 'order' ? pair('Order total', price(totalFor(obj))) : ''}${cases(k, ctx)}${box(
      field(
        'case',
        'case',
        select(
          'reason',
          'Issue',
          [...(stale ? [['', 'Choose an available issue']] : []), ...reasons.map(r => [r, r])],
          stale ? '' : saved?.reason,
        ) +
          `<label>What happened? Use sample details only.<textarea required name="details" maxlength="500" rows="4">${esc(saved?.details || '')}</textarea></label><label class="row"><input type="checkbox" name="file" ${saved?.file ? 'checked' : ''}> Attach a sample photo as evidence</label><small>This saves a local demo case. No file is uploaded or sent.</small>` +
          (stale ? note('The order has moved on. Choose another issue before submitting.', true) : '') +
          sub(ic('help')+' Submit demo request'),
      ),
    )}${k === 'order' ? A('order/' + ctx, 'View order and tracking', 'link') +
      A('policies', 'Shopping and buyer help', 'link') : ''}</div>`
  )
}
forms.case = (d) => {
  if (!canWrite()) return toast('Reconnect to submit.')
  if (!d.details.trim() || d.details.length > 500) return toast('Describe the issue in up to 500 characters.')
  const key = ['order', 'shop', 'thread'].find((k) => q.has(k)),
    ctx = q.get(key)
  const o = currentSupportOrder()
  if (page !== 'support' || !key || (key === 'order' && (!o || !orderReasons(o).includes(d.reason))) ||
      (key === 'thread' && (!threadOf(ctx) || d.reason !== 'Report conversation')) ||
      (key === 'shop' && (!seller(ctx) || d.reason !== 'Report shop')))
    return toast('Check the current order and available issues.')
  if (S.tickets.some((t) => t.key === key && t.ctx === ctx && t.reason === d.reason))
    return toast(o ? 'Case already open. Add details under Case history and follow-up.' : 'A case for this issue is already open.')
  if (o?.token && d.reason === 'Request cancellation' && typeof requestCancellation === 'function')
    return requestCancellation(o,d)
  if (o?.token && ['Request a return','Dispute','Request a refund'].includes(d.reason) &&
      typeof requestAfterSales === 'function') return requestAfterSales(o,d)
  S.tickets.unshift({
    key,
    ctx,
    id: uid(),
    reason: d.reason,
    ...(o ? {stage:o.events.at(-1).title} : {}),
    at: now(),
    file: !!d.file,
    details: d.details.trim(),
  })
  if (o) delete o.helpDraft
  notify('Case submitted', route, 'Support')
  render()
  scrollTo(0, 0)
  toast('Submitted for demo review')
}
function account() {
  const links = [
    ['orders', 'My orders', 'orders'],
    ['saved', 'Saved items', 'saved'],
    ...(S.user ? [['recent', 'Recently viewed', 'search']] : []),
    ['bargain', 'My Bargains', 'bargain'],
    ['messages', 'Inbox', 'messages'],
    ['notifications', S.user && S.alerts.some(a => !a.read) ?
      'Notifications (' + S.alerts.filter(a => !a.read).length + ' unread)' : 'Notifications', 'notifications'],
    ['addresses', 'Saved addresses', 'pin'],
    ['settings', 'Privacy & settings', 'settings'],
    ['support', 'Help & support', 'help'],
  ]
  return (
    title('Account') +
    `<div class="narrow stack">${box(S.user ? `<h2>Naledi Molefe</h2><p>Demo customer · simulated email verified</p><details><summary>Sample addresses</summary><p>${mockAddress}</p><p>9 Rooibos Walk, Aloe Park, GP</p></details>${soft('signout', 'Sign out')}` : `<h2>Shopping as a guest</h2><p>Sign in with a sample profile to post requests, chat and place demo orders.</p>${btn('auth', 'Sign in to demo')}`)}
 ${box(links.map(([r, t, i]) => A(r, ic(i) + t + ic('arrow', 17), 'link')).join(''))}${soft('lab', 'Preview controls')}</div>`
  )
}
actions.signout = () => {
  S.user = false
  S.destination = 0
  render()
}
const alertGroups = ['Order', 'Message', 'Bargain', 'Support']
const alertGroup = () => alertGroups.includes(q.get('group')) ? q.get('group') : ''
function notifications() {
  const group = alertGroup()
  const list = S.alerts.filter(a => !group || a.group === group)
  return (
    title('Notifications', 'account') +
    `<div class="narrow stack"><div class="between">${A('settings', 'Preferences', 'link')}${B('readAll', group ? 'Mark ' + group.toLowerCase() + ' updates read' : 'Mark all read', 'link')}</div>
 ${select('alertFilter', 'Show', [['', 'All updates'], ...alertGroups.map(k => {
    const unread = S.alerts.filter(a => a.group === k && !a.read).length
    return [k, unread ? k + ' (' + unread + ' unread)' : k]
  })], group)}
 ${list.map((a) => B('alert:' + a.id, pair(esc(a.title), a.read ? 'Read' : 'Unread') + '<small>' + a.group + ' · ' + when(a.date) + '</small>', 'box stack wide')).join('') || empty('No updates yet', 'Activity from your demo orders, messages and Bargains will appear here.')}</div>`
  )
}
actions.alert = (i) => {
  let a = byId(S.alerts, i)
  if (S.user && a) {
    a.read = true
    go(a.to)
  }
}
actions.readAll = () => {
  if (!S.user || page !== 'notifications') return
  const group = alertGroup()
  for (const a of S.alerts) if (!group || a.group === group) a.read = true
  render()
}
function settings() {
  return (
    title('Privacy & settings', 'account') +
    `<div class="narrow stack">${box(
      `<h2>Notifications</h2><p>Essential order events stay in the app. These switches are for the preview only.</p>${[
        ['push', 'Order push notifications'],
        ['email', 'Email receipts'],
        ['sms', 'SMS fallback'],
        ['marketing', 'Marketing updates'],
      ]
        .map(
          ([k, t]) =>
            `<label class="row"><input type="checkbox" name="pref-${k}" ${S.prefs[k] ? 'checked' : ''}>${t}</label>`,
        )
        .join('')}`,
    )}
 ${box(`<h2>Privacy</h2>${historyControl()}<p>Location is set manually. Contacts and GPS are never accessed.</p>${soft('area', 'Change area')}<p>Demo activity stays in this browser tab. Use only fictional details. Reset the preview to clear it. No real moderation, data requests or account changes.</p>${soft('data:access', 'Request a copy of my data')}${soft('data:deletion', 'Request account deletion')}${S.prefs.request ? note('Simulated ' + S.prefs.request + ' request recorded. No changes made.') : ''}${S.blocked.map((m) => soft('unblock:' + m, 'Unblock ' + seller(m).name)).join('')}`)}</div>`
  )
}
actions.unblock = (m) => {
  if(window.sharedChat)return window.sharedChat.block({m},false)
  S.blocked = S.blocked.filter((x) => x !== m)
  render()
}
actions.data = (t) =>
  modal(
    'Confirm demo request',
    box(
      'This simulates a verified ' +
        t +
        ' request. No information will be sent or deleted.' +
        B('confirmData:' + t, 'Confirm demo request') +
        soft('close', 'Cancel'),
    ),
  )
actions.confirmData = (t) => {
  if (canWrite()) S.prefs.request = t
  dlg.close()
  render()
  if (!online()) toast('Offline. Request not recorded.')
}
document.addEventListener('change', (e) => {
  const n = e.target.name
  if (n === 'alertFilter') go('notifications?group=' + e.target.value)
  if (n?.startsWith('pref-') && S.user) {
    S.prefs[n.slice(5)] = e.target.checked
    if (n === 'pref-history') {
      if (!e.target.checked) delete S.recent
      render()
      $('[name=pref-history]')?.focus({preventScroll:true})
    }
    persist()
    toast('Demo preference saved')
  }
})
function addresses(){
  const preferred=Number(S.preferredAddress)||0
  return title('Saved addresses','account')+'<div class="narrow stack">'+note('Use sample addresses only. No location permission or real address validation. Future Supabase address storage is not connected.')+
    [mockAddress,'9 Rooibos Walk, Aloe Park, GP'].map((a,i)=>box('<h3>'+esc(a)+'</h3><small>Fictional address · ground-floor demo</small>'+pill(preferred===i+1?'Preferred address':'Sample address')+B('map:area:delivery','View map','btn soft')+B('preferAddress:'+(i+1),preferred===i+1?'Preferred':'Set preferred','btn',preferred===i+1?'disabled':''))).join('')+
    box('<h3>Real address book</h3><p>Real address validation, delivery instructions, consent and secure synchronization will be enabled when the approved location and backend services are connected.</p>')+'</div>'
}
actions.preferAddress=(n)=>{if(!canWrite()||![1,2].includes(+n))return toast('Sign in and reconnect to update this sample preference');S.preferredAddress=+n;render();toast('Sample preference saved')}
function policies(){
 return title('Shopping and buyer help','support')+'<div class="narrow stack">'+note('Prototype only. No real payment, return, warranty or legal protection is established here.')+
 box('<h3>How LocalMarket works</h3><p>Independent merchants own the products. Browse anywhere in South Africa; orders are enabled only in the verified pilot area. LocalRide delivery or customer collection only.</p>')+
 box('<h3>Payments and prices</h3><p>Review merchandise and actual applicable delivery charges before confirming payment. The preview does not charge money. No customer card processing surcharge.</p>')+
 box('<h3>Item condition and merchant verification</h3><p>Illustrative photos are not proof of condition, availability or authenticity. For actual second-hand goods, the seller must supply real photos, defects, model and required verification before sale.</p>')+
 box('<h3>Returns, cancellation and warranty</h3><p>Use order-linked help to request a return, cancellation or refund. A submitted request is not a completed refund. Exact lawful policy, seller terms, support timelines and processor rules must be approved before launch.</p>'+btn('orders','Find an order')+A('support','Help & support','link'))+'</div>'
}
Object.assign(views, { order, orders, support, settings, account, notifications, addresses, policies })
