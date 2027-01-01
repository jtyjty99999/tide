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
      await page.evaluate(()=>document.querySelector('#profiles [data-slot="1"]:is([data-choice=continue],[data-choice=free])').click())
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
    assert.equal(await page.locator('#land canvas').count(),0)
    assert.equal(await page.locator('.n4 .dugSand').count(),1)
    assert.equal(await page.locator('.n4 .jet').count(),0)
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

    await tap('help')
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
    console.log('OK: all seven tank tabs, successive stocking and retrieval')
    await tap('arrange')
    await tap('toggleItem')
    await page.selectOption('.arrangeBar select','cabinet')
    await tap('toggleItem')
    await page.selectOption('.arrangeBar select','tank:0')
    await tap('toggleItem')
    await tap('finish')
    assert.equal(await page.locator('#furniture :is(.quilt,.cupboard,[data-act="tank:0"])').count(),0)
    await tap('bed')
    assert.match(await page.locator('#paper').innerText(),/无法休息/)
    await tap('restoreBed')
    await tap('arrange')
    await page.selectOption('.arrangeBar select','bed')
    await page.setViewportSize({width:1200,height:780})
    const bed=await page.locator('.quilt').boundingBox()
    await page.mouse.move(bed.x+bed.width/2,bed.y+bed.height/2)
    await page.mouse.down()
    await page.mouse.move(332,250,{steps:10})
    await page.mouse.up()
    await tap('finish')
    const pos=await page.evaluate(()=>s.layout.bed)
    assert.ok(pos[0]<30,JSON.stringify(pos))
    await open()
    assert.deepEqual(await page.evaluate(()=>[s.layout.bed,s.layout.cabinet,s.layout['tank:0']]),[pos,null,null])
    await page.setViewportSize({width:390,height:844})
    console.log('OK: store, replace, drag and persist furniture')
    await page.evaluate(()=>{
      const normal=measure
      measure=(id,time)=>normal(id,time,()=>.5)
      s.individuals.forEach(r=>r.locked=false)
    })
    await page.evaluate(()=>{keep(s,0);sell(s,0,s.bag[0]);save()})
    await tap('book')
    assert.equal(await page.locator('[data-act="donate:0"]').count(),0)
    await tap('museumList')
    await page.evaluate(()=>command('hall:0'))
    const invite=page.locator('.gallery .invite')
    await page.locator('#panel').evaluate(panel=>Promise.all(panel.getAnimations().map(a=>a.finished)))
    await invite.scrollIntoViewIfNeeded()
    const initial=await invite.boundingBox()
    await page.mouse.move(initial.x+initial.width/4,initial.y+initial.height/4)
    await page.mouse.down()
    assert.deepEqual(await invite.boundingBox(),initial,'empty gallery invite shifted when pressed')
    await page.mouse.up()
    await page.locator('#directoryRows').waitFor()
    await page.selectOption('[data-filter=status]','可捐赠')
    await page.fill('[data-filter=query]','ruditapes')
    assert.equal(await page.locator('#directoryRows .row').count(),0)
    await page.evaluate(()=>{keep(s,0);filterDirectory()})
    assert.equal(await page.locator('#directoryRows .row').count(),1)
    await tap('donate:0')
    assert.equal(await page.locator('#directoryRows .row').count(),0)
    await page.selectOption('[data-filter=status]','已捐赠')
    await tap('exhibit:0')
    assert.equal(await page.locator('.featured').count(),1)
    assert.deepEqual(await page.evaluate(()=>[s.donations[0],s.bag[0]]),[1,0])
    await page.evaluate(()=>{
      for(const a of marineLife)if(!s.donations[a.id]){keep(s,a.id);donate(s,a.id)}
      save()
    })
    let total=0
    for(let i=0;i<7;i++){
      await tap('hall:'+i)
      total+=await page.locator('.gallery .aquatic').count()
      await page.waitForFunction(()=>aquariumCast.some(a=>a.canvas.pose!=null))
    }
    assert.equal(total,200)
    const motion=await page.evaluate(async()=>{
      const samples=[]
      await Promise.all(aquariumCast.map(a=>marineMotion.load(a.id)))
      for(const group of ['鱼类','虾类','蟹类']){
        const a=aquariumCast.find(a=>species[a.id].group===group)
        const poses=new Set(),positions=new Set()
        for(let j=0;j<100;j++){
          swimPose(a,.07)
          positions.add(a.node.style.transform)
          poses.add(a.canvas.toDataURL())
        }
        samples.push([poses.size,positions.size])
      }
      return samples
    })
    assert.ok(motion.every(([poses,positions])=>poses>=4&&positions>=5),JSON.stringify(motion))
    await tap('close')
    console.log('OK: sold-out rejection, inventory deduction, filters and seven populated exhibits')
    await page.evaluate(()=>{s.gold=5000;s.lv[5]=1;command('go:3')})
    await page.locator('#voyage button').tap()
    await page.waitForFunction(()=>!menu)
    assert.equal(await page.evaluate(()=>s.air),180)
    await tap('market');await tap('buy:5');await tap('close')
    assert.equal(await page.evaluate(()=>s.air),240)
    await page.evaluate(()=>{s.air=1;s.energy=2})
    await tap('home')
    assert.deepEqual(await page.evaluate(()=>[s.site,s.air,s.energy]),[3,240,2])
    await tap('leave')
    assert.deepEqual(await page.evaluate(()=>[s.site,s.air]),[3,240])
    await page.evaluate(()=>{s.site=4;s.air=1;draw()})
    await tap('home')
    assert.equal(await page.evaluate(()=>s.air),195)
    await tap('bed');await tap('sleep')
    await page.locator('#daily button').tap()
    assert.deepEqual(await page.evaluate(()=>[menu,s.site,s.air,s.energy,clock(s.time)]),['home',4,195,100,'07:00'])
    await tap('leave')
    assert.deepEqual(await page.evaluate(()=>[s.site,s.air]),[4,195])
    console.log('OK: home refills air on entry and overnight, preserving shallow and deep dive locations')
    await page.evaluate(()=>{s.air=1;save()})
    await open()
    assert.equal(await page.evaluate(()=>s.air),1)
    await page.evaluate(()=>{auto=true;elapsed=minuteMs})
    await page.waitForFunction(()=>s.site===0&&!auto)
    assert.deepEqual(await page.evaluate(()=>[s.air,s.donations[0],s.gold]),[null,1,4550])
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.evaluate(()=>{s.time=720;draw();walk(20,15)})
    assert.ok(await page.evaluate(()=>py===safeY(px)&&py>60))
    await page.evaluate(()=>{s.time=900;draw();walk(20,15)})
    assert.ok(await page.evaluate(()=>Math.abs(py-15)<.01))
    console.log('OK: skip voyage, upgrade in water, air persistence, auto-return and wading')
    const shell=await page.evaluate(()=>{
      s=fresh();s.seed=20261226;s.lv.fill(3);s.sound=false;s.site=1
      const rows=patch(s)
      const p=rows.find(p=>p.id===21)||rows.find(p=>p.bed==='whelk')
      Object.assign(p,{id:21,sign:'whelk',opened:false})
      px=p.x;py=p.y
      draw()
      const i=rows.indexOf(p)
      const node=spotNodes.get(i).node
      draw()
      if(spotNodes.get(i).node!==node||!node.querySelector('.whelkSeat:not(.revealed)'))throw Error('Whelk perch')
      return i
    })
    const whelk=page.locator('.n'+shell)
    await whelk.tap()
    await whelk.locator('.whelkSeat.revealed').waitFor()
    await whelk.tap()
    await page.waitForFunction(i=>patch(s)[i].gone,shell)
    assert.equal(await whelk.locator('.rockWhelk').count(),0)
    await page.evaluate(async i=>{
      const urls=new Set()
      const artwork=()=>{
        const image=getComputedStyle(el('land')).backgroundImage
        if(!image.startsWith('url(')||image!==getComputedStyle(el('coastChart')).backgroundImage)throw Error('Missing or stale coast painting')
        urls.add(image.slice(4,-1).replaceAll('"',''))
        return image
      }
      const visit=n=>{
        s.site=n;s.air=airSupply(s,n)
        px=landing(n).x;py=landing(n).y
        draw()
        if(n&&Math.abs(view.height/view.width-1.25)>.002)throw Error('Stretched scenery')
        return artwork()
      }
      const rock=artwork()
      const marsh=visit(2)
      if(!document.querySelector('.rootDen')||!document.querySelector('.mudBurrow'))throw Error('Missing mangrove clues')
      if(visit(1)!==rock||!patch(s)[i].gone||document.querySelector('.n'+i+' .rockWhelk'))throw Error('Revived harvested shell')
      if(!drop(s,49,55))throw Error('Drop')
      draw()
      if(!document.querySelector('.spot.cage'))throw Error('Trap missing')
      visit(2)
      if(document.querySelector('.spot.cage'))throw Error('Stale trap')
      const before=patch(s)
      advance(s,180);draw()
      const flood=artwork()
      if(flood===marsh||patch(s)===before)throw Error('Tide invalidation')
      const shape=patch(s).map(p=>p.x).join()
      advance(s,1440);draw()
      if(artwork()!==flood||patch(s).map(p=>p.x).join()===shape)throw Error('Day invalidation')
      advance(s,360);draw()
      if(artwork()!==marsh)throw Error('Low tide')
      walk(10,41)
      if(px<44||px>57)throw Error('Walked through tree')
      for(const id of [3,4,5,6,0,1,2,3,4,5,6,0]){
        visit(id)
        const expected=['.sandBurrow','.ledgeGap','.rootDen','.reefDens','.reefDens','.reefDens','.reefDens'][id]
        const sample=el('spots').querySelector(expected)
        if(!sample||getComputedStyle(sample).backgroundImage==='none')throw Error('Missing trace '+id)
        for(const [x,y] of [[0,0],[0,9999],[9999,9999],[9999,0],[725,501]]){
          aimCamera(x,y)
          const r=el('sea').getBoundingClientRect()
          if(r.left>1||r.top>1||r.right<view.w-1||r.bottom<view.h-1)throw Error('Sea gap')
        }
      }
      if(urls.size!==8)throw Error('Missing coast state '+urls.size)
      await Promise.all([...urls].map(async src=>{
        const img=new Image()
        img.src=src
        await img.decode()
        if(!img.naturalWidth)throw Error('Blank coast image')
      }))
    },shell)
    console.log('OK: two-tap whelk, trap, all coast paintings, forest paths, tide/day invalidation and panning')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.evaluate(async()=>{
      // Decode the exact styles used by the inventory and catch popup.
      const tray=document.createElement('div')
      tray.style.cssText='position:absolute;visibility:hidden;width:400px'
      document.body.append(tray)
      const urls=new Set(),seen=new Set()
      for(const a of species){
        tray.innerHTML=animal(a.id,100)
        const node=tray.firstElementChild
        if(!node.matches('svg')){
          const style=getComputedStyle(node)
          const key=[style.backgroundImage,style.backgroundPosition,style.backgroundSize].join('|')
          const url=style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1]
          if(!url||seen.has(key))throw Error('Duplicate or missing portrait '+a.name)
          seen.add(key);urls.add(url)
        }
        if(!a.latin)continue
        await marineMotion.load(a.id)
        const canvas=document.createElement('canvas')
        canvas.width=canvas.height=52
        const poses=new Set()
        for(const t of [0,.25,.5,.75]){
          strokePose(canvas,a.id,t)
          const data=canvas.getContext('2d').getImageData(0,0,52,52).data
          const alpha=data.filter((_,i)=>i%4===3)
          if(alpha.filter(x=>x>100).length<80)throw Error('Empty pose '+a.name)
          poses.add(alpha.join(','))
        }
        if(poses.size<2)throw Error('Frozen pose '+a.name)
      }
      tray.remove()
      await Promise.all([...urls].map(async src=>{
        const img=new Image()
        img.src=src;await img.decode()
        if(!img.naturalWidth)throw Error('Undecodable portrait')
      }))
      if(strokes.size>48)throw Error('Unbounded motion cache')
    })
    console.log('OK: unique field portraits, decoded sheets, 200 articulated portraits and motion cache')
    const wide=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2})
    wide.on('pageerror',err=>errors.push(err.message))
    await wide.goto(entry)
    await wide.waitForSelector('#launch',{state:'detached'})
    await wide.evaluate(()=>document.querySelector('#profiles [data-slot="1"]:is([data-choice=continue],[data-choice=free])').click())
    await wide.locator('#skipGuide').click()
    await wide.evaluate(()=>{
      s.seed=20261226;s.time=420;s.patches={};draw()
      const crab=actors.find(a=>a.p.bed==='ghost'&&a.kind==='burrow')
      const lip=crab?.node.querySelector('.sandBurrow')
      if(!lip)throw Error('Missing occupied sand burrow')
      flee(crab)
      for(const state of ['hide','peek']){
        updateAnimal(crab,crab.duration+1)
        if(crab.mode!==state||crab.runner.hidden!==(state==='hide'))throw Error('Unexpected crab state '+crab.mode)
        if(!lip.isConnected||!lip.getClientRects().length||lip!==crab.node.querySelector('.sandBurrow'))throw Error('Burrow disappeared')
      }
    })
    console.log('OK: sand burrow stays in place as its crab retreats and reappears')
    const supported=await wide.evaluate(()=>{
      const gl=document.createElement('canvas').getContext('webgl2')
      return !!(gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))
    })
    if(await wide.evaluate(()=>document.documentElement.hasAttribute('data-hd'))){
      await wide.evaluate(()=>{s.site=2;s.time=420;draw()})
      assert.deepEqual(await wide.evaluate(async()=>{
        const img=new Image()
        img.src=getComputedStyle(el('land')).backgroundImage.slice(5,-2)
        await img.decode()
        return [img.naturalWidth,img.naturalHeight,el('land').childElementCount]
      }),[2244,2804,0])
      console.log('OK: phone package keeps baked 2x scenery on wide screens')
    }else if(supported){
      const ready=async n=>wide.waitForFunction(n=>{
        const c=el('land').querySelector('canvas')
        return c&&!c.hidden&&c.dataset.coast.startsWith(n+'/')&&c.width===2244&&c.height===2804
      },n,{timeout:8000})
      await wide.evaluate(()=>{s.site=2;s.time=420;draw()})
      await ready('2/0')
      await wide.evaluate(()=>{advance(s,300);draw()})
      await ready('2/2')
      assert.equal(await wide.evaluate(()=>{
        const c=el('land').firstChild
        draw();aimCamera(190,420)
        return c===el('land').firstChild&&!c.hidden&&el('land').childElementCount===1
      }),true)
      await wide.setViewportSize({width:720,height:450})
      await wide.locator('#land canvas').waitFor({state:'hidden'})
      console.log('OK: desktop 2x scenery, tide change, reuse, and compact fallback')
    }
    await wide.close()
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
