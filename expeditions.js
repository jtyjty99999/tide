'use strict'
// Chapter-specific actions and views. Progress is committed by quests.js.
const chapterContacts=[0,1,0,3,2,2,4,0]
const hallScenes=['p2','d4','e0','f1','g0','h1','i0']
const exhibitTitles=['沙子也会呼吸','两张课桌','三个下午','倒悬的花园','海底邮局','藻林年表','岩浆冷却之后']
const residentLines=[
  '开门那天我来招呼客人，靠窗的位子可得给孩子们留着。',
  '多搬一张桌子吧！我连汤锅一起带过去。还是那碗花蛤汤面。',
  '那台旧相机还能用。你负责开门，剩下的交给我。',
  '我把小板凳也带上。看招潮蟹，得蹲得跟它一样矮。',
  '让我把明年的调查表也带来。说不定，今天就有孩子想报名。'
]
const guides={
  lesson:[2,'电台那头说要绕过鲸尾礁。我爸老周有一张那里的照片。来，先试试这副面镜。下去以后回头看看船底，氧气还有余量就从地图返航。','检查面镜与气瓶'],
  comparePrint:[2,'这张照片是他们十年前拍的。你瞧，右下角那块礁石还在，长在它上面的珊瑚却不见了。爸爸说，从那天起，你爷爷就很少带网兜出海了。','把两张照片叠在一起'],
  deliverMail:[2,'信封背面的地址还看得清！给艾玛写信吧，她能查船报。我爸托我把这台水下相机送给你，拍完照也可以把鱼放回海里。','读完信，接过相机'],
  emma:[4,'录音是失联后收到的。我在等北汊的下一份船报。先到巨藻湾来吧，你爷爷在这里留了好些调查表。','接过邀请函'],
  reportBass:[4,'最大的那条有多长？我把五条鱼的记录都抄一份。明年，咱们再到原来的地方量一次。','提交五条测量记录'],
  homeGift:[4,'你爷爷说，月牙湾刮东风的时候，整条街的贝壳风铃都会响。我一直没听过。','送出贝壳风铃'],
  studyBook:[4,'那些纸页是他亲手撕下来的，每到一处，托朋友们接着写。这一叠里还有今天的船报。北汊有人见到小满号了！去熔岩角问问转报站。','收下调查笔记与合影'],
  blueprint:[0,'快来听！熔岩角转来了小满号的电文。你爷爷平安，船在北汊修天线。他还问博物馆哪天开门。来，先把图纸从夹层里拿出来。','打开空盒的夹层']
}
function meeting(i){
  const b=s.story
  if(!b||b.chapter<4)return
  if(pendingQuest(s,'invite')){
    const met=b.invite?.includes(i)
    return [residentLines[i],met?action('gallery','回第八展厅'):action('invite:'+i,'邀请'+locals[i][0],false,'gold')]
  }
  for(const [key,[who,line,label]] of Object.entries(guides)){
    if(who!==i||!pendingQuest(s,key))continue
    const gift=key==='homeGift'&&!s.souvenirs[0]
    return [line,(key==='reportBass'?measurements():'')+(gift?(s.site===0?action('market:local','去买贝壳风铃'):action('map','回月牙湾购买')):action('meetLate:'+key,label,false,'gold'))]
  }
  if(b.done.guest!=null){
    const lines=[
      b.finished?'刚收到小满号的呼叫。你爷爷说船上一切都好，还问你今天带队挖了几只蛤蜊。':'你爷爷一下船就问我，博物馆还有没有讲解员的空缺。连包都没放下就跑了。',
      '爷爷点了两碗面，还指名要那张靠窗的桌子。另一碗是给你的。',
      '你们抱在一起的时候，我刚好举着相机。这张照片，可别忘了翻过来看。',
      '你爷爷在红树缸前蹲了好久，说站在这儿能看清一整条潮沟。',
      '他借走了我的尺子，说下回交表时，要亲自把空白那一行补上。'
    ]
    return [lines[i],action('gallery','重访第八展厅')]
  }
  if(b.chapter===8)return [residentLines[i],action('gallery','回第八展厅')]
  if(i===4)return ['我把原来的调查表留在了船上，你的这份，随时可以在日记里核对。',action('diary','看调查进度')]
  if(i===2&&b.done.lesson!=null)return [b.done.deliverMail!=null?'老周收到了那封迟来的信。相机里的照片，记得常常拿出来看。':b.chapter===4?'我爸说，那晚你爷爷看得连相机都忘了拿出来。星砂礁的排卵日，可以在电视里查到。':'船舵下有一只蓝绿色的防水盒。沿着甲板往沙地找那把钥匙。',action('diary','翻开日记')]
}
function measurements(){
  return '<div class="bassLog">'+(s.story.bassStudy||[]).map((r,n)=>'<small>第 '+(n+1)+' 条　'+sizeText(r.mm)+'　'+massText(r.g)+'　'+stamp(r)+'</small>').join('')+'</div>'
}
function expeditionProgress(q){
  const b=s.story,rows=b[q.id]||[]
  if(q.id==='rollCall'){
    const [a,d]=museumTotals(s)
    return '<small>已发现 '+a+' / 120　已捐赠 '+d+' / 80</small>'
  }
  if(q.id==='bassStudy')return measurements()
  if(q.id==='homeGift')return '<small>贝壳风铃　'+(s.souvenirs[0]?'已备好':'月牙湾 · '+souvenirPrice(0)+' 金币')+'</small>'
  if(!Array.isArray(rows)||!rows.length)return ''
  const format=id=>q.id==='invite'?locals[id][0]:q.id==='curate'?roomObjects[id]:q.id==='threeSeas'?sites[id].name:species[id].name
  return '<small>已记录　'+rows.map(format).join('、')+'</small>'
}
function expeditionRoute(q){
  const id=q.id,b=s.story,site=q.chapter-1
  if(guides[id]){
    const i=guides[id][0]
    return action('town:'+i,'找'+locals[i][0])
  }
  if(id==='writeLast')return action('finalPage','写手记')
  if(hallKeys.includes(id))return action('hall:'+hallKeys.indexOf(id),'去修复')
  if(q.chapter===8)return action('gallery','去展厅')
  if(id==='reserveAir')return s.site===3&&s.air===airSupply(s)?action('fieldTrip:3','先潜水'):action('map',s.site===3?'返月牙湾':'去星砂礁')
  if(id==='shark'&&s.individuals.some(r=>b.sharks?.includes(r.serial)))return action('cameraBag','拍照放归')
  if(id==='shellFate'&&heldShell())return action('decide','做决定')
  if(id==='blueDate')return action('forecastTrip:6','查预报')
  if(id==='snow'||id==='blue'||id==='shellFate'){
    if(s.site===site&&currentEvent(site,s.time)&&el('house').hidden)return id==='shellFate'?action('close','找宝螺'):action('watchSea:'+site,'静静看')
    return action('planDive:'+site,'安排潜水')
  }
  if(['firstDive','ship','crossing','island'].includes(id)&&s.site===site)return action('toBay','先回月牙湾')
  if(id==='threeSeas'||id==='cowries')return action('map','看地图')
  if(s.site!==site||!el('house').hidden)return action('fieldTrip:'+site,'去'+sites[site].name)
  if(wreckSteps.includes(id))return action('searchHull','定位搜寻')
  const tool={moray:3,shark:3,tiger:0,antenna:2,spiny:2}[id]
  if(tool!=null&&s.lv[tool]<species[lateSpecies[id][0]].need)return action('gear:'+tool,'升级'+tools[tool].name)
  return action('close','去海里')
}
const heldShell=()=>s.individuals.find(r=>r.id===202&&r.serial===s.story.shellSerial)
function memoryNote(i){
  if(i===36&&s.story.fate)return {
    give:'我把它送进熔岩礁展厅。说明牌上，写着它原来住过的那道岩缝。',
    keep:'这一次，我把它带在身边，仔细收好。那只空盒终于有了主人。',
    release:'我和爷爷做了同一个决定。快门响过，我把它轻轻放回原来的岩缝。'
  }[s.story.fate]
  if(i===41&&s.story.finalText)return escapeNote(s.story.finalText.slice(0,64))+(s.story.finalText.length>64?'…':'')
  return memories[i][1]
}
function albumFoot(page){
  const labels=[...sites.map(site=>site.name),'开馆日']
  return '<div class="bookTools albumChooser">'+btn('albumLeaf:'+(page-1),'‹ 上一辑','',null,!page)+
    '<select aria-label="选择相册" id="albumIndex">'+labels.map((label,i)=>'<option value="'+i+'" '+(page===i?'selected':'')+'>'+label+'</option>').join('')+'</select>'+
    btn('albumLeaf:'+(page+1),'下一辑 ›','',null,page===labels.length-1)+'</div>'
}
function chartPages(){
  const b=s.story
  return '<details class="folioIndex"><summary>寻回的残页　'+collectedPages(s)+' / 7</summary>'+fragmentNotes.map((line,i)=>b.done[hallKeys[i]]!=null?'<p>'+line+'</p>':'').join('')+'</details>'
}
// Pencil notes belong to the present voyage, separate from the dated entries.
const sailingLog=[
  ['letter','爷爷跟小满号去雾灯群岛找一片浅礁。阿潮说，岸台已经两次没等到他们的呼叫。'],
  ['supper','小葵认出了轮机员。和爷爷吃完面，他们一起赶了黑石屿的早班车。'],
  ['reefHall','拼课桌时掉出一张寄存单。爷爷把手册寄到了白鹭滩，林伯签的收。'],
  ['manual','调查手册的旧铅笔画旁，有一行新添的蓝字。阿岚帮爷爷试过小满号的电台。'],
  ['coralHall','阿岚把最后那次通话的位置圈在照片上。鲸尾礁，离蓝鲸湾的沉船很近。'],
  ['deliverMail','防水盒里只有一封旧信，却让我找到了接收船报的人。我照着信封上的地址给艾玛写了信。'],
  ['studyBook','爷爷的声音出现在失联后的录音里。北汊有船见过他们，转报站就在熔岩角。'],
  ['blueprint','电报抄了三遍，我还有点不敢信。全员平安。爷爷问我，开馆是哪一天？'],
  ['guest','开馆日。爷爷说，电台坏掉的那些天，他每天都在纸上写一封报平安的信。今天整整一摞都交到了我手里。']
]
function entryExtra(ch){
  const b=s.story
  const [key,note]=sailingLog[ch]
  let text=b.done[key]!=null?'<div class="voyageNote"><b>我的航线笔记　·　小满号</b><p>'+note+'</p></div>':''
  if(ch===b.chapter)text+=chartPages()
  if(ch===3&&b.done.forestHall!=null)text+='<p>林伯送了我一幅白鹭滩挂画。回小屋点「布置」可以摆放，点画查看设计图。</p>'
  if(ch===8&&b.finalText)text='<h3>第 '+b.finalDay+' 天 · 我的第一篇</h3><p class="hand">'+escapeNote(b.finalText)+'</p>'+text
  if(ch===5&&b.done.letterBox!=null)text+=action('readMail','展开爷爷的信')
  if(ch===6&&b.bassStudy?.length)text+=measurements()
  if(b.done.deliverMail!=null&&ch===b.chapter)text+=action('roll','查看相机 · '+(b.roll?.length||0))
  return text
}
function entryStart(ch){
  const i=chapterContacts[ch],first=17+5*(ch-4)
  const lead=['阿岚在码头等我。先学会看氧气表，再跟她去找那场向上飘的雪。','阿岚约我带着照片去看一眼旧礁石。蓝鲸湾需要Ⅱ级潜具。','艾玛寄来了回信。带上相机，去领远洋科考船的邀请函。','带上相机，沿着黑色的海岸线追寻最后一张图纸。','窗户朝东。让我们把这间空屋子，布置成爷爷想象中的样子。'][ch-4]
  return volume(diaryPage(ch),photoMount(first)+'<p>'+lead+'</p>'+(ch===8?action('gallery','去第八展厅'):ch===7?action('map','看出海地图'):action('town:'+i,'找'+locals[i][0]))+action('diary','查看本章任务'))
}
function exhibitView(){
  const b=s.story,done=b.done
  if(done.windowRoom==null)return volume(illustration('j0'),'<h3>朝东的空屋</h3><p>门上还有两道铅笔印。下面那道旁边，写着我六岁时的身高。</p>'+action('galleryStep:windowRoom','转动红线上的钥匙',false,'gold'))
  const open=done.openDoors!=null
  let right='<h3>'+(open?'开馆日':'开馆清单')+'</h3>'
  if(pendingQuest(s,'beachHall'))right+=action('hall:0','补齐月牙湾展厅')
  if(pendingQuest(s,'rollCall')){
    const [found,given]=museumTotals(s)
    right+=expeditionProgress({id:'rollCall'})+action('galleryStep:rollCall','核对名录',found<120||given<80)+action('museumList','捐赠名录')
  }
  if(pendingQuest(s,'invite'))right+='<p>给老朋友留个口信。</p>'+locals.map(([name],i)=>action('town:'+i,(b.invite?.includes(i)?'✓ ':'')+name,b.invite?.includes(i))).join('')
  if(pendingQuest(s,'curate'))right+='<p>选一件物品放到下一处展位。</p>'+roomObjects.map((name,i)=>action('placeStory:'+i,name,b.curate?.includes(i))).join('')
  if(pendingQuest(s,'openDoors'))right+='<p>小葵端来热汤，阿潮已经把校舍的铜铃挂在门口。窗外，第一批孩子正在排队。</p>'+action('galleryStep:openDoors','打开大门',false,'gold')
  if(pendingQuest(s,'guest'))right+='<p>门口的铜铃又响了。有人在问，“请问，这里还缺个讲解员吗？”</p>'+action('welcome','去门口看看',false,'gold')
  if(done.guest!=null)right+=action('welcome','重温相逢')
  if(pendingQuest(s,'groupPhoto'))right+='<p>爷爷悄悄绕到相机后面，在阿岚头顶比了一对蟹钳。<br>“最后那张照片，该贴上了吧？”</p>'+action('galleryStep:groupPhoto','站到大家中间 · 拍合影',false,'gold')
  if(done.groupPhoto!=null)right+=albumPhoto(41)+(done.writeLast==null?action('finalPage','写下今天'):action('diary','重读日记'))
  const displayed=(b.curate||[]).map(i=>btn(['photo:0','readMail','photo:38','fragments'][i],illustration(['p0','g5','j1','e3'][i])+roomObjects[i],'storyObject')).join('')
  return volume(illustration(open?'j3':done.curate!=null?'j2':'j0')+'<h3>第八展厅 · 留给来过海边的人</h3><div class="storyWall">'+displayed+'</div>'+action('fragments','七地残页 · '+collectedPages(s)+'/7'),right+action('diary','任务日记'),'galleryBook')
}
function expeditionHall(i){
  const b=s.story,key=hallKeys[i]
  if(!b)return ''
  const entrance=b.chapter>=8?action('gallery','第八展厅 · 回忆'):''
  if(i===0&&b.chapter<8||i>0&&b.chapter<i+1)return entrance
  if(b.done[key]!=null)return entrance+'<div class="hallMemory">'+illustration(hallScenes[i])+'<div><b>'+exhibitTitles[i]+' · 第 '+day(b.done[key])+' 天修复</b><p>'+fragmentNotes[i]+'</p>'+action('fragments','看残页')+'</div></div>'
  return entrance+'<div class="hallProject"><b>'+exhibitTitles[i]+'</b>'+(pendingQuest(s,key)?workOrder(i):action('diary','查看修复任务'))+'</div>'
}

