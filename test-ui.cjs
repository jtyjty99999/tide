// Optional browser regressions. Each run uses a fresh, isolated Chrome context.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const entry=pathToFileURL(process.argv[2]||__dirname+'/index.html').href

async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    page.setDefaultTimeout(8000)
    const open=async()=>{
      await page.goto(entry)
      await page.locator('#launch').waitFor({state:'detached'})
    }
    const tap=act=>page.locator('[data-act="'+act+'"]:visible').last().tap()
    await open()
    const next=()=>page.locator('#guideTarget').tap()
    const saved=()=>page.evaluate(()=>localStorage.getItem(cacheKey))
    let firstCatch
    const route=['tool:1','spot:4','bag','detail:0',null,'market','tab:local','tab:sell','sell:0','close',
      'map','go:1','time','wait:85','time','wait:540','home','bed','sleep','leave']
    for(const [step,act] of route.entries()){
      await page.waitForFunction(i=>guide.open&&guideStep===i,step)
      assert.equal(await page.evaluate(()=>guideAnchor().dataset.act||null),act)
      if(step===2)firstCatch=await saved()
      if(step>2)assert.equal(await saved(),firstCatch)
      if(step===4)assert.equal(await page.evaluate(()=>menu),'book')
      if(step===9)assert.deepEqual(await page.evaluate(()=>[menu,s.gold,s.bag[0]]),['market',138,0])
      if(step===12)assert.deepEqual(await page.evaluate(()=>[s.site,s.gold,phase(s.time)]),[1,123,0])
      if(step===14)assert.equal(await page.evaluate(()=>phase(s.time)),1)
      if(step===16)assert.equal(await page.evaluate(()=>dark(s.time)),true)
      if(step===19)assert.deepEqual(await page.evaluate(()=>[menu,s.energy,day(s.time),clock(s.time)]),['home',100,2,'07:00'])
      for(const [width,height] of [[1360,820],[568,320],[390,844]]){
        await page.setViewportSize({width,height})
        await page.waitForFunction(()=>{
          const a=guideAnchor().getBoundingClientRect()
          const b=document.querySelector('#guideTarget').getBoundingClientRect()
          const c=document.querySelector('#guideCard').getBoundingClientRect()
          return Math.abs(a.left+a.right-b.left-b.right)<2&&Math.abs(a.top+a.bottom-b.top-b.bottom)<2&&
            a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<=innerHeight&&
            c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight&&(c.top>b.bottom||c.bottom<b.top)
        })
      }
      await next()
    }
    assert.deepEqual(await page.evaluate(()=>[s.bag[0],menu,s.energy,s.gold,s.site,guide.open]),[1,'',96,120,0,false])
    assert.equal(await saved(),firstCatch)
    await open()
    assert.equal(await page.evaluate(()=>guide.open),false)
    await page.evaluate(()=>{command('go:1');s.energy=17;save()})
    await tap('help')
    const before=await saved()
    await tap('replayGuide')
    for(let i=0;i<18;i++)await next()
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>!guide.open)
    assert.equal(await saved(),before)
    assert.deepEqual(await page.evaluate(()=>[s.site,s.energy,menu,el('house').hidden]),[1,17,'',true])
    await tap('help');await tap('replayGuide')
    for(let i=0;i<9;i++)await next()
    await open()
    assert.equal(await saved(),before)
    await page.evaluate(()=>localStorage.clear())
    await open()
    await page.locator('#skipGuide').tap()
    await open()
    assert.equal(await page.evaluate(()=>guide.open),false)
    console.log('OK: all six chapters, screen rotation, skip, replay and save isolation')

    await tap('updates')
    const family=page.locator('.releases section').filter({has:page.locator('h3 b',{hasText:'v1.1.0'})})
    assert.equal(await family.locator('.patch h4 b').textContent(),'v1.1.1')
    assert.equal(await page.locator('.releases h3 b',{hasText:'v1.1.1'}).count(),0)
    await tap('close')
    console.log('OK: patch shown under the matching feature release')

    await page.evaluate(()=>{s.gold=10000;s.lv[6]=3})
    await tap('home')
    for(let tank=6;tank>=0;tank--){
      const id=await page.evaluate(i=>{
        const id=sites[i].ids.find(v=>fitsTank(i,v))
        s.bag[id]=2
        return id
      },tank)
      await page.locator('.fishcase[data-act="tank:'+tank+'"]').tap()
      if(tank)await tap('unlock:'+tank)
      await tap('stock:'+id)
      await tap('tab:stock')
      await tap('stock:'+id)
      await tap('tab:take')
      await tap('take:'+id)
      await tap('tab:watch')
      assert.deepEqual(await page.evaluate(()=>[selected,s.tanks[selected]]),[tank,[id]])
      await tap('tab:take')
      await tap('take:'+id)
      assert.deepEqual(await page.evaluate(()=>[selected,s.tanks[selected]]),[tank,[]])
      await tap('close')
    }
    assert.deepEqual(errors,[])
    console.log('OK: all seven tank tabs, successive stocking and retrieval')
  }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
