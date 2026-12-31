// Isolated save slots, no access to the player's browser profile.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  p.setDefaultTimeout(7000)
  p.on('pageerror',e=>{console.error(e.message);errors.push(e)})
  const screen=async name=>{
    if(process.argv[3])await p.screenshot({path:process.argv[3]+'/'+name+'.png',animations:'disabled'})
  }
  const tap=(key,root='#paper')=>p.locator(root+' [data-act="'+key+'"]').first().tap()
  const dismiss=()=>p.locator('#discovery button').tap()
  const call=key=>p.evaluate(k=>command(k),key)
  const load=async (chapter,site,opts={})=>{
    await p.evaluate(({chapter,site,opts})=>{
      const state=fresh()
      state.lv.fill(3);state.gold=25000
      state.site=site;state.air=airSupply(state)
      beginStory(state)
      const b=state.story
      state.time=opts.time||420
      b.chapter=chapter;b.intro=-1;b.opened=Array(chapter+1).fill(0)
      state.lv.fill(3)
      for(const q of errands)if(q.chapter<chapter||opts.done?.includes(q.id)){
        b.done[q.id]=10
        if(q.photo!=null)b.photos[q.photo]=10
      }
      localStorage.setItem(slotKey(1),JSON.stringify(state))
    },{chapter,site,opts})
    await p.reload();await p.locator('[data-slot="1"][data-choice="continue"]').tap()
    await p.waitForSelector('.assignments')
  }
  try{
    await p.goto(pathToFileURL(process.argv[2]||'index.html').href)
    await p.waitForSelector('#profiles[open]')
    assert.equal(await p.evaluate(async()=>{
      for(let i=4;i<=8;i++){
        const image=new Image()
        const panel=document.createElement('span')
        panel.className='coastArt coast'+i
        document.body.append(panel)
        image.src=getComputedStyle(panel).backgroundImage.slice(5,-2)
        panel.remove()
        await image.decode()
        const hd=document.documentElement.hasAttribute('data-hd')||getComputedStyle(document.documentElement).getPropertyValue('--hd-coast'+i)
        if(image.naturalWidth!==(hd?2286:1524)||image.naturalHeight!==(hd?1503:1002))return false
      }
      return true
    }),true)
    await load(3,2,{done:['ranger','estuary']})
    await tap('aside:fiddlers')
    const row=p.locator('[data-task="fiddlers"]')
    assert.match(await row.innerText(),/亲手/)
    assert.match(await row.innerText(),/自动赶海和地笼不计入/)
    assert.ok(await row.locator('.taskAside').isVisible())
    assert.equal(await row.locator('.handTag').count(),1)
    assert.equal(await p.locator('.errand.inkIn').count(),0)
    await screen('crabNote')
    await tap('aside:fiddlers')
    assert.match(await p.evaluate(()=>autoTaskWarning(5)),/谁在招手.*亲手/)
    assert.equal(await p.evaluate(()=>autoTaskWarning(28)),'')
    await load(2,1,{done:['bus','ticket']})
    await screen('tasks')
    await tap('close','#panel')
    await p.evaluate(()=>{
      const rows=patch(s),index=rows.findIndex(p=>p.bed==='rock'&&!p.id&&!wet(s,p))
      if(index<0)throw Error('No bare stone')
      px=rows[index].x;py=rows[index].y;draw();gather(index)
    })
    await p.waitForSelector('.putStone')
    await p.locator('.putStone').first().tap()
    await p.waitForFunction(()=>s.story.done.replaceRock!=null)
    await tap('diary');await tap('tab:pages');await screen('pages')
    await tap('tab:photos');await screen('album')
    await p.setViewportSize({width:1180,height:800})
    await tap('tab:tasks');await screen('wide')
    await p.setViewportSize({width:390,height:844})
    await load(4,3,{time:4140,done:['lesson','firstDive']})
    await tap('watchSea:3');await screen('snow')
    assert.equal(await p.locator('.drift').isVisible(),false)
    await p.locator('#seaMemory button').tap();await dismiss()
    assert.ok(await p.evaluate(()=>s.story.done.snow))
    await load(5,4,{done:['comparePrint','ship']})
    for(const id of ['compass','keyRust','bridge','letterBox']){
      await tap('searchHull')
      await p.waitForFunction(id=>s.story.done[id]!=null,id,{timeout:20000})
      if(id==='letterBox')await dismiss()
      else await tap('diary')
    }
    await tap('town:2');await tap('meetLate:deliverMail');await dismiss()
    await screen('mail')
    await load(6,5,{time:900,done:['emma','crossing']})
    await p.evaluate(()=>{
      const point=patch(s).find(p=>p.id===165)
      s.tool=3;attempt(s,point,100,true)
      s.individuals.at(-1).locked=false
      refresh()
    })
    await tap('cameraBag')
    await p.locator('#paper [data-act^="freeShot:"]').first().tap()
    await dismiss()
    assert.deepEqual(await p.evaluate(()=>[s.bag[165],s.story.roll.length]),[0,1])
    await load(7,6,{time:9700,done:['island']})
    await tap('forecastTrip:6');await tap('pinEvent:7')
    assert.ok(await p.evaluate(()=>s.story.done.blueDate))
    await call('diary');await tap('planDive:6');await tap('depart:6')
    await tap('watchSea:6','#hud');await p.locator('#seaMemory button').tap();await dismiss()
    await p.evaluate(()=>{
      const point=patch(s).find(p=>p.id===202)
      s.tool=0;attempt(s,point,100,true);draw()
    })
    const beforeChoice=await p.evaluate(()=>JSON.stringify(s))
    await call('diary');await tap('decide');await tap('fate:keep');await dismiss()
    assert.ok(await p.evaluate(()=>s.story.fate==='keep'&&s.individuals.at(-1).locked))
    await p.evaluate(data=>{
      s=restore(JSON.parse(data))
      for(const a of marineLife.slice(0,179))s.donations[a.id]=s.found[a.id]=1
      s.individuals.find(r=>r.serial===s.story.shellSerial).locked=false
      command('diary')
    },beforeChoice)
    await tap('decide');await tap('fate:give');await dismiss()
    await p.locator('#tideParcel[open] button').tap()
    assert.ok(await p.evaluate(()=>s.tideGift&&s.gifts[202].serial===s.story.shellSerial))
    await load(8,6)
    await tap('gallery');await tap('galleryStep:windowRoom');await dismiss()
    await tap('hall:0');await tap('fit:0');await tap('fit:1');await tap('restoreHall:0');await dismiss()
    await p.evaluate(()=>{
      for(const a of marineLife){s.donations[a.id]=1;s.found[a.id]=1}
      command('gallery')
    })
    await tap('galleryStep:rollCall')
    for(let i=0;i<5;i++){await tap('town:'+i);await tap('invite:'+i)}
    for(const i of [2,3,0,1])await tap('placeStory:'+i)
    await dismiss();await screen('exhibit')
    await tap('galleryStep:openDoors');await dismiss();await screen('grand');await tap('gallery','.wingDock')
    assert.equal(await p.locator('[data-act="galleryStep:groupPhoto"]').count(),0)
    await tap('welcome');await screen('doorway')
    await tap('visitPage:1');await screen('hug')
    await tap('close','#panel');await tap('diary','#hud');await tap('gallery');await tap('welcome')
    assert.equal(await p.evaluate(()=>selected),1)
    await tap('visitPage:2');await screen('tour')
    assert.match(await p.locator('.reunionBook').textContent(),/180 种/)
    await tap('visitPage:3');await dismiss()
    await tap('welcome');await tap('visitPage:1');await tap('visitPage:2');await tap('visitPage:3')
    assert.ok(await p.evaluate(()=>!discovery.open&&s.story.photos[42]!=null))
    await tap('galleryStep:groupPhoto');await screen('group');await dismiss()
    await tap('finalPage');await p.fill('#finalText','爷爷，明天退潮我还会再来。<br>');await tap('signLast')
    await tap('pageTurn');await screen('end')
    assert.deepEqual(await p.evaluate(()=>[s.mode,s.site,s.story.finished]),['free',0,true])
    await tap('close','#panel');await tap('diary','#hud');await tap('tab:pages')
    assert.match(await p.locator('.hand').innerText(),/再来。<br>/)
    await tap('tab:photos')
    assert.equal(await p.locator('.album .mountPhoto').count(),6)
    assert.equal(await p.locator('.album .mountPhoto').last().getAttribute('data-act'),'photo:41')
    await tap('photo:42');await p.locator('.reunionArt').first().waitFor()
    await tap('putBack')
    await p.selectOption('#albumIndex','3')
    assert.equal(await p.locator('.album .mountPhoto').count(),5)
    assert.deepEqual(errors,[])
    console.log('OK: stone return, book tabs, spawn, wreck trail, camera, glowing tide, eighth room, opening and epilogue')
  }finally{if(errors.length||process.argv[3])await screen('last');await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
