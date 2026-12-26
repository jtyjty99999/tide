'use strict'
const el=id=>document.getElementById(id)
const sprite=(id,size=42,src='item')=>'<i aria-hidden="true" class="sprite '+src+'" style="width:'+size+'px;height:'+size+'px;background-position:'+(id%4)*100/3+'% '+Math.floor(id/4)*100/3+'%"></i>'
// Original pixel sprite for the pale, stalk-eyed sand crab.
function sandCrab(size){
  const grid=[
    '....##.......##....','...#wK#.....#Kw#...','....#o#######o#....',
    '.##.#ywwwwwwyy#.##.','#wy#yoyyyoyyyoy#yw#','#yy#yyoyyyyyoyy#yy#',
    '.#o#oyyyyyyyyyo#o#.','..##oywwwwwwwyo##..','.oo##ooooooooo##oo.',
    '#..oo#########oo..#','..#..oo.....oo..#..','.#..#.........#..#.']
  const palette={K:'#1e2031',w:'#fff6dc',y:'#f2c67a',o:'#bc713e','#':'#673c29'}
  return '<svg class="animal ghostArt" aria-hidden="true" viewBox="0 0 19 19" width="'+size+'" height="'+size+'" shape-rendering="crispEdges">'+grid.map((row,y)=>[...row].map((ch,x)=>ch==='.'?'':'<rect x="'+x+'" y="'+(y+3)+'" width="1" height="1" fill="'+palette[ch]+'"/>').join('')).join('')+'</svg>'
}
const animal=(id,size=48)=>id>=65?fieldAnimal(id,size):id>=49?sprite(id-49,size,'animal oceanlife'):id===48?sandCrab(size):sprite(id%16,size,'animal'+(id>=32?' tropics':id>=16?' coastal':''))
const pixel={
heart:['..###...###..','. #rrr#.#rrr#.','#rwwrr#rrrrr#','#rwrrrrrrrrr#','#rrrrrrrrrrr#','#rrrrrrrrrrd#','.#rrrrrrrrd#.','..#rrrrrrd#..','...#rrrrd#...','....#rrd#....','.....#d#.....','......#......'],
coin:['...######...','..#yyyyyo#..','.#ywyyyoyo#.','#ywyoooyyyo#','#yyyowoyyyo#','#yyyoyoyyyo#','#yyyoyoyyyo#','#oyyoyoyyyo#','#oyyoooyyyo#','.#oyyyyyyo#.','..#oooooo#..','...######...'],
sun:['......o......','..o...y...o..','...y.ooo.y...','....oyyyo....','...oywwyyo...','..oywwyyyyo..','oyoyyyyyyyoyo','..oyyyyyyyo..','...oyyyyyo...','....oyyyo....','...y.ooo.y...','..o...y...o..','......o......'],
moon:['....####....','..##yy#.....','.#ywy#......','#ywy#....y..','#yyy#...yyy.','#yyy#....y..','#yyy#......#','#yyyy#....#y#','.#yyyy####y#','.#oyyyyyyy#.', '..##oyyyy#..','....#####...'],
wave:['..bb....bb....','..bccb..bccb..','bbcccb bbcccb b','cc..bccc..bcc','.............','..bb....bb...','..bccb..bccb.','bbcccb bbcccb b','cc..bccc..bcc'],
pin:['...#####...','..#rrrrr#..','.#rwrrrrr#.','#rrrwwwrrr#','#rrwwwwwrr#','#rrwwwwwrd#','#rrrwwwrrd#','.#rrrrrrd#.','..#rrrrd#..','...#rrd#...','....#d#....','.....#.....'],
lock:['..#####..','.#wwwww#.','.#w###w#.','.#w#.#w#.','#########','#yyyyyyo#','#yyy#yyo#','#yyy#yyo#','#ooooooo#','#########'],
play:['ww.......','wwww.....','wwwwww...','wwwwwwww.','wwwwwwwww','wwwwwwww.','wwwwww...','wwww.....','ww.......'],
pause:Array(9).fill('www..www'),
sound:['....##.......','...#g#...#...','..#gg#....#..','##ggg#..#..#.','#gggg#...#.#.','#gggg#...#.#.','#gggg#...#.#.','##ggg#..#..#.','..#gg#....#..','...#g#...#...','....##.......'],
mute:['....##.......','...#g#.......','..#gg#..r...r','##ggg#...r.r.','#gggg#....r..','#gggg#...r.r.','##ggg#..r...r','..#gg#.......','...#g#.......','....##.......'],
next:['##...##....','###..###...','####.####..','##########.','###########','##########.','####.####..','###..###...','##...##....'],
down:['##########','.########.','..######..','...####...','....##....'],
close:['##.....##','###...###','.###.###.','..#####..','...###...','..#####..','.###.###.','###...###','##.....##'],
star:['.....w.....','.....w.....','....wyw....','....wyw....','..wwyyyww..','wwyyyyyyyww','..wwyyyww..','....wyw....','....wyw....','.....w.....','.....w.....']
}
function icon(name,size=20){
  const p=pixel[name],colors={'#':'#512e22',r:'#ff5044',d:'#b42632',y:'#ffdb3a',o:'#df811e',b:'#1479ba',c:'#45c7ed',w:'#fffdf1',g:'#996237'}
  let rect=''
  p.forEach((row,y)=>[...row.replaceAll(' ','')].forEach((c,x)=>{if(colors[c])rect+='<rect fill="'+colors[c]+'" x="'+x+'" y="'+y+'" width="1" height="1"/>'}))
  return '<svg aria-hidden="true" style="width:'+size+'px;height:'+size+'px" shape-rendering="crispEdges" viewBox="0 0 '+Math.max(...p.map(x=>x.length))+' '+p.length+'">'+rect+'</svg>'
}
const money=n=>'<span class="money">'+icon('coin',19)+n.toLocaleString()+'</span>'
function background(n){
  if(n>=5)return 'background-image:url(assets/pacific.png);background-size:202% 202%;background-position:'+(n===5?0:100)+'% 0%'
  return n?'background-image:url(assets/coasts.png);background-size:201% 201%;background-position:'+((n-1)%2*100)+'% '+(n>2?100:0)+'%':'background-image:url(assets/beach.png);background-size:100% 100%'
}
// Sprite index, field clue and the gesture used in the close-up.
const habitats={
  canopy:[4,'巨藻间的白斑','brush'],tangle:[4,'藻茎上的细足','find'],boulder:[5,'火山岩面','find'],
  crevice:[7,'岩隙中的黑影','bait'],basalt:[7,'熔岩石缝','bait'],bloom:[2,'珊瑚间的亮色','aim'],haven:[14,'清洁站','aim'],
  reefjaw:[5,'白色的下巴','aim'],leaf:[4,'藻叶里的褐斑','brush'],goldrock:[7,'岩洞中的黄斑','bait'],
  camouflage:[5,'岩面上的宽头','find'],redspine:[7,'岩檐下的红须','bait'],redshell:[5,'砖红色孔列','find'],
  goldfin:[2,'柠檬黄的背鳍','aim'],maskfish:[2,'游过的黑眼罩','aim'],wedge:[7,'岩旁的楔形斑','aim'],
  hula:[14,'清洁站的紫尾','aim'],longnose:[2,'枝间的长吻','aim'],lava:[7,'石缝里的触角','bait'],
  petals:[14,'花瓣状斑点','find'],porcelain:[7,'石下的白色细点','find'],
  table:[0,'桌珊瑚下的触角','bait'],anemone:[1,'海葵间的鱼影','aim'],
  tentacles:[1,'触手下的白带','find'],roost:[2,'枝间的蓝光','find'],
  branch:[2,'珊瑚枝间的小螯','find'],school:[2,'枝头的鱼群','aim'],
  fan:[3,'海扇边的条纹','aim'],station:[3,'清洁站的小鱼','aim'],
  clean:[14,'海绵上的白须','find'],boxer:[7,'洞顶的红白条纹','bait'],
  cowrie:[0,'珊瑚下的亮斑','find'],conch:[12,'草间的红色螺口','brush'],
  grotto:[7,'礁洞里的蓝点','bait'],cavern:[7,'洞中的大眼睛','bait'],
  moray:[7,'裂隙中的斑纹','bait'],wreck:[15,'船锚旁的鱼群','aim'],
  nightwreck:[15,'沉船里的红影','bait'],lion:[3,'海扇下的长棘','aim'],
  driftwood:[9,'木下的蟹脚','bait'],tidal:[6,'池边的深色螺壳','find'],
  rafts:[9,'浮木上的蚝壳','find'],mudflat:[13,'爬过泥滩的螺','find'],
  scrub:[12,'水草里的长须','brush'],shoalfish:[3,'海扇上方的黄影','aim'],
  sponge:[14,'海绵边的须尖','aim'],barbel:[13,'翻沙的长须','aim'],flat:[13,'会动的沙斑','find'],
  ledge:[5,'藤壶旁的螺尖','find'],whelk:[10,'蚝丛的橙色壳口','find'],
  abalone:[4,'藻下的一排小孔','brush'],pool:[6,'潮池里的黑影','aim'],
  kelp:[4,'摆动的海带','brush'],grass:[12,'浅草里的银光','brush'],
  run:[12,'草尖的透明长须','brush'],trail:[13,'弯曲的沙痕','track'],
  pencil:[11,'根间挥动的白螯','find'],log:[9,'朽木上的跳影','track'],
  hopper:[11,'泥面上的蓝点','track'],roots:[8,'支柱根下的暗洞','bait'],
  mud:[11,'泥里的尖塔','find'],oyster:[10,'层叠的蚝壳','find'],
  nursery:[8,'树根间的水泡','brush']
}
const clues={ghost:'沙蟹洞口',hole:'双呼吸孔',slit:'细长沙缝',rock:'翻开石头',shine:'沙中闪光',crab:'横行的蟹',mussel:'附着的贝',fish:'游动的鱼影',sand:'沙下的轮廓',shrimp:'水中气泡',shell:'露出的贝壳'}
for(const [key,[,label]] of Object.entries(habitats))clues[key]=label
const badge=a=>'<span class="rarity r'+a.rarity+'">'+rarityNames[a.rarity]+'</span>'
const bedNames={
  canopy:'分开巨藻',tangle:'检查藻茎',boulder:'查看岩面',crevice:'探查岩檐',basalt:'查看熔岩缝',bloom:'观察珊瑚丛',haven:'观察清洁站',
  rock:'翻动石块',ledge:'查看岩面',mussel:'检查礁缝',whelk:'查看蚝床',kelp:'拨开海带',pool:'观察潮池',
  hole:'挖沙孔',slit:'沿沙缝挖',shell:'查看碎贝',ghost:'观察洞口',trail:'循着沙痕',grass:'拨开水草',
  roots:'探查根部',pencil:'查看呼吸根',crab:'观察泥洞',log:'检查朽木',oyster:'查看蚝丛',
  table:'查看桌珊瑚下方',anemone:'观察海葵',branch:'查看枝杈',fan:'观察海扇',grotto:'探查礁洞',
  clean:'观察海绵',conch:'检查海草',flat:'检查沙底',barbel:'寻找翻沙痕',wreck:'查看沉船'
}
const terrain=(index,size)=>sprite(index,size,'terrain')
function bedArt(p){
  const k=p.bed,v=p.variant
  let art=''
  switch(k){
    case 'rock':art='<span class="stone">'+terrain(v%4,80)+'</span>';break
    case 'ledge':case 'mussel':art=terrain(4+v%4,83);break
    case 'grass':case 'conch':art=terrain(15,72);break
    case 'log':art=terrain(14,85);break
    case 'roots':art=terrain(13,98);break
    case 'crab':case 'ghost':art='<span class="den"></span>';break
    case 'hole':case 'slit':art='<span class="mound"><b></b><b></b></span>';break
    case 'shell':art=animal(17,26);break
    case 'flat':case 'barbel':art='<span class="silt"></span>';break
    case 'basalt':art=sprite(v%3===0?5:7,72,'habitat');break
    case 'bloom':art=sprite([0,2,3,2][v%4],72,'habitat');break
    case 'haven':art=sprite(v%3===0?1:14,72,'habitat');break
    case 'shine':case 'ripple':return ''
    default:art=sprite(habitats[k][0],k==='trail'?67:72,'habitat')
  }
  return '<span class="substrate">'+art+'</span>'
}
function signArt(p){
  const ground=bedArt(p)
  if(p.sign==='shine')return animal(p.id,31)+icon('star',19)+icon('star',11)
  if(['hole','slit','trail'].includes(p.sign)&&!p.opened)return ground+'<i class="jet"></i>'
  if(p.sign==='mussel')return ground+'<span class="peek">'+animal(p.id,27)+animal(p.id,22)+'</span>'
  return ground+'<span class="peek '+(p.opened?'exposed':'')+'">'+animal(p.id,p.opened?46:22)+'</span>'
}
// Deposit rubble, low coral, wrack and fine fragments in the gaps between
// compatible beds. The layer is keyed to the coast, never to occupied sites.
function paintCoast(){
  const layer=el('seabed'),seed=landscapeSeed(s)
  if(layer.dataset.seed===String(seed))return
  const rand=randomStream(seed+8147),rows=patch(s),n=s.site
  if(n===6){
    // The volcanic shelves and their colonies share one cached canvas.
    layer.replaceChildren()
    layer.dataset.seed=seed
    return
  }
  const parts=[]
  function add(x,y,size,id,alpha=1){
    const transform='scaleX('+(rand()<.5?-1:1)+') rotate('+(rand()*26-13)+'deg)'
    parts.push([y,`<i class="deposit" style="left:${x}%;top:${y}%;--size:${size};opacity:${alpha};transform:${transform}">${terrain(id,60)}</i>`])
  }
  const palette=n===5?[4,5,15,15,15]:n===1?[4,5,6,7]:n===3?[8,9,10,11]:n===4?[12,12,4,5]:n===2?[13,14,15]:[15,15,15]
  const pick=()=>palette[Math.floor(rand()*palette.length)]
  const solid=rows.filter(p=>!['ripple','shine','hole','slit','shell','trail','ghost','crab','flat','barbel'].includes(p.bed))
  for(const p of rows){
    const {x,y}=p,hard=solid.includes(p)
    const damp=n>=3||y+x*.76<67
    const tone=damp?'marine':n===2?'muddy':'pebbly'
    if(hard||n>=3)parts.push([y-12,`<span class="shelf-shadow ${tone}" style="left:${x}%;top:${y}%"></span>`])
    if(hard){
      const others=solid.filter(q=>q!==p).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))
      for(const q of others.slice(0,n===1||n===3?2:1)){
        if(q.y<y||Math.hypot(q.x-x,q.y-y)>10)continue
        const t=.37+rand()*.28
        add(x+(q.x-x)*t,y+(q.y-y)*t-1,1.02+rand()*.64,pick(),.91)
      }
      if(n===1||n>=3)add(x+rand()*3-1.5,y-.7-rand()*1.2,.87+rand()*.71,pick(),.9)
      if(n===2&&p.bed==='roots')add(x-2,y-1.7,1.7,13)
    }
    for(let j=0;j<(hard?6:3);j++){
      const theta=rand()*Math.PI*2,r=.9+rand()*2.9
      const xx=x+Math.cos(theta)*r,yy=y+Math.sin(theta)*r*.72
      if(hard&&j<3)add(xx,yy,.18+rand()*.47,j===1?pick():Math.floor(rand()*4),.86)
      else parts.push([yy,`<i class="grit ${tone}" style="left:${xx}%;top:${yy}%;scale:${.55+rand()*1.2}"></i>`])
    }
  }
  // Continue the formations beyond the playable area, with open channels.
  for(let j=0;j<4;j++){
    const x=j%2?92:6,y=(j<2?20:86)+rand()*6
    if(n===0)continue
    for(let i=0;i<6;i++)add(x+rand()*17-8,y+rand()*13-7,.8+rand()*1.7,pick(),.88)
  }
  layer.innerHTML=parts.sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join('')
  layer.dataset.seed=seed
}
// Join neighbouring outcrops, leaving gaps between the banks. Use the bed
// positions only, so finding a lobster never changes the rock beneath it.
function lavaRidges(rows,seed){
  const rand=randomStream(seed+253),ridges=[]
  const beds=rows.filter(p=>p.bed!=='shine')
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const joined=new Set()
  for(const [i,p] of beds.entries()){
    ridges.push({x:p.x,y:p.y,r:4+rand()*2,coral:p.bed!=='basalt'})
    const near=beds.filter(q=>q!==p&&distance(p,q)<11).sort((a,b)=>distance(p,a)-distance(p,b))
    for(const q of near.slice(0,2)){
      const j=beds.indexOf(q),key=Math.min(i,j)+'-'+Math.max(i,j)
      if(joined.has(key))continue
      joined.add(key)
      const bend=rand()*.42-.21,dx=q.x-p.x,dy=q.y-p.y
      const steps=Math.ceil(distance(p,q)/2.4)
      for(let k=1;k<steps;k++){
        const t=k/steps,offset=Math.sin(t*Math.PI)*bend
        ridges.push({x:p.x+dx*t-dy*offset,y:p.y+dy*t+dx*offset,
          r:2.4+rand()*2,coral:rand()<(p.bed==='basalt'?.24:.68)})
      }
    }
  }
  // Broad shelves at the map edges taper into rock fingers facing the lagoon.
  for(const side of [0,1,2,3]){
    for(let j=0;j<4;j++){
      const centre=(j+rand())*25,length=6+rand()*10
      for(let k=0;k<length;k++){
        const u=centre+k*.97,v=k*.83+Math.sin(k*.73)*1.5
        ridges.push({x:[u,100-v,100-u,v][side],y:[v,u,100-v,100-u][side],
          r:(1-k/length)*6+1.6,coral:rand()<.4})
      }
    }
  }
  return ridges
}
let reefSheet
function paintLavaReef(ctx,rows,seed){
  if(!reefSheet){
    reefSheet=new Image()
    reefSheet.src='assets/terrain.png'
  }
  const {width:w,height:h}=ctx.canvas
  const ridges=lavaRidges(rows,seed),rand=randomStream(seed+591)
  // A blue drop-off at the edge of each shelf gives way to pale sand.
  const shade=ctx.createLinearGradient(0,0,w*.52,h)
  shade.addColorStop(0,'#072856a8')
  shade.addColorStop(.42,'#00a8a965')
  shade.addColorStop(.62,'#28d9ad35')
  shade.addColorStop(1,'#12266d8f')
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  const stone=[],garden=[]
  const unit=Math.sqrt(w*h)/100
  for(const {x,y,r,coral} of ridges){
    const X=x*w/100,Y=y*h/100,R=r*unit
    const shadow=ctx.createRadialGradient(X,Y,0,X,Y,R*1.7)
    shadow.addColorStop(0,'#071939ef')
    shadow.addColorStop(.42,'#0a3760a1')
    shadow.addColorStop(.8,'#006c902b')
    shadow.addColorStop(1,'#06889200')
    ctx.fillStyle=shadow;ctx.fillRect(X-2*R,Y-2*R,R*4,R*4)
    // Broken basalt ledges share a dark foot, then smaller debris and fans.
    const add=(layer,id,x,y,size)=>layer.push({id,x,y,size,flip:rand()<.5?-1:1,angle:(rand()-.5)*.45})
    add(stone,4+Math.floor(rand()*4),X,Y+R*.22,R*(1.62+rand()*.55))
    for(let i=0;i<4;i++){
      const a=rand()*Math.PI*2,d=R*(.5+rand()*.7)
      add(stone,Math.floor(rand()*4),X+d*Math.cos(a),Y+d*Math.sin(a)*.78,R*(.15+rand()*.56))
    }
    if(coral){
      const id=8+Math.floor(rand()*4)
      add(garden,id,X-R*.17,Y-R*.21,R*(1.28+rand()*.56))
      add(garden,8+(id+1)%4,X+R*.37,Y+R*.08,R*(.55+rand()*.58))
    }else if(rand()<.65)add(garden,12,X,Y-R*.12,R*(.65+rand()*.49))
  }
  function drawShelves(){
    if(ctx.canvas.dataset.seed!==String(seed)||ctx.canvas.width!==w||ctx.canvas.height!==h)return
    const tw=reefSheet.naturalWidth/4,th=reefSheet.naturalHeight/4
    ctx.save()
    ctx.imageSmoothingEnabled=false
    for(const layer of [stone,garden]){
      for(const {id,x,y,size,flip,angle} of layer.sort((a,b)=>a.y-b.y)){
        ctx.setTransform(flip,0,0,1,x,y)
        ctx.rotate(angle)
        ctx.drawImage(reefSheet,id%4*tw,Math.floor(id/4)*th,tw,th,-size/2,-size/2,size,size)
      }
      ctx.resetTransform()
      ctx.globalCompositeOperation='source-atop'
      ctx.fillStyle=layer===stone?'#08194655':'#007daa25'
      ctx.fillRect(0,0,w,h)
      ctx.globalCompositeOperation='source-over'
    }
    // Sunlit bands break up the darker rock faces and the sand between them.
    ctx.globalCompositeOperation='screen'
    const light=ctx.createLinearGradient(0,0,w,w*.38)
    for(let i=0;i<=40;i++)light.addColorStop(i/40,i%8===4?'#8cfff434':i%8===5?'#94faff1a':'#38d8f300')
    ctx.fillStyle=light;ctx.fillRect(0,0,w,h)
    ctx.restore()
  }
  if(reefSheet.naturalWidth)drawShelves()
  else reefSheet.onload=drawShelves
}

