'use strict'
let s=fresh(),storageOK=true
const notes=el('releaseNotes'),releaseVersion=notes.dataset.version
const readKey='tidal-journal-last-release'
let unread=true
try{unread=localStorage.getItem(readKey)!==releaseVersion}catch{}
let auto=false,busy=false,timer,menu='profiles',tab='',selected=0,px=s.position?.x??landing(s.site).x,py=s.position?.y??landing(s.site).y,achieved=medals.map(m=>!!m[2](s))
const guide=el('guide'),guideTarget=el('guideTarget')
let guideReturn=null
function sound(type='tap'){
  const audio=soundscape.wake()
  if(!audio)return
  try{
    const notes={tap:[480],get:[560,740,988],dig:[150,100],fail:[240,160],sell:[660,880,1100]}
    notes[type].forEach((f,i)=>{
      const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.085
      o.type='triangle';o.frequency.value=f
      g.gain.setValueAtTime(.076,t);g.gain.exponentialRampToValueAtTime(.0001,t+.19)
      o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.2)
    })
  }catch{}
}
function notify(msg){
  if(guide.open)return
  const node=document.createElement('div')
  node.innerHTML=msg
  const list=el('messages')
  if(list.children.length>1)list.firstChild.remove()
  list.append(node)
  setTimeout(()=>node.remove(),2600)
}
function save(){
  if(!activeSlot||guideReturn)return
  if(s.story?.unseen.length&&!discovery.open)queueMicrotask(showDiscovery)
  else if(s.reports.length&&!daily.open)queueMicrotask(()=>showReport())
  s.position={x:px,y:py}
  storeSlot()
  medals.forEach(([name,,test],i)=>{
    if(!achieved[i]&&test(s)){achieved[i]=true;notify(sprite(11,30)+' 解锁成就 · '+name)}
  })
}
function btn(action,html,cls='',title='',disabled=false){
  return `<button data-act="${action}" class="${cls}" ${title?'aria-label="'+title+'" title="'+title+'"':''} ${disabled?'disabled':''}>${html}</button>`
}
function lampIcon(size){
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 32 32" fill="#efa737" stroke="#56311f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M3 15Q14 8 29 15V23Q13 19 3 23Z" fill="#2f8a88"/><path d="M5 19L10 18M23 18L27 19"/>
    <rect x="9" y="10" width="15" height="15" rx="4"/><circle cx="16.5" cy="17.5" r="5" fill="#fff5b5"/>
    <path d="M15 17L17 15" stroke="white"/><path d="M7 8L5 5M16 6V2M25 8L27 5" stroke="#d48720"/></svg>`
}
function lampRow(){
  const lv=s.lamp,cost=lampPrices[lv]
  const text=lv===3?'已达最大范围，约照亮六成海面':(lv?'升级后':'初级')+'约照亮 '+Math.round(lampCoverage[lv+1]*100)+'% 的探索区域'
  return `<div id="gear7" class="row ${selected===7?'focus':''}">${lampIcon(46)}
    <div><b>防水头灯　${rank[lv]}</b><small>${text}。夜间停下脚步，部分鱼虾会向灯光靠拢。</small></div>
    ${action('buyLamp',lv===3?'已满级':(lv?'升级 ':'购买 ')+money(cost),lv===3||s.gold<cost,'gold')}</div>`
}
function lampControls(){
  if(!s.lamp&&!dark(s.time))return ''
  const label=!s.lamp?'选购头灯':s.lampOn?'关闭头灯':'打开头灯'
  const control=btn(s.lamp?'toggleLamp':'gear:7',lampIcon(24)+(s.lampOn?'已开':'头灯'),'lampSwitch panel'+(s.lampOn?' lit':''),label)
  if(!dark(s.time)||s.lampOn||s.lampPrompt===lampNight(s.time)||guideReturn)return control
  const question=s.lamp?'是否打开头灯？':'要去市场买头灯吗？'
  const twilight=s.time%1440>=1080&&s.time%1440<1200
  return control+`<div class="lampAsk panel" role="group" aria-label="夜间提醒">
    <span>${twilight?'天色慢慢暗下去了':'天还黑着'}，${question}</span>
    <div>${btn('lampLater','暂时不用')}${btn('time','看时钟')}${btn(s.lamp?'toggleLamp':'gear:7',s.lamp?'打开头灯':'去市场','lightYes')}</div>
  </div>`
}
let lastHud
function hud(){
  const site=sites[s.site],t=s.trap
  const nav=[['map','地图',7],['market','市场',9],['home','小屋',8],['book','图鉴',10],['medal','成就',11]]
  const content=`
    <div class="stats panel">
      ${btn('bag:charms',s.worn===null?'':provision(17+s.worn,27),'face','随身道具')}
      <div class="readout">
        <div class="health">${s.tideGift?'<i class="whaleTail" title="永潮护符"></i>':icon('heart',24)}<div class="meter"><i style="width:${s.energy}%"></i><strong>${s.tideGift?'∞ 体力':s.energy+' / 100'}</strong></div></div>
        ${btn('market',money(s.gold)+'<b>＋</b>','balance','前往市场')}
      </div>
    </div>
    <div class="utils">${btn('sound',icon(s.sound?'sound':'mute',22),'mini panel',s.sound?'关闭声音':'开启声音')}${btn('help','?','mini panel','玩法帮助')}
      </div>
    ${btn('map',icon('pin',23)+site.name+'<span class="conditionNow"> · '+weatherName(s.site,s.time)+'</span>'+icon('down',13),'location panel','切换赶海地')}
    ${btn('time',`<span class="date">${icon(dark(s.time)?'moon':'sun',27)} 第 ${day(s.time)} 天 <b>${clock(s.time)}</b></span>
      <span class="tide">${icon('wave',22)}${stages[phase(s.time)]}<em>${clock((Math.floor(s.time/180)+1)*180)} ${stages[(phase(s.time)+1)%4]}</em></span><i>${icon('next',19)}</i>`,'time panel','查看潮汐与等待')}
    ${questHud()}${eventFlag()}${lampControls()}
    ${airGauge()}<nav>${nav.map(([a,label,id])=>btn(a,sprite(id,43)+label,'nav panel')).join('')}</nav>
    <div class="tools panel">${tools.slice(0,6).map(({name,id})=>btn('tool:'+id,
      `<small>${id+1}</small>${sprite(id,45)}<span>${name}</span>${!s.lv[id]?icon('lock',17):id===4&&t?'<b class="dot"></b>':''}`,
      'tool '+(s.tool===id?'chosen ':'')+(!s.lv[id]?'locked':''),name+' · '+(s.lv[id]?rank[s.lv[id]]:id===1&&shovelLocked(s)?'序章领取':'市场购入'))).join('')}</div>
    ${btn('auto',icon(auto?'pause':'play',18)+(auto?'停止赶海':'自动赶海'),'auto panel '+(auto?'stop':''))}
    ${btn('bag',sprite(6,48)+'<span>背包<small>'+count(s.bag)+' / '+cap(s)+'</small></span>','bag panel')}
    ${t?btn('trap',sprite(4,29)+'<span>'+sites[t.site].name+' · </span>'+(t.ready<=s.time?'可收笼':(t.ready-s.time)+' 分钟'),'trapinfo panel'):''}
  `
  if(lastHud!==content){el('hud').innerHTML=content;lastHud=content}
  updateAir()
}
function draw(){
  checkWater()
  const scene=el('scene')
  scene.className=(dark(s.time)?'night ':'')+(s.site>=3?'under ':'')+'phase'+phase(s.time)
  el('land').style.cssText=background(s.site,phase(s.time))
  el('land').dataset.site=s.site
  const first=s.time<540&&!count(s.found)&&s.site===0&&!auto&&px===landing(0).x&&py===landing(0).y
  drawChart();lightCoast();waterMotion(performance.now());syncWeather()
  renderSpots(first)
  bindAnimals(spotNodes);hud();soundscape.sync();save()
}
// Each patch has a stable order. Keep live runners and CSS animation phases
// when an unrelated interaction, inventory change or menu refreshes the HUD.
const spotNodes=new Map()
const spotObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const e of entries)e.target.classList.toggle('offscreen',!e.isIntersecting)
},{rootMargin:'110px'}):null
let renderedPatch
function renderSpots(first){
  const layer=el('spots'),rows=patch(s),locator=wearing(s,0)
  const rebuild=rows!==renderedPatch
  if(rebuild){
    spotObserver?.disconnect()
    spotNodes.clear()
    layer.replaceChildren()
    renderedPatch=rows
  }
  const batch=[]
  let cursor=layer.firstElementChild
  function update(i,key,html){
    if(rebuild){
      if(html){batch.push(html());spotNodes.set(i,{key})}
      return
    }
    const old=spotNodes.get(i)
    if(old&&old.key===key){cursor=old.node.nextElementSibling;return}
    if(old){
      spotObserver?.unobserve(old.node)
      cursor=old.node.nextElementSibling
      old.node.remove()
      spotNodes.delete(i)
    }
    if(!html)return
    const temp=document.createElement('template')
    temp.innerHTML=html()
    const node=temp.content.firstElementChild
    layer.insertBefore(node,cursor)
    spotObserver?.observe(node)
    spotNodes.set(i,{key,node})
  }
  rows.forEach((p,i)=>{
    const live=visible(s,p),submerged=wet(s,p)
    if(!live&&['shine','ripple'].includes(p.bed))return update(i,null)
    const hint=first&&i===4&&s.tool===1
    const replace=canReplace(s,i)
    const key=[replace,p.id,p.sign,p.bed,p.variant,p.x,p.y,live,p.opened,p.checked,p.gone,submerged,hint,live&&locator].join('/')
    update(i,key,()=>{
      const text=replace?'放回原位':live&&p.opened?species[p.id].name:(live&&species[p.id].condition?.trace)||bedNames[p.bed]||clues[p.sign]
      const cls='spot '+(live?p.sign:p.bed)+' n'+i+(replace?' putStone':'')+(hint?' intro':'')+(p.checked||p.gone?' checked':'')
      const v=p.variant
      const pos=`left:${p.x}%;top:${p.y}%;--offset:-${i*.47}s;--tilt:${v%23-11}deg;--flip:${v%5<2?-1:1};--width:${.83+(v%17)/50};--light:${.83+(v%19)/60}`
      if(submerged)return `<span class="${cls} submerged" style="${pos}">${bedArt(p)}</span>`
      const cue=live&&locator?'<span class="locator">'+icon('star',28)+'</span>':live&&(windows[p.id]!=null||species[p.id].condition)?'<i class="rare-cue"></i>':''
      return `<button aria-label="${text}" data-act="spot:${i}" class="${cls}" style="${pos}">
      ${live?roamingArt(p):bedArt(p)}${cue}<span class="tip">${hint?'点击挖沙':text}</span></button>`
    })
  })
  const trap=s.trap?.site===s.site?s.trap:null
  update('trap',trap&&[trap.x,trap.y].join('/'),trap?()=>btn('trap',sprite(4,65)+'<b class="bubbles"></b>','spot cage','查看地笼').replace('<button',`<button style="left:${s.trap.x}%;top:${s.trap.y}%"`):null)
  if(rebuild){
    layer.innerHTML=batch.join('')
    let node=layer.firstElementChild
    for(const item of spotNodes.values()){
      item.node=node
      spotObserver?.observe(node)
      node=node.nextElementSibling
    }
  }
}
function splash(p,won){
  const effect=document.createElement('div')
  effect.className='splash'
  effect.style.left=p.x+'%';effect.style.top=p.y+'%'
  effect.innerHTML=(won?animal(p.id,76):'')+'<span class="spark"></span>'.repeat(4)
  el('scene').append(effect)
  setTimeout(()=>effect.remove(),850)
}
const walker=makeWalker(el('rig'))
const waterMotion=makeWaterMotion()
let motionFrame=0
function cancelWalk(){
  cancelAnimationFrame(motionFrame)
  el('player').classList.remove('walking','posed','reaching')
  el('spots').querySelector('.looking')?.classList.remove('looking')
  busy=false
}
function walk(x,y,then,faceX=x){
  if(busy)cancelWalk()
  el('spots').querySelector('.intro')?.classList.remove('intro')
  if(s.site===2){
    y=bound(y,7,91)
    x=marshX(x,y)
  }
  if(tooDeep(x,y)){
    if(!then)notify('水太深了，别再往里走啦！等退潮再来')
    y=safeY(x)
  }
  busy=true
  recenter()
  const player=el('player'),scene=el('scene'),w=scene.clientWidth,h=scene.clientHeight
  const startX=px,startY=py,dx=x-px,dy=y-py,size=player.offsetWidth
  const obstacles=s.site===1||s.site===2?patch(s)
    .filter(q=>['rock','ledge','roots','log','whelk','mussel'].includes(q.bed))
    .map(q=>({x:q.x*w/100,y:q.y*h/100})):[]
  const path=footpath({x:px*w/100,y:py*h/100},{x:x*w/100,y:y*h/100},w,h,size,obstacles)
  const displaySize=player.getBoundingClientRect().width
  const route=planRoute(dx*w/100,dy*h/100,size,displaySize)
  const dive=s.site>=3,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const duration=reduce?0:dive?Math.min(3400,route.duration*.65):Math.min(5400,route.duration)
  const start=performance.now()
  let nextPrint=1
  function place(f){
    const pos=path(f)
    px=pos.x*100/w;py=pos.y*100/h
    py=Math.max(py,safeY(px))
    if(s.site===2)px=marshX(px,py)
    player.style.left=px+'%';player.style.top=py+'%'
    if(view.follow)followPlayer()
    else{if(s.lampOn)placeLight();el('here').style.left=px+'%';el('here').style.top=py+'%'}
  }
  function frame(now){
    const t=duration?clamp01((now-start)/duration):1
    if(t===1){
      place(1)
      player.classList.remove('walking')
      if(!dive&&!reduce){
        const facing=then?planRoute(faceX>x?1:-1,1,size):route
        player.classList.toggle('posed',walker.paint(poseAt(facing,0)))
      }
      el('body').style.transform=(then?faceX>x:dx>0)?'scaleX(-1)':''
      busy=false
      if(!then)save()
      then?.()
      return
    }
    const beat=beatAt(route,t)
    place(dive?smooth(t):beat/route.count)
    if(dive)player.classList.add('walking')
    if(!dive){
      const pose=poseAt(route,beat)
      if(walker.paint(pose))player.classList.add('walking','posed')
      while(nextPrint<=beat+.39&&nextPrint<route.count){
        const side=nextPrint%2?-1:1,f=nextPrint/route.count
        const contact=path(f)
        tracks.push([contact.x*100/w+side*6*route.z*displaySize/w,
          contact.y*100/h+(5-side*6*route.x*depth)*displaySize/h,now,Math.atan2(dy*h,dx*w)])
        nextPrint++
      }
    }
    motionFrame=requestAnimationFrame(frame)
  }
  el('body').style.transform=dx>0?'scaleX(-1)':''
  frame(start)
}
function stop(){
  auto=false;clearTimeout(timer)
}
function blocked(){
  if(!free(s))return '背包已满，去市场售卖或回小屋制作标本'
  if(s.energy<cost(s))return '体力不足，打开背包吃料理或回小屋休息'
}
// Stand on the near side, reach toward the substrate, then settle back.
function examine(marker,done){
  const player=el('player'),scene=el('scene'),size=player.offsetWidth
  const dive=s.site>=3
  const spacing=Math.min(size*.41,scene.clientWidth*.115)
  function approachCost(side){
    const tx=marker.offsetLeft-side*spacing
    if(s.site===2){
      const x=tx*100/scene.clientWidth
      if(marshX(x,marker.offsetTop*100/scene.clientHeight)!==x)return Infinity
    }
    if(tx<scene.clientWidth*.065||tx>scene.clientWidth*.97)return Infinity
    let score=Math.abs(tx-px*scene.clientWidth/100)
    for(const node of el('spots').querySelectorAll('.rock,.ledge,.log,.roots,.grotto,.table')){
      if(node===marker)continue
      score+=Math.max(0,spacing-Math.hypot(tx-node.offsetLeft,marker.offsetTop-node.offsetTop))*3
    }
    return score
  }
  const right=approachCost(1)<=approachCost(-1)
  const facing=right?1:-1
  const x=(marker.offsetLeft-facing*spacing)*100/scene.clientWidth
  const y=marker.offsetTop*100/scene.clientHeight+Math.min(3,size*8/scene.clientHeight)
  const approach=Math.hypot(x-px,(y-py)*scene.clientHeight/scene.clientWidth)*scene.clientWidth/100
  function inspect(){
    if(reducedMotion())return done()
    busy=true
    const start=performance.now()
    marker.classList.add('looking')
    player.classList.add('reaching')
    player.style.setProperty('--side',facing)
    el('body').style.transform=right?'scaleX(-1)':''
    function pose(now){
      const t=clamp01((now-start)/600)
      if(!dive)player.classList.toggle('posed',walker.paint(searchPose(facing,Math.sin(t*Math.PI))))
      if(t<1){motionFrame=requestAnimationFrame(pose);return}
      busy=false
      marker.classList.remove('looking')
      player.classList.remove('reaching')
      done()
    }
    pose(start)
  }
  if(approach<10){recenter();inspect()}
  else walk(x,y,inspect,marker.offsetLeft*100/scene.clientWidth)
}
function searchBare(p,marker){
  if(p.checked||p.gone){notify('这里已经找过了');return}
  examine(marker,()=>{
    if(!inspectEmpty(s,p))return
    sound('dig')
    if(!auto){
      const msg=p.bed==='rock'?'石下只有湿沙':s.site>=3?'水流掠过，没有动静':s.site===2?'泥面上只剩旧痕':'没有发现，换一处看看'
      notify(markStone(s,p)?'石下只有湿沙，再点一下把石头放回原位':msg+' · 2 分钟')
    }
    draw()
    if(auto)timer=setTimeout(autoNext,400)
  })
}
let remindedHandsOn=false
function autoTaskWarning(id){
  if(!s.story||remindedHandsOn)return ''
  const q=errands.find(q=>q.manual&&available(s,q)&&taskSpecies[q.id]?.includes(id)&&
    !s.story[q.id]?.includes?.(id))
  if(!q)return ''
  remindedHandsOn=true
  return '「'+q.name+'」需亲手捕获，自动赶海不计任务进度'
}
function gather(i,hit=false){
  const p=patch(s)[i]
  if(!p)return
  if(tooDeep(p.x,p.y))return notify('水太深了，等退潮后再来找吧')
  if(wet(s,p))return
  const marker=el('spots').querySelector('.n'+i)
  if(!marker)return
  if(!auto&&canReplace(s,i))return examine(marker,()=>{if(canReplace(s,i))command('returnRock')})
  if(!visible(s,p))return searchBare(p,marker)
  const a=species[p.id],actor=animals.get(p),habitat=habitats[p.sign]
  if(blocked()){stop();hud();notify(blocked());return}
  if(!chance(s,a)){
    const reason=a.tool===1&&shovelLocked(s)?'先到小屋工具架领取沙铲':'需要'+tools[a.tool].name+' '+rank[a.need]+' 级，当前'+(s.lv[a.tool]?'为 '+rank[s.lv[a.tool]]+' 级':'未持有')
    return notify(sprite(a.tool,32)+a.name+' · '+reason)
  }
  if(s.tool!==a.tool){s.tool=a.tool;hud()}
  const scene=el('scene')
  const target=()=>({x:marker.offsetLeft*100/scene.clientWidth,y:marker.offsetTop*100/scene.clientHeight})
  const {x,y}=target()
  function settle(bonus=0){
    const result=attempt(s,p,bonus,!auto)
    if(!result)return
    if(result.reveal){
      sound('dig')
      if(!auto){flee(actor);notify(wearing(s,2)?'它没有逃跑，点一下'+a.name:'快点一下正在横跑的'+a.name+'！')}
    }else{
      sound(result.won?'get':'fail')
      const scale=marker.getBoundingClientRect().width/marker.offsetWidth
      splash({id:p.id,x:x+(actor?.x||0)*scale*100/scene.clientWidth,y:y+(actor?.y||0)*scale*100/scene.clientHeight},result.won)
      const msg=result.won?encounter(a,s.individuals.at(-1)):a.name+(wearing(s,2)?' 捕捉失败':' 逃走了')
      const reminder=auto&&result.won?autoTaskWarning(p.id):''
      if(reminder)notify(reminder)
      notify(msg+(result.damage?' · 受伤 −'+result.damage+' 体力':''))
    }
    draw()
    if(guide.open)showGuideStep(guideStep+1)
    if(auto)timer=setTimeout(autoNext,result.reveal?480:1100)
  }
  if(!auto&&actor){
    const near=distanceTo(actor)<=reach()
    const nearbyHome=Math.hypot(marker.offsetLeft-px*scene.clientWidth/100,marker.offsetTop-py*scene.clientHeight/100)<reach()+20
    if(hit&&['peek','dash','roam'].includes(actor.mode)&&(near||nearbyHome)){
      return settle(actor.mode==='roam'?6:15)
    }
    if((near||nearbyHome)&&(actor.kind!=='rock'||p.opened))return coax(actor)
  }
  const interact=()=>{
    if(!auto){
      if(actor&&(actor.kind!=='rock'||p.opened))return coax(actor)
      if(!actor&&habitat&&!p.opened){
        p.opened=true;sound('dig');draw()
        const hint={track:'顺着沙痕找到螺，点它挖出',brush:'拨开叶片，点露出的贝壳',find:'找到了，点一下取下'}
        notify(hint[habitat[2]]||'找到了，点一下收取');return
      }
    }
    settle(p.opened&&!auto?8:0)
  }
  if(actor&&actor.mode!=='rest'||p.opened){
    const dist=Math.min(13,55/scene.clientWidth*100)
    walk(x+(x>px?-dist:dist),y+15/scene.clientHeight*100,interact,x)
  }else examine(marker,interact)
}
function autoNext(){
  if(!auto)return
  const rows=patch(s)
  const candidates=rows.map((p,i)=>({i,p,d:Math.hypot(p.x-px,p.y-py)}))
    .filter(({p})=>!tooDeep(p.x,p.y))
    .filter(({p})=>visible(s,p)?chance(s,species[p.id]):searchable(s,p)&&!p.checked)
    .sort((a,b)=>a.d-b.d)
  const target=candidates.find(({p})=>visible(s,p))
  const i=target?(candidates[0].d<target.d*.58?candidates[0].i:target.i):-1
  if(i<0||blocked()){
    stop();draw();notify(blocked()||'这片找完了，点时钟等下一轮潮水');return
  }
  gather(i)
}
const headings={diary:'爷爷的日记',narrative:'潮间手记',town:'小镇居民',television:'海岸电视台',calendar:'赶海日历',gossip:'码头闲聊',jukebox:'海岸音乐盒',museum:'海洋博物馆',kitchen:'小屋厨房',map:'出海地图',market:'海港市场',cabinet:'标本与珍藏',bed:'休息',rack:'工具架',tank:'水族箱',book:'潮间图鉴',medal:'我的成就',bag:'我的背包',trap:'我的地笼',time:'潮汐时钟',help:'潮间日记',updates:'更新记录'}
function closeMenu(){
  sheetObserver?.disconnect()
  if(menu==='museum'&&leaveMuseumPage())return
  if(menu==='book'&&taskOrigin)return returnToTask()
  if(menu==='narrative'&&tab==='photo'&&photoOrigin)return putPhotoBack()
  if(arranging)return finishLayout()
  if(el('panel').classList.contains('watching'))return zoomTank(false)
  if(!el('house').hidden)return menu==='home'?leaveHouse():showHouse()
  clearAquarium()
  menu='';el('cover').hidden=true;draw()
}
function openMenu(id,section='',index=0,keepScroll=false){
  if(id==='updates'&&unread){
    unread=false
    try{localStorage.setItem(readKey,releaseVersion)}catch{}
  }
  stop();hud()
  if(tour){
    cancelAnimationFrame(tour.walk)
    tour.rig=null
    if(id!=='museum')tour=null
  }
  if(menu!==id)el('messages').replaceChildren()
  const old=keepScroll?el('paper')?.scrollTop||0:0
  if(id!=='book')taskOrigin=null
  const openingBook=(id==='diary'||id==='narrative')&&!['diary','narrative'].includes(menu)
  el('panel').classList.toggle('openingBook',openingBook)
  menu=id;tab=section;selected=index
  soundscape.sync()
  el('cover').hidden=false
  el('house').inert=true
  el('panel').innerHTML=`<header><h2 id="heading">${headings[id]}</h2>${['market','map','bag','tank'].includes(id)?money(s.gold):''}${btn('close',icon('close',17),'mini','关闭')}</header><div id="paper">${pages[id]()}</div>`
  if(id==='museum'&&section==='room')bindMuseumRoom()
  bindTaskSheet()
  bindAquarium(el('paper'))
  el('paper').scrollTop=old
  if(!el('house').hidden)save()
  if(index&&id==='market'&&!keepScroll)el('gear'+index)?.scrollIntoView({block:'nearest'})
}
function refresh(){save();openMenu(menu,tab,selected,true)}
const action=(cmd,label,disabled=false,cls='')=>btn(cmd,label,'action '+cls,'',disabled)
const tabs=options=>'<div class="tabs">'+options.map(([key,label])=>btn('tab:'+key,label,tab===key?'active':'')).join('')+'</div>'
const owned=()=>species.filter(a=>s.bag[a.id])
const sumSell=()=>owned().reduce((v,a)=>v+(a.latin?expendable(s,a.id)*sellPrice(s,a):0),0)
function bidHint(a){
  if(!a.bid)return ''
  const [site,bonus]=a.bid
  const label=s.site===site?'本站高价':sites[site].name+'收购'
  return '<small class="bidHint">'+label+' · '+sellPrice(s,a,site)+' 金币（+'+bonus+'%）</small>'
}
function treasureGuide(a){
  if(a.latin)return ''
  return '<div class="treasureHint"><b>拾珍手记</b><small>'+
    (a.site==null?'沿海岸寻找金色闪光。':'在'+sites[a.site].name+a.habit+'寻找金色闪光，换潮后再来碰碰运气。')+
    '</small>'+bidHint(a)+(a.bid&&s.premiumSales[a.id]?'<small>✓ 已在高价市场售出过</small>':'')+'</div>'
}
function marketBid(){
  const a=localTreasures.find(v=>v.bid?.[0]===s.site)
  return a?btn('detail:'+a.id,sites[s.site].name+'高价收购 · '+a.name+'　'+sellPrice(s,a)+' 金币 ›','museumLink'):''
}
function inventory(mode){
  return (owned().length?owned().map(a=>{
    const i=a.id,n=expendable(s,i),locked=s.bag[i]-n,items=bagRecords(s,i)
    const control=mode==='home'?action('mount:'+i,s.show[i]?'已陈列':a.latin?'制成标本':'放入展柜',s.show[i]>0||!n):
      mode==='sell'?action('sell:'+i,'卖一个',!n)+action('all:'+i,'全卖 '+money(sellPrice(s,a)*n),!n,'gold'):action('detail:'+i,'查看图鉴')
    return '<div class="row catchRow">'+animal(i,54)+'<div><b>'+(items.some(r=>r.star)?'<span class="special">★ </span>':'')+a.name+(neededForTask(s,i)?'<span class="needed">任务需要</span>':'')+' × '+s.bag[i]+'</b>'+
      '<small>'+badge(a)+' '+a.group+' · 单价 '+sellPrice(s,a)+' 金币'+(locked?' · 已保护 '+locked+' 只':'')+'</small>'+
      bidHint(a)+(a.latin&&items.length<s.bag[i]?'<small>旧藏 '+(s.bag[i]-items.length)+' 只 · 未测量</small>':'')+
      (items.length?'<small>'+recordLine(items.at(-1))+'</small>':'')+'</div>'+control+'</div>'+bagDetails(a,mode)
  }).join(''):'<div class="empty">'+sprite(15,72)+'背包还是空的，去海边看看吧。</div>')
}
const pages={
  diary:diaryView,narrative:narrativeView,town:townView,
  television:tvView,calendar:plannerView,gossip:gossipView,
  jukebox:jukeboxView,
  museum:museumView,
  map(){
    return `<p>选择海域后乘车或乘船前往，票价含返程。市场和小屋可随时免费打开。</p>${action("museum","参观海洋博物馆")}<p>潜水时，等待也耗氧。回小屋可免费补满氧气，耗尽后会自动回月牙湾。</p>`+sites.map(a=>{
      const here=s.site===a.id,locked=s.lv[5]<a.dive,arrival=s.time+(here?0:travelMinutes[a.id])
      return `<div class="row place"><div class="thumb" style="${background(a.id)}"></div><div><b>${a.name} · ${a.type}</b><small class="arriveForecast">${here?'现在':clock(arrival)+' 抵达'} · ${weatherPhrase(s,a.id,arrival)}</small><small>已记录 ${a.ids.filter(i=>species[i].latin&&s.found[i]).length} / ${a.ids.filter(i=>species[i].latin).length} 种</small><small>${a.region}　${a.boat} ${a.fare? a.fare+' 金币':'免费'}</small><small>${a.hint}</small>${a.dive?'<small>生物售价 +'+diveBonus[a.id]+'%'+(locked?'':' · 满瓶 '+airSupply(s,a.id)+' 分钟')+'</small>':''}</div>
        ${locked?action('gear:5','需潜具 '+rank[a.dive],false,'gold'):action('go:'+a.id,here?'所在地':s.gold<a.fare?'金币不足':a.dive?'潜水':'出发',here||s.gold<a.fare)}</div>`
    }).join('')
  },
  market(){
    if(!tab)tab='gear'
    return btn('town:0','小镇居民　·　阿潮　小葵　阿岚　林伯　艾玛 ›','museumLink')+btn('gossip','码头闲聊　·　打听自然事件 ›','museumLink')+tabs([['gear','装备商店'],['local','当地特产'],['sell','售卖收获']])+(tab==='local'?localShop():tab==='gear'?lampRow()+tools.map(a=>{
      const i=a.id,lv=s.lv[i],gold=price(s,i)
      if(i===1&&shovelLocked(s))return shovelRow()
      if(i===5&&diveLesson(s))return '<div class="row" id="gear5">'+sprite(5,48)+'<div><b>潜具 · '+rank[lv]+'</b><small>'+diveLesson(s)+'</small></div>'+action('diary','看日记')+'</div>'
      return `<div id="gear${i}" class="row ${i===selected?'focus':''}">${sprite(i,48)}<div><b>${a.name}　${rank[lv]}</b><small>${a.desc}${i===5&&lv<3?'<br>下一级满瓶 · 浅潜 '+[180,240,300][lv]+' 分钟'+(lv?'，深潜 '+[0,195,255][lv]+' 分钟':''):''}</small></div>
      ${i===4&&lv&&pendingQuest(s,'net')?action('checkNet','检查地笼'):''}${action('buy:'+i,lv===3?'已满级':(lv?'升级 ':'购买 ')+money(gold),lv===3||s.gold<gold,'gold')}</div>`
    }).join(''):marketBid()+`<div class="summary">一键售卖保留珍藏和保护个体 ${action('sellBio','卖出未保护生物 '+money(sumSell()),!sumSell())}</div>`+inventory('sell'))
  },
  kitchen:kitchenView,
  bag(){
    if(!tab)tab='catch'
    const strip=tabs([['catch','收获'],['food','料理 · '+count(s.food)],['charms','随身道具']])
    if(tab==='food')return strip+foodView()
    if(tab==='charms')return strip+charmView()
    return strip+(s.story?.done.deliverMail!=null?btn('roll','水下相机 · 展开「查看个体」可拍照放归 ›','museumLink'):'')+`<div class="summary">已用 ${count(s.bag)} / ${cap(s)} 格 ${action('market:sell','去售卖')}${action('cabinet:make','做标本',false,'gold')}</div>`+inventory('bag')
  },
  tank:tankView,
  rack:rackView,
  bed(){
    if(!s.layout.bed)return '<p>床已收起，无法休息。把床摆回小屋就能恢复体力。</p>'+action('restoreBed','摆回床')
    return `<div class="row rest">${sprite(8,72)}<div><b>第 ${day(s.time)} 天　体力 ${s.energy} / 100</b><small>睡到${s.time%1440<420?"今天":"明天"}早上 07:00，恢复全部体力。</small></div>${action('sleep','休息一晚')}</div>`
  },
  cabinet(){
    if(!tab)tab='shelf'
    return tabs([['shelf','标本与珍藏 · '+(count(s.show)+count(s.souvenirs))],['make','制作与陈列']])+
      (pendingQuest(s,'caseCrab')?reefCrabs.filter(id=>s.show[id]).map(id=>action('reviewCrab:'+id,'重新题签 · '+species[id].name)).join(''):'')+
      (tab==='make'?'<p>每种可陈列一件。展开「挑选标本」可以指定个体，标本无法取回。</p>'+inventory('home'):
      `<div class="shelf">${souvenirs.map((name,id)=>s.souvenirs[id]?'<div class="display souvenir">'+provision(10+id,60)+name+'<small>'+sites[id].name+'</small></div>':'').join('')}${species.filter(a=>s.show[a.id]).map(a=>btn('detail:'+a.id,animal(a.id,70)+a.name+(s.mounts[a.id]?'<small>'+recordLine(s.mounts[a.id])+'<br>'+stamp(s.mounts[a.id])+'</small>':''),'display')).join('')}${btn('tab:make','＋<small>添加展品</small>','display new')}</div>`)
  },
  book(){
    if(!tab)tab='全部'
    const list=species.filter(a=>tab==='全部'||a.group===tab||
      tab==='星标'&&s.records[a.id]?.stars.length||tab==='本地'&&sites[s.site].ids.includes(a.id)||tab==='限定'&&(windows[a.id]!=null||a.condition))
    if(!list.some(a=>a.id===selected))selected=list[0].id
    const a=species[selected],seen=s.found[selected],limited=windows[selected]!=null
    const places=sites.filter(v=>v.ids.includes(a.id)),site=places[0]
    const page=Math.floor(list.indexOf(a)/12),start=page*12
    const eligible=s.lv[a.tool]>=a.need&&s.lv[5]>=site.dive
    const wait=(windows[selected]*60-s.time%1440+1440)%1440
    const current=s.site===site.id&&inWindow(s,selected)
    const area=limited?patch(s).find(p=>p.id===a.id&&!p.gone):null
    const tip=!eligible?'升级装备后才能发现':site.id!==s.site?'前往'+site.name:
      !current?'下一次出没 '+clock(s.time+wait):area?'留意'+['中部','西南侧','东北侧','西北侧','东南侧'][area.zone]+'的微光':'本轮已结束'
    return btn('museumList','海洋博物馆 · 已捐 '+count(s.donations)+' / '+marineLife.length+'　捐赠名录 ›','museumLink')+tabs(['全部','本地','限定','贝类','蟹类','虾类','鱼类','珍藏',...(Object.values(s.records).some(b=>b.stars.length)?['星标']:[])].map(k=>[k,k]))+
    `<div class="pagination">记录 ${list.filter(v=>s.found[v.id]).length} / ${list.length}
    ${list.length>12?btn('page:'+(list[start-12]?.id||0),'‹','turn','上一页',!page)+(page+1)+' / '+Math.ceil(list.length/12)+btn('page:'+(list[start+12]?.id||0),'›','turn','下一页',start+12>=list.length):tab==='限定'?'满足时段与装备才会出现':''}</div>
    <div class="book"><div class="grid">${list.slice(start,start+12).map(a=>btn('select:'+a.id,animal(a.id,45)+(s.records[a.id]?.stars.length?'★ ':'')+a.name+badge(a),(s.found[a.id]?'':'unknown ')+(selected===a.id?'active':''))).join('')}</div>
    <article>${taskOrigin?action('backTask','‹ 返回任务'):''}${animal(a.id,100)}<h3>${a.name} ${badge(a)}</h3><i>${a.latin||'海岸珍藏'}</i>
    ${a.latin?donationButton(a):""}<p>${a.note}</p>
    <div class="fieldSigns"><small>出没　${places.map(v=>v.name).join('、')}</small>
    <small>线索　${a.habit} · ${a.condition?.trace||clues[a.sign]}</small><small>工具　${tools[a.tool].name} ${rank[a.need]} 级${site.dive?' · 潜具 '+rank[site.dive]:''}</small></div>
    ${limited?'<div class="window">'+windowLabel(selected)+'<br>'+tip+
      (eligible&&s.site===site.id&&!current?action('wait:'+wait,el('house').hidden&&s.air!=null&&wait>=s.air?'等候将返岸':'等到出没'):'')+'</div>':''}
    ${treasureGuide(a)}${diaryHint(a)}${weatherHint(a)}
    ${fieldRecord(a)}
    <small>基础成功率　${chance(s,a)}%　${money(sellPrice(s,a))}</small>
    <small>${seen?'累计收获 '+seen+' 件 · 背包 '+s.bag[selected]+' 件':'尚未收获'} ${a.hurt?' · 当心受伤':''}</small>${a.url?'<a href="'+a.url+'" target="_blank" rel="noopener noreferrer">查阅物种资料 ↗</a>':''}</article></div>`
  },
  medal(){
    return `<p>已获得 ${achieved.filter(Boolean).length} / ${medals.length} 枚　·　累计销售 ${money(s.sales)}</p>`+medals.map(([name,desc,,progress,cell],i)=>
      `<div class="row ${achieved[i]?'':'unknown'}">${cell==null?sprite(11,43):sprite(cell,43,'animal portraitArt treasures')}<div><b>${name}</b><small>${desc}${progress?' · '+progress(s):''}</small></div><strong>${achieved[i]?'已达成':'未达成'}</strong></div>`).join('')
  },
  trap(){
    const t=s.trap
    return `<div class="empty">${sprite(4,90)}地笼 ${rank[s.lv[4]]} · ${sites[t?t.site:s.site].name}
    <p>${t?(t.ready<=s.time?'可以收笼了，笼内还有 '+t.loot.length+' 件收获。':'还需等待 '+(t.ready-s.time)+' 分钟，可继续赶海或点时钟等待。'):'投放消耗 '+trapCost(s)+' 体力，'+trapMinutes(s)/60+' 小时后回到这里收笼。<br>本次可容纳 '+(s.lv[4]+1)+' 只虾蟹，种类由地点、时段和笼级决定。'}</p>
    ${airWarning()}${!t?action('drop',s.energy<trapCost(s)?'体力不足':'投放地笼',s.energy<trapCost(s)):t.site!==s.site?action('map','前往'+sites[t.site].name):t.ready>s.time?action('wait:'+(t.ready-s.time),'等到收笼'):action('haul',free(s)?'收取虾蟹':'背包已满',!free(s))}
    ${action('gear:4','查看地笼升级',false,'gold')}</div>`
  },
  time(){
    const min=s.time%1440
    return `<div class="empty">${icon(dark(s.time)?'moon':'sun',54)}第 ${day(s.time)} 天　${clock(s.time)} · ${stages[phase(s.time)]}</div>
      ${coastReport()}
      ${s.lastReport?action('reviewDay','翻看第 '+s.lastReport.day+' 天的结算'):''}
      ${airWarning()}<div class="cycle">${stages.map((v,i)=>'<div class="'+(phase(s.time)===i?'active':'')+'">'+v+'<small>'+clock(360+180*i)+' / '+clock(1080+180*i)+'</small></div>').join('')}</div>
      <p>每天两次低潮。涨潮后，靠海的沙孔和礁石会被淹没，退潮时重新露出。每次换潮都会出现新线索。17:30 起天色渐暗，20:00 后一片漆黑。04:30 起天渐亮，06:00 自动关灯。可在市场购买防水头灯。</p>
      <div class="summary">${action('wait:60','等 1 小时')}${action('wait:'+(180-s.time%180),'等到'+stages[(phase(s.time)+1)%4])}${action('wait:'+(dark(s.time)?(1800-min)%1440:1080-min),dark(s.time)?'等到白天':'等到夜晚',false,'gold')}</div>`
  },
  updates(){
    return '<div class="releases">'+notes.innerHTML+'</div>'
  },
  help(){
    return `<div class="guide"><div class="summary">${activeSlot>0?'存档 0'+activeSlot:'临时试玩'} · ${s.mode==='story'?'故事':'自由'}模式 ${activeSlot>0?action('switchSlot','保存并切换'):''}${s.story?action('diary','爷爷的日记'):''}</div><h3>海边的一天</h3>
      <div class="summary">${action('music','配乐 · '+(s.music?'开':'关'))}${action('ambience','环境音 · '+(s.ambience?'开':'关'))}<small>${s.sound?'点按可单独切换，操作音效不受影响。':'当前已静音，回到海边点喇叭可恢复声音。'}</small></div>
      ${guide.showModal?'<div class="summary">'+action('replayGuide','重温新手引导')+'<small>在练习中体验完整的一天，不影响存档。</small></div>':''}
      <div class="summary">${action('updates','更新记录 · '+releaseVersion+(unread?'　新':''))}</div>
      <p>拖动画面、滚轮或方向键可查看周围。点击空地走过去，点小地图回到角色。白框表示视野，红点是你，金点是地笼。<br>点击冒泡的双孔挖沙。同一片礁滩里只有少数石头下藏着蟹。留意缝边的细小动静，翻石后赶紧点横跑的蟹。空查用时 2 分钟，不扣体力。走动会惊动附近的鱼虾和沙蟹，站在洞边不动，等它们探头再点。</p><p>点桌珊瑚放下诱饵，点水草拨开叶片，观察藤壶旁的螺尖。图鉴里的「限定」列出 16 种只在特定时段、海域和装备等级下出现的生物。</p>
      <p>按 1–6 或点击底栏选工具。拿错时会自动换上合适的工具。自动赶海会自己找线索和换工具，打开菜单可暂停。</p>
      <p>在海边每 5 秒流逝 1 分钟，打开菜单或切到后台暂停。每次捕捉另用 15 分钟，消耗 ${cost(s)} 点体力。蟹螯和龙虾的棘刺可能伤人。地笼要等 ${trapMinutes(s)/60} 小时，右上角可快进。</p>
      <p>月牙湾涨潮和高潮时留意水深。潜水时氧气随游戏时间消耗，剩余 30 分钟时氧气条变红。升级潜具可加 60 分钟。耗尽后带着收获免费返回月牙湾，原来的地笼会留在海里。</p>
      <p>点市场的「当地特产」买料理、纪念品和随身道具。点头像或背包更换道具，同时只能佩戴一件。点背包的「料理」恢复体力，厨房可以用鱼虾做饭。</p>
      <p>进小屋后，点地板走动，左右滑动查看家具。点缸放养对应海域的生物，点标本柜制作标本，点工具架换装备，点「布置」拖动或收起家具，床摆出来才能休息。</p>
      <p>从小屋或地图参观海洋博物馆。在图鉴或捐赠名录中，每个品种可捐赠一次，需从背包扣除 1 只。缸里的生物要先取回。</p>
      <p>背包装满就去市场售卖，或回家制成标本。买鱼叉能捕鱼，买潜具后从地图潜入珊瑚礁，升级可去深水区。回小屋睡一晚可恢复体力。</p>
      <small>${storageOK?'进度自动保存在此设备。':'当前存储不可用，退出后进度可能丢失。'} 海域、潮时、稀有度、价格与成功率均为游戏设定。图鉴附有物种参考资料。</small></div>`
  }
}

function chooseTool(i){
  if(i===1&&shovelLocked(s))return notify('沙铲还在小屋工具架上，跟随序章领取')
  if(!s.lv[i])return openMenu('market','gear',i)
  if(i===4)return openMenu('trap')
  if(i===5)return openMenu('map')
  s.tool=i;draw();notify(sprite(i,28)+' '+tools[i].name+' '+rank[s.lv[i]]+' · '+tools[i].desc)
}
function command(key,hit=false){
  if(el('seaMemory').open)return
  if(!activeSlot||tideParcel.open||discovery.open||saleCheck.open||comic.open||menu==='voyage'||daily.open)return
  if(key==='recenter'){recenter();return}
  if(busy&&key!=='sound')cancelWalk()
  const [cmd,arg]=key.split(':'),i=+arg
  if(cmd==='music'||cmd==='ambience'){
    s[cmd]=!s[cmd]
    soundscape.wake()
    return refresh()
  }
  if(cmd==='sound'){
    s.sound=!s.sound
    if(!s.sound)soundscape.pause();else sound()
    save();hud();return
  }
  sound()
  if(cmd==='auto'){
    if(auto){stop();draw();return}
    if(busy||menu)return
    remindedHandsOn=false
    const task=s.story&&nextTask()
    if(task?.manual)notify('「'+task.name+'」需亲手捕获，自动赶海不计进度')
    auto=true;draw();autoNext();return
  }
  if(auto){stop();draw()}
  if(['meal','souvenir','charm','wear','eat','cook'].includes(cmd))return supplyCommand(cmd,i)
  if(roomCommand(cmd,key)||museumCommand(cmd,i)||storyCommand(cmd,arg,i))return
  if(cmd==='protect'){
    const r=s.individuals.find(v=>v.serial===i)
    if(!r)return
    r.locked=!r.locked
    const fold=el('paper').querySelector('[data-act="'+key+'"]')?.closest('details')
    const y=el('paper').scrollTop
    refresh()
    if(fold)el('paper').querySelector('[data-act="'+key+'"]').closest('details').open=true
    el('paper').scrollTop=y
    notify(r.locked?'已保护，出售、烹饪与捐赠会跳过它':'已取消保护，可用于出售、烹饪和捐赠')
    return
  }
  if(cmd==='listen'){
    if(menu!=='jukebox'||!s.layout.jukebox||i!==-1&&!s.visits.includes(i))return
    s.song=i===-1?null:i
    s.sound=s.music=true
    soundscape.wake()
    return refresh()
  }
  if(['channel','date','pinEvent','addPlan','unplan','until','talk'].includes(cmd))return plannerCommand(cmd,i)
  if(cmd==='reviewDay')return showReport(true)
  if(['kitchen','television','calendar','cabinet'].includes(cmd)&&el('house').hidden)showHouse()
  if(cmd==='home')return showHouse()
  if(cmd==='tank')return openMenu('tank','',i)
  if(pages[cmd])return openMenu(cmd,arg)
  switch(cmd){
    case 'replayGuide':return startGuide(true)
    case 'close':return closeMenu()
    case 'observe':return zoomTank(!el('panel').classList.contains('watching'))
    case 'leave':return leaveHouse()
    case 'unlock':
      if(!buyTank(s,i))return
      sound('sell');notify(aquariums[i].name+' 已安放')
      return openMenu('tank','stock',i)
    case 'stock':case 'take':{
      const adding=cmd==='stock'
      if(!(adding?stockTank:retrieveTank)(s,selected,i,key.split(':')[2]===undefined?undefined:Number(key.split(':')[2])))return
      sound('get');notify(species[i].name+(adding?' 已放养':' 已放回背包'))
      return openMenu('tank',adding?'watch':'take',selected)
    }
    case 'inhabitant':
      el('tankNote').textContent=species[i].name+' · '+species[i].note
      return
    case 'equip':
      if(i>=4||!s.lv[i])return
      s.tool=i;notify('已带上'+tools[i].name);return refresh()
    case 'lampLater':
      s.lampPrompt=lampNight(s.time);hud();save();return
    case 'toggleLamp':case 'lightNow':
      setLamp(s,cmd==='lightNow'||!s.lampOn)
      if(menu)closeMenu()
      else{lightCoast();hud();save()}
      if(s.lampOn)notify(dark(s.time)?'站稳脚步，等鱼虾游进光圈':'头灯已开，天暗时就能看到光圈')
      return
    case 'buyLamp':
      if(!buyLamp(s))return
      selected=7;sound('sell');notify('防水头灯 '+rank[s.lamp]+' 级 · 点小地图下的头灯开关')
      return refresh()
    case 'gear':return openMenu('market','gear',i)
    case 'detail':return openMenu('book','全部',i)
    case 'tab':return openMenu(menu,arg,menu==='tank'?selected:0)
    case 'page':return openMenu('book',tab,i)
    case 'select':
      openMenu('book',tab,i,true)
      if(matchMedia('(max-width:760px)').matches)el('paper').querySelector('article').scrollIntoView({block:'nearest'})
      return
    case 'tool':return chooseTool(i)
    case 'spot':return gather(i,hit)
    case 'go':{
      const from=s.site
      if(!travel(s,i))return
      cancelWalk()
      px=landing(i).x;py=landing(i).y;tracks=[]
      el('player').style.left=px+'%';el('player').style.top=py+'%'
      if(!el('house').hidden)leaveHouse()
      else closeMenu()
      return sail(from,i)
    }
    case 'buy':
      if(!buy(s,i))return
      selected=i;sound('sell');notify(sprite(i,32)+' 已获得 '+tools[i].name+' '+rank[s.lv[i]]+' 级'+(i===5&&s.air!=null?' · 氧气 +60 分钟':''))
      if(i<4)s.tool=i
      return refresh()
    case 'sellBio':case 'sell':case 'all':return requestSale(cmd,i)
    case 'mount':
      if(!mountCatch(s,i,key.split(':')[2]===undefined?undefined:Number(key.split(':')[2])))return
      sound('get');notify(species[i].name+' 已放入展柜')
      save();return openMenu('cabinet','shelf')
    case 'sleep':
      if(!restAtHome(s))return notify('床已收起，无法休息')
      checkWater()
      notify('早上好，体力已恢复');return closeMenu()
    case 'wait':
      if(el('house').hidden)advance(s,i)
      else advanceClock(s,i)
      if(s.air===0){checkWater();return closeMenu()}
      if(menu==='trap'){save();return openMenu('trap')}
      notify(clock(s.time)+' · '+stages[phase(s.time)]+'，'+(dark(s.time)?'夜行生物更活跃':'天光明亮'))
      return closeMenu()
    case 'drop':{
      const x=px+(px>50?-1:1)*60/view.width*100
      if(tooDeep(x,py))return notify('水太深了，请回到浅水处下笼')
      if(drop(s,s.site===2?marshX(x,py):x,py)){notify('地笼已投放 · '+clock(s.trap.ready)+' 可收笼');return closeMenu()}
      return
    }
    case 'haul':{
      if(s.trap&&offshore(s,s.trap))return notify('水太深了，退潮后再来收笼')
      const ids=haul(s)
      if(ids.length){sound('get');notify('收笼 · '+s.individuals.slice(-ids.length).map(r=>species[r.id].name+' '+recordLine(r)).join('、')+(s.trap?' · 其余留在笼中':''))}
      return closeMenu()
    }
  }
}
document.addEventListener('pointerdown',e=>{
  const runner=e.target.closest('.runner')
  if(runner)runner.setPointerCapture(e.pointerId)
})
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b){
    if(menu&&!(menu==='home'?el('house'):el('panel')).contains(b))return
    return command(b.dataset.act,!!e.target.closest('.runner')||e.detail===0)
  }
  if(e.target===el('cover'))return closeMenu()
  if(!menu&&!auto&&el('scene').contains(e.target)){
    const r=el('scene').getBoundingClientRect()
    const x=e.clientX-r.left,y=e.clientY-r.top
    let closest,dist=Math.min(76,Math.max(30,Math.min(view.w,view.h)*.091))
    for(const node of el('spots').querySelectorAll('button.spot:not(.cage)')){
      const p=patch(s)[Number(node.dataset.act.split(':')[1])]
      if(!['rock','ledge','mussel','roots','log','grotto','table','anemone','branch','fan','clean','wreck','whelk','canopy','tangle','boulder','crevice','basalt','bloom','haven'].includes(p.bed))continue
      const d=Math.hypot(x-node.offsetLeft,(y-node.offsetTop)*1.2)
      if(d<dist){dist=d;closest=node}
    }
    if(closest)return command(closest.dataset.act)
    const tx=bound(x*100/r.width,4,96),ty=bound(y*100/r.height,10,85)
    const ripple=document.createElement('i')
    ripple.className='footTarget'
    ripple.style.cssText=`left:${tx}%;top:${ty}%`
    el('scene').append(ripple)
    setTimeout(()=>ripple.remove(),750)
    walk(tx,ty)
  }
})
document.addEventListener('keydown',e=>{
  if(!activeSlot||el('seaMemory').open||tideParcel.open||discovery.open||saleCheck.open||comic.open||daily.open||el("voyage").open||guide.open||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.target.matches('input,textarea,select'))return
  if(e.key==='Escape'){if(menu)closeMenu();else if(auto)command('auto');return}
  if(menu)return
  if(/^[1-6]$/.test(e.key))command('tool:'+(+e.key-1))
  const shortcut={l:s.lamp?'toggleLamp':'gear:7',b:'bag',m:'map',h:'help',a:'auto',t:'time'}[e.key.toLowerCase()]
  if(shortcut)command(shortcut)
})
document.addEventListener('visibilitychange',()=>{
  lastFrame=0
  if(document.hidden){stop();hud();soundscape.pause()}
  else soundscape.resume()
})
window.addEventListener('resize',syncWeather)
activateCamera();draw();surf();requestAnimationFrame(tick)

// Keep the first catch. Trade, travel and sleep in a disposable copy so a
// skipped, interrupted or replayed lesson never overwrites the player's save.
const guideSteps=[
  [1,'tool:1','拿起沙铲','点亮框里的沙铲，准备挖贝壳。'],
  [1,'spot:4','找找呼吸孔','点一下冒泡的双孔，看看沙下藏着谁。'],
  [1,'bag','第一只蛤仔！','打开背包看看收获。接下来用练习存档逛一圈。'],
  [2,'detail:0','它叫什么？','点「查看图鉴」，认一认刚挖出的贝壳。'],
  [2,'close','记住这条线索','图鉴会告诉你去哪里找、用什么工具。点亮框回海边。','.fieldSigns'],
  [3,'market','去海港市场','点「市场」。这里能升级工具，也能卖掉收获。','#hud nav [data-act="market"]'],
  [3,'tab:local','逛逛当地小铺','每片海域的特产都不同。点「当地特产」看看。'],
  [3,'tab:sell','换点路费','料理能补体力，随身道具只能戴一件。现在点「售卖收获」。'],
  [3,'sell:0','试卖一只','点「卖一个」。练习卖货不会用掉你背包里的收获。'],
  [3,'close','赚到 '+species[0].price+' 金币','卖掉的生物仍会留在图鉴里。关掉市场，准备出发。'],
  [4,'map','换一片海岸','打开地图。不同海域有不同的生物，潜水还要备好潜具。','#hud nav [data-act="map"]'],
  [4,'go:1','坐巴士去黑石屿','点「出发」。车票 '+sites[1].fare+' 金币，练习不会扣掉你的路费。'],
  [5,'time','黑石屿的低潮','赶海时，每过 5 秒，游戏里就过 1 分钟。站着也一样，点时钟看潮汐。'],
  [5,null,'等到涨潮','每 3 小时换一次潮。点「等到涨潮」，看看水线的变化。','#paper .summary button:nth-child(2)'],
  [5,'time','潮水上来了','有些石头被淹没了，得等退潮再找。再点时钟，试试夜探。'],
  [5,null,'等到夜晚','点「等到夜晚」。晚上 6 点天黑，夜行生物更活跃。','#paper .summary .gold'],
  [6,'home','天黑了，回小屋','点「小屋」。可以做饭、养鱼、陈列标本，也可以休息。'],
  [6,'bed','找到床铺','点床上的「休息」。小屋里时间暂停，可以慢慢逛。','#furniture .quilt'],
  [6,'sleep','睡个好觉','点「休息一晚」，睡到次日早上 7 点，体力回满。'],
  [6,'leave','新的一天','体力恢复了！点「回海边」结束练习，回到自己的进度。','#homeBar [data-act="leave"]']
]
let guideStep=0
function enterPractice(replay){
  guideReturn={state:s,px,py,tracks,follow:view.follow,x:(view.x+view.w/2)/view.width,y:(view.y+view.h/2)/view.height}
  if(replay){
    s=fresh()
    s.sound=guideReturn.state.sound
    s.music=guideReturn.state.music;s.ambience=guideReturn.state.ambience
    px=landing(0).x;py=landing(0).y
    tracks=[]
    view.site=-1
    closeMenu()
  }else {s=JSON.parse(JSON.stringify(s));s.individuals.forEach(r=>r.locked=false)}
}
function startGuide(replay=false){
  if(replay)enterPractice(true)
  el('guideProgress').max=guideSteps.length
  el('messages').replaceChildren()
  guide.showModal()
  showGuideStep(0)
}
function guideAnchor(){
  const [,act,,,selector]=guideSteps[guideStep]
  const root=menu==='guide'?el('game'):menu==='home'?el('house'):el('panel')
  return root.querySelector(selector||'[data-act="'+act+'"]')
}
function positionGuide(){
  if(!guide.open||busy)return
  const target=guideAnchor()
  if(!target||target.disabled)return finishGuide()
  if(target.closest('#paper'))target.scrollIntoView({block:'nearest',inline:'nearest'})
  if(target.closest('#furniture'))centerRoom(100*(target.offsetLeft+target.offsetWidth/2)/el('room').offsetWidth)
  const r=target.getBoundingClientRect(),card=el('guideCard')
  const cx=r.left+r.width/2,cy=r.top+r.height/2
  const width=Math.max(48,r.width+12),height=Math.max(48,r.height+12)
  guideTarget.style.cssText=`left:${cx-width/2}px;top:${cy-height/2}px;width:${width}px;height:${height}px`
  const left=bound(cx-card.offsetWidth/2,10,guide.clientWidth-card.offsetWidth-10)
  const top=cy-height/2-card.offsetHeight-20,bottom=cy+height/2+20
  const below=(guideSteps[guideStep][1]==='spot:4'||top<10)&&bottom+card.offsetHeight+10<=guide.clientHeight
  card.classList.toggle('below',below)
  card.style.left=left+'px'
  card.style.top=(below?bottom:top)+'px'
  card.style.setProperty('--arrow',bound(cx-left,21,card.offsetWidth-21)+'px')
}
function showGuideStep(step){
  guideStep=step
  if(!menu)menu='guide'
  const [chapter,,title,tip]=guideSteps[step]
  el('guideCount').textContent=chapter+' · '+['赶海','图鉴','市场','地图','潮汐','小屋'][chapter-1]
  el('guideTitle').textContent=title
  el('guideText').textContent=tip
  el('guideProgress').value=step+1
  guide.classList.toggle('showCoast',menu==='guide'&&s.site===1)
  guideTarget.setAttribute('aria-label',title)
  guide.classList.remove('digging')
  guideTarget.disabled=false
  positionGuide()
  if(guide.open)guideTarget.focus({preventScroll:true})
}
function finishGuide(){
  guide.close()
  if(guideReturn){
    if(busy)cancelWalk()
    if(!el('house').hidden)leaveHouse()
    const back=guideReturn
    s=back.state;px=back.px;py=back.py;tracks=back.tracks
    guideReturn=null
    view.site=-1
    closeMenu()
    if(!back.follow){
      view.follow=false
      aimCamera(back.x*view.width-view.w/2,back.y*view.height-view.h/2)
    }
    notify('已回到'+sites[s.site].name+' · '+clock(s.time)+'，练习不影响存档')
  }else menu=''
}
guide.addEventListener('cancel',e=>{e.preventDefault();finishGuide()})
guide.addEventListener('click',e=>{
  e.stopPropagation()
  if(e.target===el('skipGuide'))return finishGuide()
  if(e.target!==guideTarget||busy)return
  const act=guideSteps[guideStep][1]||guideAnchor().dataset.act
  if(act==='spot:4'){
    guide.classList.add('digging')
    guideTarget.disabled=true
    return command(act)
  }
  if(act==='bag'&&!guideReturn)enterPractice(false)
  if(act==='leave')return finishGuide()
  command(act)
  showGuideStep(guideStep+1)
})
window.addEventListener('resize',positionGuide)

// Load the first scene only. Other locations and the cottage load on demand.
async function enterCoast(){
  const portable=typeof gameImages!=='undefined'
  const start=portable?75:5
  boot.progress(start,'正在铺设潮滩')
  const urls=new Set()
  for(const node of document.querySelectorAll('#land,#body,#hud .sprite,#spots .sprite')){
    const url=getComputedStyle(node).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1]
    if(url)urls.add(url)
  }
  let ready=0
  const loading=Array.from(urls,src=>new Promise(resolve=>{
    const img=new Image()
    img.onload=img.onerror=()=>{
      boot.progress(Math.round(start+(100-start)*++ready/urls.size),'正在准备海岸')
      resolve()
    }
    img.src=src
  }))
  await Promise.race([Promise.all(loading),new Promise(resolve=>setTimeout(resolve,8000))])
  boot.finish()
  if(!activeSlot)openProfiles()
}
enterCoast()
