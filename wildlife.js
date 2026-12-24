'use strict'
// Keep live movement out of saves. A patch owns its roots, holes and rocks.
// Animals move relative to those anchors, including on a resized phone screen.
const animals=new WeakMap()
let actors=[],lastFrame=0,elapsed=0
const minuteMs=5000
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function behaviour(p){
  if(p.id==null)return ''
  if(p.sign==='rock')return 'rock'
  if(['crab','ghost','pencil'].includes(p.sign))return 'burrow'
  if(['鱼类','虾类','蟹类'].includes(species[p.id].group))return habitats[p.sign]?.[2]||'swim'
  return ''
}
function roamingArt(p){
  const kind=behaviour(p)
  if(!kind)return signArt(p)
  const shelter=bedArt(p)
  const extras=['school','wreck'].includes(p.sign)?'<span class="shoal">'+animal(p.id,26)+animal(p.id,23)+'</span>':''
  const size=kind==='rock'?58:kind==='burrow'?42:species[p.id].group==='鱼类'?52:45
  return shelter+extras+(kind==='rock'?'<b class="crack"></b>':'')+'<span class="runner">'+animal(p.id,size)+'</span>'+
    (['table','boxer'].includes(p.sign)?'<span class="feelers"></span>':'')
}
function bindAnimals(){
  actors=[]
  patch(s).forEach((p,i)=>{
    const kind=behaviour(p)
    if(!kind||!visible(s,p))return
    if(kind==='rock'&&p.opened&&!auto&&!['peek','dash'].includes(animals.get(p)?.mode))p.opened=false
    const node=el('spots').querySelector('.n'+i)
    if(!node)return
    let a=animals.get(p)
    if(!a){
      p.opened=false
      const sleeping=['rock','bait','brush','find'].includes(kind)
      a={p,kind,mode:sleeping?'rest':'roam',x:0,y:0,age:0,duration:0,side:i%2?1:-1}
      animals.set(p,a)
    }
    if(wearing(s,2)&&['dash','hide'].includes(a.mode))moveAnimal(a,'peek',0,0,380)
    a.node=node;a.runner=node.querySelector('.runner')
    actors.push(a)
    paintAnimal(a)
  })
}
function paintAnimal(a){
  const {node,runner,mode,kind,p,x,y,side}=a
  if(node.dataset.state!==mode)node.dataset.state=mode
  const buried=mode==='rest'||mode==='hide'
  const retreat=mode==='dash'&&kind!=='rock'?Math.max(0,a.age/a.duration-.72)/.28:0
  const size=buried?.36:mode==='peek'?.88:1-retreat*.72
  const face=species[p.id].group==='鱼类'&&side>0?-1:1
  runner.style.transform='translate('+x+'px,'+y+'px) scale('+face*size+','+size+')'
  runner.hidden=mode==='hide'||mode==='rest'&&kind==='rock'
}
function moveAnimal(a,mode,x,y,duration){
  Object.assign(a,{mode,age:0,duration,fromX:a.x,fromY:a.y,toX:x,toY:y})
  if(x!==a.x)a.side=x>a.x?1:-1
}
function distanceTo(a){
  const scene=el('scene'),node=a.node,scale=node.getBoundingClientRect().width/node.offsetWidth
  return Math.hypot(node.offsetLeft+a.x*scale-px*scene.clientWidth/100,node.offsetTop+a.y*scale-py*scene.clientHeight/100)
}
const reach=()=>Math.min(126,Math.max(78,el('player').offsetWidth*.93))
function flee(a){
  if(wearing(s,2)){
    moveAnimal(a,'peek',a.side*22,0,380)
    paintAnimal(a)
    return
  }
  const rock=a.kind==='rock',burrow=a.kind==='burrow'
  const away=a.node.offsetLeft>el('scene').clientWidth*px/100?1:-1
  const dir=a.node.offsetLeft>el('scene').clientWidth*.73?-1:a.node.offsetLeft<el('scene').clientWidth*.22?1:away
  const speed=reducedMotion()?1.6:1
  const span=Math.min(114,el('scene').clientWidth*.19)
  moveAnimal(a,'dash',burrow?0:dir*(rock?span:span*.72),burrow?5:Math.random()*36-18,
    (rock?2650:burrow?850:species[a.p.id].group==='虾类'?990:1270)*speed)
  paintAnimal(a)
}
function coax(a){
  const {mode,kind}=a
  if(wearing(s,2)&&mode!=='rest'){notify('它没有受惊，点它就能尝试捕捉');return}
  if(mode==='hide'){notify('它躲起来了，站着别动，等它探头');return}
  if(mode==='rest'){
    moveAnimal(a,'peek',a.side*35,kind==='bait'?23:-15,3100)
    const msg={bait:'放下诱饵，等它探出来就点它',brush:'拨开遮挡，快点露出的身影',find:'发现了，点它捕捉'}
    sound('dig');notify(wearing(s,2)?'它探出头了，点它尝试捕捉':msg[kind]);paintAnimal(a)
    return
  }
  if(mode==='roam')flee(a)
  notify('点正在移动的目标，或停下等它回来')
}
function updateAnimal(a,dt){
  const {p,kind}=a
  a.age+=dt
  const t=Math.min(1,a.age/(a.duration||1))
  if(a.duration){
    const k=a.mode==='dash'?1-(1-t)**1.6:t*t*(3-2*t)
    a.x=a.fromX+(a.toX-a.fromX)*k
    a.y=a.fromY+(a.toY-a.fromY)*k
    if(a.mode==='dash')a.y+=Math.sin(t*Math.PI*3)*(kind==='rock'?6:4)
    // Reef fish turn back into cover. Shrimp dart tail-first, then dive.
    if(a.mode==='dash'&&kind!=='rock'&&kind!=='burrow'){
      const turn=Math.max(0,(t-.5)*2)
      if(turn>0&&species[p.id].group==='鱼类')a.side=-Math.sign(a.toX)
      a.x*=1-turn*turn
      a.y=a.y*(1-turn)+Math.sin(turn*Math.PI)*13
    }
    if(kind==='track')a.y-=Math.abs(Math.sin(Math.PI*t*2))*13
  }
  if(!wearing(s,2)&&(a.mode==='roam'||a.mode==='peek')&&busy&&distanceTo(a)<reach()){flee(a);return}
  if(t===1)switch(a.mode){
    case 'roam':{
      const crab=kind==='burrow',dir=Math.random()<.65?-a.side:a.side
      const span=reducedMotion()?14:crab?50:39
      moveAnimal(a,'roam',dir*(.45+Math.random()*.55)*span,(Math.random()-.5)*30-(crab?0:11),crab?850+Math.random()*1400:1700+Math.random()*1600)
      break
    }
    case 'dash':
      if(kind==='rock'){
        p.opened=false;moveAnimal(a,'rest',0,0,0);a.x=a.y=0
        notify('螃蟹钻回石缝了，可以再翻一次')
      }else{
        a.x=a.y=0
        moveAnimal(a,'hide',0,0,1800+Math.random()*1100)
      }
      break
    case 'hide':
      if(busy&&distanceTo(a)<=reach()*1.3){a.age=0;a.duration=1200}
      else moveAnimal(a,'peek',a.side*22,kind==='burrow'?5:-12,2200)
      break
    case 'peek':
      if(wearing(s,2))break
      if(kind==='rock'){p.opened=false;moveAnimal(a,'rest',0,0,0);break}
      if(['bait','brush','find'].includes(kind)){a.x=a.y=0;moveAnimal(a,'rest',0,0,0)}
      else moveAnimal(a,'roam',a.x,a.y,100)
      break
  }
  paintAnimal(a)
}
// Use foreground frame time only. Menus and background tabs freeze both clocks.
function tick(now){
  requestAnimationFrame(tick)
  if(document.hidden||menu||!lastFrame){lastFrame=now;return}
  const dt=now-lastFrame
  if(dt<32)return
  lastFrame=now
  if(dt>1500)return
  waterMotion(now)
  elapsed+=dt
  if(elapsed>=minuteMs){
    elapsed-=minuteMs
    const before=phase(s.time)
    advance(s,1)
    if(phase(s.time)!==before){
      if(busy)cancelWalk()
      stop();draw()
      notify(clock(s.time)+' · '+stages[phase(s.time)]+'，海边出现了新线索')
    }else{
      el('hud').querySelector('.date b').textContent=clock(s.time)
      if(s.trap)el('hud').querySelector('.trapinfo').lastChild.textContent=s.trap.ready<=s.time?'可收笼':(s.trap.ready-s.time)+' 分钟'
      save()
    }
  }
  if(!auto)for(const a of actors){
    const x=a.p.x*view.width/100-view.x,y=a.p.y*view.height/100-view.y
    if(x>-120&&x<view.w+120&&y>-120&&y<view.h+120||a.mode==='dash'||a.mode==='peek'||a.mode==='hide')updateAnimal(a,dt)
  }
}
