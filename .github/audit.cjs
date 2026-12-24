// Same black-box assertions for a local preview or the public Pages URL.
// Each case reports independently even when a previous assertion failed.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function audit(url) {
 const browser = await chromium.launch({channel:'chrome'})
 try {
  const page = await browser.newPage({viewport:{width:1280,height:900}})
  page.setDefaultTimeout(20000)
  page.on('pageerror', e=>{console.error(e.message);process.exitCode=1})
  const ready = async()=>{
   await page.waitForSelector('#matches article')
   await page.waitForSelector('#map a[aria-label="Singapore"]')
   await page.waitForSelector('#partner option[value="Singapore"]',{state:'attached'})
  }
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await ready()
  console.log(url)
  const text = s=>page.locator(s).innerText()
  const search = async q=>{
   await page.fill('#item',q)
   return page.locator('#matches article time').allTextContents()
  }
  const check = async(name,fn)=>{
   try {console.log('PASS',name,await fn()||'')}
   catch(e){console.log('FAIL',name,e.message.slice(0,225));process.exitCode=1}
  }
  await page.selectOption('#way','eu')
  await check('tshirt',async()=>{
   const a=await search('tshirt'), info=await text('#hits')
   assert(a.length===3 && a.every(c=>c.startsWith('HS 6109')),info+' '+a)
   for(const q of ['t-shirt','t shirt'])assert.deepEqual(await search(q),a)
   return a.join(', ')
  })
  await check('chai',async()=>{
   const a=await search('chai'), info=await text('#hits')
   assert(a.length && a.every(c=>c.startsWith('HS 0902')),info+' '+a)
   assert.deepEqual(await search('tea'),a)
   return info
  })
  await check('HS prefix',async()=>{
   const bare=await search('61091000')
   assert.deepEqual(bare,['HS 61091000'])
   for(const q of ['HS 61091000','hs61091000','HS code 6109.10.00']) {
    const result=await search(q)
    assert.deepEqual(result,bare,q+' gave '+result.length+' versus '+bare.length)
   }
  })
  await check('single result',async()=>{
   await search('61091000')
   assert.match(await text('#hits'),/^1 schedule entry\b/)
  })
  await check('Show More',async()=>{
   await search('999999999999')
   const zero=await page.isVisible('#more')
   assert.equal(await page.locator('#matches article').count(),0)
   await page.selectOption('#way','in')
   await search('6109')
   assert(await page.isVisible('#more'),'missing while rows remain')
   await page.click('#more')
   assert.equal(await page.locator('#matches article').count(),6)
   const end=await page.isVisible('#more')
   assert(!zero&&!end,'visible with zero='+zero+', exhausted='+end)
  })
  await check('Singapore',async()=>{
   const before=await text('#totals')
   await page.click('#map a[aria-label="Singapore"]')
   assert.match(await text('#mapInfo'),/Singapore/)
   const selected=await page.inputValue('#partner')
   assert(selected==='Singapore'&&before!==await text('#totals'),'partner='+selected)
   assert.equal(await page.inputValue('#pressChoice'),'Singapore')
  })
  for(const name of ['Canada','USA','United States'])await check(name,async()=>{
   await page.fill('#query',name)
   const link=page.locator('#count a, #list a').first()
   assert(await link.count(),'no negotiation link')
   const hash=await link.getAttribute('href')
   assert.match(hash,/^#(canada|usa)$/)
   assert.equal(await text(hash),name==='Canada'?name:'United States')
   assert(await page.locator(hash+' ~ a[href*="pib.gov.in"]').count())
  })
  await check('refresh comparison',async()=>{
   await page.selectOption('#firstDeal','Singapore')
   await page.selectOption('#secondDeal','ASEAN')
   await page.reload({waitUntil:'domcontentloaded'})
   await ready()
   assert.deepEqual(await Promise.all(['#firstDeal','#secondDeal'].map(s=>page.inputValue(s))),['Singapore','ASEAN'])
  })
 } finally {await browser.close()}
}
audit(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1})
