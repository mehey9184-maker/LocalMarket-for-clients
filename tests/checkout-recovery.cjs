const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')

async function run() {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM})
  try {
    for (const width of [320, 390, 768, 1440]) {
      const page = await browser.newPage({viewport: {width, height: 844}, reducedMotion: 'reduce'})
      page.setDefaultTimeout(5000)
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      await page.route(/^https?:/, r => { errors.push(r.request().url()); return r.abort() })
      await page.goto(pathToFileURL('LocalMarket.html').href)
      const go = async hash => {
        await page.evaluate(h => location.hash = h, hash)
        await page.waitForFunction(h => route === h, hash)
      }
      const fit = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      const click = key => page.locator('[data-do^="' + key + '"]:visible').first().click()
      const simulate = async (field, value) => {
        await click('lab')
        await page.locator('dialog [name=' + field + ']').selectOption(value)
        await page.locator('dialog [data-form=sim] button').click()
      }
      const basket = async () => {
        for (const i of [0,1]) {
          await go('product/' + i)
          await page.locator('#add button').click()
          await page.locator('dialog a[href="#cart"]').click()
          await page.waitForFunction(() => route === 'cart')
        }
        await page.locator('a[href="#fulfilment"]:visible').first().click()
        if (!await page.evaluate(() => S.user)) await click('signin')
        await click('begin')
        await page.waitForFunction(() => page === 'checkout')
        await page.locator('.checkout-pay-action svg').waitFor()
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
      }
      const ledger = () => page.evaluate(() => [S.receipts.length, S.orders.length, S.cart.length,
        stock(prod(0)), stock(prod(1)), S.receipts.at(-1)?.total ?? 0])
      const paid = [1,2,0,4,5,414800]
      const unpaid = [0,0,2,5,6,0]
      const check = async () => {
        await click('reconcile:')
        await page.waitForFunction(() => page === 'confirmation')
        await fit()
      }
      await basket()
      assert.equal(await page.locator('main').getByText('LocalRide',{exact:true}).count(),0)
      assert.equal(await page.locator('main').getByText('Collection',{exact:true}).count(),3)
      await simulate('payMode','slow')
      await click('pay:')
      // Replay handlers while the first payment is pending.
      await page.evaluate(() => {
        const k = S.hold.id, a = S.hold.attempt
        for (let i=0;i<8;i++) actions.pay(k)
        if (S.hold.attempt !== a) throw Error('Attempt changed')
      })
      await simulate('network','offline')
      await page.context().setOffline(true)
      await page.reload()
      await page.getByText('Check payment status', {exact:true}).waitFor()
      await click('reconcile:')
      assert.deepEqual(await ledger(), unpaid)
      assert.equal(await page.locator('[data-do^="pay:"]').count(), 0)
      await page.context().setOffline(false)
      await click('online')
      await check()
      assert.deepEqual(await ledger(), paid)
      await basket()
      await simulate('payMode','lost')
      await click('pay:')
      await page.getByText(/Confirmation interrupted/).waitFor()
      const k = await page.evaluate(() => S.receiptCheck)
      const twice = [2,4,0,3,4,414800]
      assert.deepEqual(await ledger(), twice)
      await page.reload()
      await fit()
      await page.evaluate(k => { actions.pay(k); actions.reconcile(k); actions.reconcile(k) }, k)
      await page.waitForFunction(k => route === 'confirmation/' + k, k)
      assert.deepEqual(await ledger(), twice)
      await basket()
      assert.equal(await page.locator('main').getByText('LocalRide',{exact:true}).count(),0)
      assert.equal(await page.locator('main').getByText('Collection',{exact:true}).count(),3)
      await simulate('payMode','slow')
      await click('pay:')
      await page.reload()
      await check()
      assert.deepEqual(await ledger(), [3,6,0,2,3,414800])
      await basket()
      await click('lab')
      await click('raise')
      assert.equal(await page.locator('[data-do^="pay:"]').count(), 0)
      await click('release')
      await click('approvePrice:')
      await page.evaluate(() => { S.products[1] = null; render() })
      await page.getByText(/no longer listed/).waitFor()
      await click('remove:1')
      assert.equal(await page.evaluate(() => S.orders.length), 6)
      assert.deepEqual(await page.evaluate(() => S.cart.map(l=>l.id)), [0])
      if (width === 390) {
        await page.locator('a[href="#fulfilment"]:visible').first().click()
        await click('begin')
        assert.equal(await page.locator('main').getByText('LocalRide',{exact:true}).count(),0)
        const collection = page.locator('main').getByText('Collection',{exact:true})
        assert.equal(await collection.count(),1)
        assert.equal(await collection.locator('..').locator('strong').innerText(),'R 0.00')
        assert.equal(await page.locator('.checkout-total-head strong').innerText(),'R 3,499.00')
        await simulate('payMode','slow')
        await click('pay:')
        const [ref,attempt] = await page.evaluate(() => [S.hold.id,S.hold.attempt])
        await page.evaluate(() => actions.pay(S.hold.id))
        await page.waitForFunction(() => page === 'confirmation', null, {timeout: 9000})
        await page.evaluate(([ref,a]) => { finish(ref,a); actions.reconcile(ref) }, [ref,attempt])
        assert.deepEqual(await page.evaluate(() => [S.orders.length,S.receipts.length,stock(prod(0)),
          S.receipts.at(-1).total]), [7,4,1,349900])
        console.log('PASS delayed five-second response and replay after confirmation')
      }
      assert.deepEqual(errors, [])
      console.log('PASS', width, 'disconnect, reload, replay, lost confirmation, price and removal')
      await page.close()
    }
  } finally { await browser.close() }
}
run().catch(error => { console.error(error);process.exitCode=1 })
