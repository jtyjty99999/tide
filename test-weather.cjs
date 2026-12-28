const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
vm.runInNewContext(['quests','weather','world','records'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')+`
const s=fresh()
s.lv.fill(3)
assert.equal(new Set(weatherLife.map(v=>v[0])).size,14)
const tested=new Set()
for(let seed=1;seed<=10;seed++){
  s.seed=seed*65539
  for(let site=0;site<7;site++){
    s.site=site
    const local=weatherLife.filter(r=>r[1]===site)
    let featured=0
    for(let date=1;date<=7;date++){
      const when=dailySky(s,site,date)
      assert.equal(when.length,8)
      assert.ok(new Set(when).size>1)
      let daily=0
      for(let block=0;block<8;block++){
        s.time=(date-1)*1440+block*180
        s.air=airSupply(s);s.patches={}
        const rows=patch(s)
        for(const [id,,sky] of local){
          const rule=species[id].condition
          const expect=sky<0?!!currentEvent(site,s.time):when[block]===sky&&(sky!==0||!dark(s.time))&&(site!==0||[0,3].includes(phase(s.time)))
          const found=rows.filter(p=>p.id===id)
          assert.equal(found.length,+expect,site+' / '+date+' / '+block+' / '+species[id].name)
          if(!expect){
            assert.equal(visible(s,{id,x:50,y:90,band:0}),false)
            continue
          }
          if(sky<0)featured++;else daily++
          const p=found[0]
          assert.ok(visible(s,p))
          const a=species[id]
          const low={...s,lv:s.lv.slice()}
          low.lv[a.tool]=a.need-1
          assert.equal(visible(low,p),false)
          if(!tested.has(id)){
            const f=restore(JSON.parse(JSON.stringify(s)))
            f.tool=a.tool
            const spot=patch(f).find(p=>p.id===id)
            assert.ok(attempt(f,spot,100)?.won)
            assert.equal(f.individuals.at(-1).sky,when[block])
            assert.equal(!!f.individuals.at(-1).event,!!currentEvent(site,s.time))
            assert.equal(f.bag[id],1)
            tested.add(id)
          }
        }
      }
      assert.ok(daily>0,'missing daily catch')
    }
    assert.equal(featured,1)
  }
}
assert.equal(tested.size,14)
const plan=fresh()
pinEvent(plan,1)
const saved=restore(JSON.parse(JSON.stringify(plan)))
assert.equal(saved.plans[0].site,0)
assert.equal(currentEvent(0,899),null)
assert.equal(currentEvent(0,900).name,phenomena[0][0])
assert.equal(currentEvent(0,1080),null)
pinEvent(saved,1)
assert.equal(saved.plans.length,0)
pinEvent(saved,2)
restAtHome(saved)
assert.equal(saved.plans.length,1)
restAtHome(saved)
assert.equal(saved.plans.length,0)
console.log('OK: 3920 forecast windows, 14 species, restrictions, seven weekly events, calendar persistence')
`,{assert,console})
