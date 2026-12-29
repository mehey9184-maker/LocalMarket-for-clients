'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
  try{
    for(const reducedMotion of ['no-preference','reduce']){
      const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion})
      p.setDefaultTimeout(6000)
      await p.addInitScript(()=>{
        window.effects=[]
        document.addEventListener('animationstart',e=>{
          effects.push(e.animationName)
          if(document.documentElement.scrollWidth>innerWidth) effects.push('overflow')
        })
        const animate=Element.prototype.animate
        Element.prototype.animate=function(...args){
          effects.push(this.className||this.tagName)
          return animate.apply(this,args)
        }
      })
      await p.goto(pathToFileURL('LocalMarket.html').href+'#product/0')
      await p.locator('.gallery-next').click()
      await p.locator('[data-do="stepQty:up"]').click()
      await p.locator('#add button').click()
      await p.locator('dialog a[href="#cart"]').click()
      await p.locator('a[href="#fulfilment"]:visible').first().click()
      await p.locator('[data-do=signin]').first().click()
      const ride=p.locator('[name=plan0][value="1"]')
      await ride.check()
      await p.locator('[name=destination]').waitFor()
      await p.waitForTimeout(460)
      assert(await ride.isChecked())
      assert.equal(await p.evaluate(()=>groups()[0].fee),35000)
      assert(await p.locator('[data-do=begin]').isDisabled())
      assert(await p.evaluate(()=>document.querySelector('.review-bar b').textContent===price(groups()[0].goods+35000)))
      await p.selectOption('[name=destination]','1')
      assert(await p.locator('[data-do=begin]').isEnabled())
      await p.selectOption('[name=stairs]','1')
      assert(await p.locator('[data-do=begin]').isDisabled())
      assert.equal(await p.locator('.review-bar b').textContent(),'Pending quote')
      const effects=await p.evaluate(()=>window.effects)
      for(const effect of ['page-in','gallery-photo','OUTPUT','journey-fill','flood','bid-fill'])
        assert.equal(effects.includes(effect),reducedMotion==='no-preference',effect)
      await p.locator('[name=plan0][value="0"]').check()
      await p.locator('[name=destination]').waitFor({state:'detached'})
      assert.equal(await p.evaluate(()=>groups()[0].fee),0)
      assert(!effects.includes('overflow'))
      await p.goBack()
      await p.waitForTimeout(350)
      if(reducedMotion==='no-preference')assert(await p.evaluate(()=>effects.includes('page-in')))
      console.log('PASS',reducedMotion,'gallery, number, page, progress, selection, collection reset')
      await p.close()
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