// The two beach paintings have different shore contours. Profiles include
// the wet sand at the edge of the foam, sampled every 5% of map width.
const beachEdges=[
  [74,68,61,56,51,45,42,38,36,33,28,24,19,16,14,11,8,6,4,2,0],
  [76,69,61,55,51,48,44,40,36,33,32,28,25,22,21,19,16,14,13,11,9]
]
const portraitShore=()=>matchMedia('(orientation:portrait) and (max-width:1024px)').matches
function waterline(site,level,x,portrait){
  let edge
  if(site===0){
    const samples=beachEdges[portrait?1:0],u=Math.max(0,Math.min(20,x*20))
    const i=Math.min(19,Math.floor(u))
    edge=(samples[i]+(samples[i+1]-samples[i])*(u-i))*.01
  }else{
    edge=.703-.76*x+.014*Math.sin(26*x)+.009*Math.sin(71*x)
    edge+=.084*Math.exp(-(((x-.43)/.155)**2))
    if(site===2)edge+=.032*Math.sin(14*x)+.017*Math.cos(38*x)
  }
  return level===0?edge:Math.max(edge,[0,1,1.13,.78][level]-.79*x)
}
function swell(x,t){
  return Math.sin(t+10*x)*5+Math.cos(t*1.5+36*x)*3
}
function immersion(edge,y){
  // Shallow along the swash, knee deep a few strides on, capped below the chin.
  return 44*(1-Math.exp(-Math.max(0,edge-y)*6.8))
}
// Build a continuous, low-resolution tidal flat. Vegetation and boulders
// are separate world-sized sprites, not enlarged parts of the ground.
function paintTideland(){
  const n=s.site
  if(n!==1&&n!==2&&n!==6)return
  const cv=el('tideland'),seed=landscapeSeed(s),mud=n===2
  const scale=n===6?Math.max(1.5,view.width/1800,view.height/1800):3
  const w=Math.round(view.width/scale),h=Math.round(view.height/scale)
  if(cv.width===w&&cv.height===h&&cv.dataset.seed===String(seed))return
  cv.width=w;cv.height=h;cv.dataset.seed=seed
  const ctx=cv.getContext('2d'),rand=randomStream(seed+38)
  if(n===6)return paintLavaReef(ctx,patch(s),seed)
  const grid=Float32Array.from({length:65536},rand)
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),k=((j&255)<<8)+(i&255)
    const a=x-i,b=y-j
    return (grid[k]*(1-a)+grid[(k+1)&65535]*a)*(1-b)+
      (grid[(k+256)&65535]*(1-a)+grid[(k+257)&65535]*a)*b
  }
  const water=mud?['#175967','#176e77','#207f83','#2c9895','#47af9c','#73c7ab','#98d2b4','#b2dabd']:
    ['#094b75','#05638b','#057fa5','#0698b0','#14afc2','#38c5c4','#63d2cb','#95e5d4']
  const ground=mud?['#745041','#92634c','#a87859','#bc8961','#c9966c','#d3a67a','#d9b287']:
    ['#765948','#956e55','#a98261','#b9946e','#cfa378','#dfb688','#e6c496']
  const pixels=ctx.createImageData(w,h),rgba=pixels.data
  const colors=water.concat(ground,['#d7f6dc','#fff9df']).map(hex=>parseInt(hex.slice(1),16))
  for(let x=0;x<w;x++){
    const edge=waterline(n,0,x/w,false)*h
    for(let y=0;y<h;y++){
      const broad=noise(x*.027,y*.042),fine=noise(x*.14,y*.31)
      const ripple=noise(x*.062,y*.47)
      const d=(edge-y)+3*(fine-.5)+5*(broad-.5)
      let index
      if(d>=0){
        index=Math.min(7,Math.max(0,Math.floor(6.5-6*Math.min(1,d/(h*.24))+(broad-.5)*3+(ripple-.5)*2+rand()*.42)))
        if(d<1.3||d<4&&fine>.65||ripple>.9&&d<24)index=fine>.52?16:15
      }else{
        const grit=(fine-.5)*1.65+(ripple-.5)*1.15+rand()*.47
        index=8+Math.min(6,Math.max(0,Math.floor(2.6+broad*2.1-2.3*Math.exp(d/19)+grit)))
        if(mud&&broad+.10*(fine-.5)<.16&&d>-h*.19)index=5+Math.round(fine*2)
      }
      const rgb=colors[index],o=(y*w+x)*4
      rgba[o]=rgb>>16;rgba[o+1]=(rgb>>8)&255;rgba[o+2]=rgb&255;rgba[o+3]=255
    }
  }
  ctx.putImageData(pixels,0,0)
  for(let i=0;i<w*h/70;i++){
    const x=Math.floor(rand()*w),y=Math.floor(rand()*h)
    const water=y<waterline(n,0,x/w,false)*h
    const size=water?1+Math.floor(rand()*6):1+Math.floor(rand()*2)
    ctx.fillStyle=water?'#075b783b':'#653e303b'
    ctx.fillRect(x,y,size,1)
    ctx.fillStyle=water?'#d5fff553':'#fff4c153'
    ctx.fillRect(x,y+1,size,1)
  }
}
let tracks=[]
function surf(){
  const canvas=el('sea'),ctx=canvas.getContext('2d')
  const sparkles=Array.from({length:160},()=>[Math.random(),Math.random(),Math.random()*6.28])
  let last=0
  function frame(now){
    requestAnimationFrame(frame)
    // The clock is paused during the guide, but waiting can change the tide.
    if(now-last<65||(menu&&menu!=='guide'))return
    last=now
    const w=Math.round(canvas.clientWidth/2),h=Math.round(canvas.clientHeight/2)
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
    ctx.clearRect(0,0,w,h)
    const t=now/1000,under=s.site>=3,level=phase(s.time)
    const portrait=portraitShore()
    const line=x=>h*waterline(s.site,level,x,portrait)+swell(x,t)
    if(!under&&level!==0){
      const wash=ctx.createLinearGradient(0,0,w*.54,h*.68)
      wash.addColorStop(0,'#016cba22')
      wash.addColorStop(.72,'#00ace896')
      wash.addColorStop(1,'#1bcccbba')
      ctx.fillStyle=wash
      for(let x=0;x<w;x+=2){
        const edge=Math.round(line(x/w))
        ctx.fillRect(x,0,2,edge)
        ctx.fillStyle='#b0f6ed88'
        ctx.fillRect(x,edge-8,2,8)
        ctx.fillStyle='#fffff4cd'
        ctx.fillRect(x,edge-1,2,2)
        ctx.fillStyle=wash
      }
    }
    ctx.fillStyle='#e7ffff'
    for(const [x,y,f] of sparkles){
      if(!under&&y*h>line(x))continue
      const strength=Math.sin(f+t*2)
      if(strength<.4)continue
      ctx.globalAlpha=(strength-.4)*(under?.55:1.4)
      const X=Math.floor(w*x+Math.cos(f+t)*3),Y=Math.floor(h*y-(under?t*4:0))%h
      const Y2=(Y+h)%h
      ctx.fillRect(X-2,Y2,Math.floor(4+f),1)
      if(strength>.92&&f>2){ctx.fillRect(X,Y2-2,1,5);ctx.fillRect(X+1,Y2-1,1,3)}
    }
    if(!under){
      ctx.fillStyle='#fffdf1'
      for(let i=0;i<3;i++){
        for(let x=0;x<w;x+=3){
          let y=line(x/w)-9*i
          if(y<0)continue
          ctx.globalAlpha=Math.max(0,Math.sin(x*.16+t+i))*(i?.38:.8)
          ctx.fillRect(x,Math.round(y),3,1+(i===0?1:0))
        }
      }
      ctx.fillStyle='#85522f'
      tracks=tracks.filter(v=>v[2]+4300>now)
      tracks.forEach(([x,y,time,direction])=>{
        if(y*h/100<line(x/100)){
          const age=(now-time)/780
          if(age<1){
            ctx.globalAlpha=(1-age)*.74;ctx.strokeStyle='#d5fff8'
            ctx.beginPath();ctx.ellipse(w*x/100,h*y/100,4+13*age,2+5*age,0,0,Math.PI*2);ctx.stroke()
          }
          return
        }
        ctx.save()
        ctx.globalAlpha=Math.max(0,1-(now-time)/4300)*.29
        ctx.translate(w*x/100,h*y/100)
        ctx.rotate(direction)
        ctx.fillRect(-2,-1.5,2,3)
        ctx.fillRect(1,-1.5,3,3)
        ctx.restore()
      })
    }
    ctx.globalAlpha=1
  }
  requestAnimationFrame(frame)
}

