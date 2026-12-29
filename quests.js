'use strict'
// Story state contains only progress. Never infer events from lifetime statistics.
const opening=[
  ['p0','那年夏天','我以为海水每天退下去，是为了给爷爷让一条路。','“跟紧点。咱们去看看，今天大海留下了什么。”'],
  ['b0','爷爷的工作台','爷爷爱极了海里的小东西。哪怕是一只随处可见的沙蟹，他也能守着洞口画一下午。','“看，它又出来啦。”'],
  ['b1','一座没开门的博物馆','他想给镇上的孩子建一座海洋博物馆。七片海，七间展厅。','直到我离开小镇，展柜还是空的。'],
  ['b2','许多年后','阿潮打来电话。爷爷随考察队去找雾灯群岛外的一片浅礁，已经错过了两次约好的通话。','“海上电台也联系不上他们。你能回一趟小镇吗？”'],
  ['p1','回到海边','阿潮在码头把一把缠着红线的钥匙交给我。小屋里，海风吹开了爷爷的赶海日记。','夹着航线图的那几页，怎么只剩下纸茬了？'],
  ['b3','最后一个空位','最后一页，四个相角中间空空的。底下是爷爷的字。','“等博物馆开门的那一天，再把照片贴在这里。”'],
  ['p0','这一次，换我带路','阿潮守着电台。我沿着日记去找认识爷爷的人，拼出他的航线，也把博物馆建起来。','先从小屋里，那封没拆开的信开始吧。']
]
const summer1978=[
  ['b3','一页旧日记','沙铲的木柄上，也刻着日记里的那个日期。我用指腹摸了摸那行小字。','一九七八年，六月十二日。'],
  ['c0','爷爷的第一把铲子','那时爷爷还很年轻。他把口袋里的零钱一枚枚摆上柜台，买下了一把蓝头小铲。','“买这么小的铲子，打算挖什么宝贝？”'],
  ['c1','退潮了','他没想好。走到月牙湾，海水退得老远，眼前只剩下一大片空荡荡的沙滩。','身后有人喊他，“喂，你踩到它家了！”'],
  ['c2','沙子也会呼吸','他赶紧挪开脚。两个针眼那么大的小孔，一起冒了个泡。','“别从正上方挖。顺着旁边的湿沙，轻一点。”'],
  ['c3','今天的晚餐','小铲翻过来，掌心里多了一枚带花纹的贝壳。教他挖贝的姑娘笑了。','“一只可不够。再找几只，我请你吃面。”'],
  ['p1','回到今天','几粒沙从纸缝里掉出来，还有张这个月的面馆收据。两碗面，落款是小葵。','爷爷出海前，和谁在月牙湾吃了饭？']
]
const firstBus=[
  ['p5','照片背面','小葵记得那两碗面。“一碗给你爷爷，一碗给小满号的轮机员。”她把照片翻过来。','半截新车票。黑石屿，六点整。'],
  ['d0','第一班车','一九七八年的那个早晨，爷爷把竹篮抱在膝上，坐了靠窗的位置。每过一道弯，篮子里就叮当响。','“带这么多空瓶子去卖呀？”司机问。'],
  ['d1','海退了几步','下了车，他跟着海水往前走。刚掀起一块石头，脚背就被什么东西轻轻敲了一下。','“哎，借过！”'],
  ['d2','比我还急','那只小蟹横穿过他的脚背，一头钻进隔壁的石缝里。爷爷等了很久。','他把石头放回原处。两只眼睛又从底下升了起来。'],
  ['d4','借来的教室','回程的车上，瓶子不响了。第二天，他在小学借了两张课桌，摆上十二件展品。','一个孩子问，“下次能带我们去看看它的家吗？”'],
  ['d0','留给我的座位','阿潮在电话那头笑了。“那是我问的。明早你也来吧，我给你留个靠窗的位置。”','我把半截车票夹回日记，定好闹钟。']
]
const breathingForest=[
  ['d4','第十三件展品','展柜背板上还夹着一张小纸条。孩子们给爷爷出了道难题。','“老师，你见过会走路的鱼吗？”'],
  ['e0','海上有片森林','几年后，一封从白鹭滩寄来的信把爷爷带到了南方。船拐过河弯，小路就没了。','林伯说，“等一等，路还在水底下。”'],
  ['e1','第一双脚印','泥地露出来，先有一串浅浅的印子。一条鱼撑着两只小扇子，从木头后面探出头。','爷爷在纸上画了两笔。又把「脚」改成了「鳍」。'],
  ['e2','谁在招手','不远处，一只大螯慢慢举了起来。爷爷也冲它摆了摆手。','“它到底在跟谁打招呼呢？”'],
  ['e3','第三个下午','第一天他画了一只蟹。第二天他在旁边添了一个洞。第三天，纸上密密麻麻，全是树根、潮沟和邻居。','“纸不够大了。”'],
  ['e0','等路浮出来','阿潮从旧课桌的抽屉里抽出一张新寄存单。寄件人是爷爷，收件人是白鹭滩的林伯。','包裹里那本调查手册，跟这趟航行有什么关系？']
]
const chapters=[
  {film:opening,title:'序章 · 回到海边',date:'留给你的信',text:'丫头，爷爷跟着「小满号」去雾灯群岛了。海图上有一块空白，我想知道退潮时那里会露出什么。小屋托你照看，红线钥匙还有一把锁能开。沙铲换了新柄，等我回来，咱俩比比谁挖的蛤蜊大。'},
  {film:summer1978,title:'第一章 · 沙子下面的秘密',date:'1978 年 6 月 12 日　晴',text:'今天终于买了一把属于自己的铲子。以前总觉得退潮后的沙滩什么都没有，直到有人告诉我，沙子也会呼吸。如果看见两个挨在一起的小孔，轻轻挖开，说不定就会找到晚餐。',clue:189,margin:'雾一起，趁潮落，找找伏在沙底的牙鲆。'},
  {film:firstBus,title:'第二章 · 石头下的住客',date:'1978 年 8 月 3 日　微风',text:'并不是每块石头下面都有螃蟹。但每块石头下面，都可能是某个小家伙的家。看完以后，记得把石头放回原来的地方。',clue:191,margin:'风把海带梳向一边时，叶子底下有把小扇子。'},
  {film:breathingForest,title:'第三章 · 会呼吸的森林',date:'1983 年 5 月 21 日　雨歇',text:'第一次来到这里的时候，我还以为自己走进了一片森林。直到脚下的泥地开始冒泡，树根之间出现了一条会走路的鱼。原来森林也可以长在大海里。',clue:194,margin:'雨里有金色的鳍。河口大潮时，盘根下还有剪刀一样的尾巴。'}
]
const memories=[
  ['小时候的夏天','那年你坚持要自己提桶。走了半里路，桶里只剩一只鞋。'],
  ['窗外的月牙湾','这扇窗朝东。每年夏天的第一道光，总落在这本日记上。'],
  ['沙下的居民','第一次看懂沙子的呼吸。我在爷爷的笔迹旁，描下了自己的第一枚贝壳。'],
  ['逃跑的小家伙','我往前走，它往旁边跑。照片上留下了两行交错的脚印。'],
  ['第一次收笼','爷爷说，收笼时要慢。水滴落完，就能看清网里藏着几对长须。'],
  ['海边的晚餐','小葵记得，爷爷和小满号的轮机员吃完面，赶了去黑石屿的早班车。半截车票就粘在照片背面。'],
  ['清晨六点的巴士','隔了这么多年，靠窗的座位还是会被第一束阳光照到。','d0'],
  ['石头下的住客','仔细看，石头底下还伸着一对小眼睛。','d2'],
  ['爷爷的第一件标本','木盒底下写着日期、潮位，还有那天一起出门的小伙伴的名字。','d3'],
  ['只有十二件展品的博物馆','最前排的孩子是阿潮。他帮我装回抽屉时，摸出一张寄往白鹭滩的单子。','d4'],
  ['风中的扇贝','海带一抬头，一柄粉红色的小扇子露了出来。','d5'],
  ['退潮才有的路','白鹭比我们先到。水刚退，它已经沿着潮沟走出好远。','e0'],
  ['会走路的鱼','我没敢出声，怕这条小鱼又跳回水里。','e1'],
  ['泥滩上的招呼','我在纸上画下一只高举的大螯，旁边是它的洞口。','e2'],
  ['月下的盘根','灯笼往树根里照了照，两把大钳子正夹着月亮的倒影。','e4'],
  ['迟到的调查手册','林伯翻到末页。老周画的气瓶旁多了一行新字。出航前，去星砂礁找阿岚试电台。','e5'],
  ['纸不够大了','我把整面展墙留给了那三个下午。爷爷，树根和潮沟也放得下了。','e3']
]
const earlyTasks=[
  ['home','尘封的小屋','带上钥匙，回到爷爷的海边小屋。'],
  ['letter','书桌上的日记','在屋里翻开皮面日记，读一读夹在里面的信。','home',0],
  ['captain','熟悉的陌生人','去海港市场和渡船船长阿潮聊聊照片。','letter'],
  ['rack','爷爷的旧工具','回小屋从工具架领取爷爷的沙铲。','captain'],
  ['shore','再次听见海浪','从家里出门，回到月牙湾的沙滩。','rack',1],
  ['clam','会呼吸的沙子','在月牙湾找两个挨在一起的小孔，用沙铲亲手挖到{0}。','',2],
  ['razor','细长的秘密','寻找细长的孔缝，亲手挖到一只{1}。','clam'],
  ['crab','沙滩上的逃犯','在月牙湾用手套追到{48}。看见它横跑时再点一下。','',3],
  ['sale','第一桶金','在市场出售收获，累计赚到 200 金币。记得留出晚餐的贝类。'],
  ['net','一张旧渔网','在市场检查已有地笼，或购买、升级地笼。'],
  ['shrimp','明天的惊喜','在月牙湾新投一只地笼，等它成熟后收获虾。旧笼请先收回。','net',4],
  ['moon','月光下的沙滩','留在月牙湾直到 18 点，或在夜间重新来到这里。'],
  ['supper','小葵的晚餐','带{materials}去市场找小葵。受保护的个体会留在背包里。','razor',5],
  ['tidy','让光照进旧馆','走进海洋博物馆，扫掉梁上的蛛网，修好窗户，再洗净两口旧水箱。'],
  ['watch','守株待兔','惊动{48}后，站在洞口附近等它重新探头。','',null,true],
  ['headlamp','第一束灯光','在市场买头灯，18 点后点小地图下的头灯开灯。试着停在水边，看看{8}会不会游过来。','',null,true],
  ['fog','雾里的影子','顺着日记的提示，在月牙湾海雾中捕到{189}。','',null,true]
]
const reefTasks=[
  ['ticket','靠窗的位置','到市场找阿潮，问问照片背面的早班车。'],
  ['bus','清晨六点','从别处在 06:00–08:59 乘沿海巴士去黑石屿。可用阿潮的车票等到六点出发。','ticket',6],
  ['lowMark','露出的潮池','低潮时在黑石屿岸边记下水线。','bus'],
  ['highMark','没过的石阶','高潮时在黑石屿同一片海岸再记一次水线。','bus'],
  ['underRock','石下追踪','在黑石屿翻开石头，抓到石下的蟹。手动、自动均可，地笼和潮池不算。','bus',7],
  ['snails','两种螺','在黑石屿收集蚝床的{21}和岩面的{22}，各一种。手动、自动均可。','bus'],
  ['rockKinds','三位房客','在黑石屿捕获三种不同的蟹，手动、自动、地笼都算。重复的品种只记一次。','bus'],
  ['caseCrab','木盒里的蟹','用黑石屿的蟹制作一件标本。已制作的可在家中重新题签。','bus',8],
  ['register','五张展签','捐赠五种不同的黑石屿生物。已捐的可在礁石展厅逐件核对展签。','bus'],
  ['reefHall','两张课桌','把两张旧课桌拼成展柜，摆好五个展示瓶，挂上核对过的五张展签。','register',9],
  ['replaceRock','原来的位置','手动翻开黑石屿的石头。空石可直接再点一次；有蟹就等它躲回去，再点「放回原位」。也可在日记中放回。','bus',null,true],
  ['windShell','风里的扇子','在起风的黑石屿亲手找到{191}。','bus',10,true]
]
const forestTasks=[
  ['ranger','护林人的约定','在市场找林伯问问那本调查手册。'],
  ['estuary','退潮才有的路','乘渡船前往白鹭滩。','ranger',11],
  ['walker','会走路的鱼','白天在白鹭滩的倒木间亲手捕获{27}，记得带鱼叉。','estuary',12],
  ['still','洞口的第三分钟','白天靠近招潮蟹，等它躲进洞再探头。站在附近别动，先卸下静步羽。','estuary',13],
  ['fiddlers','谁在招手','白天在白鹭滩亲手捕获三种不同的招潮蟹。自动赶海和地笼不计入，重复品种只记一次。','estuary'],
  ['greenCrab','月下的盘根','18:00 至次日 06:00，在白鹭滩盘根间亲手捕获{6}，需要Ⅱ级手套。','estuary',14],
  ['basket','送去护林站','将{materials}交给林伯，留作巡林的午餐。请先解除个体保护。','estuary'],
  ['stew','多添一副碗筷','在小屋厨房将一条鱼和一只虾一起烹饪，给林伯留一碗。','estuary'],
  ['manual','三个下午','把调查结果带给林伯，取回爷爷的手册。','basket',15],
  ['forestHall','一整片森林','按林伯的手册接通潮沟水泵，架起红树展墙，摆好调查桌。','manual',16],
  ['clawSides','两边的招呼','白天等不同洞口的招潮蟹探头，各记一次画面左侧和右侧的大螯。','estuary',null,true],
  ['goldFin','雨里的金色','白鹭滩下雨时，在树根间亲手捕获{193}。','estuary',null,true],
  ['forkTail','潮沟的来客','等白鹭滩的河口大潮到来，在盘根间亲手捕获{194}。','estuary',null,true]
]
// Each coastal folio carries its own strip, field clues and keepsake photographs.
// Image codes point at panels in the same atlas used by the chapter's film.
const lastFolios=[
  {title:'第四章 · 海面之下',date:'1986 年 7 月 9 日　晴',clue:196,clues:[195,196],
   text:'在海边住了这么久，今天才头一回从水底望见自己的船。船底补过的那块白漆，原来从这里看，像一小片云。老周给我比了个手势。我们在云底下等到天黑。',margin:'星砂礁夜里九点的粉雪。先听预报，再跟着卵束往上看。',
   film:[
    ['e5','一阵沙沙声','老周画的气瓶旁，爷爷新添了一行字。我照着号码调频，耳机里只有沙沙声。','“是小满号的频道。”阿岚说，“出发那天，是我跟他试的电台。”'],
    ['f0','一副旧面镜','阿岚把面镜扣到我眼前。“我爸给你爷爷上第一课，用的也是这副。”','我问她第一课学什么。'],
    ['f1','水里的云','隔着镜片，海面轻轻晃动。我的呼吸变得好响，一串银泡从耳边滚过去。','“学着回头看。记住船在哪里。”'],
    ['f2','那一小块海','小时候，爷爷画的海总是蓝的。可他的水下笔记里，第一盒用完的颜料偏偏是橘红。','海葵里，一张小脸正往外瞧。'],
    ['f4','没拍成的照片','老周的相册里，白天的照片排得满满当当。到了晚上九点，突然空了一个位置。','阿岚说，“那一晚，他俩连按快门都忘了。”']
   ],
   photos:[['第一次呼吸','气泡上面，船还在原处。阿岚说，每次回来都要给自己留点余量。','f1'],['海葵与小丑鱼','躲进去又探出来。原来爷爷的橘红颜料都用在这里了。','f2'],['藏在珊瑚下的触角','我以为是两根细树枝，直到它们同时转过来。','f3'],['夜潜','手电筒一关，我们都在海里多待了一会儿。','f4'],['向上飘的雪','我也忘了按快门。这一张，是阿岚替我们拍的。','f5']]},
  {title:'第五章 · 沉船里的信',date:'1996 年 8 月 17 日　阴',clue:44,clues:[197,198],
   text:'第三次潜入那艘沉船。老周说驾驶室旁边住着一条很大的海鳝。我们约好下次带上相机。我有封信想给他看，先放在船舵下的防水盒里。',margin:'蓝鲸湾午夜看鳝洞，甲板的罗盘指向沙底。锈钥匙卡在平鱼旁边。',
   film:[
    ['f5','雪停了','阿岚把新照片覆在旧相纸上。两张照片的右下角，都有一块像鲸尾的礁石。','“小满号最后一次清楚的通话，就在这块礁石旁边。”'],
    ['g3','十年前','老照片里，桌珊瑚一层叠着一层。爷爷拿铅笔描过它们的边缘，数到第四十七层。','新照片里，那一片只剩灰白的底。'],
    ['g2','年轻的潜伴','“我爸说，那天你爷爷把网兜留在了船上。”两个人背着气瓶，笑得东倒西歪。','他们把一艘老沉船当作海底邮局。'],
    ['g1','没寄出的信','老周说，船舵下的防水盒里有封老信。信封背面抄着一位研究员的地址，她负责接收远洋船报。','“要是罗盘还在，顺着针尖找找看。”'],
    ['g0','蓝鲸湾','绳子垂进深蓝色的水里。甲板向一侧倾斜，成群的鱼从长满海绵的窗框里进进出出。','我忽然很想知道，那天爷爷究竟写下了什么。']
   ],
   photos:[['沉船的轮廓','从上面看去，它像一头伏在海底的鲸。','g0'],['深蓝居民','船上的门早就不在了，住客们却一个也没走。','g1'],['年轻的潜伴','阿岚在照片背后认出了父亲的字。两个人约好，十年以后再来。','g2'],['十年前的珊瑚礁','把旧照放在窗前，铅笔勾过的地方，恰好透进来一点光。','g3'],['爷爷的信','老周，十年后，我还想带我的孙辈，亲眼看看这片海。','g5']]},
  {title:'第六章 · 海洋的另一边',date:'2001 年 10 月 2 日　有雾',clue:165,clues:[199,200],
   text:'艾玛拿尺子量了五条海带鲈，一条也没有带回去。她说，明年这个时候，还会有人来量。要是把这张纸夹在我的日记里，那个人该怎么办呢？我沿着线，把这页纸撕了下来。',margin:'巨藻湾下午三点，斑纹从藻冠下经过。拍完照，记得留一条回去的路。',
   film:[
    ['g5','信封上的地址','我照着信封背面的地址，给艾玛写了信。回电里有一段断断续续的录音。','“……小满号……转往北汊……”我认得爷爷的声音。'],
    ['h0','等了许多年的回信','艾玛举起一本厚得合不上的夹子。最上面，歪歪扭扭画着两只黄色的胶鞋。','“你爷爷把它寄来给我们当封面了。”'],
    ['h1','另一片森林','我认出了和白鹭滩相似的光。只是这里，头顶是一片摇晃的海，树梢长在浪里。','一条小鱼沿着金色的叶子，游过我的视线。'],
    ['h3','一条空行','调查表从二十多年前一直填到去年。每一行都有不同的字迹，同一个日期。','“今年这行，留给你。等填好了，一起听听北汊传来的船报。”']
   ],
   photos:[['太平洋的另一边','靠岸时雾还没有散。有人在码头上，举着一张我小时候的画。','h0'],['叶片的住客','我沿着海带的叶脉找，差一点把蟹脚也当作叶脉。','h2'],['第五条海带鲈','这一行是我的字。下一行我也留空了。','h3'],['回到绿光里','它从我身边滑过去，很快就看不清身上的斑点了。','h4'],['这么多双手','桌子两头都站满了人，每个人都替爷爷守着一页纸。','h5']]},
  {title:'第七章 · 岩浆冷却之后',date:'2008 年 6 月 24 日　晴',clue:202,clues:[201,202],
   text:'从前滚烫的岩浆，如今踩上去已经冰凉。裂缝里长出珊瑚，珊瑚间又游来了鱼。如果博物馆真能建好，最后一座海洋展厅，我想留给这里。',margin:'熔岩角的玄武岩缝里藏着一颗黑宝石。标好蓝色夜光潮的日子，带上Ⅱ级手套。',
   film:[
    ['h5','桌子底下','艾玛把老照片翻过来。图纸的一角垂到了桌子底下，露出七个小方格，最末一格被涂黑了。','“留意这个黑色的角。雾灯群岛北汊的船报都由熔岩角转发。”'],
    ['i0','新生的海岸','熔岩流抵达大海的地方，浪花把黑石头洗得发亮。爷爷在这里，磨穿了两双鞋底。','他要找一枚有龟甲花纹的宝螺。'],
    ['i1','一盒空位','四种贝壳的轮廓，一张张描在薄纸上。木盒却是空的。','“等我找到它，一定把它放在正中央。”'],
    ['i3','一行改过的字','这句话后来被划掉了。边上写着一个涨潮的日期，还有一行很小的字。','“夜光潮的晚上，去找守电台的阿潮。”']
   ],
   photos:[['黑色的海岸','石头上的小孔连成了一条路，一直伸向海里。','i0'],['四种花纹','我把纹路描在薄纸上，合在一起，像一床拼花的小被子。','i1'],['玄武岩下','鲜红的触角在黑石头底下，轻轻扫过我的手套。','i2'],['被点亮的海','我用指尖轻轻划了个圈。蓝色的小星星顺着水波游走了。','i4'],['留在原处的宝石','爷爷也在这里停下过。他拍了一张照，把它留在原处。','i5']]},
  {title:'终章 · 最后一张照片',date:'没有写日期的一页',text:'七座展厅已经画完了。门口还有一间，窗朝东，早上很亮。请留一张桌子、几把椅子。要是有人带来新的故事，坐下来慢慢听。',margin:'第八展厅，留给那些曾经来到海边的人。',
   film:[
    ['i5','第七张图纸','我把最后一张图纸放到窗前。纸上的针孔透过光，正好和另外六张接成一圈。','边上是阿潮刚抄来的电文。“小满号，全员平安。请告知开馆日期。”'],
    ['j0','没有水的展厅','这里连一只水族箱都没有。阿潮推开窗，问我还记不记得小学教室里的那两张桌子。','“那回最热闹的地方，就是桌子旁边。”'],
    ['j1','掉了一只的鞋','小葵从柜子里翻出两只旧胶鞋。一只装着沙子，另一只装着卷得细细的图纸。','上面写着，“第八展厅，留给那些曾经来到海边的人。”'],
    ['j2','最后的四个相角','我把朋友们寄回的纸页按年份理好。日记终于合不上了。','我请阿潮回电。“开馆那天，给你留第一个讲解的位置。”']
   ],
   photos:[['朝东的空屋','早晨的光，把窗框印在还没有挂画的墙上。','j0'],['那双胶鞋','小桶里掉的那只鞋，一直被爷爷好好收着。','j1'],['第八展厅','来过海边的人，都在这里留了一点东西。','j2'],['开门的那一刻','小朋友们蹲在红树林前。林伯也蹲下了。','j3'],['今天，海洋博物馆开馆了','爷爷站在阿岚身后逗我们笑。这一张，终于可以贴进那四个相角了。','j4'],['跟紧点','“跟紧点。”小时候总是他这样喊我。今天我牵着他的手，带他认每一个展厅。','r1']]}
]
chapters.push(...lastFolios)
memories.push(...lastFolios.flatMap(c=>c.photos))
const coralTasks=[
  ['lesson','阿岚的第一课','在港口听阿岚讲面镜的来历，检查潜具。'],
  ['firstDive','第一次呼吸','从其他海岸搭快艇潜入星砂礁。','lesson',17],
  ['reserveAir','给回程留点气','在星砂礁消耗一些氧气后，趁有余氧从地图主动返回月牙湾。','firstDive'],
  ['clown','橘红色的颜料','在星砂礁海葵间亲手捕获{32}。','firstDive',18],
  ['antenna','桌下的长须','在星砂礁桌珊瑚下用Ⅱ级抄网捕获{10}。','firstDive',19],
  ['station','礁上的清洁站','在星砂礁清洁站捕获{34}或{38}。','firstDive'],
  ['sixFish','一页六条鱼','亲手捕获六种星砂礁鱼类，重复品种只记一次。','firstDive'],
  ['nightDive','夜潜','入夜后在星砂礁亲手捕获任一生物。','firstDive',20],
  ['tiger','夜里的斑点','03:00–06:00 在星砂礁用Ⅲ级手套寻找{39}。','firstDive'],
  ['snow','向上飘的雪','预报珊瑚排卵时潜入星砂礁，点海面上的事件名称，静静看一会儿。','firstDive',21],
  ['coralHall','从水底望上去','安装循环管和补光灯，复原垂直珊瑚礁，陈列阿岚的潜水盔。','reserveAir'],
  ['angel','条纹日光','晴朗白天在星砂礁扇珊瑚旁找到{195}。','firstDive',null,true]
]
const wreckTasks=[
  ['comparePrint','失去的四十七层','找阿岚把新旧照片叠起来，看一看礁石的变化。','',25],
  ['ship','第二根引导绳','装备Ⅱ级潜具，搭潜水船到蓝鲸湾。','comparePrint',22],
  ['deckFish','甲板上的鱼群','亲手捕获三种生活在沉船甲板上的鱼。','ship'],
  ['flatfish','沙地上的眼睛','在蓝鲸湾辨认伪装，捕获{46}或{150}。','ship'],
  ['moray','舷窗里的住客','午夜 00:00–03:00 带Ⅲ级鱼叉去蓝鲸湾鳝洞找{44}。','ship',23],
  ['compass','破罗盘','在蓝鲸湾搜查沉船甲板，翻看鱼群背后的船板。','ship'],
  ['keyRust','生锈的钥匙','顺着罗盘，在蓝鲸湾的沙底伪装处搜寻。','compass'],
  ['bridge','驾驶室的门','带着钥匙回到沉船甲板，打开驾驶室。','keyRust'],
  ['letterBox','防水盒','再搜一次甲板，在驾驶室船舵下翻找防水盒。','bridge',26],
  ['deliverMail','迟到的信','带信去找阿岚，领取老周的水下相机。','letterBox',24],
  ['wreckHall','海底邮局','调试深水监视屏，固定船舵，把来信封入深海展厅的玻璃罩。','deliverMail'],
  ['tuna','暖流的尾巴','暖流过境时在蓝鲸湾捕获{198}。','ship',null,true]
]
const kelpTasks=[
  ['emma','信封上的地址','在市场与研究员艾玛见面，取得调查邀请。'],
  ['crossing','远洋船票','从其他海岸支付船票，乘远洋科考船抵达巨藻湾。','emma',27],
  ['kelpCrab','叶片的住客','在巨藻湾缠结的藻叶间亲手找到{54}。','crossing',28],
  ['abalone','藏在石背','在巨藻湾记录一种鲍，{171}、{172}或{56}。','crossing'],
  ['threeSeas','三片海的鱼','在任意三个不同的海域各亲手捕获一种鱼。','crossing'],
  ['bassStudy','五条海带鲈','在巨藻湾亲手捕获五条不同的{49}，长度和体重会自动写入表格。调查后可售卖或放归。','crossing'],
  ['reportBass','一行空白','向艾玛提交五条海带鲈的测量记录。','bassStudy',29],
  ['shark','回到绿光里','15:00–18:00 在巨藻湾藻冠找到{165}，用Ⅲ级鱼叉捕获后，在背包里给这一个体拍照放归。','crossing',30],
  ['homeGift','风里的故乡','送艾玛一个月牙湾特产「贝壳风铃」，会消耗这件纪念品。','emma'],
  ['studyBook','一起画图的人','带着各地记录去找艾玛，收回海外调查笔记。','reportBass',31],
  ['kelpHall','藻叶间的光','在巨藻林展厅安装造流泵、架起显微镜，挂上历年的测量表。','studyBook'],
  ['seaHare','雾中长耳朵','海雾中在巨藻湾捕获{199}。','crossing',null,true],
  ['sardines','银色的河流','冷水上涌期间在巨藻湾捕获{200}。','crossing',null,true]
]
const lavaTasks=[
  ['island','黑色的海岸','乘海岛航班到熔岩角，沿着熔岩岸开始调查。','',32],
  ['basalt','石头上的小孔','在熔岩角的玄武岩缝亲手捕获一种生物。','island'],
  ['cowries','四种花纹','本章亲手收集四种宝螺。熔岩角之外，星砂礁和蓝鲸湾也有。','island',33],
  ['spiny','岩下的红触角','在熔岩角用Ⅱ级抄网寻找{62}。','island',34],
  ['nightKinds','灯光的尽头','在熔岩角夜间亲手捕获三种不同生物。','island'],
  ['blueDate','在日历上画颗星','在电视上查熔岩角，标记蓝色夜光潮。已标记的日子可在日历确认。','island'],
  ['blue','被点亮的海','蓝色夜光潮期间潜入熔岩角，点事件名看海水发光。','blueDate',35],
  ['shellFate','爷爷的宝石','见过夜光潮后，在蓝色夜光潮期间亲手取得{202}，再决定它的去处。','blue',36],
  ['blueprint','空盒的夹层','带着宝螺的照片找阿潮，取出最后一张图纸。','shellFate'],
  ['lavaHall','最后一座海洋展厅','按图纸架起玄武岩拱门，调好夜光灯，装上宝螺陈列柜。','blueprint'],
  ['wrasse','阳光里的彩带','晴天白昼在熔岩角捕获{201}。','island',null,true]
]
const lastTasks=[
  ['windowRoom','第八间屋子','在博物馆打开朝东的门。','',37],
  ['beachHall','补齐第一张图','修好月牙湾旧缸，安放爷爷最早的展品，再为开馆大厅吊装鲸骨。','windowRoom',38],
  ['rollCall','写下它们的名字','核对图鉴与馆藏，发现至少 120 种生物，实际捐赠至少 80 种。','windowRoom'],
  ['invite','多放几把椅子','邀请阿潮、小葵、阿岚、林伯和艾玛到开馆日帮忙。','windowRoom'],
  ['curate','第八展厅','在空屋里亲手陈列旧照片、书信、工具与调查记录。','beachHall',39],
  ['openDoors','开门吧','确认开馆准备，在第八展厅打开大门。','curate',40],
  ['guest','门口的声音','回第八展厅，去迎接一位刚下船的客人，带他参观博物馆。','openDoors',42],
  ['groupPhoto','还少了一件事','回到第八展厅，把相机交给阿岚，拍下开馆合影。','guest',41],
  ['writeLast','轮到我了','在日记最后一页，写下属于你的第一篇手记。','groupPhoto']
]
const lastGoals={sixFish:6,deckFish:3,threeSeas:3,bassStudy:5,cowries:4,nightKinds:3,invite:5,curate:4}
const lastRequirements={
  coralHall:['clown','antenna','station','sixFish','nightDive','tiger','snow'],
  wreckHall:['deckFish','flatfish','moray'],studyBook:['kelpCrab','abalone','threeSeas','shark','homeGift'],
  blueprint:['basalt','cowries','spiny','nightKinds'],openDoors:['rollCall','invite']
}
const lateSpecies={
  clown:[32],antenna:[10],station:[34,38],tiger:[39],angel:[195],deckFish:[42,141,145,146,151],flatfish:[46,150],moray:[44],tuna:[198],
  kelpCrab:[54],abalone:[171,172,56],bassStudy:[49],shark:[165],seaHare:[199],sardines:[200],
  cowries:[64,188,136,137,39,154,202],spiny:[62],shellFate:[202],wrasse:[201]
}
const goals={...lastGoals,sale:200,snails:2,rockKinds:3,register:5,fiddlers:3,clawSides:2}
const prerequisites={...lastRequirements,reefHall:['lowMark','highMark','underRock','snails','rockKinds','caseCrab'],manual:['walker','still','fiddlers','greenCrab','stew']}
// Short marginalia stay separate from the checklist and never reveal a later clue.
const taskNotes={
  home:'门环上还挂着那截红线。小时候我够不着门锁，爷爷就把线留得很长。',
  letter:'爷爷把寄给我的信夹在扉页。邮票那一角，画了一艘两扇舷窗的小船。',
  captain:'阿潮认船靠汽笛，认我却靠照片里那顶歪歪扭扭的草帽。',
  rack:'铲柄比我记得的长了一截。爷爷还记得，我早就不是那个提不动桶的小孩了。',
  shore:'先别急着往前走。回头看看，能从这里认出小屋那扇朝东的窗吗？',

  clam:'爷爷在两个小孔旁各画了一支箭头。一支指向沙里，一支指向海面。',
  razor:'那条细缝像铅笔轻轻划了一下。我给它画了个圈，浪花马上把圈擦掉了。',
  crab:'我在日记上画了一排向左的箭头。这是我第一次输给一只横着跑的小家伙。',
  sale:'爷爷第一本账簿的最后一行，写着“给展柜买玻璃，还差三碗面的钱”。',
  net:'旧地笼的每处破口都补过，颜色深浅不一，像一张走过许多地方的地图。',
  shrimp:'爷爷在浮标上打了两道结。从岸上看，像水面伸出一对小耳朵。',
  moon:'我把手电筒关了一小会儿，才发现海上也有一条回家的路。',
  headlamp:'爷爷说，别追着那两根细须跑。把灯打开，脚步放轻，等水面自己动起来。',
  supper:'小葵的面馆一直留着靠窗那桌。从那里正好能看见车站。',
  tidy:'旧馆最亮的东西是一根蛛丝。窗子一开，它就从房梁一直亮到地板。',
  watch:'我学爷爷，把鞋尖埋进沙里。等得差点打盹时，洞口终于动了一下。',
  fog:'雾里分不清水面和天。我只好低头，慢慢辨认沙里的轮廓。',

  ticket:'车票上那个小月牙是司机剪的。阿潮说，老剪票钳一直没换过。',
  bus:'早班车靠窗的那块玻璃上，有人用指尖画了一只小螃蟹。',
  lowMark:'我把最高的那块黑石当作起点，免得下次来找错地方。',
  highMark:'同一段石阶，早晨我数到七，海水上来后只剩两级。',
  underRock:'爷爷的速写上只有半只蟹。旁边批了一行小字，“另半只跑了”。',
  snails:'一只贴在蚝床上，一只紧挨着岩面。先认住处，再对照螺壳。',
  rockKinds:'爷爷给三位房客各留了一格。同一种蟹，个头相差再大也只占一格。',
  caseCrab:'旧标本盒背后贴着一张纸，写着地点、潮位和同行人的名字。',
  register:'阿潮还记得第一张展签。那是他用练习本的背面裁出来的。',
  reefHall:'两张桌子拼好以后，我摸到了桌底一排歪歪扭扭的乘法口诀。',
  replaceRock:'石头背面湿漉漉的。记住哪面朝上，给躲在下面的小家伙留一块阴凉。',
  windShell:'起风时，爷爷会把速写本压在膝盖上，专等海带被吹向一边。',

  ranger:'林伯习惯把收到的包裹放在高架上，免得潮气洇花了纸上的字。',
  estuary:'白鹭落脚的地方，过一会儿就能走人。林伯让我先跟着鸟看路。',
  walker:'爷爷把速写里的“脚”涂掉，改成“鳍”。那两个字还透过薄纸印在下一页。',
  still:'第一分钟我看洞口，第二分钟我看自己的影子，第三分钟，洞口开始看我。',
  fiddlers:'林伯把手册分成三栏，叫我给每种蟹画一只大螯。画到第二栏，我才发现上一只又跑回来了。',
  greenCrab:'爷爷提灯照着盘根，我负责数影子。有两道影子忽然合在了一起。',
  basket:'林伯说，巡林的人回来得晚，锅里得留点能尝出海味的东西。',
  stew:'厨房最下面那格抽屉里，收着一双比别的都长一点的筷子。那是林伯的。',
  manual:'第三天下午的画一直延伸到纸背。把纸摊开，两条潮沟刚好接在一起。',
  forestHall:'林伯让我蹲下来再看展墙。“这才是孩子们看见的高度。”',
  clawSides:'把画面从中间对折，看看那只大螯落在哪一边。左右各留一张速写。',
  goldFin:'雨点把倒影打碎了。树根下有一小片金色，却逆着水纹游了过去。',
  forkTail:'大潮把水送到更深的树根下面。林伯在图上画了一把小剪刀。',

  lesson:'阿岚把面镜递给我。镜带上缝着老周的姓，针脚和爷爷补地笼的一模一样。',
  firstDive:'第一次从水下看自己的船，我终于明白爷爷为什么在海里画了一朵白云。',
  reserveAir:'阿岚把记录本分成去程和回程两栏。回程那一栏，她总是先画好。',
  clown:'爷爷把橘红色用得只剩笔头。翻到下一页，我知道颜色都去哪儿了。',
  antenna:'珊瑚铺开像一张桌子。桌下伸出两根长须，轻轻碰了一下我的网沿。',
  station:'阿岚把这里叫作小诊所。她的画里，来访的鱼还排起了队。',
  sixFish:'速写本一面正好六格。爷爷说，画完一格就去找一种没见过的轮廓。',
  nightDive:'日间那片熟悉的珊瑚，入夜后像换了一批房客。',
  tiger:'手电筒扫过去时，我以为是枚光滑的花石子。回头一看，它挪过地方了。',
  snow:'老周的相册空了一格。原来有些夜晚，连举起相机都会忘记。',
  coralHall:'把灯装在最高的横梁上。从缸底向上看，也能看见船底那片白漆。',
  angel:'爷爷用尺子描过它的花纹，画完才发现，尺子也沾了蓝墨水。',

  comparePrint:'把两张照片对准同一块礁石。重合的边角里，有一大片再也对不上的白。',
  ship:'阿岚把旧照片装进透明袋。船一开，那块鲸尾形的礁石就露了出来。',
  deckFish:'船名早就看不清了。甲板上，鱼群还在一层一层地巡游。',
  flatfish:'这片沙地有两颗小石子，会一起转向我。',
  moray:'阿岚的地图上，船舷旁画着一扇小窗。她说那里的住客晚些才肯露脸。',
  compass:'罗盘停在同一个角度好多年了。爷爷喜欢拿它给海底邮局指路。',
  keyRust:'爷爷的钥匙柄各有记号。小屋那把缠着红线，这一把该是什么？',
  bridge:'透过倾斜的玻璃，我第一次看见爷爷和老周说的海底邮局。',
  letterBox:'老周说，他们约好了把信放在船舵下面。取走一封，再留下一封。',
  deliverMail:'阿岚把旧相机擦得很亮。她等这封回信，已经等了好些年。',
  wreckHall:'玻璃罩下留了一点空，刚好能让人看清信封背面的地址。',
  tuna:'暖流来的那几天，爷爷的观察表上总会多出一行飞快的斜线。',

  emma:'艾玛认出了信封上的旧门牌。研究站换了地址，她却一直没换呼号。',
  crossing:'雾还没散，码头上已经有人举起一幅画。画里那双胶鞋是我小时候画的。',
  kelpCrab:'我在叶片的边缘多描了一笔，那一笔突然自己走开了。',
  abalone:'爷爷画鲍的时候，把旁边那块石头也画了下来。我照着轮廓去找。',
  threeSeas:'把三个海岸的鱼画在同一页，旁边各留一行，记下看见它们的地方。',
  bassStudy:'艾玛在表头写了长度和重量。第五条下面，还给明年留了一行。',
  reportBass:'我的字迹紧挨着爷爷的。中间隔了许多页，也隔了许多年。',
  shark:'艾玛指着相机里的照片说，“要是明年又遇见它，我们就拿这张来比。”',
  homeGift:'风铃包装纸上画着月牙湾的灯塔。艾玛说她想听听小镇的风。',
  studyBook:'调查表边上挤满不同的笔迹。有人用铅笔，有人用蓝墨水，还有一行小小的蜡笔字。',
  kelpHall:'显微镜旁留了个空位，给下一个愿意坐下来记录的人。',
  seaHare:'雾里看不清远处的藻林，近处那对小耳朵倒格外显眼。',
  sardines:'第一道银光闪过时，我以为镜面反了光。接着整片水都亮起来了。',

  island:'阿潮把转报站的位置圈起来。地图上，黑色的岸线一直伸到纸外。',
  basalt:'爷爷的画里，岩壁上布满小孔。每个找到住客的孔，都被他点了一点红。',
  cowries:'四个拓印叠在一起，像小时候小屋里的那床拼花被子。',
  spiny:'我在石缝前停下。红色的触角越过裂缝，试探似的轻轻划了两下。',
  nightKinds:'手电筒只能照亮一小圈。爷爷每认出一种新住客，就把灯往旁边挪一点。',
  blueDate:'阿潮值夜班的日子，日历上都有一颗蓝星。我也学着画了一颗。',
  blue:'那晚的海图上，爷爷只写了五个字。“把灯关了看。”',
  shellFate:'盒子中央有一个空位。放一枚贝壳，还是一张照片，这次由我决定。',
  blueprint:'夹层里有七个针孔。阿潮把图纸举到灯下，电台也恰好响了。',
  lavaHall:'穹顶下最后一盏灯亮起来的时候，我给阿潮递去一张写着开馆日期的纸条。',
  wrasse:'太阳照到礁石的那一刻，一条彩带从黑色的石缝前掠了过去。',

  windowRoom:'红线钥匙在锁里转了半圈。门框上，六岁的我只比门把手高一点。',
  beachHall:'绕了七片海，我们又把第一口小水箱搬到了窗前。',
  rollCall:'每张展签后面都有一个日期。最早那张，墨迹已经被海水洇开了。',
  invite:'我沿着桌边数了两遍，还是多搬了一把椅子。',
  curate:'我把旧照片放低一点。这样当年的我也能踮起脚看见。',
  openDoors:'阿潮把校舍的铜铃挂在门口。门一推，像是又有一堂课要开始了。',
  guest:'门外有人先在门垫上跺了两下脚。我从小就认得这个声音。',
  groupPhoto:'爷爷说过，照片里要有人笑，得先想办法逗笑拿相机的人。',
  writeLast:'我把夹在书脊里的铅笔削好。末页那行日期，终于轮到我填了。'
}

