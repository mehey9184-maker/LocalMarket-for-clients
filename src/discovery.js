const publicList = () => S.products.filter(visible)
const subgroups = [
  ['Sofa', 'Cupboard', 'Bed', 'Chair'],
  ['Sneakers', 'Jacket', 'Tote'],
  ['Fridge'],
  ['Headphones', 'Phone'],
  ['Drill'],
  ['Monstera'],
]
const opts = (list, label) => [['', label], ...list.map((x, i) => [i, x])]
// Keep refinements only when searching within the marketplace results.
function discoveryParams(term) {
  const params = new URLSearchParams(page === 'search' ? q : '')
  params.set('term', (term || '').trim())
  params.set('type', params.get('type') || 'products')
  return params
}

function searchHints(term) {
  const params = discoveryParams(term)
  const needle = normSearch(term)
  const shopsFirst = params.get('type') === 'shops'
  const choices = new Map()
  function add(name, kind, score) {
    const key = normSearch(name)
    if (!key || name.length > 80) return
    const rank = (key.startsWith(needle) ? 0 : key.includes(needle) ? 1 : 2 + score) * 3 +
      (kind === 'Category' ? 2 : (kind === 'Shop') === shopsFirst ? 0 : 1)
    if (!choices.has(key) || choices.get(key).rank > rank) choices.set(key, {name, kind, rank})
  }
  const scores = new Map()
  for (const p of matchingProducts(params, scores)) {
    const score = scores.get(p)
    add(p.name, 'Product', score)
    add(seller(p.m).name, 'Shop', score)
    if (needle && normSearch(cats[p.c]).includes(needle)) add(cats[p.c], 'Category', score)
  }
  return [...choices.values()].sort((a,b) => a.rank - b.rank).slice(0,16)
    .map(({name, kind}) => {
      // Native datalists also filter labels. Retain the typed alias for related matches.
      const related = needle && !name.toLowerCase().includes(term.trim().toLowerCase())
      return '<option value="' + esc(name) + '" label="' + esc(related ? kind + ' · ' + term : kind) + '"></option>'
    }).join('')
}

function filterParams(data) {
  const params = new URLSearchParams(q)
  for (const [k,v] of Object.entries(data)) v ? params.set(k,v) : params.delete(k)
  return params
}

function resultCount(products, shops) {
  return shops ? new Set(products.map(p => p.m)).size : products.length
}

document.addEventListener('input', ({target}) => {
  const form = target.form
  if (form?.dataset.form === 'search' && target.name === 'term') {
    form.querySelector('datalist').innerHTML = searchHints(target.value)
  }
  if (form?.dataset.form === 'filters') {
    const button = form.querySelector('button')
    if (!form.matches(':valid')) {
      button.textContent = 'Apply filters'
      return
    }
    const params = filterParams(Object.fromEntries(new FormData(form)))
    const count = resultCount(matchingProducts(params), params.get('type') === 'shops')
    button.textContent = 'Apply filters (' + count + ')'
  }
})

const conditions = ['New', 'Second-hand']
const availability = ['In stock', 'Collection here', 'LocalRide here']
const sortNames = ['Relevance', 'Lowest price', 'Highest price']

