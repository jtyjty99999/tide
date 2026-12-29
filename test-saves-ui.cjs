// File transfer tests never use the player's browser profile.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs/promises')
const assert=require('node:assert/strict')
const entry=pathToFileURL(process.argv[2]||__dirname+'/index.html').href
async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(8000)
    await p.goto(entry)
    await p.locator('#launch').waitFor({state:'detached'})
    const backup=await p.evaluate(()=>{
      const one=fresh(),two=fresh()
      one.version=9;delete one.story;delete one.mode
      one.time=1440+500
      one.plans=[{date:2,type:'town',note:'"今天" <去看看>'}]
      beginStory(two);two.story.chapter=3;two.site=2;two.gold=520
      return {'tidal-journal-1':JSON.stringify(one),'tidal-journal-2':JSON.stringify(two),'tidal-journal-3':null}
    })
    const pick=async data=>{
      const chooser=p.waitForEvent('filechooser')
      await p.locator('#importSaves').tap()
      await (await chooser).setFiles({name:'存档.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
    }
    const read=()=>p.evaluate(()=>slotNumbers.map(i=>localStorage.getItem(slotKey(i))))
    const status=p.locator('#saveStatus'),ok=p.locator('#confirmImport'),cancel=p.locator('#profiles [data-choice=back]')
    const options=p.locator('#profiles select')
    await p.locator('#exportSaves').tap()
    assert.match(await status.textContent(),/还没有存档/)
    for(const data of [{}, {'tidal-journal-1':'broken'},{'tidal-journal-1':{...JSON.parse(backup['tidal-journal-1']),version:99}}]){
      await pick(data)
      await p.getByText(/无法读取备份/).waitFor()
      assert.deepEqual(await read(),[null,null,null])
    }
    await pick(backup)
    await ok.waitFor()
    await options.last().selectOption('1')
    assert.ok(await ok.isDisabled())
    await cancel.tap()
    assert.deepEqual(await read(),[null,null,null])
    // An external save arriving between preview and confirmation must survive.
    await pick(backup)
    await ok.waitFor()
    await p.evaluate(()=>localStorage.setItem(slotKey(2),'other window'))
    await ok.tap()
    assert.deepEqual(await read(),[null,'other window',null])
    await pick(backup)
    await ok.waitFor()
    assert.deepEqual(await options.evaluateAll(nodes=>nodes.map(el=>el.value)),['1','3'])
    await options.first().selectOption('0')
    await ok.tap()
    assert.deepEqual(await read(),[null,'other window',backup['tidal-journal-2']])
    await p.evaluate(()=>{localStorage.clear();openProfiles()})
    await pick(backup)
    await ok.waitFor()
    await p.evaluate(()=>{
      const set=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v){
        if(k===slotKey(2)){Storage.prototype.setItem=set;throw new DOMException('Full','QuotaExceededError')}
        set.call(this,k,v)
      }
    })
    await ok.tap()
    assert.deepEqual(await read(),[null,null,null])
    await pick(backup)
    await ok.tap()
    assert.deepEqual(await read(),Object.values(backup))
    await pick(backup)
    await ok.waitFor()
    assert.ok(await ok.isDisabled())
    await cancel.tap()
    const download=p.waitForEvent('download')
    await p.locator('#exportSaves').tap()
    const file=await download
    assert.match(file.suggestedFilename(),/\.json$/)
    const text=await fs.readFile(await file.path(),'utf8')
    assert.deepEqual(JSON.parse(text),backup)
    await p.evaluate(()=>{localStorage.clear();openProfiles()})
    await pick(JSON.parse(text))
    await ok.tap()
    await p.reload()
    await p.locator('[data-choice=continue][data-slot="2"]').waitFor()
    assert.deepEqual(await read(),Object.values(backup))
    assert.deepEqual(errors,[])
    console.log('OK: JSON backup, old and story saves, preview, slot selection, cancellation, validation, duplicate and rollback protection')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
