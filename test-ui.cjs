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
    for(const [step,act] of ['tool:1','spot:4','bag'].entries()){
      await page.waitForFunction(i=>guide.open&&guideStep===i,step)
      for(const [width,height] of [[1360,820],[568,320],[390,844]]){
        await page.setViewportSize({width,height})
        await page.waitForFunction(key=>{
          const a=document.querySelector('[data-act="'+key+'"]').getBoundingClientRect()
          const b=document.querySelector('#guideTarget').getBoundingClientRect()
          const c=document.querySelector('#guideCard').getBoundingClientRect()
          return Math.abs(a.left+a.right-b.left-b.right)<2&&Math.abs(a.top+a.bottom-b.top-b.bottom)<2&&
            c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight&&(c.top>b.bottom||c.bottom<b.top)
        },act)
      }
      await page.locator('#guideTarget').tap()
    }
    assert.deepEqual(await page.evaluate(()=>[s.bag[0],menu,s.energy,guide.open]),[1,'bag',96,false])
    await open()
    assert.equal(await page.evaluate(()=>guide.open),false)
    await page.evaluate(()=>localStorage.clear())
    await open()
    await page.locator('#skipGuide').tap()
    await open()
    assert.equal(await page.evaluate(()=>guide.open),false)
    console.log('OK: guided catch, rotation, skip and existing saves')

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
