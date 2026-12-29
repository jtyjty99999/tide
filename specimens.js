'use strict'
// Rows use permanent species IDs. An unused alternate drawing is null.
// Detail portraits never fall back to the low-resolution motion rigs.
const portraitSheets={
  treasures:[203,204,205,206,207,208,209,210,211,212,213,214,215,216,null,null],
  weatherlife:[189,190,191,192,193,194,195,196,197,198,199,200,201,202,null,null],
  details:[100,153,74,188],
  crabs:[75,89,90,91, 97,98,99,null, 101,102,103,104, 133,134,167,168],
  prawns:[76,77,78,92, 93,109,110,130, 131,132,152,null, 170,187,169,186],
  shells:[null,66,67,68, 69,70,71,72, 73,null,81,82, 83,84,85,null],
  cowries:[87,88,105,106, 107,108,135,136, 137,154,155,171, 172,null,null,null],
  inshore:[79,80,94,95, 96,111,112,113, 114,115,116,117, 118,119,120,121],
  lagoon:[122,123,124,125, 126,127,128,129, 138,139,140,141, 142,143,144,145],
  offshore:[146,147,148,149, 150,151,156,157, 158,159,160,161, 162,163,164,165],
  reefFish:[166,173,174,175, 176,177,178,179, 180,181,182,183, 184,185,65,86]
}
const portraits=new Map()
for(const [sheet,ids] of Object.entries(portraitSheets)){
  ids.forEach((id,cell)=>{if(id!=null)portraits.set(id,{sheet,cell})})
}
function fieldAnimal(id,size){
  const {sheet,cell}=portraits.get(id)
  return sprite(cell,size,'animal portraitArt '+sheet,Math.sqrt(portraitSheets[sheet].length))
}

