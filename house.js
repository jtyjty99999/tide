'use strict'
// The cottage has its own camera and floor coordinates. The beach stays paused.
const roomState={x:50,y:64,walk:0,rig:null}
const tankOrder=[5,2,1,0,3,4,6]
function centerRoom(x){
  const box=el('interior')
  box.scrollLeft=el('room').offsetWidth*x/100-box.clientWidth/2
}
function walkIndoors(x,y,r=roomState,node=el('resident'),floor=el('room'),canvas=el('houseRig')){
  const dx=x-r.x,dy=y-r.y,startX=r.x,startY=r.y
  const route=planRoute(dx*floor.offsetWidth/100,dy*floor.offsetHeight/100,node.offsetWidth)
  const start=performance.now()
  r.rig??=makeWalker(canvas)
  cancelAnimationFrame(r.walk)
  function step(now){
    const f=reducedMotion()||!route.duration?1:clamp01((now-start)/route.duration)
    const beat=beatAt(route,f)
    r.x=startX+dx*beat/route.count;r.y=startY+dy*beat/route.count
    node.style.left=r.x+'%';node.style.top=r.y+'%'
    node.classList.toggle('moving',f<1&&r.rig.paint(poseAt(route,beat)))
    if(f<1)r.walk=requestAnimationFrame(step)
  }
  step(start)
}
el('room').addEventListener('click',e=>{
  if(menu!=='home'||e.target.closest('button'))return
  const box=el('room').getBoundingClientRect()
  if(arranging){
    const [,,,w,h]=roomItems[arranging]
    if(placeItem(arranging,100*(e.clientX-box.left)/box.width-w/2,100*(e.clientY-box.top)/box.height-h/2)){
      paintRoom();save()
    }else notify('这里放不下，试试另一处空地')
    return
  }
  walkIndoors(bound(100*(e.clientX-box.left)/box.width,6,94),
    bound(100*(e.clientY-box.top)/box.height,53,68))
})
window.addEventListener('resize',()=>{if(!el('house').hidden)centerRoom(roomState.x)})

// The same live scene is used on the stand and in the inspection window.
// Allocate bottom-dwellers separate stretches of substrate.
function waterKind(id){
    if(['lobster','flat'].includes(species[id].art))return 'crawler'
    if(['spire','ear','cone','cowrie','moon','chiton'].includes(species[id].art))return 'snail'
    if([27,30].includes(id))return 'skipper'
    if([10,44,46,53,55,62].includes(id))return 'crawler'
    if([16,21,22,23,29,39,41,56,64,135,154,171,172].includes(id))return 'snail'
    return {鱼类:'swimmer',蟹类:'crawler',虾类:'prawn',贝类:'bivalve'}[species[id].group]
}
function aquariumArt(tank){
  const list=s.tanks[tank]||[]
  const kinds=list.map(waterKind)
  const floor=k=>k!=='swimmer'
  const slots=kinds.filter(floor).length
  const swimmers=list.length-slots,rows=Math.min(3,swimmers)
  let next=0,swum=0
  const cast=list.map((id,j)=>{
    const kind=kinds[j],bottom=floor(kind)
    const lane=bottom?0:swum++
    const split=swimmers>3
    const x=bottom?50+(next++-(slots-1)/2)*Math.min(28,83/slots):split?(lane<3?29:71):50
    const y=bottom?(kind==='prawn'?78:84+(j%2)*3):39+(lane%rows-(rows-1)/2)*21
    const size=bottom?Math.min(kind==='prawn'?16:20,80/slots):split?16:rows===3?18:21
    const span=bottom?Math.min(14,16/slots):split?13:32
    const t= j*1.73+id*.41
    return `<span data-creature="${id}" class="aquatic ${kind}" style="left:${x}%;top:${y}%;width:${size}%;--span:${span}cqw;--delay:-${t}s;--lap:${8+j*1.5+id%4}s">${livingArt(id,48)}</span>`
  }).join('')
  const bubbles=[13,18,77,79,82,26,68].map((x,j)=>`<i style="left:${x}%;animation-delay:-${j*.92}s;animation-duration:${4+j*.65}s"></i>`).join('')
  return `<span class="waterbox habitat${tank}">${cast}<span class="aeration">${bubbles}</span></span>`
}

