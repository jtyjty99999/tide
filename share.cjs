// Build one portable, offline copy from an explicit list of game files.
// No local browser data, application bundle, development notes or OS metadata.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
require('./pack-textures.cjs')
const version = require('./release.cjs')()
const out = path.join(__dirname, '分享')
fs.mkdirSync(out, { recursive: true })
const files = ['beach', 'items', 'species', 'habitats', 'coastal', 'tropics', 'terrain','cottage','aquariums','pacific','oceanlife','provisions']
const phone = process.argv.includes('--mobile')
const source = Object.fromEntries(files.map(name => [name, 'assets/'+name+'.png']))
for(const sheet of ['tideGift','treasures','shoreGirl','museum0','museum1','museum2','museum3','museum4','museum5','museum6','museum7','museum8','coast2','coast3','coast4','coast5','coast6','coast7','coast8','reunion','homecoming','summer1978','storyphotos','storybook','townfolk','weatherlife','gramophone','crabs','prawns','shells','cowries','inshore','lagoon','offshore','reefFish','details','sandcrab','rockShore','mangrove','mangroveFlood','forestFinds','tidalFinds','starReef','whaleBay','kelpForest','lavaCape','coralHall','sandSigns','mudDens','reefDens'])source[sheet]='assets/'+sheet+'.webp'
Object.assign(source,{shore:'mobile/assets/shore.png'})
// Embed only one resolution. The phone edition never needs a second GPU pass.
if(phone){
  const hd=require('./scripts/mobile-hd.cjs')
  hd.check()
  for(const name of hd.sources.keys())source[name]='mobile/hd/'+name+'.webp'
}
async function build(){
const images = {}
const codec=phone?require('sharp'):null
for(const [name,file] of Object.entries(source)){
  const buf=fs.readFileSync(path.join(__dirname,file))
  const bytes=phone&&!file.endsWith('.webp')?await codec(buf).webp({quality:90,alphaQuality:100,effort:5}).toBuffer():buf
  images[name]=bytes.toString('base64')
}
// Put the first paint before the image data. Decode in separate parser
// chunks so a slow connection can show progress between sprite sheets.
const embed = `<script>
const gameImages = {}
function unpackImage(name,source,progress,type){
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(source)
  else{
    const data=atob(source)
    bytes=new Uint8Array(data.length)
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
  }
  gameImages[name]=URL.createObjectURL(new Blob([bytes],{type}))
  document.documentElement.style.setProperty('--img-'+name,'url('+gameImages[name]+')')
  document.currentScript.remove()
  boot.progress(progress,'正在装载海图和图鉴')
}
</script>`+Object.entries(images).map(([name,data],i)=>
  `<script>unpackImage('${name}','${data}',${Math.round(2+73*(i+1)/Object.keys(images).length)},'image/${phone||source[name].endsWith('.webp')?'webp':'png'}')</script>`
).join('\n')
function cssAssets(src){
  return src.replace(/url\((?:mobile\/)?assets\/(\w+)\.(?:png|webp)\)/g, (_, name) => {
    if(!images[name])throw Error('Missing asset '+name)
    return 'var(--img-'+name+')'
  })
}
const tracks={}
for(const name of ['beach','rock','grove','reef','deep','kelp','lava','home','market','museum','surf','water','creek']){
  const match=read('sound/'+name+'.js').match(/^document\.currentScript\.mp3='([A-Za-z0-9+/=]+)'\s*$/)
  if(!match)throw Error('Invalid soundtrack '+name)
  tracks[name]=match[1]
}
const result = read('index.html')
  .replace('<html lang="zh-CN">',phone?'<html lang="zh-CN" data-hd>':'<html lang="zh-CN">')
  .replace(/<link rel="stylesheet" href="mobile-hd\.css"[^>]*>/,'')
  .replace('<!-- portable-sound -->',()=>'<script>const gameSound='+JSON.stringify(tracks)+'</script>')
  .replace('<!-- portable-images -->',()=>embed)
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>'+cssAssets(read('style.css'))+'</style>')
  .replace('<link rel="stylesheet" href="mobile/mobile.css">', () => '<style>'+cssAssets(read('mobile/mobile.css'))+'</style>')
  .replace(/<script src="(\w+\.js)"><\/script>/g, (_, file) => {
    if(!['quests.js','expeditions.js','story.js','weather.js','forecast.js','world.js','records.js','journal.js','graphics.js','coastLayers.js','scenery.js','motion.js','wildlife.js','camera.js','house.js','supplies.js','specimens.js','marineMotion.js','expansion.js','museum.js','soundscape.js','game.js'].includes(file))throw Error(file)
    const code = cssAssets(read(file)).replace(/'assets\/(\w+)\.(?:png|webp)'/g, (_, name) => 'gameImages.'+name)
    return '<script>\n'+code+'\n</script>\n'
  })
// Only external field-guide links may contain asset paths (e.g. /globalassets/).
if(/\bassets\/|\/Users\/|\/private\/|<script src=|stylesheet" href=/.test(result))throw Error('Unexpected local dependency')
if(phone){
  const file='潮间日记-手机试玩.html'
  fs.writeFileSync(path.join(out,file),result)
  fs.writeFileSync(path.join(__dirname,'mobile','Play.html'),result)
  console.log('Built '+file)
  return
}
fs.writeFileSync(path.join(out,'Play.html'), result)
const note = `《潮间日记》  ·  赶海物语  v${version}

把压缩包解压到自己的电脑，双击 Play.html，用新版 Chrome、Edge 或 Safari 打开。
如果聊天软件里只有预览，请先保存到本地。游戏本身无需联网，点开图鉴中的外部资料时才需要网络。

选择旅程
  选空存档进入故事模式，跟随爷爷的日记回到小镇。点「日记」看任务和照片。
  自由模式保留原有玩法，之后可在选档页接入故事。在海边点问号，选择「保存并切换」。

从月牙湾开始
  选沙铲，点击沙滩上的两个小孔。戴手套靠近沙蟹洞，停下等它探头再点。
  点左下角「自动赶海」也能收集。点右上角的时钟可以等潮、等天黑或等地笼收获。
  星标个体会自动保护。展开背包里的「查看个体」能取消保护。每日零点结算，点时钟可以回看。
  到访过的海域配乐可以在小屋音乐盒里重听。
  去市场卖货、买鱼叉和潜具，回小屋休息或收藏标本。点问号了解更多玩法、查看版本和更新记录。

进度保存在你使用的浏览器中。请固定使用同一浏览器和同一文件位置，避免使用隐私窗口。
浏览器限制本地存储或清理网站数据时，进度可能无法保留。

祝你满载而归！
`
const zip = execFileSync('python3',['-c',`
import sys, zipfile, io
data = io.BytesIO()
with zipfile.ZipFile(data, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    z.writestr("Play.html", open("Play.html","rb").read())
    z.writestr("玩法说明.txt", sys.stdin.buffer.read())
sys.stdout.buffer.write(data.getvalue())
`],{cwd:out,input:'\ufeff'+note.replaceAll('\n','\r\n'),maxBuffer:50*1024*1024})
fs.writeFileSync(path.join(out,'潮间日记-离线试玩.zip'),zip)
console.log('Built Play.html and 潮间日记-离线试玩.zip')
}
build().catch(err=>{console.error(err);process.exitCode=1})