// Small moving silhouettes, drawn once for each of 16 poses per species.
// The gallery and inventory use the detailed artwork above.
function drawSpecimen(g,id,group,k,c,phase){
  const ink='#241c30',milk='#fff2c9',dark='#21173187',light='#fffada94'
  const beat=Math.sin(phase),lag=Math.cos(phase)
  const is=(...ids)=>ids.includes(id)
  const gradient=(x,y,u,v,...colors)=>{
    const a=g.createLinearGradient(x,y,u,v)
    colors.forEach((col,i)=>a.addColorStop(i/(colors.length-1),col))
    return a
  }
  function paint(p,fill,edge=ink,width=1.08){
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke(p)}
    return p
  }
  const path=(d,...args)=>paint(new Path2D(d),...args)
  const line=(d,color,width=1)=>path(d,null,color,width)
  function oval(x,y,w,h,fill,edge=ink,angle=0){
    const p=new Path2D()
    p.ellipse(x,y,w,h,angle,0,Math.PI*2)
    return paint(p,fill,edge)
  }
  const dot=(x,y,r,color)=>oval(x,y,r,r,color,null)
  const shine=(x,y,r=1)=>oval(x,y,r*1.6,r*.72,'#fffefaeb',null,-.45)
  function eye(x,y,r=2.4){
    oval(x,y,r,r*1.06,milk)
    dot(x-r*.14,y,r*.79,'#161729')
    dot(x-r*.35,y-r*.35,r*.28,'white')
  }
  function paired(fn){
    for(const side of [-1,1]){
      g.save()
      g.translate(26,0);g.scale(side,1)
      fn(side)
      g.restore()
    }
  }
  function token(d,width,color){
    line(d,ink,width+1.38);line(d,color,width)
  }
  function surface(top,bottom,color=c){
    return gradient(0,top,0,bottom,milk,color,color,'#493043')
  }
  function patch(p,fn){
    g.save();g.clip(p);fn();g.restore()
  }
  if(group==='蟹类')crab()
  else if(group==='虾类')prawn()
  else if(group==='鱼类')fish()
  function crab(){
    const long=k==='spider',fiddle=k==='fiddle',paddle=is(6,7,26,100,101)
    const stalk=is(91,104),giant=is(100,101,167,168),porcelain=id===133
    const base=id===103?'#6e4534':id===99?'#433841':c
    const carapace={
      54:'M12 22L20 16L24 12L26 16L28 12L32 17L39 23L37 33Q26 44 14 33Z',
      75:'M15 20Q26 14 37 20C46 36 34 41 26 41C13 41 8 32 15 20Z',
      89:'M12 18L40 18L39 32L34 37L17 36L12 31Z',
      90:'M10 21Q26 18 42 21L39 31Q26 37 13 31Z',
      91:'M8 23L44 22L41 32L34 34L15 34L10 31Z',
      97:'M13 19L39 18L35 32L28 36L18 32Z',
      98:'M11 20Q23 17 39 20L35 35L20 36L15 32Z',
      99:'M14 19L38 19L35 31L31 34L19 34L16 31Z',
      100:'M6 26L10 24L8 20L14 21L13 17L19 18L21 15L24 17L26 14L29 17L33 15L35 18L40 17L39 21L44 20L42 25L46 26L37 36L26 39L15 36Z',
      101:'M8 25L11 22L10 19L16 18L19 15Q26 18 33 15L36 18L42 19L41 22L44 25Q40 39 26 38Q11 38 8 25Z',
      102:'M13 16L39 16L41 30L36 37L16 37L11 30Z',
      103:'M14 19L38 19L40 31L35 36L17 36L12 31Z',
      104:'M12 19Q26 22 40 19L37 35L29 38L18 36Z',
      133:'M13 24Q26 14 39 24L36 34Q26 42 16 34Z',
      134:'M9 18L20 19L23 17L26 19L29 17L32 19L43 18L35 34Q26 39 17 34Z',
      167:'M6 27L11 24L9 22L14 21L12 18L18 18Q26 13 34 18L40 18L38 21L43 22L41 24L46 27Q26 52 6 27Z',
      168:'M6 25Q9 15 26 16Q44 15 46 25L40 35Q26 43 12 35Z',
      169:'M11 26L17 21L16 17L22 18L25 12L29 15L32 19L36 17L35 21L41 26L38 35L30 41L22 41L14 36Z',
      186:'M12 20Q26 12 40 20L41 30L34 37L18 37L11 30Z'
    }
    paired(m=>{
      for(let j=0;j<(porcelain?3:4);j++){
        const t=phase+j*Math.PI+(m<0?Math.PI:0)
        const step=Math.sin(t)*2,lift=Math.max(0,Math.cos(t))*3
        const spread=long?1.12:stalk?1.06:giant?1:.95
        const X=[23,24,21,15][j]*spread,Y=(long?15:22)+j*(long?7:5)
        const tip=Math.min(24,X+step-1),y=Y+(long?5:3)-lift
        const d='M7 '+(25+2*j)+'L'+(X-4+step/2)+' '+(Y-3)+'L'+tip+' '+y+'l'+(j===3?-4:1)+' '+(long?7:4)
        token(d,long?1.22:giant?2.8:1.75,base)
        if(paddle&&j===3)oval(tip,y,5,2.7,c,ink,-.68)
        {
          dot(X-4+step/2,Y-3,1.1,light)
          line('M'+tip+' '+y+'l-1 2',is(168,90)?ink:milk,1.2)
          if(is(4,99,186,54))line('M'+(tip-2)+' '+(y-4)+'l2 -1',milk,1.8)
        }
      }
    })
    const shell=path(carapace[id]||(paddle?'M4 24L15 18L26 16L37 18L48 24L36 35L16 35Z':'M13 18H39L40 31Q26 42 12 31Z'),surface(13,39,base))
    patch(shell,()=>{
      line('M9 29Q26 44 43 29',dark,4)
      if(is(6,100,101))line('M20 22L22 30M21 26H30M32 22L30 30',dark,2)
      {
        if(is(102,186,90)){
          for(let j=0;j<6;j++)line('M12 '+(21+j*2.5)+'q14 '+(j%2?4:1)+' 28 0',id===186?'#ffc557':dark,.95)
        }else if(!is(91,98,103,134)){
          for(let j=0;j<26;j++)dot(10+(j*11)%32,16+j*7%21+Math.sin(j)*3,.5+(j%4)*.21,porcelain?'#af3836':j%2?light:dark)
        }
        if(id===169)for(let x=15;x<40;x+=5)path('M'+x+' 32l-2 -7l3 3l3 -5l-1 8Z','#687336','#42412c',.65)
        if(id===134)line('M14 20L26 21L39 20M17 26L21 29M31 29L35 26','#ba653f',1.5)
        if(id===89)line('M17 22L20 26L18 31M35 22L32 26L34 31',dark,1.4)
        if(id===75)oval(26,29,8,7,'#ffedbd4a',null)
        shine(21,22,1.75)
      }
    })
    paired(m=>{
      const eyeX=id===91?14:long?4.5:fiddle?6:9,eyeY=id===104?10:id===91?13:long?18:19
      token('M'+(eyeX*.73)+' 23L'+eyeX+' '+eyeY,2,base)
      if(id===104)path('M9 11L11 3L7 10Z',base)
      eye(eyeX,eyeY,stalk?2.75:2.2)
      if(porcelain){
        path('M1 23L1 12L5 11L8 14Z','#ffcdaa')
        line('M2 18L4 13M4 18L6 14','#b6323e',.8)
      }
      const reach={75:1,89:.95,90:.88,91:.61,97:.7,98:.6,99:.8,100:1.13,101:1.04,102:.78,103:.95,104:.8,133:.96,134:1.08,167:1.04,168:1.12,169:.82,186:.72}[id]||1
      g.translate(12,23);g.rotate(.1*beat*m)
      if(fiddle&&m===1){
        g.rotate(.17*lag+(id===97?-.46:id===98?.14:-.16))
        token('M-1 4L9 1L9 -10',3,c)
        const claw=id===98?'M11 -5Q15 -15 6 -18L-9 -18Q-12 -18 -12 -15L5 -13L-6 -10L-9 -6Q1 -8 4 -5Z':
          id===99?'M9 -4Q15 -10 9 -16L-9 -20L-12 -16L3 -12L-7 -10L-10 -6L3 -7Z':
          'M11 -5Q15 -18 4 -19L-7 -18L-10 -14L2 -12L-6 -9L-7 -5L3 -6Z'
        path(claw,surface(-19,-3,id===99?milk:id===98?'#f7c58a':'#ff9125'))
        line('M-6 -17L5 -16L9 -12',milk,1.7)
        return
      }
      const color=id===103?'#ff3522':id===101?'#e47d32':porcelain?'#fff1d4':c
      g.translate(0,id===90?6:id===104?-1:0)
      g.scale(1,reach)
      token('M-1 4L9 0L8 -8',giant?4:2.6,color)
      g.translate(7,-8)
      if(fiddle||long)g.scale(.6,.66)
      else if(giant||porcelain)g.scale(1.14,1.2)
      else if(id===75||id===91)g.scale(.68,.64)
      const angle={75:-.55,89:-1.34,90:-1.79,91:-1.14,100:-1.07,101:-.39,102:-1.88,103:-.74,104:-.32,133:-.54,134:-1.03,167:-.92,168:-.53,186:-1.16}
      g.rotate((angle[id]??-.23)+m*.13)
      if(is(90,102,91))g.scale(.8,.78)
      const claw=path(porcelain?'M-1 4Q-9 -2 -5 -10L-2 -12L0 -6L3 -10Q8 -1 3 4Z':
        giant?'M-2 4Q-7 0 -5 -6L-2 -11L-1 -5L1 -4L3 -11Q7 -4 4 2L2 4Z':
        long?'M-2 3L-4 -4L-1 -12L0 -4L3 -11L3 -1L1 3Z':
        'M-2 4Q-7 -1 -3 -9L0 -4L3 -8Q6 -2 3 3Z',surface(-9,6,color))
      patch(claw,()=>{
        if(is(167,168,100,134))line('M-4 -9L-2 -5M4 -9L3 -6',id===167?milk:ink,3.4)
        if(id===89)for(let j=-4;j<4;j++)line('M'+j+' 2l1 -3',ink,.85)
        if(porcelain)for(let j=0;j<9;j++)dot(j%3*3-3,Math.floor(j/3)*2-4,.86,'#b7332d')
      })
      shine(-2,-2,1.13)
    })
  }

  function prawn(){
    const lobster=k==='lobster',slipper=id===187,harlequin=id===63
    const boxer=is(130,35),pistol=is(78,93),arching=id===132
    const color=harlequin?'#fff0da':c,white=is(34,35,130,131,152,170)
    const shell=surface(13,32,color),antenna=white?milk:color
    if(lobster){
      // Dorsal view. Lobsters have walking legs instead of giant pincers.
      g.translate(26,26);g.rotate(-1.26);g.translate(-26,-26)
      paired(m=>{
        for(let j=0;j<5;j++){
          const t=phase+j*Math.PI+m
          const x=21-j*.9+Math.sin(t)*2,y=12+j*6
          token('M6 '+(17+j*2.5)+'L'+(x-4)+' '+y+'l5 '+(4+Math.cos(t)*3)+'l-2 4',2,c)
          if(is(10,152,62))line('M'+(x-3)+' '+(y+1)+'l2 1',milk,2)
        }
        if(slipper){
          path('M0 14L1 4L7 2L9 5L12 4L15 9L12 13L14 17L8 20Z',surface(3,17))
          line('M2 11L10 6M4 13L13 10M7 16L12 14','#f6bd77',1.2)
        }else{
          const d='M4 17Q'+(5+beat*m)+' 1 12 3Q23 5 22 '+(22+lag*6*m)
          token(d,id===153?2:1.35,antenna)
          line('M2 15L4 4L1 1',milk)
        }
      })
      g.save();g.translate(26,29);g.rotate(beat*.2)
      for(const j of [-1,0,1]){
        g.save();g.translate(0,12);g.rotate(-j*.76)
        path('M0 0Q-6 2 -3 8Q0 10 4 8Q5 3 0 0Z',c)
        line('M0 1V7',light);g.restore()
      }
      for(let j=4;j>=0;j--){
        const w=(slipper?12:9)-j
        g.save();g.translate(0,j*3)
        path('M-'+w+' -3Q0 -6 '+w+' -3L'+w+' 2Q0 5 -'+w+' 2Z',c)
        line('M-'+w+' 1Q0 4 '+w+' 1',id===62?'#f6b035':id===153?dark:light,1.2)
        if(is(152,55))for(const x of [-1,1])dot(x*w*.65,0,id===152?1.45:.8,milk)
        g.restore()
      }
      g.restore()
      path(slipper?'M12 14H40L42 24L37 32H15L10 24Z':'M15 28L16 15L21 9L26 14L31 9L36 16L37 28L32 32H20Z',shell)
      paired(()=>{
        eye(8,14,2.2)
        for(let j=0;j<4;j++){
          if(slipper)line('M2 '+(16+4*j)+'l10 2',dark,1.6)
          else path('M6 '+(17+j*3.3)+'l6 -2l-3 4Z',is(153,55)?'#f78945':milk,ink,.7)
          dot(3,16+j*4,1.1,id===152?milk:dark)
        }
      })
      line('M26 15V29',dark,1.5)
      return
    }
    const spec={
      // head radius, arc height, abdomen length, tail drop, rostrum height
      76:[7,15,19,19,12],77:[6,18,21,10,19],78:[9,18,16,21,18],
      92:[6,14,18,22,7],93:[8,21,18,14,18],109:[6,16,22,16,9],
      110:[7,19,18,14,14],130:[8,14,15,18,16],131:[8,13,16,23,17],
      132:[7,24,17,-12,21],170:[6,12,17,21,9],63:[9,17,13,17,20]
    }[id]||[7,15,18,18,14]
    const [r,back,len,drop,horn]=spec
    for(const j of [0,1]){
      const y=5+j*5+lag*2
      const end=white||id===92?46:j?28:37
      const d='M12 22C-5 '+(y+9)+' '+(j?16:6)+' '+(y-5)+' '+(end+beat*3)+' '+(y+beat*3+(j?4:1))
      line(d,ink,1.35);line(d,antenna,.8)
    }
    for(let j=0;j<5;j++){
      const t=phase+2.45*j,x=12+j*3.15,X=x-6+j*2.8+Math.sin(t)*2,y=34+3*Math.cos(t)
      token('M'+x+' 24L'+X+' '+y+'l'+(Math.sin(t)*3-3+j*.9)+' 6',1.12,c)
      if(id===131||boxer)line('M'+X+' '+y+'l'+(Math.sin(t)*3-3+j*.9)+' 6',milk,1.55)
    }
    const tipX=22+len+2*beat,tipY=back+drop-lag*2
    g.save();g.translate(tipX,tipY);g.rotate((arching?-1.1:drop*.04)+beat*.25)
    for(const j of [-1,0,1]){
      g.save();g.rotate(j*.64)
      path('M-2 0Q1 -4 7 -3L8 2Q3 4 -2 0',j===0?color:is(77,109)?'#b45b45':color)
      line('M0 0L6 0',light);g.restore()
    }
    g.restore()
    for(let j=5;j>=0;j--){
      const t=j/5,X=22+(tipX-22)*Math.sin(t*1.38),Y=back+6+(tipY-back-6)*t*t
      g.save();g.translate(X,Y);g.rotate(t*(arching?-1.26:1.27))
      const h=r-j*.59
      const body=oval(0,0,5.3,h,color)
      patch(body,()=>{
        line('M-4 2Q0 5 5 3',dark,2.1)
        if(is(8,9,76,130,35))line('M1 -8Q-2 0 2 7',boxer?milk:ink,id===9?3:2)
        if(is(132,170,63)&&j%2)dot(0,-1,2.5,harlequin?'#c75b99':milk)
        if(is(77,109))for(let k=0;k<6;k++)dot(k-3,Math.sin(k*2)*3,.7,'#734332')
        if(is(92,34))line('M-5 -2H5',milk,1.8)
        shine(0,-h*.57,.94)
      })
      g.restore()
    }
    path('M8 23L1 '+horn+'L8 '+(horn+3)+'L10 '+(20-r)+'Q24 '+(back-3)+' 29 '+(back+5)+'L24 30Q11 33 8 23Z',shell)
    if(is(34,92,110))line('M4 14Q17 20 28 18',milk,1.65)
    if(is(76,77,92,109,110,130,131,132,170,63)){
      if(is(76,110,170))line('M15 20L24 18L26 25',id===110?dark:milk,1.3)
      if(is(132,131,63,77,109))for(let j=0;j<4;j++)dot(16+j*3,20+Math.sin(j*5)*2,arching?2:id===77?.72:1.25,harlequin?'#ac4b93':milk)
      if(id===92)line('M5 10L13 16L26 17',milk)
      if(id===170)for(const x of [25,30,35])dot(x,18+(x-25)*.4,1.95,milk)
      line('M14 26Q20 30 24 26',dark)
    }
    eye(10,21,2.7)
    if(harlequin){
      for(const m of [-1,1]){
        g.save();g.translate(14+m*6,27);g.rotate(m*.5)
        path('M0 -3Q-12 0 -6 12L-2 17L5 13L8 4Z',milk)
        for(const [x,y] of [[-3,5],[3,4],[1,10]])dot(x,y,2.55,'#a33c80')
        g.restore()
      }
    }else if(pistol){
      g.save();g.translate(1,beat*2)
      path(id===78?'M16 27L21 35L15 42L5 43L2 38L10 35L2 33L4 29Z':'M18 27Q28 40 11 39L1 37L10 34L1 31L9 29Z',surface(26,43))
      line('M7 31L15 31L17 34',milk,1.9);g.restore()
    }else if(boxer||id===110){
      for(const m of [-1,1]){
        g.save();g.translate(16,25);g.rotate(m*.42+beat*.12)
        token('M0 0L-5 9L-2 18',boxer?3:1.5,c)
        if(boxer)line('M-4 8L-5 11M-4 13L-3 15',milk,2.9)
        path('M-3 16L-6 21L-2 19L0 22L-1 16Z',c);g.restore()
      }
    }
  }


  function fish(){
    if(k==='eel'){
      const d='M11 21Q'+(18+lag*6)+' 8 31 19T'+(40+beat*6)+' 36Q29 44 23 34'
      token(d,10,id===144?'#eaba4d':c);line(d,c,7)
      line(d,id===143?milk:dark,1.3)
      for(let j=0;j<6;j++)dot(13+j*3,17+Math.cos(j)*2,1,id===142?milk:ink)
      oval(10,21,8,6,c);eye(9,19)
      line('M3 23L11 25',id===142?'#efe257':ink,2)
      return
    }
    const shark=k==='shark',flat=k==='flat',broad=['disc','tang','banner'].includes(k)||id===112
    const spine=is(14,24,43,47,50,51,52,53)||id>=158&&id<=163
    const h=id===79?6:shark?5:broad?14:is(18,38,60,113,127,185,190,194,200)?5.5:k==='stripe'?7:flat?12:9
    const fork=is(96,113,128,141,146,149,180,185,190,192,194,198,200)||shark
    const fin=is(114,115,193,198)?'#ffca3b':id===141?'#ff563b':c
    const x=49-5*beat*beat,Y=beat*3
    path('M31 24L'+x+' '+((shark?7:15)+Y)+'L'+(x-(fork?8:2))+' '+(26+Y)+'L'+x+' '+(36+Y)+'L31 28Z',fin)
    if(shark)path('M14 23L22 10L25 22M31 23L35 16L37 23',c)
    else if(spine){
      for(let j=0;j<6;j++)path('M'+(10+j*4)+' 21l3 -'+(id===43?16:9+j%2*3)+'l5 12',c)
    }else{
      path('M13 24L21 '+(k==='banner'?2:22-h)+'L33 '+(25-h)+'L37 26Z',fin)
      if(k==='banner')line('M21 3Q31 3 42 12',milk,2.4)
    }
    if(id===126)oval(12,20,8,7,c)
    const body=oval(21,26,18,h,surface(26-h,26+h))
    patch(body,()=>{
      if(k==='clown'){
        line('M13 12L14 38',milk,3)
        if(id===122)line('M9 20Q21 15 35 21',milk,2)
        if(id===120)path('M14 15Q28 37 28 15Z',milk,null)
        if(is(32,33))line('M24 14L26 37M34 21L35 31',milk,3)
      }else if(k==='tang'){
        if(id===114)line('M7 23Q29 10 34 22Q22 30 38 27',ink,3.5)
        if(is(115,176))oval(10,25,6,12,ink,null)
        if(id===176)dot(12,29,2.6,milk)
        if(id===173)path('M28 26L36 19Q40 34 28 26Z','#ff6126',null)
        if(id===174)line('M17 21H28','#ff9226',3)
        if(id===175)line('M5 25L17 21',milk,3)
      }else if(is(37,118,119,125)){
        for(let j=0;j<6;j++)line('M'+(12+j*4)+' 10l-7 16l8 16',id===125?'#ee8426':dark,1.6)
        line('M7 15L13 35',ink,3)
      }else if(id===129)path('M10 35L24 10L38 37Z',milk,null)
      else if(id===178){
        line('M6 18H38',ink,14);dot(19,19,3,milk);dot(31,20,3,milk)
      }else if(is(50,58,59)){
        path('M3 9L26 31L41 15L40 24L26 35L3 25Z',ink,null)
      }else if(id===147){dot(20,20,2.6,milk);dot(30,21,2.4,milk)}
      else if(id===163)dot(15,23,4,ink)
      else if(is(38,60,45))line('M6 23L40 26',ink,2.8)
      else if(id===195){
        for(let j=15;j<39;j+=4)line('M6 '+j+'l33 -9','#ffde56',2)
        line('M11 14L11 30',ink,4)
      }else if(id===196){
        for(let j=11;j<40;j+=8)line('M'+j+' 10v32',milk,5)
        dot(30,17,3.2,ink)
      }else if(id===197){
        for(let j=10;j<40;j+=8)line('M'+j+' 15l-2 20',milk,3)
      }else if(id===201){
        line('M4 25h11','#2260ad',14);line('M16 15v20','#ff952e',5)
      }else if(is(190,192,194,198,200)){
        line('M5 29l35 -2','#f6fff4',7)
        if(id===200)for(let j=15;j<39;j+=4)dot(j,24,1,ink)
        if(id===192)for(let j=12;j<40;j+=4)line('M'+j+' 15l-3 8',ink,1.5)
        if(id===198)line('M11 26l28 -3','#fcb137',2)
      }else if(k==='bars'||k==='disc'||is(138,165,181)){
        for(let j=12;j<40;j+=id===124?5:id===116?4:8)line('M'+j+' 10l4 16l-2 12',dark,id===138?6:2.7)
      }else if(k==='stripe'||id===25){
        for(let j=0;j<(id===127?6:3);j++)line('M11 '+(22+j*1.6)+'l28 1',id===127?'#ff9634':j%2?milk:dark,1)
      }else if(k==='spots'||flat||shark||is(96,112,139,179)){
        for(let j=0;j<18;j++)dot(6+(j*7)%31,17+(j*13)%18,id===139||id===112?1.96:1.1,
          is(13,96,128,140,157)?'#50d9ff':is(49,52,160,179)?milk:dark)
      }
      line('M6 28Q25 '+(26+h*1.6)+' 37 28','#ffeabf55',3)
    })
    const eyeY=is(27,30)?17:flat?22:24
    eye(10,eyeY,is(14,47,145,146,151)?4.6:2.5)
    if(flat||is(27,30))eye(15,eyeY-2,2.3)
    if(is(45,149))line('M4 28L1 37M6 29L5 37',milk,1.4)
    if(is(61,184,126,196))path('M6 24L1 27L6 28Z',milk)
    const drop=id===43||id===151?16:7
    path('M16 27L'+(26+lag*3)+' '+(29+beat*2)+'L'+(20+lag*2)+' '+(26+drop+beat*2)+'Z',fin)
    line('M4 28L8 29',ink)
  }
}