function filters() {
  return field(
    'filters',
    'filters',
    select('cat', 'Category', opts(cats, 'All categories'), page === 'category' ? id : q.get('cat')) +
      select('area', 'Shop area', opts(areas.slice(0, 3), 'Nationwide'), q.get('area')) +
      select('state', 'Condition', opts(conditions, 'Any condition'), q.get('state')) +
      select(
        'availability',
        'Availability',
        opts(availability, 'All listings'),
        q.get('availability'),
      ) +
      txt('max', 'Max price (R)', q.get('max'), 'type="number" min="0" step=".01" max="9999999"') +
      select('sort', 'Sort by', sortNames, q.get('sort')) +
      sub('Apply filters') +
      A('search', 'Clear all', 'link'),
  )
}
function matchingProducts(q, scores) {
  const term = (q.get('term') || '').toLowerCase(),
    avail = q.get('availability')
  const matches = (k, v) => !q.get(k) || q.get(k) === String(v)
  const matchesTerm = p => {
    const score = term ? productSearchScore(p, term) : 0
    if (!Number.isFinite(score)) return false
    scores?.set(p, score)
    return true
  }
  return publicList().filter(
    (p) =>
      matches('cat', p.c) &&
      matches('area', seller(p.m).area) &&
      matches('state', +p.used) &&
      (!q.get('max') || p.price <= cents(q.get('max'))) &&
      (!avail ||
        (p.stock > 0 && (avail === '0' || (local(p.m) && (avail === '1' || S.scenario !== 'quote'))))) &&
      matchesTerm(p),
  )
}

// Offer only changes that produce visible results. Never relax a filter silently.
function recoverSearch(params) {
  const shops = params.get('type') === 'shops'
  const links = []
  const offer = (key, value, label) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    const products = matchingProducts(next)
    const count = resultCount(products, shops)
    if (count) links.push(A('search?' + next, esc(label) + ' (' + count + ')', 'btn soft'))
  }
  const words = normSearch(params.get('term')).split(' ').filter(Boolean)
  if (words.length > 1 && words.length <= 6) {
    for (const word of new Set(words)) {
      const shorter = words.filter(w => w !== word).join(' ')
      if (shorter && shorter.length <= 24) offer('term', shorter, 'Try “' + shorter + '”')
    }
  }
  const labels = { max: 'Remove price limit', cat: 'All categories', area: 'All areas',
    state: 'Any condition', availability: 'All listings' }
  for (const [key, label] of Object.entries(labels)) {
    if (params.get(key)) offer(key, '', label)
  }
  return empty('Nothing matches yet',
    links.length ? 'Change one thing and keep the rest of your search.' : 'Try a broader search or clear your filters.',
    links.slice(0, 3).join('') + btn('search', 'Clear all') + A('categories', 'Browse categories', 'btn soft'))
}

function appliedFilters() {
  const chips = []
  for (const [key, names] of Object.entries({cat:cats, area:areas, state:conditions, availability, max:null, sort:sortNames})) {
    const value = q.get(key)
    if (!value || (key === 'sort' && value === '0')) continue
    const amount = key === 'max' ? cents(value) : null
    const label = names ? names[Number(value)] : amount !== null && 'Up to ' + price(amount).replace(/\.00$/, '')
    if (!label) continue
    const next = new URLSearchParams(q)
    next.delete(key)
    chips.push(A('search?' + next, esc(label) + ic('close', 15), 'refine', 'aria-label="Remove ' + esc(label) + '"'))
  }
  return chips.length ? '<div class="applied" role="group" aria-label="Active filters">'+chips.join('')+'</div>' : ''
}

function search() {
  const term = (q.get('term') || '').toLowerCase(),
    shopsOnly = q.get('type') === 'shops'
  const scores = new Map()
  const products = matchingProducts(q, scores)
  const sort = q.get('sort')
  products.sort((a, b) =>
    sort === '1'
      ? a.price - b.price
      : sort === '2'
        ? b.price - a.price
        : scores.get(a) - scores.get(b) || Number(b.name.toLowerCase().includes(term)) - Number(a.name.toLowerCase().includes(term)),
  )
  const list = [...new Set(products.map((p) => seller(p.m)))]
  const tab = (k, t) => {
    const u = new URLSearchParams(q)
    u.set('type', k)
    const current = shopsOnly === (k === 'shops')
    return A('search?' + u, ic(k === 'shops' ? 'store' : 'categories',18) + t, 'result-tab', current ? 'aria-current="page"' : '')
  }
  return (
    title(term ? 'Results for “' + esc(q.get('term')) + '”' : 'Browse the marketplace') +
    `<div class="rail discovery"><aside class="box stack"><h3 class="row">${ic("settings",20)} Filters</h3>${filters()}</aside><div class="stack"><div class="result-bar">${tab('products', 'Products (' + products.length + ')')}${tab('shops', 'Shops (' + list.length + ')')}${B('filters', ic('settings', 17) + ' Filters', 'btn soft filters')}</div>${appliedFilters()}${term && products.length && products.some(p => scores.get(p) > 0) ? note('Showing related search matches.') : ''}${!products.length ? recoverSearch(q) : shopsOnly ? shopsGrid(list) : cards(products)}</div></div>`
  )
}
forms.filters = (d) => go('search?' + filterParams(d))
actions.filters = () => modal('Filters', filters().replace('id="filters"', 'id="dialogFilters"'))
const missing = () =>
  empty(
    'This item is unavailable',
    'It may be private, expired or no longer listed.',
    btn('home', 'Back to home'),
  )
