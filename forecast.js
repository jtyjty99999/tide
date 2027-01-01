'use strict'
const forecastIcon=(slot,px)=>sprite(slot,px,'weatherlife')
const eventTime=e=>clock(e.start)+'–'+clock(e.end)
const weatherMark=['☀','☁','☂','≋','〰']
const skyTitle=(n,t)=>n===0&&dark(t)?'晴夜':skies[n]
const weatherName=(site,t)=>skyTitle(skyAt(s,site,t),t)
const pinned=date=>s.plans.some(p=>p.type==='sea'&&p.date===date)
function noteText(p){
  if(p.type==='sea')return sites[p.site].name+' · '+p.note
  return (p.type==='town'?'小镇':sites[p.site].name)+' · '+p.note
}
function escapeNote(t){
  return t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}
function eventCard(e,detail=true){
  const done=s.time>=e.end,now=!done&&s.time>=e.start,marked=pinned(e.date)
  return '<div class="bulletin'+(now?' live':'')+'"><div><small>第 '+e.date+' 天　'+eventTime(e)+(done?' · 已结束':now?' · 进行中':'')+'</small>'+
    '<b>'+sites[e.site].name+' · '+e.name+'</b></div>'+
    (done?'':action('pinEvent:'+e.date,marked?'取消标记':'标记日历',false,marked?'':'gold'))+
    (e.site===6&&marked&&pendingQuest(s,'blueDate')?action('confirmBlue:'+e.date,'确认调查日'):'')+
    (detail?'<p>'+e.forecast+'</p>':'')+'</div>'
}
function scheduleStrip(site){
  const date=day(s.time),slot=Math.floor(s.time%1440/180)
  return '<div class="skyStrip">'+dailySky(s,site,date).map((n,i)=>{
    const time=(date-1)*1440+i*180
    return '<div class="'+(i===slot?'now':i<slot?'past':'')+'"><small>'+clock(i*180)+'</small><b>'+
      (n===0&&dark(time)?'☾':weatherMark[n])+'</b>'+skyTitle(n,time)+'</div>'
  }).join('')+'</div>'
}
function tvView(){
  if(!s.layout.television)return '<p>电视已收起。点小屋的「布置」把电视摆回来。</p>'
  const i=tab===''?s.site:Number(tab),e=comingEvent(i,s.time)
  const today=seaEvent(day(s.time))
  const headline=today.end>s.time?today:seaEvent(today.date+1)
  hearEvent(s,e.date);hearEvent(s,headline.date)
  const n=skyAt(s,i,s.time)
  return '<div class="tvDisplay sky'+n+'">'+forecastIcon(14,82)+'<div><small>七海气象台　·　第 '+day(s.time)+' 天　'+clock(s.time)+'</small>'+
    '<h3>'+sites[i].name+'　'+weatherName(i,s.time)+'</h3><small>'+sites[i].region+'　/　'+stages[phase(s.time)]+'</small></div></div>'+
    '<div class="stations">'+sites.map(v=>btn('channel:'+v.id,v.name+'<small>'+weatherName(v.id,s.time)+'</small>',v.id===i?'on':'')).join('')+'</div>'+
    '<h3 class="airLabel">今日天气　·　'+sites[i].name+'</h3>'+scheduleStrip(i)+
    '<h3 class="airLabel">海岸快讯</h3>'+eventCard(headline)+
    (e.date===headline.date?'':eventCard(e))+
    '<div class="planLinks">'+action('calendar:'+e.date,'查看日历')+action('map','出海地图',false,'gold')+'</div>'
}
function plannerView(){
  if(!s.layout.calendar)return '<p>日历已收起。到「布置」里摆回日历，原来的标记也会回来。</p>'
  const today=day(s.time),date=Number(tab)||today,e=seaEvent(date)
  const depart=e.start-(s.site===e.site?0:travelMinutes[e.site])
  const known=d=>s.bulletins.includes(d)||pinned(d)
  const days=Array.from({length:14},(_,j)=>today+j)
  return '<div class="calHead">'+forecastIcon(15,55)+'<div><b>第 '+today+' 天起的两周</b><small>选一天查看海况或记下安排。★ 表示已标记。</small></div></div>'+
    '<div class="dateGrid">'+days.map(d=>btn('date:'+d,'<small>'+(d===today?'今天':'第 '+d+' 天')+'</small><b>'+(known(d)?sites[seaEvent(d).site].name:'待打听')+'</b>'+
      '<i>'+(s.plans.some(p=>p.date===d)?'★':'')+'</i>',d===date?'on':'')).join('')+'</div>'+
    (known(date)?eventCard(e):'<div class="rumour"><b>第 '+date+' 天的海岸消息</b><p>去市场和街坊聊聊，或打开电视切换频道。听来的消息会记在这里。</p></div>')+
    (known(date)&&today===date&&s.time<depart?action('until:'+date,'在家等到 '+clock(depart)+(s.site===e.site?'':' 出发')):'')+
    '<div class="myPlans">'+s.plans.map((p,j)=>p.date!==date||p.type==='sea'?'':'<div>'+escapeNote(noteText(p))+btn('unplan:'+j,'删除')+'</div>').join('')+'</div>'+
    '<h3 class="airLabel">第 '+date+' 天　·　添加安排</h3><div class="planForm"><select aria-label="地点" id="planSite"><option value="-1">小镇</option>'+
    sites.map(a=>'<option value="'+a.id+'">'+a.name+'</option>').join('')+'</select>'+
    '<input maxlength="30" placeholder="例如  去码头赶集" aria-label="日程内容" id="planMemo">'+action('addPlan:'+date,'记下')+'</div>'+
    '<div class="planLinks">'+action(known(date)?'television:'+e.site:'television','收看预报')+action('map','出海地图',false,'gold')+'</div>'
}
const locals=[['阿潮','渡船船长',7],['小葵','鱼摊摊主',6],['阿岚','潜水向导',5],['林伯','退休护林员',8],['艾玛','海洋研究员',10]]
function gossipView(){
  const i=Number(tab)||0,[name,job,item]=locals[i]
  const date=day(s.time)+(seaEvent(day(s.time)).end<=s.time?1:0)+i,e=seaEvent(date)
  hearEvent(s,date);save()
  return '<div class="tabs">'+locals.map(([n,,iconId],j)=>btn('talk:'+j,sprite(iconId,29)+n,j===i?'active':'')).join('')+
    '</div><div class="rumour"><b>'+job+' · '+name+'</b><p>「'+e.rumour+'」</p></div>'+eventCard(e,false)+
    '<p>换个人聊聊，听听接下来几天的消息。标记后可以回小屋查看日历。</p>'+action('market','回市场')
}
function plannerCommand(cmd,i){
  if(cmd==='channel')return openMenu('television',String(i))
  if(cmd==='talk')return openMenu('gossip',String(i))
  if(cmd==='date')return openMenu('calendar',String(i))
  if(cmd==='pinEvent'){
    pinEvent(s,i);refresh()
    return notify(pinned(i)?'已记入第 '+i+' 天的日历':'已取消标记')
  }
  if(cmd==='until'&&menu==='calendar'&&i===day(s.time)&&!el('house').hidden){
    const e=seaEvent(i)
    const wait=e.start-s.time-(s.site===e.site?0:travelMinutes[e.site])
    if(wait>0)advanceClock(s,wait)
    save();return closeMenu()
  }
  if(cmd==='addPlan'){
    const note=el('planMemo').value.trim().slice(0,30),site=Number(el('planSite').value)
    if(!note)return notify('先写下要做的事吧')
    if(s.plans.filter(p=>p.date===i&&p.type!=='sea').length>=2)return notify('每天可记两件安排，先删掉一件吧')
    s.plans.push({date:i,site,type:site===-1?'town':'outing',note})
    return refresh()
  }
  if(cmd==='unplan'){s.plans.splice(i,1);return refresh()}
}
function weatherHint(a){
  const rule=a.condition
  if(!rule)return ''
  const known=s.found[a.id]||s.diaryClues.includes(a.id)
  const e=comingEvent(rule.site,s.time)
  const answer=rule.sky<0?e.name+' · 第 '+e.date+' 天 '+eventTime(e):
    skies[rule.sky]+(rule.site===0?' · 低潮或退潮':rule.sky===0?' · 白天':'')
  return '<div class="weatherHint"><b>'+(rule.sky<0?'自然事件':'天气线索')+'</b><p>'+rule.hint+'</p>'+
    (known?'<strong>'+answer+'</strong>':'<small>看小屋电视或去市场打听。捕获后补全条件。</small>')+'</div>'
}
function todaysNotes(){
  const rows=s.plans.filter(p=>p.date===day(s.time))
  return rows.length?'<div class="dayPlans"><b>今日安排</b>'+rows.map(p=>'<div>★ '+escapeNote(noteText(p))+
    (p.type==='sea'?'　'+eventTime(seaEvent(p.date)):'')+'</div>').join('')+'</div>':''
}
function coastReport(){
  const e=currentEvent(s.site,s.time)
  return '<div class="coastNow"><b>'+sites[s.site].name+'　'+weatherName(s.site,s.time)+'</b>'+
    (e?'<p>'+e.name+' · '+eventTime(e)+'<br>'+e.forecast+'</p>':'')+
    '</div>'+todaysNotes()
}
function eventFlag(){
  const e=seaEvent(day(s.time))
  if(s.time>=e.end||s.time<e.start&&!pinned(e.date)||e.site!==s.site&&!pinned(e.date))return ''
  if(currentEvent(s.site,s.time)&&(s.site===3&&pendingQuest(s,'snow')||s.site===6&&pendingQuest(s,'blue')))return btn('watchSea:'+s.site,'✧ '+e.name+' · 观察','eventFlag')
  const label=s.time<e.start?clock(e.start)+' '+sites[e.site].name:e.name
  return btn(e.site===s.site?'time':'map',(pinned(e.date)?'★ ':'')+label,'eventFlag')
}

