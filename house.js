'use strict'
// The cottage has its own camera and floor coordinates. The beach stays paused.
const roomState={x:50,y:64,walk:0,rig:null}
const tankOrder=[5,2,1,0,3,4,6]
function centerRoom(x){
  const box=el('interior')
  box.scrollLeft=el('room').offsetWidth*x/100-box.clientWidth/2
}
function walkIndoors(x,y){
  const r=roomState,node=el('resident'),floor=el('room')
  const dx=x-r.x,dy=y-r.y,startX=r.x,startY=r.y
  const route=planRoute(dx*floor.offsetWidth/100,dy*floor.offsetHeight/100,node.offsetWidth)
  const start=performance.now()
  r.rig??=makeWalker(el('houseRig'))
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
  walkIndoors(bound(100*(e.clientX-box.left)/box.width,6,94),
    bound(100*(e.clientY-box.top)/box.height,53,68))
})
window.addEventListener('resize',()=>{if(!el('house').hidden)centerRoom(roomState.x)})

// The same live scene is used on the stand and in the inspection window.
// Allocate bottom-dwellers separate stretches of substrate.
function aquariumArt(tank){
  const list=s.tanks[tank]||[]
  const kinds=list.map(id=>{
    if([27,30].includes(id))return 'skipper'
    if([10,44,46,53,55,62].includes(id))return 'crawler'
    if([16,21,22,29,39,41,56,64].includes(id))return 'snail'
    return {鱼类:'swimmer',蟹类:'crawler',虾类:'prawn',贝类:'bivalve'}[species[id].group]
  })
  const floor=k=>!['swimmer','prawn'].includes(k)
  const slots=kinds.filter(floor).length
  let next=0
  const cast=list.map((id,j)=>{
    const kind=kinds[j],bottom=floor(kind)
    const x=bottom?50+(next++-(slots-1)/2)*Math.min(28,83/slots):50
    const y=bottom?84+(j%2)*3:kind==='prawn'?62-j%3*6:24+(j*17)%41
    const size=bottom?Math.min(20,85/slots):kind==='prawn'?16:21
    const span=bottom?Math.min(16,34/slots):36
    const t= j*1.73+id*.41
    return `<span data-creature="${id}" class="aquatic ${kind}" style="left:${x}%;top:${y}%;width:${size}%;--span:${span}cqw;--delay:-${t}s;--lap:${8+j*1.5+id%4}s">${animal(id,48)}</span>`
  }).join('')
  const bubbles=[13,18,77,79,82,26,68].map((x,j)=>`<i style="left:${x}%;animation-delay:-${j*.92}s;animation-duration:${4+j*.65}s"></i>`).join('')
  return `<span class="waterbox habitat${tank}">${cast}<span class="aeration">${bubbles}</span></span>`
}

function paintRoom(){
  const specimens=species.filter(a=>s.show[a.id])
  const mementos=s.souvenirs.flatMap((yes,id)=>yes?[provision(10+id,50)]:[])
  const gear=tools.filter(t=>s.lv[t.id])
  const furniture=btn('leave','<b>出门</b>','door')+
    btn('cabinet','<span>'+mementos.concat(specimens.map(a=>animal(a.id,56))).slice(0,8).join('')+'</span><b>标本柜 · '+(specimens.length+mementos.length)+'</b>','cupboard')+
    btn('kitchen',provision(24,90)+'<b>厨房</b>','kitchenette')+
    btn('rack','<span>'+gear.map(a=>sprite(a.id,48)).join('')+'</span><b>工具架</b>','pegboard')+
    btn('bed','<b>休息</b>','quilt')
  const tanks=tankOrder.map(i=>{
    const t=aquariums[i],list=s.tanks[i]
    const label=list?list.length+' / '+tankLimit:icon('lock',15)+money(t.price)
    return btn('tank:'+i,aquariumArt(i)+'<span class="plinth"><strong>'+t.name+'</strong><span>'+label+'</span></span>',
      'fishcase'+(list?'':' unbuilt'),t.name+(list?' · 观赏与放养':' · 购买'))
  }).join('')
  el('furniture').innerHTML=furniture+'<div class="tankLine">'+tanks+'</div>'
  el('room').classList.toggle('evening',dark(s.time))
  el('homeBar').innerHTML=btn('leave','‹ 回海边','action')+
    '<span class="houseTitle panel">海边小屋 <small>第 '+day(s.time)+' 天</small></span>'+
    '<span class="houseStats panel">'+icon('heart',18)+s.energy+money(s.gold)+'</span>'+
    '<div class="houseDock">'+[['cabinet','标本柜'],['tank:0','水族箱'],['kitchen','厨房'],['rack','工具架'],['bed','休息']].map(([act,name])=>btn(act,name,'panel')).join('')+'</div>'
}
function showHouse(){
  const first=el('house').hidden
  stop();menu='home'
  el('cover').hidden=true
  el('house').inert=false
  el('house').hidden=false
  el('game').classList.add('indoors')
  paintRoom()
  if(first){
    el('messages').replaceChildren()
    centerRoom(roomState.x)
    if(el('interior').scrollWidth>el('interior').clientWidth+10)notify('左右滑动看房间，点水族箱近看')
  }
  save()
}
function leaveHouse(){
  el('house').hidden=true
  el('house').inert=false
  el('game').classList.remove('indoors')
  cancelAnimationFrame(roomState.walk)
  el('resident').classList.remove('moving')
  el('messages').replaceChildren()
  closeMenu()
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
    html+=ready.map(v=>`<div class="row">${animal(v.id,45)}<div><b>${v.name} × ${s.bag[v.id]}</b><small>${badge(v)} ${v.group}</small></div>
      ${action('stock:'+v.id,list.length>=tankLimit?'已满':'放入一只',list.length>=tankLimit)}</div>`).join('')||
      `<p>背包里没有适合这口缸的生物。去${sites[i].name}找找${sites[i].ids.filter(id=>fitsTank(i,id)).slice(0,3).map(id=>species[id].name).join('、')}吧。</p>`
  }else if(!list.length){
    html+='<p>缸里还没有住客。点「放养」从背包里选一只吧。</p>'
  }else{
    const residents=[...new Set(list)]
    if(tab==='take'){
      html+=residents.map(id=>`<div class="row">${animal(id,45)}<div><b>${species[id].name} × ${list.filter(n=>n===id).length}</b></div>
        ${action('take:'+id,free(s)?'取回一只':'背包已满',!free(s),'gold')}</div>`).join('')
    }else{
      html+='<div class="tenants">'+residents.map(id=>btn('inhabitant:'+id,animal(id,37)+species[id].name,'tenant')).join('')+'</div><p id="tankNote">点名字了解它的习性。</p>'
    }
  }
  return html+'</div>'
}
function rackView(){
  return tools.map(t=>{
    const i=t.id,lv=s.lv[i]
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
