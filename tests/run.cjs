const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('fs')
const stage = Number(process.argv[2] || 6),
  shots = 'evidence'
fs.mkdirSync(shots, { recursive: true })
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] })
  try {
    console.log('Chromium', b.version())
    for (const width of [320, 390, 768, 1440]) {
      const p = await b.newPage({
        viewport: { width, height: width > 700 ? 960 : 844 },
        reducedMotion: 'reduce',
      })
      const problems = []
      p.on('pageerror', (e) => {
        console.log('error', e.message)
        problems.push(e.message)
      })
      p.on('request', (r) => {
        if (/^https?:/.test(r.url())) problems.push(r.url())
      })
      p.setDefaultTimeout(4500)
      const click = (sel) => p.locator(sel).first().click(),
        act = (k) => click('[data-do="' + k + '"]:visible'),
        link = (k) => click('a[href="#' + k + '"]:visible'),
        fill = (n, s) =>
          p
            .locator('[name="' + n + '"]:visible')
            .first()
            .fill(s),
        sel = (n, s) =>
          p
            .locator('[name="' + n + '"]:visible')
            .first()
            .selectOption(s),
        submit = (f) => click('form[data-form="' + f + '"]:visible button:not([type=button])'),
        has = async (t) => {
          await p.locator('body').getByText(t, { exact: false }).filter({visible:true}).first().waitFor({ state: 'visible' })
        }
      const val = (s) => p.evaluate(s),
        route = async (r) => {
          await p.evaluate((r) => (location.hash = r), r)
          await p.waitForFunction((r) => route === r, r)
        }
      let visited = new Set()
      const check = async (n) => {
        await p.evaluate(() => document.fonts.ready)
        assert.equal(
          await val('document.documentElement.scrollWidth'),
          width,
          'overflow ' + n + ' at ' + width,
        )
        assert.deepEqual(problems, [])
        if (visited.has(n)) return
        visited.add(n)
        if (process.env.ACCESS && [390, 1440].includes(width)) {
          if (!(await p.evaluate(() => !!window.axe)))
            await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
          let issues = await p.evaluate(async () => {
            let result = await window.axe.run(document, {
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
            })
            return result.violations.map((v) => [v.id, v.nodes.length, v.nodes[0].target])
          })
          console.log('axe', width, n, JSON.stringify(issues))
        }
        if (stage === 6) {
          await p.evaluate(() => {
            scrollTo(0, 0)
            document.querySelector('#toast').textContent = ''
          })
          await p.screenshot({ path: shots + '/LM-' + n + '-' + width + '.png', fullPage: false })
        }
      }
      const url = 'file://' + process.cwd() + '/LocalMarket.html'
      await p.goto(url)
      console.log(
        width,
        'DOMContentLoaded ms',
        await val('Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd)'),
      )
      await check('02')
      await link('categories')
      await has('Explore the catalogue')
      await check('03')
      await link('category/1')
      await p.waitForFunction(() => route === 'category/1')
      await has('Sneakers')
      await fill('term', 'sneakers')
      await submit('search')
      await has('Products (1)')
      await check('04')
      if (width <= 730) await act('filters')
      await fill('max', '10')
      await submit('filters')
      await has('Nothing matches yet')
      await link('search')
      await has('Products (16)')
      await link('product/1')
      await has('Add to cart')
      await check('05')
      await sel('variant', '3')
      await has('Sold out')
      assert.equal(await p.locator('#add').count(), 0)
      await sel('variant', '2')
      await has('699.00')
      await act('save:1')
      await link('saved')
      await has('Jozi')
      await check('07')
      await p.reload()
      await has('Jozi')
      await link('product/1')
      await link('shop/1')
      await has('Shop products')
      await check('06')
      await route('product/999')
      await has('This item is unavailable')
      await route('home')
      console.log(width, 'M2 discovery OK')
      if (stage >= 3) {
        await link('bargain')
        await has('My requests')
        await check('08')
        await act('sample')
        await has('Review request')
        await check('09')
        await submit('draft')
        await has('Sign in to demo')
        await act('signin')
        await has('Review request')
        await submit('draft')
        await has('Post Bargain')
        await click('dialog [data-do^="post:"]')
        await has('Shop responses')
        await check('10')
        const rid = await val('S.requests[0].id')
        await click('[href^="#offer/"]')
        await has('Accept for')
        await check('11')
        await click('[data-do^="chat:"]')
        await has('Send message')
        await fill('msg', 'Is everything included?')
        await submit('send')
        await has('Simulated reply')
        await check('13')
        await route('messages')
        await check('12')
        await click('[href^="#thread/"]')
        await has('View terms')
        await click('[href^="#offer/"]')
        await click('[data-do^="accept:"]')
        await has('Reserved for you')
        assert.equal(await val('exact(S.requests[0],6)'), false)
        assert.equal(await val('S.requests[0].winner.m'), 2)
        await act('lab')
        await act('clock:61')
        await has('No current offers')
        await act('exact:' + rid)
        await has('Reserved for you')
        await act('lab')
        await act('clock:1441')
        await has('expired')
        assert.equal(await val('req("' + rid + '").status'), 'expired')
        console.log(width, 'M3 bargaining and chat OK')
      }
      if (stage >= 4) {
        const add = async (i) => {
          await route('product/' + i)
          await submit('add')
          await has('View cart')
          await click('dialog a[href="#cart"]')
          await has('Your cart')
        }
        await add(0)
        await add(1)
        await check('14')
        await act('lab')
        await act('raise')
        await has('Price changed')
        await act('approvePrice:1')
        await link('fulfilment')
        await p.locator('[name=plan0][value="1"]').check()
        await has('Sample delivery address')
        await sel('destination', '1')
        await check('15')
        await act('begin')
        await has('Simulate payment')
        await check('16')
        await act('lab')
        await sel('payMode', 'fail')
        await submit('sim')
        await click('[data-do^="pay:"]')
        await has('Payment declined')
        assert.equal(await val('S.cart.length'), 2)
        await act('lab')
        await sel('payMode', 'unknown')
        await submit('sim')
        await click('[data-do^="pay:"]')
        await has('Check payment status')
        await p.reload()
        await has('Check payment status')
        await click('[data-do^="reconcile:"]')
        await has('Track orders')
        await check('17')
        assert.deepEqual(
          await val('[S.orders.length,S.receipts.length,S.receipts[0].total,S.cart.length]'),
          [2, 1, 450800, 0],
        )
        await p.reload()
        await has('Track orders')
        assert.equal(await val('S.orders.length'), 2)
        console.log(width, 'M4 checkout OK')
      }

      if (stage >= 5) {
        await link('orders')
        await has('Order details')
        await check('18')
        const o = await val('S.orders.find(x=>x.ride).id')
        await link('order/' + o)
        await has('LocalRide tracking')
        for (let j = 0; j < 5; j++) await act('advance:' + o + ':' + j)
        await has('Tracking LR-')
        await check('19')
        await act('delay:' + o)
        await has('Delivery delayed')
        await act('delay:' + o)
        await has('Resumed')
        await click('a[href^="#support?order"]')
        await has('Submit demo request')
        await fill('details', 'Test parcel shows damage')
        await submit('case')
        await has('Awaiting review')
        await check('20')
        await route('account')
        await has('Naledi Molefe')
        await check('21')
        await link('notifications')
        await has('Mark all read')
        await check('22')
        await act('readAll')
        assert.equal(await val('S.alerts.some(a=>!a.read)'), false)
        await link('settings')
        await has('Marketing updates')
        await check('23')
        assert.equal(await p.isChecked('[name=pref-marketing]'), false)
        await click('[name=pref-push]')
        assert.equal(await val('S.prefs.push'), true)
        await act('data:deletion')
        await act('confirmData:deletion')
        await has('No changes made.')
        await route('account')
        await act('signout')
        await route('orders')
        await has('Sign in to demo')
        await route('home')
        await act('area')
        await check('01')
        await p.keyboard.press('Escape')
        await act('lab')
        await sel('network', 'offline')
        await submit('sim')
        await has('Cached catalogue')
        await act('online')
        await act('lab')
        await sel('scenario', 'error')
        await submit('sim')
        await has('Retry')
        await act('retry')
        await has('Finds near you')
        await act('lab')
        await act('reset')
        await act('clear')
        await p.waitForFunction(() => S.orders.length === 0 && S.seq === 100)
        assert.deepEqual(problems, [])
        assert.equal(visited.size, 23)
        console.log(width, 'M5 account, tracking, support, privacy, offline and reset OK · 23 screens')
      }

      // EXTRA
      await p.close()
    }
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
