'use strict'
// Keep live movement out of saves. A patch owns its roots, holes and rocks.
// Animals move relative to those anchors, including on a resized phone screen.
const animals=new WeakMap()
let actors=[],companions=[],lastFrame=0,elapsed=0
const minuteMs=5000
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function behaviour(p){
  if(p.id==null||species[p.id].group==='贝类')return ''
  if(p.sign==='rock')return 'rock'
  if(['crab','ghost','pencil'].includes(p.sign))return 'burrow'
  if(['鱼类','虾类','蟹类'].includes(species[p.id].group))return habitats[p.sign]?.[2]||'swim'
  return ''
}
function roamingArt(p){
  const kind=behaviour(p)
  if(!kind)return signArt(p)
  const shelter=bedArt(p)
  const extras=['school','wreck'].includes(p.sign)?'<span class="shoal">'+livingArt(p.id,26)+livingArt(p.id,23)+'</span>':''
  const size=kind==='rock'?58:kind==='burrow'?42:species[p.id].group==='鱼类'?52:45
  return shelter+extras+(kind==='rock'?'<b class="crack"></b>':'')+'<span class="runner">'+livingArt(p.id,size)+'</span>'+
    (['table','boxer'].includes(p.sign)?'<span class="feelers"></span>':'')
}
function bindAnimals(nodes){
  actors=[];companions=[]
  patch(s).forEach((p,i)=>{
    const kind=behaviour(p)
    if(!visible(s,p))return
    const node=nodes.get(i)?.node
    if(!node)return
    // Fish in a small school and exposed shells share the same art, but
    // are not independent targets and must not enter the escape logic.
    if(!kind||p.sign==='school'||p.sign==='wreck'){
      node.querySelectorAll('.peek .fins,.whelkSeat .fins,.shoal .fins').forEach((body,j)=>{
        companions.push({node,body,id:p.id,seed:i*.37+j*.54,shell:!kind})
      })
    }
    if(!kind)return
    if(kind==='rock'&&p.opened&&!auto&&!['peek','dash'].includes(animals.get(p)?.mode))p.opened=false
    let a=animals.get(p)
    if(!a){
      p.opened=false
      const sleeping=['rock','bait','brush','find'].includes(kind)
      a={p,kind,mode:sleeping?'rest':'roam',x:0,y:0,age:0,duration:0,side:i%2?1:-1}
      animals.set(p,a)
    }
    if(fiddlerIds.includes(p.id))a.claw=p.clawSide??=Math.random()<.5?-1:1
    if(wearing(s,2)&&['dash','hide'].includes(a.mode))moveAnimal(a,'peek',0,0,380)
    if(node!==a.node){
      a.node=node;a.runner=node.querySelector('.runner')
      a.body=a.runner.querySelector('.fins')
    }
    a.cycle??=p.id*.367+i*.31
    actors.push(a)
    paintAnimal(a)
  })
}
function paintAnimal(a){
  const {node,runner,mode,kind,p,x,y,side}=a
  if(node.dataset.state===mode&&(mode==='hide'||mode==='rest'&&kind==='rock'))return
  if(node.dataset.state!==mode)node.dataset.state=mode
  const buried=mode==='rest'||mode==='hide'
  const retreat=mode==='dash'&&kind!=='rock'?Math.max(0,a.age/a.duration-.72)/.28:0
  const size=buried?.36:mode==='peek'?.88:1-retreat*.72
  const group=species[p.id].group
  const heading=group==='鱼类'?-side:group==='虾类'?(mode==='dash'?side:-side):1
  const topView=a.body&&marineMotion.dorsalView(p.id)
  const face=topView?1:a.claw??a.face??heading
  const angle=topView?(a.yaw||0):a.tilt||0
  if(a.body)a.body.style.transform='scaleX('+face+')'
  runner.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+(a.body?1:face)*size+','+size+')'
  if(a.body&&mode!=='hide'&&!(mode==='rest'&&kind==='rock'))strokePose(a.body,p.id,a.cycle,mode==='dash'?'dash':a.stepping?'move':'idle')
  runner.hidden=mode==='hide'||mode==='rest'&&kind==='rock'
}
function moveAnimal(a,mode,x,y,duration){
  Object.assign(a,{mode,age:0,duration,fromX:a.x,fromY:a.y,toX:x,toY:y})
  if(x!==a.x)a.side=x>a.x?1:-1
  a.bow=Math.random()<.5?-1:1
}
// Walking changes the camera translation, never the scale of a spot.
let actorMetrics
function measureActors(node){
  const scene=el('scene'),width=scene.clientWidth,height=scene.clientHeight
  actorMetrics={width,height,scale:node.getBoundingClientRect().width/node.offsetWidth,
    reach:Math.min(126,Math.max(78,el('player').offsetWidth*.93))}
}
function distanceTo(a){
  if(!actorMetrics)measureActors(a.node)
  const {width,height,scale}=actorMetrics
  return Math.hypot((a.p.x==null?a.node.offsetLeft:a.p.x*width/100)+a.x*scale-px*width/100,
    (a.p.y==null?a.node.offsetTop:a.p.y*height/100)+a.y*scale-py*height/100)
}
const reach=()=>actorMetrics?.reach??Math.min(126,Math.max(78,el('player').offsetWidth*.93))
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
// A night light changes live movement only. Keep each animal anchored to its
// habitat, including when the tide changes or the player walks away.
const lightSeekers=new Set([8,18,76,77,92,9,34,38,42,45,49,58])
function followLamp(a){
  if(!s.lampOn||!lightRadius||!dark(s.time)||busy||auto||!lightSeekers.has(a.p.id))return false
  if(!['roam','rest','peek'].includes(a.mode))return false
  if(!actorMetrics)measureActors(a.node)
  const {width,height,scale}=actorMetrics
  const dx=(px-a.p.x)*width/100,dy=(py-a.p.y)*height/100
  if(Math.hypot(dx,dy-lightLift)>lightRadius*.93)return false
  if(!a.drawn||a.age>=a.duration){
    const distance=Math.hypot(dx,dy)
    const step=Math.min(lightRadius*.56,Math.max(0,distance-36))/Math.max(1,distance)
    const x=dx*step/scale+a.side*6,y=dy*step/scale-6
    moveAnimal(a,a.mode==='roam'?'roam':'peek',x,y,a.drawn?950:1650)
  }
  return true
}
function updateAnimal(a,dt,automatic=false,paintRoam=true){
  const {p,kind}=a
  const drawn=followLamp(a)
  if(!!a.drawn!==drawn){
    a.drawn=drawn
    a.runner.classList.toggle('drawn',drawn)
    if(!drawn&&a.mode==='roam')moveAnimal(a,'roam',0,0,950)
  }
  if(a.mode==='rest')return
  const group=species[p.id].group,crab=group==='蟹类',shrimp=group==='虾类'
  const oldX=a.x,oldY=a.y
  a.age+=dt
  const t=Math.min(1,a.age/(a.duration||1))
  if(a.duration){
    const dash=a.mode==='dash'
    // Curvature, foot contacts and body orientation all follow the same path.
    const ease=u=>u*u*(3-2*u)
    let k=ease(t)
    if(dash)k=shrimp?1-(1-t)**4:1-(1-t)**1.65
    if(crab){
      const stride=dash?.31:.59
      k=.58*ease(Math.min(1,t/stride))+.42*ease(Math.max(0,Math.min(1,(t-stride-.08)/.27)))
    }
    if(a.mode==='peek')k=ease(Math.min(1,t*3.4))
    a.x=a.fromX+(a.toX-a.fromX)*k
    a.y=a.fromY+(a.toY-a.fromY)*k
    if(dash&&kind!=='rock'&&kind!=='burrow'){
      const turn=ease(Math.max(0,(t-.48)/.52))
      a.x*=1-turn
      a.y=a.y*(1-turn)+a.bow*Math.sin(turn*Math.PI)*14
      if(shrimp)a.y-=Math.sin(Math.PI*Math.min(1,t*1.65))*12
    }else if(kind==='track'){
      a.y-=Math.abs(Math.sin(Math.PI*k*2))*13
    }else if(a.mode==='roam'||dash){
      const bend=crab?2.7:shrimp?4:Math.min(12,Math.abs(a.toX-a.fromX)*.23)
      a.y+=a.bow*Math.sin(Math.PI*k)*bend
    }
  }
  const dx=a.x-oldX,dy=a.y-oldY,travelled=Math.hypot(dx,dy)
  if(Math.abs(dx)>.04)a.side=Math.sign(dx)
  if(!reducedMotion()){
    const kick=a.mode==='dash'&&shrimp
    const goal=crab?1:(kick?1:-1)*a.side
    const blend=1-Math.exp(-dt/(a.mode==='dash'?45:100))
    a.turn=(a.turn??goal)+(goal-(a.turn??goal))*blend
    a.face=(a.turn<0?-1:1)*(.36+.64*Math.abs(a.turn))
    const angle=crab?0:Math.max(-19,Math.min(19,Math.atan2(dy,Math.abs(dx)+.6)*a.side*44))
    a.tilt=(a.tilt||0)+(angle-(a.tilt||0))*blend
    a.stepping=travelled>dt*.003
    if(shrimp&&a.body&&marineMotion.dorsalView(a.p.id)){
      const yaw=a.stepping?(kick?-1:1)*Math.atan2(dx,Math.abs(dy)+.3)*39:0
      a.yaw=(a.yaw||0)+(yaw-(a.yaw||0))*blend
    }
    // Alternate planted feet with lateral travel, reversing the gait when
    // the animal turns back. A stopped crab only handles its claws.
    if(crab){
      const stride=(kind==='rock'?58:42)*8/(.55*128)
      a.cycle=(a.cycle||0)+(a.stepping?-dx*(a.claw??1)/stride:dt*.00043)
    }else a.cycle=(a.cycle||0)+travelled/(shrimp?20:35)+dt*(shrimp?.00055:.00069)
  }
  if(!automatic&&!wearing(s,2)&&(a.mode==='roam'||a.mode==='peek')&&busy&&distanceTo(a)<reach()){flee(a);return}
  if(t===1&&!drawn)switch(a.mode){
    case 'roam':{
      const dir=Math.random()<.65?-a.side:a.side
      if((crab||shrimp)&&!a.pausing&&Math.random()<.56){
        a.pausing=true
        moveAnimal(a,'roam',a.x,a.y,420+Math.random()*1450)
        break
      }
      a.pausing=false
      const span=reducedMotion()?14:crab?50:shrimp?28:43
      moveAnimal(a,'roam',dir*(.45+Math.random()*.55)*span,(Math.random()-.5)*(crab?13:shrimp?16:30)-(crab?0:11),crab?1050+Math.random()*1350:1700+Math.random()*1600)
      break
    }
    case 'dash':
      if(kind==='rock'){
        p.opened=false;moveAnimal(a,'rest',0,0,0);a.x=a.y=0
        if(!automatic&&markStone(s,p)){
          notify('它躲回去了，再点一下石头就能放回原位');draw()
        }else notify('螃蟹钻回石缝了，可以再翻一次')
      }else{
        a.x=a.y=0
        moveAnimal(a,'hide',0,0,1800+Math.random()*1100)
      }
      break
    case 'hide':
      if(busy&&distanceTo(a)<=reach()*1.3){a.age=0;a.duration=1200}
      else{
        moveAnimal(a,'peek',a.side*22,kind==='burrow'?5:-12,2200)
        if(!automatic&&s.site===2&&s.story&&fiddlerIds.includes(p.id)&&distanceTo(a)<=reach()*1.5){
          const first=storyEvent(s,'still')
          const before=s.story.clawSides?.length||0
          storyEvent(s,'clawSides',a.claw)
          if(first||s.story.clawSides?.length>before){
            notify('记下了画面'+(a.claw===1?'右':'左')+'侧挥动的大螯')
            hud();save()
          }
        }
        if(!automatic&&p.id===48&&distanceTo(a)<=reach()*1.5&&storyEvent(s,'watch')){hud();save()}
      }
      break
    case 'peek':
      if(wearing(s,2))break
      if(kind==='rock'){p.opened=false;moveAnimal(a,'rest',0,0,0);if(!automatic&&markStone(s,p))draw();break}
      if(['bait','brush','find'].includes(kind)){a.x=a.y=0;moveAnimal(a,'rest',0,0,0)}
      else moveAnimal(a,'roam',a.x,a.y,100)
      break
  }
  // Only skip a passive visual update. The simulation, interaction range
  // and transitions still advance on every tick, including sudden escapes.
  if(paintRoam||a.mode!=='roam'||a.node.dataset.state!=='roam')paintAnimal(a)
}
let nextRoamPaint=0
// Use foreground frame time only. Menus and background tabs freeze both clocks.
function tick(now){
  requestAnimationFrame(tick)
  if(!document.hidden&&['tank','museum','home'].includes(menu))swimFrame(now)
  if(document.hidden||menu||tideParcel.open||daily.open||discovery.open||!lastFrame){lastFrame=now;return}
  const dt=now-lastFrame
  if(dt<32)return
  lastFrame=now
  if(dt>1500)return
  waterMotion(now)
  paintWeather(now)
  elapsed+=dt
  if(elapsed>=minuteMs){
    elapsed-=minuteMs
    const before=phase(s.time)
    advance(s,1)
    if(s.air===0)return draw()
    if(s.air!=null)updateAir()
    if(phase(s.time)!==before){
      if(busy)cancelWalk()
      stop();draw()
      notify(clock(s.time)+' · '+stages[phase(s.time)]+' · '+weatherPhrase(s,s.site,s.time))
    }else{
      lightCoast()
      el('hud').querySelector('.date b').textContent=clock(s.time)
      if(s.trap)el('hud').querySelector('.trapinfo').lastChild.textContent=s.trap.ready<=s.time?'可收笼':(s.trap.ready-s.time)+' 分钟'
      save()
    }
  }
  const idle=!busy&&!auto&&!view.gesture&&Math.min(view.w,view.h)<560
  const paintRoam=!idle||now>=nextRoamPaint
  if(paintRoam)nextRoamPaint=idle?Math.max(now,nextRoamPaint)+46:now
  if(paintRoam)for(const a of companions){
    if(a.node.classList.contains('offscreen')||a.node.dataset.state==='hide')continue
    strokePose(a.body,a.id,a.seed+now*(a.shell?.00024:.00103))
  }
  for(const a of actors){
    const x=a.p.x*view.width/100-view.x,y=a.p.y*view.height/100-view.y
    if(x>-120&&x<view.w+120&&y>-120&&y<view.h+120||a.mode==='dash'||a.mode==='peek'||a.mode==='hide')updateAnimal(a,dt,auto,paintRoam)
  }
}
