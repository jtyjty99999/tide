'use strict'
// Each forecast uses the save seed and game clock only. Slots follow tide changes.
const skies=['晴朗','多云','小雨','海雾','起风']
const phenomena=[
  ['银鳞归湾',15,'退潮的浅滩有一道道银光，鱼群正沿着水纹往外游。','渔船返港时，海面翻起一片碎银。退潮后去沙湾等它们。'],
  ['鲐群洄游',18,'小鱼聚在海带外，追着它们的鱼群会靠近礁岸。','天一黑，我的船边就全是浪花。看看礁外那些追小鱼的背影。'],
  ['河口大潮',12,'潮水漫进红树林，河口的鱼群会随着海水进入潮沟。','老码头的水痕又高了一道。这回连小鱼也能游进树根深处。'],
  ['珊瑚排卵',21,'一粒粒粉色卵束浮向水面，枝状珊瑚间藏着细长的吻。','潜水队说，那晚礁盘会落一场向上飘的粉雪。记得检查氧气。'],
  ['暖流过境',12,'一支暖流经过沉船上方，追逐饵鱼的金色尾鳍划过深蓝。','浮标测到了更暖的海水。听说外海的大家伙也追着鱼群来了。'],
  ['冷水上涌',9,'冷水从藻林深处涌起，成群的小鱼挤在藻叶之间。','海带林的水温一下低了好几度。我在藻林外看见了一群银色小鱼。'],
  ['蓝色夜光潮',18,'水流掠过玄武岩，细碎蓝光在岩缝边一闪一闪。','昨夜桨尖挑起了一串蓝星。天黑后再去熔岩岸，看看石缝里的亮壳。']
]
// One regional feature per day, with a well-spaced seven-day rotation.
const eventOrder=[0,2,3,1,5,4,6]
function seaEvent(date){
  const site=eventOrder[(date-1)%eventOrder.length]
  const [name,hour,forecast,rumour]=phenomena[site]
  const start=(date-1)*1440+60*hour
  return {date,site,name,start,end:start+180,forecast,rumour}
}
function currentEvent(site,time){
  const event=seaEvent(day(time))
  return event.site===site&&time>=event.start&&time<event.end?event:null
}
function comingEvent(site,time){
  let date=day(time)
  while(seaEvent(date).site!==site||seaEvent(date).end<=time)date++
  return seaEvent(date)
}
// Stable ID, coast, weather index (-1 means a regional event), biology and field clue.
const weatherLife=[
  [189,0,3,'牙鲆','Paralichthys olivaceus','ripple','flat','977133',126,'双眼在左侧，身上布满沙色斑点，常伏在沙泥底。','岸上的灯塔只剩轮廓时，看看浅水里有没有一片会动的沙。'],
  [190,0,-1,'日本鳀','Engraulis japonicus','ripple','stripe','768faa',157,'细长的银色小鱼，上颌突出，常在近海集群游动。','海水退去，湾口仿佛有一张银网自己游了起来。'],
  [191,1,4,'海湾扇贝','Argopecten irradians','kelp','fan','bd6236',155,'扇形外壳有放射肋，壳顶两侧有耳。原产北美，已引入我国养殖。','海带向一边倒伏时，找找叶底那把小扇子。'],
  [192,1,-1,'鲐','Scomber japonicus','ripple','bars','458696',211,'青绿色背部有深色波纹，尾柄两侧排列着小鳍，常结群追逐小鱼。','入夜的礁外，追兵身上也有海浪的纹路。'],
  [193,2,2,'黄鳍棘鲷','Acanthopagrus latus','roots','bream','c2ad6c',165,'体侧银灰，腹鳍和臀鳍呈黄色，常在河口及近岸活动。','听见雨点落在红树叶上，再去根间找一抹金黄。'],
  [194,2,-1,'虱目鱼','Chanos chanos','roots','stripe','90abac',228,'银亮的身体后拖着深叉的尾鳍，幼鱼会进入河口和潟湖。','当海水漫过平常露在外面的树根，潮沟会迎来一位剪尾客。'],
  [195,3,0,'条纹盖刺鱼','Pomacanthus imperator','fan','disc','265abb',241,'成鱼体侧有蓝黄相间的弧纹，幼鱼则有蓝白色的同心弧带。','阳光穿过水面，在海扇旁找蓝底的金线。'],
  [196,3,-1,'长吻管嘴鱼','Chelmon rostratus','branch','disc','f09a33',287,'吻部细长，可以探入缝隙捕食小型无脊椎动物，背鳍后方有一枚眼斑。','粉色的雪从礁盘向上飘时，细吻会从珊瑚枝间探出来。'],
  [197,4,1,'点纹斑竹鲨','Chiloscyllium punctatum','flat','shark','84604c',258,'幼鱼有深浅交替的横带，长大后横带会淡去，常栖于礁沙底。','云层把日光揉散，沙底的深浅条纹才不容易看走眼。'],
  [198,4,-1,'黄鳍金枪鱼','Thunnus albacares','wreck','bream','326aaa',398,'身体呈纺锤形，背后有一列黄色小鳍，成鱼的第二背鳍和臀鳍可延长。','外海的水忽然变暖，沉船上方会闪过一对金色镰刀。'],
  [199,5,3,'加州海兔','Aplysia californica','tangle','chiton','81423b',194,'柔软的腹足类，头顶两枚卷起的嗅角像兔耳，常在海藻间取食。','雾吞没岸上的松林时，水下的林子里藏着两只长耳朵。'],
  [200,5,-1,'太平洋沙丁鱼','Sardinops sagax','canopy','spots','398da0',215,'体侧有一列深色小斑点，常在近海组成密集的大群。','冷水从藻林下翻上来，叶间的银光带着一串黑点。'],
  [201,6,0,'杜佩锦鱼','Thalassoma duperrey','bloom','stripe','27a38c',245,'夏威夷海域的隆头鱼，头部后方有一道醒目的橙红色鞍带。','日光正好，礁顶的蓝绿身影系着一条橙腰带。'],
  [202,6,-1,'龟甲宝螺','Mauritia mauritiana','basalt','cowrie','5f3826',352,'深褐色的壳背高高隆起，散布浅色斑块，壳口狭长，两边都有齿列。','只有夜里的海也有了星星，黑石间的斑壳才格外好认。']
]
const weatherSources=[
  "https://www.snhm.org.cn/cpjc/info.htm?eid=604",
  "https://www.qmcs.org.cn/cssainfo/15",
  "https://www.moa.gov.cn/xw/bmdt/202106/P020210617329140415572.pdf#page=58",
  "https://www.ysfri.ac.cn/info/1107/51998.htm",
  "https://fishdb.sinica.edu.tw/mobi/species.php?science=Acanthopagrus+latus",
  "https://fishdb.sinica.edu.tw/taxon/381130-fishdb",
  "https://fishdb.sinica.edu.tw/taxon/382302-fishdb",
  "https://fishdb.sinica.edu.tw/taxon/381604-fishdb",
  "https://fishdb.sinica.edu.tw/taxon/383133-fishdb",
  "https://fishdb.sinica.edu.tw/taxon/382501-fishdb",
  "https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/sea-hare",
  "https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/pacific-sardine",
  "https://www.waikikiaquarium.org/experience/animal-guide/fishes/wrasses/saddle-wrasse/",
  "https://liuchiu-intertidal.pthg.gov.tw/index.php?eId=30&inter=ecosystem&tab=2"
]
const fieldTraces=[
  '浅水沙底的扁平轮廓','浅水里的银色鱼群','海带下露出扇形壳缘','礁外水纹间的青背',
  '树根下的黄色鱼鳍','潮沟里的剪刀尾','海扇旁的蓝黄弧线','珊瑚枝间的细长吻',
  '沙地上的深浅宽带','沉船上方的金色尾鳍','藻茎间的卷耳','巨藻冠下闪过一串黑点',
  '礁顶的橙色鞍带','玄武岩缝里的斑壳'
]
function addWeatherLife(){
  for(const [id,site,sky,name,latin,bed,art,color,price,note,hint] of weatherLife){
    if(id!==species.length)throw Error('物种编号错误 '+name)
    const shell=[191,199,202].includes(id)
    const sign=bed==='ripple'?'fish':bed
    const rarity=sky===-1?4:2
    species.push({id,name,latin,sign,art,color:'#'+color,price,note,habit:sky===-1?'自然事件':'天气限定',
      tool:shell?0:3,group:shell?'贝类':'鱼类',hurt:0,need:sky===-1?2:1,rarity,
      url:weatherSources[id-189],condition:{site,sky,hint,trace:fieldTraces[id-189]}})
    sites[site].ids.push(id)
    substrates[bed].push(id)
    tiers[rarity].push(id)
  }
}
const forecastCache=new Map()
function dailySky(s,site,date){
  const key=s.seed+'/'+site+'/'+date
  if(forecastCache.has(key))return forecastCache.get(key)
  const rand=randomStream(s.seed^Math.imul(site+7,0x85ebca6b)^Math.imul(date,0x9e3779b1))
  const choice=[[0,1,2,3,4],[0,1,3,4,4],[0,1,1,2,2,3],[0,0,1,2,4],[0,1,1,2,4],[0,1,3,3,4],[0,0,1,2,4]][site]
  const sky=Array.from({length:8},()=>choice[Math.floor(rand()*choice.length)])
  // One reliable opportunity a day. At Crescent Bay the shallow channel must also be accessible.
  const slot=site===0?(date===1||rand()<.5?2:5):2+Math.floor(rand()*4)
  sky[slot]=weatherLife[2*site][2]
  if(sky[slot-1]===sky[slot]&&sky[slot+1]===sky[slot])sky[slot+1]=1
  if(sky.every(n=>n===sky[0]))sky[7]=(sky[0]+1)%5
  if(forecastCache.size>70)forecastCache.clear()
  forecastCache.set(key,sky)
  return sky
}
const skyAt=(s,site,time)=>dailySky(s,site,day(time))[Math.floor(time%1440/180)]
function meetsWeather(s,id){
  const rule=species[id]?.condition
  if(!rule)return true
  if(rule.site!==s.site)return false
  if(rule.sky<0)return !!currentEvent(s.site,s.time)
  if(rule.sky===0&&dark(s.time))return false
  if(s.site===0&&[1,2].includes(phase(s.time)))return false
  return skyAt(s,s.site,s.time)===rule.sky
}
function weatherPhrase(s,site,time){
  const event=currentEvent(site,time),sky=skyAt(s,site,time)
  return (sky===0&&dark(time)?'晴夜':skies[sky])+(event?' · '+event.name:'')
}
function restorePlanner(state,old){
  if(!(old.version>=9))for(const [id,map] of Object.entries(state.patches)){
    const coast={...state,site:Number(id)}
    for(const i of sites[coast.site].ids){
      if(!species[i].condition||!meetsWeather(coast,i)||map.some(p=>p.id===i))continue
      const free=map.find(p=>!p.checked&&!p.gone&&p.id==null&&!wet(coast,p)&&substrates[p.bed]?.includes(i))
      if(free)Object.assign(free,{id:i,sign:species[i].sign})
    }
  }
  state.bulletins=Array.isArray(old.bulletins)?old.bulletins.filter(d=>Number.isSafeInteger(d)&&d>=day(state.time)&&d<day(state.time)+14):[]
  state.plans=Array.isArray(old.plans)?old.plans.filter(p=>Number.isSafeInteger(p?.date)&&
    p.date>=day(state.time)&&p.date<day(state.time)+14&&['sea','town','outing'].includes(p.type)&&
    (p.type==='town'||sites[p.site])&&typeof p.note==='string').slice(0,42):[]
  state.diaryClues=Array.isArray(old.diaryClues)?old.diaryClues.filter(id=>species[id]?.condition):[]
}
function hearEvent(s,date){
  if(date>=day(s.time)&&!s.bulletins.includes(date))s.bulletins.push(date)
}
function pinEvent(s,date){
  hearEvent(s,date)
  const e=seaEvent(date)
  if(e.end<=s.time||date>day(s.time)+13)return
  const idx=s.plans.findIndex(p=>p.date===date&&p.type==='sea')
  if(idx>=0)s.plans.splice(idx,1)
  else{
    s.plans.push({type:'sea',site:e.site,date,note:e.name})
    if(e.site===6&&s.story?.chapter===7)storyEvent(s,'blueDate',date)
  }
}
