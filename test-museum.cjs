// Exercise the physical wings with disposable Chrome storage.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800}})
    const errors=[]
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    p.setDefaultTimeout(5000)
    const tap=act=>p.locator('#paper [data-act="'+act+'"]:visible').first().click()
    const shot=async name=>{
      await p.waitForFunction(()=>!!document.querySelector('#wingFloor'))
      await p.evaluate(async()=>{
        const url=getComputedStyle(el('wingFloor')).backgroundImage.split('"')[1]
        const img=new Image()
        img.src=url
        await img.decode()
      })
      if(process.argv[3])await p.screenshot({path:process.argv[3]+'/'+name+'.png',animations:'disabled'})
    }
    await p.goto(pathToFileURL(process.argv[2]||__dirname+'/index.html').href)
    await p.waitForSelector('#launch',{state:'detached'})
    await p.locator('[data-choice=free][data-slot="1"]').click()
    await p.locator('#skipGuide').click()
    await p.evaluate(()=>command('museum'))
    assert.equal(await p.locator('.wingDock nav button').count(),8)
    await shot('free')
    await tap('museumList');await tap('foyer')
    await tap('wing:2')
    await p.locator('#wingFloor').click({position:{x:343,y:Math.round(await p.locator('#wingFloor').evaluate(n=>n.clientHeight*.93))}})
    await p.waitForFunction(()=>tour.x<42)
    await tap('jar:0')
    assert.equal(await p.locator('.jarTray button').count(),5)
    await tap('foyer')
    for(let i=3;i<=6;i++){
      await p.evaluate(i=>{
        const a=fresh()
        beginStory(a)
        const b=a.story
        b.chapter=i+1;b.intro=-1;b.opened=Array(i+2).fill(0)
        for(const q of errands)if(q.chapter<=i+1&&q.id!==hallKeys[i])b.done[q.id]=1
        for(const a1 of marineLife){a.found[a1.id]=1;a.donations[a1.id]=1}
        s=restore(a)
        command('diary');command('museum')
      },i)
      await tap('hall:'+i)
      await tap('fit:0')
      assert.equal(await p.evaluate(i=>fitCount(restore(JSON.parse(JSON.stringify(s))),hallKeys[i]),i),1)
      await tap('fit:1')
      await tap('restoreHall:'+i)
      await p.waitForSelector('#wingFloor.wing'+(i+1))
      await shot('wing'+(i+1))
      await tap('wingDesk')
      await tap('foyer')
      await tap('hall:'+i)
      assert.equal(await p.locator('.gallery.holding').count(),0)
      await tap('foyer')
    }
    await p.setViewportSize({width:360,height:762})
    await tap('wing:2')
    await shot('phone')
    await tap('wingScale');await shot('panorama')
    assert.ok(await p.locator('#wingFloor').evaluate(n=>n.clientWidth<=innerWidth))
    await tap('wingScale')
    await tap('jar:4');await tap('foyer')
    await tap('wing:3');await tap('wingDesk');await tap('foyer')
    assert.deepEqual(errors,[])
    console.log('OK: free museum, walking, five jars, saved repairs, four late wings and touch layout')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
