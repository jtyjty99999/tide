// Run with node test.cjs. No game save or browser required.
const fs=require('node:fs'),vm=require('node:vm')
const assert=require('node:assert/strict')
vm.runInNewContext(fs.readFileSync(__dirname+'/world.js','utf8')+`
{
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
  p=patch(s)[5]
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
  assert.equal(drop(s),false)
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
  assert.equal(s.bag[10],3)
  assert.equal(medals[1][2](s),3)
  s=fresh()
  advance(s,120)
  assert.equal(phase(s.time),1)
  assert.ok(wet(s,patch(s)[4]))
  assert.equal(attempt(s,patch(s)[4]),undefined)
  advance(s,180)
  assert.ok(wet(s,patch(s)[5]))
  advance(s,180)
  assert.equal(wet(s,patch(s)[5]),false)
  advance(s,180)
  assert.equal(dark(s.time),true)
  assert.equal(patch(s)[1].sign,'shrimp')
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
      const p=patch(s).find(v=>!wet(s,v)&&!v.gone&&chance(s,species[v.id]))
      if(!p){advance(s,180-s.time%180);continue}
      if(blockedInTest())break
      s.tool=species[p.id].tool;attempt(s,p)
    }
    function blockedInTest(){return s.energy<cost(s)||free(s)===0}
    species.forEach(a=>sell(s,a.id,s.bag[a.id]))
    advance(s,1440-s.time%1440+420);s.energy=100
  }
  assert.ok(buy(s,5)&&buy(s,5)&&buy(s,3)&&buy(s,3)&&buy(s,2)&&buy(s,0))
  const seen=new Set()
  for(let site=0;site<5;site++){
    if(site)assert.ok(travel(s,site))
    for(let k=0;k<200;k++){
      for(const p of patch(s)){
        assert.ok(sites[site].ids.includes(p.id))
        if(!wet(s,p)&&chance(s,species[p.id]))seen.add(p.id)
      }
      advance(s,180)
    }
  }
  assert.equal(seen.size,16)
  console.log('OK: manual catch, reveal, energy, sale, gear, diving, traps, capacity, tide, night, progression, all 16 records')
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
}
`,{assert,console})