// Keep atmospheric motion independent of the scrollable terrain cache.
// One small transparent viewport, driven by the existing wildlife clock.
const weatherLayer=el('weatherLayer')
const fogPen=weatherLayer.getContext('2d')
let atmosphere=null,nextWeatherPaint=0
function syncWeather(){
  const sky=skyAt(s,s.site,s.time),event=currentEvent(s.site,s.time)?.site??-1
  const key=[s.site,sky,event,dark(s.time),innerWidth,innerHeight].join('/')
  if(event>=0)hearEvent(s,day(s.time))
  if(atmosphere?.key===key)return
  const scale=Math.min(1,640/Math.max(innerWidth,innerHeight))
  const w=weatherLayer.width=Math.ceil(innerWidth*scale),h=weatherLayer.height=Math.ceil(innerHeight*scale)
  const rand=randomStream(landscapeSeed(s)+sky)
  const points=Array.from({length:118},()=>[rand(),rand(),rand(),rand()])
  const underwater=s.site>=3
  const shades=underwater?['#6be7ea07','#182c572b','#234b6942','#93babe21','#21697926']:
    ['#ffda6910','#27375421','#18395836','#d0e1dd2c','#f8de9609']
  weatherLayer.style.backgroundColor=dark(s.time)&&!sky?'transparent':shades[sky]
  atmosphere={key,sky,event,underwater,w,h,points,scale,night:dark(s.time)}
  paintWeather(performance.now(),true)
}
function paintWeather(now,force=false){
  if(!atmosphere||!force&&(now<nextWeatherPaint||reducedMotion()))return
  const {sky,event,underwater,w,h,points,night,scale}=atmosphere
  const c=fogPen,t=now*.001
  nextWeatherPaint=now+(event>=0||sky===2?83:140)
  c.clearRect(0,0,w,h)
  const wrap=n=>n-Math.floor(n)
  if(sky===3||sky===1||!sky&&(!night||underwater)){
    const cloudy=sky!==0
    c.save()
    c.transform(1,0,-.35,1,0,0)
    for(let i=0;i<(cloudy?3:5);i++){
      const x=w*(i*.33+Math.sin(t*.19+i*33)*.12)
      const r=w*(cloudy?.5:.08)
      const veil=c.createLinearGradient(x-r,0,x+r,0)
      const col=sky===3?'213,235,230':sky===1?'19,37,62':'255,248,191'
      veil.addColorStop(0,'rgba('+col+',0)')
      veil.addColorStop(.55,'rgba('+col+','+(sky===3?.24:sky===1?.15:.1)+')')
      veil.addColorStop(1,'rgba('+col+',0)')
      c.fillStyle=veil;c.fillRect(x-r,0,2*r,h)
    }
    c.restore()
  }
  if(!underwater&&(sky===2||sky===4)){
    c.strokeStyle=sky===2?'#d8f5ff9c':'#fffde88c'
    c.lineWidth=.95
    c.beginPath()
    for(const [a,b,k,j] of points){
      if(sky===4&&j>.13)continue
      const x=wrap(a-t*(sky===2?.18:.32)*(k+.55))*w,y=wrap(b+t*(sky===2?.95:.026)*(k+.65))*h
      c.moveTo(x,y)
      if(sky===2)c.lineTo(x-2-k*2,y+6+k*9)
      else c.quadraticCurveTo(x-14,y-3,x-22-k*32,y+3)
    }
    c.stroke()
  }
  if([0,1,4,5].includes(event))paintSchool(c,t,atmosphere)
  if(underwater||event>=0){
    // Coral bundles rise, cold currents lift plankton, warm currents sweep sideways.
    const tint=['#fff2ba','#a4e9ff','#c8ffff','#ffb4ba','#ffe4a0','#93ffe6','#52edff'][event]
    for(const [a,b,k,j] of points){
      if(event<0&&j>.19)continue
      const speed=event===4||sky===4?.1:.022
      const rise=event===3||event===5?.064:.016
      const x=wrap(a+t*speed*(k+.23))*w,y=wrap(b-t*rise*(j+.42))*h+Math.sin(a*18+t)*3
      if(!underwater&&!onWater(x,y,scale))continue
      c.globalAlpha=.15+.62*Math.pow((1+Math.sin(t*2+k*56))/2,2)
      c.fillStyle=tint||'#cfffff'
      if(event===6||event===3){
        c.beginPath();c.arc(x,y,2.1+k*2,0,Math.PI*2);c.fill()
        if(event===6){
          c.globalAlpha*=.28
          c.beginPath();c.arc(x,y,5+k*4,0,Math.PI*2);c.fill()
        }
        c.fillStyle='#fffbe5'
      }
      c.fillRect(x,y,event===0||event===1?3+k*6:1+k*1.4,1+j)
    }
    c.globalAlpha=1
  }
}

