'use strict'
// v1.11.0. Tuned gameplay windows, not population statistics. See docs/measurements.md.
// Stable ID: common low/high and hard cap in mm; fish also carry a body-shape factor.
// g ≈ factor × (total length in decimetres)³. No generic fallback across species.
const bodyRanges={
  0:[25,46,60], // 菲律宾蛤仔
  1:[48,85,110], // 缢蛏
  2:[40,85,115], // 紫贻贝
  4:[14,31,38], // 肉球近方蟹
  5:[16,30,36], // 弧边管招潮蟹
  6:[85,155,190], // 拟穴青蟹
  7:[95,178,230], // 三疣梭子蟹
  8:[110,185,230], // 日本囊对虾
  9:[125,235,320], // 斑节对虾
  10:[170,285,375], // 杂色龙虾
  12:[180,355,485,19], // 黑鲷
  13:[170,315,460,16], // 青星九棘鲈
  14:[110,185,245,20], // 康德锯鳞鱼
  16:[24,48,60], // 扁玉螺
  17:[32,62,78], // 文蛤
  18:[70,122,148,2.5], // 玉筋鱼
  19:[115,225,285,7.5], // 日本沙鮻
  20:[120,190,226], // 中国明对虾
  21:[55,115,150], // 脉红螺
  22:[11,18,23], // 短滨螺
  23:[58,105,140], // 皱纹盘鲍
  24:[180,390,560,15], // 许氏平鲉
  25:[175,360,515,14], // 大泷六线鱼
  26:[40,64,70], // 日本蟳
  27:[46,96,138,8], // 广东弹涂鱼
  28:[11,19,23], // 清白南方招潮蟹
  29:[55,98,121], // 望远镜海蜷
  30:[95,165,212,7.4], // 大弹涂鱼
  31:[70,148,205], // 近江牡蛎
  32:[38,78,102,22], // 眼斑双锯鱼
  33:[55,108,143,20], // 克氏双锯鱼
  34:[30,52,60], // 清洁虾
  35:[34,65,83], // 美人虾
  36:[8,16,20], // 珊瑚守卫蟹
  37:[105,181,234,26], // 丝蝴蝶鱼
  38:[65,103,132,8], // 裂唇鱼
  39:[55,102,145], // 虎斑宝贝
  40:[39,76,95,16], // 蓝绿光鳃鱼
  41:[36,62,76], // 红娇凤凰螺
  42:[155,278,382,15], // 蓝纹笛鲷
  43:[168,316,431,12], // 翅蓑鲉
  44:[570,1450,2150,1.65], // 豆点裸胸鳝
  45:[170,350,510,12], // 条斑副绯鲤
  46:[185,354,475,14], // 凹吻鲆
  47:[215,368,484,18], // 尖吻棘鳞鱼
  48:[15,29,36], // 痕掌沙蟹
  49:[225,458,655,14], // 海带鲈
  50:[255,495,790,17], // 加州羊头鱼
  51:[155,293,390,17], // 海带平鲉
  52:[145,284,363,18], // 黑黄平鲉
  53:[270,550,780,21], // 大头杜父鱼
  54:[35,72,90], // 北方海带蟹
  55:[205,365,510], // 加州刺龙虾
  56:[104,202,248], // 红鲍
  57:[90,156,191,24], // 黄高鳍刺尾鱼
  58:[100,160,194,24], // 月斑蝴蝶鱼
  59:[113,213,280,22], // 矩斑锉鳞鲀
  60:[54,93,114,9], // 夏威夷裂唇鱼
  61:[95,169,209,22], // 长吻镊口鱼
  62:[158,283,375], // 夏威夷刺龙虾
  63:[17,37,47], // 油彩蜡膜虾
  64:[17,33,41], // 蛇头宝螺
  65:[23,42,53], // 四角蛤蜊
  66:[48,80,100], // 西施舌
  67:[23,40,49], // 青蛤
  68:[23,46,58], // 毛蚶
  69:[55,92,118], // 魁蚶
  70:[35,62,79], // 中国蛤蜊
  71:[62,105,126], // 长竹蛏
  72:[86,126,146], // 大竹蛏
  73:[19,34,43], // 彩虹明樱蛤
  74:[10,16,19], // 泥螺
  75:[5,9,10], // 圆球股窗蟹
  76:[57,104,130], // 哈氏仿对虾
  77:[61,103,120], // 周氏新对虾
  78:[22,40,52], // 日本鼓虾
  79:[242,450,590,6], // 半滑舌鳎
  80:[245,558,855,11], // 花鲈
  81:[65,162,255], // 长牡蛎
  82:[47,83,100], // 厚壳贻贝
  83:[58,94,120], // 栉孔扇贝
  84:[14,24,29], // 锈凹螺
  85:[14,23,27], // 疣荔枝螺
  86:[16,25,30], // 珠带拟蟹守螺
  87:[22,42,55], // 朝鲜花冠螺
  88:[20,36,44], // 日本花棘石鳖
  89:[12,23,29], // 高野近方蟹
  90:[13,25,32], // 平背蜞
  91:[19,34,41], // 日本大眼蟹
  92:[26,45,53], // 日本长臂虾
  93:[22,41,51], // 指鼓虾
  94:[128,224,285,15], // 斑头六线鱼
  95:[310,660,1110,16], // 褐石斑鱼
  96:[210,465,831,15], // 真鲷
  97:[14,25,31], // 呼唤招潮蟹
  98:[18,30,38], // 杜氏招潮蟹
  99:[10,16,20], // 环足招潮蟹
  100:[102,179,245], // 锯缘青蟹
  101:[84,140,173], // 橄榄青蟹
  102:[15,27,32], // 褶痕相手蟹
  103:[18,32,38], // 红螯相手蟹
  104:[20,38,47], // 角眼沙蟹
  105:[45,78,98], // 红树蚬
  106:[67,146,210], // 香港巨牡蛎
  107:[15,26,32], // 纵带滩栖螺
  108:[25,49,66], // 泥蚶
  109:[69,136,178], // 刀额新对虾
  110:[38,77,98], // 日本沼虾
  111:[118,219,276,22], // 射水鱼
  112:[118,246,367,30], // 金鼓鱼
  113:[175,345,503,9], // 大鳞鲻
  114:[97,216,288,22], // 蓝倒吊
  115:[134,245,361,22], // 粉蓝刺尾鱼
  116:[157,285,368,23], // 帆鳍刺尾鱼
  117:[115,192,223,19], // 角镰鱼
  118:[92,160,216,25], // 人字蝶
  119:[80,142,186,23], // 月眉蝶
  120:[51,98,121,21], // 鞍斑双锯鱼
  121:[54,103,132,22], // 白条双锯鱼
  122:[43,76,96,21], // 颈环双锯鱼
  123:[32,60,80,17], // 蓝魔鱼
  124:[79,138,176,21], // 六带豆娘鱼
  125:[96,157,191,29], // 华丽蝴蝶鱼
  126:[440,831,1210,19], // 隆头鹦哥鱼
  127:[39,71,94,16], // 六线拟唇鱼
  128:[252,555,790,14], // 星鲈
  129:[75,143,169,25], // 多鳞霞蝶鱼
  130:[14,23,30], // 蓝身拳师虾
  131:[31,52,65], // 白袜虾
  132:[8,13,16], // 安汶驼背虾
  133:[9,18,23], // 瓷蟹
  134:[6,12,16], // 白斑珊瑚蟹
  135:[17,33,42], // 紫口珊瑚螺
  136:[15,26,38], // 货贝
  137:[16,27,36], // 环纹货贝
  138:[450,1040,1820,18], // 鞍带石斑鱼
  139:[220,448,635,17], // 老鼠斑
  140:[266,605,1045,14], // 豹纹鳃棘鲈
  141:[247,505,750,17], // 红鳍笛鲷
  142:[492,1060,1580,1.5], // 黄口裸胸鳝
  143:[475,990,1385,1.7], // 波纹裸胸鳝
  144:[568,1340,1990,1.3], // 黄边裸胸鳝
  145:[122,230,291,15], // 大眼鲷
  146:[285,701,1060,13], // 大眼鲹
  147:[297,692,870,16], // 海鸡母笛鲷
  148:[310,726,912,14], // 紫红笛鲷
  149:[117,205,262,22], // 多带副绯鲤
  150:[127,235,355,18], // 豹纹鲆
  151:[207,407,641,15], // 长尾大眼鲷
  152:[201,345,477], // 锦绣龙虾
  153:[152,241,292], // 日本龙虾
  154:[53,83,100], // 地图宝螺
  155:[77,141,176], // 大鹑螺
  156:[123,224,285,22], // 加州金鲈
  157:[215,394,491,15], // 加州海带绿鳕
  158:[205,378,569,17], // 蓝平鲉
  159:[188,352,512,17], // 铜平鲉
  160:[218,442,665,21], // 朱红平鲉
  161:[197,341,505,17], // 草平鲉
  162:[202,360,455,15], // 橄榄平鲉
  163:[177,355,493,17], // 褐平鲉
  164:[87,156,205,13], // 海带海鲫
  165:[760,1350,1760,3], // 豹纹三齿鲨
  166:[476,894,1130,7.3], // 加州虎鲨
  167:[110,180,217], // 珍宝蟹
  168:[85,152,190], // 红岩蟹
  169:[70,126,155], // 加州羊蟹
  170:[111,192,261], // 斑点虾
  171:[98,178,231], // 绿鲍
  172:[87,171,228], // 粉鲍
  173:[126,190,228,22], // 阿喀琉斯刺尾鱼
  174:[145,243,327,22], // 橙棘刺尾鱼
  175:[172,342,485,22], // 眼纹刺尾鱼
  176:[109,206,273,24], // 白颊刺尾鱼
  177:[54,93,114,25], // 夏威夷多带蝴蝶鱼
  178:[75,121,152,25], // 四斑蝴蝶鱼
  179:[50,96,122,29], // 夏威夷豆娘鱼
  180:[35,61,76,15], // 夏威夷拟花鮨
  181:[71,124,157,22], // 带纹眶锯雀鲷
  182:[58,94,122,25], // 火焰刺尻鱼
  183:[56,97,117,27], // 波氏刺尻鱼
  184:[193,314,410,19], // 鹦嘴鹦哥鱼
  185:[172,310,419,10], // 叉尾长颌鱼
  186:[32,58,75], // 细纹方蟹
  187:[110,162,195], // 雕纹扇虾
  188:[32,64,88], // 白星宝螺
  189:[180,475,825,12], // 牙鲆
  190:[68,136,168,8], // 日本鳀
  191:[32,62,75], // 海湾扇贝
  192:[155,327,570,12], // 鲐
  193:[115,274,388,20], // 黄鳍棘鲷
  194:[110,328,540,11], // 虱目鱼（河口幼鱼）
  195:[180,295,380,24], // 条纹盖刺鱼
  196:[74,144,195,21], // 长吻管嘴鱼
  197:[190,360,480,6], // 点纹斑竹鲨（幼鱼）
  198:[470,930,1570,17], // 黄鳍金枪鱼
  199:[80,283,470], // 加州海兔
  200:[105,221,320,10], // 太平洋沙丁鱼
  201:[88,176,245,12], // 杜佩锦鱼
  202:[57,91,121], // 龟甲宝螺
}
// These are appearance records, not genetic diagnoses. Only documented forms.
const specialColours={0:'橙色壳',32:'黑色型',81:'金色壳'}
function dimension(id){
  if(species[id].group==='鱼类')return '全长'
  if(species[id].group==='蟹类')return '甲宽'
  if(species[id].group==='虾类'||id===88||id===199)return '体长'
  return [16,21,22,31,74,81,83,84,85,87,106,107,135].includes(id)?'壳高':'壳长'
}
const sizeText=mm=>mm>=100?(mm/10)+' cm':mm+' mm'
const massText=g=>g>=1000?+(g/1000).toFixed(3)+' kg':g+' g'
const measuredText=r=>!r?'未测量':(r.g?'体重 '+massText(r.g)+' · ':'')+dimension(r.id)+' '+sizeText(r.mm)
const stamp=r=>'第 '+day(r.time)+' 天 '+clock(r.time)
const formText=r=>r?.star?'★ '+r.star:''
function measure(id,time,random=Math.random){
  const [low,high,cap,k]=bodyRanges[id]
  const roll=random()
  const large=roll<.006,colour=roll>=.006&&roll<.0075&&specialColours[id]
  const mm=large?high+1+Math.floor(random()*(cap-high)):
    Math.round(low+(high-low)*(random()+random())/2)
  const record={id,time,mm}
  if(k){
    // Vary body condition within each species. Keep sub-100 g weights to 0.1 g.
    const grams=k*(mm/100)**3*(.93+random()*.14)
    record.g=grams<100?Math.round(grams*10)/10:Math.round(grams)
  }
  if(large||colour)record.star=colour||(k||dimension(id)==='体长'?'超长':'特大')
  return record
}
function blankDay(s){
  return {day:day(s.time),balance:s.gold,catch:{},income:0,first:[],stars:[],trap:0,records:0}
}
function tallyDay(s){
  if(!s.today||s.today.day!==day(s.time))s.today=blankDay(s)
  return s.today
}
function passMidnight(s,minutes){
  const end=s.time+minutes
  while(day(s.time)<day(end)){
    const log=tallyDay(s)
    log.net=s.gold-log.balance
    log.spent=Math.max(0,log.income-log.net)
    log.balance=s.gold
    s.reports.push(log)
    s.time=log.day*1440
    s.today=blankDay(s)
  }
  s.time=end
}
function recordCatch(s,id,fromTrap=false,random=Math.random){
  const log=tallyDay(s)
  log.catch[id]=(log.catch[id]||0)+1
  if(fromTrap)log.trap++
  if(s.found[id]===1)log.first.push(id)
  if(!species[id].latin)return
  const r=measure(id,s.time,random)
  r.site=s.site
  r.sky=skyAt(s,s.site,s.time)
  if(currentEvent(s.site,s.time))r.event=phenomena[s.site][0]
  if(fromTrap)r.trap=true
  const book=s.records[id]??={first:s.time,stars:[]}
  book.measured=(book.measured||0)+1
  book.latest=s.time
  const field=r.g?'g':'mm'
  const record=book.max&&r[field]>book.max[field]
  if(!book.min||r[field]<book.min[field])book.min=r
  if(!book.max||r[field]>book.max[field])book.max=r
  if(!book.longest||r.mm>book.longest.mm)book.longest=r
  if(record)log.records++
  if(r.star){
    log.stars.push(r)
    book.stars.push(r)
  }
  // A kept specimen may be unlocked without mutating its permanent record.
  s.individuals.push({...r,serial:++s.serial,locked:!!r.star})
  if(record)s.individuals.at(-1).best=true
}
function bagRecords(s,id){
  return s.individuals.filter(item=>item.id===id)
}
function expendable(s,id){
  return Math.max(0,s.bag[id]-bagRecords(s,id).filter(r=>r.locked).length)
}
// Unmeasured specimens from old saves occupy the remaining quantity slots.
// A transfer to a tank or display may explicitly select a protected individual.
function removeCatch(s,id,serial){
  const index=s.individuals.findIndex(r=>r.id===id&&(serial==null?!r.locked:r.serial===serial))
  if(index<0&&(serial>0||s.bag[id]<=bagRecords(s,id).length))return false
  s.bag[id]--
  return index<0?null:s.individuals.splice(index,1)[0]
}
function mountCatch(s,id,serial){
  if(!s.bag[id]||s.show[id])return false
  const item=removeCatch(s,id,serial)
  if(item===false)return false
  s.mounts[id]=item
  s.show[id]++
  storyEvent(s,'caseCrab',id)
  return true
}
function restoreJournal(s){
  const left=s.bag.slice()
  const valid=r=>r&&bodyRanges[r.id]&&r.mm>=bodyRanges[r.id][0]&&r.mm<=bodyRanges[r.id][2]&&Number.isFinite(r.time)
  s.individuals=s.individuals.filter(r=>valid(r)&&left[r.id]-- > 0)
  s.serial=Math.max(s.serial,...s.individuals.map(r=>r.serial))
  s.tankNotes=s.tanks.map((ids,i)=>(ids||[]).map((id,j)=>{
    const r=s.tankNotes[i]?.[j]
    return valid(r)&&r.id===id?r:null
  }))
  if(!s.visits.includes(s.site))s.visits.push(s.site)
  if(!s.visits.includes(s.song))s.song=null
  tallyDay(s)
}
// Pin bronze membership to this release's stable IDs. New species belong
// to later editions; never move the goalposts on a completed collection.
const firstEdition=marineLife.filter(a=>a.id<=188)
function collectionMedal(title,pool){
  const ids=pool.map(a=>a.id)
  const progress=s=>ids.reduce((n,id)=>n+Number(s.found[id]>0),0)
  return [title+' · 青铜','集齐首期 '+ids.length+' 种生物',s=>progress(s)===ids.length,s=>progress(s)+' / '+ids.length]
}
medals.push(['追风拾贝','收集七种天气限定生物',s=>weatherLife.filter(r=>r[2]>=0).every(r=>s.found[r[0]])],
  ['自然观察员','在七种自然事件中收集对应生物',s=>weatherLife.filter(r=>r[2]<0).every(r=>s.found[r[0]])],
  ...sites.map(v=>collectionMedal(v.name+'全收集',firstEdition.filter(a=>originSite[a.id]===v.id))),
  ...['鱼类','贝类','虾类','蟹类'].map(g=>collectionMedal(g+'全收集',firstEdition.filter(a=>a.group===g))),
  collectionMedal('七海全图鉴',firstEdition),
  ['星光入袋','捕获第一只星标个体',s=>Object.values(s.records).some(b=>b.stars.length)],
  ['收藏家的眼光','在家展示星标标本',s=>Object.values(s.mounts).some(r=>r?.star)])
const songNames=['晨光拾贝','礁岸小步舞','林间潮沟','珊瑚微光','深蓝回声','摇曳的藻林','熔岩之息']
