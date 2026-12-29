'use strict'
function provision(id,size=48){
  return `<i class="sprite provision" aria-hidden="true" style="width:${size}px;height:${size}px;background-position:${id%5*25}% ${Math.floor(id/5)*25}%"></i>`
}
function localShop(){
  const i=s.site,m=meals[i],a=charms[i],site=sites[i]
  const buyHere=(type,price)=>action(type+':'+i,(s.gold<price?'差 '+(price-s.gold)+' 金币':'购买 '+money(price)),s.gold<price,'gold')
  return `<div class="shopSign"><div class="thumb" style="${background(i)}"></div><div><h3>${site.name}小铺</h3>${site.region} · 仅在当地出售</div></div>
    <div class="row goods">${provision(i)}<div><b>${m.name}</b><small>料理 · 体力 +${m.energy} · 已有 ${s.food[i]} 份</small></div>${buyHere('meal',m.price)}</div>
    <div class="row goods">${provision(17+i)}<div><b>${a.name}</b><small>随身道具 · ${a.note}</small></div>${s.charms[i]?wearButton(i):buyHere('charm',a.price)}</div>
    <div class="row goods">${provision(10+i)}<div><b>${souvenirs[i]}</b><small>纪念品 · ${souvenirPrice(i)} 金币 · 陈列在小屋标本柜</small></div>${s.souvenirs[i]?action('cabinet','看展柜'):buyHere('souvenir',souvenirPrice(i))}</div>
    <div class="supplyFoot">${action('bag:food','吃料理')}${action('bag:charms','更换道具')}</div>`
}
function wearButton(id){
  return action('wear:'+id,wearing(s,id)?'卸下':s.worn===null?'佩戴':'换上',false,wearing(s,id)?'gold':'')
}
function foodView(){
  return `<div class="summary">${icon('heart',20)} 体力 ${s.energy} / 100 ${action('market:local','买料理')}${action('kitchen','进厨房',false,'gold')}</div>`+
    (meals.filter(m=>s.food[m.id]).map(m=>`<div class="row goods">${provision(m.id)}<div><b>${m.name} × ${s.food[m.id]}</b>
      <small>${sites[m.id]?.name||'自家厨房'} · 体力 +${m.energy}</small></div>
      ${action('eat:'+m.id,s.energy>=100?'体力已满':'吃一份',s.energy>=100)}</div>`).join('')||
      '<div class="empty">'+provision(9,72)+'饭盒空着，带点料理再出发吧。</div>')+
    '<p class="stockInfo">料理装在饭盒里，不占收获格。体力最高恢复到 100。</p>'
}
function charmView(){
  const gift=s.tideGift?'<div class="row goods focus"><i class="whaleTail"></i><div><b>永潮护符 · 爷爷的礼物</b><small>赶海不减体力 · 永久生效，不占佩戴位</small></div>'+action('tideGift','读信')+'</div>':''
  return gift+'<p>同时只能佩戴一件，换海域后仍然有效。'+(s.worn===null?'当前未佩戴。':'正在佩戴「'+charms[s.worn].name+'」。')+'</p>'+
    charms.map(({id,name,note})=>`<div class="row goods ${wearing(s,id)?'focus':''}">${provision(17+id)}
      <div><b>${name}${wearing(s,id)?' · 已佩戴':''}</b><small>${sites[id].name} · ${note}</small></div>
      ${s.charms[id]?wearButton(id):id===s.site?action('market:local','去小铺'):action('map','看地图',false,'gold')}</div>`).join('')
}
function kitchenView(){
  const field=(group,key)=>{
    const options=owned().filter(a=>a.group===group&&expendable(s,a.id)).sort((a,b)=>a.price-b.price)
    return `<label>${group}<select id="${key}" ${options.length?'':'disabled'}><option value="">${options.length?'不放':'背包里没有'+group}</option>
      ${options.map(a=>`<option value="${a.id}">${a.name} × ${expendable(s,a.id)} · ${rarityNames[a.rarity]} · ${sellPrice(s,a)} 金币</option>`).join('')}</select></label>`
  }
  return `<div class="galley">
    <div class="dishList">${meals.slice(7).map((m,i)=>`<div>${provision(m.id,60)}<b>${m.name}</b><small>${['鱼 × 1','虾 × 1','鱼和虾各 1'][i]}<br>体力 +${m.energy}</small></div>`).join('')}</div>
    <p>受保护的个体不会用作食材。每种消耗一只，做好后装进饭盒。</p>
    ${field('鱼类','fishIn')}${field('虾类','prawnIn')}
    <div id="recipe"></div>
    <div class="supplyFoot">${action('bag:food','打开饭盒',false,'gold')}${action('cook','选择食材',true)}</div>
    </div>`
}
function ingredients(){
  return ['fishIn','prawnIn'].map(key=>el(key).value===''?null:Number(el(key).value))
}
el('panel').addEventListener('change',e=>{
  if(!e.target.closest('.galley'))return
  const [fish,prawn]=ingredients(),button=el('panel').querySelector('[data-act=cook]')
  const dish=fish===null?(prawn===null?null:8):prawn===null?7:9
  button.disabled=dish===null
  button.textContent=dish===null?'选择食材':'做'+meals[dish].name
  el('recipe').innerHTML=[fish,prawn].filter(id=>id!==null).map(id=>animal(id,44)+species[id].name+badge(species[id])).join(' ＋ ')
})
function supplyCommand(cmd,i){
  if(cmd==='cook'){
    const dish=cook(s,...ingredients())
    if(dish===false)return
    save();openMenu('bag','food');notify(provision(dish,35)+meals[dish].name+' 已装入饭盒')
    return
  }
  if(cmd==='eat'){
    const gain=eat(s,i)
    if(!gain)return
    notify(icon('heart',19)+' 体力 +'+gain)
  }else if(cmd==='wear'){
    if(!wear(s,i))return
    notify(provision(i+17,32)+charms[i].name+(s.worn===i?' 已佩戴':' 已卸下'))
  }else{
    if(!localBuy(s,cmd,i))return
    notify(cmd==='meal'?meals[i].name+' 已装入饭盒':cmd==='charm'?charms[i].name+' 已购买，点佩戴生效':souvenirs[i]+' 已送到标本柜')
  }
  refresh()
}
