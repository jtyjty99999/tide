'use strict'
// Each restored wing remains visitable. The original building changes in place.
const wings=[
  ['尘封的旧馆','旧木箱',[40,59,19,11]],
  ['海边旧馆','贝壳书桌',[40,59,19,11]],
  ['潮池展室','五个展示瓶',[37,48,39,22]],
  ['红树长廊','林伯的调查桌',[27.4,65.4,49.7,16.2]],
  ['珊瑚高厅','黄铜潜水盔',[26,31,50,49]],
  ['深蓝船坞','海底邮局',[22,32,56,48]],
  ['巨藻研究室','显微镜台',[29,29,53,45]],
  ['熔岩穹厅','宝螺陈列柜',[24,32,52,41]],
  ['鲸骨大厅','开馆纪念台',[32,35,36,38]]
]
const wingNotes=[
  '木箱后面压着一把掸子。等翻开第一章，就能回来打扫这里。',
  '爷爷把翻过来的贝壳当笔架。阳光照进两口小缸，墙上还留着旧渔网的影子。',
  '阿潮从旧校舍搬来的两张课桌，刚好摆下五个展示瓶。瓶里的模型用来示范形态，瓶前的展签记着我捐的住客。',
  '沿着林伯手绘的水线往下看。涨潮时浸在水里的根，退潮后成了蟹的走廊。',
  '玻璃面罩里映着一片向上生长的珊瑚。阿岚的那一页笔记就压在盔座下面。',
  '船舵旁的信封已经泛黄。旧信封进玻璃罩前，我把每个字都抄了下来。',
  '整面巨藻都顺着水流倾斜。爷爷在桌角刻了一把尺，艾玛把我们的测量表挂在了旁边。',
  '灯光一暗，玄武岩的轮廓慢慢浮出来。左边的柜子收着来自不同海岸的宝螺展签。',
  '抬头能看见鲸的肋骨，一根一根，像倒扣过来的大船。纪念台上，旧照片旁也给今天留了位置。'
]
const roomSite=n=>n>=2&&n<=7?n-1:0
function openWings(){
  const b=s.story
  if(!b)return [1,2,3,4,5,6,7,8]
  const result=[b.done.tidy!=null?1:0]
  for(let i=1;i<7;i++)if(b.done[hallKeys[i]]!=null)result.push(i+1)
  if(b.done.openDoors!=null)result.push(8)
  return result
}
let tour=null
function enterMuseum(n,chapter=false){
  const rooms=openWings()
  const wing=rooms.includes(n)?n:rooms.at(-1)
  if(tour)cancelAnimationFrame(tour.walk)
  tour={wing,chapter,x:50,y:94,walk:0,jar:0,wide:tour?.wide||false}
  openMenu('museum','room',wing)
}
function leaveMuseumPage(){
  if(tab==='notice'){acknowledgeMuseum(false);return true}
  if(!tour)return false
  if(tab!=='room'){
    openMenu('museum','room',tour.wing)
    return true
  }
  const {chapter}=tour
  cancelAnimationFrame(tour.walk)
  tour=null
  if(chapter)openMenu('narrative','chapter',s.story.chapter)
  return chapter
}
function museumNotice(){
  const ch=s.story.museumNotice,n=openWings().at(-1)
  const after=['','海风吹开了旧馆的门。梁上结着蛛网，两口水箱还在等人擦洗。',
    '阳光又照进了两口小缸。阿潮说，隔壁空出来的地方能摆下两张课桌。',
    '五个展示瓶排好了。再往里走，木工已经给红树展墙留出了位置。',
    '潮沟水泵开始运转，林伯的调查桌就摆在树根旁。下一间展厅的屋顶加高了。',
    '珊瑚缸的补光灯亮了。工人们还在隔壁铺好了通往深水展厅的电缆。',
    '玻璃罩护住了船舵边的信。向阳的那一间，留给研究巨藻的人。',
    '显微镜和测量表都安放好了。新穹顶下，还空着一座陈列柜。',
    '宝螺柜的灯亮了。七处海岸还差最后一块拼图，回旧馆看看那扇朝东的门吧。']
  return `<section class="wingNotice"><div class="wingArt wing${n}"></div><small>${chapters[ch].title}　·　修缮来信</small>
    <h3>${ch===1?'尘封的海洋博物馆重新开门了':'博物馆又得到了扩建和修缮'}</h3><p>${after[ch]}</p>
    ${action('acceptWing:1','进馆看看',false,'gold')}${action('acceptWing:0','继续读日记')}</section>`
}
function acknowledgeMuseum(visit){
  if(!s.story?.museumNotice)return
  delete s.story.museumNotice
  save()
  if(visit)enterMuseum(undefined,true)
  else openMenu('narrative','chapter',s.story.chapter)
}
// Positions on the repair drawings, one marker per fitting in fitPlans.
const buildPins=[
  [[53,54],[39,64],[53,15]],
  [[24,76],[18,58],[8,68]],
  [[68,76],[43,48],[15,66]],
  [[19,23],[52,28],[19,58]],
  [[91,63],[11,61],[20,69]],
  [[71,66],[14,69],[15,55]],
  [[47,57],[70,29],[11,61]]
]
function workOrder(i){
  const key=hallKeys[i],steps=fitPlans[key],k=fitCount(s,key)
  const labels=steps.map((v,j)=>`<span class="${j<=k?'lit':''}">${j<k?'✓':j+1}　${v}</span>`).join('')
  const cmd=k===steps.length-1?'restoreHall:'+i:'fit:'+k
  const pins=buildPins[i].map(([x,y],j)=>`<button data-act="${j===k?cmd:''}" ${j===k?'':'disabled'} class="${j<k?'fixed':''}" aria-label="${steps[j]}" style="left:${x}%;top:${y}%">${j<k?'✓':j+1}</button>`).join('')
  return `<div class="fitPlan"><div class="wing${i||8}" style="opacity:${.45+k*.17}"></div>${pins}</div>
    <div class="fitOrder">${labels}</div>`+action(cmd,steps[k],false,'gold')
}
function museumRoomCommand(cmd,i){
  const b=s.story
  switch(cmd){
    case 'wingScale':
      if(tour&&tab==='room'){
        tour.wide=!tour.wide
        openMenu('museum','room',tour.wing)
      }
      break
    case 'acceptWing':acknowledgeMuseum(i===1);break
    case 'foyer':case 'wing':
      if(tour&&cmd==='foyer')openMenu('museum','room',tour.wing)
      else enterMuseum(i,tour?.chapter)
      break
    case 'wingDesk':case 'jar':
      if(!tour)break
      if(cmd==='jar'&&i>=0&&i<5)tour.jar=i
      openMenu('museum','desk',tour.wing)
      break
    case 'dust':
      if(menu==='museum'&&tab==='room'&&selected===0&&fitMuseum(s,'tidy',i)){
        sound('get');save()
        if(b.done.tidy!=null)enterMuseum(1,tour.chapter)
        else openMenu('museum','room',0)
      }
      break
    case 'fit':case 'restoreHall':{
      const key=hallKeys[selected]
      if(menu!=='museum'||tab!=='visit'||!key)break
      const last=fitPlans[key].length-1
      if(cmd==='fit'?i>=last:i!==selected)break
      if(fitMuseum(s,key,cmd==='fit'?i:last)){
        sound('get')
        if(cmd==='fit')refresh()
        else{save();enterMuseum(selected+1,tour?.chapter)}
      }
      break
    }
    default:return false
  }
  return true
}
const bottleIds=()=>s.story?.register||sites[1].ids.filter(id=>s.donations[id]).slice(0,5)
function museumDesk(n){
  const b=s.story
  let body=''
  if(n===2){
    const ids=bottleIds()
    const row=Array.from({length:5},(_,j)=>btn('jar:'+j,ids[j]!=null?animal(ids[j],42):'空',tour.jar===j?'chosen':'','展示瓶 '+(j+1))).join('')
    const id=ids[tour.jar],g=s.gifts[id],a=species[id]
    body=`<div class="jarTray">${row}</div><small>黑石屿　·　展签 0${tour.jar+1}</small>`+
      (a?`<div class="jarSpecimen">${animal(id,108)}</div><h3>${a.name}</h3><em>${a.latin}</em><p>${recordLine(g)}${g?'　捕获于'+stamp(g):''}</p><p>${a.note}</p>`+action('exhibit:'+id,'看看缸里的它'):action('museumList','捐赠黑石屿生物'))
  }
  if(n===3&&b)body=action('forestPrint','展开林伯的图纸')
  if(n===4&&b)body=action('fragments','翻看珊瑚礁残页')
  if(n===5&&b)body=action('readMail','读信')
  if(n===6&&b)body=measurements()
  if(n===7)body='<div class="shellLabels">'+marineLife.filter(a=>/宝螺|宝贝/.test(a.name)&&s.donations[a.id]).map(a=>btn('exhibit:'+a.id,animal(a.id,36)+a.name,'tenant')).join('')+'</div>'
  if(n===8&&b)body=action('gallery','重访第八展厅')
  return `<div class="wingNotice"><div class="deskCrop wing${n}"></div><h3>${wings[n][1]}</h3><p>${wingNotes[n]}</p>${body}${action('hall:'+roomSite(n),'观察住客')}${action('foyer','回馆内')}</div>`
}

