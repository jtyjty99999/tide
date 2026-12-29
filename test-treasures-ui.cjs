// Run in an isolated browser. Also test the full museum with an older save.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(7500)
    const tap=key=>p.locator('[data-act="'+key+'"]:visible').first().tap()
    const screen=async name=>{
      if(process.argv[3])await p.screenshot({path:process.argv[3]+'/'+name+'.png'})
    }
    await p.goto(pathToFileURL(process.argv[2]||__dirname+'/index.html').href)
    await p.locator('#launch').waitFor({state:'detached'})
    await p.locator('[data-slot="1"][data-choice=free]').tap()
    await p.locator('#skipGuide').tap()
    await p.evaluate(()=>{s.sound=false;keep(s,203);draw();openMenu('book','珍藏',203)})
    assert.match(await p.locator('.treasureHint').textContent(),/月牙湾中部.*黑石屿收购.*207/)
    await screen('collection')
    await p.evaluate(()=>{s.site=1;openMenu('market','sell')})
    assert.match(await p.locator('.catchRow .bidHint').textContent(),/本站高价.*207/)
    await screen('premium')
    await tap('sell:203')
    assert.ok(await p.evaluate(()=>s.premiumSales[203]&&s.gold===327&&!s.bag[203]))
    const last=await p.evaluate(()=>{
      closeMenu()
      function collect(id){
        if(!keep(s,id))throw Error('未能收集 '+id)
        s.individuals.at(-1).locked=false // 星标个体也用于本次模拟捐赠
      }
      for(const a of marineLife.slice(0,179)){collect(a.id);donate(s,a.id)}
      const id=marineLife[179].id
      collect(id);s.energy=5
      directory.status='可捐赠'
      openMenu('museum','list')
      return id
    })
    assert.match(await p.locator('#giftProgress').textContent(),/再捐 1 种/)
    await tap('donate:'+last)
    await p.locator('#tideParcel[open]').waitFor()
    await p.locator('#tideParcel .whaleTail').evaluate(async icon=>{
      const url=getComputedStyle(icon).backgroundImage.match(/^url\("(.*)"\)$/)
      if(!url)throw Error('护符缺少图片')
      const image=new Image()
      image.src=url[1]
      await image.decode()
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
    })
    await screen('parcel')
    await p.locator('#tideParcel button').tap()
    assert.ok(await p.evaluate(()=>s.tideGift&&s.energy===100&&cost(s)===0&&trapCost(s)===0))
    await p.evaluate(()=>openMenu('bag','charms'))
    await tap('tideGift')
    await p.locator('#tideParcel button').tap()
    await p.evaluate(()=>{
      const legacy=JSON.parse(localStorage.getItem(cacheKey))
      delete legacy.tideGift
      localStorage.setItem(slotKey(2),JSON.stringify(legacy))
    })
    await p.reload()
    await p.locator('#launch').waitFor({state:'detached'})
    await p.locator('[data-slot="2"][data-choice=continue]').tap()
    await p.locator('#tideParcel[open] button').tap()
    assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem(slotKey(2))).tideGift))
    await p.setViewportSize({width:1150,height:720})
    await p.evaluate(()=>enterMuseum(3))
    await p.locator('.wing3 .windowLife').waitFor()
    const floor=p.locator('#wingFloor')
    for(const mode of ['near','wide']){
      if(mode==='wide')await tap('wingScale')
      await p.waitForTimeout(420)
      await screen('mangrove-'+mode)
      const box=await floor.boundingBox()
      const strips=async()=>Promise.all([436,586,510].map(x=>p.screenshot({clip:{
        x:Math.round(box.x+box.width*x/1022)-1,y:Math.round(box.y+box.height*.70),width:3,height:14}})))
      const tint=async color=>p.evaluate(c=>{
        const layer=document.querySelector('.windowLife')
        layer.style.background=c
        document.getElementById('visitor').style.visibility='hidden'
      },color)
      await tint('red')
      const red=await strips()
      await tint('blue')
      const blue=await strips()
      assert.ok(red[0].equals(blue[0])&&red[1].equals(blue[1])&&!red[2].equals(blue[2]),'window mask '+mode)
      await tint('')
    }
    assert.deepEqual(errors,[])
    console.log('OK: regional bid, actual sale, 180 gifts, old save, mangrove glass and posts in both views')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
