const views = { home },
  actions = {},
  forms = {}
let scrolls = {}
let removedSave=null
const privatePages =
  'request offer messages thread checkout fulfilment confirmation orders order notifications settings addresses recent'.split(
    ' ',
  )
function go(r) {
  if (dlg.open) dlg.close()
  if (location.hash === '#' + r) render(true)
  else location.hash = r
}
// Only active startup or the explicit catalogue-loading simulation gets a blocking overlay.
const cataloguePages = ['home', 'search', 'categories', 'category', 'shop', 'product']
function syncLoader(catalogueLoading) {
  const overlay = $('#lm-loader')
  const wasDemo = overlay.dataset.mode === 'demo' && !overlay.hidden
  clearTimeout(window.lmStartupWatchdog)
  root.inert = catalogueLoading
  $('.skip').inert = catalogueLoading
  root.setAttribute('aria-busy', String(catalogueLoading))
  document.body.classList.toggle('lm-blocking', catalogueLoading)
  if (catalogueLoading) {
    overlay.dataset.mode = 'demo'
    $('#lm-loader-status').textContent = 'Loading products…'
    $('#lm-loader-hint').textContent = 'Preview simulation — restore the catalogue when ready.'
    $('#lm-loader-hint').hidden = false
    $('#lm-loader-demo').hidden = false
    $('#lm-loader-reload').hidden = true
    overlay.hidden = false
    if (!wasDemo) $('#lm-loader-demo').focus({ preventScroll: true })
  } else {
    overlay.hidden = true
    overlay.dataset.mode = 'ready'
    if (wasDemo) $('#main')?.focus({ preventScroll: true })
  }
}
let returning = false
let lastEntry = window.navigation?.currentEntry?.index
window.addEventListener('popstate',()=>{
  const entry = window.navigation?.currentEntry?.index
  returning = entry < lastEntry
  lastEntry = entry
})
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
function rollNumber(el) {
  if (!el || reduceMotion.matches) return
  el.getAnimations().forEach(a=>a.cancel())
  el.animate([{transform:'translateY(7px)',opacity:.45},{transform:'translateY(-2px)',opacity:1,offset:.7},{transform:'none'}],220)
}
function render(fresh = false) {
  const origin = route
  const path = location.hash.slice(1) || 'home'
  if (path !== route) {
    previous = route
    scrolls[route] = scrollY
    route = path
    fresh = true
    dlg.close()
  }
  ;[page, id, extra] = route.split('?')[0].split('/')
  q = new URLSearchParams(route.split('?')[1])
  if(page!=='saved')removedSave=null
  tick()
  const active = document.activeElement?.dataset?.do
  const fills = new Map()
  if (!reduceMotion.matches && (page==='orders'||page==='order') && route===origin)
    root.querySelectorAll('[data-track]').forEach(el=>fills.set(el.dataset.track,el.style.width))
  root.innerHTML = shell()
  let view = Object.hasOwn(views, page)
    ? views[page]
    : () => empty('Page unavailable', '', btn('home', 'Back home'))
  if (privatePages.includes(page) && !S.user) view = () => auth()
  if (
    cataloguePages.includes(page) &&
    ['error', 'loading', 'empty'].includes(S.scenario)
  ) {
    const s = S.scenario
    // During loading the actual status and recovery control are in the full-screen overlay.
    view = () => s === 'loading' ? '' : empty(
      s === 'error' ? 'Catalogue couldn’t load' : 'No items in this sample',
      'Preview scenario',
      B('retry', s === 'error' ? 'Retry' : 'Restore catalogue'),
    )
  }
  const surface = $('#view')
  surface.innerHTML = view()
  const from = origin?.split(/[/?]/)[0]
  surface.dataset.screen = page
  if(!reduceMotion.matches && origin!==route && (page==='saved'||page==='notifications'||page==='account'))
    surface.classList.add('personal-entry')
  if (!reduceMotion.matches && (page==='orders'||page==='order')) {
    surface.querySelectorAll('[data-track]').forEach(el=>{
      const width=fills.get(el.dataset.track)||'0%'
      if(width!==el.style.width) el.animate([{width},{width:el.style.width}],{duration:480,easing:'ease-out'})
    })
  }
  if (from && from !== page && !reduceMotion.matches) {
    const steps = ['cart','fulfilment','checkout','confirmation']
    const direction = steps.includes(from) && steps.includes(page) ? steps.indexOf(page)<steps.indexOf(from) : page==='home'||returning
    surface.classList.add(direction?'enter-back':'enter-forward')
    surface.onanimationend = e => {
      if (e.target === surface) surface.classList.remove('enter-forward','enter-back')
    }
    const progress = surface.querySelector('.journey-fill')
    if(progress)progress.animate([{width:Math.min(3,steps.indexOf(from)+1)*100/3+'%'}, {width:progress.style.width}],{duration:420,easing:'ease-out'})
    surface.querySelectorAll('.summary strong,.checkout-total-head strong,.item-price strong').forEach(rollNumber)
  }
  returning = false
  if (!$('#view h1') && $('#view h2')) {
    let heading = $('#view h2')
    heading.setAttribute('role', 'heading')
    heading.setAttribute('aria-level', '1')
  }
  document.title =
    ($('#view h1')?.textContent || $('#view h2')?.textContent || 'Shop') + ' · LocalMarket'
  persist()
  if (fresh) {
    if (previous) $('#main').focus({ preventScroll: true })
    scrollTo(0, scrolls[route] || 0)
  } else if (active)
    [...root.querySelectorAll('[data-do]')]
      .find((e) => e.dataset.do === active)
      ?.focus({ preventScroll: true })
  syncLoader(cataloguePages.includes(page) && S.scenario === 'loading')
}
function lab() {
  modal(
    'Preview controls',
    `<div class="stack"><p>Fictional data in this tab. Use sample details only. No messages or money leave this device.</p>
${field(
  'sim',
  'sim',
  select(
    'network',
    'Connection',
    [
      ['online', 'Online'],
      ['offline', 'Offline'],
    ],
    S.network,
  ) +
    select(
      'scenario',
      'Catalogue & service',
      [
        ['normal', 'Normal'],
        ['loading', 'Loading · animated logo'],
        ['error', 'Load error'],
        ['empty', 'Empty catalogue'],
        ['quote', 'LocalRide quote unavailable'],
        ['chat', 'Chat send failure'],
      ],
      S.scenario,
    ) +
    select(
      'payMode',
      'Next payment',
      [
        ['success', 'Success'],
        ['fail', 'Declined'],
        ['unknown', 'Unknown result'],
        ['slow', 'Slow response · 5 seconds'],
        ['lost', 'Confirmation lost after order saved'],
        ['partial', 'Paid · last shop needs review'],
      ],
      S.payMode,
    ) +
    sub('Apply simulation'),
)}
<div class="row">${[16, 61, 1441].map((n) => soft('clock:' + n, n > 1000 ? '+24 hours 1 min' : '+' + n + ' min')).join('')}</div>
${S.cart.length ? soft('lose', 'Last cart item sells out') + soft('raise', 'Raise last item price by R 10') : ''}${B('reset', 'Reset all demo data', 'link danger')}</div>`,
  )
}
Object.assign(actions, {
  area: () =>
    modal(
      'Choose your area',
      `<div class="stack"><p>Browse across South Africa. Only Aloe Park has ordering in this fictional preview.</p>${schematicMap()}${areas.map((a, i) => B('loc:' + i, a + (S.area === i ? ' ' + ic('check') : ''), 'btn soft wide')).join('')}</div>`,
    ),
  loc: (i) => {
    S.area = +i
    S.areaConfirmed = true
    dlg.close()
    render()
    toast(areas[i])
  },
  lab,
  galleryStep: (pid,step) => stepGallery(pid,step),
  galleryPick: (pid,index) => paintGallery(pid,index),
  map: (m,mode) => modal('Location preview', schematicMap(m === 'area' ? null : Number(m), mode || 'shop')),
  share: (pid) => shareProduct(pid),
  copyShare: async () => {
    const el=dlg.querySelector('[name=shareLink]')
    if(!el)return
    try {await navigator.clipboard.writeText(el.value);toast('Preview link copied')} catch {el.focus();el.select();toast('Select and copy the link')}
  },
  close: () => dlg.close(),
  back: (r) => (previous && history.length > 1 ? history.back() : go(r || 'home')),
  retry: () => {
    S.scenario = 'normal'
    render()
  },
  online: () => {
    S.network = 'online'
    render()
  },
  clock: (n) => {
    S.offset += Number(n) * min
    dlg.close()
    render()
    toast('Demo time advanced')
  },
  reset: () =>
    modal(
      'Reset this preview?',
      box(
        'This clears all demo activity in this tab.' +
          B('clear', 'Reset preview') +
          soft('close', 'Go back'),
      ),
    ),
  clear: () => {
    S = seed()
    scrolls = {}
    persist()
    location.replace(location.href.split('#')[0] + '#home')
    location.reload()
  },
  save: (n) => {
    const p = prod(n)
    if (!visible(p)) return
    if (S.saved[n]) {
      if(page==='saved')removedSave={id:n,price:S.saved[n]}
      delete S.saved[n]
    }
    else {
      if(removedSave?.id===n)removedSave=null
      S.saved[n] = p.price
    }
    render()
    if(page==='saved'&&!S.saved[n])return $('[data-do=undoSave]')?.focus()
    document.querySelector('[data-do="save:'+n+'"]')?.classList.add('save-change')
    toast(S.saved[n] ? 'Saved to favourites' : 'Removed from saved')
  },
  undoSave: () => {
    if(page!=='saved'||!removedSave)return
    const {id,price}=removedSave
    removedSave=null
    if(visible(prod(id))&&!S.saved[id])S.saved[id]=price
    render()
    const restored=root.querySelector('.saved-item [data-do="save:'+id+'"]')
    restored?.classList.add('save-change')
    restored?.focus()
  },
  raise: () => {
    prod(S.cart.at(-1).id).price += 1000
    dlg.close()
    render()
  },
  lose: () => {
    let p = prod(S.cart.at(-1).id)
    p.stock = 0
    p.counts = {}
    dlg.close()
    render()
  },
})
forms.sim = (d) => {
  Object.assign(S, d)
  if (!online() && S.hold?.payment === 'pending') S.hold.payment = 'unknown'
  dlg.close()
  render()
}
forms.search = (d) => go('search?' + discoveryParams(d.term))
document.addEventListener('click', (e) => {
  if (e.target === dlg) {
    const r = dlg.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dlg.close()
  }
  const a = e.target.closest('a')
  if (a && a.hash === '#' + route) {
    e.preventDefault()
    dlg.close()
    scrollTo(0, 0)
    $('#main').focus({ preventScroll: true })
    return
  }
  if (a?.classList.contains('skip')) {
    e.preventDefault()
    $('#main').focus()
    return
  }
  const b = e.target.closest('[data-do]')
  if (!b || b.disabled) return
  const [k, ...args] = b.dataset.do.split(':')
  if (Object.hasOwn(actions, k)) {
    actions[k](...args)
    persist()
  }
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  const f = e.target,
    d = Object.fromEntries(new FormData(f)),
    k = f.dataset.form
  if (Object.hasOwn(forms, k)) {
    forms[k](d, f)
    persist()
  }
})
window.addEventListener('hashchange', () => render(true))
history.scrollRestoration = 'manual'
window.addEventListener('load', () => render(true))
