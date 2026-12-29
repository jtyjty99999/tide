const fs=require('node:fs'),vm=require('node:vm')
const assert=require('node:assert/strict')
const src=['quests','weather','world','records'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
vm.runInNewContext(src+`
for(const ch of chapters){
  assert.ok(ch.film?.length>=2,ch.title+' 缺少过场漫画')
  for(const frame of ch.film)assert.ok(frame.length===4&&frame.every(Boolean),ch.title+' 过场分镜不完整')
}
const equipment=fresh()
beginStory(equipment)
assert.equal(price(equipment,5),null)
equipment.lv[5]=1
assert.equal(price(equipment,5),null)
equipment.story.done.reserveAir=10
assert.equal(price(equipment,5),395)
let s=fresh()
s.version=9;delete s.story;delete s.mode
s.sales=88888;s.lv.fill(3);s.found.fill(12);s.caged=123;s.food[0]=1
s.trap={site:0,x:70,y:80,loot:[8],ready:0}
s=restore(s)
assert.equal(s.mode,'free')
assert.ok(beginStory(s));assert.ok(!beginStory(s))
assert.equal(s.lv[1],0)
assert.equal(s.story.shovelLevel,3)
assert.equal(s.tool,0)
assert.ok(!buy(s,1))
s=restore(JSON.parse(JSON.stringify(s)))
assert.equal(chance(s,species[0]),0)
assert.ok(!turnPage(s))
assert.ok(!storyEvent(s,'captain'))
function catchOne(id,manual=true){
  const p=patch(s)[0];Object.assign(p,{id,sign:species[id].sign,y:85,band:0,gone:false})
  s.tool=species[id].tool
  assert.ok(attempt(s,p,100,manual).won)
}
catchOne(48);s.individuals.at(-1).locked=false;sell(s,48,1)
assert.equal(Object.keys(s.story.done).length,0)
s.individuals.forEach(r=>r.locked=false)
for(const id of ['home','letter','captain','rack'])assert.ok(storyEvent(s,id))
assert.equal(s.tool,1)
assert.ok(s.lv.every(n=>n===3))
catchOne(0);s.individuals.at(-1).locked=false;sell(s,0,1)
storyShore(s)
assert.ok(turnPage(s))
assert.ok(!turnPage(s))
assert.ok(s.diaryClues.includes(189))
assert.equal(neededForTask(s,0),3)
assert.equal(neededForTask(s,1),2)
assert.ok(taskHint(s,errands.find(q=>q.id==='clam')).includes(species[0].name))
assert.equal(s.story.sales,0)
assert.equal(Object.keys(s.story.done).length,5)
assert.ok(storyEvent(s,'net'))
assert.equal(haul(s)[0],8)
assert.ok(!s.story.done.shrimp)
assert.ok(drop(s,70,80))
assert.ok(s.trap.loot.some(i=>species[i].group==='虾类'))
s=restore(JSON.parse(JSON.stringify(s)))
advance(s,120)
assert.ok(haul(s).length)
assert.ok(s.story.done.shrimp)
catchOne(1)
catchOne(0,false)
assert.ok(!s.story.done.clam&&!s.story.done.razor)
catchOne(0)
assert.ok(s.story.done.clam&&!s.story.done.razor)
catchOne(1)
catchOne(48)
assert.ok(!s.story.done.watch)
catchOne(0)
s.individuals.forEach(r=>r.locked=false)
const protectedOne=bagRecords(s,0)[0]
protectedOne.locked=true
assert.ok(!storyEvent(s,'supper'))
assert.equal(s.bag[1],2)
catchOne(0);s.individuals.at(-1).locked=false
assert.ok(storyEvent(s,'supper'))
assert.ok(!storyEvent(s,'supper'))
assert.equal(s.bag[1],0);assert.equal(s.bag[0],1);assert.ok(s.individuals.includes(protectedOne))
assert.equal(s.food[0],2)
assert.equal(neededForTask(s,0),0)
assert.deepEqual([...s.story.unseen].sort().join(''),'012345')
sell(s,48,1)
assert.ok(s.story.sales>0&&s.story.sales<200)
s.bag[3]=4;sell(s,3,4)
assert.equal(s.story.sales,200)
assert.ok(!chapterReady(s))
advanceClock(s,1079-s.time)
assert.ok(!s.story.done.moon)
advance(s,1)
assert.ok(!chapterReady(s))
function buildWing(key){
  assert.ok(!storyEvent(s,key))
  assert.ok(!fitMuseum(s,key,2))
  assert.ok(fitMuseum(s,key,0))
  assert.ok(!fitMuseum(s,key,0))
  assert.ok(fitMuseum(s,key,1))
  assert.ok(fitMuseum(s,key,2))
  assert.ok(!fitMuseum(s,key,2))
}
buildWing('tidy')
assert.ok(chapterReady(s))
// v2.0.1 ended at the first chapter. Explicitly continue, retaining old equipment.
s.story.finished=true;s.mode='free'
s=restore(JSON.parse(JSON.stringify(s)))
assert.equal(s.mode,'free');assert.ok(chapterReady(s))
{
const prior=JSON.parse(JSON.stringify(s))
delete prior.story.fittings
delete prior.story.done.tidy
assert.ok(chapterReady(restore(prior)))
prior.story.chapter=2;prior.story.finished=false
const ongoing=restore(prior)
assert.ok(ongoing.story.done.tidy!=null)
assert.ok(ongoing.story.done.reefHall==null&&ongoing.story.done.register==null)
}
assert.equal(Object.keys(s.story.photos).length,6)
assert.ok(turnPage(s));assert.equal(s.mode,'story')
assert.ok(storyEvent(s,'watch'))
assert.ok(!storyEvent(s,'bus'));assert.ok(!storyEvent(s,'forestHall'))
assert.ok(storyEvent(s,'ticket'));assert.ok(!storyEvent(s,'ticket'))
s.gold=8000;s.energy=100
assert.ok(travel(s,1));assert.ok(!s.story.done.bus)
assert.ok(travel(s,0))
advanceClock(s,(1800-s.time%1440)%1440)
assert.ok(travel(s,1));assert.ok(s.story.done.bus)
assert.ok(!storyEvent(s,'highMark'));assert.ok(storyEvent(s,'lowMark'))
function fieldCatch(id,manual=true){
  const p=patch(s).find(p=>p.id===id&&visible(s,p))
  assert.ok(p,'visible '+id)
  s.tool=species[id].tool;s.energy=100
  if(p.sign==='rock')assert.ok(attempt(s,p,100,manual).reveal)
  assert.ok(attempt(s,p,100,manual).won)
  s.individuals.at(-1).locked=false
}
const here=JSON.stringify(s)
for(const id of [4,90,91,21,22])fieldCatch(id,false)
assert.ok(s.story.done.underRock&&s.story.done.rockKinds&&s.story.done.snails)
s=restore(JSON.parse(here))
s.trap={site:1,x:60,y:83,loot:[4,90,91],ready:0}
haul(s);assert.ok(s.story.done.rockKinds&&!s.story.done.underRock)
s=restore(JSON.parse(here))
for(const id of [4,90,91,21,22])fieldCatch(id)
assert.ok(s.story.done.underRock&&s.story.done.rockKinds&&s.story.done.snails)
assert.ok(mountCatch(s,4));assert.ok(s.story.done.caseCrab)
s.donations[2]=1
assert.ok(!storyEvent(s,'register',2));assert.ok(!storyEvent(s,'register',2))
assert.equal(s.story.register.length,1)
for(const id of [90,91,21,22])assert.ok(donate(s,id))
assert.ok(!storyEvent(s,'reefHall'))
advanceClock(s,720-s.time%1440)
assert.ok(storyEvent(s,'highMark'));buildWing('reefHall')
assert.ok(turnPage(s));assert.ok(storyEvent(s,'ranger'))
assert.ok(travel(s,2));assert.ok(s.story.done.estuary)
advanceClock(s,(1800-s.time%1440)%1440)
assert.ok(!storyEvent(s,'greenCrab'))
for(const id of [27,5,28,97,9,31])fieldCatch(id)
assert.ok(s.story.done.walker&&s.story.done.fiddlers)
assert.ok(storyEvent(s,'still'))
assert.ok(!storyEvent(s,'clawSides',1));assert.ok(!storyEvent(s,'clawSides',1));assert.ok(storyEvent(s,'clawSides',-1))
assert.ok(!storyEvent(s,'basket'))
assert.equal(neededForTask(s,31),2)
keep(s,31);s.individuals.at(-1).locked=false
assert.ok(storyEvent(s,'basket'));assert.equal(s.bag[31],0)
keep(s,9);s.individuals.at(-1).locked=false
assert.equal(cook(s,27,9),9);assert.ok(s.story.done.stew)
advanceClock(s,1080-s.time%1440)
fieldCatch(6)
assert.ok(storyEvent(s,'manual'));buildWing('forestHall')
s.story.finished=true;s.mode='free'
s=restore(JSON.parse(JSON.stringify(s)))
assert.ok(turnPage(s));assert.equal(s.story.chapter,4)
assert.equal(s.lv[5],3)
assert.equal(Object.keys(s.story.photos).length,16)
assert.ok(pendingQuest(s,'windShell'));assert.ok(pendingQuest(s,'goldFin'))
assert.equal(new Set(errands.map(q=>q.id)).size,errands.length)
assert.equal(errands.filter(q=>q.photo!=null).length,memories.length)
for(const q of errands)assert.ok(!taskHint(s,q).includes('{'))

// Work through every later chapter using actual capture and transfer functions.
s.gold=50000
const finish=id=>fitPlans[id]?buildWing(id):assert.ok(storyEvent(s,id),id)
const reload=()=>{s=restore(JSON.parse(JSON.stringify(s)))}
const go=i=>{assert.ok(travel(s,i),'trip to '+i)}
const at=mins=>{advanceClock(s,(mins+1440-s.time%1440)%1440);s.air=airSupply(s)}
function collect(id){
  if(!free(s))sell(s,s.individuals.find(r=>!r.locked).id,1)
  const p=patch(s).find(p=>p.id===id&&visible(s,p))
  if(p)fieldCatch(id)
  else{
    assert.ok(sites[s.site].ids.includes(id)&&inWindow(s,id),'window '+id)
    const point=patch(s).find(p=>substrates[p.bed].includes(id)&&!wet(s,p))
    assert.ok(point,'bed '+id)
    Object.assign(point,{id,sign:species[id].sign,gone:false})
    fieldCatch(id)
  }
}
finish('lesson');go(3)
assert.ok(s.story.done.firstDive)
at(180)
for(const id of [39,32,34,10,37,40,115,118,123])collect(id)
assert.ok(!storyEvent(s,'snow'))
advanceClock(s,comingEvent(3,s.time).start-s.time)
finish('snow');go(0);finish('coralHall')
assert.ok(turnPage(s));finish('comparePrint');go(4);at(0)
for(const id of [44,42,141,146,150])collect(id)
assert.ok(!storyEvent(s,'keyRust','flat'))
for(const key of wreckSteps){
  assert.ok(storyEvent(s,key,key==='keyRust'?'flat':'wreck'));reload()
}
finish('deliverMail');finish('wreckHall')
assert.ok(turnPage(s));finish('emma');go(5);at(900)
collect(165);let serial=s.individuals.at(-1).serial
assert.ok(photograph(s,serial));assert.ok(!s.story.done.shark)
assert.ok(photograph(s,serial,true));assert.equal(s.bag[165],0)
assert.ok(!photograph(s,serial,true))
at(360)
for(const id of [54,171,49,49,49,49,49])collect(id)
assert.equal(new Set(s.story.bassStudy.map(r=>r.serial)).size,5)
finish('reportBass');go(3);collect(32);go(0);collect(18)
assert.ok(!storyEvent(s,'homeGift'));assert.ok(localBuy(s,'souvenir',0));finish('homeGift')
assert.equal(s.souvenirs[0],false);finish('studyBook');finish('kelpHall')
assert.ok(turnPage(s));go(6)
const e=comingEvent(6,s.time)
pinEvent(s,e.date);assert.ok(s.story.done.blueDate)
assert.ok(!storyEvent(s,'blue'))
advanceClock(s,e.start-s.time);finish('blue')
for(const id of [202,64,188,62,186])collect(id)
assert.ok(!storyEvent(s,'shellFate','bad'))
const prior=JSON.stringify(s)
for(const choice of ['give','release','keep']){
  s=restore(JSON.parse(prior))
  assert.ok(storyEvent(s,'shellFate',choice))
  assert.equal(s.bag[202],choice==='keep'?1:0)
  assert.equal(s.donations[202],choice==='give'?1:0)
  assert.ok(!storyEvent(s,'shellFate',choice))
}
go(3);collect(136);finish('blueprint');finish('lavaHall')
assert.ok(turnPage(s));finish('windowRoom');finish('beachHall')
assert.equal(collectedPages(s),7)
assert.ok(!storyEvent(s,'rollCall'))
for(const a of marineLife.slice(0,80))s.donations[a.id]=1
finish('rollCall')
for(const [name,n] of [['curate',4],['invite',5]])for(let i=0;i<n;i++){
  assert.equal(storyEvent(s,name,i),i===n-1)
  assert.ok(!storyEvent(s,name,i))
}
finish('openDoors');finish('groupPhoto')
assert.ok(!storyEvent(s,'writeLast','   '))
assert.ok(storyEvent(s,'writeLast','爷爷，开馆啦！'))
assert.ok(turnPage(s));reload()
assert.equal(s.mode,'free');assert.equal(s.site,0);assert.equal(s.air,null)
assert.equal(s.story.finalText,'爷爷，开馆啦！');assert.equal(Object.keys(s.story.photos).length,41)
assert.ok(!turnPage(s)&&pendingQuest(s,'windShell'))

console.log('OK: v9 import, chapter gates, catch vs auto, fresh traps, protected delivery, optional surveys and ending')
`,{console,assert})
