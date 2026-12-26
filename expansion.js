'use strict'
// The safety margin follows the same waterline as the animated swash.
const safeY=x=>wadingLimit(s,x)
const tooDeep=(x,y)=>y<safeY(x)-.001
function checkWater(){
  if(s.air===0){
    cancelWalk();stop()
    s.site=0;s.air=null
    px=landing(0).x;py=landing(0).y;tracks=[]
    el('player').style.left=px+'%'
    notify('氧气已用完，已安全返回月牙湾。收获已保留')
  }else if(tooDeep(px,py)){
    cancelWalk();stop()
    py=safeY(px)+3
    notify('潮水涨上来了，已退到浅水区')
  }else return
  el('player').style.top=py+'%'
  if(view.follow)followPlayer()
}
function airGauge(){
  if(s.air==null)return ''
  return `<button class="oxygen" data-act="map" aria-label="查看氧气与返程"><span></span><b></b></button>`
}
function updateAir(){
  const bar=document.querySelector('.oxygen')
  if(!bar)return
  bar.classList.toggle('reserve',s.air<=30)
  bar.firstChild.style.width=(100*s.air/airSupply(s))+'%'
  bar.lastChild.textContent='氧气 '+s.air+' / '+airSupply(s)+' 分钟'+(s.air<=30?' !':'')
}