const catchBySpecies={0:'clam',1:'razor',48:'crab',189:'fog',191:'windShell',27:'walker',6:'greenCrab',193:'goldFin',194:'forkTail'}
const handsOn=new Set([...Object.values(catchBySpecies),...Object.keys(lateSpecies),
  'fiddlers','sixFish','nightDive','basalt','nightKinds','threeSeas'])
const errandsByChapter=[earlyTasks.slice(0,5),earlyTasks.slice(5),reefTasks,forestTasks,coralTasks,wreckTasks,kelpTasks,lavaTasks,lastTasks]
const errands=errandsByChapter.flatMap((rows,chapter)=>rows.map(([id,name,hint,after,photo,optional])=>({
  id,name,hint,after,photo,optional,chapter,note:taskNotes[id],manual:handsOn.has(id),goal:goals[id]||1,requires:[after,...(prerequisites[id]||[])].filter(Boolean)
})))
// Targets are species IDs, not aliases or an inventory scan for task completion.
const dinnerItems=[[0,3],[1,2]]
const lunchItems=[[9,1],[31,2]]
const reefCrabs=[4,26,89,90,91],fiddlerIds=[5,28,97,98,99]
const taskSpecies={...lateSpecies,
  headlamp:[8],
  underRock:[4,26,89,90],replaceRock:[4,26,89,90],snails:[21,22],rockKinds:reefCrabs,
  caseCrab:reefCrabs,windShell:[191],walker:[27],still:fiddlerIds,clawSides:fiddlerIds,fiddlers:fiddlerIds,
  greenCrab:[6],basket:lunchItems.map(([id])=>id),goldFin:[193],forkTail:[194],
  clam:[0],razor:[1],crab:[48],watch:[48],fog:[189],supper:dinnerItems.map(([id])=>id)}
