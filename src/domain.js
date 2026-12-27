// Local fixtures. No network, credentials or third-party SDKs.
const areas = ['Aloe Park, GP', 'Klip Vale, WC', 'Sunbird Bay, KZN', 'All South Africa']
const shops = [
  'Veld & Oak',
  'Kasi Thread Co.',
  'Ubuntu Homeworks',
  'Pulse Corner',
  'Highveld Tools',
  'Marula Studio',
  'Aloe Trading',
  'Bay Leaf Goods',
].map((name, id) => ({
  id,
  name,
  area: id === 7 ? 2 : 0,
  active: true,
  used: [0, 2, 3, 6].includes(id),
  type: [
    'Home furnishings',
    'Clothing & shoes',
    'Home & appliances',
    'Electronics',
    'Hardware',
    'Home & garden',
    'General retail',
    'Accessories',
  ][id],
}))
const cats = ['Furniture', 'Fashion', 'Appliances', 'Electronics', 'Tools', 'Home & garden']
const rows = [
  [
    'Karoo leather sofa',
    3499,
    0,
    0,
    5,
    '182 × 88 × 80 cm · 43 kg',
    'Tan leather two-seater with solid timber legs. Includes both seat cushions.',
  ],
  [
    'Jozi everyday sneakers',
    649,
    1,
    1,
    6,
    '34 × 23 × 13 cm · 1 kg',
    'Cream mesh uppers with forest green trim and rubber soles.',
  ],
  [
    'Kopano 260 L fridge',
    2899,
    2,
    2,
    1,
    '62 × 64 × 178 cm · 59 kg',
    'Silver fridge with bottom freezer. Tested and working. Small scuff on the back panel. Includes shelves and drawers.',
    1,
  ],
  [
    'Moya wireless headphones',
    799,
    3,
    3,
    8,
    '23 × 22 × 10 cm · 430 g',
    'Over-ear headphones with padded cups and a USB charging cable.',
  ],
  [
    'Langa oak cupboard',
    1899,
    0,
    0,
    3,
    '92 × 57 × 186 cm · 51 kg',
    'Two doors, a hanging rail and a full-width shelf. Supplied assembled.',
  ],
  [
    'Vuka 18 V cordless drill',
    849,
    4,
    4,
    3,
    '32 × 26 × 10 cm · 2 kg',
    'Includes one battery and a charger. Drill bits sold separately.',
  ],
  [
    'Kloof lounge chair',
    1399,
    0,
    0,
    1,
    '88 × 82 × 90 cm · 22 kg',
    'Forest weave upholstery. Light wear on rear seam. All feet present.',
    1,
  ],
  [
    'Soweto denim jacket',
    529,
    1,
    1,
    4,
    '40 × 25 × 6 cm · 800 g',
    'Dark indigo cotton with contrast stitching.',
  ],
  [
    'Acacia double bed',
    2199,
    2,
    0,
    3,
    '195 × 145 × 32 cm · 42 kg',
    'Timber frame and double mattress. Bedding excluded.',
  ],
  [
    'Nala 128 GB phone',
    2499,
    3,
    3,
    2,
    '18 × 10 × 5 cm · 320 g',
    'Graphite, unlocked, tested. Light wear near charging port. Cable included.',
    1,
  ],
  [
    'Thandi woven tote',
    349,
    7,
    1,
    4,
    '46 × 35 × 18 cm · 420 g',
    'Handwoven straw shopping bag with twin handles.',
  ],
  ['Monstera in clay pot', 259, 5, 5, 7, '35 × 35 × 55 cm · 4 kg', 'Indoor plant with terracotta pot.'],
  ['Imbali oak wardrobe', 2150, 2, 0, 0, '95 × 60 × 180 cm · 48 kg', 'Two-door natural oak cupboard.'],
  [
    'Thaba studio headphones',
    995,
    6,
    3,
    6,
    '24 × 23 × 12 cm · 460 g',
    'Wireless headphones with soft ear pads.',
  ],
  [
    'Ndebele lounge sofa',
    4250,
    6,
    0,
    2,
    '180 × 80 × 79 cm · 39 kg',
    'Cognac two-seater on solid wooden legs.',
  ],
  ['Zola running shoes', 729, 6, 1, 4, '33 × 24 × 14 cm · 1 kg', 'Green and white walking shoes.'],
]
function seed() {
  let products = rows.map(([name, r, m, c, stock, size, desc, u], id) => ({
    name,
    id,
    m,
    c,
    stock,
    size,
    desc,
    used: !!u,
    img: id,
    price: r * 100,
    large: c === 0 || c === 2,
    options: [1, 15].includes(id)
      ? ['UK 6', 'UK 7', 'UK 8', 'UK 9']
      : id === 7
        ? ['S', 'M', 'L', 'XL']
        : ['Standard'],
  }))
  return {
    products,
    shops: structuredClone(shops),
    area: 0,
    areaConfirmed: false,
    user: false,
    seq: 100,
    offset: 0,
    saved: {},
    cart: [],
    requests: [],
    orders: [],
    alerts: [],
    threads: [],
    tickets: [],
    receipts: [],
    plans: {},
    addresses: [],
    prefs: {},
    network: 'online',
    scenario: 'normal',
    payMode: 'success',
    outbox: [],
    blocked: [],
    sessions: {},
    draft: null,
  }
}
const key = 'lm-customer-review-1'
let volatile = false
function restore() {
  try {
    const existing=JSON.parse(sessionStorage.getItem(key))
    if(!existing)return seed()
    // Backfill only from recorded accepted offers in the existing mock session.
    for(const r of existing.requests||[]){
      if(r.status!=='converted'||!r.ref)continue
      const accepted=(r.offers||[]).filter(o=>o.status==='accepted')
      if(!r.accepted&&accepted.length===1)r.accepted=structuredClone(accepted[0])
      for(const o of existing.orders||[])if(o.ref===r.ref&&!o.bargainId)o.bargainId=r.id
      for(const x of existing.receipts||[])if(x.id===r.ref&&!x.bargainId)x.bargainId=r.id
    }
    return existing
  } catch {
    volatile = true
    return seed()
  }
}
let S = restore()
function persist() {
  try {
    sessionStorage.setItem(key, JSON.stringify(S))
  } catch {
    volatile = true
  }
}
const now = () => Date.now() + S.offset,
  min = 60000,
  uid = () => String(++S.seq)
