'use strict'
const profiles=el('profiles'),comic=el('comic')
const slotKey=n=>n===1?cacheKey:'tidal-journal-'+n
const slotNumbers=[1,2,3]
let activeSlot=0,slotSnapshot=null,lastEarned=0
function parseSlot(raw,validate){
  try{
    if(raw===null)return {raw}
    const data=JSON.parse(raw,validate)
    if(!Array.isArray(data?.bag)||!Number.isInteger(data.site)||!sites[data.site]||!Array.isArray(data.lv)||!Number.isFinite(data.time)||data.version>10||
      (data.story&&(!data.story.photos||!data.story.done||!Number.isInteger(data.story.chapter)||!chapters[data.story.chapter]||!Array.isArray(data.story.opened))))throw Error()
    return {raw,data}
  }catch{return {invalid:true}}
}
function readSlot(n){
  try{return parseSlot(localStorage.getItem(slotKey(n)))}
  catch{return {invalid:true}}
}
function slotInfo({invalid,data:d}){
  const story=d?.story
  const label=invalid?'无法读取':story?.finished?(chapters[story.chapter+1]?'可续读 · '+chapters[story.chapter+1].title:'自由探索 · '+chapters[story.chapter].title.split(' · ')[0]+'完'):story?chapters[story.chapter].title:d?'自由模式':'新的旅程'
  const detail=invalid?'数据异常或版本较新，已禁止覆盖':d?'第 '+day(d.time)+' 天 · '+sites[d.site].name+' · '+Number(d.gold)+' 金币':'选择一种模式开始'
  return `<div><b>${label}</b><small>${detail}</small></div>`
}
const slotButton=(n,id,label,cls='')=>`<button data-slot="${n}" data-choice="${id}" class="${cls}">${label}</button>`
function openProfiles(confirm='',index=0){
  menu='profiles'
  try{localStorage.getItem(cacheKey)}
  catch{
    profiles.innerHTML='<div class="logbook"><div class="jacket"><strong>潮间日记</strong></div><main><h3>本机存储不可用</h3><p>无法读取存档，试玩进度会在关闭后丢失。允许浏览器使用本机存储后，重新打开可读取原有旅程。</p><footer>'+slotButton(-1,'story','临时故事模式','primary')+slotButton(-1,'free','临时自由模式')+'</footer></main></div>'
    if(!profiles.open)profiles.showModal()
    return
  }
  const cards=slotNumbers.map(n=>{
    const slot=readSlot(n),btn=(...args)=>slotButton(n,...args)
    const buttons=slot.invalid?'':!slot.data?btn('story','故事模式','primary')+btn('free','自由模式'):
      btn('continue','继续','primary')+(!slot.data.story?btn('join','接入故事'):'')+btn('delete','删除','erase')
    return `<section><em>0${n}</em>${slotInfo(slot)}<footer>${buttons}</footer></section>`
  }).join('')
  const del=confirm==='delete'
  profiles.innerHTML=`<div class="logbook">
    <div class="jacket"><strong>潮间日记</strong><span>${releaseVersion}　回到海边</span></div>
    <main>${confirm?`<h3>存档 0${index}　·　${del?'删除这段旅程？':'接入故事模式？'}</h3>
      <p>${del?'这格存档的收获、旅程和照片都会永久删除，无法撤销。其他存档不受影响。':'保留工具、金币、背包、收藏和房间，从序章重新踏上旅程。只有任务开放后的新动作才算进度。读完终章后恢复自由探索。'}</p>
      <footer>${slotButton(index,'back','取消')}${slotButton(index,del?'remove':'start',del?'确认删除':'从序章开始',del?'erase':'primary')}</footer>`:
      `<h3>选择存档 <small>本机自动保存</small></h3>${cards}
      <div class="saveTools"><input id="saveFile" type="file" hidden accept=".json,application/json">
        <button id="importSaves">导入存档</button><button id="exportSaves">导出存档</button></div>
      <p id="saveStatus" role="status">爷爷出海后失联了。沿着日记找寻他的足迹，修好小镇的博物馆。自由模式可随时接入故事。</p>`}</main></div>`
  if(!confirm){
    el('importSaves').onclick=()=>el('saveFile').click()
    el('saveFile').onchange=chooseBackup
    el('exportSaves').onclick=exportSaves
  }
  if(!profiles.open)profiles.showModal()
  profiles.querySelector('h3').tabIndex=-1
  profiles.querySelector('h3').focus()
}
// A backup contains only the three save strings. Keep earlier formats intact
// until the player actually continues a slot and normal migration runs.
function exportSaves(){
  const status=el('saveStatus')
  try{
    const backup=Object.fromEntries(slotNumbers.map(n=>[slotKey(n),localStorage.getItem(slotKey(n))]))
    if(Object.values(backup).every(raw=>raw===null)){
      status.textContent='还没有存档。开始一段旅程后再来导出吧。'
      return
    }
    const text=JSON.stringify(backup,null,2)
    const native=window.webkit?.messageHandlers?.saveBackup
    if(native)return native.postMessage(text)
    const url=URL.createObjectURL(new Blob([text],{type:'application/json'}))
    const link=document.createElement('a')
    link.download='潮间日记存档.json'
    link.href=url
    profiles.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    status.textContent='已请求下载「潮间日记存档.json」，请在下载列表中确认。'
  }catch{status.textContent='导出失败，请检查浏览器的存储和下载权限。'}
}
async function chooseBackup(){
  const file=this.files[0]
  this.value=''
  if(!file)return
  try{
    if(file.size>12*1024*1024)throw Error()
    const text=await file.text()
    if(this.isConnected&&profiles.open)previewBackup(text)
  }catch{
    if(this.isConnected)el('saveStatus').textContent='无法读取备份，请选择《潮间日记》导出的 JSON 文件。'
  }
}
// The planner escapes free text when rendering. Other strings are game
// identifiers or labels, some of which end up in HTML attributes.
function checkSaveField(key,value){
  if(['__proto__','constructor','prototype'].includes(key)||/[<>"']/.test(key)||
    key!=='note'&&typeof value==='string'&&/[<>"']/.test(value))throw Error()
  return value
}
function backupSlots(text){
  const backup=JSON.parse(text.replace(/^\uFEFF/,''))
  const entries=[]
  const natural=x=>Number.isSafeInteger(x)&&x>=0
  for(const n of slotNumbers){
    const value=backup[slotKey(n)]
    if(value==null)continue
    const raw=typeof value==='string'?value:JSON.stringify(value)
    const {data:d}=parseSlot(raw,checkSaveField)
    if(!d||!natural(d.time)||!natural(d.gold)||!d.bag.length||!d.bag.every(natural)||
      !d.lv.length||!d.lv.every(natural)||(d.version!=null&&!natural(d.version)))throw Error()
    entries.push({n,raw,data:restore(d)})
  }
  if(!entries.length)throw Error()
  return entries
}
function previewBackup(text){
  const entries=backupSlots(text)
  const current=slotNumbers.map(n=>localStorage.getItem(slotKey(n)))
  const free=slotNumbers.filter(n=>current[n-1]===null)
  const available=new Set(free)
  for(const e of entries){
    e.exists=current.includes(e.raw)
    if(!e.exists&&available.delete(e.n))e.to=e.n
  }
  const rows=entries.map(e=>{
    let control='本机已有'
    if(!e.exists&&free.length){
      if(!e.to){
        e.to=available.values().next().value
        available.delete(e.to)
      }
      control='<select aria-label="存档 0'+e.n+' 导入位置"><option value="0">跳过</option>'+
        free.map(n=>'<option value="'+n+'" '+(e.to===n?'selected':'')+'>导入到 0'+n+'</option>').join('')+'</select>'
    }else if(!e.exists)control='没有空格'
    return '<section><em>0'+e.n+'</em>'+slotInfo(e)+'<footer>'+control+'</footer></section>'
  }).join('')
  const main=profiles.querySelector('main')
  main.innerHTML='<h3 tabindex="-1">导入存档 <small>备份预览</small></h3>'+rows+
    '<p id="saveStatus" role="status"></p><footer class="saveTools">'+slotButton(0,'back','取消')+
    '<button id="confirmImport" class="primary">确认导入</button></footer>'
  main.querySelector('h3').focus()
  const rowsInPage=main.querySelectorAll('section'),confirm=el('confirmImport')
  function selected(){
    return entries.map((e,i)=>({raw:e.raw,to:Number(rowsInPage[i].querySelector('select')?.value)})).filter(e=>e.to)
  }
  function refresh(){
    const chosen=selected()
    const conflict=new Set(chosen.map(e=>e.to)).size!==chosen.length
    confirm.disabled=!chosen.length||conflict
    el('saveStatus').textContent=conflict?'每段旅程请选择不同的空格。':
      entries.every(e=>e.exists)?'这些存档已在本机，无需重复导入。':
      !free.length?'没有空格。请先导出本机存档，再腾出位置。':'只写入选中的空格，已有存档保持不变。'
  }
  main.onchange=refresh
  refresh()
  confirm.onclick=()=>{
    const chosen=selected()
    let message
    try{
      importSaves(chosen)
      message='已导入存档 '+chosen.map(e=>'0'+e.to).join('、')+'。选择「继续」回到海边。'
    }catch{message='未能完成导入，请检查空格、其他窗口和可用存储空间。'}
    openProfiles()
    if(el('saveStatus'))el('saveStatus').textContent=message
  }
}
function importSaves(chosen){
  const written=[]
  try{
    for(const {raw,to} of chosen){
      const key=slotKey(to)
      if(!slotNumbers.includes(to)||localStorage.getItem(key)!==null)throw Error()
      localStorage.setItem(key,raw)
      written.push({key,raw})
    }
  }catch(error){
    // A later slot may hit the storage quota. Undo only our own writes.
    for(const {key,raw} of written)if(localStorage.getItem(key)===raw)localStorage.removeItem(key)
    throw error
  }
}
profiles.oncancel=e=>e.preventDefault()
profiles.onclick=e=>{
  e.stopPropagation()
  const b=e.target.closest('[data-choice]')
  if(!b)return
  const n=+b.dataset.slot,id=b.dataset.choice
  if(id==='back')return openProfiles()
  const {raw,data,invalid}=n===-1?{}:readSlot(n)
  if(invalid)return openProfiles()
  if(id==='join'||id==='delete'){
    slotSnapshot=raw
    return openProfiles(id,n)
  }
  if(['remove','start'].includes(id)&&slotSnapshot!==raw)return openProfiles()
  if(id==='remove'){
    localStorage.removeItem(slotKey(n))
    return openProfiles()
  }
  if(!!data!==['continue','start'].includes(id))return openProfiles()
  s=restore(data)
  if(id==='start'||id==='story')beginStory(s)
  slotSnapshot=raw;activeSlot=n
  px=s.position?.x??landing(s.site).x;py=s.position?.y??landing(s.site).y
  el('player').style.left=px+'%';el('player').style.top=py+'%'
  achieved=medals.map(m=>!!m[2](s))
  profiles.close();menu='';view.site=-1;lastFrame=elapsed=0
  lastEarned=Object.keys(s.story?.done||{}).length
  draw()
  if(s.story?.intro>=0)playComic(false)
  else if(s.story?.museumNotice)openMenu('museum','notice')
  else if(!data&&guide.showModal)startGuide()
  else if(s.story&&(!s.story.finished||chapterReady(s)))openMenu('diary')
  if(s.tideGift&&!data?.tideGift)queueMicrotask(showTideGift)
}
function storeSlot(){
  if(s.story){
    const ids=Object.keys(s.story.done)
    if(ids.length>lastEarned){
      const q=errands.find(q=>q.id===ids.at(-1))
      if(q&&q.photo==null)notify('✓ '+q.name+(chapterReady(s)?' · 打开日记翻页':''))
    }
    lastEarned=ids.length
  }
  if(activeSlot===-1){storageOK=false;return}
  try{
    const key=slotKey(activeSlot)
    if(localStorage.getItem(key)!==slotSnapshot)throw Error()
    const next=JSON.stringify(s)
    localStorage.setItem(key,next)
    slotSnapshot=next;storageOK=true
  }catch{
    if(storageOK)notify('存档被其他窗口更改或空间不足，已停止写入')
    storageOK=false
  }
}

function illustration(code){
  if(code==='p0'||code==='b2')return '<span class="frameArt homecoming '+(code==='p0'?'childhood':'arrival')+'"></span>'
  const i=Number(code.slice(1))
  if(code[0]==='p'&&memories[i]?.[2])return illustration(memories[i][2])
  if(code[0]==='r')return '<span class="frameArt reunionArt" style="background-position:'+i%2*100+'% '+Math.floor(i/2)*100+'%"></span>'
  if('defghij'.includes(code[0]))return '<span class="frameArt coastArt coast'+('defghij'.indexOf(code[0])+2)+'" style="background-position:'+i%2*100+'% '+Math.floor(i/2)*50+'%"></span>'
  return `<span class="frameArt ${code[0]==='p'?'snapshot':code[0]==='c'?'storyboard flashback':'storyboard'}" style="background-position:${i%2*100}% ${Math.floor(i/2)*(code[0]==='p'?50:100)}%"></span>`
}
let frameIndex=0,frameTimer,playing=false,rewatching=false
let filmChapter=0
function playComic(again,ch=s.story.chapter){
  if(ch>s.story.chapter||!chapters[ch]?.film?.length)return
  filmChapter=ch
  rewatching=again;playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
  menu='comic';comic.showModal()
  frameAt(again?0:s.story.intro)
  soundscape.wake()
}
function scheduleFrame(){
  clearTimeout(frameTimer)
  if(playing&&!document.hidden)frameTimer=setTimeout(()=>frameAt(frameIndex+1),7800)
}
function frameAt(i){
  clearTimeout(frameTimer)
  const {film,title:chapterTitle}=chapters[filmChapter]
  if(!film[i]){
    comic.close()
    if(!rewatching)s.story.intro=-1
    save()
    if(rewatching)openMenu('diary','pages',filmChapter+1)
    else if(s.story.museumNotice)openMenu('museum','notice')
    else if(filmChapter)openMenu('narrative','chapter',filmChapter)
    else openMenu('diary','tasks')
    return
  }
  frameIndex=i
  if(!rewatching){s.story.intro=i;save()}
  const [art,title,line,quote]=film[i]
  comic.innerHTML=`<div class="strip${filmChapter===1?' chapterFilm':filmChapter>1?' coastFilm':''}">
    <header>${chapterTitle} <button data-film="skip">${rewatching?'返回日记':filmChapter?'跳过过场':'跳过片头'} ›</button></header>
    <button class="panels" data-film="next" aria-label="下一幅">${illustration(art)}<b>${title}</b></button>
    <div class="lines" aria-live="polite"><p>${line}</p><strong>${quote}</strong></div>
    <footer><button data-film="back" ${i?'':'disabled'}>‹ 上一幅</button><span>${String(i+1).padStart(2,'0')} / ${String(film.length).padStart(2,'0')}</span>
    <button data-film="play">${playing?'暂停':'自动播放'}</button><button class="action gold" data-film="next">${i===film.length-1?(rewatching?'回到日记':filmChapter?'翻开日记':'翻开旅程'):'下一幅 ›'}</button></footer></div>`
  scheduleFrame()
}
comic.oncancel=e=>{e.preventDefault();frameAt(-1)}
comic.onclick=e=>{
  e.stopPropagation()
  const b=e.target.closest('button')
  if(!b)return
  const op=b.dataset.film
  if(op==='play'){
    playing=!playing;b.textContent=playing?'暂停':'自动播放'
    scheduleFrame();return
  }
  if(op==='back')playing=false
  frameAt(op==='skip'?-1:frameIndex+(op==='back'?-1:1))
}
document.addEventListener('visibilitychange',()=>{if(comic.open)scheduleFrame()})


function nextTask(){
  const b=s.story,open=errands.filter(q=>available(s,q))
  return open.find(q=>q.id===b.focus)||open.find(q=>!q.optional)||open.find(q=>q.chapter===b.chapter)||open[0]
}
function questHud(){
  if(!s.story||guideReturn)return ''
  const b=s.story,q=nextTask()
  const label=chapterReady(s)&&!b.focus?(nextChapter(s)?'进入下一章':'完成本章'):q?q.name:'旧相册'
  const manual=q?.manual&&label===q.name
  return '<div class="questHud panel">'+btn('diary',b.fold?'日记':(manual?'<em class="handTag">亲手</em>':'<em>日记</em>')+'<span>'+label+'</span>','','日记 · '+label)+btn('fold',b.fold?'＋':'－','','收起或展开任务')+'</div>'
}
const photoCount=()=>Object.keys(s.story.photos).length
// Keep the original group photo (41) in the final slot of older albums.
const albumOrder=memories.map((_,i)=>i).sort((a,b)=>(a===41?Infinity:a)-(b===41?Infinity:b))
const photoChapter=i=>errands.find(q=>q.photo===i).chapter
const chapterShort=i=>chapters[i].title.split(' · ')[0]
function taskRoute(q){
  if(q.id==='headlamp')return !s.lamp?action('gear:7','买头灯'):dark(s.time)?action('lightNow','开灯'):action('time','看时钟')
  if(q.chapter>=4)return expeditionRoute(q)
  if(q.chapter>=2){
    const route={
      ticket:['town:0','问阿潮'],bus:['town:0','乘早班车'],caseCrab:['cabinet:make','去标本柜'],
      register:['hall:1','核对展签'],reefHall:['hall:1','去修复'],forestHall:['hall:2','去修复'],
      ranger:['town:3','找林伯'],basket:['town:3','交食材'],manual:['town:3','取手册'],stew:['kitchen','去厨房']
    }[q.id]
    if(route)return action(...route)
    if(s.site!==q.chapter-1||!el('house').hidden||q.id==='estuary')return action('fieldTrip:'+(q.chapter-1),'去'+sites[q.chapter-1].name)
    if(['highMark','lowMark'].includes(q.id)){
      const desired=q.id==='highMark'?2:0
      return phase(s.time)===desired?action('markTide:'+q.id,'记水线',false,'gold'):action('wait:'+(((desired-phase(s.time)+4)%4)*180-s.time%180),'等到'+stages[desired])
    }
    if(q.id==='replaceRock'&&s.story.looseStone!=null)return action('returnRock','放回原位')
    if(q.id==='greenCrab'&&!dark(s.time)||['still','walker','fiddlers','clawSides'].includes(q.id)&&dark(s.time))return action('time','看时钟')
    return action('close','去海边')
  }
  const options={
    home:['home','回小屋'],letter:['readLetter','读信'],captain:['town:0','见阿潮'],rack:['visitRack','看工具架'],
    sale:['market:sell','去售卖'],net:['gear:4','去市场'],shrimp:['trap','看地笼'],moon:['time','看时钟'],supper:['town:1','找小葵'],
    tidy:['museum','去打扫'],fog:['detail:189','看线索']
  }
  const bay=['shore','clam','razor','crab','watch','moon','shrimp','fog'].includes(q.id)
  if(bay&&(s.site!==0||!el('house').hidden))return action('toBay','去月牙湾')
  const [key,label]=options[q.id]||['close','去沙滩']
  return action(key,label)
}
function chapterChoice(){
  const next=nextChapter(s)
  return '<div class="chapterChoice"><strong>'+chapters[s.story.chapter].title.split(' · ')[0]+'完</strong>'+
    '<p>'+(next?'下一章　'+next.title:'日记写完了。回月牙湾，沿着当年的脚印再走一遍。')+'</p>'+
    action('pageTurn',next?'进入下一章':'看尾声 · 自由探索',false,'gold')+btn('close','先留在本章')+'</div>'
}
// Reveal only visible rows, once per chapter and save slot. Keep normal flow
// throughout so tapping a task never shifts its neighbours.
let sheetObserver
function bindTaskSheet(){
  sheetObserver?.disconnect()
  sheetObserver=null
  const b=s.story
  if(!b||menu!=='diary'||tab!=='tasks'||b.shownSheet===b.chapter)return
  const rows=el('paper').querySelectorAll('.assignments .recto > .errand')
  if(!rows.length)return
  function markRead(){
    if(b.shownSheet===b.chapter)return
    b.shownSheet=b.chapter
    save()
  }
  if(reducedMotion()||!window.IntersectionObserver)return markRead()
  const observer=sheetObserver=new IntersectionObserver(entries=>{
    if(observer!==sheetObserver||menu!=='diary'||s.story!==b)return
    let i=0
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue
      markRead()
      observer.unobserve(target)
      target.style.setProperty('--lag',Math.min(i++,7)*105+'ms')
      target.classList.add('inkIn')
      target.addEventListener('animationend',()=>target.classList.remove('inkIn'),{once:true})
    }
  })
  rows.forEach(row=>observer.observe(row))
}
function taskPage(ch){
  const b=s.story,list=errands.filter(q=>q.chapter===ch),main=list.filter(q=>!q.optional)
  const left=main.filter(q=>b.done[q.id]==null).length
  const finish=b.finished&&ch===b.chapter
  const title=`<div class="chapterLine"><b>${chapters[ch].title}</b><small>主线 ${main.length-left} / ${main.length}</small></div>`
  const end=left?'':ch===b.chapter&&chapterReady(s)?chapterChoice():
    '<p>本章已读完。'+(finish?'你可以继续自由探索，补完调查。':'')+'</p>'+(finish?action('gallery','重访第八展厅')+action('narrative:end','重看尾声'):'')
  const focus=nextTask()
  return title+end+list.map(q=>{
    const done=b.done[q.id]!=null,open=available(s,q)
    const progress=fitPlans[q.id]?fitCount(s,q.id)+'/'+fitPlans[q.id].length:q.id==='sale'?b.sales+'/200':q.id==='supper'||q.id==='basket'?dinnerText(s,true,q.id==='basket'?lunchItems:dinnerItems):
      q.goal>1?(b[q.id]?.length||0)+'/'+q.goal:''
    const records=open&&q.chapter>=4?expeditionProgress(q):open&&Array.isArray(b[q.id])?'<small>已记录　'+b[q.id].map(id=>q.id==='clawSides'?(id===1?'画面右侧':'画面左侧'):species[id].name).join('、')+'</small>':''
    const hint=open?taskHint(s,q).replace('亲手','<strong class="byHand">亲手</strong>')+tideHelp(q):''
    return `<div class="errand ${open?'live':''}" data-task="${q.id}">
      <div><div class="taskHeading"><b>${done?'✓ ':q===focus?'◆ ':'◇ '}${q.optional?'调查 · ':''}${q.name}</b>
        <button class="marginToggle" data-act="aside:${q.id}" aria-label="${q.name}的小记" aria-expanded="false" aria-controls="aside-${q.id}"><svg width="14" height="17" viewBox="0 0 14 17" aria-hidden="true"><path fill="currentColor" d="M2 1H12V16L7 12L2 16Z"/><path fill="none" stroke="#fff2c9" d="M4 5h6M4 8h4"/></svg>小记</button>
        ${q.manual?'<em class="handTag">亲手</em>':''}${open&&progress?'<span>'+progress+'</span>':''}</div>
      <div class="taskAside" id="aside-${q.id}" hidden>${q.note}${q.manual&&(!open||q.id!=='fiddlers')?'<small>需手动捕获，自动赶海与地笼不计入。</small>':''}</div>
      <small>${done?'第 '+day(b.done[q.id])+' 天 · '+clock(b.done[q.id]):open?hint:'先完成「'+q.requires.filter(id=>b.done[id]==null).map(id=>errands.find(v=>v.id===id).name).join('」「')+'」'}</small>${records}${open?taskLinks(q):''}</div>
      ${open?'<aside>'+taskRoute(q)+(q===focus?'<small>追踪中</small>':btn('track:'+q.id,'追踪'))+'</aside>':done&&q.photo!=null?btn('photo:'+q.photo,'看照片 ›'):''}</div>`
  }).join('')
}
function townView(){
  const i=Number(tab)||0,[name,job]=locals[i],b=s.story
  let say=[
    '我这条船一天跑四趟。每回靠岸，都有一群鸥比我先到。',
    '蛤蜊得等它自己开口。你要是心急，汤就老啦。',
    '我爸老周以前跟一位老先生潜过水。每次出海，他都仔细包好那台旧相机。',
    '鹭鸟落脚的地方，等潮退了再走。泥地上有好多脚印，够看上半天。'
  ][i],buttons=''
  const visit=meeting(i)
  if(visit){[say,buttons]=visit}
  else if(i===4){say='我在海的另一边做调查。等你读到那封旧信，再来找我。'}
  else if(i===0&&pendingQuest(s,'ticket')){
    say='这是最近的票。司机记得你爷爷下车就去了旧校舍。以前，他借两张课桌摆了十二件展品。我带你去找那两张桌子。'
    buttons=action('meet:ticket','接过车费 · '+sites[1].fare+' 金币')
  }else if(i===0&&pendingQuest(s,'bus')){
    say='早班车六点开。上车记得坐左边，转过弯就能看见海。那十五枚硬币够你买票了。'
    const wait=(360-s.time%1440+1440)%1440
    buttons=s.site===1?action('toBay','先回月牙湾车站'):
      action('morningBus',(wait?'等到'+(s.time%1440>360?'明早':'早上')+'六点乘车':'现在乘车')+' · 15 金币',s.gold<15,'gold')+
      (s.gold<15?action('market:sell','售卖筹车费'):'')
  }else if(i===0&&b?.done.bus!=null){
    say='那两张课桌，放学后得搬回教室。如今终于有间展厅，让孩子们天天都能看了。'
    buttons=action('hall:1','去礁石展厅')
  }else if(i===3&&pendingQuest(s,'ranger')){
    say='手册收到了，夹着一页新航线。你爷爷画这本手册时，在同一个洞口坐了三个下午。来白鹭滩吧，看看那只大螯还在不在。'
    buttons=action('meet:ranger','记下渡口的位置')
  }else if(i===3&&pendingQuest(s,'estuary')){
    say='上船前备好抄网和鱼叉。退潮以后，先去倒木边找找。'
    buttons=s.site===2?action('toBay','先回月牙湾码头'):action('map','去码头')
  }else if(i===3&&pendingQuest(s,'basket')){
    say='巡林的人快回来了。你带虾和牡蛎，我来生火，晚上一起吃。'
    buttons='<p>可用 '+dinnerText(s,true,lunchItems)+'</p>'+action('meet:basket','交给林伯',!dinnerReady(s,lunchItems))+taskLinks(errands.find(q=>q.id==='basket'))
  }else if(i===3&&pendingQuest(s,'manual')){
    say='翻到最后一页。看见气瓶旁那行蓝字了吗？出海前他去星砂礁试过电台，跟他通话的是老周的女儿阿岚。'
    buttons=action('meet:manual','接过调查手册',false,'gold')
  }else if(i===3&&b?.done.manual!=null){
    say='手册的背面画着老周的潜具。他女儿阿岚就在港口，等你布好展墙，去问问她吧。'
    buttons=action('hall:2','去红树林展厅')
  }else if(i===3&&b?.done.basket!=null){
    say='虾和牡蛎都收到了。等你记完洞口和盘根的住客，再做好海鲜炖锅，就来取手册。'
  }else if(i===0&&pendingQuest(s,'captain')){
    say='港口已经请沿途的船帮忙留意了。我守着电台。咦，这顶小草帽……你爷爷出发前也带着这张照片！'
    buttons=action('remember','他出发前说过什么？')
  }else if(!i&&b?.done.captain!=null){
    say='他说回来要跟你比一场。那把沙铲换了新柄，搁在小屋的工具架上。你去看看，他在木头上刻了什么。'
    if(pendingQuest(s,'rack'))buttons=action('visitRack','回小屋检查工具')
  }else if(i===1&&b?.done.supper!=null){
    say='这个做法是你爷爷教我妈妈的。他出海前还和小满号的轮机员来吃过。两人走得急，把车票落在这张老照片底下了。'
    buttons='<p>得到了花蛤汤面和一张旧照片。照片上的姑娘，是小葵的妈妈。</p>'+action('photo:5','翻看海边的晚餐')
  }else if(i===1&&b?.chapter===1){
    say='你爷爷说过，汤里得有两种鲜味。帮我带'+dinnerText(s)+'来吧，咱们按老方子做一碗。'
    buttons=(pendingQuest(s,'supper')?'<p>可用 '+dinnerText(s,true)+'</p>'+action('serve','交付食材，一起做面',!dinnerReady(s)):'<p>先亲手挖到'+species[0].name+'，再找'+species[1].name+'。</p>')+taskLinks(errands.find(q=>q.id==='supper'))
  }
  return '<div class="tabs">'+locals.map(([n],j)=>btn('town:'+j,n,j===i?'active':'')).join('')+
    `</div><div class="townTalk"><span class="portrait face${[0,1,3,4,5][i]}"></span><div><h3>${name} · ${job}</h3><p>「${say}」</p>${buttons}</div></div>`+
    '<div class="bookTools">'+btn('talk:'+i,'打听海况')+btn('market','去市场')+(b?btn('diary','任务日记'):'')+'</div>'
}
function diaryHint(a){
  if(!s.story?.chapter)return ''
  const ch=originSite[a.id]+1
  if(ch>s.story.chapter)return ''
  const note={
    0:'爷爷画了两个并排的小孔，在旁边写下「先轻轻挖开一圈」。',
    1:'我发现一条又细又长的缝，沙铲慢了半拍，蛏子已经钻下去了。',
    48:'高处的沙滩上有成串小沙球。别急着追，在洞口守一会儿。',
    32:'在星砂礁的海葵触手间，找一点橘红。',10:'桌珊瑚下的触角，放下诱饵再等一等。',39:'凌晨三点到六点，带Ⅲ级手套去星砂礁的桌珊瑚。',196:'阿岚在星砂礁的排卵日记下过这种细长的吻。',
    44:'午夜到三点，在蓝鲸湾的鳝洞旁守候。',49:'顺着巨藻向上找藻冠，鱼群经过的时候，记下长度和体重。',165:'下午三点至六点，在巨藻湾藻冠下留心它的斑纹。',202:'蓝色夜光潮的晚上，在熔岩角找发光的玄武岩缝，带上Ⅱ级手套。',
    21:'蚝床上露出螺尖，拨开附着物再用手套取下。',22:'退潮后看看岩面，藤壶旁有一颗颗小螺。',
    4:'石缝边有动静。戴手套轻抬石头，追上逃开的蟹。',191:'黑石屿起风时，翻看海带下的扇形轮廓。',
    27:'白天去白鹭滩，在倒木附近带着鱼叉等它。',5:'白天靠近泥洞，停下脚步，等挥着大螯的住客回来。',
    6:'夜里翻看白鹭滩的盘根，带上Ⅱ级手套。',193:'白鹭滩下雨时，到盘根间找一抹金黄。',
    194:'电视预报河口大潮的那天，带上Ⅱ级鱼叉到白鹭滩盘根下守候。',
    189:'有雾的日子去月牙湾，退潮后留意浅水里那片会动的沙。'
  }[a.id]
  return note?'<div class="weatherHint"><b>爷爷的日记 · '+chapterShort(ch)+'</b><p>'+note+'</p></div>':''
}
let photoOrigin=null
function putPhotoBack(){
  const origin=photoOrigin
  photoOrigin=null
  if(!origin)return openMenu('diary','photos')
  openMenu(origin.menu,origin.tab,origin.selected)
  el('paper').querySelector('.leaves').scrollTop=origin.scroll
  el('paper').querySelector('.recto').scrollTop=origin.right
}
function storyCommand(cmd,arg,i){
  if(expeditionCommand(cmd,arg,i))return true
  switch(cmd){
    case 'switchSlot':
      save()
      if(!storageOK)return notify('当前进度未写入，暂不切换，请检查可用空间和其他窗口。')
      location.reload();break
    case 'meet':
      if(['ticket','ranger','basket','manual'].includes(arg)&&storyEvent(s,arg))sound('get')
      refresh();break
    case 'morningBus':
      if(!pendingQuest(s,'bus')||s.site===1||s.gold<sites[1].fare)break
      advanceClock(s,(360-s.time%1440+1440)%1440)
      command('go:1');break
    case 'fieldTrip':
      if(s.site===i&&pendingQuest(s,'estuary'))return openMenu('town','3')
      if(s.site!==i)openMenu('map')
      else if(!el('house').hidden)leaveHouse()
      else closeMenu()
      break
    case 'markTide':
      if(!el('house').hidden||!['lowMark','highMark'].includes(arg))break
      if(storyEvent(s,arg)){save();openMenu('narrative',arg)}
      break
    case 'returnRock':
      if(s.site===1&&s.story.looseStone!=null&&storyEvent(s,'replaceRock')){
        delete s.story.looseStone;delete s.story.stoneIndex
        draw();openMenu('narrative','rock')
      }
      break
    case 'reviewCrab':
      if(menu==='cabinet'&&storyEvent(s,'caseCrab',i))refresh()
      break
    case 'reviewGift':
      if(menu==='museum'&&selected===1){storyEvent(s,'register',i);refresh()}
      break
    case 'forestPrint':
      if(s.story?.done.forestHall!=null)openMenu('narrative','print')
      break
    case 'albumLeaf':openMenu('diary','photos',i+1);break
    case 'fold':s.story.fold=!s.story.fold;hud();save();break
    case 'aside':{
      const note=el('aside-'+arg)
      if(menu!=='diary'||!note)break
      note.hidden=!note.hidden
      note.previousElementSibling.querySelector('button').setAttribute('aria-expanded',String(!note.hidden))
      if(!note.hidden)note.scrollIntoView({block:'nearest'})
      break
    }
    case 'track':s.story.focus=arg;refresh();break
    case 'replayFilm':playComic(true,i||0);break
    case 'taskBook':{
      taskOrigin={menu,tab,selected,scroll:el('paper').querySelector('.leaves')?.scrollTop||0,right:el('paper').querySelector('.recto')?.scrollTop||0}
      openMenu('book','全部',i)
      el('paper').querySelector('article').scrollIntoView({block:'nearest'})
      break
    }
    case 'backTask':returnToTask();break
    case 'leaf':openMenu('diary','pages',i+1);break
    case 'putBack':putPhotoBack();break
    case 'photo':
      if(s.story.photos[i]!=null){
        const leaves=el('paper').querySelector('.leaves')
        photoOrigin=leaves?{menu,tab,selected,scroll:leaves.scrollTop,right:leaves.querySelector('.recto').scrollTop}:null
        openMenu('narrative','photo',i)
      }
      break
    case 'flipPrint':{
      const print=el('paper').querySelector('.loosePrint')
      const turned=print.classList.toggle('flipped')
      print.firstElementChild.setAttribute('aria-pressed',turned)
      print.querySelector('.bookTools [data-act=flipPrint]').textContent=turned?'翻到正面 ↻':'翻到背面 ↻'
      break
    }
    case 'readLetter':case 'desk':
      if(el('house').hidden){
        const home=pendingQuest(s,'home')
        showHouse()
        if(home)break
      }
      if(storyEvent(s,'letter'))openMenu('narrative','letter')
      else openMenu('diary')
      break
    case 'remember':
      storyEvent(s,'captain');save();openMenu('town','0');break
    case 'visitRack':
      if(el('house').hidden)showHouse()
      openMenu('rack');break
    case 'checkRack':
      if(!storyEvent(s,'rack'))return true
      save();openMenu('narrative','tools');break
    case 'toBay':
      if(s.site!==0)command('go:0')
      else if(!el('house').hidden)leaveHouse()
      else closeMenu()
      break
    case 'checkNet':storyEvent(s,'net');save();openMenu('diary');break
    case 'serve':
      if(storyEvent(s,'supper'))sound('get')
      save();openMenu('town','1');break
    case 'pageTurn':
      if(turnPage(s)){
        if(s.story.finished){
          if(!el('house').hidden)leaveHouse()
          px=landing(0).x;py=landing(0).y;tracks=[]
          el('player').style.left=px+'%';el('player').style.top=py+'%'
          draw();openMenu('narrative','end')
        }else{save();playComic(false)}
      }
      break
    default:return false
  }
  return true
}
function photoMount(i){
  const q=errands.find(v=>v.photo===i),locked=s.story.photos[i]==null
  const name=locked?(q.chapter>s.story.chapter?chapterShort(q.chapter):q.name):memories[i][0]
  return btn('photo:'+i,`<span class="photoWell"><span class="photoPaper">${locked?'':illustration('p'+i)}</span><i></i><i></i><i></i><i></i></span><span>${name}</span>`,'mountPhoto'+(locked?' vacant':''),locked?'未收集 · '+name:'抽出照片 · '+name,locked)
}
function albumPhoto(i){
  return '<div class="journalPrint">'+photoMount(i)+'<p>'+memoryNote(i)+'</p></div>'
}
function loosePhoto(i){
  const t=s.story.photos[i]
  return `<div class="loosePrint">
    <button data-act="flipPrint" aria-label="翻转照片" aria-pressed="false"><span class="printCard">
    <span class="frontPrint">${illustration('p'+i)}<b>${memories[i][0]}</b></span>
    <span class="backPrint"><small>${chapterShort(photoChapter(i))}　·　第 ${day(t)} 天　${clock(t)}</small><span>${memoryNote(i)}</span><em>${photoChapter(i)===8?'海洋博物馆':sites[Math.max(0,photoChapter(i)-1)].name}</em></span></span></button>
    <div class="bookTools">${btn('putBack','‹ 放回原位')}${btn('flipPrint','翻到背面 ↻')}${btn('diary','任务日记')}</div></div>`
}
function diaryPage(i){
  const c=chapters[i]
  return `<div class="inkPage"><small>${c.title}</small><h3>${c.date}</h3>
    <p>${c.text}</p><strong>—— 爷爷</strong>${i?'<p class="pencil">页边还有行小字，「'+c.margin+'」</p>'+(c.clue!=null?action('detail:'+c.clue,'查看图鉴线索'):''):''}${entryExtra(i)}</div>`
}
function volume(left,right,format='',nav='',foot=''){
  return `<div class="volume ${format}">${nav}<div class="leaves">
    <div class="leaf verso">${left}</div><div class="leaf recto">${right}</div>
  </div>${foot}</div>`
}
function frontispiece(){
  return illustration('b3')+'<h3>潮间日记</h3><p>扉页上夹着一封没拆开的信。信封上，是爷爷一笔一画写下的我的名字。</p>'
}
function diaryView(){
  const b=s.story
  if(!b)return '<h3>爷爷的日记</h3><p>目前是自由模式。从存档页选择「接入故事」，可以从头读起，保留现有收获与工具。</p>'+action('switchSlot','存档管理')
  if(!tab)tab='tasks'
  const top=tabs([['tasks','任务'],['pages','日记'],['photos','相册 '+photoCount()+'/'+memories.length]])
  const controls='<div class="bookTools">'+btn('replayFilm','重看序章')+btn('town:0','小镇居民')+(activeSlot>0?btn('switchSlot','存档 0'+activeSlot+' ›'):'临时试玩')+'</div>'
  if(tab==='photos'){
    const page=selected?selected-1:Math.max(0,b.chapter-1)
    const ids=albumOrder.filter(i=>Math.max(0,photoChapter(i)-1)===page)
    const pages=albumFoot(page)
    return volume(ids.slice(0,3).map(photoMount).join(''),ids.slice(3).map(photoMount).join(''),'album',top,pages)
  }
  if(tab==='pages'){
    if(b.done.letter==null)return volume(frontispiece(),action(b.done.home==null?'home':'readLetter','回小屋读信'),'entries',top,controls)
    const ch=selected?selected-1:b.chapter
    const turns='<div class="turnLeaves">'+btn('leaf:'+(ch-1),'‹ 上一篇','',null,!ch)+
      '<small>第 '+(ch+1)+' / '+(b.chapter+1)+' 篇</small>'+btn('leaf:'+(ch+1),'下一篇 ›','',null,ch===b.chapter)+'</div>'+btn('replayFilm:'+ch,ch?'▷ 重看本章过场':'▷ 重看片头','replayChapter')
    const mounts=albumOrder.map(i=>(photoChapter(i)===ch?photoMount(i):'')).join('')
    return volume(diaryPage(ch)+turns,'<div class="insertions">'+mounts+'</div>','entries',top,controls)
  }
  const left=b.done.letter==null?frontispiece():diaryPage(b.chapter)+photoMount(memories.findIndex((_,i)=>photoChapter(i)===b.chapter))
  const history=chapters.slice(0,b.chapter).map((c,i)=>{
    const missing=errands.filter(q=>q.chapter===i&&available(s,q))
    const tracking=missing.some(q=>q.id===b.focus)
    return '<details '+(tracking?'open':'')+'><summary>'+c.title+(missing.length?' · 调查 '+missing.length:' · 已完成')+'</summary>'+taskPage(i)+'</details>'
  }).join('')
  return volume(left,taskPage(b.chapter)+history,'assignments',top,controls)
}
function narrativeView(){
  if(tab==='chapter'&&selected>=4)return entryStart(selected)
  if(tab==='photo')return loosePhoto(selected)
  if(tab==='tools')return volume('<h3>木柄上的刻痕</h3><p>工具架上还搁着一截旧木柄，上面有两道歪歪扭扭的刻痕。我记得那是我量过的两只蛤蜊，一只比另一只大一点。</p><p>「明天再来，说不定能碰见更大的呢。」</p>',
    sprite(1,84)+'<p>我握住新换的木柄。原来，他把那截旧木头也留了下来。</p>'+action('toBay','带上沙铲，回月牙湾'))
  if(tab==='bay')return volume(albumPhoto(1),'<p>站在沙地上回望，窗外那弯海，和照片里的一模一样。翻过信封，第一张还读得清的日记写于 1978 年。</p>'+chapterChoice())
  if(tab==='letter')return volume(diaryPage(0),albumPhoto(0)+action('town:0','带着照片去找阿潮'))
  if(tab==='print')return volume(illustration('e0'),'<h3>白鹭滩 · 展墙设计图</h3><p>前景留给潮沟，后面画上树根。把孩子们的视线放低一点，就能看见泥面上的洞口。</p>'+action('hall:2','参观红树林展厅'))
  if(tab==='lowMark'||tab==='highMark'||tab==='rock'){
    const low=tab==='lowMark',stone=tab==='rock'
    return volume(illustration(low?'d1':'d2'),'<h3>黑石屿 · '+clock(s.time)+'</h3><p>'+(stone?'我轻轻把石头放回原处，让潮水沿着原来的缝隙流过。':low?'最低的一级台阶露了出来。我在水线旁画下两个潮池，池沿有螺爬过的痕迹。':'海水盖过石阶。我把这条水线描在日记上，才发现海水每天都要爬这么高。')+'</p>'+action('diary','夹进日记'))
  }
  if(tab==='chapter'&&selected>=2){
    const ids=selected===2?[4,21,22,191]:[27,5,6,193,194]
    return volume(diaryPage(selected),photoMount(selected===2?6:11)+'<p>图鉴补上了'+ids.map(id=>species[id].name).join('、')+'的手记。</p>'+action('town:'+(selected===2?0:3),selected===2?'去问阿潮':'拜访林伯',false,'gold')+action('diary','查看本章任务'))
  }
  if(tab==='chapter')return volume(diaryPage(1),photoMount(2)+'<p>图鉴已补上'+[0,1,48,189].map(id=>species[id].name).join('、')+'的手记。等我亲手挖到'+species[0].name+'，就能补上这张照片。</p>'+action('diary','看看第一章任务'))
  return lateNarrative()
}

function shovelRow(){
  return '<div id="gear1" class="row">'+sprite(1,48)+'<div><b>'+tools[1].name+' · 尚未领取</b><small>跟随序章，在小屋工具架领取。'+(s.story.shovelLevel>1?'已保留 '+rank[s.story.shovelLevel]+' 级升级。':'')+'</small></div></div>'
}
let taskOrigin=null
function taskLinks(q){
  const ids=taskIds(s,q)
  if(!ids.length)return ''
  return '<div class="taskRefs">'+ids.map(id=>btn('taskBook:'+id,(Array.isArray(s.story[q.id])&&s.story[q.id].includes(id)?'✓ ':'')+animal(id,30)+(ids.length>1?species[id].name+' · ':'')+'查看图鉴 ›','','查看图鉴 · '+species[id].name)).join('')+'</div>'
}
function returnToTask(){
  const origin=taskOrigin
  if(!origin)return
  openMenu(origin.menu,origin.tab,origin.selected)
  const leaves=el('paper').querySelector('.leaves')
  if(leaves){
    leaves.scrollTop=origin.scroll
    leaves.querySelector('.recto').scrollTop=origin.right
  }
}
function tideHelp(q){
  if(!['clam','razor','supper'].includes(q.id))return ''
  const high=[1,2].includes(phase(s.time))
  if(high)return ' 现在是'+stages[phase(s.time)]+'，往月牙湾右下方的干沙地找，或等到退潮。'
  return ' 低潮和退潮时，沿月牙湾的湿沙带寻找。'
}

// Persist the queue until acknowledgement. A midnight report or voyage can
// share the same action, but only one modal should receive input at a time.
const discovery=el('discovery'),saleCheck=el('saleCheck')
function showDiscovery(){
  const id=s.story?.unseen[0]
  if(id==null||!activeSlot||guideReturn||guide.open||daily.open||comic.open||discovery.open||saleCheck.open||el('voyage').open)return
  stop()
  const [name]=memories[id],note=memoryNote(id)
  discovery.innerHTML=`<div class="newMemory">
    <div class="memoryHeading">✧　获得新照片　✧</div>
    <div class="newPrint">${illustration('p'+id)}<h2 id="discoveryTitle">${name}</h2></div>
    <p>${note}</p><small>${chapterShort(photoChapter(id))}　·　相册 ${photoCount()} / ${memories.length}</small>
    <button class="action gold">夹进日记</button></div>`
  discovery.showModal()
  sound('get')
}
function fileMemory(){
  if(!discovery.open)return
  s.story.unseen.shift()
  discovery.close()
  lastFrame=0;save()
}
discovery.onclick=e=>{e.stopPropagation();if(e.target.closest('button'))fileMemory()}
discovery.oncancel=e=>{e.preventDefault();fileMemory()}

function requestSale(cmd,id){
  const bulk=cmd==='sellBio'
  const ids=bulk?owned().filter(a=>a.latin).map(a=>a.id):[id]
  const lines=ids.map(i=>{
    const n=expendable(s,i),qty=cmd==='sell'?Math.min(n,1):n
    const spare=Math.max(0,n-neededForTask(s,i))
    return {i,qty,spare:Math.min(qty,spare)}
  }).filter(item=>item.qty>0)
  if(!lines.length)return
  function complete(reserve){
    const prev=s.gold
    for(const item of lines){
      const qty=reserve?item.spare:item.qty
      if(qty)sell(s,item.i,qty)
    }
    if(s.gold!==prev){sound('sell');notify('售卖成功 + '+money(s.gold-prev))}
    refresh()
  }
  const risk=lines.filter(v=>v.qty>v.spare)
  if(!risk.length)return complete(false)
  const question=cmd==='sell'?'这只收获是任务需要的，是否仍要售卖？':'当前背包有任务需要的收获，是否全部售卖？'
  const other=lines.some(v=>v.spare>0)
  saleCheck.innerHTML=`<h2 id="saleQuestion">${question}</h2>
    <p>小葵的晚餐还需要留出以下食材。受保护的个体不会出售。</p>
    ${risk.map(({i,qty,spare})=>'<div>'+animal(i,42)+species[i].name+' × '+(qty-spare)+'</div>').join('')}
    <footer><button class="action" data-sale="cancel" autofocus>取消</button>
    ${other?'<button class="action gold" data-sale="spare">只卖多余的</button>':''}
    <button class="action" data-sale="yes">${cmd==='sell'?'仍然卖出':'全部售卖'}</button></footer>`
  saleCheck.onclick=e=>{
    e.stopPropagation()
    const result=e.target.closest('button')?.dataset.sale
    if(!result)return
    saleCheck.close()
    if(result!=='cancel')complete(result==='spare')
  }
  saleCheck.showModal()
}
saleCheck.onclose=()=>{showDiscovery();showReport()}

function hallRestoration(i,live){
  if(![1,2].includes(i)||s.story?.chapter===8)return expeditionHall(i)
  const b=s.story,key=i===1?'reefHall':'forestHall'
  if(!b||![1,2].includes(i)||b.chapter<i+1)return ''
  if(b.done[key]!=null){
    return '<div class="hallMemory">'+illustration(i===1?'d4':'e0')+'<div><b>修复于第 '+day(b.done[key])+' 天</b><p>'+
      (i===1?'两张课桌 · 阿潮捎来了旧校舍的木牌。桌上五张展签沿着退潮线排开。':'三个下午 · 展墙从树冠一直延伸到潮沟，孩子们蹲下就能看到洞口。')+'</p>'+
      btn('photo:'+(i===1?9:16),'翻看纪念照 ›')+'</div></div>'
  }
  const ready=pendingQuest(s,key)
  let content=ready?workOrder(i):action('diary','查看修复任务')
  if(i===1&&pendingQuest(s,'register')){
    const signed=b.register||[]
    content='<p>礁石展签 '+signed.length+' / 5　可捐新物种，也可以复核旧藏。</p>'+
      live.filter(id=>!signed.includes(id)).map(id=>btn('reviewGift:'+id,'核对 · '+species[id].name,'tenant')).join('')+content
  }
  return '<div class="hallProject"><b>待修复 · '+(i===1?'旧教室的展柜':'林伯的调查墙')+'</b>'+content+'</div>'
}