function taskIds(s,q){
  if(q.id==='shrimp')return trapCandidates(0,s.lv[4]).filter(id=>species[id].group==='虾类')
  return taskSpecies[q.id]||[]
}
function dinnerText(s,progress=false,items=dinnerItems){
  return items.map(([id,n])=>species[id].name+(progress?' '+expendable(s,id)+'/':' × ')+n).join('、')
}
const dinnerReady=(s,items=dinnerItems)=>items.every(([id,n])=>expendable(s,id)>=n)
function taskHint(s,q){
  return q.hint.replace('{materials}',dinnerText(s,false,q.id==='basket'?lunchItems:dinnerItems)).replace(/\{(\d+)\}/g,(_,id)=>species[id].name)
}
function neededForTask(s,id){
  // Reserve the dinner ingredients from chapter opening, even before the hand-in unlocks.
  if((id===165&&pendingQuest(s,'shark'))||(id===202&&pendingQuest(s,'shellFate')))return 1
  if(pendingQuest(s,'basket'))return lunchItems.find(([item])=>item===id)?.[1]||0
  if(s.story?.chapter!==1||s.story.done.supper!=null)return 0
  return dinnerItems.find(([item])=>item===id)?.[1]||0
}
const shovelLocked=s=>s.story?.chapter===0&&s.story.done.rack==null
function putAsideShovel(s){
  if(!shovelLocked(s))return
  s.story.shovelLevel=Math.max(1,s.lv[1],s.story.shovelLevel||0)
  s.lv[1]=0
  if(s.tool===1)s.tool=0
}
function beginStory(s){
  if(s.story)return false
  s.mode='story'
  s.story={chapter:0,fittings:{},done:{},sales:0,focus:'',photos:{},intro:0,opened:[s.time],finished:false,unseen:[]}
  putAsideShovel(s)
  return true
}
function restoreStory(s){
  const b=s.story
  if(!b||!chapters[b.chapter]||!b.done||!b.photos||!Array.isArray(b.opened)){
    s.mode='free';s.story=null
    return
  }
  // Earlier saves that already cleared chapter one keep their completed wing.
  if(!b.fittings){
    b.fittings={}
    if(b.chapter>1||b.chapter===1&&errands.every(q=>q.chapter!==1||q.optional||q.id==='tidy'||b.done[q.id]!=null))
      b.done.tidy??=b.opened[2]??s.time
  }
  // Previous editions went directly from opening the doors to the group photo.
  if(b.done.groupPhoto!=null&&b.done.guest==null){
    b.done.guest=b.done.groupPhoto
    b.photos[42]=b.done.groupPhoto
  }
  s.mode=b.finished?'free':'story'
  s.story={...b,unseen:Array.isArray(b.unseen)?b.unseen.filter(i=>memories[i]&&b.photos[i]!=null):[]}
  putAsideShovel(s)
  // v2.0.0 may contain a previously rolled beach. Migrate unsearched beds once.
  if(!Array.isArray(b.unseen)&&s.patches[0])reserveDinner({...s,site:0},s.patches[0])
}
function available(s,q){
  const b=s.story
  return !!b&&(q.optional?b.chapter>=q.chapter:b.chapter===q.chapter&&!b.finished)&&
    b.done[q.id]==null&&q.requires.every(key=>b.done[key]!=null)
}
const questDefs=Object.fromEntries(errands.map(q=>[q.id,q]))
const pendingQuest=(s,id)=>!!(s.story&&questDefs[id]&&available(s,questDefs[id]))
function diveLesson(s){
  if(s.mode!=='story'||!s.story||s.lv[5]>=3)return ''
  const {done}=s.story
  if(!s.lv[5]&&done.forestHall==null)return '第三章修复红树林展厅后获赠'
  if(s.lv[5]===1&&done.reserveAir==null)return '第四章完成余氧返航训练后可升级'
  if(s.lv[5]===2&&done.deliverMail==null)return '第五章把信交给阿岚后可升级'
  return ''
}
const nextChapter=s=>chapters[s.story.chapter+1]
const chapterReady=s=>!!s.story&&(!s.story.finished||!!nextChapter(s))&&errands.every(q=>q.chapter!==s.story.chapter||q.optional||s.story.done[q.id]!=null)
function turnPage(s){
  if(!chapterReady(s))return false
  const b=s.story
  b.focus=''
  if(!nextChapter(s)){
    b.finished=true;s.mode='free'
    s.site=0;s.air=null;delete s.position
  }else{
    b.chapter++;b.opened.push(s.time);b.museumNotice=b.chapter
    b.finished=false;s.mode='story';b.intro=0
    for(const id of chapters[b.chapter].clues||[[],[189],[191],[193,194]][b.chapter]||[]){
      if(!s.diaryClues.includes(id))s.diaryClues.push(id)
    }
    if(b.chapter===1&&s.patches[0])reserveDinner({...s,site:0},s.patches[0])
  }
  return true
}
// One event addresses one task. Newly enabled tasks must await another action.
function storyEvent(s,id,value){
  if(!pendingQuest(s,id))return false
  if(id==='headlamp'&&(!s.lamp||!s.lampOn||!dark(s.time)))return false
  const b=s.story,q=questDefs[id]
  if(['shore','clam','razor','crab','watch','shrimp','moon','fog'].includes(id)&&s.site!==0)return false
  if(id==='moon'&&!dark(s.time)||id==='net'&&!s.lv[4])return false
  if(id==='still'&&s.site!==2)return false
  if(fitPlans[id]&&fitCount(s,id)!==fitPlans[id].length-1)return false
  if(q.chapter>=4&&!expeditionStep(s,q,value))return false
  if(id==='ticket')s.gold+=sites[1].fare
  if(id==='bus'&&(s.site!==1||value%1440<360||value%1440>=540||value!==s.time-travelMinutes[1]))return false
  if(id==='estuary'&&s.site!==2)return false
  if(id==='lowMark'||id==='highMark'){
    if(s.site!==1||phase(s.time)!==(id==='lowMark'?0:2))return false
  }
  if(id==='greenCrab'&&!dark(s.time)||['walker','still','fiddlers'].includes(id)&&dark(s.time))return false
  if(id==='caseCrab'&&(!reefCrabs.includes(value)||!s.show[value]))return false
  if(id==='register'&&(!sites[1].ids.includes(value)||!s.donations[value]))return false
  if(id==='clawSides'){
    if(s.site!==2||dark(s.time)||![-1,1].includes(value))return false
    const sides=b.clawSides??=[]
    if(sides.includes(value))return false
    sides.push(value)
    if(sides.length<2)return false
  }
  if(id==='sale'){
    if(!(value>0))return false
    b.sales=Math.min(q.goal,b.sales+value)
    if(b.sales<q.goal)return false
  }
  if(['snails','rockKinds','register','fiddlers'].includes(id)){
    if(id!=='register'&&!taskSpecies[id].includes(value))return false
    const list=b[id]??=[]
    if(list.includes(value))return false
    list.push(value)
    if(list.length<q.goal)return false
  }
  if(id==='supper'||id==='basket'){
    const items=id==='basket'?lunchItems:dinnerItems
    if(!dinnerReady(s,items))return false
    for(const [item,n] of items)for(let i=0;i<n;i++)removeCatch(s,item)
    if(id==='supper')s.food[0]++
  }
  b.done[id]=s.time
  if(id==='forestHall'){
    s.lv[5]=Math.max(1,s.lv[5])
    s.layout.forestPrint=null
  }
  if(id==='rack'){
    s.lv[1]=b.shovelLevel||1
    s.tool=1
    delete b.shovelLevel
  }
  if(q.photo!=null){
    b.photos[q.photo]=s.time
    b.unseen.push(q.photo)
  }
  if(b.focus===id)b.focus=''
  return true
}
function storyShore(s){
  storyEvent(s,'shore')
  storyEvent(s,'moon')
}

