'use strict'
// All simulation coordinates are relative to the coast. Only the camera and
// interface know the viewport size. A pan never moves a person or a trap.
const view={x:0,y:0,w:0,h:0,width:0,height:0,follow:true,site:-1,gesture:null}
const bound=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
function aimCamera(x,y){
  const v=view
  v.x=bound(x,0,v.width-v.w)
  v.y=bound(y,0,v.height-v.h)
  el('scene').style.transform='translate3d('+Math.round(-v.x)+'px,'+Math.round(-v.y)+'px,0)'
  if(typeof syncSurf==='function')syncSurf()
  const box=el('windowBox'),pin=el('here')
  box.style.cssText=`left:${100*v.x/v.width}%;top:${100*v.y/v.height}%;width:${100*v.w/v.width}%;height:${100*v.h/v.height}%`
  pin.style.left=px+'%';pin.style.top=py+'%'
  el('chart').classList.toggle('free',!v.follow)
}
function followPlayer(){
  const v=view
  const x=px*v.width/100-v.w*.5,y=py*v.height/100-v.h*(v.h>=v.w?.49:.55)
  if(v.glide){
    const t=smooth(clamp01((performance.now()-v.glide.start)/340))
    aimCamera(v.glide.x+(x-v.glide.x)*t,v.glide.y+(y-v.glide.y)*t)
    if(t===1)v.glide=null
  }else aimCamera(x,y)
}
function recenter(){
  if(!view.follow&&!reducedMotion()){
    view.glide={x:view.x,y:view.y,start:performance.now()}
    requestAnimationFrame(function frame(){
      if(!view.follow||!view.glide)return
      followPlayer()
      if(view.glide)requestAnimationFrame(frame)
    })
  }
  view.follow=true
  followPlayer()
}
function sizeWorld(){
  const v=view
  v.glide=null
  const oldX=(v.x+v.w/2)/v.width,oldY=(v.y+v.h/2)/v.height
  v.w=el('game').clientWidth;v.h=el('game').clientHeight
  const compact=Math.min(v.w,v.h)<560
  v.width=Math.round(Math.max(compact?1460:2840,v.w*2.05))
  v.height=Math.round(Math.max(compact?1830:1980,v.h*2.06))
  const scene=el('scene')
  scene.style.width=v.width+'px';scene.style.height=v.height+'px'
  if(v.follow)followPlayer()
  else aimCamera(oldX*v.width-v.w/2,oldY*v.height-v.h/2)
}
function drawChart(){
  const v=view,canvas=el('coastChart'),ctx=canvas.getContext('2d')
  if(v.site!==s.site){
    v.follow=true;v.glide=null;v.site=s.site
    el('player').style.left=px+'%';el('player').style.top=py+'%'
  }
  const portrait=portraitShore()
  const key=landscapeSeed(s)+'-'+phase(s.time)+'-'+portrait
  if(canvas.dataset.coast!==key){
    canvas.dataset.coast=key
    ctx.fillStyle=['#efc286','#d5bc90','#ba9567','#31acb5','#276492','#168a74','#4e8dd9'][s.site]
    ctx.fillRect(0,0,144,110)
    if(s.site<3){
      for(let x=0;x<144;x+=2){
        const y=110*waterline(s.site,phase(s.time),x/144,portrait)
        ctx.fillStyle='#c1efe0';ctx.fillRect(x,0,2,Math.max(0,y+3))
        ctx.fillStyle='#32a7b6';ctx.fillRect(x,0,2,Math.max(0,y))
      }
    }
    if(s.site===6){
      ctx.fillStyle='#243c57'
      for(const {x,y,r} of lavaRidges(patch(s),landscapeSeed(s))){
        ctx.beginPath();ctx.ellipse(x*1.44,y*1.1,r*1.35,r*.85,0,0,Math.PI*2);ctx.fill()
      }
    }
    for(const p of patch(s)){
      if(['ripple','shine','slit','hole','barbel','flat'].includes(p.bed))continue
      const x=p.x*1.44,y=p.y*1.1
      ctx.fillStyle=['#ae894a','#556174','#446f3d','#146576','#0e435f','#475734','#252947'][s.site]
      ctx.beginPath();ctx.ellipse(x,y,s.site?5:2,s.site?3.6:1.5,0,0,Math.PI*2);ctx.fill()
      ctx.fillStyle=['#fff0bd','#98918b','#84ae51','#ffad84','#6093b0','#aec863','#e9b44c'][s.site]
      ctx.fillRect(x-2,y-2,3,2)
    }
  }
  const trap=el('trapPin')
  trap.hidden=s.trap?.site!==s.site
  if(!trap.hidden){trap.style.left=s.trap.x+'%';trap.style.top=s.trap.y+'%'}
  if(v.follow)followPlayer()
  else if(typeof syncSurf==='function')syncSurf()
}
function activateCamera(){
  sizeWorld()
  const scene=el('scene')
  window.addEventListener('resize',()=>{
    actorMetrics=null;sizeWorld();paintTideland();drawChart();waterMotion(performance.now())
  })
  let moved=false
  document.addEventListener('pointerdown',e=>{
    if(e.isPrimary)moved=false
    if(!e.isPrimary||menu||!scene.contains(e.target)||e.button!==0)return
    view.gesture={id:e.pointerId,x:e.clientX,y:e.clientY,fromX:view.x,fromY:view.y}
  },true)
  document.addEventListener('pointermove',e=>{
    const g=view.gesture
    if(!g||g.id!==e.pointerId||menu)return
    const dx=e.clientX-g.x,dy=e.clientY-g.y
    if(!moved&&Math.hypot(dx,dy)<7)return
    if(!moved){
      moved=true
      scene.setPointerCapture(e.pointerId)
      scene.classList.add('panning')
      view.follow=false
    }
    aimCamera(g.fromX-dx,g.fromY-dy)
  })
  function release(e){
    if(view.gesture?.id===e.pointerId){
      view.gesture=null;scene.classList.remove('panning')
    }
  }
  document.addEventListener('pointerup',release)
  document.addEventListener('pointercancel',release)
  document.addEventListener('click',e=>{
    if(moved&&e.detail){e.stopImmediatePropagation();e.preventDefault();moved=false}
  },true)
  scene.addEventListener('wheel',e=>{
    if(menu||e.ctrlKey||e.metaKey)return
    e.preventDefault();view.follow=false
    const k=e.deltaMode===1?22:1
    aimCamera(view.x+(e.deltaX+(e.shiftKey?e.deltaY:0))*k,view.y+(e.shiftKey?0:e.deltaY*k))
  },{passive:false})
  document.addEventListener('keydown',e=>{
    if(menu||e.altKey||e.metaKey||e.ctrlKey)return
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(step){e.preventDefault();view.follow=false;aimCamera(view.x+step[0]*62,view.y+step[1]*62)}
    if(e.key==='Home'){e.preventDefault();recenter()}
  })
}
