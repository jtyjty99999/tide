// Run with Node, Playwright and local Chrome. Isolated synthetic save, no network.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
async function profile(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    console.log('Chrome',browser.version())
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
    const cdp=await page.context().newCDPSession(page)
    await cdp.send('Performance.enable')
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      let seed=80421
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      window.metrics={}
      for(const method of ['fillRect','clearRect','drawImage']){
        const proto=CanvasRenderingContext2D.prototype,orig=proto[method]
        proto[method]=function(...args){
          const key=(this.canvas.id||'other')+method
          metrics[key]=(metrics[key]||0)+1
          if(method==='clearRect'&&this.canvas.id==='sea')metrics.area=(metrics.area||0)+args[2]*args[3]
          return orig.apply(this,args)
        }
      }
      const encode=HTMLCanvasElement.prototype.toDataURL
      HTMLCanvasElement.prototype.toDataURL=function(...args){
        metrics.encoded=(metrics.encoded||0)+1
        return encode.apply(this,args)
      }
    })
    await page.goto(pathToFileURL(process.argv[2]||'index.html').href)
    await page.waitForSelector('#launch',{state:'detached'})
    await page.evaluate(()=>document.querySelector('#profiles [data-slot="1"]:is([data-choice=continue],[data-choice=free])').click())
    await page.locator('#skipGuide').tap()
    await page.evaluate(()=>{
      s.seed=20261226;s.lv.fill(3);s.gold=10000;s.sound=false;s.patches={}
      window.switchSite=(i,time=420)=>{
        menu='';s.site=i;s.air=airSupply(s,i);s.time=time
        px=landing(i).x;py=landing(i).y
        draw()
      }
    })
    const cpu=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
    async function sample(label,prep){
      await page.evaluate(prep)
      await page.waitForTimeout(450)
      await page.evaluate(()=>{window.metrics={}})
      const b=await cpu()
      await page.waitForTimeout(2000)
      const e=await cpu()
      const data=await page.evaluate(()=>({
        terrainCanvases:document.querySelectorAll('#land canvas,#tideland').length,
        anim:document.getAnimations().filter(a=>a.playState==='running').length,...metrics
      }))
      const delta=k=>Math.round(1000*(e[k]-b[k]))
      console.log(label,JSON.stringify({ms:delta('Timestamp'),task:delta('TaskDuration'),script:delta('ScriptDuration'),layouts:e.LayoutCount-b.LayoutCount,...data}))
    }
    await sample('shore',()=>switchSite(0))
    await sample('flood',()=>{s.patches={};switchSite(0,600)})
    await sample('reef',()=>switchSite(3))
    await sample('menu',()=>command('map'))
    await sample('museum',()=>{
      marineLife.forEach(a=>{s.found[a.id]=s.donations[a.id]=1})
      command('hall:3')
    })
    await page.evaluate(()=>{closeMenu();s.patches={};switchSite(1)})
    console.log('maps',await page.evaluate(()=>{
      const stats=[]
      const run=(name,fn)=>{
        const begin=performance.now()
        fn()
        void el('spots').offsetHeight
        stats.push([name,Math.round((performance.now()-begin)*10)/10])
      }
      for(const i of [3,2,6,1,3,2,6,1])run(i,()=>switchSite(i))
      const before=new Set(el('spots').children)
      run('repeat x10',()=>{for(let i=0;i<10;i++)draw()})
      stats.push(['retained',Array.from(before).filter(n=>n.isConnected).length,before.size])
      for(const id of [1,3,6]){switchSite(id);run('tide '+id,()=>{advance(s,180);draw()})}
      return JSON.stringify(stats)
    }))
    if(process.env.SHOTS){
      await page.evaluate(()=>{
        s.patches={};switchSite(1)
        const p=patch(s).find(p=>p.id===21)
        p.opened=true
        draw();aimCamera(view.width*p.x/100-195,view.height*p.y/100-422)
      })
      await page.waitForTimeout(350)
      await page.screenshot({path:process.env.SHOTS+'/whelk.jpg',quality:95,scale:'css'})
    }
    if(errors.length)throw Error(errors.slice(0,2).join(', '))
  }finally{await browser.close()}
}
profile().catch(err=>{console.error(err);process.exitCode=1})
