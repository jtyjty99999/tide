'use strict'
// Story state contains only progress. Never infer events from lifetime statistics.
const opening=[
  ['p0','那年夏天','我以为海水每天退下去，是为了给爷爷让一条路。','“跟紧点。咱们去看看，今天大海留下了什么。”'],
  ['b0','爷爷的工作台','爷爷爱极了海里的小东西。哪怕是一只随处可见的沙蟹，他也能守着洞口画一下午。','“看，它又出来啦。”'],
  ['b1','一座没开门的博物馆','他想给镇上的孩子建一座海洋博物馆。七片海，七间展厅。','直到我离开小镇，展柜还是空的。'],
  ['b2','许多年后','爷爷走了。留给我的，是海边那间小屋，还有一把缠着红线的钥匙。','渡船靠岸时，我一眼就认出了那座灯塔。'],
  ['p1','回到海边','推开窗，海风把桌上的日记吹开了。爷爷从年轻时起，就把去过的每一片海记在这里。','可书里，怎么有这么多页不见了？'],
  ['b3','最后一个空位','最后一页，四个相角中间空空的。底下是爷爷的字。','“等博物馆开门的那一天，再把照片贴在这里。”'],
  ['p0','这一次，换我带路','我要沿着爷爷走过的海岸，找回那些散落的故事，把博物馆建完。','先从小屋里，那封没拆开的信开始吧。']
]
const summer1978=[
  ['b3','一页旧日记','沙铲的木柄上，也刻着日记里的那个日期。我用指腹摸了摸那行小字。','一九七八年，六月十二日。'],
  ['c0','爷爷的第一把铲子','那时爷爷还很年轻。他把口袋里的零钱一枚枚摆上柜台，买下了一把蓝头小铲。','“买这么小的铲子，打算挖什么宝贝？”'],
  ['c1','退潮了','他没想好。走到月牙湾，海水退得老远，眼前只剩下一大片空荡荡的沙滩。','身后有人喊他，“喂，你踩到它家了！”'],
  ['c2','沙子也会呼吸','他赶紧挪开脚。两个针眼那么大的小孔，一起冒了个泡。','“别从正上方挖。顺着旁边的湿沙，轻一点。”'],
  ['c3','今天的晚餐','小铲翻过来，掌心里多了一枚带花纹的贝壳。教他挖贝的姑娘笑了。','“一只可不够。再找几只，我请你吃面。”'],
  ['p1','回到今天','风吹过，纸缝里落下来几粒沙。我合上日记，把爷爷的铲子攥在手里。','这一次，我也要去听听沙子的呼吸。']
]
const chapters=[
  {film:opening,title:'序章 · 回到海边',date:'留给你的信',text:'如果有一天，你又回到了这间小屋，别急着把里面的东西扔掉。找一双合脚的雨鞋，带上那把旧铲子，去海边走走吧。记得挑退潮的时候。说不定，你还能找到我当年没找到的东西。'},
  {film:summer1978,title:'第一章 · 沙子下面的秘密',date:'1978 年 6 月 12 日　晴',text:'今天终于买了一把属于自己的铲子。以前总觉得退潮后的沙滩什么都没有，直到有人告诉我，沙子也会呼吸。如果看见两个挨在一起的小孔，轻轻挖开，说不定就会找到晚餐。'}
]
const memories=[
  ['小时候的夏天','那年你坚持要自己提桶。走了半里路，桶里只剩一只鞋。'],
  ['窗外的月牙湾','这扇窗朝东。每年夏天的第一道光，总落在这本日记上。'],
  ['沙下的居民','第一次看懂沙子的呼吸。我在爷爷的笔迹旁，描下了自己的第一枚贝壳。'],
  ['逃跑的小家伙','我往前走，它往旁边跑。照片上留下了两行交错的脚印。'],
  ['第一次收笼','爷爷说，收笼时要慢。水滴落完，就能看清网里藏着几对长须。'],
  ['海边的晚餐','照片背后写着「下一站，黑石屿，赶最早一班车」。边角画着一座小小的礁石展柜。']
]
const errands=[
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
  ['watch','守株待兔','惊动{48}后，站在洞口附近等它重新探头。','',null,true],
  ['fog','雾里的影子','顺着日记的提示，在月牙湾海雾中捕到{189}。','',null,true]
].map(([id,name,hint,after,photo,optional],i)=>({id,name,hint,after,photo,optional,chapter:i<5?0:1,goal:id==='sale'?200:1}))
// Targets are species IDs, not aliases or an inventory scan for task completion.
const dinnerItems=[[0,3],[1,2]]
const taskSpecies={clam:[0],razor:[1],crab:[48],watch:[48],fog:[189],supper:dinnerItems.map(([id])=>id)}
function taskIds(s,q){
  if(q.id==='shrimp')return trapCandidates(0,s.lv[4]).filter(id=>species[id].group==='虾类')
  return taskSpecies[q.id]||[]
}
function dinnerText(s,progress=false){
  return dinnerItems.map(([id,n])=>species[id].name+(progress?' '+expendable(s,id)+'/':' × ')+n).join('、')
}
const dinnerReady=s=>dinnerItems.every(([id,n])=>expendable(s,id)>=n)
function taskHint(s,q){
  return q.hint.replace('{materials}',dinnerText(s)).replace(/\{(\d+)\}/g,(_,id)=>species[id].name)
}
function neededForTask(s,id){
  // Reserve the dinner ingredients from chapter opening, even before the hand-in unlocks.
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
  s.story={chapter:0,done:{},sales:0,focus:'',photos:{},intro:0,opened:[s.time],finished:false,unseen:[]}
  putAsideShovel(s)
  return true
}
function restoreStory(s){
  const b=s.story
  if(!b||!chapters[b.chapter]||!b.done||!b.photos||!Array.isArray(b.opened)){
    s.mode='free';s.story=null
    return
  }
  s.mode=b.finished?'free':'story'
  s.story={...b,unseen:Array.isArray(b.unseen)?b.unseen.filter(i=>memories[i]&&b.photos[i]!=null):[]}
  putAsideShovel(s)
  // v2.0.0 may contain a previously rolled beach. Migrate unsearched beds once.
  if(!Array.isArray(b.unseen)&&s.patches[0])reserveDinner({...s,site:0},s.patches[0])
}
function available(s,q){
  const b=s.story
  return !!b&&b.chapter===q.chapter&&(!b.finished||q.optional)&&b.done[q.id]==null&&(!q.after||b.done[q.after]!=null)
}
const pendingQuest=(s,id)=>!!s.story&&available(s,errands.find(q=>q.id===id))
const nextChapter=s=>chapters[s.story.chapter+1]
const chapterReady=s=>!!s.story&&(!s.story.finished||!!nextChapter(s))&&errands.every(q=>q.chapter!==s.story.chapter||q.optional||s.story.done[q.id]!=null)
function turnPage(s){
  if(!chapterReady(s))return false
  const b=s.story
  b.focus=''
  if(!nextChapter(s)){
    b.finished=true;s.mode='free'
  }else{
    b.chapter++;b.opened.push(s.time)
    b.finished=false;s.mode='story';b.intro=0
    if(b.chapter===1){
      if(s.patches[0])reserveDinner({...s,site:0},s.patches[0])
      if(!s.diaryClues.includes(189))s.diaryClues.push(189)
    }
  }
  return true
}
// One event addresses one task. Newly enabled tasks must await another action.
function storyEvent(s,id,value){
  if(!pendingQuest(s,id))return false
  const b=s.story,q=errands.find(q=>q.id===id)
  if(['shore','clam','razor','crab','watch','shrimp','moon','fog'].includes(id)&&s.site!==0)return false
  if(id==='moon'&&!dark(s.time)||id==='net'&&!s.lv[4])return false
  if(id==='sale'){
    if(!(value>0))return false
    b.sales=Math.min(q.goal,b.sales+value)
    if(b.sales<q.goal)return false
  }
  if(id==='supper'){
    if(!dinnerReady(s))return false
    for(const [item,n] of dinnerItems)for(let i=0;i<n;i++)removeCatch(s,item)
    s.food[0]++
  }
  b.done[id]=s.time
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