// Small indexed illustrations, rendered once per species at native pixel size.
const fieldIcons=new Map()
function fieldAnimal(id,size){
  if(!fieldIcons.has(id))fieldIcons.set(id,illustrate(species[id]).toDataURL())
  return `<i class="sprite animal" aria-hidden="true" style="width:${size}px;height:${size}px;background-image:url(${fieldIcons.get(id)});background-size:contain"></i>`
}
function illustrate({art:k,color:c,group,id},phase=0){
  const beat=Math.sin(phase),lag=Math.cos(phase)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=52
  const g=canvas.getContext('2d'),ink='#37263a',glow='#fff0bb',shade='#30122d61'
  g.lineJoin='round';g.lineCap='round'
  function fill(col,line=ink,w=1.6){
    if(col){g.fillStyle=col;g.fill()}
    if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}
  }
  function oval(x,y,w,h,col,line=ink,r=0){
    g.beginPath();g.ellipse(x,y,w,h,r,0,Math.PI*2);fill(col,line)
  }
  function trace(points,col,line,w){
    g.beginPath()
    for(let j=0;j<points.length;j+=2)g.lineTo(points[j],points[j+1])
    if(col)g.closePath()
    fill(col,line,w)
  }
  const line=(pts,col,w)=>trace(pts,null,col,w)
  function eye(x,y){
    oval(x,y,3,3.3,'#fff8d8')
    oval(x-.8,y+.4,1.8,2.2,ink,null)
    oval(x-1.4,y-.7,.65,.8,'white',null)
  }
  if(group==='鱼类'){
    const broad=['disc','tang','banner','clown','reef'].includes(k)
    const h=broad?(k==='clown'?11:14):k==='stripe'?7:id%4+8
    if(k==='eel'){
      for(const [w,col] of [[10,ink],[7,c],[1.5,glow]])line([10,23,22,17+2*beat,32+2*lag,22,30-4*beat,34,40,37+4*lag,46+4*beat,30+6*lag],col,w)
      oval(11,24,9,6,c);eye(9,22);line([3,26,12,26],ink,1.3)
    }else{
      const flat=k==='flat',shark=k==='shark'
      const fin=k==='tang'&&id%2?'#ffca3e':c
      // Foreshorten the tail at the edges of each stroke. Pectorals lag the caudal fin.
      const tip=49-6*beat*beat
      trace([31,25,tip,(shark?9:15)+beat*3,tip-3,26+beat*2,tip,37+beat*3,31,29],fin)
      line([35,26,tip-1,19+beat*3],glow,.9)
      line([35,27,tip-1,35+beat*3],shade,1.5)
      trace([13,25,21,k==='banner'?1:shark?6:24-h,29,shark?18:24-h,36,26],c)
      trace([14,29,25,31+h,28,30],fin)
      oval(21,26,18,shark?6:h,c);g.save();g.clip()
      oval(22,33+h*.43,23,h*.72,'#fff7cd8c',null)
      if(k==='tang'){
        line([6,23,17,16,25,20,41,24],ink,3)
        oval(31,24,5,2,id%2?glow:'#e17c2f',null)
        if(id%3===0)line([12,14,18,33],glow,3)
      }else if(['clown','bars','disc','banner'].includes(k)){
        for(let j=13;j<39;j+=k==='bars'?6:10){
          line([j,9,j+5,28,j+1,45],shade,6)
          line([j,9,j+5,28,j+1,45],k==='clown'||k==='banner'?glow:ink,3.4)
        }
      }else if(['spots','flat','shark'].includes(k)){
        for(let j=0;j<16;j++)oval(13+(j*7)%26,15+(j*13)%19,1.7,1.5,j%3?shade:glow,null)
      }else{
        for(let j=0;j<(k==='stripe'?4:2);j++)line([14,22+j*3,39,24+j*1.8],j%2?shade:glow,1.5)
      }
      line([7,23-h*.4,16,28-h,26,28-h],'#ffffff91',2.2)
      g.restore()
      trace([16,27,25+lag*3,29+beat*2,20+lag*2,34+beat*3],fin,ink,1)
      line([16,26,21+lag*2,29+beat*2],glow,1)
      if([43,14,47].includes(id))for(let j=0;j<5;j++)trace([12+j*4,18,10+j*5,8+j%2*3,17+j*4,18],fin,ink,1)
      eye(10,23);if(flat)eye(15,18)
      line([3,28,8,29],ink,1.3)
    }
  }else if(group==='蟹类'){
    for(const m of [-1,1]){
      g.save();g.translate(26,25);g.scale(m,1)
      for(let j=0;j<4;j++){
        const cycle=phase+Math.PI*j+(m<0?Math.PI:0)
        const stride=Math.sin(cycle)*m,lift=Math.max(0,Math.cos(cycle))
        const x=21-j*1.65,y=1+j*4
        const pts=[8,1,x+stride*1.5,y-lift*2,x-1+stride*3.4,y+6-lift*3]
        line(pts,ink,4);line(pts,c,2)
        if(k==='swimcrab'&&j===3)oval(pts[4]-1,pts[5]-1,5,3,c)
      }
      g.rotate(.08*beat*m)
      line([8,4,19,-2,17,-8],ink,5)
      line([8,4,19,-2,17,-8],c,3)
      if(k==='fiddle'&&m===1)g.scale(1.09,1.45)
      trace([12,-7,10,-13,13,-16,17,-11,20,-15,23,-9,19,-4],k==='fiddle'?glow:c)
      g.restore()
    }
    oval(26,27,k==='spider'?10:15,10,c)
    oval(26,32,11,3,shade,null);eye(19,18);eye(32,18)
    for(let j=0;j<5;j++)oval(16+j*5,25+(j+id)%3,1.3,1,glow,null)
  }else if(group==='虾类'){
    for(let j=0;j<5;j++){
      const phi=phase+j*2.45
      const x=14+4*j
      line([x,22,x-2+2*Math.sin(phi),34,x+2+3*Math.sin(phi),39-3*Math.max(0,Math.cos(phi))],ink,1.6)
    }
    for(const y of [6,11])line([12,21,3,y+5,15+beat,y+2*lag,30+lag*4,y+beat*4],c,1.7)
    const curl=3*beat
    trace([37+curl,32,45+curl,42-curl,33+curl*2,44,29+curl,38],c)
    for(let j=5;j>=0;j--)oval(21+j*5-j*j*.38+curl*j*j/25,20+j*j*.58-lag*j*.35,7-j*.4,8-j*.62,[8,9,35,63].includes(id)&&j%2?glow:c)
    oval(15,22,11,8,c);eye(8,20)
    line([16,17,25,16,33,20],glow,1.6)
    if(k==='lobster')line([11,22,3,16,6,7,18,3+beat*2,35+beat*6,4],glow,1.6)
    if(k==='pistol')trace([13,28,21,32,16,40,5,41,10,36,4,35],c)
  }else{
    g.translate(26,26);g.rotate((id%5-2)*.22)
    if(k==='spire'||k==='cone'){
      trace([-11,15,-15,2,-9,-3,-11,-7,-6,-11,0,-23,6,-11,6,-6,12,-4,16,7,11,17,1,20],c)
      for(let j=-2;j<=1;j++)line([-12+Math.abs(j)*3,j*6+3,11-Math.abs(j)*3,j*6],glow,2)
      oval(5,10,6,9,shade)
    }else{
      const w=k==='razor'?7:k==='mussel'?11:18
      const h=k==='razor'||k==='mussel'?21:k==='oyster'?12:15
      oval(0,0,w,h,c);g.save();g.clip()
      oval(0,-6,w+1,h,'#ffffff38',null)
      if(['clam','fan','rib','oyster'].includes(k)){
        for(let j=-5;j<=5;j++)line([0,-15,j*6,18],j%2?glow:shade,2)
        for(const y of [0,5,10])line([-18,y-4,0,y+2,18,y-4],shade,1)
      }else if(['moon','ear'].includes(k)){
        for(let r=2;r<14;r+=4)oval(-4,-1,r,r-1,null,r===10?ink:glow)
      }else if(k==='cowrie'){
        for(let j=0;j<20;j++)oval(j*11%33-15,j*7%25-12,1.55,1.6,glow,null)
        line([-17,0,-3,4,17,1],ink,2)
      }else{
        for(let j=-3;j<=3;j++)line(k==='chiton'?[-15,j*4,0,j*4-2,15,j*4]:[j*3,-17,j*4,15],shade,1.8)
      }
      oval(-w*.38,-h*.57,w*.32,1.8,'#ffffffad',null,-.45)
      g.restore()
    }
  }
  return canvas
}

