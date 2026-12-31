'use strict'
const el=id=>document.getElementById(id)
const sprite=(id,size=42,src='item',cols=4)=>'<i aria-hidden="true" class="sprite '+src+'" style="width:'+size+'px;height:'+size+'px;background-position:'+(id%cols)*100/(cols-1)+'% '+Math.floor(id/cols)*100/(cols-1)+'%"></i>'
const animal=(id,size=48)=>id>=65?fieldAnimal(id,size):id>=49?sprite(id-49,size,'animal oceanlife'):id===48?sprite(0,size,'animal portraitArt sandcrab'):sprite(id%16,size,'animal'+(id>=32?' tropics':id>=16?' coastal':''))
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
// Whole paintings, shared by the field, map and shop. The mangrove creek
// has a second registered painting for flood tide, including root reflections.
const landscapes=['var(--hd-beach,url(assets/beach.png))','var(--hd-rockShore,url(assets/rockShore.webp))','var(--hd-mangrove,url(assets/mangrove.webp))',
  'var(--hd-starReef,url(assets/starReef.webp))','var(--hd-whaleBay,url(assets/whaleBay.webp))','var(--hd-kelpForest,url(assets/kelpForest.webp))','var(--hd-lavaCape,url(assets/lavaCape.webp))']
function background(n,level=0){
  const image=n===2&&(level===1||level===2)?'var(--hd-mangroveFlood,url(assets/mangroveFlood.webp))':landscapes[n]
  return 'background-image:'+image+';background-size:100% 100%'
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
function bedArt(p,site=s.site){
  const k=p.bed,v=p.variant
  let art=''
  switch(k){
    case 'whelk':art='<span class="oysterShelf">'+terrain(4+v%4,72)+sprite(10,46,'habitat')+'</span>';break
    case 'rock':art='<span class="stone">'+terrain(v%4,80)+'</span>';break
    case 'ledge':art=terrain(4+v%4,83);break
    case 'mussel':art=sprite(8+v%4,82,'mudDens ledgeGap');break
    case 'grass':case 'conch':art=terrain(15,72);break
    case 'pencil':case 'log':case 'oyster':
      art=sprite({pencil:1,log:2,oyster:3}[k],80,'forestFinds',2);break
    case 'roots':art=sprite(4+v%4,74,'mudDens rootDen');break
    case 'wreck':case 'tangle':case 'canopy':
      art=sprite({wreck:1,tangle:2,canopy:3}[k],80,'tidalFinds '+k+'Art',2);break
    case 'crab':art=sprite(v%4,64,'mudDens mudBurrow');break
    case 'ghost':art=sprite(8+v%4,68,'sandSigns sandBurrow');break
    case 'hole':case 'slit':{
      const dug=p.checked||p.gone
      const row=dug?12:k==='slit'?4:0
      art=sprite(row+v%4,64,'sandSigns '+(dug?'dugSand':k==='slit'?'razorSlit':'clamHoles'))
      break
    }
    case 'shell':art=animal(17,26);break
    case 'flat':case 'barbel':art=sprite(12+v%4,70,'mudDens sandHollow');break
    case 'grotto':case 'crevice':case 'basalt':{
      const row=k==='basalt'?12:k==='crevice'?8:site===4?4:0
      art=sprite(row+v%4,84,'reefDens')
      break
    }
    case 'bloom':art=sprite([0,2,3,2][v%4],72,'habitat');break
    case 'haven':art=sprite(v%3===0?1:14,72,'habitat');break
    case 'shine':case 'ripple':return ''
    default:art=sprite(habitats[k][0],k==='trail'?67:72,'habitat')
  }
  return '<span class="substrate">'+art+'</span>'
}
function rockWhelk(){
  return '<span class="rockWhelk" aria-hidden="true"><b></b>'+animal(21,44)+'</span>'
}
function signArt(p){
  const ground=bedArt(p)
  if(p.id===21)return ground+'<span class="whelkSeat '+(p.opened?'revealed':'')+'">'+rockWhelk()+'</span>'
  if(p.sign==='shine')return animal(p.id,31)+icon('star',19)+icon('star',11)
  if(['hole','slit','trail'].includes(p.sign)&&!p.opened)return ground+'<i class="jet" style="--period:'+(4.1+(p.variant%23)*.13)+'s"></i>'
  if(p.sign==='mussel')return ground+'<span class="peek">'+animal(p.id,27)+animal(p.id,22)+'</span>'
  return ground+'<span class="peek '+(p.opened?'exposed':'')+'">'+animal(p.id,p.opened?46:22)+'</span>'
}
// The two beach paintings have different shore contours. Profiles include
// the wet sand at the edge of the foam, sampled every 5% of map width.
const beachEdges=[
  [74,68,61,56,51,45,42,38,36,33,28,24,19,16,14,11,8,6,4,2,0],
  [76,69,61,55,51,48,44,40,36,33,32,28,25,22,21,19,16,14,13,11,9]
]
const rockEdges=[63,58,51,47,44,42,38,35,32,28,23,19,16,13,12,8,4,1,0,0,0]
const portraitShore=()=>matchMedia('(orientation:portrait) and (max-width:1024px)').matches
function waterline(site,level,x,portrait){
  const samples=site===1?rockEdges:beachEdges[portrait?1:0],u=Math.max(0,Math.min(20,x*20))
  const i=Math.min(19,Math.floor(u))
  const edge=(samples[i]+(samples[i+1]-samples[i])*(u-i))*.01
  return level===0?edge:Math.max(edge,[0,1,1.13,.78][level]-.79*x)
}
function swell(x,t){
  return Math.sin(t+10*x)*5+Math.cos(t*1.5+36*x)*3
}
function immersion(edge,y){
  // Shallow along the swash, knee deep a few strides on, capped below the chin.
  return 44*(1-Math.exp(-Math.max(0,edge-y)*6.8))
}
let tracks=[],syncSurf
function surf(){
  const canvas=el('sea'),ctx=canvas.getContext('2d')
  const sparkles=Array.from({length:160},()=>[Math.random(),Math.random(),Math.random()*6.28])
  // Keep the waves in world coordinates. Only allocate the viewport plus
  // 56 CSS pixels on each side, and refresh synchronously on large pans.
  let last=0,ox=-Infinity,oy=-Infinity,stamp='',density=1
  const outside=()=>view.x<2*ox||view.y<2*oy||
    view.x+view.w>2*(ox+canvas.width/density)||view.y+view.h>2*(oy+canvas.height/density)
  function changed(){
    return [s.site,phase(s.time),view.w,view.h].join('/')!==stamp||outside()
  }
  syncSurf=()=>{if(changed())paint(performance.now())}
  function frame(now){
    requestAnimationFrame(frame)
    if(document.hidden||menu&&menu!=='guide')return
    const idle=Math.min(view.w,view.h)<560&&!view.gesture&&!busy
    if(now-last>=(idle?110:65)||changed())paint(now)
  }
  function paint(now){
    last=now
    const w=Math.ceil(view.width/2),h=Math.ceil(view.height/2)
    const t=now/1000,under=s.site>=3,level=phase(s.time)
    const cw=Math.ceil(view.w/2)+56,ch=Math.ceil(view.h/2)+56
    const key=[s.site,level,view.w,view.h].join('/')
    if(stamp!==key||outside()){
      stamp=key
      ox=bound(Math.floor(view.x/2)-28,0,w-cw)
      oy=bound(Math.floor(view.y/2)-28,0,h-ch)
      // Double the sample density on small high-DPI screens. Keep the
      // animated layer below 720k pixels and independent of the HD panorama.
      density=window.devicePixelRatio>1&&cw*ch<=180000?2:1
      if(cw*density!==canvas.width||ch*density!==canvas.height){
        canvas.width=cw*density;canvas.height=ch*density
      }
      canvas.style.cssText=`left:${2*ox}px;top:${2*oy}px;width:${cw*2}px;height:${ch*2}px`
      ctx.setTransform(density,0,0,density,-ox*density,-oy*density)
    }
    ctx.clearRect(ox,oy,cw,ch)
    const right=ox+cw,bottom=oy+ch,portrait=portraitShore()
    const marsh=s.site===2
    const line=x=>h*waterline(s.site,level,x,portrait)+swell(x,t)
    if(!under&&!marsh&&level!==0){
      const wash=ctx.createLinearGradient(0,0,w*.54,h*.68)
      wash.addColorStop(0,'#016cba22')
      wash.addColorStop(.72,'#00ace896')
      wash.addColorStop(1,'#1bcccbba')
      ctx.fillStyle=wash
      const step=2/density
      for(let x=ox-ox%step;x<right;x+=step){
        const edge=Math.round(line(x/w)*density)/density
        if(edge<oy-1)continue
        ctx.fillRect(x,0,step,edge)
        ctx.fillStyle='#b0f6ed88'
        ctx.fillRect(x,edge-8,step,8)
        ctx.fillStyle='#fffff4cd'
        ctx.fillRect(x,edge-1,step,2)
        ctx.fillStyle=wash
      }
    }
    ctx.fillStyle='#e7ffff'
    for(const [x,y,f] of sparkles){
      if(x*w<ox-14||x*w>right+6)continue
      if(marsh?marshDepth(x*100,y*100,level)<=0:!under&&y*h>line(x))continue
      const strength=Math.sin(f+t*2)
      if(strength<.4)continue
      ctx.globalAlpha=(strength-.4)*(under?.55:1.4)
      const X=Math.floor(w*x+Math.cos(f+t)*3),Y=Math.floor(h*y-(under?t*4:0))%h
      const Y2=(Y+h)%h
      if(Y2<oy-3||Y2>bottom+3)continue
      ctx.fillRect(X-2,Y2,Math.floor(4+f),1)
      if(strength>.92&&f>2){ctx.fillRect(X,Y2-2,1,5);ctx.fillRect(X+1,Y2-1,1,3)}
    }
    if(!under){
      ctx.fillStyle='#fffdf1'
      const step=3/density
      if(!marsh)for(let i=0;i<3;i++){
        for(let x=ox-ox%step;x<right;x+=step){
          let y=line(x/w)-9*i
          if(y<oy-2||y>bottom)continue
          ctx.globalAlpha=Math.max(0,Math.sin(x*.16+t+i))*(i?.38:.8)
          ctx.fillRect(x,Math.round(y*density)/density,step,1+(i===0?1:0))
        }
      }
      ctx.fillStyle='#85522f'
      tracks=tracks.filter(v=>v[2]+4300>now)
      tracks.forEach(([x,y,time,direction])=>{
        if(marsh?marshDepth(x,y,level)>0:y*h/100<line(x/100)){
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
  let kick=0,power=.15,last=0,wet=false,previous
  function clearWater(){
    if(!wet)return
    wet=false
    player.classList.remove('wading')
    player.style.removeProperty('--surface')
    player.style.removeProperty('--rig-surface')
    ctx.clearRect(0,0,wake.width,wake.height)
  }
  function frame(now){
    const moving=player.classList.contains('walking')
    const pose=[s.site,phase(s.time),px,py,view.w,view.h,moving].join('/')
    if(!moving&&pose===previous&&Math.min(view.w,view.h)<560&&now-last<72)return
    previous=pose
    const dt=Math.min(.12,(now-last)/1000)
    last=now
    const reduce=reducedMotion()
    if(s.site>=3){
      clearWater()
      power+=((moving?1:.15)-power)*Math.min(1,dt*6)
      if(!reduce)kick+=dt*(1.55+power*5.6)
      if(swim(reduce?0:kick,reduce?0:power))body.classList.add('finned')
      return
    }
    const x=px/100,t=reduce?0:now/1000
    const level=phase(s.time)
    const depth=s.site===2?marshDepth(px,py,level):waterline(s.site,level,x,portraitShore())-py/100
    const amount=immersion(depth+2*swell(x,t)/view.height,0)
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
