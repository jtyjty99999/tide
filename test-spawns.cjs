// Seed both the landscape and optional occupants. Exclude first-day tutorial.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=['quests','weather','world','records'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
vm.runInNewContext(src+`
const n=100,groups=[...sites.map(x=>x.name),'全部']
const bins=groups.map(()=>rarityNames.map(()=>0))
const value=()=>({total:0,zero:0,near:0,clam:0,razor:0,holes:0})
const stats=Array.from({length:4},value),storyMin=stats.map(()=>[Infinity,Infinity])
const s=fresh()
s.lv.fill(3);s.found[0]=1
for(let site=0;site<sites.length;site++){
  s.site=site
  for(let i=1;i<=n;i++){
    s.seed=i
    for(let h=0;h<8;h++){
      Math.random=randomStream(173*(i+site*n)+h)
      s.time=1440+h*180
      const rows=populate(s),live=rows.filter(p=>visible(s,p)&&species[p.id].latin)
      for(const p of live){
        bins[site][species[p.id].rarity]++
        bins.at(-1)[species[p.id].rarity]++
      }
      if(site)continue
      const b=stats[phase(s.time)]
      b.total++
      b.holes+=rows.filter(p=>p.bed==='hole'&&!wet(s,p)).length
      const clams=live.filter(p=>p.id===0)
      if(!clams.length)b.zero++
      if(clams.some(p=>!p.zone))b.near++
      b.clam+=clams.length;b.razor+=live.filter(p=>p.id===1).length
      assert.ok(clams.length,'no dry clam beds')
      const chapter={...s,story:{chapter:1,done:{}}}
      reserveDinner(chapter,rows)
      for(const [id,qty] of dinnerItems){
        const accessible=rows.filter(p=>p.id===id&&visible(chapter,p))
        const low=[0,3].includes(phase(s.time))
        assert.ok(accessible.length>=(low?qty:1),species[id].name+' '+stages[phase(s.time)]+' '+i)
        const mins=storyMin[phase(s.time)]
        mins[id]=Math.min(mins[id],accessible.length)
      }
    }
  }
}
console.log('可见生物构成',rarityNames.join(' / '))
bins.forEach((a,i)=>console.log(groups[i],a.map(v=>(v*100/count(a)).toFixed(2)).join(' ')))
stats.forEach((b,i)=>console.log(stages[i],b,'任务期最少',storyMin[i]))
`,{console,assert})