function reefCatch(s,id,stone){
  if(s.site!==1||s.story?.chapter!==2)return
  if(stone&&taskSpecies.underRock.includes(id))storyEvent(s,'underRock')
  if(reefCrabs.includes(id))storyEvent(s,'rockKinds',id)
  if(taskSpecies.snails.includes(id))storyEvent(s,'snails',id)
}
function markStone(s,p){
  if(s.site!==1||p.bed!=='rock'||!pendingQuest(s,'replaceRock'))return false
  s.story.looseStone=s.time
  s.story.stoneIndex=patch(s).indexOf(p)
  return true
}
function canReplace(s,i){
  const b=s.story
  return s.site===1&&b?.looseStone!=null&&b.stoneIndex===i&&
    Math.floor(b.looseStone/180)===Math.floor(s.time/180)&&pendingQuest(s,'replaceRock')
}
function recordStoryCatch(s,p,manual=true){
  const id=p.id
  reefCatch(s,id,p.sign==='rock'&&p.opened)
  if(!manual)return
  if(s.story.chapter>=4&&species[id].latin)expeditionCatch(s,p)
  if(s.site===2&&fiddlerIds.includes(id))storyEvent(s,'fiddlers',id)
  const key=catchBySpecies[id]
  if(key)storyEvent(s,key)
}