function windowLife(n){
  const i=roomSite(n)
  const live=sites[i].ids.filter(id=>s.donations[id]).slice(0,n<2?2:7)
  if(!live.length)return ''
  const [x,y,w,h]=wings[n][2]
  const animals=live.map((id,j)=>{
    const kind=waterKind(id),small=n<2,fish=kind==='swimmer'
    const left=small?25+j*50:12+j*76/Math.max(1,live.length-1)
    const top=small?55:fish?26+j%3*16:83
    return `<i class="aquatic ${kind}" data-creature="${id}" style="left:${left}%;top:${top}%;width:${small?17:9}%;--span:${small?6:fish?8:3}cqw;--lap:${11+j}s;--delay:-${id*1.7}s">${livingArt(id,48)}</i>`
  }).join('')
  return `<div class="waterbox windowLife" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">${animals}</div>`
}
function museumRoom(n){
  const [name,desk,[x,y,w,h]]=wings[n],i=roomSite(n)
  const rooms=openWings(),b=s.story,ch=b?.chapter
  const tabs=rooms.map(j=>btn('wing:'+j,wings[j][0],n===j?'here':'')).join('')
  const spot=(cmd,title,cx,cy,width,height,cls='')=>`<button class="hallSpot ${cls}" data-act="${cmd}" aria-label="${title}" style="left:${cx}%;top:${cy}%;width:${width}%;height:${height}%"><b>${title}</b></button>`
  let objects=spot('hall:'+i,n===0?'旧水箱':n===1?'浅沙缸':'观察住客',x+w/2,y+h/2,w,h)
  if(n===2){
    const ids=bottleIds()
    for(let j=0;j<5;j++){
      const id=ids[j],label='展示瓶 '+(j+1)+(id!=null?' · '+species[id].name:'')
      objects+=`<button class="hallSpot glass" data-act="jar:${j}" aria-label="${label}" style="left:${6.5+6.2*j}%;top:63%;width:6.2%;height:29%"><span>${id!=null?animal(id,32):j+1}</span></button>`
    }
  }else objects+=spot('wingDesk',desk,n===1?23:13,67,n===1?24:18,25)
  if(n===8)objects+=spot(b?'gallery':'museumList','鲸骨大厅',50,17,35,20)
  let task=''
  if(pendingQuest(s,'tidy')){
    const k=fitCount(s,'tidy'),label=fitPlans.tidy[k]
    const [cx,cy]=[[23,26],[85,44],[50,65]][k]
    if(k===2)objects=spot('wingDesk',desk,13,67,18,25)
    objects+=spot('dust:'+k,label,cx,cy,23,25,'sweep')
    task=btn('dust:'+k,(k+1)+'/3 '+label,'buildNow')
  }else if(ch>=2&&ch<=8){
    const site=(ch-1)%7,key=hallKeys[site]
    if(b.done[key]==null)task=btn('hall:'+site,pendingQuest(s,key)?'动手修缮':ch===2?'展签 '+(b.register?.length||0)+'/5':'修缮计划','buildNow')
    else if(ch===8)task=btn('gallery',pendingQuest(s,'guest')?'去第八展厅迎客':'第八展厅','buildNow')
    else if(chapterReady(s))task=btn('diary','翻开日记','buildNow')
  }
  return `<div id="museumRoom" class="${tour.wide?'overview':''}">
    <div class="wingBar">${btn('close','‹ 离馆')}<button class="wingScale" data-act="wingScale">${name}<small>馆藏 ${count(s.donations)}/${marineLife.length}　·　${tour.wide?'回到近景':'看全景'}</small></button>${btn('museumList','捐赠名录')}</div>
    <div class="wingScroll"><div id="wingFloor" class="wing${n}" style="--aspect:${n===8?1.74:n>=6?2.2:2.02};--visitor:${[29,29,26,24,23,22,21,19,18][n]}cqh">
    ${windowLife(n)}${objects}<div id="visitor" style="left:${tour.x}%;top:${tour.y}%"><canvas width="256" height="256" id="visitorRig"></canvas></div>
    </div>${tour.wide?`<div class="wingCaption"><b>${desk}</b><p>${wingNotes[n]}</p>${btn('wingScale','返回近景')}</div>`:''}</div>
    <div class="wingDock"><div>${btn('wingDesk',desk)}${btn('hall:'+i,'观察住客')}${task}</div>
    ${rooms.length>1?'<nav>'+tabs+'</nav>':''}<small>${tour.wide?'点上方馆名切换视角':'左右滑动参观　·　点地板走动，点展品细看'}</small></div></div>`
}
function bindMuseumRoom(){
  const floor=el('wingFloor'),box=floor.parentNode,r=tour
  const center=()=>{box.scrollLeft=floor.offsetWidth*r.x/100-box.clientWidth/2}
  if(!r.wide){
    center()
    box.querySelector('.sweep')?.scrollIntoView({block:'nearest',inline:'center'})
  }
  el('museumRoom').querySelector('.here')?.scrollIntoView({block:'nearest',inline:'center'})
  floor.onclick=e=>{
    if(r.wide)return command('wingScale')
    if(e.target.closest('button'))return
    const rect=floor.getBoundingClientRect()
    const x=bound(100*(e.clientX-rect.left)/rect.width,5,95)
    const y=bound(100*(e.clientY-rect.top)/rect.height,89,97)
    walkIndoors(x,y,r,el('visitor'),floor,el('visitorRig'))
  }
}
