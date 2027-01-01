const {chromium}=require('playwright')
const {resolve}=require('node:path')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {unzipSync}=require('fflate')
const http=require('node:http')
const native=process.argv[2]==='native'
const target=native?'chrome':(process.argv[2]||'chrome')
const out=resolve('test-results','1.0.3',native?'native':target)
const ext=resolve(out,'unpacked')
fs.mkdirSync(ext,{recursive:true})
for(const [name,data] of Object.entries(unzipSync(fs.readFileSync('dist/Cookie-Cooker-1.0.3-'+target+'.zip')))){
  fs.mkdirSync(require('node:path').dirname(resolve(ext,name)),{recursive:true})
  fs.writeFileSync(resolve(ext,name),data)
}
const server=http.createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html'})
  res.end(req.url.startsWith('/?')?fs.readFileSync('test/fixture.html'):'ok')
})
async function run(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const origin='http://127.0.0.1:'+server.address().port
  const context=await chromium.launchPersistentContext('',{locale:'tr-TR',channel:native?'chrome':target==='edge'?'msedge':'chromium',headless:true,ignoreDefaultArgs:native?['--disable-extensions']:[],
    args:native?['--enable-unsafe-extension-debugging','--no-first-run']:['--disable-extensions-except='+ext,'--load-extension='+ext,'--no-first-run'],viewport:{width:1280,height:800}})
  try{
    if(native){
      const client=await context.browser().newBrowserCDPSession()
      console.log(await client.send('Extensions.loadUnpacked',{path:ext}))
    }
    const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:10000})
    const base=new URL(worker.url()).origin==='null'?worker.url().replace('background.js',''):new URL(worker.url()).origin+'/'
    const optionsUrl=base+'options.html'
    const limit=Date.now()+10000
    let options
    while(!(options=context.pages().find(p=>p.url()===optionsUrl)) && Date.now()<limit){
      await new Promise(resolve=>setTimeout(resolve,100))
    }
    assert(options,'Installation should open the options page')
    await options.waitForSelector('#A',{timeout:5000})
    await options.locator('#lang').filter({hasText:'TR'}).waitFor({timeout:5000})
    assert.equal(await options.evaluate(()=>navigator.language),'tr-TR')
    assert.equal(await options.locator('h1').innerText(),'Which cookies can stay?')
    await options.locator('html[lang=en]').waitFor({state:'attached'})
    await options.mouse.move(0,0)
    await options.screenshot({path:out+'/settings-en.png'})
    await options.click('#lang')
    await options.locator('html[lang=tr]').waitFor({state:'attached'})
    await options.mouse.move(0,0)
    await options.screenshot({path:out+'/settings-tr.png'})
    await options.reload()
    await options.locator('html[lang=tr]').waitFor({state:'attached',timeout:5000})
    assert.equal(await options.locator('h1').innerText(),'Hangi çerezlere izin verilsin?')
    await options.click('#lang')
    await options.locator('html[lang=en]').waitFor({state:'attached',timeout:5000})
    console.log('PASS English default, Turkish persistence, back to English')
    await options.setViewportSize({width:360,height:800})
    assert(await options.evaluate(()=>document.body.scrollWidth<=360))
    await options.screenshot({path:out+'/mobile.png',fullPage:true})
    const page=await context.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    const check=async (name,value)=>{
      await page.goto(origin+'/?'+name)
      const scope=name==='frame'?page.frameLocator('iframe'):page
      if(value==='waiting')await page.waitForTimeout(1750)
      else await scope.locator('output').filter({hasText:value}).waitFor({timeout:7500})
      assert.equal(await scope.locator('output').innerText(),value)
      console.log(name,value)
    }
    for(const name of ['one','yes','didomi','klaro','amazon','bot','frame'])await check(name,'declined')
    await check('unknown','waiting')
    await check('unsafe','waiting')
    await check('custom','000')
    await options.click('#B')
    await options.reload()
    await options.locator('#B:checked').waitFor({timeout:4000})
    await check('custom','010')
    await options.click('#active')
    await check('custom','waiting')
    await options.click('#active')
    await page.bringToFront()
    const open=async()=>{
      const event=context.waitForEvent('page',{timeout:5000})
      await worker.evaluate(()=>chrome.tabs.create({url:'popup.html',active:false}))
      const popup=await event
      await popup.locator('#options').filter({hasText:'All settings'}).waitFor({timeout:7000})
      await popup.locator('#controls').waitFor({timeout:4000})
      return popup
    }
    let popup=await open()
    await popup.click('#custom')
    await popup.click('#A')
    await popup.locator("main").screenshot({path:out+'/popup.png'})
    await popup.close()
    await check('custom','110')
    popup=await open()
    await popup.click('#active')
    await popup.close()
    await check('custom','waiting')
    await options.click('#sites button')
    await check('custom','010')
    await options.click('#reject')
    await check('custom','000')
    const saved=await worker.evaluate(()=>chrome.storage.local.get(null))
    console.log('counts',saved.stats)
    assert(saved.stats.forms>=12 && saved.stats.clicks>=12)
    assert.deepEqual(saved.sites,{})
    await options.click('#reset')
    assert.equal((await worker.evaluate(()=>chrome.storage.local.get('stats'))).stats.forms,0)
    assert.deepEqual(errors,[])
    console.log('PASS',target,context.browser()?.version())
  }finally{await context.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