// Each hall groups specimens by the same origin as the field guide.
const halls=['浅沙泻湖','潮池岩岸','热带红树林巨缸','垂直珊瑚礁','深蓝沉船','巨藻森林','熔岩花园']
const directory={query:'',area:'',group:'',status:''}
function donationButton(a){
  const id=a.id
  return s.donations[id]?btn('exhibit:'+id,'已捐赠 · 看展 ›','seal'):
    canDonate(s,id)?action('donate:'+id,'捐赠 1 只') :
    btn('detail:'+id,s.found[id]?'背包暂无':'未捐赠 · 待捕获','pending','查看图鉴与出没地点')
}
function museumCommand(cmd,i){
  switch(cmd){
    case 'museum':openMenu('museum','visit',s.site);break
    case 'museumList':openMenu('museum','list',menu==='museum'?selected:s.site);break
    case 'hall':openMenu('museum','visit',i);break
    case 'donate':
      if(!donate(s,i)){
        notify(s.donations[i]?'这个品种已经入馆':'背包里需要有一只该生物才能捐赠')
        break
      }
      sound('get');save()
      if(menu==='museum')filterDirectory()
      else refresh()
      notify(animal(i,35)+' '+species[i].name+' 已入住'+halls[originSite[i]]+' · 背包剩余 '+s.bag[i]+' 只')
      break
    case 'exhibit':
      if(!s.donations[i])break
      if(menu!=='museum'||tab!=='visit'||selected!==originSite[i])openMenu('museum','visit',originSite[i])
      el('paper').querySelector('.featured')?.classList.remove('featured')
      el('specimen'+i).classList.add('featured')
      el('placard').innerHTML=animal(i,46)+'<div><b>'+species[i].name+'</b>　'+badge(species[i])+'<small>'+species[i].note+'</small></div>'+btn('detail:'+i,'图鉴 ›')
      el('specimen'+i).scrollIntoView({block:'nearest',inline:'center'})
      break
    default:return false
  }
  return true
}
function directoryRows(){
  const q=directory.query.trim().toLowerCase()
  const list=marineLife.filter(a=>(
    (!directory.area||directory.area===sites[originSite[a.id]].name)&&
    (!directory.group||directory.group===a.group)&&
    (!directory.status||(directory.status==='可捐赠'?canDonate(s,a.id):
      directory.status==='已捐赠'?s.donations[a.id]:!s.donations[a.id]))&&
    (!q||a.name.includes(q)||a.latin.toLowerCase().includes(q))
  ))
  return '<small>共 '+list.length+' 种 · 每种限捐一次，从背包扣除 1 只。缸里的生物请先取回。</small>'+list.map(a=>
    `<div class="row">${btn('detail:'+a.id,animal(a.id,42)+'<span>'+a.name+'<small>'+sites[originSite[a.id]].name+' · '+a.group+(canDonate(s,a.id)?' · 背包 × '+s.bag[a.id]:'')+'</small></span>','identity')}${donationButton(a)}</div>`).join('')
}
function filterDirectory(){
  el('directoryRows').innerHTML=directoryRows()
  el('given').textContent=count(s.donations)
}
el('panel').addEventListener('input',e=>{
  const key=e.target.dataset.filter
  if(!key)return
  directory[key]=e.target.value
  filterDirectory()
})
function museumView(){
  const total=count(s.donations),list=tab==='list'
  const bar=`<div class="museum"><div class="hallBar"><b>入馆 <span id="given">${total}</span> / ${marineLife.length}</b>${list?action('hall:'+selected,'参观展厅'):action('museumList','捐赠名录')}</div>`
  if(list){
    const option=(key,label,items)=>`<select aria-label="${label}" data-filter="${key}"><option value="">${label}</option>${items.map(v=>'<option '+(directory[key]===v?'selected':'')+'>'+v+'</option>').join('')}</select>`
    const search=`<div class="filters"><input type="search" aria-label="搜索生物" placeholder="搜索中文名或学名" data-filter="query" value="${directory.query.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')}">
    ${option('status','全部状态',['可捐赠','未捐赠','已捐赠'])}${option('area','全部海域',sites.map(a=>a.name))}${option('group','全部类别',['鱼类','蟹类','虾类','贝类'])}</div>`
    return bar+search+'<div id="directoryRows">'+directoryRows()+'</div></div>'
  }
  const i=selected,site=sites[i],ids=site.ids.filter(id=>species[id].latin),live=ids.filter(id=>s.donations[id])
  const sections=halls.map((name,j)=>btn('hall:'+j,sites[j].name,j===i?'current':'')).join('')
  const title=`<div class="hallTabs">${sections}</div><div class="hallTitle"><h3>${halls[i]}</h3><span>${site.region}　${live.length} / ${ids.length}</span></div>`
  const swimming=live.filter(id=>waterKind(id)==='swimmer')
  const benthic=live.filter(id=>!swimming.includes(id))
  function school(ids,floor){
    const rows=Math.ceil(ids.length/(floor?8:5))
    return ids.map((id,j)=>{
      const kind=waterKind(id),row=j%rows,col=Math.floor(j/rows),cols=Math.ceil((ids.length-row)/rows)
      // Stable offsets keep neighbours apart without lining them up in a grid.
      const rng=randomStream((id+7957)*38831)
      const x=50+(col-(cols-1)/2)*(floor?88:68)/cols+(rng()-.5)*(floor?4:5)+(row%2?1.2:-1.2)
      const shelf=rows>2?10:14
      const depth=rows===1?24:Math.min(10,33/rows)
      const y=floor?92-row*shelf+(rng()-.5)*5-2*Math.cos(x*.19):
        7+(row+.5)*(benthic.length>16?51:57)/rows+(rng()-.5)*depth
      const size=(floor?Math.min(10,68/cols,rows>2?6.2:8.4):Math.min(11,40/rows,56/cols))*(.84+rng()*.26)
      const span=floor?Math.min(7,20/cols):Math.min(33,Math.min(95-x,x-5),37/cols-size*.16)
      return `<button id="specimen${id}" data-creature="${id}" class="aquatic ${kind}${floor?' onBed':''}" data-act="exhibit:${id}" aria-label="${species[id].name}" style="left:${x}%;top:${y}%;width:${size}%;--span:${span}cqw;--delay:-${id*1.7}s;--lap:${9+id%11}s">${livingArt(id,48)}</button>`
    }).join('')
  }
  const bubbles=Array.from({length:15},(_,j)=>`<i style="left:${(j*31+8)%95}%;animation-delay:-${j*1.07}s;animation-duration:${5+j%4}s"></i>`).join('')
  function growth(index,x,y,width,flip=1){
    return `<span style="left:${x}%;top:${y}%;width:${width}%;transform:scaleX(${flip})">${sprite(index,72,'habitat')}</span>`
  }
  let decor=''
  if(i===3){
    // Overlapping ledges rise from the bottom, supporting fans and table coral.
    for(let j=0;j<7;j++){
      decor+=growth(7,j%2?1:-3,29+j*11,28,j%2?1:-1)
      decor+=growth(7,j%2?101:98,41+j*10,26,j%2?-1:1)
    }
    decor+=growth(0,4,22,24)+growth(2,4,46,18)+growth(1,8,66,20)+
      growth(3,94,32,22,-1)+growth(0,96,53,19,-1)+growth(2,95,77,18,-1)
  }else{
    const [left,right]=[[12,12],[5,4],[8,8],[],[15,7],[4,4],[7,2]][i]
    decor=growth(left,5,81,21)+growth(right,95,79,25,-1)
  }
  const tank=`<div class="panorama"><div class="waterbox gallery habitat${i}"><div class="plants">${decor}</div><span class="aeration">${bubbles}</span>${school(swimming,false)}${school(benthic,true)}${live.length?'':btn('museumList','捐赠第一位住客 ›','invite')}</div></div>`
  const labels=live.map(id=>btn('exhibit:'+id,species[id].name,'tenant')).join('')
  return bar+title+tank+'<div id="placard" class="row"><div>'+ (live.length?'点缸里的生物或下方名字，看看它的习性。':'这里等待第一位住客。去捐赠名录看看背包里有哪些生物可以入馆。')+'</div></div><div class="tenants">'+labels+'</div></div>'
}

