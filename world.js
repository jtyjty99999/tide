'use strict'
// 图鉴的形态与栖息地取自自然资料。价格、体力消耗、难度和出现权重都是游戏数值。
const species = [
  ['菲律宾蛤仔','Ruditapes philippinarum',1,18,'hole','常叫花蛤。泥沙里相邻的两个孔，是出、入水管留下的痕迹。', '潮退后',0,'https://t-smart.xmu.edu.cn/info/2482/5475.htm'],
  ['缢蛏','Sinonovacula constricta',1,32,'slit','长方形的薄壳包着黄褐色壳皮。常在河口或内湾的泥里向下钻十几厘米。','潮退后',0,'https://dyw.gzhu.edu.cn/info/1015/1240.htm'],
  ['紫贻贝','Mytilus galloprovincialis',0,23,'mussel','壳表紫褐或黑褐。密密的足丝把它们固定在浅海岩礁等坚硬的表面。','潮退后',0,'https://www.snhm.org.cn/cpjc/info.htm?eid=511'],
  ['海玻璃','',0,66,'shine','旧玻璃在海浪和砂砾中反复磨蚀，变成带柔和磨砂表面的碎片。','偶遇'],
  ['肉球近方蟹','Hemigrapsus sanguineus',0,29,'rock','宽方的甲壳，步足上有深浅相间的横纹。翻开潮间带的石块，有时会见到它。','潮退后',6,'https://www.marinepests.gov.au/pests/identify/asian-shore-crab'],
  ['弧边管招潮蟹','Tubuca arcuata',0,35,'crab','红树林泥滩上的小居民。雄蟹挥动橙白色的大螯，求偶或警告对手。','白天退潮',3,'https://t-smart.xmu.edu.cn/info/2101/3854.htm'],
  ['拟穴青蟹','Scylla paramamosain',0,79,'burrow','青绿色甲壳上有 H 形沟纹，双螯有力。白天藏在泥穴里，入夜才常出来觅食。','夜间',12,'https://www.hengqin.gov.cn/ghhjsj/2024/stbh/hqstzrk/yydw/content/post_3857453.html'],
  ['三疣梭子蟹','Portunus trituberculatus',0,69,'sand','梭形甲壳上有三枚突起，最后一对步足像小桨。栖息在近海的沙底或沙泥底。','沙底',9,'https://kmweb.moa.gov.tw/theme_data.php?id=168&theme=fisheasy'],
  ['日本囊对虾','Marsupenaeus japonicus',2,42,'shrimp','身体有醒目的横纹。白天会把自己埋进沙泥，到了夜晚才游出来寻找食物。','夜间',0,'https://www.penghu.gov.tw/phmlps/home.jsp?id=82'],
  ['斑节对虾','Penaeus monodon',2,54,'shrimp','腹部有醒目的深浅横带。幼虾会在河口、红树林等沿岸水域育肥，成虾游向外海。','夜间',0,'https://www.fao.org/fishery/docs/DOCUMENT/aquaculture/CulturedSpecies/file/zh/zh_gianttigerprawn.htm'],
  ['杂色龙虾','Panulirus versicolor',2,138,'whisker','白纹触角从石洞中探出，身体却隐在洞内。常见于浅水的岩礁或珊瑚礁。','夜间',7,'https://kmweb.moa.gov.tw/subject/subject.php?id=38535'],
  ['粉珍珠','',0,188,'shine','一颗泛着粉色珠光的珍珠，或许是从一条旧项链上掉下来的。','偶遇'],
  ['黑鲷','Acanthopagrus schlegelii',3,72,'fish','银灰色的体侧有暗色横带。常在河口、堤岸和礁沙混合区寻找贝类与甲壳类。','近岸',0,'https://fishdb.sinica.edu.tw/mobi/species.php?science=Acanthopagrus+schlegelii'],
  ['青星九棘鲈','Cephalopholis miniata',3,161,'fish','橙红的身体上散布着蓝色小点。这种石斑鱼生活在清澈的礁区，从浅礁到深礁都有踪迹。','礁区',0,'https://fishdb.sinica.edu.tw/taxon/382517-fishdb'],
  ['康德锯鳞鱼','Myripristis kuntee',3,125,'fish','大眼睛和红色鱼身是它的特征。白天躲在珊瑚礁洞里，夜晚出来捕食小鱼和甲壳类。','夜间',0,'https://fishdb.sinica.edu.tw/taxon/380915-fishdb'],
  ['鎏金螺饰','',0,260,'shine','沙里闪着一点金光。擦去盐粒，螺口内侧还能看见细细的手工錾纹。','偶遇']
].map(([name,latin,tool,price,sign,note,habit,hurt=0,url],id)=>({id,name,latin,tool,price,sign,note,habit,hurt,url,
  group:!latin?'珍藏':id<3?'贝类':id<8?'蟹类':id<11?'虾类':'鱼类', need:[6,10,13].includes(id)?2:1}))