// Spread unrecorded subjects across viable cover on a new tide. Never
// overwrite a weather visitor, a timed sighting or a searched patch.
function reserveSurvey(s,map){
  if(!s.story)return
  const targets=new Set()
  function add(key,ids){
    if(pendingQuest(s,key))for(const id of ids)if(!s.story[key]?.includes(id))targets.add(id)
  }
  if(s.site===1){
    add('underRock',[4]);add('snails',[21,22]);add('rockKinds',[4,90,91])
  }else if(s.site===2){
    if(dark(s.time))add('greenCrab',[6])
    else{
      add('walker',[27]);add('fiddlers',[5,28,97]);add('still',[5])
    }
    add('basket',[9,31])
  }
  if(s.site===3){
    add('clown',[32]);add('station',[34]);add('antenna',[10])
    add('sixFish',[32,37,40,115,118,123,119])
    add('cowries',[136,137])
  }else if(s.site===4){
    add('deckFish',[42,141,146,151]);add('flatfish',[150])
    add('cowries',[154])
  }else if(s.site===5){
    add('bassStudy',[49]);add('kelpCrab',[54]);add('abalone',[171])
  }else if(s.site===6){
    add('cowries',[64,188]);add('spiny',[62]);add('basalt',[186])
  }
  for(const id of targets){
    if(map.some(p=>p.id===id&&!wet(s,p)))continue
    const beds=map.filter(p=>substrates[p.bed].includes(id)&&!wet(s,p)&&!p.gone&&!p.checked&&
      (p.id==null||!targets.has(p.id)&&windows[p.id]==null&&!species[p.id].condition))
    const bed=beds.find(p=>p.id==null)||beds[0]
    if(bed){bed.id=id;bed.sign=species[id].sign}
  }
}

