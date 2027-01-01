// Run against index.html and the packed phone game. Pass --proof to
// export original / motion pairs at field scale and at inspection scale.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const file=process.argv[2]||'index.html'
const proof=process.argv.includes('--proof')
const out=path.join(__dirname,'分享','生物动作校对')
async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Cannot animate'))errors.push(m.text())})
    await page.goto(pathToFileURL(path.resolve(file)).href)
    await page.locator('#launch').waitFor({state:'detached'})
    await page.locator('[data-slot="1"][data-choice=free]').tap()
    await page.locator('#skipGuide').tap()
    await page.waitForFunction(()=>document.querySelector('.runner .animated .fins'))
    const all=await page.evaluate(async()=>{
      command('map')
      const list=marineLife.map(a=>a.id)
      for(const id of list)await marineMotion.load(id)
      return list
    })
    assert.equal(all.length,200)
    const records=await page.evaluate(ids=>{
      const {size,source,phases}=marineMotion
      const c=document.createElement('canvas')
      c.width=c.height=size
      const g=c.getContext('2d',{willReadFrequently:true})
      function metrics(){
        const rgba=g.getImageData(0,0,size,size).data
        let area=0,edge=0,hash=0
        for(let y=0;y<size;y++)for(let x=0;x<size;x++){
          const j=(y*size+x)*4,alpha=rgba[j+3]
          area+=alpha
          if(x===0||y===0||x===size-1||y===size-1)edge+=alpha
          hash=Math.imul(hash^alpha^rgba[j]<<8,16777619)
        }
        return {area,edge,hash}
      }
      return ids.map(id=>{
        const img=source(id)
        if(!img)throw Error('Portrait not loaded '+id)
        g.clearRect(0,0,size,size)
        g.drawImage(img,8,8)
        const orig=metrics()
        const hashes=new Set()
        let min=1,max=1,edge=0,overlap=0
        for(const mode of ['idle','move','dash'])for(let i=0;i<phases;i++){
          if(!strokePose(c,id,(i+.01)/phases,mode))throw Error('Frame missing '+id)
          const m=metrics()
          min=Math.min(min,m.area/orig.area)
          max=Math.max(max,m.area/orig.area)
          edge=Math.max(edge,m.edge/255)
          hashes.add(m.hash)
          if(!i&&mode==='move'){
            g.save();g.globalCompositeOperation='destination-in'
            g.drawImage(img,8,8);g.restore()
            overlap=metrics().area/orig.area
          }
        }
        return {id,min,max,overlap,edge,poses:hashes.size}
      })
    },all)
    const issues=records.filter(r=>r.min<.82||r.max>1.22||r.overlap<.77||r.edge>0||r.poses<8)
    if(issues.length)console.log('Review',issues.map(r=>[r.id,...[r.min,r.max,r.overlap,r.edge].map(k=>+k.toFixed(2)),r.poses]))
    if(proof){
      fs.mkdirSync(out,{recursive:true})
      for(const group of ['蟹类','虾类','鱼类','贝类'])for(const z of [1,3]){
        const data=await page.evaluate(({group,z})=>{
          const list=marineLife.filter(a=>a.group===group)
          const board=document.createElement('canvas'),c=document.createElement('canvas')
          c.width=c.height=marineMotion.size
          const d=48*z,w=4*d,h=d+22,n=z===1?5:3
          board.width=w*n;board.height=h*Math.ceil(list.length/n)
          const g=board.getContext('2d')
          g.font='14px "Hiragino Sans GB"'
          list.forEach((a,i)=>{
            const x=i%n*w,y=Math.floor(i/n)*h
            g.fillStyle=(i%2)?'#93c8d3':'#ffe7c6';g.fillRect(x,y,w,h)
            g.fillStyle='#152e32';g.fillText(a.id+' '+a.name,x+6,y+h-5)
            const p=d/18
            g.drawImage(marineMotion.source(a.id),x+p,y+p,d-2*p,d-2*p)
            for(let k=1;k<4;k++){
              strokePose(c,a.id,[0,.23,.55,.79][k],k===2?'idle':'move')
              g.drawImage(c,x+k*d,y,d,d)
            }
          })
          return board.toDataURL('image/png').split(',')[1]
        },{group,z})
        fs.writeFileSync(path.join(out,group+'-'+z+'.png'),Buffer.from(data,'base64'))
      }
    }
    const stats=await page.evaluate(()=>{
      const {draw,size,frames,rigs}=marineMotion
      const c=document.createElement('canvas')
      c.width=c.height=size
      draw(c,12,.25);const first=c.pose
      draw(c,13,.25);const second=c.pose
      return {frames:frames.size,rigs:rigs.size,different:first!==second}
    })
    assert.ok(stats.different&&stats.frames<=240&&stats.rigs<=48)
    await page.emulateMedia({reducedMotion:'reduce'})
    assert.ok(await page.evaluate(()=>marineLife.every(a=>!livingArt(a.id,48).includes('canvas'))))
    assert.deepEqual(errors,[])
    assert.equal(issues.length,0)
    console.log('OK: 200 original portraits, 12000 poses, no clipping, cache limits and reduced motion')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