// The walking rig extends 14% outside the normal sprite on all sides.
// Keep the water surface in the player's local coordinates for both poses.
function makeWaterMotion(){
  const player=el('player'),body=el('body'),wake=el('wake')
  const ctx=wake.getContext('2d'),swim=makeDiver(el('fins'))
  let kick=0,power=.15,last=0,wet=false
  function clearWater(){
    if(!wet)return
    wet=false
    player.classList.remove('wading')
    player.style.removeProperty('--surface')
    player.style.removeProperty('--rig-surface')
    ctx.clearRect(0,0,wake.width,wake.height)
  }
  function frame(now){
    const dt=Math.min(.08,(now-last)/1000)
    last=now
    const moving=player.classList.contains('walking')
    const reduce=reducedMotion()
    if(s.site>=3){
      clearWater()
      power+=((moving?1:.15)-power)*Math.min(1,dt*6)
      if(!reduce)kick+=dt*(1.55+power*5.6)
      if(swim(reduce?0:kick,reduce?0:power))body.classList.add('finned')
      return
    }
    const x=px/100,t=reduce?0:now/1000
    const edge=waterline(s.site,phase(s.time),x,portraitShore())+2*swell(x,t)/view.height
    const amount=immersion(edge,py/100)
    if(amount<.35){clearWater();return}
    wet=true
    player.classList.add('wading')
    const top=99-amount
    player.style.setProperty('--surface',top+'%')
    player.style.setProperty('--rig-surface',(14+top)/1.28+'%')
    ctx.clearRect(0,0,wake.width,wake.height)
    ctx.save()
    ctx.setTransform(2,0,0,2,140,0)
    // Refracted colour wash across only the portion below the surface.
    if(player.classList.contains('posed')){
      ctx.save();ctx.beginPath();ctx.rect(-64,top,128,55);ctx.clip()
      ctx.globalAlpha=.32
      ctx.drawImage(el('rig'),-64+Math.sin(t*4)*1.2,-14,128,128)
      ctx.globalCompositeOperation='source-atop'
      ctx.globalAlpha=.57;ctx.fillStyle=s.site===2?'#58c5b1':'#31bada'
      ctx.fillRect(-64,top,128,55);ctx.restore()
    }
    ctx.globalAlpha=Math.min(1,amount*.45)
    const width=14+Math.min(5,amount*.16)
    function arc(radius,h,start,end,color,weight){
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=weight
      ctx.ellipse(0,top,radius,h,0,start,end);ctx.stroke()
    }
    arc(width+4,3.3,0,Math.PI,'#10587688',2.6)
    arc(width+4,3.3,.07,3.12,'#dafffc',1.45)
    arc(width+5,3.3,3.08,3.92,'#bcfff7',1.1)
    arc(width+5,3.3,5.56,6.25,'#bcfff7',1.1)
    for(let j=0;j<2;j++){
      const f=(t*(moving?1.55:.54)+j*.5)%1
      const alpha=ctx.globalAlpha
      ctx.globalAlpha=alpha*(1-f)*.84
      arc(width+7+f*17,4+f*5,.22+j*.28,2.96-j*.46,'#cafff6',1.3)
      arc(width+7+f*17,4+f*5,3.48,4.24,'#cafff6',1.3)
      arc(width+7+f*17,4+f*5,5.36,5.98,'#cafff6',1.3)
      ctx.globalAlpha=alpha
    }
    if(moving&&!reduce){
      ctx.fillStyle='#e3fffb'
      for(let i=0;i<8;i++){
        const f=(t*2.7+i*.31)%1
        const offset=(i%2?1:-1)*(width+f*(10+i))
        ctx.fillRect(offset,top-Math.sin(f*Math.PI)*(4+i),2,2)
      }
    }
    ctx.restore()
  }
  return frame
}
