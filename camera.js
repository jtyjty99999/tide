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
  if(s.lampOn)placeLight()
  if(typeof syncSurf==='function')syncSurf()
  const box=el('windowBox'),pin=el('here')
  box.style.cssText=`left:${100*v.x/v.width}%;top:${100*v.y/v.height}%;width:${100*v.w/v.width}%;height:${100*v.h/v.height}%`
  pin.style.left=px+'%';pin.style.top=py+'%'
  el('chart').classList.toggle('free',!v.follow)
}
// Match the camera's integer translation, including during a free pan.
let lightRadius=0,lightLift=0
function placeLight(){
  const style=el('nightfall').style
  style.setProperty('--lx',Math.round(px*view.width/100)-Math.round(view.x)+'px')
  style.setProperty('--ly',Math.round(py*view.height/100-lightLift)-Math.round(view.y)+'px')
}
// Give each upgrade the same additional area, independent of screen shape.
// Measure the playfield between controls, never the camera's map position.
function lampRadius(level){
  const bounds=selector=>el('hud').querySelector(selector).getBoundingClientRect()
  const top=Math.max(bounds('.time').bottom,bounds('.location').bottom)
  const bottom=Math.min(bounds('.tools').top,bounds('.auto').top)
  const area=view.w*Math.max(0,bottom-top)
  return Math.round(Math.sqrt(area*lampCoverage[level]/Math.PI))
}
function lightCoast(){
  const shade=el('nightfall'),amount=darkness(s.time)
  shade.hidden=!amount
  shade.style.opacity=amount
  shade.classList.toggle('lit',s.lampOn)
  lightRadius=0
  if(!amount)return
  shade.style.setProperty('--sky','rgb('+Math.round(22*(1-amount))+','+Math.round(35*(1-amount))+','+Math.round(92*(1-amount))+')')
  if(!s.lampOn)return
  const size=el('player').offsetWidth
  lightLift=Math.round(size*.56)
  lightRadius=lampRadius(s.lamp)
  shade.style.setProperty('--radius',lightRadius+'px')
  placeLight()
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
const desktopCoast=(w,h)=>w>=1000&&h>=560&&!matchMedia('(pointer:coarse)').matches
function sizeWorld(){
  const v=view
  v.glide=null
  const oldX=(v.x+v.w/2)/v.width,oldY=(v.y+v.h/2)/v.height
  v.w=el('game').clientWidth;v.h=el('game').clientHeight
  const compact=Math.min(v.w,v.h)<560
  v.width=Math.round(Math.max(compact?1460:2840,v.w*2.05))
  v.height=Math.round(Math.max(compact?1830:1980,v.h*2.06))
  // Display more of the painting on large screens without changing world coordinates.
  if(desktopCoast(v.w,v.h)){
    v.width=Math.round(s.site===0?Math.max(2380,v.w*1.62):Math.max(2060,v.w*1.34,v.h*1.05))
    if(s.site===0)v.height=Math.round(Math.max(1640,v.h*1.64,v.width*.625))
  }
  // Keep the portrait paintings in proportion even on a landscape display.
  if(s.site!==0)v.height=Math.round(v.width*1.25)
  const scene=el('scene')
  scene.style.width=v.width+'px';scene.style.height=v.height+'px'
  if(v.follow)followPlayer()
  else aimCamera(oldX*v.width-v.w/2,oldY*v.height-v.h/2)
}
function drawChart(){
  const v=view
  if(v.site!==s.site){
    v.follow=true;v.glide=null;v.site=s.site
    sizeWorld()
    el('player').style.left=px+'%';el('player').style.top=py+'%'
  }
  const chart=el('coastChart')
  const key=[s.site,phase(s.time),portraitShore()].join('/')
  if(chart.dataset.coast!==key){
    chart.dataset.coast=key
    chart.style.cssText=background(s.site,phase(s.time))
  }
  refreshScenery()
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
    actorMetrics=null;sizeWorld();drawChart();lightCoast();waterMotion(performance.now())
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
    if(discovery.open||menu||e.ctrlKey||e.metaKey)return
    e.preventDefault();view.follow=false
    const k=e.deltaMode===1?22:1
    aimCamera(view.x+(e.deltaX+(e.shiftKey?e.deltaY:0))*k,view.y+(e.shiftKey?0:e.deltaY*k))
  },{passive:false})
  document.addEventListener('keydown',e=>{
    if(discovery.open||menu||e.altKey||e.metaKey||e.ctrlKey)return
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(step){e.preventDefault();view.follow=false;aimCamera(view.x+step[0]*62,view.y+step[1]*62)}
    if(e.key==='Home'){e.preventDefault();recenter()}
  })
}