const sites=[
  ['月牙湾','山东 · 青岛','沙滩','步行',0,0,[0,1,4,8,12,3],'找成对的沙孔，或翻开挂着海藻的石头。'],
  ['黑石屿','山东 · 烟台','礁石','沿海巴士',15,0,[2,4,8,12,3,11],'礁石上有贻贝，石头下面常藏着蟹。'],
  ['白鹭滩','广西 · 北海','红树林','渡船',32,0,[1,5,6,9,12,3,11],'日间看招潮蟹挥螯，夜里找青蟹。'],
  ['星砂礁','海南 · 三亚','珊瑚礁','快艇',55,1,[10,13,14,11,15],'浅潜 8 米，留意礁洞里探出的触角。'],
  ['蓝鲸湾','南海 · 外海','深水','潜水船',85,2,[7,8,13,14,11,15],'深潜 25 米，沙底有伪装的梭子蟹。']
].map(([name,region,type,boat,fare,dive,ids,hint],id)=>({id,name,region,type,boat,fare,dive,ids,hint}))
const tools=[
  ['手套',[0,105,235],'翻石、捉蟹、拾取，升级可减少夹伤'],
  ['沙铲',[0,80,175],'挖掘双孔和细长的沙缝'],
  ['抄网',[0,125,265],'捞虾，Ⅱ 级可捕杂色龙虾'],
  ['鱼叉',[95,180,320],'捕鱼，Ⅱ 级可捕青星九棘鲈'],
  ['地笼',[0,155,310],'放置 2 小时后收虾蟹，每级多 1 格'],
  ['潜具',[210,395,500],'Ⅰ 级浅潜，Ⅱ 级深潜，Ⅲ 级节省体力'],
  ['背包',[0,145,315],'容量依次为 12、20、30 格']
].map(([name,cost,desc],id)=>({id,name,cost,desc}))
const rank=['未购入','Ⅰ','Ⅱ','Ⅲ']
const stages=['低潮','涨潮','高潮','退潮']
const clock=m=>[Math.floor(m/60)%24,m%60].map(n=>String(n).padStart(2,'0')).join(':')
const day=m=>1+Math.floor(m/1440)
const phase=m=>Math.floor((m+360)/180)%4
const dark=m=>m%1440>=1080||m%1440<360
const count=items=>items.reduce((a,b)=>a+b,0)
const cap=s=>[0,12,20,30][s.lv[6]]
const free=s=>cap(s)-count(s.bag)
const cacheKey='tidal-journal-1'
function fresh(){
  const zero=()=>Array(16).fill(0)
  return {time:420,energy:100,gold:120,lv:[1,1,1,0,1,0,1],bag:zero(),found:zero(),show:zero(),site:0,tool:1,
    visits:[0],patches:{},trap:null,night:0,sales:0,caged:0,sound:true}
}
const medals=[
  ['初次赶海','收获第一件物品',s=>count(s.found)],
  ['潮汐猎手','从地笼收获虾蟹',s=>s.caged],
  ['星光下的海','在夜里收获 5 件物品',s=>s.night>=5],
  ['四海为家','走遍全部 5 处海域',s=>s.visits.length===5],
  ['小小博物馆','陈列 5 种不同的标本或珍藏',s=>s.show.filter(Boolean).length>=5],
  ['渔市常客','累计卖出 1,000 金币',s=>s.sales>=1000],
  ['寻宝专家','找到 3 种珍藏',s=>[3,11,15].every(id=>s.found[id])],
  ['海洋博物学家','记录全部 13 种生物',s=>species.every(a=>!a.latin||s.found[a.id])]
]
function weight(id,night){
  if([6,8,9,10,14].includes(id))return night?5:0.7
  if(id===5)return night?0:5
  return 2
}
function roll(ids,night){
  const weights=ids.map(id=>weight(id,night))
  let r=Math.random()*count(weights)
  return ids.find((id,i)=>(r-=weights[i])<0)??ids[0]
}
// Coordinates are percentages of the world layer. A higher band floods earlier.
function populate(s){
  const n=s.site, sea=n>=3, night=dark(s.time), out=[]
  const opening=s.time<540&&n===0
  const make=(x,y,id,band=0,sign=species[id].sign)=>{
    if(!opening){
      x+=Math.random()*4-2
      y+=Math.random()*4-2
    }
    if(id===8&&!night)sign='sand'
    if(id===6&&night)sign='crab'
    if(id===14&&!night)sign='cave'
    if(id===10&&night)sign='shrimp'
    out.push({x,y,id,band,sign,opened:false,gone:false})
  }
  if(sea){
    const pool=sites[n].ids.filter(i=>species[i].latin)
    const slots=[[23,31],[43,26],[62,31],[78,42],[33,48],[60,49],[20,64],[39,71],[62,68],[79,64]]
    const picks=[...pool,14,...Array.from({length:slots.length-pool.length-1},()=>roll(pool,night))]
    for(let i=picks.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[picks[i],picks[j]]=[picks[j],picks[i]]
    }
    slots.forEach(([x,y],i)=>make(x,y,picks[i]))
  }else{
    const crab=n===2?(night?6:5):4, shrimp=n===2?9:8, shell=n===0?0:n===1?2:1
    make(20,32,12)
    make(37,23,shrimp)
    make(n===2?19:12,47,night?shrimp:12)
    make(30,40,shrimp)
    make(62,53,shell,2)
    make(76,36,crab,1)
    make(41,63,crab,2)
    make(53,74,n===0?1:shell,1)
    make(n===2?33:26,71,shell,2)
    make(58,36,n===2?6:shell,2)
    make(81,66,n===2?crab:n===1?2:4,0,n===0?'crab':undefined)
    make(69,73,n===0?0:crab,0,n===0?'shell':undefined)
    if(!opening){
      // Change the search pattern at each tide, preserving the land and water zones.
      for(let i=out.length-1;i>4;i--){
        const j=4+Math.floor(Math.random()*(i-3))
        for(const key of ['id','sign']){
          const tmp=out[i][key];out[i][key]=out[j][key];out[j][key]=tmp
        }
      }
    }
  }
  const treasures=sites[n].ids.filter(i=>!species[i].latin)
  if(!count(s.found)||Math.random()<.36)make(73,sea?52:57,treasures[Math.floor(Math.random()*treasures.length)])
  return out
}
function patch(s){return s.patches[s.site]??=populate(s)}
function wet(s,p){return p.band>0&&(phase(s.time)===2||phase(s.time)===1&&p.band===2)}
function advance(s,minutes){
  const before=Math.floor(s.time/180)
  s.time+=minutes
  if(Math.floor(s.time/180)!==before)s.patches={}
}
function price(s,i){return tools[i].cost[s.lv[i]]}
function buy(s,i){
  const gold=price(s,i)
  if(gold==null||s.gold<gold)return false
  s.gold-=gold;s.lv[i]++;return true
}
function travel(s,i){
  const a=sites[i]
  if(s.site===i||s.gold<a.fare||s.lv[5]<a.dive)return false
  s.gold-=a.fare;s.site=i
  if(!s.visits.includes(i))s.visits.push(i)
  advance(s,[10,20,30,40,50][i])
  return true
}
function keep(s,id){
  if(!free(s))return false
  s.bag[id]++;s.found[id]++;if(dark(s.time))s.night++
  return true
}
function sell(s,id,qty){
  if(!Number.isInteger(qty)||qty<=0||qty>s.bag[id])return
  s.bag[id]-=qty
  const gold=qty*species[id].price
  s.gold+=gold;s.sales+=gold
}
function cost(s){return 4+Math.max(0,sites[s.site].dive*2-(s.lv[5]===3?2:0))}
function chance(s,a){
  if(s.lv[a.tool]<a.need)return 0
  if(!a.latin||!s.found[0]&&a.id===0)return 100
  return Math.min(98,Math.round(91-a.price*.30+(s.lv[a.tool]-1)*13+(dark(s.time)&&a.habit==='夜间'?6:0)))
}
function attempt(s,p){
  const a=species[p.id], odds=chance(s,a)
  if(!patch(s).includes(p)||wet(s,p)||p.gone||free(s)<1||s.energy<cost(s)||!odds||s.tool!==a.tool)return
  if(['rock','burrow','cave'].includes(p.sign)&&!p.opened){
    p.opened=true
    return {reveal:true}
  }
  const won=Math.random()*100<odds
  const damage=a.hurt&&Math.random()<(won?.16:.6)?Math.ceil(a.hurt/s.lv[0]):0
  p.gone=true
  s.energy=Math.max(0,s.energy-cost(s)-damage)
  if(won)keep(s,p.id)
  advance(s,15)
  return {won,damage}
}
function drop(s){
  if(s.trap||s.energy<3)return false
  const pool=sites[s.site].ids.filter(i=>['虾类','蟹类'].includes(species[i].group)&&i!==5&&species[i].need<=s.lv[4])
  if(!pool.length)return false
  s.trap={site:s.site,ready:s.time+120,loot:Array.from({length:s.lv[4]+1},()=>roll(pool,dark(s.time+60)))}
  s.energy-=3;advance(s,10);return true
}
function haul(s){
  const t=s.trap, caught=[]
  if(!t||t.site!==s.site||t.ready>s.time)return caught
  while(free(s)&&t.loot.length){
    const id=t.loot.shift();keep(s,id);caught.push(id);s.caged++
  }
  if(!t.loot.length)s.trap=null
  return caught
}