function sizeChoices(p, selected) {
  if (p.sku && typeof relatedSkus === 'function') return relatedSkus(p)
  if (p.options.length === 1) return ''
  return select('variant', 'Size', p.options.map((size, v) => {
    const left = stock(p, v)
    return size + ' · ' + (left ? price(unit(p, v)) + ' · ' + left + ' left' : 'Sold out')
  }), selected)
}

function quantitySummary(p, v, qty, limit) {
  if (!Number.isInteger(qty) || qty < 1 || qty > limit) return 'Enter a whole quantity from 1 to ' + limit + '.'
  return qty + ' × ' + price(unit(p, v)) + ' = ' + price(qty * unit(p, v))
}

function purchaseForm(p, v, available) {
  const inCart = S.cart.find(line => line.id === p.id && line.v === v)?.qty || 0
  const limit = available - inCart
  if (limit <= 0) return note('Your cart already contains all available stock for this selection.') + btn('cart', 'View cart')
  const size = p.sku || p.options.length > 1 ? esc(p.options[v]) + ' · ' : ''
  return field('add', 'add',
    `<div class="between qty-line"><label for="itemQty">Quantity</label><div class="stepper">
      <input type="button" data-do="stepQty:down" value="−" aria-label="Decrease quantity" disabled>
      <input id="itemQty" type="number" name="qty" inputmode="numeric" required min="1" max="${limit}" step="1" value="1">
      <input type="button" data-do="stepQty:up" value="+" aria-label="Increase quantity" ${limit===1?'disabled':''}>
    </div></div>` +
    (inCart ? '<small>' + inCart + ' in cart · ' + limit + ' more available</small>' : '') +
    `<output aria-live="polite" aria-label="Item subtotal">${quantitySummary(p, v, 1, limit)}</output>
     <div class="buybar"><div class="mob stack"><b>${price(unit(p, v))}</b><small>${size}<span>1 item</span></small></div>${sub(ic('cart',19)+' Add to cart')}</div>`)
}

actions.stepQty = direction => {
  const field = $('#itemQty')
  if (!field) return
  if (direction === 'up') field.stepUp()
  else field.stepDown()
  field.dispatchEvent(new Event('input', { bubbles:true }))
}

document.addEventListener('input', ({target}) => {
  if (target.form?.id !== 'add' || target.name !== 'qty') return
  const v = Number($('[name=variant]')?.value || 0)
  const qty = target.valueAsNumber, form = target.form, limit = +target.max
  const valid = target.validity.valid
  for(const el of form.querySelectorAll('output,.buybar b,#itemQty')) rollNumber(el)
  form.querySelector('output').textContent = quantitySummary(prod(id), v, qty, limit)
  form.querySelector('.buybar b').textContent = valid ? price(unit(prod(id),v) * qty) : 'Check quantity'
  form.querySelector('.buybar small span').textContent = valid ? qty + (qty === 1 ? ' item' : ' items') : '1–' + limit
  form.querySelector('[data-do="stepQty:down"]').disabled = qty <= 1
  form.querySelector('[data-do="stepQty:up"]').disabled = qty >= limit
})