// Render a short trip over the already saved destination. No extra game time.
function sail(from,to){
  const site=sites[to],dialog=el('voyage')
  const arrive=()=>notify(site.name+' · '+site.hint)
  if(guide.open||reducedMotion())return arrive()
  const g=dialog.querySelector('canvas').getContext('2d')
  const meter=dialog.querySelector('progress')
  const diver=document.createElement('canvas')
  diver.width=diver.height=256
  const paint=site.dive?makeDiver(diver):null
  const hero=new Image()
  hero.src='assets/hero.png'
  const start=performance.now(),duration=paint?3050:1950
  const ink='#263753',white='#fff9de',red='#dc5943',blue='#52c5dd',gold='#ffbc41'
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  const shape=(c,...p)=>{
    g.fillStyle=c;g.beginPath()
    for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
    g.fill()
  }
  function sky(a,b){
    const grad=g.createLinearGradient(0,0,0,246)
    grad.addColorStop(0,a);grad.addColorStop(1,b);box(0,0,480,246,grad)
  }
  function frame(now){
    if(!dialog.open)return
    const t=clamp01((now-start)/duration),under=paint&&t>.54
    meter.value=t
    g.imageSmoothingEnabled=false
    if(under){
      dialog.querySelector('p').textContent=(site.dive===2?'深潜':'浅潜')+' · 氧气 '+s.air+' 分钟'
      const z=(t-.54)/.46
      sky('#32d3d5',site.dive===2?'#081638':'#075788')
      for(let i=0;i<6;i++){
        const x=i*112+Math.sin(z*4+i)*24
        shape('#b7ffff29',x,0,x+21,0,x-38,246,x-120,246)
      }
      for(let i=0;i<29;i++){
        const x=(i*79)%480,y=225-(i*13)%45+65*(1-z)
        box(x,y,19,72,'#125171')
        box(x,y-7,11,21,i%2?'#cc6781':'#ebac6c')
        box(x-4,y-14,6,13,'#ffb092')
        const by=245-(i*17+z*315)%245
        g.strokeStyle='#cdfffe';g.beginPath();g.arc(x,by,2+i%4,0,7);g.stroke()
      }
      paint(z*5,1)
      g.drawImage(diver,165+z*22,-45+z*151,116,116)
    }else{
      const u=paint?t/.54:t
      sky('#4caadd','#fff9ce')
      box(371,28,37,37,'#fff3b0')
      for(let j=0;j<5;j++){
        const x=(j*128+630-u*130)%630-74,y=18+(j*17)%54
        box(x,y,82,9,white);box(x+15,y-9,45,10,white);box(x+24,y-15,20,6,white)
      }
      for(let j=0;j<7;j++){
        const x=(j*122+854-u*254)%854-155
        shape('#49888b',x,155,x+57,94+j%3*10,x+92,101+j%3*10,x+158,155)
      }
      box(0,142,480,104,'#1883a5');box(0,142,480,22,'#3fc4c3')
      for(let j=0;j<70;j++)box((j*31+1060-u*550)%530-40,148+j*43%100,6+j%23,2,j%2?blue:white)
      const x=72+u*330
      if(to<=1){
        box(0,175,480,71,to?'#56576a':'#e5b465')
        box(0,175,480,5,white)
        for(let j=0;j<9;j++)box((j*64+1152-u*711)%576-64,221,32,5,white)
        if(!to){
          if(hero.naturalWidth)g.drawImage(hero,x-42,114+Math.sin(u*42)*3,90,90)
        }else{
          g.save();g.translate(x-80,118+Math.round(Math.cos(u*46)))
          box(0,0,160,75,ink);box(4,4,152,65,gold);box(4,48,152,7,red)
          for(let j=0;j<5;j++){
            box(8+30*j,11,24,31,ink);box(11+30*j,14,18,24,blue)
            box(13+30*j,15,6,20,'#a0eeff')
          }
          for(const wheel of [32,128]){
            g.save();g.translate(wheel,72);g.rotate(u*23)
            g.beginPath();g.arc(0,0,14,0,7);g.fillStyle=ink;g.fill();box(-6,-6,12,12,white);g.restore()
          }
          box(148,58,12,6,white);g.restore()
        }
      }else if(to===6){
        g.save();g.translate(x,117-u*74);g.rotate(-.14)
        shape(white,-80,-42,-61,-36,-42,-11,47,-11,75,4,66,11,-56,11)
        box(-53,6,112,5,red)
        for(let j=0;j<7;j++)box(-33+j*12,-5,7,6,ink)
        shape('#e1e8ec',-4,0,26,0,-20,35,-39,35);g.restore()
      }else{
        g.save();g.translate(x,176+Math.sin(u*17)*5);g.rotate(Math.cos(u*20)*.045)
        shape(white,-144,16,-56,2,24,16,-85,20)
        box(-55,-(to===3?28:49),82,to===3?28:49,white)
        if(to!==3){box(-62,-54,96,6,red);box(-25,-81,4,28,ink);box(-21,-80,22,12,red)}
        for(let j=0;j<4;j++)box(-47+j*18,to===3?-24:-39,12,16,ink)
        shape(ink,-81,-9,90,-18,61,15,-57,15)
        shape(red,-76,-6,82,-14,72,-3,-69,3)
        g.restore()
      }
    }
    if(t===1)dialog.close()
    else requestAnimationFrame(frame)
  }
  menu='voyage'
  dialog.querySelector('h2').textContent=sites[from].name+'　→　'+site.name
  dialog.querySelector('p').textContent=site.boat+(site.fare?' · 票价 '+site.fare+' 金币':' · 免费返程')
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>{menu='';arrive()}
  dialog.showModal()
  frame(start)
}
function airWarning(){
  return s.air==null?'':'<p>氧气剩余 '+s.air+' 分钟。等待也会耗氧，耗尽后自动返回月牙湾。</p>'
}

