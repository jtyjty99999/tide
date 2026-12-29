// Run with node test.cjs. No game save or browser required.
const fs=require('node:fs'),vm=require('node:vm')
const assert=require('node:assert/strict')
// File:// uses a same-origin envelope. Make sure the downloaded repository
// and HTTP game always use the same paintings, even after replacing an asset.
const art=fs.readFileSync(__dirname+'/graphics.js','utf8')
for(const [,name,ext] of art.matchAll(/url\(assets\/(\w+)\.(png|webp)\)/g)){
  const packed=fs.readFileSync(__dirname+'/desktop/textures/'+name+'.js','utf8')
  const bytes=Buffer.from(packed.split('base64,')[1].split("'")[0],'base64')
  assert.ok(bytes.equals(fs.readFileSync(__dirname+'/assets/'+name+'.'+ext)),name)
}
vm.runInNewContext(['quests','weather','world','records'].map(name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8')).join('\n')+`
{
  // These scenarios assume ordinary, sellable catches. See test-journal.cjs for stars.
  const measureActual=measure
  measure=(id,time)=>measureActual(id,time,()=>.5)
  let s=fresh()
  assert.equal(phase(s.time),0)
  assert.equal(free(s),12)
  let p=patch(s)[4]
  assert.equal(p.id,0)
  assert.ok(attempt(s,p).won)
  assert.equal(s.bag[0],1)
  assert.equal(s.energy,96)
  assert.equal(attempt(s,p),undefined)
  s.tool=0
  assert.ok(travel(s,1))
  p=patch(s).find(p=>p.id===4)
  assert.ok(attempt(s,p).reveal)
  assert.equal(s.bag[4],0)
  assert.ok(attempt(s,p))
  const before=s.gold
  sell(s,0,1)
  assert.equal(s.gold,before+18)
  sell(s,0,1)
  assert.equal(s.gold,before+18)
  assert.equal(travel(s,4),false)
  assert.equal(chance(s,species[12]),0)
  assert.ok(buy(s,3))
  const odds=chance(s,species[12])
  assert.ok(odds>0)
  assert.equal(chance(s,species[13]),0)
  assert.equal(buy(s,3),false)
  s.gold=9999
  assert.ok(buy(s,3))
  assert.ok(chance(s,species[12])>odds)
  assert.ok(chance(s,species[13])>0)
  assert.ok(buy(s,5))
  assert.equal(travel(s,4),false)
  assert.ok(travel(s,3))
  assert.ok(drop(s));assert.ok(s.trap.loot.every(id=>sites[3].ids.includes(id)&&species[id].need===1&&['虾类','蟹类'].includes(species[id].group)));s.trap=null
  assert.ok(buy(s,4)); assert.ok(drop(s))
  assert.ok(buy(s,5)); assert.ok(travel(s,4))
  advance(s,121)
  assert.equal(haul(s).length,0)
  assert.ok(travel(s,3))
  s.bag[0]+=free(s)-1
  assert.equal(haul(s).length,1)
  assert.equal(s.trap.loot.length,2)
  assert.equal(haul(s).length,0)
  assert.ok(buy(s,6))
  assert.equal(haul(s).length,2)
  assert.equal(s.trap,null)
  assert.equal(count(sites[3].ids.filter(id=>['虾类','蟹类'].includes(species[id].group)).map(id=>s.bag[id])),3)
  assert.equal(medals[1][2](s),3)
  s=fresh()
  advance(s,120)
  assert.equal(phase(s.time),1)
  const flooded=patch(s).find(p=>p.band===2)
  assert.ok(flooded&&wet(s,flooded))
  assert.equal(attempt(s,flooded),undefined)
  advance(s,180)
  assert.ok(wet(s,patch(s).find(p=>p.band>0)))
  advance(s,180)
  assert.equal(wet(s,patch(s).find(p=>p.band>0)),false)
  advance(s,180)
  assert.equal(dark(s.time),true)
  assert.ok(patch(s).some(p=>p.sign==='shrimp'))
  assert.ok(travel(s,2))
  assert.ok(patch(s).some(p=>p.id===6))
  assert.equal(chance(s,species[6]),0)
  assert.ok(travel(s,0))
  s.energy=0
  assert.equal(attempt(s,patch(s)[4]),undefined)
  // Simulate a full player progression with no free purchases.
  s=fresh()
  for(let d=0;d<10;d++){
    for(let i=0;i<28;i++){
      const p=patch(s).find(v=>visible(s,v)&&chance(s,species[v.id]))
      if(!p){advance(s,180-s.time%180);continue}
      if(blockedInTest())break
      s.tool=species[p.id].tool;attempt(s,p)
    }
    function blockedInTest(){return s.energy<cost(s)||free(s)===0}
    species.forEach(a=>sell(s,a.id,s.bag[a.id]))
    advance(s,1440-s.time%1440+420);s.energy=100
  }
  assert.ok(buy(s,5)&&buy(s,5)&&buy(s,3)&&buy(s,3)&&buy(s,2)&&buy(s,0))
  assert.equal(species.length,217)
  const trader=fresh()
  trader.lv.fill(3)
  assert.equal(treasures.length,17)
  for(const site of sites){
    assert.equal(localTreasures.filter(a=>a.site===site.id).length,2)
    assert.equal(localTreasures.filter(a=>a.bid?.[0]===site.id).length,1)
  }
  for(const a of localTreasures){
    trader.site=a.site
    assert.equal(sellPrice(trader,a),a.price)
    assert.ok(keep(trader,a.id)&&mountCatch(trader,a.id))
    if(!a.bid)continue
    const [market,pct]=a.bid
    assert.notEqual(market,a.site)
    keep(trader,a.id);sell(trader,a.id,1)
    assert.ok(!trader.premiumSales[a.id])
    trader.site=market
    const old=trader.gold
    keep(trader,a.id);keep(trader,a.id);sell(trader,a.id,2)
    assert.equal(trader.gold-old,2*Math.round(a.price*(100+pct)/100))
    assert.ok(trader.premiumSales[a.id]&&trader.show[a.id])
  }
  for(const i of [3,11,15])assert.ok(keep(trader,i))
  const returned=restore(JSON.parse(JSON.stringify(trader)))
  assert.equal(premiumCount(returned),7)
  assert.equal(medals.filter(m=>m[4]&&m[2](returned)).length,5)
  assert.equal(premiumCount(restore({...trader,premiumSales:undefined})),0)
  assert.equal(new Set(tiers.flat()).size,species.length)
  const all=sites.flatMap(site=>site.ids.filter(i=>species[i].latin))
  assert.equal(new Set(all).size,200)
  assert.equal(all.length,200)
  s.lv.fill(3)
  s.gold+=500
  const seen=new Set(),guild=fresh()
  assert.equal(new Set(marineLife.map(a=>a.latin)).size,200)
  assert.equal(new Set(marineLife.map(a=>a.name)).size,200)
  assert.equal(donate(guild,0),false)
  const stock=fresh()
  keep(stock,3)
  assert.equal(donate(stock,3),false)
  assert.equal(stock.bag[3],1)
  keep(stock,0);sell(stock,0,1)
  assert.equal(donate(stock,0),false)
  assert.equal(stock.donations[0],0)
  keep(stock,0)
  assert.equal(donate(stock,0),true)
  assert.equal(stock.bag[0],0)
  assert.equal(stock.found[0],2)
  keep(stock,0)
  const savedStock=restore(stock)
  assert.equal(donate(savedStock,0),false)
  assert.equal(savedStock.bag[0],1)
  for(let site=0;site<sites.length;site++){
    if(site)assert.ok(travel(s,site))
    for(let k=0;k<64;k++){
      for(const p of patch(s)){
        if(p.id==null)continue
        assert.ok(sites[site].ids.includes(p.id))
        if(!seen.has(p.id)&&visible(s,p)&&chance(s,species[p.id])){
          seen.add(p.id)
          const a=species[p.id],v={...p}
          Object.assign(guild,{site,seed:s.seed,time:s.time,energy:100,tool:a.tool,patches:{[site]:[v]}})
          guild.lv.fill(3)
          guild.air=airSupply(guild)
          let outcome=attempt(guild,v,100)
          if(outcome.reveal)outcome=attempt(guild,v,100)
          assert.ok(outcome.won,a.name)
          if(a.latin){
            guild.tanks[site]=[]
            assert.ok(stockTank(guild,site,a.id))
            assert.equal(donate(guild,a.id),false)
            assert.ok(retrieveTank(guild,site,a.id))
            assert.ok(keep(guild,a.id))
            assert.ok(donate(guild,a.id))
            assert.equal(donate(guild,a.id),false)
            assert.equal(guild.bag[a.id],1)
          }
          sell(guild,a.id,1);assert.equal(guild.bag[a.id],0)
        }
        if(windows[p.id]!=null){
          const tool=species[p.id].tool
          assert.ok(inWindow(s,p.id)&&visible(s,p))
          s.lv[tool]=species[p.id].need-1
          assert.ok(!visible(s,p))
          assert.ok(!attempt(s,p))
          s.lv[tool]=3
        }
      }
      advance(s,180)
    }
  }
  assert.deepEqual(species.filter(a=>!seen.has(a.id)).map(a=>a.name),[])
  assert.equal(count(restore(guild).donations),200)
  const patron=fresh()
  patron.energy=1
  for(const a of marineLife.slice(0,179)){
    assert.ok(keep(patron,a.id)&&donate(patron,a.id))
  }
  assert.ok(!patron.tideGift&&!donate(patron,0)&&cost(patron)>0)
  const last=marineLife[179].id
  assert.ok(keep(patron,last)&&donate(patron,last))
  assert.ok(patron.tideGift&&patron.energy===100&&!grantTideGift(patron))
  assert.ok(restore({...patron,tideGift:undefined}).tideGift)
  assert.ok(!restore({...fresh(),tideGift:true}).tideGift)
  patron.lv.fill(3)
  const targetCrab={id:48,sign:'ghost',x:50,y:84,band:0}
  patron.patches={0:[targetCrab]};patron.tool=0
  assert.ok(attempt(patron,targetCrab,100,true).won)
  assert.ok(drop(patron,50,84))
  assert.equal(patron.energy,100)
  patron.site=4;patron.air=40;advance(patron,15)
  assert.equal(cost(patron),0);assert.equal(patron.air,25)
  assert.ok(medals.find(m=>m[0]==='海洋馆长')[2](guild))
  for(const [id,start] of Object.entries(windows)){
    s=fresh();s.site=sites.find(v=>v.ids.includes(+id)).id;s.time=start*60
    s.lv.fill(3)
    const p=patch(s).find(p=>p.id===+id)
    assert.ok(p&&visible(s,p),id)
    s.tool=species[id].tool
    assert.ok(attempt(s,p))
    advance(s,165);assert.ok(!inWindow(s,+id))
    assert.ok(!patch(s).some(p=>p.id===+id))
    assert.ok(drop(s))
    assert.ok(s.trap.loot.every(i=>windows[i]==null))
  }
  s=fresh();s.site=1
  const shape=()=>patch(s).map(({bed,variant,x,y,band})=>[bed,variant,x,y,band])
  const coast=shape()
  const stones=patch(s).filter(p=>p.bed==='rock')
  assert.equal(stones.length,40)
  for(let zone of [0,1,2,4])assert.equal(stones.filter(p=>p.zone===zone).length,10)
  assert.ok(stones.filter(p=>p.id!=null).length<=12)
  const bare=stones.find(p=>p.id==null)
  const beforeTime=s.time
  assert.ok(inspectEmpty(s,bare))
  assert.equal(s.time,beforeTime+2)
  assert.equal(count(s.bag),0)
  assert.ok(!inspectEmpty(s,bare))
  const backup=restore(JSON.parse(JSON.stringify(s)))
  assert.equal(JSON.stringify(patch(backup)),JSON.stringify(patch(s)))
  advance(s,180)
  assert.deepEqual(shape(),coast)
  advance(s,1440)
  assert.notDeepEqual(shape(),coast)
  s.site=3
  const tables=patch(s).filter(p=>p.bed==='table')
  assert.ok(tables.some(p=>p.id==null)&&tables.some(p=>p.id===10))
  const old=fresh()
  delete old.version
  old.bag=old.bag.slice(0,16);old.bag[5]=2;old.show[9]=1;old.patches={0:[{}]}
  const restored=restore(old)
  assert.equal(restored.bag[5],2);assert.equal(restored.show[9],1)
  assert.equal(restored.bag.length,217);assert.equal(patch(restored)[4].id,0)
  // Existing scrolling saves acquire a free beach tank without regenerating the coast.
  const legacy=fresh()
  legacy.version=3
  delete legacy.tanks
  patch(legacy)[4].gone=true
  legacy.trap={x:63,y:42}
  const home=restore(JSON.parse(JSON.stringify(legacy)))
  assert.ok(patch(home)[4].gone)
  assert.equal(home.trap.x,63)
  assert.deepEqual(home.tanks,[[],null,null,null,null,null,null])
  assert.equal(buyTank(home,0),false)
  assert.equal(buyTank(home,4),false)
  assert.equal(home.gold,120)
  assert.equal(stockTank(home,0,0),false)
  home.bag[3]=1;home.bag[4]=1
  for(const [tank,id] of [[0,3],[1,4],[0,4]])assert.equal(stockTank(home,tank,id),false)
  assert.equal(count(home.bag),2)
  home.gold=2600
  for(const a of aquariums.slice(1)){
    const gold=home.gold
    assert.ok(buyTank(home,a.id))
    assert.equal(buyTank(home,a.id),false)
    assert.equal(home.gold,gold-a.price)
  }
  for(const a of species){
    const fit=aquariums.filter(t=>fitsTank(t.id,a.id))
    assert.equal(fit.length,a.latin?1:0)
    if(!a.latin)continue
    home.bag[a.id]=1
    assert.ok(stockTank(home,fit[0].id,a.id))
    assert.ok(retrieveTank(home,fit[0].id,a.id))
    assert.equal(retrieveTank(home,fit[0].id,a.id),false)
    home.bag[a.id]=0
  }
  home.bag.fill(0);home.bag[0]=7
  for(let j=0;j<tankLimit;j++)assert.ok(stockTank(home,0,0))
  assert.equal(stockTank(home,0,0),false)
  assert.equal(home.bag[0],1)
  home.bag[1]=11
  assert.equal(retrieveTank(home,0,0),false)
  assert.equal(home.tanks[0].length,6)
  const loaded=restore(JSON.parse(JSON.stringify(home)))
  assert.deepEqual(loaded.tanks,home.tanks)
  assert.equal(loaded.gold,home.gold)
  const shop=fresh()
  shop.gold=25000
  assert.equal(localBuy(shop,'meal',1),false)
  assert.equal(wear(shop,0),false)
  for(const {id} of sites){
    shop.site=id
    assert.ok(localBuy(shop,'meal',id))
    for(const type of ['charm','souvenir']){
      assert.ok(localBuy(shop,type,id))
      const balance=shop.gold
      assert.equal(localBuy(shop,type,id),false)
      assert.equal(shop.gold,balance)
    }
    assert.ok(wear(shop,id))
    assert.equal(charms.filter(a=>wearing(shop,a.id)).length,1)
  }
  assert.equal(eat(shop,0),0)
  shop.energy=91;assert.equal(eat(shop,0),9)
  assert.equal(shop.food[0],0)
  shop.bag[8]=2;shop.bag[12]=2
  assert.equal(cook(shop,8,null),false)
  assert.equal(cook(shop,12,9),false)
  assert.equal(cook(shop,12,null),7)
  assert.equal(cook(shop,null,8),8)
  assert.equal(cook(shop,12,8),9)
  assert.equal(count(shop.bag),0)
  assert.equal(cook(shop,12,8),false)
  assert.equal(sellPrice(shop,species[0]),21)
  shop.site=0
  wear(shop,3);assert.equal(cost(shop),2);assert.equal(trapCost(shop),1.5)
  wear(shop,4);assert.equal(cost(shop),4);assert.equal(sellPrice(shop,species[0]),18)
  assert.equal(chance(shop,species[1]),chance(fresh(),species[1])+15)
  wear(shop,5)
  const start=shop.time
  assert.ok(drop(shop));assert.equal(shop.trap.ready,start+60)
  const again=restore(JSON.parse(JSON.stringify(shop)))
  assert.deepEqual(again.food,shop.food)
  assert.deepEqual(again.souvenirs,shop.souvenirs)
  assert.ok(wearing(again,5))
  shop.gold=0;assert.equal(localBuy(shop,'meal',0),false)
  const protectedTrip=fresh()
  protectedTrip.site=1;protectedTrip.tool=0
  const rock=patch(protectedTrip).find(p=>p.id===4)
  protectedTrip.charms[1]=true
  const random=Math.random
  try{
    Math.random=()=>0
    rock.opened=true;wear(protectedTrip,1)
    assert.equal(attempt(protectedTrip,rock).damage,0)
    rock.gone=false;wear(protectedTrip,1)
    assert.ok(attempt(protectedTrip,rock).damage>0)
  }finally{Math.random=random}
  const oldHouse=JSON.parse(JSON.stringify(home))
  oldHouse.version=4;oldHouse.tanks.length=5;oldHouse.show[3]=1
  for(const field of ['food','charms','souvenirs','worn'])delete oldHouse[field]
  const migrated=restore(oldHouse)
  assert.equal(migrated.show[3],1)
  assert.equal(migrated.tanks.length,7)
  assert.equal(migrated.tanks[0].length,6)
  assert.equal(count(migrated.food),0);assert.equal(migrated.worn,null)
  const journey=fresh()
  assert.ok(souvenirPrice(0)>journey.gold)
  assert.ok(!localBuy(journey,'souvenir',0))
  journey.gold=9999
  assert.ok(buy(journey,5)&&travel(journey,3))
  assert.equal(journey.air,180)
  advance(journey,35)
  assert.equal(restore(journey).air,145)
  assert.ok(buy(journey,5))
  assert.equal(journey.air,205)
  assert.equal(airSupply(journey,4),195)
  assert.ok(travel(journey,4))
  assert.equal(journey.air,195)
  assert.ok(drop(journey))
  assert.equal(journey.air,185)
  assert.ok(buy(journey,5))
  assert.equal(journey.air,245)
  assert.equal(airSupply(journey,3),300)
  for(const site of [0,2,3,4,5,6]){
    const home=restore({...journey,site,air:1,energy:3})
    const before=home.time
    patch(home)
    assert.ok(restAtHome(home))
    assert.equal(home.site,site)
    assert.equal(home.air,airSupply(home))
    assert.equal(home.energy,100)
    assert.equal(home.time,before-before%1440+1860)
    assert.deepEqual(home.patches,{})
    assert.equal(restore(home).air,home.air)
  }
  advance(journey,260)
  assert.equal(restore(journey).air,0)
  assert.equal(haul(journey).length,0)
  const target=patch(journey).find(p=>visible(journey,p))
  journey.lv.fill(3);journey.tool=species[target.id].tool
  assert.equal(attempt(journey,target),undefined)
  assert.ok(travel(journey,0));assert.equal(journey.air,null)
  for(const a of marineLife){
    const pct=sites[originSite[a.id]].dive
    assert.equal(sellPrice(journey,a),Math.round(a.price*[100,135,160][pct]/100))
  }
  const cottage=fresh()
  cottage.energy=1;cottage.layout.bed=null;cottage.layout.cabinet=null;cottage.layout['tank:0']=null
  assert.equal(restAtHome(cottage),false)
  assert.equal(cottage.time,420)
  assert.equal(cottage.energy,1)
  assert.deepEqual(restore(cottage).layout,cottage.layout)
  cottage.layout=defaultLayout()
  assert.ok(restAtHome(cottage))
  assert.equal(cottage.energy,100)
  assert.equal(day(cottage.time),2)
  cottage.time=540
  assert.ok(offshore(cottage,{x:17,y:22}))
  assert.equal(drop(cottage,17,22),false)
  cottage.time=900
  assert.ok(!offshore(cottage,{x:17,y:22}))
  console.log('OK: oxygen upgrades and exhaustion, coastal limits, sales, room storage and 200 donations')
  console.log('OK: seven local shops, food and cooking, exclusivity, sale, costs and trap clock')
  console.log('OK: seven tank habitats, all species, prices, storage limits and v3 migration')
  console.log('OK: manual catch, reveal, energy, sale, gear, diving, traps, capacity, tide, night, progression, all 217 records, limited species and migration')
}
`,{assert,console})


vm.runInNewContext(fs.readFileSync(__dirname+'/motion.js','utf8')+`
{
  for(const [dx,dy,size] of [[0,0,98],[4,0,125],[41,7,130],[580,0,118],[0,-450,122],[-550,310,79],[700,-220,165]]){
    const r=planRoute(dx,dy,size)
    const contacts=new Map()
    for(let i=0;i<=500;i++){
      const beat=beatAt(r,i/500),pose=poseAt(r,beat)
      for(const leg of pose.limbs){
        for(const joint of [leg.ankle,leg.knee,leg.hip,leg.hand,leg.elbow,leg.shoulder])assert.ok(joint.every(Number.isFinite))
        if(!leg.ground){contacts.delete(leg.side);continue}
        const x=dx*beat/r.count+leg.ankle[0]*size/100
        const y=dy*beat/r.count+leg.ankle[1]*size/100
        const prev=contacts.get(leg.side)
        if(prev)assert.ok(Math.hypot(x-prev.x,y-prev.y)<.001,'supporting foot moved')
        contacts.set(leg.side,{x,y})
      }
      if(i===0||i===500)assert.equal(contacts.size,2)
    }
  }
  console.log('OK: limb positions, foot contacts, starting and stopping in 7 routes')
  for(const x of [-280,280])for(const y of [-300,300]){
    const route=planRoute(x,y,100,155)
    assert.equal(route.duration,planRoute(x,y,100).duration)
    for(let beat=0;beat<route.count;beat+=.05){
      const {limbs,roll,sway,rise}=poseAt(route,beat)
      for(const {hip,side} of limbs){
        const seam=y>0?side*31/6:(-side*32-1)/6.2
        assert.ok(Math.hypot(hip[0]-sway-seam*Math.cos(roll),hip[1]-48+rise-seam*Math.sin(roll))<.01)
      }
    }
  }
}
`,{assert,console})

// Replay the movement state machine with explicit frame deltas.
vm.runInNewContext(['quests','weather','world','records','graphics','wildlife'].map(name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8')).join('\n')+`
  const s=fresh(),px=40,py=50
  let busy=true
  const notify=()=>{},sound=()=>{}
  const actor=id=>({
    p:{id,sign:species[id].sign},kind:behaviour(species[id]),
    mode:'roam',x:22,y:0,age:0,duration:0,side:1,
    node:{dataset:{},offsetLeft:205,offsetTop:300,offsetWidth:80,getBoundingClientRect:()=>({width:80})},
    runner:{style:{}}
  })
  const crab=actor(4)
  crab.p.opened=true
  flee(crab)
  updateAnimal(crab,400)
  assert.equal(crab.mode,'dash')
  assert.ok(crab.x>22)
  updateAnimal(crab,2500)
  assert.equal(crab.mode,'rest')
  assert.ok(!crab.p.opened&&crab.runner.hidden)
  for(const id of [48,5,8,18,32]){
    busy=true
    const a=actor(id)
    updateAnimal(a,40)
    assert.equal(a.mode,'dash')
    updateAnimal(a,1500)
    assert.equal(a.mode,'hide')
    updateAnimal(a,3200)
    assert.equal(a.mode,'hide')
    busy=false
    updateAnimal(a,1500)
    assert.equal(a.mode,'peek')
    assert.ok(!a.runner.hidden)
  }
  s.charms[2]=true;wear(s,2)
  const calm=actor(4);calm.p.opened=true;busy=true
  flee(calm);updateAnimal(calm,6000)
  assert.equal(calm.mode,'peek')
  assert.ok(calm.p.opened)
  const swimmer=actor(18);updateAnimal(swimmer,50);assert.equal(swimmer.mode,'roam')
  assert.deepEqual([1050,1125,1200,1439,0,270,315,360].map(darkness),[0,.5,1,1,1,1,.5,0])
  beginStory(s);s.story.chapter=1
  s.gold=59;assert.ok(!buyLamp(s))
  s.gold=1000;assert.ok(buyLamp(s))
  setLamp(s,true);assert.ok(!s.story.done.headlamp)
  setLamp(s,false);s.time=1200
  setLamp(s,true);assert.equal(s.story.done.headlamp,1200)
  assert.ok(restore(s).lampOn)
  assert.ok(buyLamp(s)&&buyLamp(s)&&!buyLamp(s))
  assert.equal(s.gold,50)
  const lightRadius=180,lightLift=50,auto=false
  busy=false
  actorMetrics={width:1000,height:1000,scale:1,reach:78}
  const prawn=actor(8)
  Object.assign(prawn.p,{x:50,y:50})
  prawn.runner.classList={toggle(){}}
  updateAnimal(prawn,1650)
  assert.ok(prawn.drawn&&distanceTo(prawn)<60&&prawn.p.x===50)
  setLamp(s,false);updateAnimal(prawn,100)
  assert.ok(!prawn.drawn)
  setLamp(s,true);advanceClock(s,250)
  assert.ok(s.lampOn&&s.lampPrompt===lampNight(s.time))
  advanceClock(s,350);assert.ok(!s.lampOn)
  console.log('OK: dusk, light upgrades, optional task, attraction, midnight and dawn')
  console.log('OK: rock crab escape, proximity, hiding, return after standing still')
  for(const [bed,site,sheet,row] of [['hole',0,'sandSigns',0],['slit',0,'sandSigns',1],['ghost',0,'sandSigns',2],['crab',2,'mudDens',0],['roots',2,'mudDens',1],['mussel',1,'mudDens',2],['flat',4,'mudDens',3],['grotto',3,'reefDens',0],['grotto',4,'reefDens',1],['crevice',5,'reefDens',2],['basalt',6,'reefDens',3]]){
    const art=new Set()
    for(let variant=0;variant<4;variant++){
      const p={bed,variant}
      const cell=bedArt(p,site)
      assert.ok(cell.includes(sheet)&&cell.includes('background-position:'+variant*100/3+'% '+row*100/3+'%'))
      art.add(cell)
      if(bed==='hole'||bed==='slit'){
        assert.ok(bedArt({...p,checked:true},site).includes('dugSand'))
        assert.ok(bedArt({...p,gone:true},site).includes('dugSand'))
      }
    }
    assert.equal(art.size,4)
  }
  console.log('OK: terrain-specific openings, four variants per habitat and dug sand')
  s.site=2
  for(let seed=1;seed<=32;seed++){
    s.seed=seed;s.patches={}
    const rows=patch(s)
    for(const {x,y} of rows)assert.equal(marshX(x,y),x)
    assert.ok(rows.some(p=>p.band>0)&&rows.some(p=>!p.band))
    const legacy=JSON.parse(JSON.stringify(s))
    legacy.version=6
    legacy.position={x:10,y:40}
    legacy.patches[2][0].gone=true
    const moved=restore(legacy)
    assert.ok(moved.position.x>40&&patch(moved)[0].gone)
    assert.deepEqual(patch(moved).map(p=>p.x),rows.map(p=>p.x))
  }
  assert.ok(marshDepth(49,55,0)<0&&marshDepth(49,55,2)>0)
  assert.ok(marshDepth(74,64,0)>0&&marshDepth(13,44,2)<0)
  s.site=6;s.seed=333
  const volcanic=coastLayout(s)
  assert.deepEqual(coastLayout(s),volcanic)
  assert.notDeepEqual(coastLayout({...s,seed:334}),volcanic)
  console.log('OK: mangrove access, creek depth, migration and daily volcanic beds')
`,{assert,console,matchMedia:()=>({matches:false}),document:{getElementById:()=>({clientWidth:400,clientHeight:600,offsetWidth:80})}})

// Pan and resize a fake viewport without moving the player in world space.
vm.runInNewContext(fs.readFileSync(__dirname+'/camera.js','utf8')+`
const nodes={}
const el=id=>nodes[id]??={style:{},classList:{toggle(){}}}
const px=43,py=44,s={site:0}
const matchMedia=()=>({matches:false})
for(const [w,h] of [[320,568],[667,320],[1280,800]]){
  el('game').clientWidth=w;el('game').clientHeight=h
  view.follow=true;sizeWorld()
  assert.ok(view.width>w&&view.height>h)
  if(w<1000)assert.ok(view.width>w*2&&view.height>h*2)
  const original=[view.x,view.y]
  view.follow=false
  aimCamera(1e6,-100)
  assert.equal(view.x,view.width-w);assert.equal(view.y,0)
  assert.equal(el('here').style.left,'43%')
  followPlayer()
  assert.deepEqual([view.x,view.y],original)
}
s.site=2
for(const w of [1280,1440,1920,2560]){
  el('game').clientWidth=w
  el('game').clientHeight=900
  sizeWorld()
  assert.ok(view.width>w&&view.width<w*1.65)
  assert.ok(Math.abs(view.height/view.width-1.25)<.001)
}
console.log('OK: scrolling world, camera bounds and player tracking')
`,{assert,console})

console.log('OK: release history matches web and Mac v'+require('./release.cjs')(true))
vm.runInNewContext(['motion','graphics'].map(name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8')).join('\n')+`
for(const dx of [0,-180,180]){
  const route=planRoute(dx,200,100)
  for(let i=0;i<=60;i++){
    for(const arm of poseAt(route,i*route.count/60).limbs){
      assert.ok(arm.hand[1]-arm.elbow[1]>4)
      assert.ok(arm.hand[0]*arm.side>13)
    }
  }
}
for(const sign of [-1,1]){
  const rest=searchPose(sign,0),dig=searchPose(sign,1)
  for(let i=0;i<2;i++)assert.deepEqual(rest.limbs[i].ankle,dig.limbs[i].ankle)
  const reach=dig.limbs.find(l=>sign*l.side<0)
  assert.ok(reach.hand[0]*sign>16&&reach.hand[1]>82)
  for(const dx of [-180,0,180]){
    const route=planRoute(dx,sign*210,100)
    for(let i=0;i<80;i++)for(const l of poseAt(route,i*route.count/80).limbs){
      assert.ok(l.knee[1]-l.hip[1]>7&&l.ankle[1]-l.knee[1]>8)
    }
  }
}
const kick=kickPose(Math.PI/2,1),reverse=kickPose(3*Math.PI/2,1)
assert.ok(kick[0].ankle[1]<reverse[0].ankle[1]&&kick[1].ankle[1]>reverse[1].ankle[1])
assert.notEqual(kick[0].flex,reverse[0].flex)
for(const site of [0,1]){
  const edge=waterline(site,0,.43,true)
  assert.ok(waterline(site,2,.43,true)>edge)
  assert.equal(immersion(edge,edge+.01),0)
  const rise=[0,.02,.08,.18,.45].map(depth=>immersion(edge,edge-depth))
  assert.ok(rise.every((v,i)=>v<=44&&(!i||v>rise[i-1])))
}
console.log('OK: frontal arm projection, alternating kicks, progressive immersion')
`,{assert,console})

// Patches stay inside their feature release, but set the current version
// and increment the Mac build number even without a new feature group.
{
  const {renderHistory}=require('./release.cjs')
  const feature='## v2.4.0 · 2026-01-01 · 更新\n- 新功能\n'
  const fix=v=>'### v'+v+' · 2026-01-02 · 修复\n- 修复显示\n'
  const log=feature+fix('2.4.10')+fix('2.4.9')
  const {version,build,notes}=renderHistory(log)
  assert.equal(version,'2.4.10')
  assert.equal(build,3)
  assert.equal(notes.length,1)
  assert.match(notes[0],/<section><h3>.*v2\.4\.0.*<h4>.*v2\.4\.10.*<h4>.*v2\.4\.9.*<\/section>/s)
  assert.equal(renderHistory(feature.replace('2.4.0','2.5.0')+log).version,'2.5.0')
  assert.throws(()=>renderHistory(feature+fix('2.3.1')),/不匹配/)
  assert.throws(()=>renderHistory(feature+fix('2.4.1')+fix('2.4.2')),/从新到旧/)
  assert.throws(()=>renderHistory(feature+fix('2.4.1').slice(1)),/三级标题/)
  console.log('OK: grouped patch notes, latest version and build count')
}

vm.runInNewContext(['quests','weather','world','specimens'].map(name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8')).join('\n')+`
  const ids=Object.values(portraitSheets).flat().filter(i=>i!=null)
  assert.equal(ids.length,portraits.size,'Duplicate species ID in portrait sheets')
  assert.deepEqual(ids.sort((a,b)=>a-b),species.filter(a=>a.id>=65).map(a=>a.id))
  for(const a of localTreasures)assert.deepEqual(portraits.get(a.id),{sheet:'treasures',cell:a.cell})
  for(const [sheet,rows] of Object.entries(portraitSheets)){
    assert.ok([4,16].includes(rows.length)&&sheetExists(sheet),'Missing portrait sheet '+sheet)
  }
  console.log('OK: all '+ids.length+' additional records have individually assigned portrait cells')
`,{assert,console,sheetExists:sheet=>fs.existsSync(__dirname+'/assets/'+sheet+'.webp')})
