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
      await go('search?term=sofa&max=1&type=shops&sort=2&cat=0')
      const link = page.getByRole('link', {name: /^Remove price limit \(2\)$/})
      await link.waitFor()
      await fit()
      await link.click()
      await page.waitForFunction(() => route === 'search?term=sofa&type=shops&sort=2&cat=0')
      await page.getByText('Shops (2)',{exact:true}).first().waitFor()
      await go('search?term=sofa+zzzzzz&cat=0')
      const shorter = page.getByRole('link', {name: /^Try “sofa”/})
      await shorter.waitFor()
      await fit()
      await shorter.click()
      await page.getByText('Karoo leather sofa').first().waitFor()
      await go('search?term=zzzzzz&max=1')
      await page.getByText('Nothing matches yet').waitFor()
      assert.equal(await page.getByRole('link', {name:/Remove price limit/}).count(), 0)
      assert.deepEqual(errors, [])
      console.log('PASS',width,'filter recovery, shorter search, fallback, offline')
      await page.close()
    }
  } finally { await browser.close() }
}
run().catch(error => { console.error(error);process.exitCode=1 })
