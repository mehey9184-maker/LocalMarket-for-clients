const $ = (q) => document.querySelector(q),
  root = $('#root'),
  dlg = $('dialog')
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k],
  )
const paths = {
  logout: 'M10 3H4v18h6M10 12h11m-5-5 5 5-5 5',
  up: 'm6 15 6-6 6 6',
  stopOrder: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M5 5l14 14',
  home: 'M3 10l9-7 9 7v10H15v-7H9v7H3z',
  categories: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  bargain: 'M3 3h9l10 10-9 9L3 12zM9 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  compare: 'M3 7h18l-4-4m4 14H3l4 4',
  bin: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  truck: 'M2 17V5h12v12H8M14 9h4l4 5v3h-2M2 17h2m10 0h2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  card: 'M2 5h20v14H2zM2 10h20M6 15h4',
  share: 'M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  cart: 'M2 3h3l3 13h11l3-10H6M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  account: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
  messages: 'M21 11a9 8 0 0 1-12 8l-6 2 1.6-5A9 8 0 1 1 21 11M8 10h8m-8 4h5',
  saved: 'M12 21 4 13C-3 5 7-1 12 6c5-7 15-1 8 7z',
  notifications: 'M4 17h16c-4-5 1-13-8-13S8 12 4 17M10 20q2 2 4 0M12 2v2',
  pin: 'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  previous: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  orders: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  close: 'M5 5l14 14M5 19 19 5',
  plus: 'M4 12h16M12 4v16',
  check: 'M4 12l5 5L20 6',
  settings:
    'M3 7h5m5 0h8M3 17h10m5 0h3M8 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  store: 'M4 11v10h16V11M2 9l3-6h14l3 6q-2 5-6 1-4 4-8 0-4 4-6-1M9 21v-6h6v6',
  c0: 'M5 10V7q0-3 3-3h8q3 0 3 3v3M5 19v2m14-2v2M6 14v-2a2 2 0 0 0-4 0v5q0 2 2 2h16q2 0 2-2v-5a2 2 0 0 0-4 0v2z',
  c1: 'M8 3l-6 3 2 6 3-2v11h10V10l3 2 2-6-6-3a4 4 0 0 1-8 0',
  c2: 'M5 4q0-2 2-2h10q2 0 2 2v17H5zM6 10h12M8 6v1m0 6v3',
  c3: 'M2 4h20v13H2zM12 17v3m-5 0h10',
  c4: 'M21 6a6 6 0 0 1-8 8l-7 7a2 2 0 0 1-3-3l7-7a6 6 0 0 1 8-8l-4 4 3 3z',
  c5: 'M7 14h10l-1 7H8zM12 14Q12 3 21 3q0 8-9 8M12 13Q2 13 3 5q9 0 9 8',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.1',
}
const ic = (k, n = 21, fill = 'none') =>
  `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const A = (r, t, c = '', attr = '') => `<a class="${c}" href="#${esc(r)}" ${attr}>${t}</a>`
const B = (a, t, c = 'btn', attr = '') =>
  `<button type="button" class="${c}" data-do="${esc(a)}" ${attr}>${t}</button>`
const btn = (r, t) => A(r, t, 'btn'),
  soft = (a, t) => B(a, t, 'btn soft'),
  sub = (t) => `<button class="btn">${t}</button>`
const opt = (v, t, sel) =>
  `<option value="${esc(v)}" ${String(v) === String(sel) ? 'selected' : ''}>${esc(t)}</option>`
const select = (n, label, list, v) =>
  `<label>${label}<select name="${n}">${list.map((x, i) => (Array.isArray(x) ? opt(...x, v) : opt(i, x, v))).join('')}</select></label>`
const txt = (n, label, v = '', extra = '') =>
  `<label>${label}<input name="${n}" value="${esc(v)}" ${extra}></label>`
const field = (name, action, body) =>
  `<form id="${name}" data-form="${action}" class="stack">${body}</form>`
const pill = (t) => `<span class="pill">${t}</span>`
const note = (t, bad = false) => `<div class="note ${bad ? 'bad' : ''}">${t}</div>`
const box = (t, c = '') => `<section class="box stack ${c}">${t}</section>`
const pair = (a, b) => `<div class="between"><span>${a}</span><strong>${b}</strong></div>`
const empty = (t, x = '', action = '') => box(`<h2>${t}</h2>${x ? `<p>${x}</p>` : ''}${action}`, 'empty')
const title = (t, r = 'home') =>
  `<div class="row title">${B('back:' + r, ic('back'), 'icon', 'aria-label="Back"')}<h1>${t}</h1></div>`
const head = (t, r, label = 'View all') =>
  `<div class="between section"><h2>${t}</h2>${r ? A(r, label + ic('arrow', 18), 'link') : ''}</div>`
const photo = (p, c = '', lazy = false) =>
  media['p' + (p.id < 16 ? p.id : p.img) + '.webp']
    ? `<img class="${c}" src="${media['p' + (p.id < 16 ? p.id : p.img) + '.webp']}" alt="${esc(p.name)}" ${lazy ? 'loading="lazy"' : ''}>`
    : '<span>Photo unavailable</span>'
function modal(t, body) {
  dlg.innerHTML = `<div class="between"><h2 id="modalTitle">${t}</h2>${B('close', ic('close'), 'icon', 'aria-label="Close"')}</div>${body}`
  if (!dlg.open) dlg.showModal()
}
let tid
function toast(t) {
  clearTimeout(tid)
  $('#toast').textContent = t
  tid = setTimeout(() => ($('#toast').textContent = ''), 3800)
}
const logo = `BRAND_MARK_HERE LocalMarket`
let route = '',
  page = '',
  id = '',
  extra = '',
  q,
  previous = '',
  showFilters = false
function shell() {
  const count = sum(S.cart, (l) => l.qty)
  const activeTab =
    {
      new: 'bargain',
      request: 'bargain',
      offer: 'bargain',
      category: 'categories',
      order: 'orders',
      settings: 'account',
      auth: 'account',
      thread: 'messages',
      fulfilment: 'cart',
      checkout: 'cart',
      confirmation: 'orders',
    }[page] || page
  const nav = (r, t, c = '', num = 0) =>
    A(
      r,
      ic(r) + (r==='categories' ? '<span class="dt">Categories</span><span class="mob">Browse</span>' : `<span>${t}</span>`) + `${num ? `<b class="count">${num}</b>` : ''}`,
      'nav ' + c,
      (activeTab === r ? 'aria-current="page" ' : '') + (r==='categories' ? '' : `aria-label="${t}${num ? ' ' + num : ''}"`),
    )
  const promptArea = page==='home' && S.area===0 && !S.areaConfirmed
  const areaLabel = esc(areas[S.area]) + (promptArea ? '<small>Confirm or change area</small>' : '')
  const location = B('area', ic('pin', 19) + '<span>'+areaLabel+'</span>' + ic('down', 15), promptArea ? 'place home-place' : 'place')
  const search = `<form class="search" role="search" data-form="search"><input aria-label="Search products or shops" type="search" name="term" list="searchHints" maxlength="80" value="${esc(q.get('term'))}" placeholder="Search products or shops"><datalist id="searchHints">${searchHints(q.get("term"))}</datalist><button aria-label="Search">${ic('search', 21)}</button></form>`
  const toolsButton = B('lab', ic('settings', 18) + 'Preview', 'place lab')
  return `<header><div class="wrap top">${A('home', logo, 'brand')}${location}${search}<div class="actions">${nav('saved', 'Saved')}${nav('messages', 'Inbox', '', S.user ? S.threads.filter((t) => t.unread).length : 0)}${nav('cart', 'Cart', 'dt', count)}${nav('account', 'Account', 'dt')}${nav('notifications', 'Alerts', 'mob', S.user ? S.alerts.filter((a) => !a.read).length : 0)}</div></div>
 <div class="wrap second"><nav>${nav('home', 'Home')}${nav('categories', 'Categories')}${nav('bargain', 'Bargain')}${nav('orders', 'Orders')}${nav('cart', 'Cart', 'mob', count)}${nav('account', 'Account', 'mob')}</nav><div class="row">${nav('notifications', 'Alerts', 'dt', S.user ? S.alerts.filter((a) => !a.read).length : 0)}${toolsButton}</div></div></header>
 <main tabindex="-1" id="main" class="wrap" aria-label="Marketplace">${!online() ? note('Offline simulation · Cached catalogue only. ' + B('online', 'Reconnect', 'link'), true) : ''}${volatile ? note('Temporary session · Reloading will reset your preview.') : ''}${S.area && !['orders', 'order', 'confirmation'].includes(page) ? note('Browse only here. Ordering is available in the Aloe Park demo. ' + B('area', 'Change area', 'link')) : ''}<div id="view"></div></main>
 <footer class="wrap between"><span>LocalMarket preview · Fictional shops and prices</span>${A('support', 'Help & support', 'link')}</footer>`
}
function saveBtn(p) {
  const on = !!S.saved[p.id]
  return B(
    'save:' + p.id,
    ic('saved', 22, on ? 'currentColor' : 'none'),
    'icon save',
    `aria-pressed="${on}" aria-label="${on ? 'Unsave' : 'Save'} ${esc(p.name)}"`,
  )
}
function cards(list) {
  return list.length
    ? `<div class="cards">${list.map((p, i) => `<article class="card">${A('product/' + p.id, `<div class="shot">${photo(p, '', i > 4)}${p.used || !p.stock ? pill(!p.stock ? 'Sold out' : 'Second-hand') : ''}</div><div class="info"><strong class="money">${price(p.price)}</strong><h3>${esc(p.name)}</h3>${p.sku ? '<small class="variant-label">'+esc(p.options[0])+'</small>' : ''}<small>${esc(seller(p.m).name)}</small><small>${ic('pin', 14)} ${areas[seller(p.m).area].split(',')[0]} · ${!local(p.m) ? 'Browse only' : condition(p)}</small></div>`)}${saveBtn(p)}</article>`).join('')}</div>`
    : empty(
        'No products found',
        'Try a different search or category.',
        btn('search', 'See all products'),
      )
}
function hero() {
  return `<section class="hero"><img alt="" src="${media['hero.webp']}"><div><h1>Your list. <span>Your price.</span></h1><p>Ask local shops to match your budget.</p>${S.area===0 ? btn('new', 'Start a Bargain ' + ic('arrow', 19)) : B('area','Choose eligible area','btn')+ '<small> Browse nationwide; Bargain posting is unavailable here.</small>'}</div></section>`
}
function home() {
  const list = S.products.filter(visible)
  return (
    hero() +
    `<div class="cats" role="group" aria-label="Shop by category">${cats.map((c, i) => A('category/' + i, ic('c' + i, 25) + c)).join('')}${A('categories', ic('categories') + 'All categories')}</div>` +
    head(S.area ? 'Explore South Africa' : 'Finds near you', 'search' + (S.area ? '' : '?area=0')) +
    cards(list.filter((p) => S.area || local(p.m)).slice(0, 8)) +
    head('Independent shops', 'search?type=shops') +
    shopsGrid(S.shops.filter((m) => m.active && (!S.sharedCatalogue || list.some(p => p.m === m.id))).slice(0, 4))
  )
}
function shopsGrid(list) {
  return `<div class="cards">${list.map((m) => A('shop/' + m.id, ic('store', 30) + `<h3>${m.name}</h3><small>${m.type} · ${areas[m.area]}</small>`, 'box stack')).join('')}</div>`
}
