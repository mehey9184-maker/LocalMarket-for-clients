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

function filters() {
  return field(
    'filters',
    'filters',
    select('cat', 'Category', opts(cats, 'All categories'), q.get('cat')) +
      select('area', 'Shop area', opts(areas.slice(0, 3), 'Nationwide'), q.get('area')) +
      select('state', 'Condition', opts(['New', 'Second-hand'], 'Any condition'), q.get('state')) +
      select(
        'availability',
        'Availability',
        opts(['In stock', 'Collection here', 'LocalRide here'], 'All listings'),
        q.get('availability'),
      ) +
      txt('max', 'Max price (R)', q.get('max'), 'type="number" min="0" step=".01" max="9999999"') +
      select('sort', 'Sort by', ['Relevance', 'Lowest price', 'Highest price'], q.get('sort')) +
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
    return A('search?' + u, t, 'btn ' + (shopsOnly === (k === 'shops') ? '' : 'soft'))
  }
  return (
    title(term ? 'Results for “' + esc(q.get('term')) + '”' : 'Browse the marketplace') +
    `<div class="rail"><aside class="box stack"><h3>Filters</h3>${filters()}</aside><div class="stack"><div class="toolbar">${tab('products', 'Products (' + products.length + ')')}${tab('shops', 'Shops (' + list.length + ')')}${B('filters', ic('settings', 17) + ' Filters', 'btn soft filters')}</div>${term && products.length && products.some(p => scores.get(p) > 0) ? note('Showing related search matches.') : ''}${!products.length ? recoverSearch(q) : shopsOnly ? shopsGrid(list) : cards(products)}</div></div>`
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
    txt('qty', 'Quantity', 1, `type="number" required min="1" max="${limit}" step="1"`) +
    (inCart ? '<small>' + inCart + ' in cart · ' + limit + ' more available</small>' : '') +
    `<output aria-live="polite" aria-label="Item subtotal">${quantitySummary(p, v, 1, limit)}</output>
     <div class="buybar"><div class="mob stack"><b>${price(unit(p, v))}</b><small>${size}Per item</small></div>${sub('Add to cart')}</div>`)
}

document.addEventListener('input', ({target}) => {
  if (target.form?.id !== 'add' || target.name !== 'qty') return
  const v = Number($('[name=variant]')?.value || 0)
  target.form.querySelector('output').textContent = quantitySummary(prod(id), v, target.valueAsNumber, +target.max)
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
  return `<div class="row title">${B('back:home', ic('back'), 'icon', 'aria-label="Back"')}<div class="product-heading">${A('category/' + p.c, cats[p.c], 'link')}<h1 class="mob">${esc(p.name)}</h1></div>${p.sku ? sizeChoices(p,v) : ''}</div><div class="detail"><div style="position:relative">${galleryMarkup(p)}${saveBtn(p)}</div>
 <div class="stack"><div>${pill(condition(p))}</div><h1 class="dt">${esc(p.name)}</h1><strong class="money mob">${price(unit(p, v))}</strong>${A('shop/' + p.m, ic('store') + m.name + ' · ' + areas[m.area], 'link')}<p>${esc(p.desc)}</p><b>Packed size and weight</b><p>${esc(p.size)}</p>
 <details><summary>Condition, returns & reviews</summary><p>${p.used ? 'Second-hand scope checked in the demo. See wear above. ' : ''}No additional warranty listed. Ask the shop for details. Request a return from your order for review.</p><p>No verified reviews yet.</p></details>
 <div class="row">${soft('chat:' + p.m + ':product/' + p.id, ic('messages') + ' Ask the shop')}${B('share:'+p.id,'Share product','btn soft')}</div>${trustSummary(p)}</div>
 ${box(`<strong class="money dt">${price(unit(p, v))}</strong><span>${s ? s + ' in stock' : 'Sold out'}</span>${p.sku ? '' : sizeChoices(p, v)}
 <p>${local(p.m) ? 'Collection or LocalRide · Delivery quoted at checkout. ' + (p.large ? 'Bulky item, vehicle check required.' : '') : 'Browse only in your area.'}</p><small>Preparation time to be confirmed</small>
 ${s && local(p.m) ? purchaseForm(p, v, s) : !local(p.m) ? soft('area', 'Choose area') : note(p.options.length > 1 ? 'This size is sold out. Choose another size or browse similar products.' : 'This item is sold out. Browse similar products.', true) + A('category/' + p.c, 'Browse similar products', 'btn soft wide')}${A('new?item=' + p.id + '&v=' + v, 'Start a Bargain', 'btn soft wide')}`)}</div>`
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
  $('[name=variant]').focus({ preventScroll: true })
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
Object.assign(views, {
  product,
  shop,
  search,
  categories: () =>
    title('Categories') +
    `<div class="pairgrid">${cats.map((c, i) => A('category/' + i, ic('c' + i, 32) + `<h2>${c}</h2><small>${publicList().filter((p) => p.c === i).length} products</small>`, 'box stack')).join('')}</div>` +
    head('Explore the catalogue', 'search') +
    cards(publicList().slice(0, 4)),
  category: () =>
    !Array.isArray(subgroups[id])
      ? missing()
      : title(cats[id], 'categories') +
        `<div class="toolbar">${A('categories', 'All categories', 'link')}${subgroups[id].map((t) => A('search?cat=' + id + '&term=' + t, t, 'btn soft')).join('')}</div>` +
        head('Products', 'search?cat=' + id, 'Filter') +
        cards(publicList().filter((p) => p.c === +id)),
  recent,
  saved: () => {
    const items = publicList().filter((p) => S.saved[p.id])
    return (
      title('Saved items') +
      (Object.keys(S.saved).length > items.length ? note('Some saved products are no longer listed. They will reappear here if available again.') : '') +
      (items.length
        ? items
            .filter(p => !hasStock(p) || p.price !== S.saved[p.id])
            .map(p => note(esc(p.name) + (!hasStock(p) ? ' is sold out.' :
              ' · Saved at ' + price(S.saved[p.id]) + ' · Now ' + price(p.price))))
            .join('') + cards(items) + relatedItems(items, 'More from saved categories')
        : Object.keys(S.saved).length ? btn('search', 'Browse products') : empty(
            'Your saved list is empty',
            'Tap the heart on any product to find it here later.',
            btn('search', 'Explore products'),
          ))
    )
  },
})