function onWater(x,y,scale){
  const wx=(view.x+x/scale)/view.width,wy=(view.y+y/scale)/view.height
  if(s.site===2){
    const cross=marshSection(wy*100)
    return Math.abs(wx*100-cross.creek)<cross.radius
  }
  return wy<waterline(s.site,phase(s.time),wx,portraitShore())-.012
}
// A distant moving school trails the current. Reuse the small swimming-pose cache.
const shoalStamp=document.createElement('canvas')
shoalStamp.width=shoalStamp.height=52
function paintSchool(c,t,{w,h,event,underwater,points,scale}){
  const id=190+2*event
  const drift=(t*.065)%1
  const count=event===4?3:22
  for(let i=0;i<count;i++){
    const [a,b,j,k]=points[i]
    const x=(1.38-1.7*drift+a*.34)*w
    const y=(.22+.21*b+.05*Math.sin(t*.65+j))*h
    if(x<-30||x>w+30||!underwater&&!onWater(x,y,scale))continue
    const size=(event===4?55:17)*(1+.48*k)
    c.globalAlpha=underwater?.31:.4
    if(!strokePose(shoalStamp,id,t*.9+k))continue
    c.drawImage(shoalStamp,x-size/2,y-size/2,size,size)
  }
  c.globalAlpha=1
}
