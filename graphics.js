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
const animal=(id,size=48)=>id===48?sandCrab(size):sprite(id%16,size,'animal'+(id>=32?' tropics':id>=16?' coastal':''))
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
  return n?'background-image:url(assets/coasts.png);background-size:201% 201%;background-position:'+((n-1)%2*100)+'% '+(n>2?100:0)+'%':'background-image:url(assets/beach.png);background-size:100% 100%'
}
// Sprite index, field clue and the gesture used in the close-up.
const habitats={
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
    case 'shine':case 'ripple':return ''
    default:art=sprite(habitats[k][0],k==='trail'?67:72,'habitat')
  }
  return '<span class="substrate">'+art+'</span>'
}
function signArt(p){
  const ground=bedArt(p)
  if(p.sign==='shine')return animal(p.id,31)+icon('star',19)+icon('star',11)
  if(['hole','slit','trail'].includes(p.sign)&&!p.opened)return ground+'<i class="jet"></i>'
  if(p.sign==='mussel')return ground+'<span class="peek">'+animal(2,27)+animal(2,22)+'</span>'
  return ground+'<span class="peek '+(p.opened?'exposed':'')+'">'+animal(p.id,p.opened?46:22)+'</span>'
}
// Deposit rubble, low coral, wrack and fine fragments in the gaps between
// compatible beds. The layer is keyed to the coast, never to occupied sites.
function paintCoast(){
  const layer=el('seabed'),seed=landscapeSeed(s)
  if(layer.dataset.seed===String(seed))return
  const rand=randomStream(seed+8147),rows=patch(s),n=s.site
  const parts=[]
  function add(x,y,size,id,alpha=1){
    const transform='scaleX('+(rand()<.5?-1:1)+') rotate('+(rand()*26-13)+'deg)'
    parts.push([y,`<i class="deposit" style="left:${x}%;top:${y}%;--size:${size};opacity:${alpha};transform:${transform}">${terrain(id,60)}</i>`])
  }
  const palette=n===1?[4,5,6,7]:n===3?[8,9,10,11]:n===4?[12,12,4,5]:n===2?[13,14,15]:[15,15,15]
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
      if(n===1||n===3||n===4)add(x+rand()*3-1.5,y-.7-rand()*1.2,.87+rand()*.71,pick(),.9)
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
let tracks=[]
function surf(){
  const canvas=el('sea'),ctx=canvas.getContext('2d')
  const sparkles=Array.from({length:160},()=>[Math.random(),Math.random(),Math.random()*6.28])
  let last=0
  function frame(now){
    requestAnimationFrame(frame)
    if(now-last<65||!el('cover').hidden)return
    last=now
    const w=Math.round(canvas.clientWidth/2),h=Math.round(canvas.clientHeight/2)
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
    ctx.clearRect(0,0,w,h)
    const t=now/1000,under=s.site>=3,level=phase(s.time)
    const line=x=>h*([.69,1,1.13,.78][level]-x*.79)+Math.sin(t+10*x)*5+Math.cos(t*1.5+36*x)*3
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
        if(y*h/100<line(x/100))return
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
