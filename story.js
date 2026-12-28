'use strict'
const profiles=el('profiles'),comic=el('comic')
const slotKey=n=>n===1?cacheKey:'tidal-journal-'+n
let activeSlot=0,slotSnapshot=null,lastEarned=0
function readSlot(n){
  try{
    const raw=localStorage.getItem(slotKey(n))
    if(raw===null)return {raw}
    const data=JSON.parse(raw)
    if(!Array.isArray(data?.bag)||!sites[data.site]||!Array.isArray(data.lv)||!Number.isFinite(data.time)||data.version>10||
      (data.story&&(!data.story.photos||!data.story.done||!chapters[data.story.chapter]||!Array.isArray(data.story.opened))))throw Error()
    return {raw,data}
  }catch{return {invalid:true}}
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
  const cards=[1,2,3].map(n=>{
    const {invalid,data:d}=readSlot(n),btn=(...args)=>slotButton(n,...args)
    const story=d?.story
    const label=invalid?'无法读取':story?.finished?'自由探索 · 第一章完':story?chapters[story.chapter].title:d?'自由模式':'新的旅程'
    const detail=invalid?'数据异常或版本较新，已禁止覆盖':d?'第 '+day(d.time)+' 天 · '+sites[d.site].name+' · '+Number(d.gold)+' 金币':'选择一种模式开始'
    const buttons=invalid?'':!d?btn('story','故事模式','primary')+btn('free','自由模式'):
      btn('continue','继续','primary')+(!story?btn('join','接入故事'):'')+btn('delete','删除','erase')
    return `<section><em>0${n}</em><div><b>${label}</b><small>${detail}</small></div><footer>${buttons}</footer></section>`
  }).join('')
  const del=confirm==='delete'
  profiles.innerHTML=`<div class="logbook">
    <div class="jacket"><strong>潮间日记</strong><span>${releaseVersion}　回到海边</span></div>
    <main>${confirm?`<h3>存档 0${index}　·　${del?'删除这段旅程？':'接入故事模式？'}</h3>
      <p>${del?'这格存档的收获、旅程和照片都会永久删除，无法撤销。其他存档不受影响。':'保留工具、金币、背包、收藏和房间，从序章重新踏上旅程。只有任务开放后的新动作才算进度。读完第一章后恢复自由探索。'}</p>
      <footer>${slotButton(index,'back','取消')}${slotButton(index,del?'remove':'start',del?'确认删除':'从序章开始',del?'erase':'primary')}</footer>`:
      `<h3>选择存档 <small>本机自动保存</small></h3>${cards}
      <p>故事模式跟随爷爷的日记探索海岸。自由模式可随时接入故事。</p>`}</main></div>`
  if(!profiles.open)profiles.showModal()
  profiles.querySelector('h3').tabIndex=-1
  profiles.querySelector('h3').focus()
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
  else if(!data&&guide.showModal)startGuide()
  else if(s.story&&!s.story.finished)openMenu('diary')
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
    else if(filmChapter)openMenu('narrative','chapter',filmChapter)
    else openMenu('diary','tasks')
    return
  }
  frameIndex=i
  if(!rewatching){s.story.intro=i;save()}
  const [art,title,line,quote]=film[i]
  comic.innerHTML=`<div class="strip${filmChapter===1?' chapterFilm':''}">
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
  return open.find(q=>q.id===b.focus)||open.find(q=>!q.optional)||open[0]
}
function questHud(){
  if(!s.story||guideReturn)return ''
  const b=s.story,q=nextTask()
  return '<div class="questHud panel">'+btn('diary','日记'+(b.fold?'':'　'+(chapterReady(s)?(nextChapter(s)?'进入下一章':'完成本章'):q?q.name:'旧相册')))+btn('fold',b.fold?'＋':'－','','收起或展开任务')+'</div>'
}
const photoCount=()=>Object.keys(s.story.photos).length
function taskRoute(q){
  const options={
    home:['home','回小屋'],letter:['readLetter','读信'],captain:['town:0','见阿潮'],rack:['visitRack','看工具架'],
    sale:['market:sell','去售卖'],net:['gear:4','去市场'],shrimp:['trap','看地笼'],moon:['time','看时钟'],supper:['town:1','找小葵'],
    fog:['detail:189','看线索']
  }
  const bay=['shore','clam','razor','crab','watch','moon','shrimp','fog'].includes(q.id)
  if(bay&&(s.site!==0||!el('house').hidden))return action('toBay','去月牙湾')
  const [key,label]=options[q.id]||['close','去沙滩']
  return action(key,label)
}
function chapterChoice(){
  const next=nextChapter(s)
  return '<div class="chapterChoice"><strong>'+chapters[s.story.chapter].title.split(' · ')[0]+'完</strong>'+
    '<p>'+(next?'下一章　'+next.title:'本期故事已读完。自由探索中还可以继续调查。')+'</p>'+
    action('pageTurn',next?'进入下一章':'完成本章 · 自由探索',false,'gold')+btn('close','先留在本章')+'</div>'
}
function taskPage(ch){
  const b=s.story,list=errands.filter(q=>q.chapter===ch),main=list.filter(q=>!q.optional)
  const left=main.filter(q=>b.done[q.id]==null).length
  const finish=b.finished&&ch===b.chapter
  const title=`<div class="chapterLine"><b>${chapters[ch].title}</b><small>主线 ${main.length-left} / ${main.length}</small></div>`
  const end=left?'':ch===b.chapter&&chapterReady(s)?chapterChoice():
    '<p>本章已读完。'+(finish?'你可以继续自由探索，补完调查。下一站，黑石屿。':'')+'</p>'
  const focus=nextTask()
  return title+end+list.map(q=>{
    const done=b.done[q.id]!=null,open=available(s,q)
    const progress=q.id==='sale'?' · '+b.sales+'/200':q.id==='supper'?' · '+dinnerText(s,true):''
    return `<div class="errand ${open?'live':''}">
      <div><b>${done?'✓ ':q===focus?'◆ ':'◇ '}${q.optional?'调查 · ':''}${q.name}${open?progress:''}</b>
      <small>${done?'第 '+day(b.done[q.id])+' 天 · '+clock(b.done[q.id]):open?taskHint(s,q)+tideHelp(q):'先完成「'+errands.find(v=>v.id===q.after).name+'」'}</small>${open?taskLinks(q):''}</div>
      ${open?'<aside>'+taskRoute(q)+(q===focus?'<small>追踪中</small>':btn('track:'+q.id,'追踪'))+'</aside>':done&&q.photo!=null?btn('photo:'+q.photo,'看照片 ›'):''}</div>`
  }).join('')
}
function townView(){
  const i=Number(tab)||0,[name,job]=locals[i],b=s.story
  let say=[
    '我这条船一天跑四趟。每回靠岸，都有一群鸥比我先到。',
    '蛤蜊得等它自己开口。你要是心急，汤就老啦。',
    '我爸老周以前跟一位老先生潜过水。每次出海，他都仔细包好那台旧相机。'
  ][i],buttons=''
  if(i===0&&pendingQuest(s,'captain')){
    say='咦，这顶小草帽……你小时候可喜欢跟着你爷爷往海边跑了。每次回来，鞋子里装的沙子比桶里的贝壳还多！'
    buttons=action('remember','他提过博物馆吗？')
  }else if(!i&&b?.done.captain!=null){
    say='他一直说，等你回来，要带你去看一座特别的博物馆。还记得那把旧沙铲吗？他给换了新柄，搁在你家工具架上。'
    if(pendingQuest(s,'rack'))buttons=action('visitRack','回小屋检查工具')
  }else if(i===1&&b?.done.supper!=null){
    say='这个做法是你爷爷教我妈妈的。他说，赶海最开心的时候，一半是在沙子里找到东西，另一半是在晚上和大家一起吃掉它。'
    buttons='<p>得到了花蛤汤面和一张旧照片。照片上的姑娘，是小葵的妈妈。</p>'+action('photo:5','翻看海边的晚餐')
  }else if(i===1&&b?.chapter===1){
    say='你爷爷说过，汤里得有两种鲜味。帮我带'+dinnerText(s)+'来吧，咱们按老方子做一碗。'
    buttons=(pendingQuest(s,'supper')?'<p>可用 '+dinnerText(s,true)+'</p>'+action('serve','交付食材，一起做面',!dinnerReady(s)):'<p>先亲手挖到'+species[0].name+'，再找'+species[1].name+'。</p>')+taskLinks(errands.find(q=>q.id==='supper'))
  }
  return '<div class="tabs">'+locals.map(([n],j)=>btn('town:'+j,n,j===i?'active':'')).join('')+
    `</div><div class="townTalk"><span class="portrait face${[0,1,3][i]}"></span><div><h3>${name} · ${job}</h3><p>「${say}」</p>${buttons}</div></div>`+
    '<div class="bookTools">'+btn('talk:'+i,'打听海况')+btn('market','去市场')+(b?btn('diary','任务日记'):'')+'</div>'
}
function diaryHint(a){
  if(s.story?.chapter!==1)return ''
  const note={
    0:'爷爷画了两个并排的小孔，在旁边写下「先轻轻挖开一圈」。',
    1:'我发现一条又细又长的缝，沙铲慢了半拍，蛏子已经钻下去了。',
    48:'高处的沙滩上有成串小沙球。别急着追，在洞口守一会儿。',
    189:'有雾的日子去月牙湾，退潮后留意浅水里那片会动的沙。'
  }[a.id]
  return note?'<div class="weatherHint"><b>爷爷的日记 · 第一章</b><p>'+note+'</p></div>':''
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
  switch(cmd){
    case 'switchSlot':
      save()
      if(!storageOK)return notify('当前进度未写入，暂不切换，请检查可用空间和其他窗口。')
      location.reload();break
    case 'fold':s.story.fold=!s.story.fold;hud();save();break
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
        save()
        if(s.story.finished)openMenu('narrative','end')
        else playComic(false)
      }
      break
    default:return false
  }
  return true
}
function photoMount(i){
  const q=errands.find(v=>v.photo===i),locked=s.story.photos[i]==null
  const name=locked?(q.chapter>s.story.chapter?'下一章':q.name):memories[i][0]
  return btn('photo:'+i,`<span class="photoWell"><span class="photoPaper">${locked?'':illustration('p'+i)}</span><i></i><i></i><i></i><i></i></span><span>${name}</span>`,'mountPhoto'+(locked?' vacant':''),locked?'未收集 · '+name:'抽出照片 · '+name,locked)
}
function albumPhoto(i){
  return '<div class="journalPrint">'+photoMount(i)+'<p>'+memories[i][1]+'</p></div>'
}
function loosePhoto(i){
  const t=s.story.photos[i]
  return `<div class="loosePrint">
    <button data-act="flipPrint" aria-label="翻转照片" aria-pressed="false"><span class="printCard">
    <span class="frontPrint">${illustration('p'+i)}<b>${memories[i][0]}</b></span>
    <span class="backPrint"><small>${i<2?'序章':'第一章'}　·　第 ${day(t)} 天　${clock(t)}</small><span>${memories[i][1]}</span><em>月牙湾</em></span></span></button>
    <div class="bookTools">${btn('putBack','‹ 放回原位')}${btn('flipPrint','翻到背面 ↻')}${btn('diary','任务日记')}</div></div>`
}
function diaryPage(i){
  const c=chapters[i]
  return `<div class="inkPage"><small>${c.title}</small><h3>${c.date}</h3>
    <p>${c.text}</p><strong>—— 爷爷</strong>${i?'<p class="pencil">页边还有行小字，「雾一起，趁潮落，找找伏在沙底的牙鲆。」</p>'+action('detail:189','查看图鉴线索'):''}</div>`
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
  const top=tabs([['tasks','任务'],['pages','日记'],['photos','相册 '+photoCount()+'/6']])
  const controls='<div class="bookTools">'+btn('replayFilm','重看序章')+btn('town:0','小镇居民')+(activeSlot>0?btn('switchSlot','存档 0'+activeSlot+' ›'):'临时试玩')+'</div>'
  if(tab==='photos')return volume([0,1,2].map(photoMount).join(''),[3,4,5].map(photoMount).join(''),'album',top,controls)
  if(tab==='pages'){
    if(b.done.letter==null)return volume(frontispiece(),action(b.done.home==null?'home':'readLetter','回小屋读信'),'entries',top,controls)
    const ch=selected?selected-1:b.chapter
    const turns='<div class="turnLeaves">'+btn('leaf:'+(ch-1),'‹ 上一篇','',null,!ch)+
      '<small>第 '+(ch+1)+' / '+(b.chapter+1)+' 篇</small>'+btn('leaf:'+(ch+1),'下一篇 ›','',null,ch===b.chapter)+'</div>'+btn('replayFilm:'+ch,ch?'▷ 重看本章过场':'▷ 重看片头','replayChapter')
    const mounts=memories.map((_,i)=>((i<2?0:1)===ch?photoMount(i):'')).join('')
    return volume(diaryPage(ch)+turns,'<div class="insertions">'+mounts+'</div>','entries',top,controls)
  }
  const left=b.done.letter==null?frontispiece():diaryPage(b.chapter)+photoMount(b.chapter?2:0)
  return volume(left,taskPage(b.chapter) +chapters.slice(0,b.chapter).map((c,i)=>'<details><summary>'+c.title+' · 已完成</summary>'+taskPage(i)+'</details>').join(''),'assignments',top,controls)
}
function narrativeView(){
  if(tab==='photo')return loosePhoto(selected)
  if(tab==='tools')return volume('<h3>木柄上的刻痕</h3><p>工具架上还搁着一截旧木柄，上面有两道歪歪扭扭的刻痕。我记得那是我量过的两只蛤蜊，一只比另一只大一点。</p><p>「明天再来，说不定能碰见更大的呢。」</p>',
    sprite(1,84)+'<p>我握住新换的木柄。原来，他把那截旧木头也留了下来。</p>'+action('toBay','带上沙铲，回月牙湾'))
  if(tab==='bay')return volume(albumPhoto(1),'<p>站在沙地上回望，窗外那弯海，和照片里的一模一样。翻过信封，第一张还读得清的日记写于 1978 年。</p>'+chapterChoice())
  if(tab==='letter')return volume(diaryPage(0),albumPhoto(0)+action('town:0','带着照片去找阿潮'))
  if(tab==='chapter'&&selected!==1)return volume(diaryPage(selected),action('diary','查看本章任务'))
  if(tab==='chapter')return volume(diaryPage(1),photoMount(2)+'<p>图鉴已补上'+[0,1,48,189].map(id=>species[id].name).join('、')+'的手记。等我亲手挖到'+species[0].name+'，就能补上这张照片。</p>'+action('diary','看看第一章任务'))
  if(tab==='end')return volume(albumPhoto(5),'<h3>第一章完 · 自由探索已开启</h3><p>我把爷爷的展柜草图夹回日记。明早，去问问阿潮还记不记得那班车。<br>本期故事到这里，未完成的调查仍可继续。</p>'+action('close','继续自由探索'))
}

function shovelRow(){
  return '<div id="gear1" class="row">'+sprite(1,48)+'<div><b>'+tools[1].name+' · 尚未领取</b><small>跟随序章，在小屋工具架领取。'+(s.story.shovelLevel>1?'已保留 '+rank[s.story.shovelLevel]+' 级升级。':'')+'</small></div></div>'
}
let taskOrigin=null
function taskLinks(q){
  const ids=taskIds(s,q)
  if(!ids.length)return ''
  return '<div class="taskRefs">'+ids.map(id=>btn('taskBook:'+id,animal(id,30)+(ids.length>1?species[id].name+' · ':'')+'查看图鉴 ›','','查看图鉴 · '+species[id].name)).join('')+'</div>'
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
  const [name,note]=memories[id]
  discovery.innerHTML=`<div class="newMemory">
    <div class="memoryHeading">✧　获得新照片　✧</div>
    <div class="newPrint">${illustration('p'+id)}<h2 id="discoveryTitle">${name}</h2></div>
    <p>${note}</p><small>${id<2?'序章':'第一章'}　·　相册 ${photoCount()} / ${memories.length}</small>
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