let arranging='',dragItem=null
function roomControls(){
  const bar=el('homeBar')
  if(!arranging){
    bar.innerHTML=btn('leave','‹ 回海边','action')+
      '<div class="houseTitle">'+btn('arrange','布置','panel')+btn('jukebox','音乐盒','panel')+btn('bed','休息','panel')+btn('museum','博物馆','panel')+'</div>'+
      '<span class="houseStats panel">'+icon('heart',18)+s.energy+money(s.gold)+'</span>'+
      '<div class="houseDock">'+[['cabinet','标本柜'],['tank:0','水族箱'],['kitchen','厨房'],['television','电视'],['calendar','日历'],['rack','工具架'],['bed','休息']].map(([act,name])=>btn(act,name,'panel')).join('')+'</div>'
    return
  }
  const list=Object.entries(roomItems).filter(([id])=>id!=='forestPrint'||s.story?.done.forestHall!=null).map(([id,[name]])=>`<option value="${id}" ${arranging===id?'selected':''}>${name}${s.layout[id]?'':' · 已收起'}</option>`).join('')
  bar.innerHTML=`<div class="arrangeBar panel"><select aria-label="选择家具">${list}</select>${action('toggleItem',s.layout[arranging]?'收起':'摆回',false,'gold')}${btn('resetRoom','复原')}${action('finish','完成')}</div>`
  bar.querySelector('select').onchange=e=>{
    arranging=e.target.value
    paintRoom()
    centerRoom((s.layout[arranging]?.[0]??roomItems[arranging][1])+roomItems[arranging][3]/2)
  }
}
function finishLayout(){
  arranging='';dragItem=null;paintRoom();save()
}
function placeItem(key,x,y){
  const [left,top]=roomPosition(key,x,y)
  const [,,,w,h]=roomItems[key]
  // Keep the door and the controls of every piece reachable.
  const taken=Object.entries(s.layout).some(([id,pos])=>{
    if(id===key||!pos)return false
    const [,,,width,height]=roomItems[id]
    return Math.min(left+w,pos[0]+width)-Math.max(left,pos[0])>2 &&
      Math.min(top+h,pos[1]+height)-Math.max(top,pos[1])>3
  })
  if(taken||left<15&&top<42)return false
  s.layout[key]=[left,top]
  return true
}
function restoreItem(key){
  const [,x,y,w,h]=roomItems[key]
  if(!placeItem(key,x,y)){
    let free=false
    for(let row=100-h;row>=11&&!free;row-=2)
      for(let col=0;col<=100-w&&!free;col+=2)free=placeItem(key,col,row)
    if(!free){notify('没有足够的空位，请先移开其他家具');return false}
  }
  centerRoom(s.layout[key][0]+w/2)
  return true
}
function roomCommand(cmd,key){
  if(cmd==='restoreBed'){
    if(restoreItem('bed'))showHouse()
    return true
  }
  if(menu!=='home')return false
  if(cmd==='arrange'){
    arranging='bed'
    notify('拖动家具，或选择家具后点空地摆放')
  }else if(!arranging)return false
  else if(cmd==='finish'){finishLayout();return true}
  else if(cmd==='toggleItem'){
    if(s.layout[arranging]){
      s.layout[arranging]=null
      if(arranging==='bed')notify('床已收起，摆回后才能休息')
    }else restoreItem(arranging)
  }else if(cmd==='resetRoom'){s.layout=defaultLayout();centerRoom(50)}
  else if(roomItems[key])arranging=key
  else return true
  paintRoom();save();return true
}
const roomLayer=el('furniture')
roomLayer.addEventListener('pointerdown',e=>{
  const piece=e.target.closest('button')
  if(!arranging||!piece||!roomItems[piece.dataset.act]||dragItem)return
  const key=piece.dataset.act,box=piece.getBoundingClientRect()
  arranging=key
  roomLayer.querySelector('.picked')?.classList.remove('picked')
  piece.classList.add('picked')
  piece.setPointerCapture(e.pointerId)
  dragItem={piece,pointer:e.pointerId,key,dx:e.clientX-box.left,dy:e.clientY-box.top}
  roomControls()
})
roomLayer.addEventListener('pointermove',e=>{
  if(dragItem?.pointer!==e.pointerId)return
  const d=dragItem,box=roomLayer.getBoundingClientRect()
  const [x,y]=roomPosition(d.key,100*(e.clientX-box.left-d.dx)/box.width,100*(e.clientY-box.top-d.dy)/box.height)
  d.piece.style.left=x+'%';d.piece.style.top=y+'%'
  d.dest=[x,y]
})
function dropItem(e){
  if(dragItem?.pointer!==e.pointerId)return
  const d=dragItem
  dragItem=null
  if(e.type==='pointerup'&&d.dest){
    if(!placeItem(d.key,...d.dest))notify('这里有家具或门，换个位置吧')
    save()
  }
  paintRoom()
}
roomLayer.addEventListener('pointerup',dropItem)
roomLayer.addEventListener('pointercancel',dropItem)
function paintRoom(){
  const specimens=species.filter(a=>s.show[a.id])
  const mementos=s.souvenirs.flatMap((yes,id)=>yes?[provision(10+id,50)]:[])
  const gear=tools.filter(t=>s.lv[t.id])
  function piece(key,html,cls,title=''){
    if(!s.layout[key])return ''
    const [left,top]=s.layout[key],[,x,y,w,h]=roomItems[key]
    const css=`left:${left}%;top:${top}%;width:${w}%;height:${h}%;--cut:${x*100/(100-w)}% ${y*100/(100-h)}% / ${10000/w}% ${10000/h}%`
    return btn(key,html,cls+(arranging===key?' picked':''),title).replace('<button',`<button style="${css}"`)
  }
  soundscape.sync()
  roomLayer.innerHTML='<div class="timber"></div>'+btn('leave','<b>出门</b>','door')+
    (s.story?.done.forestHall!=null?piece('forestPrint',illustration('e0'),'forestPrint','白鹭滩挂画'):'')+
    piece('television',forecastIcon(14,100)+'<b>电视</b>','forecastProp')+
    piece('calendar',forecastIcon(15,90)+'<b>日历</b>','forecastProp')+
    piece('desk','<span class="portrait face2"></span><b>日记</b>','diaryTable')+
    piece('jukebox','<span class="phonograph"></span><b>音乐盒</b>','gramophone')+
    piece('cabinet','<span>'+mementos.concat(specimens.map(a=>animal(a.id,56))).slice(0,8).join('')+'</span><b>标本柜 · '+(specimens.length+mementos.length)+'</b>','cupboard')+
    piece('kitchen',provision(24,90)+'<b>厨房</b>','kitchenette')+
    piece('rack','<span>'+gear.map(a=>sprite(a.id,48)).join('')+'</span><b>工具架</b>','pegboard')+
    piece('bed','<b>休息</b>','quilt')+
    tankOrder.map(i=>{
      const t=aquariums[i],list=s.tanks[i]
      const label=list?list.length+' / '+tankLimit:icon('lock',15)+money(t.price)
      return piece('tank:'+i,aquariumArt(i)+'<span class="plinth"><strong>'+t.name+'</strong><span>'+label+'</span></span>',
        'fishcase'+(list?'':' unbuilt'),t.name+(list?' · 观赏与放养':' · 购买'))
    }).join('')
  el('room').classList.toggle('evening',dark(s.time))
  el('room').classList.toggle('editing',!!arranging)
  roomControls()
  bindAquarium(roomLayer)
}
function showHouse(){
  const first=el('house').hidden
  checkWater()
  const refill=first&&s.air!=null&&s.air<airSupply(s)
  if(refill)s.air=airSupply(s)
  stop();menu='home'
  el('cover').hidden=true
  el('house').inert=false
  el('house').hidden=false
  soundscape.sync()
  el('game').classList.add('indoors')
  paintRoom()
  if(first){
    storyEvent(s,'home')
    el('messages').replaceChildren()
    const target=pendingQuest(s,'letter')?'desk':pendingQuest(s,'rack')?'rack':null
    centerRoom(target&&s.layout[target]?s.layout[target][0]+roomItems[target][3]/2:roomState.x)
    if(target)notify(target==='desk'?'翻开书桌上的日记，读爷爷的信':'在工具架检查旧沙铲')
    else if(refill)notify('已补满氧气 · '+s.air+' 分钟')
    else if(el('interior').scrollWidth>el('interior').clientWidth+10)notify('左右滑动看房间，点水族箱近看')
  }
  save()
}
function leaveHouse(){
  const arrived=pendingQuest(s,'shore')&&s.site===0
  storyShore(s)
  arranging='';dragItem=null
  el('house').hidden=true
  el('house').inert=false
  el('game').classList.remove('indoors')
  cancelAnimationFrame(roomState.walk)
  el('resident').classList.remove('moving')
  el('messages').replaceChildren()
  closeMenu()
  if(arrived)openMenu('narrative','bay')
}
function tankView(){
  const i=selected,a=aquariums[i],list=s.tanks[i]
  const ready=owned().filter(v=>fitsTank(i,v.id))
  const pos=tankOrder.indexOf(i)
  const swap=(delta,arrow,title)=>btn('tank:'+tankOrder[(pos+delta+tankOrder.length)%tankOrder.length],arrow,'mini',title)
  const status=list?list.length+' / '+tankLimit:'待解锁'
  let html=`<div class="tankView"><div class="tankNav">${swap(-1,'‹','上一缸')}<h3>${a.name}<small>${sites[i].name} · ${status}</small></h3>${swap(1,'›','下一缸')}</div>
    <div class="closeup">${aquariumArt(i)}${list?btn('observe','全屏观赏','zoomTank'):''}</div>`
  if(!list){
    return html+`<div class="row"><div><b>${sites[i].type}环境</b><small>可放养来自${sites[i].name}的生物，最多 ${tankLimit} 只。</small></div>
      ${action('unlock:'+i,(s.gold<a.price?'金币不足 ':'购买 ')+money(a.price),s.gold<a.price,'gold')}</div></div>`
  }
  if(!tab)tab=list.length?'watch':'stock'
  html+=tabs([['watch','观赏'],['stock','放养 · '+count(ready.map(v=>s.bag[v.id]))],['take','取回']])
  if(tab==='stock'){
    html+=ready.flatMap(v=>tankSlots(v.id).map((r,j)=>'<div class="row">'+animal(v.id,45)+'<div><b>'+v.name+'</b><small>'+recordLine(r)+'</small></div>'+
      action('stock:'+v.id+(j?':'+(r?.serial||0):''),list.length>=tankLimit?'已满':'放入一只',list.length>=tankLimit)+'</div>')).join('')||
      `<p>背包里没有适合这口缸的生物。去${sites[i].name}找找${sites[i].ids.filter(id=>fitsTank(i,id)).slice(0,3).map(id=>species[id].name).join('、')}吧。</p>`
  }else if(!list.length){
    html+='<p>缸里还没有住客。点「放养」从背包里选一只吧。</p>'
  }else{
    const residents=[...new Set(list)]
    if(tab==='take'){
      html+=list.map((id,j)=>'<div class="row">'+animal(id,45)+'<div><b>'+species[id].name+'</b><small>'+recordLine(s.tankNotes[i][j])+'</small></div>'+
        action('take:'+id+(list.indexOf(id)===j?'':':'+j),free(s)?'取回一只':'背包已满',!free(s),'gold')+'</div>').join('')
    }else{
      html+='<div class="tenants">'+residents.map(id=>btn('inhabitant:'+id,animal(id,37)+(s.tankNotes[i].some(r=>r?.id===id&&r.star)?'★ ':'')+species[id].name,'tenant')).join('')+'</div><p id="tankNote">点名字了解它的习性。</p>'
    }
  }
  return html+'</div>'
}
function rackView(){
  return (pendingQuest(s,'rack')?action('checkRack','领取爷爷的沙铲',false,'gold'):'')+tools.map(t=>{
    const i=t.id,lv=s.lv[i]
    if(i===1&&shovelLocked(s))return shovelRow()
    return `<div class="row">${sprite(i,48)}<div><b>${t.name} · ${rank[lv]}</b><small>${t.desc}</small></div>
    ${i<4&&lv?action('equip:'+i,s.tool===i?'使用中':'带上',s.tool===i):''}
    ${lv<3?action('gear:'+i,lv?'去升级':'去购买',false,'gold'):''}</div>`
  }).join('')
}

function zoomTank(active){
  el('panel').classList.toggle('watching',active)
  const toggle=el('panel').querySelector('.zoomTank')
  toggle.textContent=active?'退出观赏':'全屏观赏'
  toggle.focus({preventScroll:true})
}
el('panel').addEventListener('click',e=>{
  const fish=e.target.closest('.watching .aquatic')
  if(fish){
    const a=species[fish.dataset.creature]
    notify(a.name+' '+badge(a))
  }
})
