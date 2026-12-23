const assert=require('node:assert/strict')
;(async()=>{
 const browser=await require('playwright').chromium.launch({channel:'chrome'})
 try{
 for(const width of [1280,390]){
 const p=await browser.newPage({viewport:{width,height:850}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(12000)
 await p.goto(process.argv[2],{waitUntil:'domcontentloaded'})
 await p.waitForSelector('#matches article')
 const count=s=>p.locator(s).count()
 const check=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow')
 await check()
 const expected=[18,20,18,228,18,40,20,6,2]
 for(const s of ['#map a','#docs a','#list details','#partner option','#pressChoice option','#coverage article','.voice a[href^="https://x.com/"]','.compareRow','#totals meter'])assert.equal(await count(s),expected.shift(),s)
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#downloadPair')])
 const csv=require('fs').readFileSync(await download.path(),'utf8')
 assert(csv.includes('European Union (EU)')&&csv.includes('United Kingdom (UK)')&&csv.includes('https://'))
 for(const [way,code,result] of [['eu','61091000','12%'],['fromUK','03055910','33%'],['fromUK','85176290','22.0%'],['toUK','61091000','HS 61']]){
 await p.selectOption('#way',way)
 await p.fill('#item',code)
 await p.waitForFunction(t=>document.querySelector('#matches').textContent.includes(t),result)
 if(['12%','33%'].includes(result)){
 await p.locator('#matches button').first().click()
 assert((await p.innerText('#saving')).includes(result==='12%'?'120':'330'))
 assert((await p.innerText('#breakdown')).includes('Value plus duty'))
 }else assert.equal(await count('#matches button'),0)
 await check()
 }
 for(let i=0;i<18;i++){
 await p.selectOption('#firstDeal',{index:i})
 assert(await p.evaluate(()=>firstDeal.value!==secondDeal.value))
 await check()
 }
 await p.waitForFunction(()=>newsStamp.textContent.includes('Last successful'))
 console.log(width,await p.innerText('#newsStamp'),errors)
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await browser.close()}
})()