// Moving versions of the original field guide illustrations.
const movingPalette={
  4:'crab 9a5340',5:'fiddle e88631',6:'crab 478a76',7:'swimcrab 598298',
  8:'shrimp db9858',9:'shrimp 856c54',10:'lobster 428393',12:'bars 878998',13:'spots e56538',14:'bream da5442',
  18:'stripe 91bcd7',19:'stripe c5b498',20:'shrimp deafa6',24:'spots 7c7862',25:'bars 8f894e',26:'swimcrab 8f5c4d',
  27:'spots 917649',28:'fiddle e9bd75',30:'spots 746143',32:'clown f48b19',33:'clown 534243',34:'shrimp e84932',
  35:'pistol e95a53',36:'crab d87747',37:'banner f8c837',38:'stripe 54bcdb',40:'reef 5ee0dc',42:'stripe f4c933',
  43:'bars b45741',44:'eel 836449',45:'stripe ec9772',46:'flat 86654d',47:'bream dd5240',48:'crab efbb62',
  49:'spots 959572',50:'bars de795d',51:'bars ad914c',52:'spots 59533c',53:'flat 635346',54:'spider a58145',
  55:'lobster b54a28',57:'tang fadd0c',58:'disc f2cc58',59:'bars d7b369',60:'stripe 9e8bdb',61:'banner ffc52c',
  62:'lobster bd5941',63:'pistol c084bd'
}
const strokes=new Map()
function livingArt(id,size){
  if(species[id].group==='贝类'||reducedMotion())return animal(id,size)
  return `<canvas aria-hidden="true" class="animal fins" width="52" height="52" style="width:${size}px;height:${size}px"></canvas>`
}
function strokePose(canvas,id,cycle){
  if(!canvas)return
  const frame=Math.floor(cycle*16)&15
  if(canvas.pose===frame)return
  canvas.pose=frame
  if(!strokes.has(id)){
    const sheet=document.createElement('canvas')
    sheet.width=52*16;sheet.height=52
    strokes.set(id,{sheet,ready:new Set()})
  }
  const {sheet,ready}=strokes.get(id)
  if(!ready.has(frame)){
    const a=species[id]
    const [art,color]=(movingPalette[id]||'').split(' ')
    const pose=illustrate(a.art?a:{...a,art,color:'#'+color},frame*Math.PI/8)
    sheet.getContext('2d').drawImage(pose,frame*52,0)
    pose.width=0
    ready.add(frame)
  }
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,52,52)
  ctx.drawImage(sheet,frame*52,0,52,52,0,0,52,52)
}