function hasStock(p) {
  return p.options.some((_, v) => stock(p, v) > 0)
}
function relatedItems(items, label) {
  const categories = new Set(items.map(p => p.c))
  const excluded = new Set([...items, ...S.cart].map(p => p.id))
  const matches = publicList().filter(p =>
    categories.has(p.c) && !excluded.has(p.id) && !S.saved[p.id] && hasStock(p) &&
    !S.blocked.includes(String(p.m)) && (S.area !== 0 || local(p.m)))
  return matches.length ? head(label) + cards(matches.slice(0, 4)) : ''
}

function historyControl() {
  return '<label class="row"><input type="checkbox" name="pref-history" ' +
    (S.prefs.history ? 'checked' : '') + '> Remember recently viewed products in this tab</label>' +
    '<small>Turning this off clears your viewing history. Saved items stay in your list.</small>'
}
function recent() {
  const items = S.prefs.history ? (S.recent || []).map(prod).filter(visible) : []
  return title('Recently viewed', 'account') +
    box(historyControl() + (S.recent?.length ? soft('clearRecent', 'Clear history') : '')) +
    (items.length ? cards(items) + relatedItems(items, 'More from recently viewed categories') :
      empty('No recent products', 'Only available listings appear here.', btn('search', 'Browse products')))
}
actions.clearRecent = () => {
  if (S.user) modal('Clear viewing history?', box('Your saved items will stay in place.' +
    B('confirmClearRecent', 'Clear history') + soft('close', 'Go back')))
}
actions.confirmClearRecent = () => {
  if (!S.user) return
  delete S.recent
  dlg.close()
  render()
}

