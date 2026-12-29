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
  ['痕掌沙蟹','Ocypode stimpsoni',0,38,'ghost','眼睛大，甲壳近方形，幼蟹的浅色外衣很像沙粒。常在高潮线以上掘洞，遇到干扰会快速横跑。','沙洞',3,'https://tidal.phhcc.gov.tw/03species/species01_02.asp?id=115&sid=4','蟹类'],
  ['海带鲈','Paralabrax clathratus',3,118,'canopy','背侧带着浅色方斑，常在巨藻和岩礁之间追逐小鱼。','藻林',0,'https://www.aquariumofpacific.org/reportcard/info/kelp_bass','鱼类'],
  ['加州羊头鱼','Semicossyphus pulcher',3,245,'reefjaw','成年雄鱼有醒目的黑头、红腰和白下巴，能用强壮的牙齿咬碎硬壳猎物。','白天',0,'https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/california-sheephead','鱼类'],
  ['海带平鲉','Sebastes atrovirens',3,106,'leaf','斑驳的褐色和巨藻很相近，在藻林中捕食小鱼和甲壳类。','藻林',5,'https://marinespecies.wildlife.ca.gov/kelp-rockfish/false/','鱼类'],
  ['黑黄平鲉','Sebastes chrysomelas',3,158,'goldrock','深色身体散布黄斑，常藏在近岸岩石的孔洞和缝隙里。','岩缝',6,'https://marinespecies.wildlife.ca.gov/black-and-yellow-rockfish/false/','鱼类'],
  ['大头杜父鱼','Scorpaenichthys marmoratus',3,174,'camouflage','头宽，体表带大理石般的花斑。常静伏在海底，颜色和周围礁石融在一起。','岩底',0,'https://marinespecies.wildlife.ca.gov/cabezon/false/','鱼类'],
  ['北方海带蟹','Pugettia producta',0,86,'tangle','甲壳前窄后宽，细长的步足能攀住海藻，常隐在叶片之间。','藻林',4,'https://www.montereybayaquarium.org/globalassets/mba/pdf/education/activities/habitat-posters/aquarium-kelp-forest-habitat-poster-activity.pdf#page=2','蟹类'],
  ['加州刺龙虾','Panulirus interruptus',2,280,'redspine','红褐色外壳上布满棘刺，没有一对大螯，白天常躲进岩洞。','夜间',12,'https://www.nps.gov/places/california-spiny-lobster.htm','虾类'],
  ['红鲍','Haliotis rufescens',0,425,'redshell','厚壳外面呈砖红色，沿边有一排小孔。用宽大的腹足紧贴岩面，取食海藻。','岩面',0,'https://www.montereybayaquarium.org/globalassets/mba/pdf/education/activities/critter-cards/aquarium-crittercards-all.pdf#page=15','贝类'],
  ['黄高鳍刺尾鱼','Zebrasoma flavescens',3,104,'goldfin','通体柠檬黄，侧扁的身体能穿过珊瑚间隙，常在礁面啃食藻类。','白天',0,'https://www.waikikiaquarium.org/experience/animal-guide/fishes/surgeonfishes/yellow-tang/','鱼类'],
  ['月斑蝴蝶鱼','Chaetodon lunula',3,142,'maskfish','眼周像蒙着黑色面罩，后方有白色条带，常在夜里寻找底栖小动物。','夜间',0,'https://www.waikikiaquarium.org/experience/animal-guide/fishes/butterflyfishes/raccoon-butterflyfish/','鱼类'],
  ['矩斑锉鳞鲀','Rhinecanthus rectangulus',3,189,'wedge','身侧有醒目的楔形斑，嘴小却有力，常在浅礁搜寻甲壳类。','礁坪',6,'https://www.waikikiaquarium.org/experience/animal-guide/fishes/triggerfishes/reef-riggerfish/','鱼类'],
  ['夏威夷裂唇鱼','Labroides phthirophagus',3,215,'hula','前黄后紫，身侧有深色纵带。它会在固定的清洁站为其他鱼清除寄生虫。','白天',0,'https://www.waikikiaquarium.org/experience/animal-guide/fishes/wrasses/hawaiian-cleaner-wrasse/','鱼类'],
  ['长吻镊口鱼','Forcipiger longirostris',3,209,'longnose','吻部特别细长，可以探到狭窄的珊瑚缝里吸取小型猎物。','珊瑚枝间',0,'https://www.waikikiaquarium.org/experience/animal-guide/fishes/butterflyfishes/longnose-butterflyfish/','鱼类'],
  ['夏威夷刺龙虾','Panulirus marginatus',2,310,'lava','常藏在礁石突沿下或洞里，两根长长的触角会先露出来。','夜间',12,'https://www.waikikiaquarium.org/experience/animal-guide/invertebrates/crustaceans/hawaiian-spiny-lobster/','虾类'],
  ['油彩蜡膜虾','Hymenocera picta',2,448,'petals','白色身体布满彩色斑块，螯足扁宽如花瓣，专门捕食海星。','礁洞',0,'https://www.waikikiaquarium.org/experience/animal-guide/invertebrates/crustaceans/harlequin-shrimp/','虾类'],
  ['蛇头宝螺','Monetaria caputserpentis',0,108,'porcelain','深色壳背有细小的浅色斑点，常躲在浪区浅礁的石下和裂缝里。','石下',0,'https://www.waikikiaquarium.org/experience/animal-guide/invertebrates/molluscs/snakehead-cowry/','贝类']
].map(([name,latin,tool,price,sign,note,habit,hurt=0,url,group],id)=>({
  id,name,latin,tool,price,sign,note,habit,hurt,url,
  group:group||(!latin?'珍藏':id<3?'贝类':id<8?'蟹类':id<11?'虾类':'鱼类'),
  need:[23,35,39,44,47,56,63].includes(id)?3:[6,10,13,20,25,26,30,33,43,46,50,52,53,55,59,60,61,62].includes(id)?2:1,
  rarity:0
}))
const rarityNames=['常见','少见','稀有','珍稀','传说']
const tiers=[
  [0,2,5,17,18,22,29,31,32,34,40,48,49,51,54,57,64],
  [1,4,7,8,9,12,16,19,21,27,28,36,37,38,41,42,45,52,58],
  [3,6,10,13,14,24,25,26,33,43,46,53,59,60,61],
  [11,20,23,30,35,47,50,55,62],
  [15,39,44,56,63]
]
tiers.forEach((ids,tier)=>ids.forEach(id=>species[id].rarity=tier))
// One guaranteed sighting per matching tide, reserved even before a gear upgrade.
// These are game windows, not statements about wild population rarity.
const windows={20:21,23:18,30:15,35:21,39:3,44:0,47:18,56:9,63:15}
const sites=[
  ['月牙湾','山东 · 青岛','沙滩','步行',0,0,[0,1,8,16,17,18,19,20,48,3],'挖双孔、循沙痕找螺，浅草里有鱼虾。'],
  ['黑石屿','山东 · 烟台','礁石','沿海巴士',15,0,[2,4,12,21,22,23,24,25,26,11],'看藤壶旁的小螺，沿潮池和海带丛找鱼。'],
  ['白鹭滩','广西 · 北海','红树林','渡船',32,0,[5,6,9,27,28,29,30,31,3,11],'追弹涂鱼，找挥螯的招潮蟹，夜探盘根。'],
  ['星砂礁','海南 · 三亚','珊瑚礁','快艇',55,1,[10,13,32,33,34,35,36,37,38,39,40,41,11,15],'浅潜 8 米，桌珊瑚下有龙虾，海葵里藏着小丑鱼。'],
  ['蓝鲸湾','南海 · 外海','深水','潜水船',85,2,[7,14,42,43,44,45,46,47,11,15],'深潜 25 米，搜索沉船、鳝洞与沙底伪装。'],
  ['巨藻湾','美国 · 加利福尼亚','海带林','远洋科考船',110,1,[49,50,51,52,53,54,55,56,11],'穿过巨藻林，观察岩檐下的触角和叶间的蟹脚。'],
  ['熔岩角','美国 · 夏威夷','火山礁','海岛航班',145,2,[57,58,59,60,61,62,63,64,15],'沿玄武岩缝找宝螺，留意清洁站和珊瑚深处的斑点。']
].map(([name,region,type,boat,fare,dive,ids,hint],id)=>({id,name,region,type,boat,fare,dive,ids,hint}))
const tools=[
  ['手套',[0,105,235],'采贝捉蟹，Ⅲ 级可发现虎斑宝贝'],
  ['沙铲',[0,80,175],'挖掘双孔和细长的沙缝'],
  ['抄网',[0,125,265],'Ⅱ 级可捕龙虾，Ⅲ 级可发现美人虾'],
  ['鱼叉',[95,180,320],'Ⅱ 级捕石斑，Ⅲ 级可发现豆点裸胸鳝'],
  ['地笼',[0,155,310],'放置 2 小时后收虾蟹，每级多 1 格'],
  ['潜具',[210,395,500],'浅潜氧气 180 / 240 / 300 分钟。Ⅱ 级解锁深潜，深水少 45 分钟。Ⅲ 级节省体力'],
  ['背包',[0,145,315],'容量依次为 12、20、30 格']
].map(([name,cost,desc],id)=>({id,name,cost,desc}))
const rank=['未购入','Ⅰ','Ⅱ','Ⅲ']
const stages=['低潮','涨潮','高潮','退潮']
const clock=m=>[Math.floor(m/60)%24,m%60].map(n=>String(n).padStart(2,'0')).join(':')
const day=m=>1+Math.floor(m/1440)
const phase=m=>Math.floor((m+360)/180)%4
const dark=m=>m%1440>=1080||m%1440<360
const lampPrices=[60,240,650]
const lampCoverage=[0,.30,.45,.60]
const lampNight=m=>Math.floor((m+360)/1440)
function darkness(time){
  const m=time%1440
  return m>=1050?Math.min(1,(m-1050)/150):Math.max(0,Math.min(1,(360-m)/90))
}
function buyLamp(s){
  const cost=lampPrices[s.lamp]
  if(cost==null||s.gold<cost)return false
  s.gold-=cost
  s.lamp++
  return true
}
function setLamp(s,on){
  if(!s.lamp)return
  s.lampOn=on
  if(dark(s.time)){
    s.lampPrompt=lampNight(s.time)
    if(on)storyEvent(s,'headlamp')
  }
}
const count=items=>items.reduce((a,b)=>a+b,0)
const cap=s=>[0,12,20,30][s.lv[6]]
const free=s=>cap(s)-count(s.bag)
const cacheKey='tidal-journal-1'
// One habitat per coastal site. null = not purchased, [] = owned and empty.
const aquariums=[
  ['沙滩缸',0],['礁石潮池缸',90],['热带红树林缸',150],['珊瑚礁缸',240],['深海缸',360],['海带林缸',390],['火山礁缸',450]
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
function stockTank(s,tank,id,serial){
  const residents=s.tanks[tank]
  if(!residents||residents.length>=tankLimit||!fitsTank(tank,id)||!s.bag[id])return false
  const item=removeCatch(s,id,serial??bagRecords(s,id)[0]?.serial)
  if(item===false)return false
  const notes=s.tankNotes[tank]
  notes.length=residents.length
  notes.push(item)
  residents.push(id)
  return true
}
function retrieveTank(s,tank,id,position){
  const residents=s.tanks[tank],slot=position??residents?.indexOf(id)??-1
  if(slot<0||residents?.[slot]!==id||free(s)<=0)return false
  const [item]=s.tankNotes[tank].splice(slot,1)
  if(item)s.individuals.push(item)
  s.bag[id]++
  residents.splice(slot,1)
  return true
}
// Food is packed separately from catches. Only the worn keepsake applies.
const meals=[
  ['花蛤汤面',24,16],['炭烤鱼串',30,20],['鲜虾蒸饺',36,24],['菠萝炒饭',40,26],
  ['渔家浓汤',48,30],['面包蛤蜊汤',54,34],['蒜香虾饭',60,38],
  ['香煎海鱼',55],['盐焗鲜虾',50],['海鲜炖锅',100]
].map(([name,energy,price],id)=>({name,energy,price,id}))
const souvenirs=['贝壳风铃','灯塔模型','帆船木雕','珊瑚摆件','瓶中船','海獭陶偶','海岛小吉他']
const charms=[
  ['寻迹镜',80,'有生物或珍藏的地方会闪金光'],
  ['贝纹盾',130,'免受生物攻击造成的额外伤害'],
  ['静步羽',180,'生物不会受惊逃跑，翻石后也会停留'],
  ['轻羽靴',240,'捕捉和投笼的体力消耗减半'],
  ['领航罗盘',310,'捕获率提高 15 个百分点，仍需合适工具'],
  ['潮汐计时器',275,'新投放的地笼只需等 1 小时'],
  ['流光珠',325,'出售收获的单价提高 20%，向下取整']
].map(([name,price,note],id)=>({name,price,note,id}))
const wearing=(s,id)=>s.worn===id&&s.charms[id]
const souvenirPrice=i=>[680,980,1380,1980,2680,3280,3980][i]
function localBuy(s,type,i){
  if(i!==s.site||!sites[i])return false
  const price=type==='meal'?meals[i].price:type==='souvenir'?souvenirPrice(i):type==='charm'?charms[i].price:null
  if(price==null||s.gold<price)return false
  if(type==='meal')s.food[i]++
  else{
    const owned=type==='souvenir'?s.souvenirs:s.charms
    if(owned[i])return false
    owned[i]=true
  }
  s.gold-=price
  return true
}
function wear(s,i){
  if(!s.charms[i])return false
  s.worn=s.worn===i?null:i
  return true
}
function eat(s,i){
  if(!s.food[i]||!meals[i]||s.energy>=100)return 0
  const gain=Math.min(100-s.energy,meals[i].energy)
  s.food[i]--;s.energy+=gain
  return gain
}
function cook(s,fish,shrimp){
  const hasFish=fish!==null,hasShrimp=shrimp!==null
  if(!hasFish&&!hasShrimp)return false
  if(hasFish&&(!expendable(s,fish)||species[fish]?.group!=='鱼类'))return false
  if(hasShrimp&&(!expendable(s,shrimp)||species[shrimp]?.group!=='虾类'))return false
  const dish=hasFish?(hasShrimp?9:7):8
  if(hasFish)removeCatch(s,fish)
  if(hasShrimp)removeCatch(s,shrimp)
  s.food[dish]++
  if(dish===9)storyEvent(s,'stew')
  return dish
}
function canDonate(s,id){
  return !!species[id]?.latin&&s.found[id]>0&&!s.donations[id]&&expendable(s,id)>=1
}
const giftGoal=180
function grantTideGift(s){
  if(s.tideGift||count(s.donations)<giftGoal)return false
  s.tideGift=true
  s.energy=100
  return true
}
function registerExhibit(s,id,serial){
  s.gifts[id]=removeCatch(s,id,serial)
  s.donations[id]=1
  grantTideGift(s)
}
function donate(s,id){
  if(!canDonate(s,id))return false
  registerExhibit(s,id)
  storyEvent(s,'register',id)
  return true
}
// Coordinates are top left corners in percent of the room, independent of screen size.
const roomItems={
  forestPrint:['白鹭滩挂画',38,13,21,14],
  desk:['日记桌',18,48,13,20],
  television:['电视',56,48,11,20],calendar:['日历',83,11,8,16],
  jukebox:['音乐盒',34.5,48,10,19],
  cabinet:['标本柜',17.2,13.5,20.6,31.4],kitchen:['厨房',43,29,14,18],
  rack:['工具架',63.5,13.6,19.5,31.4],bed:['床',83.5,25,16.4,24],
  ...Object.fromEntries([5,2,1,0,3,4,6].map((id,j)=>['tank:'+id,[aquariums[id].name,1.5+j*14,70,13,27]]))
}
function defaultLayout(){
  return Object.fromEntries(Object.entries(roomItems).map(([key,[,x,y]])=>[key,key==='forestPrint'?null:[x,y]]))
}
function roomPosition(key,x,y){
  const [,,,w,h]=roomItems[key]
  return [Math.max(0,Math.min(100-w,x)),Math.max(11,Math.min(100-h,y))]
}
function restAtHome(s){
  if(!s.layout.bed)return false
  const now=s.time%1440
  advanceClock(s,(now<420?0:1440)-now+420)
  s.air=airSupply(s)
  s.energy=100
  return true
}
function fresh(){
  const zero=()=>Array(species.length).fill(0)
  const state={version:10,mode:"free",story:null,lamp:0,lampOn:false,lampPrompt:-1,premiumSales:{},bulletins:[],plans:[],diaryClues:[],serial:0,individuals:[],records:{},tankNotes:sites.map(()=>[]),mounts:{},gifts:{},
    today:null,reports:[],lastReport:null,song:null,air:null,donations:zero(),tideGift:false,layout:defaultLayout(),food:meals.map(()=>0),souvenirs:sites.map(()=>false),charms:sites.map(()=>false),worn:null,
    tanks:aquariums.map(a=>a.price?null:[]),seed:Math.floor(Math.random()*4294967296),time:420,energy:100,gold:120,lv:[1,1,1,0,1,0,1],bag:zero(),found:zero(),show:zero(),site:0,tool:1,
    visits:[0],patches:{},trap:null,night:0,sales:0,caged:0,sound:true,music:true,ambience:true}
  state.today=blankDay(state)
  return state
}
function restore(data){
  const state=fresh()
  if(!Array.isArray(data?.bag))return state
  const saved={...state,...data,version:state.version}
  saved.premiumSales=Object.fromEntries(localTreasures.filter(a=>a.bid&&data.premiumSales?.[a.id]===true).map(a=>[a.id,true]))
  saved.lamp=[1,2,3].includes(data.lamp)?data.lamp:0
  saved.lampOn=saved.lamp>0&&data.lampOn===true
  for(const field of ['bag','show','found']){
    saved[field]=state[field].map((_,i)=>data[field]?.[i]||0)
  }
  for(const key of ['souvenirs','charms'])saved[key]=sites.map((_,i)=>data[key]?.[i]===true)
  saved.food=meals.map((_,i)=>Number.isSafeInteger(data.food?.[i])&&data.food[i]>0?data.food[i]:0)
  if(!Number.isInteger(saved.worn)||!saved.charms[saved.worn])saved.worn=null
  saved.tanks=state.tanks.map((initial,tank)=>{
    const list=data.tanks?.[tank]
    return Array.isArray(list)?list.filter(id=>fitsTank(tank,id)).slice(0,tankLimit):initial
  })
  saved.donations=species.map(a=>a.latin&&saved.found[a.id]>0&&data.donations?.[a.id]===1?1:0)
  saved.tideGift=data.tideGift===true&&count(saved.donations)>=giftGoal
  grantTideGift(saved)
  const full=airSupply(saved)
  saved.air=full?(Number.isFinite(data.air)?Math.min(full,Math.max(0,data.air)):full):null
  saved.layout=defaultLayout()
  for(const key of Object.keys(saved.layout)){
    const pos=data.layout?.[key]
    if(pos===null)saved.layout[key]=null
    else if(Array.isArray(pos)&&pos.length===2&&pos.every(Number.isFinite))saved.layout[key]=roomPosition(key,...pos)
  }
  // Version 3 already uses scrolling maps. Preserve its patches and trap location.
  if(!(data.version>=3)){
    saved.patches={}
    if(saved.trap)Object.assign(saved.trap,{x:44,y:51})
  }
  if(!(data.version>=7)){
    // Keep every catch and searched bed, but move old locations off the new trees.
    if(saved.patches[2]){
      const freshRows=coastLayout({...saved,site:2})
      saved.patches={...saved.patches,2:saved.patches[2].map((p,i)=>{
        const {x,y,band}=freshRows[i]||p
        return {...p,x,y,band}
      })}
    }
    if(saved.site===2&&saved.position)saved.position={...saved.position,x:marshX(saved.position.x,saved.position.y)}
    if(saved.trap?.site===2)saved.trap={...saved.trap,x:marshX(saved.trap.x,saved.trap.y)}
  }
  if(!data.today)saved.today=null
  restorePlanner(saved,data)
  restoreJournal(saved)
  restoreStory(saved)
  return saved
}
const medals=[
  ['初次赶海','收获第一件物品',s=>count(s.found)],
  ['潮汐猎手','从地笼收获虾蟹',s=>s.caged],
  ['星光下的海','在夜里收获 5 件物品',s=>s.night>=5],
  ['四海为家','到访 5 处海域',s=>s.visits.length>=5],
  ['小小博物馆','陈列 5 种不同的标本或珍藏',s=>s.show.filter(Boolean).length>=5],
  ['渔市常客','累计卖出 1,000 金币',s=>s.sales>=1000],
  ['寻宝专家','找到海玻璃、粉珍珠和鎏金螺饰',s=>[3,11,15].every(id=>s.found[id])],
  ['珊瑚花园','找到星砂礁的 12 种生物',s=>sites[3].ids.filter(i=>species[i].latin&&s.found[i]).length>=12],
  ['追潮人','收获一种限定时段的生物',s=>Object.keys(windows).some(i=>s.found[i])],
  ['暗夜双星','记录虎斑宝贝和豆点裸胸鳝',s=>s.found[39]&&s.found[44]],
  ['海洋博物学家','记录 46 种生物',s=>species.filter(a=>a.latin&&s.found[a.id]).length>=46],
  ['海边饲养员','在五种水族箱里各放养至少一只生物',s=>s.tanks.filter(t=>t?.length).length>=5],
  ['七海足迹','到访全部 7 处海域',s=>s.visits.length===sites.length],
  ['环球收藏家','集齐 7 件地方纪念品',s=>s.souvenirs.every(Boolean)],
  ['远洋图鉴','记录 62 种生物',s=>marineLife.filter(a=>s.found[a.id]).length>=62],
  ['开馆纪念','向海洋博物馆捐赠第一个品种',s=>count(s.donations)>0],
  ['七海之友','每个展厅都有捐赠记录',s=>sites.every(site=>site.ids.some(id=>s.donations[id]))],
  ['海洋馆长','集齐海洋博物馆首期 186 种生物',s=>firstEdition.every(a=>s.donations[a.id])]
]
function inWindow(s,id){
  return meetsWeather(s,id)&&(windows[id]==null||Math.floor(s.time%1440/180)*3===windows[id])
}
function visible(s,p){
  const a=species[p.id]
  return p.id!=null&&!p.gone&&!wet(s,p)&&inWindow(s,a.id)&&
    (windows[a.id]==null&&!a.condition||s.lv[a.tool]>=a.need&&s.lv[5]>=sites[s.site].dive)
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
  canopy:[49,51],tangle:[54,51],boulder:[50,53,56],crevice:[52,55],basalt:[59,62,64],bloom:[57,58,61],haven:[60,63],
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
  ['', 'wreck grotto fan barbel flat grotto flat fan wreck barbel grotto flat fan flat barbel grotto flat shine'],
  ['', 'canopy tangle canopy boulder crevice tangle canopy crevice boulder canopy tangle boulder tangle crevice boulder canopy crevice tangle shine'],
  ['', 'basalt bloom bloom haven basalt bloom haven basalt basalt haven bloom basalt haven bloom basalt bloom haven basalt shine']
]
// New records are append-only. Each row carries the accepted WoRMS taxon ID.
const expeditions=[
  [
    ["四角蛤蜊","Mactra quadrangularis",505707,"hole","clam","d7b283",2,78,"近岸","壳顶突出，薄壳略呈三角形，在细沙底滤食。"],
    ["西施舌","Mactra antiquata",505711,"hole","clam","f2dbbe",0,34,"近岸","白色的斧足宽厚，能迅速钻入浅海的沙底。"],
    ["青蛤","Cyclina sinensis",367957,"hole","clam","71654d",1,42,"近岸","近圆形的壳上有细密的同心生长纹，能适应河口盐度变化。"],
    ["毛蚶","Anadara kagoshimensis",504360,"shell","rib","956644",2,80,"近岸","放射肋很明显，壳皮上带有褐色的毛。"],
    ["魁蚶","Anadara broughtonii",504357,"shell","rib","ad5143",0,36,"近岸","壳厚且膨大，隆起的肋从壳顶向外展开。"],
    ["中国蛤蜊","Mactra chinensis",367847,"shell","clam","c6aa90",1,44,"近岸","壳面光滑，常见浅色放射带，生活在浅海沙底。"],
    ["长竹蛏","Solen strictus",367772,"slit","razor","d9ad54",1,51,"近岸","两壳细长如竹筒，靠发达的足在沙中垂直钻掘。"],
    ["大竹蛏","Solen grandis",367773,"slit","razor","b98952",2,89,"近岸","壳长而直，两端开口，埋在潮间带以下的沙泥中。"],
    ["彩虹明樱蛤","Iridona iridescens",849098,"slit","clam","efa995",0,26,"近岸","壳薄而扁，粉白的壳面有细小的生长线。"],
    ["泥螺","Bullacta caurina",1340048,"trail","moon","dbb481",1,53,"近岸","壳薄而小，柔软的身体不能完全缩入壳内，常爬行在潮滩上。"],
    ["圆球股窗蟹","Scopimera globosa",444911,"ghost","crab","e6ba75",2,72,"近岸","沙色小蟹在洞口筛沙觅食，留下许多小沙球。"],
    ["哈氏仿对虾","Mierspenaeopsis hardwickii",585389,"ripple","shrimp","887040",0,28,"近岸","背部有褐色横带，额角稍向上弯，生活在近海沙泥底。"],
    ["周氏新对虾","Metapenaeus joyneri",377538,"ripple","shrimp","d99171",1,55,"夜间","体色半透明，有细小色点，在近岸沙泥底活动。"],
    ["日本鼓虾","Alpheus japonicus",514899,"grass","pistol","ca6041",1,43,"夜间","两螯一大一小，大螯迅速闭合时能发出响声。"],
    ["半滑舌鳎","Cynoglossus semilaevis",274225,"ripple","flat","a98057",2,81,"近岸","身体像长舌，两眼在左侧，常贴着沙泥休息。"],
    ["花鲈","Lateolabrax spilonotus",1860501,"ripple","spots","91a9ad",3,165,"夜间","银灰体侧散布黑点，幼鱼常在河口寻找小鱼虾。"],
  ],
  [
    ["长牡蛎","Magallana gigas",836033,"whelk","oyster","a6a28c",1,60,"礁岸","壳形随附着面而变，常在礁岸形成密集的牡蛎床。"],
    ["厚壳贻贝","Mytilus coruscus",506159,"mussel","mussel","414577",2,98,"礁岸","壳大而厚，靠一束足丝牢牢系在浪区岩石上。"],
    ["栉孔扇贝","Scaeochlamys farreri",852332,"kelp","fan","df7050",0,35,"礁岸","壳顶两侧的耳大小不一，放射肋上常有细鳞。"],
    ["锈凹螺","Tegula rustica",828305,"ledge","cone","756a64",1,62,"礁岸","暗色壳呈圆锥形，用齿舌刮食岩面藻类。"],
    ["疣荔枝螺","Reishia clavigera",397003,"whelk","spire","aa7b52",1,69,"礁岸","壳上有成列瘤突，常在岩岸捕食藤壶和牡蛎。"],
    ["珠带拟蟹守螺","Batillaria attramentaria",397021,"ledge","spire","847456",2,88,"礁岸","沿浅滩和岩岸移动，细长的螺壳带有螺旋纹。"],
    ["朝鲜花冠螺","Lunella correensis",413414,"ledge","moon","888956",0,44,"礁岸","壳面有结节，借齿舌刮取岩石上的藻膜。"],
    ["日本花棘石鳖","Liolophura japonica",386278,"ledge","chiton","94634a",1,71,"礁岸","背上八片壳板依次排列，能顺着不平的岩面弯曲。"],
    ["高野近方蟹","Hemigrapsus takanoi",389288,"rock","crab","976748",2,90,"礁岸","小型方蟹，雄蟹螯的掌部有绒毛，常躲在石下。"],
    ["平背蜞","Gaetice depressus",444753,"rock","crab","637968",0,46,"礁岸","甲壳扁平，能钻进潮间带的狭小缝隙。"],
    ["日本大眼蟹","Macrophthalmus (Mareotis) japonicus",367848,"pool","crab","899bc2",1,73,"礁岸","眼柄细长，背甲宽而扁，沿潮沟边的沙泥觅食。"],
    ["日本长臂虾","Palaemon pacificus",220148,"pool","shrimp","e4b65a",1,61,"夜间","长长的额角向前伸，透明身体上可见细条纹。"],
    ["指鼓虾","Alpheus digitalis",514862,"pool","pistol","b7784f",2,99,"夜间","大螯明显，常在潮池边的石块下藏身。"],
    ["斑头六线鱼","Hexagrammos agrammus",279410,"kelp","bars","86ab65",0,36,"礁岸","体色多变，斑驳的花纹让它隐没在海藻之间。"],
    ["褐石斑鱼","Epinephelus bruneus",273840,"pool","spots","a69373",1,63,"礁岸","体侧有不规则暗色云斑，幼鱼常在浅礁活动。"],
    ["真鲷","Pagrus major",273976,"ripple","bream","ef7776",3,178,"礁岸","银红色的身体上有蓝点，臼齿能咬碎小贝壳。"],
  ],
  [
    ["呼唤招潮蟹","Gelasimus vocans",955174,"pencil","fiddle","f6a23e",0,41,"白天","雄蟹会用颜色鲜亮的大螯在泥滩上挥舞。"],
    ["杜氏招潮蟹","Tubuca dussumieri",955313,"pencil","fiddle","8e71aa",1,68,"白天","雄蟹有一只细长的大螯，在红树旁的泥滩上挥螯求偶。"],
    ["环足招潮蟹","Austruca annulipes",955178,"pencil","fiddle","dce1cd",1,75,"白天","细小步足带有环纹，雄蟹的大螯与身体形成强烈反差。"],
    ["锯缘青蟹","Scylla serrata",208814,"roots","swimcrab","448573",3,171,"河口","背甲边缘像锯齿，最后一对步足扁平，能在潮沟里游动。"],
    ["橄榄青蟹","Scylla olivacea",442831,"roots","swimcrab","9a673e",0,50,"河口","螯和步足常带橙褐色，能在红树林的潮沟中活动。"],
    ["褶痕相手蟹","Parasesarma plicatum",207569,"crab","crab","b8593b",1,58,"河口","方形背甲，低潮时会收集和啃食红树落叶。"],
    ["红螯相手蟹","Chiromantes haematocheir",444497,"crab","crab","e44a37",2,96,"河口","鲜红色的螯很醒目，在近水的潮湿陆地也能活动。"],
    ["角眼沙蟹","Ocypode ceratophthalmus",207578,"crab","crab","bba66d",0,52,"河口","长眼柄抬高视野，在潮间带上部掘穴。"],
    ["红树蚬","Geloina expansa",747114,"roots","clam","62584d",1,60,"河口","厚壳表面有粗生长纹，埋在红树根间的泥里。"],
    ["香港巨牡蛎","Magallana hongkongensis",836038,"oyster","oyster","a9a388",1,67,"河口","能适应河口较低的盐度，一侧壳固定在硬物上。"],
    ["纵带滩栖螺","Littoraria melanostoma",445603,"log","spire","b39355",2,105,"河口","壳口内侧较暗，常沿着红树枝干上下爬行。"],
    ["泥蚶","Tegillarca granosa",504471,"oyster","rib","dbba93",0,42,"河口","厚实的壳上有带颗粒的隆肋，生活在河口泥滩。"],
    ["刀额新对虾","Metapenaeus ensis",210392,"roots","shrimp","c0a182",1,69,"河口","幼虾会进入咸淡水交汇的河口生长，额角细长。"],
    ["日本沼虾","Macrobrachium nipponense",587405,"log","pistol","71977a",2,107,"夜间","第二对步足细长，常在淡水到低盐的河口觅食。"],
    ["射水鱼","Toxotes jaculatrix",283021,"roots","bars","dfcf80",3,172,"河口","体侧有深色斑带，能向水面上方喷水击落昆虫。"],
    ["金鼓鱼","Scatophagus argus",276970,"roots","bream","93be64",1,71,"河口","身体侧扁近圆，青黄色的体侧分布着黑色圆斑。"],
    ["大鳞鲻","Planiliza macrolepis",1043424,"log","stripe","84b6ae",1,59,"河口","背部青灰，鳞片较大，常成群在河口浅水活动。"],
  ],
  [
    ["蓝倒吊","Paracanthurus hepatus",219676,"branch","tang","326cec",2,121,"白天","钴蓝色身体上有黑色曲纹，尾鳍鲜黄，受惊时钻入枝珊瑚。"],
    ["粉蓝刺尾鱼","Acanthurus leucosternon",219628,"fan","tang","50c5ed",0,77,"白天","黑脸、白喉、黄色背鳍，常在浅礁啃食藻类。"],
    ["帆鳍刺尾鱼","Zebrasoma velifer",712902,"table","disc","c7a351",1,85,"白天","背鳍和臀鳍高耸，展开时像一面帆。"],
    ["角镰鱼","Zanclus cornutus",220083,"fan","banner","efc831",2,123,"白天","长长的背鳍丝拖在身后，白、黑、黄三色条带醒目。"],
    ["人字蝶","Chaetodon vagabundus",218754,"fan","disc","ffe384",0,79,"白天","两列斜线在体侧汇成人字，尾柄有黑带。"],
    ["月眉蝶","Chaetodon lunulatus",398549,"table","disc","f6a89b",1,87,"白天","身上布满细斜纹，臀鳍有橙红色，常成对活动。"],
    ["鞍斑双锯鱼","Amphiprion polymnus",212781,"anemone","clown","704130",1,94,"白天","背部的白斑像马鞍，常在沙底海葵旁活动。"],
    ["白条双锯鱼","Amphiprion frenatus",278394,"anemone","clown","ed4729",2,113,"白天","成鱼通体红橙，眼后通常只有一道白色宽带。"],
    ["颈环双锯鱼","Amphiprion perideraion",278403,"anemone","clown","f19e8f",0,69,"白天","背部有白色纵线，面颊后方有一条窄白带。"],
    ["蓝魔鱼","Chrysiptera cyanea",218781,"branch","reef","1489f9",1,96,"白天","体色亮蓝，常靠近珊瑚和碎石，雄鱼会保卫巢区。"],
    ["六带豆娘鱼","Abudefduf sexfasciatus",159289,"branch","bars","bce0df",2,115,"珊瑚礁","浅色体侧有黑带，尾鳍上下缘各有一条黑纹。"],
    ["华丽蝴蝶鱼","Chaetodon ornatissimus",273352,"fan","disc","ff9c4c",4,331,"白天","白底橙色斜带和黑色眼带很明显，主要啃食珊瑚虫。"],
    ["隆头鹦哥鱼","Bolbometopon muricatum",219074,"table","bream","43aa8a",3,206,"珊瑚礁","成鱼前额高高隆起，强壮的喙能咬碎珊瑚骨骼。"],
    ["六线拟唇鱼","Pseudocheilinus hexataenia",208915,"clean","stripe","994dce",1,86,"珊瑚礁","橙色细纵纹穿过紫蓝色的身体，在礁缝间穿梭。"],
    ["星鲈","Variola louti",218304,"grotto","spots","c15346",2,124,"珊瑚礁","月牙形尾鳍边缘鲜黄，身上有细小蓝点。"],
    ["多鳞霞蝶鱼","Hemitaurichthys polylepis",277575,"branch","disc","f3c83b",0,80,"白天","体侧大片白色三角区域，在礁坡上方成群滤取浮游动物。"],
    ["蓝身拳师虾","Stenopus tenuirostris",210368,"grotto","pistol","b280dc",1,88,"夜间","细长触须与带环纹的螯足伸出岩缝，腹部偏蓝紫。"],
    ["白袜虾","Lysmata debelius",515365,"clean","shrimp","d63826",2,126,"珊瑚礁","体色鲜红，步足末端像白袜，常在礁洞里清洁鱼体。"],
    ["安汶驼背虾","Thor amboinensis",107534,"anemone","shrimp","d99136",0,63,"珊瑚礁","体侧有白色大斑，常翘起腹部在海葵旁摆动。"],
    ["瓷蟹","Neopetrolisthes maculatus",217271,"anemone","crab","ead4bf",1,90,"珊瑚礁","身体扁平有小斑点，展开扇状口器从水中过滤颗粒。"],
    ["白斑珊瑚蟹","Trapezia guttata",210175,"branch","crab","efe1bb",1,97,"珊瑚礁","浅色背甲近梯形，躲在分枝珊瑚之间。"],
    ["紫口珊瑚螺","Drupella cornus",212155,"table","spire","b7926a",2,116,"珊瑚礁","粗糙的壳面有瘤突，常在硬珊瑚上活动。"],
    ["货贝","Monetaria moneta",216874,"conch","cowrie","efdb73",0,72,"珊瑚礁","壳小而光滑，腹面的窄缝两侧有齿，曾被用作货币。"],
    ["环纹货贝","Monetaria annulus",216875,"conch","cowrie","e2c889",1,99,"珊瑚礁","浅色的壳背上有橙黄圆环，常在浅礁石块下出现。"],
  ],
  [
    ["鞍带石斑鱼","Epinephelus lanceolatus",218224,"grotto","spots","758061",3,231,"深礁","体型很大的石斑鱼，幼鱼有醒目的黑黄斑块。"],
    ["老鼠斑","Cromileptes altivelis",218193,"grotto","bream","d7d8cb",0,110,"深礁","头小背部拱起，浅色身体上有黑色圆斑。"],
    ["豹纹鳃棘鲈","Plectropomus leopardus",218261,"grotto","spots","e46346",1,118,"深礁","成鱼常呈红褐色，体侧和头部有许多蓝点。"],
    ["红鳍笛鲷","Lutjanus erythropterus",276534,"wreck","bream","dc7567",1,125,"深礁","红色的鳍与银红身体相连，常在深礁附近活动。"],
    ["黄口裸胸鳝","Gymnothorax nudivomer",217488,"grotto","eel","b3884c",2,163,"夜间","深色身体上密布浅点，口腔内呈亮黄色。"],
    ["波纹裸胸鳝","Gymnothorax undulatus",217508,"grotto","eel","735f52",0,100,"夜间","身体上的明暗斑纹交织成波纹，常在夜里出洞。"],
    ["黄边裸胸鳝","Gymnothorax flavimarginatus",217495,"grotto","eel","908844",1,127,"夜间","身上有细小斑点，背鳍和臀鳍边缘泛黄。"],
    ["大眼鲷","Priacanthus macracanthus",273765,"wreck","bream","ee5955",2,165,"夜间","眼睛很大，通体红色，夜间捕食小鱼和甲壳类。"],
    ["大眼鲹","Caranx sexfasciatus",218404,"wreck","stripe","93bccc",0,102,"深礁","眼睛较大，尾柄细而有力，喜欢成群绕礁巡游。"],
    ["海鸡母笛鲷","Lutjanus bohar",218479,"fan","bream","b54d44",1,129,"深礁","体色偏红褐，幼鱼背部常有两个白斑。"],
    ["紫红笛鲷","Lutjanus argentimaculatus",218498,"fan","bream","ba6672",1,136,"深礁","幼鱼会进入河口，成鱼移往较深的岩礁。"],
    ["多带副绯鲤","Parupeneus multifasciatus",277820,"barbel","bars","c78186",2,155,"深礁","下巴有一对长须，能探查沙砾中的小动物。"],
    ["豹纹鲆","Bothus pantherinus",219795,"flat","flat","ae966a",0,111,"深礁","扁平的身体散布深浅斑纹，伏在沙地上伪装。"],
    ["长尾大眼鲷","Cookeolus japonicus",127003,"wreck","bream","d45032",1,119,"夜间","鳍条修长，身体红色，大眼适合在昏暗水层觅食。"],
    ["锦绣龙虾","Panulirus ornatus",107706,"grotto","lobster","39a796",4,366,"夜间","步足有醒目的环带，腹节上有明亮的斑点。"],
    ["日本龙虾","Panulirus japonicus",210356,"grotto","lobster","b84425",3,241,"夜间","头胸甲多棘，有一对粗长的触角，常在夜晚出洞。"],
    ["地图宝螺","Leporicypraea mappa",396637,"flat","cowrie","e69447",3,229,"深礁","壳背有曲折的褐色细纹，中央常有一条不规则的纵线。"],
    ["大鹑螺","Tonna galea",141687,"flat","moon","bb8356",1,128,"深礁","膨大的壳上有宽阔螺肋，捕食海参等无脊椎动物。"],
  ],
  [
    ["加州金鲈","Hypsypops rubicundus",281130,"canopy","bream","f4781e",2,158,"藻林","成年鱼通体橙色，雄鱼会守卫岩礁上的藻巢。"],
    ["加州海带绿鳕","Hexagrammos decagrammus",240732,"tangle","spots","9a8f56",0,95,"藻林","雄鱼体侧常有蓝色斑点，雌鱼则有橙褐小斑。"],
    ["蓝平鲉","Sebastes mystinus",274823,"canopy","spots","588eae",1,122,"藻林","体色蓝灰，常在藻林和礁石上方成群活动。"],
    ["铜平鲉","Sebastes caurinus",274780,"boulder","bars","b87454",2,141,"藻林","体侧有铜色斑块，沿侧线常有浅色条纹。"],
    ["朱红平鲉","Sebastes miniatus",274820,"crevice","spots","e44e39",0,97,"藻林","红色鱼身上常有浅色斑块，生活在岩礁区。"],
    ["草平鲉","Sebastes rastrelliger",274839,"tangle","bars","657747",1,124,"藻林","深绿色到褐色的斑驳身体很像海草。"],
    ["橄榄平鲉","Sebastes serranoides",274852,"canopy","stripe","8e9e56",1,112,"藻林","黄绿色背部有浅色斑点，常在礁石间追逐小鱼。"],
    ["褐平鲉","Sebastes auriculatus",274773,"boulder","spots","92674a",2,150,"藻林","鳃盖后方的深色斑块很显眼，幼鱼常在海湾生活。"],
    ["海带海鲫","Brachyistius frenatus",240721,"canopy","stripe","d6a454",0,106,"藻林","沿着海带叶片活动，母鱼直接产下幼鱼。"],
    ["豹纹三齿鲨","Triakis semifasciata",279060,"canopy","shark","8b9da4",4,354,"藻林","背部的鞍状斑和圆斑相间，常在浅湾底部巡游。"],
    ["加州虎鲨","Heterodontus francisci",276694,"crevice","shark","aa8761",3,229,"藻林","两枚背鳍前方各有棘，白天常躲在岩缝。"],
    ["珍宝蟹","Metacarcinus magister",440388,"boulder","swimcrab","ae6550",0,108,"藻林","宽大的甲壳边缘有锯齿，螯尖浅色，常在沙底活动。"],
    ["红岩蟹","Cancer productus",440382,"boulder","crab","c9432d",1,116,"藻林","粗壮的螯尖呈黑色，喜欢岩石和碎石底。"],
    ["加州羊蟹","Loxorhynchus grandis",441602,"tangle","spider","b87756",1,123,"藻林","步足细长，甲壳表面常附着海藻与其他生物。"],
    ["斑点虾","Pandalus platyceros",423632,"crevice","shrimp","de5542",2,142,"藻林","红色身体上有几对醒目的白斑，触须长。"],
    ["绿鲍","Haliotis fulgens",445325,"boulder","ear","50846d",0,98,"藻林","厚壳内侧泛蓝绿珠光，生活在多岩的海岸。"],
    ["粉鲍","Haliotis corrugata",445308,"boulder","ear","cf9091",3,233,"藻林","壳面粗糙有褶皱，壳缘有一排呼吸孔。"],
  ],
  [
    ["阿喀琉斯刺尾鱼","Acanthurus achilles",272957,"basalt","tang","34344b",2,152,"白天","近黑色的身体在尾柄前有一块橙红色泪滴斑。"],
    ["橙棘刺尾鱼","Acanthurus olivaceus",219625,"bloom","tang","91967e",0,108,"白天","成鱼胸鳍上方有狭长的橙色肩斑。"],
    ["眼纹刺尾鱼","Acanthurus dussumieri",219641,"basalt","tang","869894",1,135,"白天","眼部有一条浅色带，尾鳍上分布细点。"],
    ["白颊刺尾鱼","Acanthurus nigricans",219638,"basalt","tang","454962",1,123,"白天","暗色脸颊带有一枚白斑，尾柄附近有黄边。"],
    ["夏威夷多带蝴蝶鱼","Chaetodon multicinctus",273349,"bloom","disc","f3db99",2,161,"白天","体侧有多条竖带，常成对在珊瑚区活动。"],
    ["四斑蝴蝶鱼","Chaetodon quadrimaculatus",273356,"bloom","disc","ffd13a",0,98,"白天","背部黑色区域有两对显眼的白斑。"],
    ["夏威夷豆娘鱼","Dascyllus albisella",278448,"bloom","bream","51638e",1,125,"火山礁","幼鱼深色体侧有白斑，常躲在分枝珊瑚旁。"],
    ["夏威夷拟花鮨","Compsanthias hawaiiensis",1758487,"haven","reef","ed766a",2,163,"白天","身体带粉红色，常在礁坡上方成群捕食浮游动物。"],
    ["带纹眶锯雀鲷","Plectroglyphidodon fasciolatus",1592381,"basalt","reef","96774c",0,100,"白天","身体呈橄榄褐色，常在浅礁守护自己的藻区。"],
    ["火焰刺尻鱼","Centropyge loriculus",402161,"bloom","bars","fb4d26",4,367,"火山礁","体色鲜红带黑色竖纹，背鳍和臀鳍后缘泛蓝。"],
    ["波氏刺尻鱼","Centropyge potteri",278848,"bloom","stripe","ed7825",1,134,"火山礁","橙色底上有密集蓝色细纹，常在夏威夷岩礁啃食藻类。"],
    ["鹦嘴鹦哥鱼","Scarus psittacus",219125,"haven","reef","4fc6b6",2,153,"白天","喙状的齿板能刮取礁面藻类，体色随生长阶段变化。"],
    ["叉尾长颌鱼","Aphareus furca",218470,"haven","stripe","889cc1",0,109,"火山礁","体形修长、尾鳍深叉，体侧常泛蓝紫光泽。"],
    ["细纹方蟹","Grapsus tenuicrustatus",207529,"basalt","crab","8e5544",1,136,"火山礁","背甲较扁，步足有力，善于在浪区岩石间奔跑。"],
    ["雕纹扇虾","Parribacus antarcticus",210364,"basalt","lobster","b98249",2,155,"夜间","第二对触角扁平如铲，白天常藏在岩石下。"],
    ["白星宝螺","Lyncina vitellus",530884,"basalt","cowrie","ad7241",0,111,"火山礁","深棕色的光滑壳面散布白色圆点，白天常躲藏在礁石下面。"],
  ],
]
const rareHours={花鲈:18,真鲷:6,射水鱼:9,华丽蝴蝶鱼:12,锦绣龙虾:21,豹纹三齿鲨:15,火焰刺尻鱼:6}
expeditions.forEach((records,site)=>{
  for(const [name,latin,taxon,bed,art,color,rarity,price,habit,note] of records){
    const id=species.length
    const group=['fiddle','crab','swimcrab','spider'].includes(art)?'蟹类':
      ['shrimp','pistol','lobster'].includes(art)?'虾类':
      ['clam','rib','razor','moon','ear','oyster','fan','spire','cone','chiton','cowrie','mussel'].includes(art)?'贝类':'鱼类'
    const tool=group==='鱼类'?3:group==='虾类'?2:site===0&&group==='贝类'?1:0
    const sign=bed==='ripple'?(tool===2?'shrimp':'fish'):bed
    const hurt=group==='蟹类'?4+rarity*2:['shark','lobster','eel'].includes(art)?12:0
    const need=rarity>=3?3:rarity===2?2:1
    const url='https://www.marinespecies.org/aphia.php?p=taxdetails&id='+taxon
    species.push({id,name,latin,tool,price,sign,note,habit,hurt,url,group,need,rarity,art,color:'#'+color})
    sites[site].ids.push(id)
    substrates[bed].push(id)
    tiers[rarity].push(id)
    if(rareHours[name]!=null)windows[id]=rareHours[name]
  }
})
addWeatherLife()
// IDs and art cells are permanent. A bid is [market site, premium percent].
// Each regional find has its own search area, even before the first pickup.
const localTreasures=[
  [203,0,0,0,'黄铜罗盘',115,2,'铜盖上刻了半个月牙。指针已经生锈，轻轻一拍，它还会转向北边。',[1,80]],
  [204,1,0,1,'碧海浮球',82,1,'玻璃球里封着一小团空气，旧麻绳上还系着渔船的结。'],
  [205,2,1,4,'锚形船坠',132,2,'一枚掌心大的铁锚，锚爪缠着短短一截褪色的缆绳。'],
  [206,3,1,2,'浪纹青花瓷片',156,3,'青花浪尖停在断口上，翻到背面还能看见修补过的小孔。',[2,75]],
  [207,4,2,2,'叶影琥珀',172,3,'透过金黄的坠子，能看清一片小叶的每道叶脉。',[3,90]],
  [208,5,2,1,'翠鸟木哨',126,2,'把海水甩干，朝尾端吹一口气，红嘴边就传出一声短鸣。'],
  [209,6,3,1,'红晶星徽',215,3,'五角星中央嵌着一粒红晶，背面弯曲的别针上挂着蓝线。',[4,70]],
  [210,7,3,4,'暮紫瓷灯塔',158,2,'一盏小小的瓷灯塔。底座缺了一块，紫色釉面上绕着白浪。'],
  [211,8,4,0,'铜潜盔模型',208,2,'老式潜水盔的袖珍模型，圆窗上的铜格栅还能掀起来。'],
  [212,9,4,2,'鲸歌珐琅别针',236,3,'深蓝珐琅上有一条金线，顺着鲸尾的弧度，一直游到浪尖。',[5,80]],
  [213,10,5,3,'回航铜铃',224,3,'绳结已经泛白。铜铃一响，像是浓雾里传来的靠岸声。',[6,70]],
  [214,11,5,4,'旧航线图卷',189,2,'红绳扎着一卷油纸。图上只有几笔海岸线，还有一个小小的家。'],
  [215,12,6,1,'黑曜石箭坠',268,4,'一段橙色编绳绕过石片的凹口，转动时能看见紫黑色的亮边。',[0,100]],
  [216,13,6,3,'扶桑花木面具',235,3,'木面具笑得眯起了眼。额头上的花瓣里，还藏着几粒黑沙。']
].map(([id,cell,site,zone,name,price,rarity,note,bid])=>{
  const a={id,cell,site,zone,name,price,rarity,note,bid,latin:'',sign:'shine',group:'珍藏',tool:0,need:1,hurt:0,
    habit:['中部','西南侧','东北侧','西北侧','东南侧'][zone]}
  species[id]=a
  sites[site].ids.push(id)
  tiers[rarity].push(id)
  substrates.shine.push(id)
  return a
})
const treasures=species.filter(a=>!a.latin)
const treasureCount=(s,key)=>treasures.filter(a=>s[key][a.id]>0).length
const coastsCollected=s=>new Set(localTreasures.filter(a=>s.found[a.id]).map(a=>a.site)).size
const premiumCount=s=>localTreasures.filter(a=>a.bid&&s.premiumSales[a.id]).length
medals.push(
  ['潮汐寻宝人','找到 6 种珍藏',s=>treasureCount(s,'found')>=6,s=>treasureCount(s,'found')+'/6',14],
  ['七海信物','每处海域至少找到一种当地专属珍藏',s=>coastsCollected(s)===7,s=>coastsCollected(s)+'/7',14],
  ['识货的旅人','在指定高价市场卖出 3 种不同的珍藏',s=>premiumCount(s)>=3,s=>premiumCount(s)+'/3',15],
  ['一柜海风','把 8 种珍藏放入小屋展柜',s=>treasureCount(s,'show')>=8,s=>treasureCount(s,'show')+'/8',14],
  ['拾全海岸','找到全部 17 种珍藏',s=>treasureCount(s,'found')===17,s=>treasureCount(s,'found')+'/17',14])
const marineLife=species.filter(a=>a.latin)
const originSite=species.map(a=>sites.find(site=>site.ids.includes(a.id)).id)

const landing=site=>site===0?{x:43,y:44}:site===2?{x:51,y:44}:{x:49,y:55}
// Navigation data sampled from the painting. Each row describes the open
// mud between tree stands: y, left and right bank, creek centre, half-width.
const marshBanks=[
  [5,19,26,22,0],[12,11,29,21,0],[16,12,46,43,3],[20,10,40,36,4],
  [23,15,49,40,5],[26,31,49,46,3],[30,34,47,45,3],[34,43,57,53,5],
  [38,47,59,58,3],[42,46,55,52,0],[46,41,56,51,0],[49,36,53,49,0],
  [53,37,60,60,0],[55,40,90,84,3],[58,42,90,86,4],[61,38,84,79,4],
  [64,41,80,74,4],[66,17,80,74,4],[69,9,84,76,4],[73,17,83,68,5],
  [77,21,81,61,3],[81,23,94,56,5],[85,44,94,56,6],[89,67,91,69,4],[95,68,89,73,4]
]
function marshSection(y){
  let i=1
  while(i<marshBanks.length-1&&y>marshBanks[i][0])i++
  const a=marshBanks[i-1],b=marshBanks[i]
  const t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])))
  const at=k=>a[k]+(b[k]-a[k])*t
  return {left:at(1),right:at(2),creek:at(3),radius:at(4)}
}
function marshX(x,y){
  const {left,right}=marshSection(y)
  return Math.min(right,Math.max(left,x))
}
function marshDepth(x,y,level){
  const {left,right,creek,radius}=marshSection(y)
  if(x<left||x>right)return -.1
  const channel=Math.max(0,radius-Math.abs(x-creek))
  const flood=level===2?.094:level===1?.042:0
  return flood||channel?flood+channel*.018:-.02
}
const dailyLayouts=new Map()
// Five banks share one continuous world. The middle bank straddles the
// landing, two follow the shore, the others extend offshore and inland.
function coastLayout(s){
  const seed=landscapeSeed(s),n=s.site,under=n>=3
  const cached=dailyLayouts.get(n)
  if(cached?.seed===seed)return cached.rows.map(p=>({...p}))
  const rand=randomStream(seed),rows=[]
  const [water,land]=shores[n]
  const start=landing(n)
  const banks=n===2?[[49,55],[30,73],[48,36],[26,19],[72,70]]:[n===0?[43,46]:[49,53],[20,73],[78,29],[24,26],[76,75]]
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
        let bank
        if(n===2){
          if(y<12||y>85)continue
          bank=marshSection(y)
          const {left,right}=bank
          const lo=Math.max(cx-18,left),hi=Math.min(cx+18,right)
          if(hi-lo<4)continue
          // Leave room for the lip of the burrow at the base of the trees.
          x=lo+2+(x-cx+15.5)/31*(hi-lo-4)
        }
        // Keep the first dig in easy reach, including short landscape phones.
        if(n===0&&!zone&&i===4){x=48+rand()*.8;y=44+rand()*.9}
        if(n===0&&zone===2&&bed==='grass'&&i===3){
          // A stand in the shallows stays reachable during the evening flood.
          y=82-.79*x+rand()*6
        }else if(coastWater&&n<2){
          // Both desktop and portrait artwork must have water at this point.
          // Reserve room for a startled fish to dart sideways along the shore.
          const line=n===0?(bed==='ripple'?52:55):64
          if(y+.78*x>line){
            y=Math.max(13+rand()*3,line-.78*x-rand()*7)
            x=Math.min(x,(line-y)/.78-rand()*11)
          }
        }
        if(x<7||x>93||y<12||y>85)continue
        const margin=bank?Math.min(x-bank.left,bank.right-x):0
        const height=bank?104+margin-Math.max(0,bank.radius+6-Math.abs(bank.creek-x))*2:y+.76*x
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
        const centre=n===2?Math.hypot(x-start.x,y-start.y):Math.hypot(x-banks[0][0],y-banks[0][1])
        let score=-Math.max(0,3.9-d)*80-Math.max(0,gap-d)*6-.5*cluster-wrong*1.5
        score-=Math.max(0,5.6-centre)*15
        if(bank){
          if(bed==='roots')score-=Math.abs(margin-2.6)*5
          else score-=Math.max(0,3-margin)*3
          // Leave the creek clear of dry burrows even at low tide.
          if(bank.radius&&['roots','crab','pencil'].includes(bed)){
            score-=Math.max(0,bank.radius+2-Math.abs(bank.creek-x))*18
          }
        }
        if(['crab','ghost'].includes(bed))score-=Math.max(0,94-height)
        // The painted lava shelves run diagonally between three sand channels.
        if(n===6&&bed!=='shine'){
          const diagonal=y+.56*x
          const channel=Math.min(Math.abs(diagonal-24),Math.abs(diagonal-54),Math.abs(diagonal-98))
          score-=Math.max(0,4.5-channel)*8
        }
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
// Per-species placement attempt, before habitat, available slots and tide.
const placementRate=[1,.57,.28,.13,.055]
function reserveDinner(s,rows){
  if(s.site!==0||!neededForTask(s,0))return
  for(const [id,n] of dinnerItems){
    const dry=rows.filter(p=>p.bed===species[id].sign&&!p.gone&&!p.checked&&!p.opened&&!wet(s,p))
    const available=dry.filter(p=>p.id===id).length
    const need=Math.min(dry.length,n+1)-available
    if(need<=0)continue
    // Never refill a searched hole or replace a weather or time-specific encounter.
    const spare=dry.filter(p=>p.id==null||p.id!==id&&!species[p.id].condition&&windows[p.id]==null)
    spare.sort((a,b)=>Number(a.id!=null)-Number(b.id!=null))
    for(const p of spare.slice(0,need)){p.id=id;p.sign=species[id].sign}
  }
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
    const options=map.filter(p=>substrates[p.bed].includes(special)&&!wet(s,p)&&!offshore(s,p))
    occupy(shuffle(options)[0],special)
  }
  for(const id of site.ids.filter(id=>species[id].condition&&meetsWeather(s,id))){
    const beds=map.filter(p=>p.id==null&&!wet(s,p)&&substrates[p.bed].includes(id))
    // Weather is shared by all five zones. Reserve real terrain before common catches.
    if(beds.length)occupy(shuffle(beds)[0],id)
  }
  for(let zone=0;zone<5;zone++){
    const rows=map.filter(p=>p.zone===zone)
    function settle(id){
      const options=rows.filter(p=>p.id==null&&substrates[p.bed].includes(id))
      if(!options.length)return
      if(species[id].sign==='rock'&&rows.filter(p=>p.bed==='rock'&&p.id!=null).length>=3)return
      if(species[id].sign==='table'&&map.filter(p=>p.bed==='table'&&p.id!=null).length>=12)return
      const dry=options.filter(p=>!wet(s,p))
      occupy(shuffle(dry.length?dry:options)[0],id)
    }
    if(!zone&&s.site===0&&s.time<540)occupy(rows[4],0)
    // Give the common clam first choice of a dry double hole in each sand bank.
    if(!s.site&&!rows.some(p=>p.id===0)&&rows.some(p=>p.bed==='hole'&&!wet(s,p)))settle(0)
    const anchors=[[8,48,1,16,17],[4,22,21,2,12],[9,29,31,night?6:5],[10,32,34,41,36],[7,42,45],[49,54,51,52],[58,59,64,night?62:57]][s.site]
    for(const i of anchors)if(!zone||Math.random()<.28)settle(i)
    const options=site.ids.filter(i=>species[i].latin&&!species[i].condition&&windows[i]==null&&weight(i,night)&&!rows.some(p=>p.id===i))
    // Spread new encounters across banks, leaving genuine empty cover.
    const limit=Math.ceil(rows.length*.54)
    const present=new Set(map.map(p=>p.id))
    for(const id of shuffle(options).sort((a,b)=>Number(present.has(a))-Number(present.has(b)))){
      if(rows.filter(p=>p.id!=null).length>=limit)break
      const a=species[id]
      const probability=placementRate[a.rarity]*(night&&a.habit==='夜间'?1.6:1)
      if(Math.random()<probability)settle(id)
    }
    if(s.site===0){if(Math.random()<.5)settle(0);settle(48)}
    if(s.site===1&&Math.random()<.5)settle(4)
    if(s.site===2){settle(night?6:5);settle(9)}
    if(s.site===3&&night)settle(40)
    if(s.site===4){settle(7);settle(14)}
    if(zone===3&&s.site<3)for(const id of [[8,19,18,8],[12,24,25,12],[9,6,9]][s.site])settle(id)
    const local=localTreasures.find(a=>a.site===s.site&&a.zone===zone)
    const first=!zone&&!count(s.found)
    if(local&&!first&&Math.random()<.25)settle(local.id)
    else if(first||Math.random()<.14)settle(roll(site.ids.filter(i=>!species[i].latin&&species[i].site==null),night))
  }
  reserveDinner(s,map)
  reserveSurvey(s,map)
  return map
}
function searchable(s,p){
  return !wet(s,p)&&p.bed!=='shine'&&p.bed!=='ripple'&&!p.gone
}
function inspectEmpty(s,p){
  if(s.air===0||!patch(s).includes(p)||visible(s,p)||!searchable(s,p)||p.checked)return false
  p.checked=true
  advance(s,2)
  return true
}
function patch(s){return s.patches[s.site]??=populate(s)}
function wadingLimit(s,x){
  const tide=phase(s.time)
  return s.site===0&&(tide===1||tide===2)?Math.max(0,(tide===1?75:88)-.79*x):0
}
function offshore(s,p){return p.y<wadingLimit(s,p.x)-.001}
function wet(s,p){return offshore(s,p)||p.band>0&&(phase(s.time)===2||phase(s.time)===1&&p.band===2)}
function advance(s,minutes){
  if(s.air!=null)s.air=Math.max(0,s.air-minutes)
  const before=s.time
  advanceClock(s,minutes)
  if(s.story&&Math.floor((before+360)/1440)<Math.floor((s.time+360)/1440))storyEvent(s,'moon')
}
// Time ashore still moves the tide and matures traps. Only a dive consumes air.
function advanceClock(s,minutes){
  const before=Math.floor(s.time/180)
  const evening=lampNight(s.time)
  const sunrise=Math.floor((s.time-360)/1440)
  passMidnight(s,minutes)
  if(Math.floor((s.time-360)/1440)>sunrise)s.lampOn=false
  if(s.lampOn&&lampNight(s.time)!==evening)storyEvent(s,'headlamp')
  if(s.bulletins.length)s.bulletins=s.bulletins.filter(d=>d>=day(s.time))
  if(s.plans.length)s.plans=s.plans.filter(p=>p.date>=day(s.time))
  if(Math.floor(s.time/180)!==before)s.patches={}
}
function price(s,i){return (i===1&&shovelLocked(s)||i===5&&diveLesson(s))?null:tools[i].cost[s.lv[i]]}
function buy(s,i){
  const gold=price(s,i)
  if(gold==null||s.gold<gold)return false
  const previous=airSupply(s)
  s.gold-=gold;s.lv[i]++
  if(i===4)storyEvent(s,'net')
  if(i===5&&s.air>0)s.air+=airSupply(s)-previous
  return true
}
// A tank lasts a fixed number of in-game minutes. Transit is above water.
function airSupply(s,i=s.site){
  if(!sites[i].dive||s.lv[5]<sites[i].dive)return null
  return [0,180,240,300][s.lv[5]]-(sites[i].dive===2?45:0)
}
const diveBonus=[0,0,0,35,60,35,60]
const travelMinutes=[10,20,30,40,50,100,150]
function travel(s,i){
  const a=sites[i]
  if(s.site===i||s.gold<a.fare||s.lv[5]<a.dive)return false
  const oxygenLeft=s.site===3&&s.air>0&&s.air<airSupply(s)
  s.gold-=a.fare;s.site=i
  if(!s.visits.includes(i))s.visits.push(i)
  s.air=null
  advanceClock(s,travelMinutes[i])
  storyShore(s)
  if(i===1)storyEvent(s,'bus',s.time-travelMinutes[i])
  if(i===2)storyEvent(s,'estuary')
  s.air=airSupply(s)
  if(s.story?.chapter>=4){
    if(i===0&&oxygenLeft)storyEvent(s,'reserveAir')
    const entry=[,,, 'firstDive','ship','crossing','island'][i]
    if(entry)storyEvent(s,entry)
  }
  return true
}
function keep(s,id,fromTrap=false){
  if(!free(s))return false
  s.bag[id]++;s.found[id]++;if(dark(s.time))s.night++
  recordCatch(s,id,fromTrap)
  return true
}
function sellPrice(s,a,site=s.site){
  const bonus=a.latin?diveBonus[originSite[a.id]]:a.bid?.[0]===site?a.bid[1]:0
  const base=Math.round(a.price*(100+bonus)/100)
  return wearing(s,6)?Math.floor(base*1.2):base
}
function sell(s,id,qty){
  if(!Number.isInteger(qty)||qty<=0||qty>expendable(s,id))return
  for(let n=0;n<qty;n++)removeCatch(s,id)
  const gold=qty*sellPrice(s,species[id])
  if(species[id].bid?.[0]===s.site)s.premiumSales[id]=true
  tallyDay(s).income+=gold
  s.gold+=gold;s.sales+=gold
  storyEvent(s,'sale',gold)
}
const effort=s=>s.tideGift?0:wearing(s,3)?.5:1
const trapCost=s=>3*effort(s)
const trapMinutes=s=>wearing(s,5)?60:120
function cost(s){return effort(s)*(4+Math.max(0,sites[s.site].dive*2-(s.lv[5]===3?2:0)))}
function chance(s,a){
  if(s.lv[a.tool]<a.need)return 0
  if(!a.latin||!s.found[0]&&a.id===0)return 100
  return Math.min(wearing(s,4)?100:98,Math.round(91+(wearing(s,4)?15:0)-Math.min(66,a.price*.30)+(s.lv[a.tool]-1)*13+(dark(s.time)&&a.habit==='夜间'?6:0)))
}
function attempt(s,p,skill=0,manual=true){
  if(p.id==null)return
  const a=species[p.id], odds=chance(s,a)
  if(s.air===0||!patch(s).includes(p)||!visible(s,p)||!sites[s.site].ids.includes(p.id)||s.lv[5]<sites[s.site].dive||free(s)<1||s.energy<cost(s)||!odds||s.tool!==a.tool)return
  if(p.sign==='rock'&&!p.opened){
    p.opened=true
    return {reveal:true}
  }
  const won=Math.random()*100<Math.min(100,odds+skill)
  const damage=!s.tideGift&&!wearing(s,1)&&a.hurt&&Math.random()<(won?.16:.6)?Math.ceil(a.hurt/s.lv[0]):0
  p.gone=true
  s.energy=Math.max(0,s.energy-cost(s)-damage)
  if(won&&keep(s,p.id)&&s.story){
    recordStoryCatch(s,p,manual)
  }
  advance(s,15)
  return {won,damage}
}
function trapCandidates(site,level){
  return sites[site].ids.filter(i=>['虾类','蟹类'].includes(species[i].group)&&![5,28,36,48].includes(i)&&!species[i].condition&&windows[i]==null&&species[i].need<=level)
}
function drop(s,x=49,y=55){
  if(offshore(s,{x,y})||s.air===0||s.trap||s.energy<trapCost(s))return false
  const pool=trapCandidates(s.site,s.lv[4])
  if(!pool.length)return false
  s.trap={site:s.site,x,y,ready:s.time+trapMinutes(s),loot:Array.from({length:s.lv[4]+1},()=>roll(pool,dark(s.time+trapMinutes(s)/2)))}
  if(!s.site&&pendingQuest(s,'shrimp')){
    s.trap.storyDrop=true
    const prawns=pool.filter(i=>species[i].group==='虾类')
    if(prawns.length&&!s.trap.loot.some(id=>prawns.includes(id)))s.trap.loot[0]=roll(prawns,dark(s.time))
  }
  s.energy-=trapCost(s);advance(s,10);return true
}
function haul(s){
  const t=s.trap, caught=[]
  if(s.air===0)return caught
  if(!t||t.site!==s.site||offshore(s,t)||t.ready>s.time)return caught
  while(free(s)&&t.loot.length){
    const id=t.loot.shift();keep(s,id,true);caught.push(id);s.caged++
    reefCatch(s,id,false)
    if(t.storyDrop&&species[id].group==='虾类')storyEvent(s,'shrimp')
  }
  if(!t.loot.length)s.trap=null
  return caught
}
