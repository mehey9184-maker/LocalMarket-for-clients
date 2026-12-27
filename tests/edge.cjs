const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = 'file://' + process.cwd() + '/LocalMarket.html'
;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] })
  try {
    for (let width of [320, 390, 768, 1440]) {
      const p = await browser.newPage({ viewport: { width, height: 844 } })
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('request', (r) => {
        if (/^https?:/.test(r.url())) errors.push(r.url())
      })
      await p.goto(url)
      p.setDefaultTimeout(4000)
      let val = (s) => p.evaluate(s),
        c = (s) => p.locator(s).first().click(),
        act = (x) => c('[data-do="' + x + '"]:visible'),
        button = (s) => c('form[data-form="' + s + '"]:visible button:not([type=button])'),
        sel = (n, v) =>
          p
            .locator('[name="' + n + '"]:visible')
            .first()
            .selectOption(v)
      const go = async (r) => {
        await p.evaluate((x) => (location.hash = x), r)
        await p.waitForFunction((x) => route === x, r)
      }
      const see = async (t) => p.getByText(t, { exact: false }).first().waitFor()
      const fit = async () => assert(await val('document.documentElement.scrollWidth<=innerWidth'))
      await p.keyboard.press('Tab')
      await p.keyboard.press('Enter')
      assert(await val('document.activeElement.id==="main"'))
      await p.keyboard.press('Tab')
      assert.equal(await val('document.activeElement.hash'), '#new')
      await p.keyboard.press('Enter')
      await see('Review request')
      await act('sample')
      await sel('all', '1')
      await sel('ride', '1')
      await button('draft')
      await act('signin')
      await see('Review request')
      await button('draft')
      await c('[data-do^="post:"]')
      await see('Shop responses')
      await c('[data-do^="exact:"]')
      await see('Reserved for you')
      await see('4,650.00')
      await see('350.00')
      await fit()
      await c('[data-do^="handoff:"]')
      await see('Simulate payment')
      await c('[data-do^="pay:"]')
      await see('Track orders')
      assert.equal(await val('S.receipts[0].total'), 500000)
      await go('product/1')
      await button('add')
      await c('dialog a')
      await see('Your cart')
      await act('lab')
      await act('lose')
      await see('Insufficient stock')
      assert.equal(await val('document.querySelectorAll("main a[href*=fulfilment]").length'), 0)
      await act('area')
      await act('loc:2')
      await go('product/0')
      await see('Browse only in your area')
      assert.equal(await p.locator('#add').count(), 0)
      await act('area')
      await act('loc:0')
      await act('lab')
      await sel('scenario', 'chat')
      await button('sim')
      await c('[data-do^="chat:"]')
      await see('Send message')
      await p.fill('[name=msg]', 'Demo question')
      await button('send')
      await see('Failed ·')
      await act('lab')
      await sel('scenario', 'normal')
      await button('sim')
      await c('[data-do^="resend:"]')
      await see('Simulated reply')
      assert.equal(await val('S.threads[0].messages.length'), 2)
      await c('[data-do^="block:"]')
      await see('Shop blocked')
      assert.equal(await p.locator('[name=msg]').count(), 0)
      await go('search')
      await val('S.user=false;S.scenario="loading";render()')
      await see('Loading products')
      await act('retry')
      for (let n of [0, 1, 20, 100]) {
        await p.evaluate((n) => {
          S = seed()
          const first = S.products[0]
          S.products = Array.from({ length: n }, (_, id) => ({
            ...first,
            id,
            name: 'VeryLongFictionalProductName'.repeat(4),
          }))
          render()
        }, n)
        await fit()
        assert.equal(await p.locator('article').count(), n)
      }
      assert.deepEqual(errors, [])
      console.log(
        width,
        'PASS · keyboard, all-in exact to receipt, stock loss, unavailable area, failed chat/retry/block, loading, 0/1/20/100 products, no HTTP or page errors',
      )
      await p.close()
    }
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