function product() {
  const p = prod(id)
  if (!visible(p)) return missing()
  if (S.user && S.prefs.history && S.recent?.[0] !== p.id)
    S.recent = [p.id, ...(S.recent || []).filter(i => i !== p.id)].slice(0, 12)
  const v = Math.max(0, p.options.indexOf(q.get('variant'))),
    s = stock(p, v),
    m = seller(p.m)
  const choices = sizeChoices(p,v)
  const variant = choices || (p.sku ? '<b>'+esc(p.options[v])+'</b>' : '')
  return `<div class="row title item-title">${B('back:home', ic('back'), 'icon', 'aria-label="Back"')}
    ${A('category/' + p.c, cats[p.c], 'link')}${B('share:'+p.id,ic('share',18)+' Share product','link')}</div>
    <div class="detail item-detail">
      <div class="item-media">${galleryMarkup(p)}${saveBtn(p)}</div>
      <div class="stack item-buy">
        <div class="between"><h1>${esc(p.name)}</h1>${pill(condition(p))}</div>
        ${A('shop/' + p.m, ic('store',18) + esc(m.name) + ' · ' + esc(areas[m.area]), 'link seller-link')}
        <div class="between item-price"><strong class="money">${price(unit(p,v))} <small>each</small></strong>
          <span class="${s?'available':'unavailable'}">${s ? s + ' in stock' : 'Sold out'}</span></div>
        ${variant}
        ${!p.sku && p.used ? '<p>'+esc(p.desc)+'</p>' : ''}
        ${s && local(p.m) ? purchaseForm(p, v, s) : !local(p.m) ? soft('area', 'Choose area') : note(p.options.length > 1 ? 'This size is sold out. Choose another size or browse similar products.' : 'This item is sold out. Browse similar products.', true) + A('category/' + p.c, 'Browse similar products', 'btn soft wide')}
        <div class="item-actions">${A('new?item='+p.id+'&v='+v,ic('bargain',18)+' Start a Bargain','btn soft')}${soft('chat:'+p.m+':product/'+p.id,ic('messages',18)+' Ask the shop')}</div>
        <small>${local(p.m) ? 'Free collection · LocalRide quoted at checkout. ' + (p.large ? 'Bulky item, vehicle check required. ' : '') + 'Preparation time to be confirmed.' : 'Browse only in your area.'}</small>
      </div>
      <div class="stack item-info">
        <h2>Product details</h2>
        ${p.sku ? '<small>Product code · '+esc(p.sku)+'</small>' : p.used ? '' : '<p>'+esc(p.desc)+'</p>'}
        <div><b>Packed size and weight</b><p>${esc(p.size)}</p></div>
        <details><summary>Condition, returns & reviews</summary><p>${p.used ? 'Second-hand scope checked in the demo. See wear above. ' : ''}No additional warranty listed. Ask the shop for details. Request a return from your order for review.</p><p>No verified reviews yet.</p></details>

      </div>
      ${trustSummary(p)}
    </div>`
}
document.addEventListener('change', (e) => {
  if (e.target.name !== 'variant') return
  const top = scrollY
  const qty = $('#add [name=qty]')?.value
  const r = 'product/' + id + '?variant=' + encodeURIComponent(prod(id).options[e.target.value])
  history.replaceState(null, '', '#' + r)
  scrolls[r] = top
  const oldPrevious = previous
  render()
  previous = oldPrevious
  const next = $('#add [name=qty]')
  if (next && qty != null) {
    next.value = qty
    next.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const selector = $('[name=variant]')
  selector.focus({ preventScroll:true })
  selector.scrollIntoView({ block:'nearest' })
})
function addLine(i, v, qty) {
  const p = prod(i),
    line = S.cart.find((x) => x.id === i && x.v === v)
  if (
    (S.hold && !S.hold.rid) ||
    !visible(p) ||
    !local(p.m) ||
    !Number.isInteger(qty) ||
    qty < 1 ||
    qty + (line?.qty || 0) > stock(p, v)
  )
    return false
  if (line) {
    if (line.amount !== unit(p, v)) return false
    line.qty += qty
  } else S.cart.push({ id: i, v, qty, amount: unit(p, v), m: p.m })
  return true
}
forms.add = (d, f) => {
  if (S.hold && !S.hold.rid)
    return modal(
      'Checkout in progress',
      box('Release your existing checkout hold to add items.' + btn('checkout', 'View checkout')),
    )
  if (!addLine(+id, Number($('[name=variant]')?.value || 0), +d.qty))
    return toast('Check current stock and price in your cart.')
  render()
  modal(
    'Added to cart',
    `<div class="stack">${pair(esc(prod(id).name), '× ' + d.qty)}${btn('cart', 'View cart')}${soft('close', 'Keep shopping')}</div>`,
  )
}
actions.zoom = (i) => {const p=prod(i);if(p)modal('Product photos',galleryMarkup(p,true))}
function shop() {
  const m = seller(id)
  if (!m?.active) return missing()
  const shopTerm=q.get('shopterm')||''
  const list = publicList().filter((p) => p.m === m.id && Number.isFinite(productSearchScore(p,shopTerm)))
  return (
    title(m.name) +
    box(
      `<div class="between"><h2>${m.type}</h2>${pill(areas[m.area])}</div><p>Collection hours · Mon–Fri 09:00–17:00 SAST. Wait for a ready notice.</p><details><summary>Demo verification & shop policies</summary><p>Identity, trading and payout checks simulated for ${m.used ? 'new and second-hand' : 'new'} goods. Product authenticity is separate. Ask about warranty before buying. Use order help for returns.</p></details><div class="row">${B('chat:' + id + ':shop/' + id, 'Message shop')}${A('support?shop=' + id, 'Report shop', 'link')}</div>`,
    ) + shopTrust(m) +
    head('Shop products') + field('shopSearch','shopSearch',txt('shopterm','Search this shop',shopTerm,'type="search" maxlength="80"')+'<div class="row">'+sub('Search shop')+A('shop/'+m.id,'Clear search','link')+'</div>') + cards(list)
  )
}
forms.shopSearch = d=>go('shop/'+id+'?'+new URLSearchParams({shopterm:d.shopterm.trim()}))
function categories() {
  const products = publicList()
  const links = cats.map((name,i) => {
    const count = products.filter(p => p.c === i).length
    const detail = count ? count + (count === 1 ? ' product' : ' products') : 'No listings yet'
    return A('category/' + i, ic('c' + i,26) + '<span>'+esc(name)+'<small>'+detail+'</small></span>' + ic('next',16), 'department')
  })
  return title('Categories') + '<div class="departments">'+links.join('')+'</div>' +
    head('Explore the catalogue', 'search') + cards(products.slice(0,4))
}

function category() {
  if (!Array.isArray(subgroups[id])) return missing()
  const products = publicList().filter(p => p.c === +id)
  const shortcuts = subgroups[id].filter(term => products.some(p => Number.isFinite(productSearchScore(p, normSearch(term)))))
  const heading = title(cats[id], 'categories')
  if (!products.length) return heading + empty('No listings yet', 'Choose another category or see all products.',
    btn('categories','All categories') + A('search','View all products','btn soft'))
  const links = shortcuts.map(t => A('search?cat=' + id + '&term=' + t, t, 'btn soft')).join('')
  return heading + (links ? '<div class="toolbar subcats">'+links+'</div>' : '') +
    '<div class="between section"><h2>Products ('+products.length+')</h2>' +
    B('filters',ic('settings',18)+' Filters','btn soft category-filter')+'</div>' + cards(products)
}

Object.assign(views, {
  product,
  shop,
  search,
  categories,
  category,
  recent,
  saved: savedProducts,
})

function savedProducts() {
  const items=publicList().filter(p=>S.saved[p.id])
  const missing=Object.keys(S.saved).length>items.length
  const change=p=>!hasStock(p)||p.price!==S.saved[p.id]
  const changes=items.filter(change)
  const only=q.get('show')==='changes'&&changes.length>0
  const tab=(to,text,on)=>A(to,text,'btn',on?'aria-current="page"':'')
  return title('Saved items','account')+
    (removedSave?'<div class="saved-undo" role="status">Removed from saved'+B('undoSave',ic('back',17)+' Undo','link')+'</div>':'')+
    (missing?note('Some saved products are no longer listed. They will reappear here if available again.'):'')+
    (items.length?`<div class="saved-tabs">
      ${changes.length?tab('saved','All ('+items.length+')',!only):'<b>'+items.length+(items.length===1?' saved product':' saved products')+'</b>'}
      ${changes.length?tab('saved?show=changes','Updates ('+changes.length+')',only):''}</div>
      <div class="saved-list">${(only?changes:items).map((p,i)=>{
        const was=S.saved[p.id]
        const info=!hasStock(p)?'<small class="stock-change">Sold out</small>':
          p.price!==was?'<small class="price-change '+(p.price>was?'higher':'')+'">'+ic(p.price>was?'up':'down',16)+
          '<span>Saved at '+price(was)+'</span></small>':''
        return `<article class="saved-item">${A('product/'+p.id,photo(p,'',i>4)+
          '<div><h3>'+esc(p.name)+'</h3><small>'+esc(seller(p.m).name)+' · '+(!local(p.m)?'Browse only':condition(p))+'</small>'+
          (p.sku?'<small>'+esc(p.options[0])+'</small>':'')+
          '<strong>'+price(p.price)+'</strong>'+info+'</div>')}${saveBtn(p)}</article>`
      }).join('')}</div>`+(only?'':relatedItems(items,'More from saved categories')):
      missing?btn('search','Browse products'):empty(ic('saved',30)+' Your saved list is empty','Tap the heart on a product to find it here later.',btn('search','Explore products')))
}
