require('fs').mkdirSync('evidence', { recursive: true })
const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] })
  try {
    for (let width of [320, 390, 768, 1440]) {
      const p = await b.newPage({ viewport: { width, height: width > 700 ? 960 : 844 } })
      p.on('pageerror', (e) => {
        throw e
      })
      await p.goto('file://' + process.cwd() + '/LocalMarket.html')
      await p.evaluate(() => document.fonts.ready)
      await p.evaluate(() => document.fonts.ready)
      assert.equal(await p.locator('article').count(), 8)
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await p.keyboard.press('Tab')
      await p.keyboard.press('Enter')
      assert.equal(await p.evaluate(() => document.activeElement.id), 'main')
      await p.click('[data-do=area]')
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('dialog[open]').count(), 0)
      await p.click('[data-do=area]')
      await p.click('[data-do="loc:1"]')
      assert.match(await p.innerText('main'), /Browse only here/)
      console.log(width, 'PASS')
      await p.close()
    }
  } finally {
    await b.close()
  }
})()