const mailText='老周，今天我又去了那片珊瑚礁。十年前我们拍照的那一丛珊瑚已经不在那里了。那时候我总想着，等有了自己的博物馆，就把所有漂亮的东西都带回去。现在我更想知道，十年以后，还能不能带着我的孙辈来这里，看见同样的景色。'
const welcomePages=[
  ['刚下船的客人','那人还背着旧帆布包，头发白了好些。门外的渡船拉响汽笛，他笑着冲我挥手。','“爷爷！”我喊了两遍。第二遍，他已经张开了胳膊。','跑过去抱住他'],
  ['一摞没寄出的信','“对不起，让你担心了。”爷爷说，风暴折断了天线。船在北汊避风，直到碰见补给船，才把电文捎出来。','他从包里拿出一摞写着日期的信。我攥着他的袖口，半天没松手。','带爷爷参观'],
  ['这次，换我带路','从第一口水箱到鲸骨下的大厅，爷爷每张展签都看。走到两张课桌前，他弯下腰，数了数玻璃瓶。','“这五位住客，谁来给我讲讲？”我牵起他的手，学着他当年的口气说，“跟紧点。”','给爷爷当一回讲解员']
]
function welcomeView(n){
  const [title,line,quote,label]=welcomePages[n]
  const replay=s.story.done.guest!=null
  const promise=s.tideGift?'“还记得捐满 '+giftGoal+' 种那天，爷爷送你的鲸尾吗？它陪我走了半辈子海路，往后就陪你了。”':
    '“等你给博物馆捐满 '+giftGoal+' 种生物，爷爷就送你一份珍藏了好多年的大礼。”'
  return volume(illustration('r'+n)+'<h3>'+title+'</h3><small>开馆日　·　'+(n+1)+' / 3</small>',
    '<p>'+line+'</p><p class="hand">'+quote+'</p>'+(n===2?'<p>爷爷指了指捐赠名录，眨眨眼。'+promise+'</p>':'')+(n?btn('visitPage:'+(n-1),'‹ 上一页'):'')+
    action('visitPage:'+(n+1),replay&&n===2?'回到第八展厅':label,false,'gold'),'reunionBook')
}
function lateNarrative(){
  const b=s.story
  if(tab==='welcome')return welcomeView(selected)
  if(tab==='gallery')return exhibitView()
  if(tab==='fragments')return volume(illustration('j1')+'<h3>寻回的纸页 · '+collectedPages(s)+' / 7</h3><p>原来那些缺页，一直有人替爷爷接着写。</p>',fragmentNotes.map((note,i)=>b.done[hallKeys[i]]!=null?'<p>'+note+'</p>':'').join('')+action(b.chapter===8?'gallery':'diary','返回'))
  if(tab==='letterBox'||tab==='mail')return volume(illustration('g5')+'<h3>一封没有寄出的信</h3><p>信封上没有邮票，只有一个名字。</p>','<p>'+mailText+'</p>'+action(pendingQuest(s,'deliverMail')?'town:2':'diary',pendingQuest(s,'deliverMail')?'把信带给阿岚':'收起信件'))
  if(wreckSteps.includes(tab)){
    const n=wreckSteps.indexOf(tab)
    return volume(illustration(['g1','g0','g4'][n]),'<h3>'+['罗盘的指针','一把生锈的钥匙','驾驶室'][n]+'</h3><p>'+['表盘早就进了水。针尖凝固在盐里，指向船边一小块平坦的沙地。','钥匙齿里塞满细沙，柄上刻着小小的舵轮。回到甲板试一试。','锁舌动了一下。透过倾斜的窗框，能看见船舵底下压着一只蓝绿色的盒子。'][n]+'</p>'+action('diary','循线索继续'))
  }
  if(tab==='planDive'){
    const e=comingEvent(selected,s.time),here=s.site===selected
    const minutes=here?0:travelMinutes[selected],fare=here?0:sites[selected].fare
    const wait=Math.max(0,e.start-s.time-minutes),late=s.time+minutes>=e.end
    const can=s.lv[5]>=sites[selected].dive&&s.gold>=fare
    return volume(illustration(selected===3?'f1':'i0')+'<h3>'+e.name+'</h3><p>第 '+e.date+' 天　'+eventTime(e)+'<br>'+e.forecast+'</p>',
      '<p>回小屋补氧，等到第 '+day(s.time+wait)+' 天 '+clock(s.time)+' 出门。'+(here?'从原潜点继续。':'票价 '+fare+' 金币，航程 '+minutes+' 分钟。')+'等待期间照常结算。</p>'+
      (late?'<p>这一班赶不上了，等本次活动结束再约下一班。</p>'+action('time','查看时钟'):
        action('depart:'+selected,can?'按计划出发':'检查潜具和票款',!can,'gold'))+action('forecastTrip:'+selected,'查预报与日历'))
  }
  if(tab==='decide'){
    const r=heldShell()
    if(!r)return '<p>这枚宝螺已经不在背包里。下一次夜光潮仍然可以找到它。</p>'+action('diary','返回日记')
    return volume(illustration('i5')+'<h3>我想把它留在哪里？</h3><p>爷爷在空盒底下写着，“我把它留在了原来的地方。这样，也许还有人能找到它。”</p>',
      '<p>'+recordLine(r)+'<br>每个决定都会留下照片。放归或捐赠会从背包取走这一个体。收藏会为它开启保护。</p>'+
      action('fate:give',s.donations[202]?'已捐过此品种':'送到博物馆',!!s.donations[202]||r.locked)+action('fate:release','拍照放归',r.locked)+action('fate:keep','留作收藏')+(r.locked?action('protect:'+r.serial,'先取消保护'):''))
  }
  if(tab==='roll'){
    const roll=b.roll||[]
    return '<div class="filmRoll"><p>水下相机 · '+roll.length+' 张　'+action('cameraBag','给背包里的生物拍照')+'</p>'+roll.map(r=>'<div class="rollFrame">'+animal(r.id,78)+'<div><b>'+species[r.id].name+'</b><small>'+sites[r.site].name+' · '+stamp({time:r.photographed})+(r.released!=null?' · 已放归':'')+'</small><small>'+measuredText(r)+'</small></div></div>').join('')+action('diary','回日记')+'</div>'
  }
  if(tab==='last'){
    const draft=b.draft??'今天，爷爷回小镇了。我给他讲了五个展示瓶的故事，他给我看了雾灯群岛的新海图。明早他又要起航了。这次我们约好，每到一站，他报平安，我给他念一页新日记。'
    return volume(albumPhoto(41),'<h3>第 '+day(s.time)+' 天 · '+weatherName(0,s.time)+'</h3><label for="finalText">最后一页，换我来写。</label><textarea id="finalText" maxlength="220" rows="7">'+escapeNote(draft)+'</textarea><small>可以修改这段话。落笔后永久收入本格日记。</small>'+action('signLast','写下手记',!draft.trim(),'gold'))
  }
  if(tab==='end')return volume(illustration('r3')+'<h3>尾声 · 下一次退潮</h3><p>第二天清晨，装上新天线的小满号又出海了。爷爷要回雾灯群岛，画完浅礁背面那片海。</p><p>船还没绕过灯塔，电台就响了。“小满号呼叫博物馆。今天，谁带队呀？”</p><p>我看着门口那群提着小桶的孩子，按下通话键。“我带队。你可得跟紧点。”</p>','<p class="hand">'+escapeNote(b.finalText)+'</p><p>第 '+b.finalDay+' 天　全书完</p>'+action('close','回月牙湾 · 自由探索',false,'gold')+action('gallery','重访第八展厅'))
}
function cameraButtons(r){
  const b=s.story
  if(b?.done.deliverMail==null)return ''
  if(b.shellSerial===r.serial&&pendingQuest(s,'shellFate'))return action('decide','决定去处')
  const shot=b.roll?.some(item=>item.serial===r.serial)
  return '<span class="cameraActions">'+action('snap:'+r.serial,shot?'已拍照':'拍照',shot)+action('freeShot:'+r.serial,'拍照放归',r.locked)+'</span>'
}
function searchDive(){
  const key=nextSalvage(s)
  if(!key||s.site!==4||!el('house').hidden)return
  closeMenu()
  const rows=patch(s),bed=key==='keyRust'?'flat':'wreck'
  const candidates=rows.map((p,i)=>({p,i})).filter(({p})=>p.bed===bed&&!wet(s,p))
  const target=candidates[key==='compass'?0:candidates.length-1]
  const node=target&&el('spots').querySelector('.n'+target.i)
  if(!node)return notify('这片海床已被潮水覆盖，等下一次换潮。')
  notify(bed==='flat'?'循着指针游向沙地…':'循着舷窗游向甲板…')
  examine(node,()=>{
    if(rows!==patch(s)||!storyEvent(s,key,bed))return
    sound('dig');advance(s,4);draw();openMenu('narrative',key)
  })
}
function witness(site){
  const key=site===3?'snow':'blue'
  if(!el('house').hidden||s.site!==site||!pendingQuest(s,key)||!currentEvent(site,s.time))return
  closeMenu()
  const dialog=el('seaMemory')
  menu='seaMemory'
  dialog.innerHTML=illustration(site===3?'f5':'i4')+'<div class="drift">'+Array.from({length:36},(_,n)=>'<i style="left:'+((n*31)%100)+'%;animation-delay:-'+(n*.47)+'s"></i>').join('')+
    '</div><h2>'+phenomena[site][0]+'</h2><p>'+(site===3?'原来雪真的可以往上飘。':'每一道水纹，都把黑夜照亮了一点。')+'</p><button class="action">记下这一刻</button>'
  dialog.className=site===3?'snow':'blue'
  dialog.onclose=()=>{
    menu='';soundscape.quiet(false)
    storyEvent(s,key);draw()
  }
  dialog.querySelector('button').onclick=e=>{e.stopPropagation();dialog.close()}
  dialog.showModal();soundscape.quiet(true)
}
function expeditionCommand(cmd,arg,i){
  const b=s.story
  if(!b)return false
  switch(cmd){
    case 'meetLate':
      if(menu!=='town'||guides[arg]?.[0]!==Number(tab)||!storyEvent(s,arg))break
      sound('get');save()
      if(arg==='deliverMail')openMenu('narrative','mail')
      else openMenu('diary')
      break
    case 'searchHull':searchDive();break
    case 'forecastTrip':
      if(el('house').hidden)showHouse()
      openMenu('television',String(i));break
    case 'planDive':openMenu('narrative','planDive',i);break
    case 'depart':{
      if(menu!=='narrative'||tab!=='planDive'||selected!==i||![3,6].includes(i))break
      const e=comingEvent(i,s.time),here=s.site===i
      const travelTime=here?0:travelMinutes[i]
      if(s.time+travelTime>=e.end||s.lv[5]<sites[i].dive||(!here&&s.gold<sites[i].fare))break
      if(el('house').hidden)showHouse()
      advanceClock(s,Math.max(0,e.start-s.time-travelTime))
      if(here)leaveHouse()
      else command('go:'+i)
      break
    }
    case 'confirmBlue':if(storyEvent(s,'blueDate',i)){save();openMenu('diary')}break
    case 'watchSea':witness(i);break
    case 'readMail':if(b.done.letterBox!=null)openMenu('narrative','mail');break
    case 'roll':if(b.done.deliverMail!=null)openMenu('narrative','roll');break
    case 'cameraBag':{
      openMenu('bag')
      const row=s.individuals.find(v=>b.sharks?.includes(v.serial))
      if(row){
        const fold=el('paper').querySelector('[data-act="freeShot:'+row.serial+'"]')?.closest('details')
        if(fold){fold.open=true;fold.scrollIntoView({block:'center'})}
      }
      break
    }
    case 'snap':case 'freeShot':
      if(photograph(s,i,cmd==='freeShot')){sound('get');save();openMenu('narrative','roll')}
      break
    case 'decide':if(pendingQuest(s,'shellFate'))openMenu('narrative','decide');break
    case 'fate':
      if(storyEvent(s,'shellFate',arg)){
        save();openMenu('diary')
        if(arg==='give'&&count(s.donations)===giftGoal)queueMicrotask(showTideGift)
      }
      break
    case 'gallery':if(b.chapter===8)openMenu('narrative','gallery');break
    case 'welcome':
      if(pendingQuest(s,'guest')||b.done.guest!=null)openMenu('narrative','welcome',b.done.guest!=null?0:b.visitPage||0)
      break
    case 'visitPage':
      if(menu!=='narrative'||tab!=='welcome'||Math.abs(i-selected)!==1||i<0)break
      if(i<welcomePages.length){
        if(pendingQuest(s,'guest')){b.visitPage=i;save()}
        openMenu('narrative','welcome',i)
      }else if(i===welcomePages.length){
        if(storyEvent(s,'guest')){delete b.visitPage;save()}
        openMenu('narrative','gallery')
      }
      break
    case 'galleryStep':
      if(tab==='gallery'&&['windowRoom','rollCall','openDoors','groupPhoto'].includes(arg)&&storyEvent(s,arg)){
        sound('get')
        if(arg==='openDoors'){save();enterMuseum(8)}
        else refresh()
      }
      break
    case 'fragments':openMenu('narrative','fragments');break
    case 'placeStory':if(tab==='gallery'){storyEvent(s,'curate',i);refresh()}break
    case 'invite':
      if(menu==='town'&&Number(tab)===i){storyEvent(s,'invite',i);save();openMenu('narrative','gallery')}
      break
    case 'finalPage':if(pendingQuest(s,'writeLast'))openMenu('narrative','last');break
    case 'signLast':
      if(el('finalText')&&storyEvent(s,'writeLast',el('finalText').value)){
        delete b.draft;save();openMenu('diary')
      }
      break
    default:return false
  }
  return true
}
document.addEventListener('change',e=>{
  if(e.target.id==='albumIndex')openMenu('diary','photos',Number(e.target.value)+1)
})
document.addEventListener('change',e=>{
  if(e.target.id==='finalText'&&pendingQuest(s,'writeLast'))save()
})
document.addEventListener('input',e=>{
  if(e.target.id!=='finalText')return
  s.story.draft=e.target.value
  el('paper').querySelector('[data-act="signLast"]').disabled=!e.target.value.trim()
})