const price = (n) =>
  'R ' + (n / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
function cents(v) {
  const m = /^(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(String(v).trim())
  return m ? Number(m[1]) * 100 + Number((m[2] || '').padEnd(2, '0')) : null
}
const when = (t) =>
  new Intl.DateTimeFormat('en-ZA', {
    timeZone: 'Africa/Johannesburg',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(t) + ' SAST'
const sum = (list, f) => list.reduce((a, b) => a + f(b), 0)
const seller = (id) => S.shops[id],
  prod = (id) => S.products[id],
  eligible = (m, used = false) => !!seller(m)?.active && (!used || seller(m).used)
const visible = (p) => p && eligible(p.m, p.used),
  local = (m) => S.area === 0 && seller(m)?.area === 0,
  online = () => S.network === 'online'
const condition = (p) => (p.used ? 'Second-hand' : 'New')
const unit = (p, v = 0) => p.price + (p.options.length > 1 && v === 2 ? 5000 : 0)
const stock = (p, v = 0) =>
  p.options[v] == null ? 0 : p.options.length === 1 ? p.stock : v === 3 ? 0 : (p.counts?.[v] ?? p.stock)
const notify = (title, to, group) =>
  S.alerts.unshift({ id: uid(), title, to, group, date: now(), read: false })
const byId = (list, id) => list.find((x) => x.id === id)
function totals(g, fee = 0, refund = 0, processor = null) {
  const net = g - refund,
    commission = Math.round((net * 5) / 100)
  return {
    net,
    commission,
    fee,
    customer: net + fee,
    processor,
    merchant: processor == null ? null : net - commission - processor,
  }
}