let aquariumCast=[],lastSwim=0
function bindAquarium(root){
  aquariumCast=[]
  for(const node of root.querySelectorAll('.aquatic')){
    const canvas=node.querySelector('canvas')
    if(!canvas)continue
    const id=+node.dataset.creature,kind=waterKind(id)
    const span=parseFloat(node.style.getPropertyValue('--span'))
    const lap=parseFloat(node.style.getPropertyValue('--lap'))
    const offset=-parseFloat(node.style.getPropertyValue('--delay'))
    const phase=offset%lap/lap
    const speed=kind==='swimmer'?(span<12?1.55:1):kind==='prawn'?.95:.94
    const a={node,canvas,id,kind,span,lap:lap/speed,phase,cycle:offset}
    aquariumCast.push(a)
    swimPose(a,0)
  }
}
const easeStroke=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function swimPose(a,dt){
  const {node,canvas,kind,id,span,lap}=a
  a.phase=(a.phase+dt/lap)%1
  const t=a.phase,angle=t*Math.PI*2
  let x,y,tilt,face=1,rate
  const group=species[id].group
  if(kind==='swimmer'||group==='鱼类'&&kind==='crawler'){
    // A curved return path with a gentle rise on one pass, then a lower glide.
    const theta=angle+.105*Math.sin(3*angle+id)
    const side=Math.sin(theta)
    const bend=kind==='swimmer'?(span<12?.21:Math.min(.155,.045+span*.005)):.045
    x=span*Math.cos(theta)
    y=bend*100*(side+.28*Math.sin(2*theta+id))
    tilt=-Math.cos(theta)*bend*32
    face=Math.tanh(side*6)
    rate=.64+Math.abs(side)*.87+.23*Math.cos(3*theta+id)
  }else if(kind==='skipper'){
    const hop=t*2%1
    x=span*(1-2*easeStroke(hop*3))*(t<.5?1:-1)
    y=-28*Math.sin(Math.PI*Math.min(1,hop*3))
    face=t<.5?1:-1;tilt=0;rate=hop<.34?2:.14
  }else if(group==='虾类'){
    // Walk and probe, then retreat tail first. The abdomen folds before the kick.
    const kick=easeStroke((t-.49)/.065)
    const reach=easeStroke(t/.27)+easeStroke((t-.32)/.15)
    x=Math.min(span,kind==='prawn'?11:6)*(.15-.55*reach+1.65*kick-.55*easeStroke((t-.72)/.28))
    y=-(kind==='prawn'?38:11)*kick*(1-easeStroke((t-.56)/.18))
    tilt=t>.49&&t<.74?-.27*y:1.5*Math.sin(angle*2)
    rate=t>.49&&t<.56?3.3:t>.74||t<.27?1.6:.38
  }else{
    // Short, staggered lateral steps with stationary intervals.
    const k=t*2%1
    const run=.58*easeStroke(k/.3)+.42*easeStroke((k-.43)/.23)
    x=span*(run*2-1)*(t<.5?1:-1)
    const distance=Math.abs(x-(a.x??x))
    a.cycle+=distance*.36
    rate=.045
    y=distance?Math.sin(a.cycle*12.56)*1.4:0
    tilt=distance?Math.sin(a.cycle*6.28)*2:0
  }
  a.x=x
  a.cycle+=rate*dt
  strokePose(canvas,id,a.cycle)
  const turn=(face<0?-1:1)*(.35+.65*Math.abs(face))
  canvas.style.transform=`scaleX(${turn.toFixed(3)})`
  node.style.transform=`translate(${x.toFixed(3)}cqw,${y.toFixed(2)}%) rotate(${tilt.toFixed(2)}deg)`
}
function swimFrame(now){
  if(!aquariumCast.length||now-lastSwim<33||reducedMotion())return
  const dt=Math.min(.08,(now-lastSwim)/1000);lastSwim=now
  for(const a of aquariumCast)swimPose(a,dt)
}
