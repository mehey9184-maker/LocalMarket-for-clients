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
      await go('product/1')
      const size = page.locator('[name=variant]')
      const qty = page.locator('#add [name=qty]')
      const subtotal = page.locator('#add output')
      const add = page.locator('#add button')
      assert.match(await size.locator('option').nth(2).innerText(), /UK 8 · R 699.00/)
      assert.match(await size.locator('option').nth(3).innerText(), /Sold out/)
      await qty.fill('3')
      assert.equal(await subtotal.innerText(), '3 × R 649.00 = R 1,947.00')
      await size.selectOption('2')
      assert.equal(await qty.inputValue(), '3')
      assert.equal(await subtotal.innerText(), '3 × R 699.00 = R 2,097.00')
      await fit()
      await size.selectOption('3')
      assert.equal(await page.locator('#add').count(), 0)
      await size.selectOption('2')
      for (const n of ['0', '1.5', '7']) {
        await qty.fill(n)
        assert.match(await subtotal.innerText(), /whole quantity/)
        await add.click()
        assert.equal(await page.evaluate(() => S.cart.length), 0)
      }
      await qty.fill('4')
      await add.click()
      await page.locator('dialog [aria-label=Close]').click()
      assert.equal(await qty.getAttribute('max'), '2')
      await qty.fill('2')
      await add.click()
      await page.locator('dialog [aria-label=Close]').click()
      assert.equal(await page.locator('#add').count(), 0)
      assert.deepEqual(await page.evaluate(() => S.cart.map(l => [l.id,l.v,l.qty,l.amount])), [[1,2,6,69900]])
      await size.selectOption('0')
      assert.equal(await qty.getAttribute('max'), '6')
      await page.getByText('Shop information', {exact:true}).click()
      await fit()
      await page.getByText('View shop and policies').click()
      await page.waitForFunction(() => route === 'shop/1')
      await go('product/0')
      await page.locator('main .gallery-stage').click()
      await page.locator('dialog .gallery-next').click()
      assert.equal(await page.locator('main .gallery-count').innerText(), '2 / 2')
      await page.evaluate(() => {
        media['g0.webp'] = 'data:image/webp;base64,AAAA'
        paintGallery(0,1)
      })
      await page.waitForFunction(() => failedPhotos.has('g0.webp'))
      assert.equal(await page.locator('.gallery-thumb').count(), 0)
      await page.waitForFunction(() => [...document.querySelectorAll('.gallery-photo')].filter(i=>i.naturalWidth>0).length === 2)
      await page.evaluate(() => {
        media['p0.webp'] = 'data:image/webp;base64,AAAA'
        paintGallery(0,0)
      })
      await page.locator('dialog').getByText('Photo unavailable').waitFor()
      await page.locator('dialog [aria-label=Close]').click()
      await page.locator('main').getByText('Photo unavailable').waitFor()
      await fit()
      assert.deepEqual(errors, [])
      console.log('PASS', width, 'sizes, subtotal, stock, cart, shop, gallery failure, offline')
      await page.close()
    }
  } finally { await browser.close() }
}
run().catch(error => { console.error(error);process.exitCode=1 })
