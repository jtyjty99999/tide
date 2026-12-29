// Build comparison sheets from the real inventory markup and asset URLs.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const path=require('node:path')
async function review(){
  const out=process.argv[3]||'分享/图鉴校对'
  fs.mkdirSync(out,{recursive:true})
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:1000,height:1750}})
    page.on('pageerror',error=>{throw error})
    await page.goto(pathToFileURL(process.argv[2]||'index.html').href)
    await page.waitForSelector('#launch',{state:'detached'})
    await page.evaluate(()=>document.querySelector('#profiles [data-slot="1"]:is([data-choice=continue],[data-choice=free])').click())
    await page.locator('#skipGuide').click()
    await page.evaluate(()=>{
      command('map')
      const tray=document.createElement('div')
      tray.id='proof'
      document.body.append(tray)
    })
    for(const group of ['宝螺','蟹类','虾类','贝类','鱼类','珍藏']){
      await page.evaluate(async group=>{
        const list=group==='宝螺'?[39,64,136,137,154,188].map(i=>species[i]):
          species.filter(a=>a.group===group)
        const cols=group==='宝螺'?3:group==='鱼类'?8:6
        const size=cols===8?88:108
        const tray=el('proof')
        tray.style.cssText='position:absolute;left:0;top:0;z-index:1111;background:#ffedcf;color:#542d21;padding:12px;display:grid;grid-template-columns:repeat('+cols+',1fr);width:'+(cols*(cols===8?120:155)+24)+'px;text-align:center;gap:2px;font-size:14px'
        tray.innerHTML=list.map(a=>'<div style="display:grid;justify-items:center;align-content:start;padding:6px 0;background:#fff7e5">'+animal(a.id,size)+'<div>'+a.name+'</div></div>').join('')
        const urls=new Set([...tray.querySelectorAll('.sprite')].map(node=>getComputedStyle(node).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)[1]))
        await Promise.all([...urls].map(async src=>{const img=new Image();img.src=src;await img.decode()}))
      },group)
      await page.locator('#proof').screenshot({path:path.join(out,group+'.png')})
    }
  }finally{await browser.close()}
}
review().catch(err=>{console.error(err);process.exitCode=1})
