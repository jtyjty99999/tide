'use strict'
// 图鉴的形态与栖息地取自自然资料。价格、体力消耗、难度和出现权重都是游戏数值。
const species = [
  ['菲律宾蛤仔','Ruditapes philippinarum',1,18,'hole','常叫花蛤。泥沙里相邻的两个孔，是出、入水管留下的痕迹。', '潮退后',0,'https://t-smart.xmu.edu.cn/info/2482/5475.htm'],
  ['缢蛏','Sinonovacula constricta',1,32,'slit','长方形的薄壳包着黄褐色壳皮。常在河口或内湾的泥里向下钻十几厘米。','潮退后',0,'https://dyw.gzhu.edu.cn/info/1015/1240.htm'],
  ['紫贻贝','Mytilus galloprovincialis',0,23,'mussel','壳表紫褐或黑褐。密密的足丝把它们固定在浅海岩礁等坚硬的表面。','潮退后',0,'https://www.snhm.org.cn/cpjc/info.htm?eid=511'],
  ['海玻璃','',0,66,'shine','旧玻璃在海浪和砂砾中反复磨蚀，变成带柔和磨砂表面的碎片。','偶遇'],
  ['肉球近方蟹','Hemigrapsus sanguineus',0,29,'rock','宽方的甲壳，步足上有深浅相间的横纹。翻开潮间带的石块，有时会见到它。','潮退后',6,'https://www.marinepests.gov.au/pests/identify/asian-shore-crab'],
  ['弧边管招潮蟹','Tubuca arcuata',0,35,'crab','红树林泥滩上的小居民。雄蟹挥动橙白色的大螯，求偶或警告对手。','白天退潮',3,'https://t-smart.xmu.edu.cn/info/2101/3854.htm'],
  ['拟穴青蟹','Scylla paramamosain',0,79,'roots','青绿色甲壳上有 H 形沟纹，双螯有力。白天藏在泥穴里，入夜才常出来觅食。','夜间',12,'https://www.hengqin.gov.cn/ghhjsj/2024/stbh/hqstzrk/yydw/content/post_3857453.html'],
  ['三疣梭子蟹','Portunus trituberculatus',0,69,'sand','梭形甲壳上有三枚突起，最后一对步足像小桨。栖息在近海的沙底或沙泥底。','沙底',9,'https://kmweb.moa.gov.tw/theme_data.php?id=168&theme=fisheasy'],
  ['日本囊对虾','Marsupenaeus japonicus',2,42,'shrimp','身体有醒目的横纹。白天会把自己埋进沙泥，到了夜晚才游出来寻找食物。','夜间',0,'https://www.penghu.gov.tw/phmlps/home.jsp?id=82'],
  ['斑节对虾','Penaeus monodon',2,54,'nursery','腹部有醒目的深浅横带。幼虾会在河口、红树林等沿岸水域育肥，成虾游向外海。','夜间',0,'https://www.fao.org/fishery/docs/DOCUMENT/aquaculture/CulturedSpecies/file/zh/zh_gianttigerprawn.htm'],
  ['杂色龙虾','Panulirus versicolor',2,138,'table','白纹触角从石洞中探出，身体却隐在洞内。常见于浅水的岩礁或珊瑚礁。','夜间',7,'https://kmweb.moa.gov.tw/subject/subject.php?id=38535'],
  ['粉珍珠','',0,188,'shine','一颗泛着粉色珠光的珍珠，或许是从一条旧项链上掉下来的。','偶遇'],
  ['黑鲷','Acanthopagrus schlegelii',3,72,'fish','银灰色的体侧有暗色横带。常在河口、堤岸和礁沙混合区寻找贝类与甲壳类。','近岸',0,'https://fishdb.sinica.edu.tw/mobi/species.php?science=Acanthopagrus+schlegelii'],
  ['青星九棘鲈','Cephalopholis miniata',3,161,'grotto','橙红的身体上散布着蓝色小点。这种石斑鱼生活在清澈的礁区，从浅礁到深礁都有踪迹。','礁区',0,'https://fishdb.sinica.edu.tw/taxon/382517-fishdb'],
  ['康德锯鳞鱼','Myripristis kuntee',3,125,'cavern','大眼睛和红色鱼身是它的特征。白天躲在珊瑚礁洞里，夜晚出来捕食小鱼和甲壳类。','夜间',0,'https://fishdb.sinica.edu.tw/taxon/380915-fishdb'],
  ['鎏金螺饰','',0,260,'shine','沙里闪着一点金光。擦去盐粒，螺口内侧还能看见细细的手工錾纹。','偶遇'],
  ['扁玉螺','Glossaulax didyma',1,35,'trail','宽大的足在沙上推开一道沟。繁殖时会把卵和沙粒黏成领圈状的卵带。','退潮',0,'https://bwg.shou.edu.cn/2020/0709/c15626a272755/page.htm','贝类'],
  ['文蛤','Meretrix petechialis',1,27,'shell','壳面光滑，近三角形，花纹变化很多。喜欢河口附近的细沙底。','潮退后',0,'https://www.snhm.org.cn/cpjc/info.htm?eid=514','贝类'],
  ['玉筋鱼','Ammodytes personatus',3,47,'fish','身形细长，腹面银白。鱼群在近岸游动，受惊时能钻进松软的细沙。','浅水',0,'https://www.fishbkw.com/b/770.html','鱼类'],
  ['日本沙鮻','Sillago japonica',3,58,'grass','嘴尖而小，身体银白。常在近岸沙底寻找小型底栖动物。','浅水',0,'https://fishdb.sinica.edu.tw/taxon/382628-fishdb','鱼类'],
  ['中国明对虾','Fenneropenaeus chinensis',2,188,'run','又叫东方对虾。甲壳薄而透亮，生长过程中会在近岸和外海间洄游。','夜间',0,'https://nmt.nmg.gov.cn/yw/pzzy/scpz/202502/t20250227_2673202.html','虾类'],
  ['脉红螺','Rapana venosa',0,57,'whelk','厚实的螺壳带有一圈突起，壳口呈橙色。会捕食牡蛎等双壳类。','蚝床',0,'https://shell.sinica.edu.tw/chinese/shellbase_detail.php?science_no=933','贝类'],
  ['短滨螺','Littorina brevicula',0,28,'ledge','灰褐色的小螺壳顶端尖，生活在潮间带岩石表面，能耐受一段时间的干露。','岩面',0,'https://www.museum.tohoku.ac.jp/exhibition_info/mini/fosss/plate/33-0.html','贝类'],
  ['皱纹盘鲍','Haliotis discus hannai',0,255,'abalone','扁平椭圆的壳边排着一列呼吸孔。宽厚的腹足紧贴岩面，以藻类为食。','夜间',0,'https://www.nmns.edu.tw/collect/catalog/detail/?id=32552','贝类'],
  ['许氏平鲉','Sebastes schlegelii',3,96,'pool','俗称黑鲪。体色暗，背鳍棘发达，常在黄海和渤海沿岸的岩礁间活动。','礁区',5,'https://m.fx361.com/news/2019/0529/17503468.html','鱼类'],
  ['大泷六线鱼','Hexagrammos otakii',3,110,'kelp','体侧有多条侧线，斑驳的花纹近似海藻和岩面，是北方近海岩礁的常客。','藻场',0,'https://www.fx361.com/page/2024/0411/24145156.shtml','鱼类'],
  ['日本蟳','Charybdis japonica',0,82,'rock','甲壳前侧缘有一排锐齿，最后一对步足扁平。常藏在浅海礁石缝隙里。','潮退后',9,'https://kmweb.moa.gov.tw/theme_data.php?id=181&theme=fisheasy','蟹类'],
  ['广东弹涂鱼','Periophthalmus modestus',3,68,'log','两只眼睛高高突起，能靠强壮的胸鳍支起身体，在潮湿的泥滩上跳跃。','白天',0,'https://plk-bizarre.org.hk/zh-CN/bizarre-databases/breed/sea-lives/276','鱼类'],
  ['清白南方招潮蟹','Austruca lactea',0,43,'pencil','体型小，雄蟹的一只螯特别大。浅色大螯挥动时，在潮湿的泥面上格外显眼。','白天退潮',2,'https://t-smart.xmu.edu.cn/info/2101/3854.htm','蟹类'],
  ['望远镜海蜷','Telescopium telescopium',0,50,'mud','深褐色的高塔形螺壳像收拢的望远镜。常在红树林的泥面缓慢爬行。','泥滩',0,'https://shell.sinica.edu.tw/chinese/shellpic_T.php?science_no=411','贝类'],
  ['大弹涂鱼','Boleophthalmus pectinirostris',3,213,'hopper','身体有蓝色小斑点。退潮时在泥滩上摆动头部，刮食表层的微藻。','白天退潮',0,'https://fishdb.sinica.edu.tw/taxon/381727-fishdb','鱼类'],
  ['近江牡蛎','Magallana ariakensis',0,39,'oyster','壳厚而不规则，表层像一片片瓦。常在河口咸淡水交汇处成群固着。','河口',0,'https://www.gbif.org/taxon/C562B','贝类'],
  ['眼斑双锯鱼','Amphiprion ocellaris',3,85,'anemone','常叫公子小丑鱼，橙色身体上有三道白带。遇到危险会钻进宿主海葵的触手之间。','白天',0,'https://fishdb.sinica.edu.tw/taxon/382320-fishdb','鱼类'],
  ['克氏双锯鱼','Amphiprion clarkii',3,128,'anemone','能与多种海葵共生。体色变化大，常见的个体有深色躯干、浅色横带和黄色鳍。','白天',0,'https://fishdb.sinica.edu.tw/taxon/382318-fishdb','鱼类'],
  ['清洁虾','Lysmata amboinensis',2,78,'clean','背部有一道醒目的白线，长触须像细丝。它会替到访的鱼清理体表寄生虫。','清洁站',0,'https://www.nausicaa.fr/en/my-visit/animals/pacific-cleaner-shrimp','虾类'],
  ['美人虾','Stenopus hispidus',2,249,'boxer','红白相间的粗长螯足很醒目。常在礁洞的背光处伸出细长的白色触须。','夜间',0,'https://museum.wa.gov.au/online-collections/names/Stenopus-hispidus/','虾类'],
  ['珊瑚守卫蟹','Trapezia cymodoce',0,94,'branch','藏在分枝珊瑚的枝杈之间，能从宿主身上获得食物，也会用螯驱赶啃食珊瑚的动物。','珊瑚枝间',4,'https://www.nparks.gov.sg/florafaunaweb/fauna/3/9/393','蟹类'],
  ['丝蝴蝶鱼','Chaetodon auriga',3,115,'fan','两组斜纹在人字形的交点相遇。成鱼背鳍后部常拖着一根细长的鳍丝。','白天',0,'https://fishdb.sinica.edu.tw/taxon/381573-fishdb','鱼类'],
  ['裂唇鱼','Labroides dimidiatus',3,103,'station','俗称鱼医生。眼部到尾鳍有一道深色纵带，会在固定的清洁站为别的鱼清除寄生虫。','白天',0,'https://fishdb.sinica.edu.tw/taxon/381992-fishdb','鱼类'],
  ['虎斑宝贝','Cypraea tigris',0,386,'cowrie','卵圆形的壳表面光亮，散布着深褐斑点。白天多藏在礁缝等遮蔽处。','夜间',0,'https://dyw.gzhu.edu.cn/info/1015/1275.htm','贝类'],
  ['蓝绿光鳃鱼','Chromis viridis',3,73,'school','细小的鳞片泛着蓝绿色光泽。常成群游在分枝珊瑚上方，受惊时一起钻进枝间。','白天',0,'https://fishdb.sinica.edu.tw/taxon/382348-fishdb','鱼类'],
  ['红娇凤凰螺','Conomurex luhuanus',0,87,'conch','外壳有褐色花纹，壳口内侧带鲜艳的红橙色。常在珊瑚礁附近的沙砾底活动。','礁沙',0,'https://kmweb.moa.gov.tw/subject/subject.php?id=64008','贝类'],
  ['蓝纹笛鲷','Lutjanus kasmira',3,135,'wreck','亮黄色的体侧贯穿着数道蓝色纵纹。常在礁区结群，捕食小鱼和甲壳类。','礁区',0,'https://fishdb.sinica.edu.tw/taxon/382110-fishdb','鱼类'],
  ['翅蓑鲉','Pterois volitans',3,198,'lion','胸鳍像展开的扇子，体表有红褐色条带。鳍棘有毒，常在礁区伏击猎物。','夜间',17,'https://fishdb.sinica.edu.tw/taxon/382867-fishdb','鱼类'],
  ['豆点裸胸鳝','Gymnothorax favagineus',3,468,'moray','全身覆有蜂窝状深色斑块。身体细长，常从礁洞探出头，张合嘴巴让水流过鳃。','夜间',20,'https://fishdb.sinica.edu.tw/taxon/380754-fishdb','鱼类'],
  ['条斑副绯鲤','Parupeneus barberinus',3,117,'barbel','体侧有长黑带，尾柄有黑点。下颌的一对须能在沙砾中探寻猎物。','沙底',0,'https://fishdb.sinica.edu.tw/taxon/382167-fishdb','鱼类'],
  ['凹吻鲆','Bothus mancus',3,162,'flat','成鱼双眼都在身体左侧。伏在海底时能改变体色，与周围的沙砾融为一体。','沙底',0,'https://fishdb.sinica.edu.tw/taxon/382700-fishdb','鱼类'],
  ['尖吻棘鳞鱼','Sargocentron spiniferum',3,303,'nightwreck','眼睛大，鱼身鲜红，鳃盖前方有长棘。白天躲在礁洞里，夜间外出觅食。','夜间',10,'https://fishdb.sinica.edu.tw/taxon/380937-fishdb','鱼类'],
  ['痕掌沙蟹','Ocypode stimpsoni',0,38,'ghost','眼睛大，甲壳近方形，幼蟹的浅色外衣很像沙粒。常在高潮线以上掘洞，遇到干扰会快速横跑。','沙洞',3,'https://tidal.phhcc.gov.tw/03species/species01_02.asp?id=115&sid=4','蟹类']
].map(([name,latin,tool,price,sign,note,habit,hurt=0,url,group],id)=>({
  id,name,latin,tool,price,sign,note,habit,hurt,url,
  group:group||(!latin?'珍藏':id<3?'贝类':id<8?'蟹类':id<11?'虾类':'鱼类'),
  need:[23,35,39,44,47].includes(id)?3:[6,10,13,20,25,26,30,33,43,46].includes(id)?2:1,
  rarity:0
}))
const rarityNames=['常见','少见','稀有','珍稀','传说']
const tiers=[
  [0,2,5,17,18,22,29,31,32,34,40,48],
  [1,4,7,8,9,12,16,19,21,27,28,36,37,38,41,42,45],
  [3,6,10,13,14,24,25,26,33,43,46],
  [11,20,23,30,35,47],
  [15,39,44]
]
tiers.forEach((ids,tier)=>ids.forEach(id=>species[id].rarity=tier))
// One guaranteed sighting per matching tide, reserved even before a gear upgrade.
// These are game windows, not statements about wild population rarity.
const windows={20:21,23:18,30:15,35:21,39:3,44:0,47:18}
const sites=[
  ['月牙湾','山东 · 青岛','沙滩','步行',0,0,[0,1,8,16,17,18,19,20,48,3],'挖双孔、循沙痕找螺，浅草里有鱼虾。'],
  ['黑石屿','山东 · 烟台','礁石','沿海巴士',15,0,[2,4,12,21,22,23,24,25,26,11],'看藤壶旁的小螺，沿潮池和海带丛找鱼。'],
  ['白鹭滩','广西 · 北海','红树林','渡船',32,0,[5,6,9,27,28,29,30,31,3,11],'追弹涂鱼，找挥螯的招潮蟹，夜探盘根。'],
  ['星砂礁','海南 · 三亚','珊瑚礁','快艇',55,1,[10,13,32,33,34,35,36,37,38,39,40,41,11,15],'浅潜 8 米，桌珊瑚下有龙虾，海葵里藏着小丑鱼。'],
  ['蓝鲸湾','南海 · 外海','深水','潜水船',85,2,[7,14,42,43,44,45,46,47,11,15],'深潜 25 米，搜索沉船、鳝洞与沙底伪装。']
].map(([name,region,type,boat,fare,dive,ids,hint],id)=>({id,name,region,type,boat,fare,dive,ids,hint}))
const tools=[
  ['手套',[0,105,235],'采贝捉蟹，Ⅲ 级可发现虎斑宝贝'],
  ['沙铲',[0,80,175],'挖掘双孔和细长的沙缝'],
  ['抄网',[0,125,265],'Ⅱ 级可捕龙虾，Ⅲ 级可发现美人虾'],
  ['鱼叉',[95,180,320],'Ⅱ 级捕石斑，Ⅲ 级可发现豆点裸胸鳝'],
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
// One habitat per coastal site. null = not purchased, [] = owned and empty.
const aquariums=[
  ['沙滩缸',0],['礁石潮池缸',90],['热带红树林缸',150],['珊瑚礁缸',240],['深海缸',360]
].map(([name,price],id)=>({name,price,id}))
const tankLimit=6
const fitsTank=(tank,id)=>Number.isInteger(id)&&!!species[id]?.latin&&sites[tank].ids.includes(id)
function buyTank(s,tank){
  const a=aquariums[tank]
  if(!a||s.tanks[tank]!==null||s.gold<a.price)return false
  s.gold-=a.price
  s.tanks[tank]=[]
  return true
}
function stockTank(s,tank,id){
  const residents=s.tanks[tank]
  if(!residents||residents.length>=tankLimit||!fitsTank(tank,id)||!s.bag[id])return false
  s.bag[id]--
  residents.push(id)
  return true
}
function retrieveTank(s,tank,id){
  const residents=s.tanks[tank],slot=residents?.indexOf(id)??-1
  if(slot<0||free(s)<=0)return false
  s.bag[id]++
  residents.splice(slot,1)
  return true
}
function fresh(){
  const zero=()=>Array(species.length).fill(0)
  return {version:4,tanks:aquariums.map(a=>a.price?null:[]),seed:Math.floor(Math.random()*4294967296),time:420,energy:100,gold:120,lv:[1,1,1,0,1,0,1],bag:zero(),found:zero(),show:zero(),site:0,tool:1,
    visits:[0],patches:{},trap:null,night:0,sales:0,caged:0,sound:true}
}
function restore(data){
  const state=fresh()
  if(!Array.isArray(data?.bag))return state
  const saved={...state,...data,version:state.version}
  for(const field of ['bag','show','found']){
    saved[field]=state[field].map((_,i)=>data[field]?.[i]||0)
  }
  saved.tanks=state.tanks.map((initial,tank)=>{
    const list=data.tanks?.[tank]
    return Array.isArray(list)?list.filter(id=>fitsTank(tank,id)).slice(0,tankLimit):initial
  })
  // Version 3 already uses scrolling maps. Preserve its patches and trap location.
  if(!(data.version>=3)){
    saved.patches={}
    if(saved.trap)Object.assign(saved.trap,{x:44,y:51})
  }
  return saved
}
const medals=[
  ['初次赶海','收获第一件物品',s=>count(s.found)],
  ['潮汐猎手','从地笼收获虾蟹',s=>s.caged],
  ['星光下的海','在夜里收获 5 件物品',s=>s.night>=5],
  ['四海为家','走遍全部 5 处海域',s=>s.visits.length===5],
  ['小小博物馆','陈列 5 种不同的标本或珍藏',s=>s.show.filter(Boolean).length>=5],
  ['渔市常客','累计卖出 1,000 金币',s=>s.sales>=1000],
  ['寻宝专家','找到 3 种珍藏',s=>[3,11,15].every(id=>s.found[id])],
  ['珊瑚花园','找到星砂礁的全部 12 种生物',s=>sites[3].ids.every(i=>!species[i].latin||s.found[i])],
  ['追潮人','收获一种限定时段的生物',s=>Object.keys(windows).some(i=>s.found[i])],
  ['暗夜双星','记录虎斑宝贝和豆点裸胸鳝',s=>s.found[39]&&s.found[44]],
  ['海洋博物学家','记录全部 46 种生物',s=>species.every(a=>!a.latin||s.found[a.id])],
  ['海边饲养员','在五种水族箱里各放养至少一只生物',s=>s.tanks.every(t=>t?.length)]
]
function inWindow(s,id){
  return windows[id]==null||Math.floor(s.time%1440/180)*3===windows[id]
}
function visible(s,p){
  const a=species[p.id]
  return p.id!=null&&!p.gone&&!wet(s,p)&&inWindow(s,a.id)&&
    (windows[a.id]==null||s.lv[a.tool]>=a.need&&s.lv[5]>=sites[s.site].dive)
}
function windowLabel(id){
  const m=windows[id]*60
  return clock(m)+'–'+clock(m+180)+' · '+stages[phase(m)]
}
function weight(id,night){
  const a=species[id]
  const base=[6,4,1.7,1,.4][a.rarity]
  if(a.habit.startsWith('白天'))return night?0:base
  if(a.habit==='夜间')return base*(night?2:.28)
  return base
}
function roll(ids,night){
  const weights=ids.map(id=>weight(id,night))
  let r=Math.random()*count(weights)
  return ids.find((id,i)=>(r-=weights[i])<0)??ids[0]
}
function shuffle(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
}
// The same stretch of coast survives the tide. Its residents are sampled separately.
function randomStream(seed){
  return ()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
}
function landscapeSeed(s){
  return (s.seed^Math.imul(day(s.time),1597334677)^Math.imul(s.site+1,3812015801))>>>0
}
// Substrates are ordered from open water towards the back of the beach.
// Multiple species can use a bed, and most beds don't have a resident.
const substrates={
  ripple:[18,8,12],grass:[19,20],hole:[0],slit:[1],trail:[16],shell:[17],ghost:[48],
  kelp:[25,23],pool:[24],rock:[4,26],ledge:[22],mussel:[2],whelk:[21],
  roots:[6,9],log:[27],pencil:[28,30,29],crab:[5],oyster:[31],
  table:[10,39],anemone:[32,33],branch:[36,40],fan:[37,38,43],clean:[34],
  grotto:[13,35,14,44],conch:[41],wreck:[42,47],flat:[46,7],barbel:[45],shine:[3,11,15]
}
const shores=[
  ['ripple ripple grass grass','hole slit trail ghost shell hole slit ghost trail hole shell ghost shine'],
  ['ripple pool kelp pool','rock rock rock ledge rock mussel whelk rock rock kelp ledge rock rock whelk mussel rock rock shine'],
  ['roots roots log roots','pencil pencil crab oyster roots pencil crab log oyster pencil roots pencil crab shine'],
  ['', 'table table anemone branch branch fan fan grotto grotto clean clean conch conch anemone table branch grotto fan anemone shine'],
  ['', 'wreck grotto fan barbel flat grotto flat fan wreck barbel grotto flat fan flat barbel grotto flat shine']
]
const landing=site=>site===0?{x:43,y:44}:{x:49,y:55}
const dailyLayouts=new Map()
// Five banks share one continuous world. The middle bank straddles the
// landing, two follow the shore, the others extend offshore and inland.
function coastLayout(s){
  const seed=landscapeSeed(s),n=s.site,under=n>=3
  const cached=dailyLayouts.get(n)
  if(cached?.seed===seed)return cached.rows.map(p=>({...p}))
  const rand=randomStream(seed),rows=[]
  const [water,land]=shores[n]
  const banks=[n===0?[43,46]:[49,53],[20,73],[78,29],[24,26],[76,75]]
  for(const [zone,[cx,cy]] of banks.entries()){
    let channel=water?water.split(' '):[],back=land.split(' ')
    if(!under&&zone===3){
      channel=Array.from({length:11},(_,i)=>channel[i%channel.length])
      back=['shine']
    }
    if(!under&&zone===4)channel=[]
    const features=channel.concat(back)
    const spine=rand()*Math.PI*2
    const centres=Array.from({length:4},(_,j)=>{
      const theta=spine+j*Math.PI*.5
      return [cx+11*Math.cos(theta),cy+10*Math.sin(theta)]
    })
    for(const [i,bed] of features.entries()){
      const coastWater=i<channel.length
      let best=-Infinity,point
      for(let k=0;k<60;k++){
        let x=cx+(rand()-.5)*31,y=cy+(rand()-.5)*30
        // Keep the first dig in easy reach, including short landscape phones.
        if(n===0&&!zone&&i===4){x=48+rand()*.8;y=44+rand()*.9}
        if(coastWater&&n<2){
          // Both desktop and portrait artwork must have water at this point.
          // Reserve room for a startled fish to dart sideways along the shore.
          const line=n===0?(bed==='ripple'?52:55):64
          if(y+.78*x>line){
            y=Math.max(13+rand()*3,line-.78*x-rand()*7)
            x=Math.min(x,(line-y)/.78-rand()*11)
          }
        }
        if(x<7||x>93||y<12||y>85)continue
        const height=y+.76*x
        const wrong=under||coastWater?0:Math.max(0,73-height)
        let d2=400
        for(const a of rows){
          const dx=x-a.x,dy=y-a.y
          const dd=dx*dx+dy*dy
          if(dd<d2)d2=dd
        }
        const d=Math.sqrt(d2)
        const cluster=Math.min(...centres.map(([u,v])=>Math.hypot(x-u,y-v)))
        const gap=under||n===1?4.6:5.2
        const centre=Math.hypot(x-banks[0][0],y-banks[0][1])
        let score=-Math.max(0,3.9-d)*80-Math.max(0,gap-d)*6-.5*cluster-wrong*1.5
        score-=Math.max(0,5.6-centre)*15
        if(['crab','ghost'].includes(bed))score-=Math.max(0,94-height)
        if(n===1&&bed==='rock')score-=Math.abs(height-90)*.4
        if(n===0&&!zone&&i!==4)score-=Math.max(0,4.2-Math.hypot(x-48.5,y-44.5))*15
        if(score>best){best=score;point={x,y,height}}
      }
      const {x,y,height}=point
      const band=under||coastWater||height>=111?0:height>98?1:2
      rows.push({x,y,zone,bed,band,variant:Math.floor(rand()*65536),sign:bed,id:null,opened:false,gone:false})
    }
  }
  dailyLayouts.set(n,{seed,rows})
  return rows.map(p=>({...p}))
}
function populate(s){
  const map=coastLayout(s),site=sites[s.site],night=dark(s.time)
  const special=site.ids.find(i=>windows[i]!=null&&inWindow(s,i))
  function occupy(p,id){
    p.id=id;p.sign=species[id].sign
    if(id===8&&!night)p.sign='sand'
    if(night&&[32,33,40].includes(id))p.sign=id===40?'roost':'tentacles'
  }
  if(special!=null){
    const options=map.filter(p=>substrates[p.bed].includes(special)&&!wet(s,p))
    occupy(shuffle(options)[0],special)
  }
  for(let zone=0;zone<5;zone++){
    const rows=map.filter(p=>p.zone===zone)
    function settle(id){
      const options=rows.filter(p=>p.id==null&&substrates[p.bed].includes(id))
      if(!options.length)return
      const dry=options.filter(p=>!wet(s,p))
      occupy(shuffle(dry.length?dry:options)[0],id)
    }
    if(!zone&&s.site===0&&s.time<540)occupy(rows[4],0)
    const anchors=[[8,48,1,16,17],[4,22,21,2,12],[9,29,31,night?6:5],[10,32,34,41,36],[7,42,45]][s.site]
    for(const i of anchors)if(!zone||Math.random()<.78)settle(i)
    const options=site.ids.filter(i=>species[i].latin&&windows[i]==null&&weight(i,night)&&!rows.some(p=>p.id===i))
    for(const id of shuffle(options)){
      const a=species[id]
      if(Math.random()<(a.rarity<2?(zone?.73:1):night&&a.habit==='夜间'?.86:.47))settle(id)
    }
    if(s.site===0){settle(0);settle(48)}
    if(s.site===1&&Math.random()<.5)settle(4)
    if(s.site===2){settle(night?6:5);settle(9)}
    if(s.site===3&&night)settle(40)
    if(s.site===4){settle(7);settle(14)}
    if(zone===3&&s.site<3)for(const id of [[8,19,18,8],[12,24,25,12],[9,6,9]][s.site])settle(id)
    const treasures=site.ids.filter(i=>!species[i].latin)
    if(!zone&&!count(s.found)||Math.random()<.16)settle(roll(treasures,night))
  }
  return map
}
function searchable(s,p){
  return !wet(s,p)&&p.bed!=='shine'&&p.bed!=='ripple'&&!p.gone
}
function inspectEmpty(s,p){
  if(!patch(s).includes(p)||visible(s,p)||!searchable(s,p)||p.checked)return false
  p.checked=true
  advance(s,2)
  return true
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
  return Math.min(98,Math.round(91-Math.min(66,a.price*.30)+(s.lv[a.tool]-1)*13+(dark(s.time)&&a.habit==='夜间'?6:0)))
}
function attempt(s,p,skill=0){
  if(p.id==null)return
  const a=species[p.id], odds=chance(s,a)
  if(!patch(s).includes(p)||!visible(s,p)||!sites[s.site].ids.includes(p.id)||s.lv[5]<sites[s.site].dive||free(s)<1||s.energy<cost(s)||!odds||s.tool!==a.tool)return
  if(p.sign==='rock'&&!p.opened){
    p.opened=true
    return {reveal:true}
  }
  const won=Math.random()*100<Math.min(100,odds+skill)
  const damage=a.hurt&&Math.random()<(won?.16:.6)?Math.ceil(a.hurt/s.lv[0]):0
  p.gone=true
  s.energy=Math.max(0,s.energy-cost(s)-damage)
  if(won)keep(s,p.id)
  advance(s,15)
  return {won,damage}
}
function drop(s,x=49,y=55){
  if(s.trap||s.energy<3)return false
  const pool=sites[s.site].ids.filter(i=>['虾类','蟹类'].includes(species[i].group)&&![5,28,36,48].includes(i)&&windows[i]==null&&species[i].need<=s.lv[4])
  if(!pool.length)return false
  s.trap={site:s.site,x,y,ready:s.time+120,loot:Array.from({length:s.lv[4]+1},()=>roll(pool,dark(s.time+60)))}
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
