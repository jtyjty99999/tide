// Run on both index.html and mobile/Play.html. No WebGL required on the phone.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const sharp=require('sharp')
const hd=require('./scripts/mobile-hd.cjs')
async function run(){
  hd.check()
  const expected={}
  for(const [name,src] of hd.sources){
    const [scale,,rows=1]=hd.settings(name)
    const {width,height}=await sharp(path.join(__dirname,src)).metadata()
    expected[name]=[width*scale,Math.round(height*scale/rows)*rows]
  }
  const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    const errors=[],checked=new Set()
    p.on('pageerror',e=>errors.push(e.message))
    p.on('requestfailed',r=>errors.push(r.url().slice(-88)))
    await p.addInitScript(()=>{
      let seed=84127
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    })
    await p.goto(pathToFileURL(process.argv[2]||'index.html').href)
    await p.locator('#launch').waitFor({state:'detached'})
    async function check(selector,name,capture=false){
      const result=await p.locator(selector).first().evaluate(async node=>{
        const style=getComputedStyle(node)
        const url=style.backgroundImage.match(/url\("([^"]+)"\)/)?.[1]
        if(!url||style.imageRendering==='pixelated')throw Error('Missing smooth background on '+node.className)
        const image=new Image()
        image.src=url
        await image.decode()
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
        return [image.naturalWidth,image.naturalHeight]
      })
      assert.deepEqual(result,expected[name],name)
      checked.add(name)
      if(capture&&process.argv[3])await p.screenshot({path:path.join(process.argv[3],name+'.png'),animations:'disabled'})
    }
    await check('#profiles','beach')
    await p.locator('[data-slot="1"][data-choice=free]').tap()
    await p.locator('#skipGuide').tap()
    await p.evaluate(()=>{s.seed=20261226;s.lv.fill(3);s.sound=false;s.patches={}})
    for(const [site,name] of ['shore','rockShore','mangrove','starReef','whaleBay','kelpForest','lavaCape','mangroveFlood'].entries()){
      await p.evaluate(i=>{
        s.site=i===7?2:i;s.time=i===7?720:420;s.air=airSupply(s)
        px=landing(s.site).x;py=landing(s.site).y
        draw()
      },site)
      await check('#land',name,true)
      assert.ok(await p.evaluate(()=>getComputedStyle(el('land')).backgroundImage===getComputedStyle(el('coastChart')).backgroundImage))
    }
    await p.evaluate(()=>{s.site=0;s.time=420;s.air=null;draw()})
    for(const [width,height,name] of [[844,390,'beach'],[390,844,'shore']]){
      await p.setViewportSize({width,height})
      await p.waitForFunction(w=>view.w===w,width)
      await check('#land',name)
      assert.equal(await p.locator('#land canvas').count(),0)
      assert.ok(await p.evaluate(()=>{
        const c=el('sea')
        view.follow=false
        aimCamera(view.width-view.w,view.height-view.h)
        const box=c.getBoundingClientRect()
        view.follow=true;followPlayer()
        return c.width===box.width&&c.height===box.height&&box.right>=view.w&&box.bottom>=view.h
      }))
    }
    await p.evaluate(()=>showHouse())
    await check('#room','cottage',true)
    await p.evaluate(()=>leaveHouse())
    for(let i=0;i<7;i++){
      await p.evaluate(i=>openMenu('museum','visit',i),i)
      await check('.gallery',i===3?'coralHall':i<5?'aquariums':'pacific',true)
    }
    for(let i=1;i<=8;i++){
      await p.evaluate(i=>enterMuseum(i),i)
      await check('#wingFloor','museum'+i,true)
    }
    await p.evaluate(()=>{
      closeMenu()
      beginStory(s)
      enterMuseum(0)
    })
    await check('#wingFloor','museum0',true)
    for(const [name,classes] of Object.entries({
      homecoming:'homecoming',storyphotos:'snapshot',storybook:'storyboard',summer1978:'storyboard flashback',reunion:'reunionArt',
      ...Object.fromEntries(Array.from({length:7},(_,n)=>['coast'+(n+2),'coastArt coast'+(n+2)]))
    })){
      await p.evaluate(cls=>{
        const sample=el('sample')||document.body.appendChild(document.createElement('span'))
        sample.id='sample';sample.className='frameArt '+cls;sample.hidden=true
      },classes)
      await check('#sample',name)
    }
    assert.equal(checked.size,34)
    assert.deepEqual(errors,[])
    console.log('OK: 34 HD paintings, tides, rotation and indoor galleries without WebGL')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
