'use strict'
const daily=el('daily')
function recordLine(r){
  if(!r)return '旧藏 · 未测量'
  return (r.star?'<b class="special">'+formText(r)+' · </b>':'')+measuredText(r)
}
function encounter(a,r){
  if(!a.latin)return animal(a.id,42)+a.name+badge(a)
  const best=r.best
  const headline=r.star?formText(r)+' · 已保护':s.found[a.id]===1?'新图鉴':best?'刷新纪录':''
  return animal(a.id,50)+'<span class="catchNote">'+a.name+badge(a)+
    (headline?' <b>'+headline+'</b>':'')+'<small>'+measuredText(r)+'</small></span>'
}
function fieldRecord(a){
  if(!a.latin)return ''
  const b=s.records[a.id],range=bodyRanges[a.id]
  const line=(name,r)=>'<div><b>'+name+'</b> '+measuredText(r)+'<small>'+stamp(r)+(r.trap?' · 地笼':'')+(r.sky!=null?' · '+(r.event||skyTitle(r.sky,r.time)):'')+'</small></div>'
  return '<section class="fieldLog"><strong>个体手记</strong><small>常见'+dimension(a.id)+' '+sizeText(range[0])+' – '+sizeText(range[1])+' · 游戏参考</small>'+
    (b?(b.measured===1?line('首只',b.max):line(b.max.g?'最重':'最大',b.max)+line(b.min.g?'最轻':'最小',b.min))+
    (b.max.g&&b.longest.mm!==b.max.mm?line('最长',b.longest):'')+
    (b.measured>1?'<small>首次测量 '+stamp({time:b.first})+'<br>最近捕获 '+stamp({time:b.latest})+'</small>':'')+
    (b.stars.length?'<details open><summary>★ 星标记录 · '+b.stars.length+'</summary>'+b.stars.slice().reverse().map(r=>line(formText(r)+' · '+sites[r.site??originSite[r.id]].name,r)).join('')+'</details>':''):
    '<small>捕获后记录大小与时间，旧藏不补测。</small>')+
    (s.gifts[a.id]?line('已入馆',s.gifts[a.id]):'')+'</section>'
}
function bagDetails(a,mode){
  const items=bagRecords(s,a.id)
  if(!items.length||mode==='sell')return ''
  const label=mode==='home'?'挑选标本':'查看个体'
  const starred=items.filter(r=>r.star).length
  return '<details class="personal" '+(items.length===1&&starred?'open':'')+'><summary>'+label+' · '+items.length+' 只'+(starred?' · ★ '+starred:'')+'</summary>'+
    items.map(r=>'<div><span>'+recordLine(r)+'<small>'+stamp(r)+(r.trap?' · 地笼':'')+(r.sky!=null?' · '+(r.event||skyTitle(r.sky,r.time)):'')+'</small></span>'+
    (mode==='home'?action('mount:'+a.id+':'+r.serial,'选这只',!!s.show[a.id]):
      action('protect:'+r.serial,r.locked?'取消保护':'保护',false,r.locked?'gold':''))+(mode==='bag'?cameraButtons(r):'')+'</div>').join('')+'</details>'
}
function tankSlots(id){
  const items=bagRecords(s,id)
  while(items.length<s.bag[id])items.push(null)
  return items
}
function jukeboxView(){
  if(!s.layout.jukebox)return '<p>音乐盒已收起，可以在「布置」中摆回。</p>'
  const current=s.song??-1
  const song=(id,title,place,open)=>'<div class="row track '+(current===id?'focus':'')+'">'+
    '<span class="trackNo">'+(current===id?'♫':open?'0'+(id+1):icon('lock',17))+'</span><div><b>'+title+'</b><small>'+place+'</small></div>'+
    action('listen:'+id,!open?'未到访':current===id&&s.sound&&s.music?'播放中':'播放',!open||current===id&&s.sound&&s.music,current===id?'gold':'')+'</div>'
  return '<div class="musicIntro"><span class="phonograph"></span><div><h3>'+(!s.sound?'已静音':!s.music?'配乐已关':songNames[current]||'小屋的午后')+'</h3><small>已收藏 '+s.visits.length+' / '+sites.length+' 首海岸曲目</small></div></div>'+
    '<p>去过的海域会留下唱片。选曲只在家里生效，出门恢复海域配乐。'+(!s.sound||!s.music?'点击播放将开启声音和配乐。':'')+'</p>'+
    song(-1,'小屋的午后','小屋原曲',true)+sites.map(a=>song(a.id,songNames[a.id],a.name,s.visits.includes(a.id))).join('')
}
function dailyContent(log){
  const ids=Object.keys(log.catch).map(Number).sort((a,b)=>log.catch[b]-log.catch[a])
  const total=count(Object.values(log.catch))
  const figure=(name,value)=>'<div><strong>'+value+'</strong><small>'+name+'</small></div>'
  return '<header><small>潮间日记　/　每日结算</small><h2 id="reportTitle">第 '+log.day+' 天的收获</h2></header>'+
    '<div class="dayStats">'+figure('收获件数',total)+figure('新增图鉴',log.first.length)+figure('销售收入',money(log.income))+'</div>'+
    '<div class="dayPaper"><div class="dayLedger"><span>支出 '+log.spent+'</span><span>净收入 '+(log.net>0?'+':'')+log.net+'</span><span>结余 '+money(log.balance)+'</span></div>'+
    todaysNotes()+
    (log.stars.length?'<h3>★ 特别收藏</h3>'+log.stars.map(r=>'<div class="dayStar">'+animal(r.id,40)+'<div>'+species[r.id].name+' · '+clock(r.time)+'<small>'+recordLine(r)+'</small></div></div>').join(''):'')+
    (ids.length?'<h3>收获清单 <small>地笼 '+log.trap+' 件　刷新纪录 '+log.records+' 次</small></h3><div class="dayList">'+
    ids.map(id=>'<div>'+animal(id,38)+'<span>'+species[id].name+(log.first.includes(id)?'<em>新</em>':'')+'</span><b>×'+log.catch[id]+'</b></div>').join('')+'</div>':
    '<p class="quietDay">今天没有带回收获。潮水又涨落了一回。</p>')+'</div>'+
    '<footer><button class="action gold">'+(s.reports.length?'查看下一天':'收好日记')+'</button></footer>'
}
function showReport(review=false){
  if(!activeSlot||discovery.open||saleCheck.open||comic.open||daily.open||guide.open||guideReturn||el('voyage').open||!s.reports.length&&!review)return
  const log=review?s.lastReport:s.reports.shift()
  if(!log)return
  stop();hud()
  daily.innerHTML=dailyContent(log)
  daily.showModal()
  daily.querySelector('button').onclick=()=>daily.close()
  if(!review){
    s.lastReport=log
    save()
  }
}
daily.addEventListener('click',e=>e.stopPropagation())
daily.addEventListener('close',()=>{lastFrame=0;showDiscovery();showReport()})
el('voyage').addEventListener('close',()=>queueMicrotask(()=>{showDiscovery();showReport()}))
