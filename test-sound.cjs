// Check actual MP3 decoding, playback and release of old loops in isolated Chrome.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const assert=require('node:assert/strict')
async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
    const errors=[],labelsBySegment={}
    page.setDefaultTimeout(6000)
    page.on('pageerror',e=>errors.push(e.message))
    for(const file of fs.readdirSync(__dirname+'/sound').filter(f=>f.endsWith('.js'))){
      const data=fs.readFileSync(__dirname+'/sound/'+file,'utf8').split("'")[1]
      const bytes=data.slice(12000,12064)
      assert.ok(!labelsBySegment[bytes],'Duplicate MP3 segment in test fixture')
      labelsBySegment[bytes]=file.slice(0,-3)
    }
    await page.addInitScript(labelsBySegment=>{
      const proto=AudioContext.prototype,decode=proto.decodeAudioData
      const start=AudioBufferSourceNode.prototype.start
      const labels=new WeakMap()
      window.loops=new Map()
      window.plays=[]
      proto.decodeAudioData=async function(data){
        window.deviceContext=this
        const name=labelsBySegment[btoa(String.fromCharCode(...new Uint8Array(data,9000,48)))],buffer=await decode.call(this,data)
        if(buffer.duration<15||!buffer.getChannelData(0).some(x=>Math.abs(x)>.04))throw Error('Empty loop '+name)
        if(name===window.hold)await new Promise(resolve=>window.unblock=resolve)
        labels.set(buffer,name)
        return buffer
      }
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.loop){
          const name=labels.get(this.buffer)
          loops.set(this,name);plays.push(name)
          this.addEventListener('ended',()=>loops.delete(this))
        }
        return start.apply(this,args)
      }
    },labelsBySegment)
    await page.goto(pathToFileURL(process.argv[2]||__dirname+'/index.html').href)
    await page.locator('#launch').waitFor({state:'detached'})
    await page.evaluate(()=>document.querySelector('#profiles [data-slot="1"]:is([data-choice=continue],[data-choice=free])').click())
    assert.deepEqual(await page.evaluate(()=>plays),[])
    await page.locator('#skipGuide').tap()
    const expect=async (...names)=>{
      try{await page.waitForFunction(names=>[...loops.values()].sort().join(',')===names.join(','),names.sort())}
      catch{throw Error('Expected '+names+' heard '+await page.evaluate(()=>[...loops.values()]))}
    }
    const visit=site=>page.evaluate(site=>{s.site=site;s.lv[5]=3;s.air=airSupply(s);draw()},site)
    const tap=cmd=>page.locator('[data-act="'+cmd+'"]:visible').first().tap()
    await expect('beach','surf')
    await tap('bag');await tap('close')
    assert.equal(await page.evaluate(()=>plays.length),2)
    await visit(1);await expect('rock','surf')
    await visit(2);await expect('grove','creek')
    for(const [n,name] of ['reef','deep','kelp','lava'].entries()){
      await visit(n+3);await expect(name,'water')
    }
    assert.equal(await page.evaluate(()=>plays.filter(n=>n==='water').length),1)
    await tap('market');await expect('market')
    await tap('close');await expect('lava','water')
    await tap('home');await expect('home')
    await page.evaluate(()=>{s.visits=[0,3,6]})
    await page.locator('#homeBar [data-act="jukebox"]').tap()
    assert.ok(await page.locator('[data-act="listen:1"]').isDisabled())
    await tap('listen:3');await expect('reef')
    await tap('close');await expect('reef')
    await page.locator('#homeBar [data-act="jukebox"]').tap()
    await tap('listen:-1');await expect('home')
    await tap('close')
    await page.evaluate(()=>command('museum'));await expect('museum')
    await tap('close');await expect('home')
    await tap('leave');await expect('lava','water')
    await page.evaluate(()=>{s.air=0;draw()})
    await expect('beach','surf')
    console.log('OK: 10 location scores, 3 ambience loops, indoor return and air exhaustion')
    await tap('help');await tap('music');await expect('surf')
    await tap('ambience');await expect()
    assert.equal(await page.evaluate(()=>{const data=JSON.parse(localStorage.getItem(cacheKey));return data.music===false&&data.ambience===false}),true)
    await tap('music');await tap('ambience');await tap('close')
    await expect('beach','surf')
    await tap('sound')
    await page.waitForFunction(()=>deviceContext.state==='suspended')
    await visit(4);await tap('sound')
    await expect('deep','water')
    await page.evaluate(()=>{window.hold='surf';plays.length=0})
    await visit(0);await page.waitForFunction(()=>window.unblock!==undefined)
    await visit(3);await page.evaluate(()=>window.unblock())
    await expect('reef','water')
    assert.equal(await page.evaluate(()=>plays.includes('surf')),false)
    assert.deepEqual(errors,[])
    console.log('OK: separate preferences, master mute, no late surf after diving')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