const hallKeys=['beachHall','reefHall','forestHall','coralHall','wreckHall','kelpHall','lavaHall']
// One persistent work order per chapter. The last fitting is the quest event.
const fitPlans={
  tidy:['掸掉梁上蛛网','补好漏风的窗','洗净两口水箱'],
  reefHall:['拼好两张课桌','摆上五个展示瓶','系好五张展签'],
  forestHall:['接通潮沟水泵','架起红树展墙','摆好林伯的调查桌'],
  coralHall:['铺设循环管','点亮珊瑚补光灯','装上黄铜潜水盔'],
  wreckHall:['调试深水监视屏','固定老船舵','给来信盖上玻璃罩'],
  kelpHall:['启动造流泵','架好显微镜','挂上历年测量表'],
  lavaHall:['拼起玄武岩拱门','调暗夜间照明','装好宝螺陈列柜'],
  beachHall:['给旧缸换上新玻璃','摆回爷爷的第一件展品','吊起大厅的鲸骨']
}
const fitCount=(s,key)=>s.story?.done[key]!=null?fitPlans[key].length:s.story?.fittings?.[key]||0
function fitMuseum(s,key,n){
  if(!fitPlans[key]||!pendingQuest(s,key)||n!==fitCount(s,key))return false
  if(n===fitPlans[key].length-1)return storyEvent(s,key)
  const b=s.story
  b.fittings??={}
  b.fittings[key]=n+1
  return true
}
const roomObjects=['旧照片','爷爷的信','旧沙铲','调查手册']
const fragmentNotes=[
  '月牙湾 · 两个呼吸孔。小葵的妈妈在页角写下了汤面的方子。',
  '黑石屿 · 课桌的尺寸。阿潮在背面补了第二条水线。',
  '白鹭滩 · 林伯在爷爷的蟹洞旁，添上了后来长出的红树。',
  '星砂礁 · 阿岚在粉雪旁标出了每年第一次观察的日期。',
  '蓝鲸湾 · 老周的信。相同的坐标，两片不同的珊瑚礁。',
  '巨藻湾 · 艾玛保存的调查表。第五条海带鲈下面，还有一行空白。',
  '熔岩角 · 七个方格围着一间小屋，窗户朝东。'
]
const collectedPages=s=>hallKeys.filter(key=>s.story?.done[key]!=null).length
function museumTotals(s){
  return [s.found,s.donations].map(list=>marineLife.reduce((n,a)=>n+(list[a.id]>0?1:0),0))
}
const wreckSteps=['compass','keyRust','bridge','letterBox']
const nextSalvage=s=>wreckSteps.find(key=>pendingQuest(s,key))
const markPhoto=(s,r)=>{
  const roll=s.story.roll??=[]
  if(!roll.some(item=>item.serial===r.serial))roll.unshift({...r,photographed:s.time})
}
function photograph(s,serial,release=false){
  const b=s.story,r=s.individuals.find(v=>v.serial===serial)
  if(b?.done.deliverMail==null||!r||release&&r.locked)return false
  if(release&&r.id===202&&b.shellSerial===r.serial&&pendingQuest(s,'shellFate'))return false
  if(release&&!removeCatch(s,r.id,r.serial))return false
  markPhoto(s,r)
  if(release){
    b.roll.find(v=>v.serial===serial).released=s.time
    if(r.id===165&&b.sharks?.includes(serial))storyEvent(s,'shark',serial)
  }
  return true
}
function expeditionStep(s,q,value){
  const b=s.story,id=q.id
  const inWater=site=>s.site===site&&s.air>0
  if(['firstDive','ship','crossing','island'].includes(id))return inWater(q.chapter-1)
  if(id==='reserveAir')return s.site===0
  if(id==='lesson')s.lv[5]=Math.max(1,s.lv[5])
  if(id==='blueDate')return s.plans.some(p=>p.date===value&&p.type==='sea'&&p.site===6&&seaEvent(p.date).end>s.time)
  if(id==='snow'||id==='blue')return inWater(q.chapter-1)&&!!currentEvent(s.site,s.time)
  if(wreckSteps.includes(id))return inWater(4)&&value===(id==='keyRust'?'flat':'wreck')
  if(id==='homeGift'){
    if(!s.souvenirs[0])return false
    s.souvenirs[0]=false
  }
  if(id==='shark')return b.roll?.some(v=>v.serial===value&&v.id===165&&v.released!=null)
  if(id==='shellFate'){
    const r=s.individuals.find(v=>v.id===202&&v.serial===b.shellSerial)
    if(!r||!['give','keep','release'].includes(value)||value!=='keep'&&r.locked)return false
    if(value==='give'){
      if(s.donations[202])return false
      s.gifts[202]=removeCatch(s,202,r.serial)
      s.donations[202]=1
    }else if(value==='release')removeCatch(s,202,r.serial)
    else r.locked=true
    markPhoto(s,r)
    if(value==='release')b.roll.find(v=>v.serial===r.serial).released=s.time
    b.fate=value
  }
  if(id==='rollCall'){
    const [known,given]=museumTotals(s)
    return known>=120&&given>=80
  }
  if(id==='openDoors')return collectedPages(s)===7
  if(id==='writeLast'){
    if(typeof value!=='string'||!value.trim())return false
    b.finalText=value.trim().slice(0,220)
    b.finalDay=day(s.time)
  }
  if(lastGoals[id]){
    const rows=b[id]??=[]
    if(id==='bassStudy'){
      if(value?.id!==49||!value.g||value.site!==5||rows.some(r=>r.serial===value.serial))return false
      rows.push({...value})
    }else{
      if(rows.includes(value))return false
      if(id==='invite'&&(!Number.isInteger(value)||value<0||value>4))return false
      if(id==='curate'&&!roomObjects[value])return false
      rows.push(value)
    }
    return rows.length>=q.goal
  }
  return true
}
function expeditionCatch(s,p){
  const b=s.story,id=p.id,r=s.individuals.at(-1),fish=species[id].group==='鱼类'
  if(s.site===3){
    if(dark(s.time))storyEvent(s,'nightDive')
    if(fish)storyEvent(s,'sixFish',id)
  }
  if(s.site===6){
    if(p.bed==='basalt')storyEvent(s,'basalt')
    if(dark(s.time))storyEvent(s,'nightKinds',id)
    if(id===202&&pendingQuest(s,'shellFate')&&currentEvent(6,s.time))b.shellSerial=r.serial
  }
  if(fish)storyEvent(s,'threeSeas',s.site)
  if(s.site===5&&id===165&&pendingQuest(s,'shark'))(b.sharks??=[]).push(r.serial)
  for(const [key,ids] of Object.entries(lateSpecies)){
    if(key==='shark'||key==='shellFate'||!ids.includes(id))continue
    storyEvent(s,key,key==='bassStudy'?r:id)
  }
}
