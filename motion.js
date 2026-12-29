'use strict'
// Local rig units: 100 from hat to sole. Measure distances in the ground
// plane first so a vertical stride is foreshortened by the same camera as the feet.
const depth=.68
const clamp01=t=>Math.max(0,Math.min(1,t))
const smooth=t=>t*t*(3-2*t)
function planRoute(dx,dy,size,displaySize=size){
  const length=Math.hypot(dx,dy/depth)
  const distance=100*length/size
  const x=length?dx/length:0,z=length?dy/depth/length:1
  const speedSteps=Math.ceil(distance/34)
  const visualDistance=100*length/displaySize
  const strideLimit=34-10*(2*x*z)**2
  const count=Math.max(1,Math.ceil(visualDistance/strideLimit))
  return {
    x,z,count,stride:visualDistance/count,
    duration:distance<1?0:(speedSteps+.52)*(speedSteps<4?225:202)
  }
}
// One beat per landing, with gentle acceleration and braking over half a beat.
function beatAt(route,t){
  const ramp=.52,limit=route.count+ramp, u=t*limit
  if(u<ramp)return u*u/(2*ramp)
  if(u>route.count)return route.count-(limit-u)**2/(2*ramp)
  return u-ramp/2
}
// Each foot has its own fixed ground contacts. At the two ends of the
// route, shorten the swing so both boots finish together, even for one step.
function footAt(route,beat,side){
  const {count,stride}=route, parity=side===1?0:1
  const prev=2*Math.floor((beat-parity)/2)+parity
  const start=Math.max(0,prev+.39),end=Math.min(count,prev+2-.39)
  const t=clamp01((beat-start)/(end-start))
  const from=Math.max(0,prev),to=Math.min(count,prev+2)
  const reach=(from+(to-from)*smooth(t)-beat)*stride
  const effort=Math.min(1,(to-from)*stride/48)
  const bend=Math.sin(t*Math.PI)*effort
  return {side,reach,lift:bend*(8+3*Math.cos(t*Math.PI)),tilt:bend*(1.1-1.55*t),ground:t===0||t===1}
}
function poseAt(route,beat){
  const {x,z,stride,count}=route
  const amount=Math.min(1,stride/25)*smooth(clamp01(Math.min(beat,count-beat)*2))
  const rise=amount*(.7-1.25*Math.cos(beat*2*Math.PI))
  const lean=amount*2.3,profile=Math.abs(z)<=.63
  const sway=amount*z*Math.cos(beat*Math.PI)*1.05
  const roll=lean*x/22
  const project=(right,forward,y,projection=depth)=>[right*z+forward*x,y+projection*(forward*z-right*x)]
  const limbs=[-1,1].map(side=>{
    const {reach,lift,tilt,ground}=footAt(route,beat,side)
    const hipY=48-rise,ankleY=92-lift
    // Solve two links in the sagittal plane. The support boot retains its
    // world coordinate while the pelvis passes over it.
    const dy=ankleY-hipY,span=Math.hypot(reach,dy)
    const bend=Math.sqrt(Math.max(0,22.1**2-span**2/4))/span
    // The front and rear paintings keep their full pelvis width at an
    // oblique angle. Attach each leg at its painted seam and roll with it.
    const offset=z<0?(-side*32-1)/6.2:side*31/6
    const hip=profile?project(side*3,0,hipY,.1):
      [sway+offset*Math.cos(roll),hipY+offset*Math.sin(roll)]
    const knee=project(side*6,reach/2+bend*dy,hipY+dy/2-bend*reach,.42)
    const ankle=project(side*6,reach,ankleY)
    // A knee seen head-on stays between the belt and the boot. Its depth
    // motion would otherwise make the lower leg vanish at toe-off.
    if(!profile){
      knee[1]=hip[1]+(ankle[1]-hip[1])*.47-lift*.13
      knee[0]=hip[0]+(ankle[0]-hip[0])*.52+x*bend*dy*.55
    }
    const bucket=profile?side*x>0:side>0
    const swing=side*Math.sin(beat*Math.PI)*amount*(bucket?.56:1)
    if(!profile){
      const sign=z>0?side:-side
      const shoulder=[sway+lean*x+sign*7.6,25-rise]
      const elbow=[sway+lean*x+sign*11+x*swing*4,38-rise+swing*z*1.6]
      const hand=[sway+lean*x+sign*17+x*swing*4,52-rise+swing*z*3.6]
      return {side,hip,knee,ankle,tilt,ground,shoulder,elbow,hand,swing}
    }
    const shoulder=project(side*2,lean,26-rise,.22)
    const a=.63*swing-.18,b=a+.28+amount*.16
    const elbowF=lean+13*Math.sin(a)
    const elbowY=26-rise+13*Math.cos(a)
    const elbow=project(side*3,elbowF,elbowY,.25)
    const hand=project(side*4,elbowF+15*Math.sin(b),elbowY+15*Math.cos(b),.25)
    return {side,hip,knee,ankle,tilt,ground,shoulder,elbow,hand,swing}
  })
  return {x,z,rise,lean,amount,limbs,profile,sway,roll}
}
// Choose a shallow arc around large outcrops. Sample the same path for
// footprints and body position, keeping both endpoints fixed.
function footpath(start,end,width,height,size,obstacles){
  const dx=end.x-start.x,dy=end.y-start.y,length=Math.hypot(dx,dy)
  const at=(t,bend=0)=>{
    const d=length?Math.sin(Math.PI*t)*bend/length:0
    return {x:start.x+dx*t-dy*d,y:start.y+dy*t+dx*d}
  }
  if(!obstacles.length||length<size*.8)return at
  const span=Math.min(length*.2,size*.77)
  let best=Infinity,arc=0
  for(const f of [0,.45,-.45,1,-1]){
    let cost=Math.abs(f)*size*.28
    for(let j=1;j<10;j++){
      const {x,y}=at(j/10,span*f)
      if(x<width*.065||x>width*.91||y<height*.22||y>height*.81)cost+=size
      for(const q of obstacles)cost+=Math.max(0,size*.34-Math.hypot(x-q.x,(y-q.y)*1.35))
    }
    if(cost<best){arc=f*span;best=cost}
  }
  return t=>at(t,arc)
}
// Squat towards the target, keeping the planted boots and the tool tip
// independent of the torso. The elbow follows the shoulder into the reach.
function searchPose(facing,t){
  const pose=poseAt(planRoute(facing,0,100),0)
  pose.rise=-18*t
  pose.lean=15*t
  pose.dig=t
  for(const limb of pose.limbs){
    const near=limb.side*pose.x<0,sign=pose.x
    limb.hip[0]-=sign*4*t;limb.hip[1]+=18*t
    limb.knee[0]+=sign*(near?13:9)*t;limb.knee[1]+=8*t
    limb.shoulder[0]+=sign*11*t;limb.shoulder[1]+=23*t
    limb.elbow[0]+=sign*(near?19:9)*t;limb.elbow[1]+=24*t
    limb.hand[0]+=sign*(near?22:6)*t;limb.hand[1]+=(near?29:15)*t
  }
  return pose
}

// Split the painted atlas once on demand. Coordinates below are landmarks in
// the original 1199 × 1312 sheet. All rooms share the same cached pieces.
let girlSheet
function mapHero(){
  if(!girlSheet){
    girlSheet=new Image()
    girlSheet.src='assets/shoreGirl.webp'
  }
  return girlSheet
}
const costume=new Map()
function piece(key,outline){
  if(costume.has(key))return costume.get(key)
  const xs=[],ys=[]
  for(let i=0;i<outline.length;i+=2){xs.push(outline[i]);ys.push(outline[i+1])}
  const x=Math.min(...xs),y=Math.min(...ys)
  const part=document.createElement('canvas')
  part.width=Math.max(...xs)-x;part.height=Math.max(...ys)-y
  const c=part.getContext('2d')
  c.translate(-x,-y)
  c.beginPath()
  for(let j=0;j<xs.length;j++)c.lineTo(xs[j],ys[j])
  c.closePath();c.clip()
  c.drawImage(girlSheet,0,0)
  const sprite={part,x,y}
  costume.set(key,sprite)
  return sprite
}
function landPieces(){
  // The profile was drawn with her arm against her hip. Extend the adjacent
  // painted shirt, belt and trousers behind the moving sleeve and wrist.
  const profile=piece('profile',[780,5,1040,5,1040,295,895,295,893,309,819,309,800,210,780,148])
  const body=profile.part.getContext('2d')
  body.drawImage(girlSheet,823,160,16,143,839,160,48,143)
  body.drawImage(girlSheet,819,250,15,54,836,250,47,54)
  return {
    front:piece('front',[210,0,450,0,450,177,366,177,352,237,364,255,364,292,337,301,277,301,250,287,249,254,264,235,260,155,210,130]),
    back:piece('back',[183,635,400,635,400,765,362,788,369,899,371,941,338,960,276,960,256,942,256,898,265,806,183,791]),
    profile,
    // Overlap each sleeve and cuff at the elbow so a bent arm has no seams.
    shovel:[
      [262,152,241,226,212,312],
      piece('sleeve',[218,134,270,134,265,213,257,246,212,224]),
      piece('spadeArm',[228,219,257,235,225,306,230,338,187,340,181,298]),
      piece('spade',[211,308,227,335,207,398,166,398,165,348,193,333,196,318])
    ],
    pail:[
      [355,152,374,226,406,313],
      piece('sleeve2',[347,133,379,157,406,224,359,247,352,222]),
      piece('pailArm',[357,236,389,222,431,312,423,333,396,334,376,274]),
      piece('pail',[398,320,427,317,469,350,469,430,377,430,377,345])
    ],
    sideArm:[
      [867,162,862,232,850,331],
      piece('sideSleeve',[842,161,853,147,874,144,887,166,890,247,843,250,837,231,844,210]),
      piece('sideForearm',[847,236,878,242,865,335,857,350,842,353,835,332]),
      piece('sideSpade',[837,329,852,344,829,398,805,416,792,375,813,357])
    ],
    legs:[
      [[276,285,266,410,252,552],piece('trouserL',[251,263,310,268,305,350,299,430,262,442,226,433,231,316]),
       piece('bootL',[224,398,303,400,307,600,209,600,210,409])],
      [[338,285,340,410,347,552],piece('trouserR',[311,268,361,263,377,328,377,433,336,442,313,430,308,343]),
       piece('bootR',[310,400,380,398,400,600,315,600])]
    ],
    rear:[
      [[280,932,275,1059,262,1212],piece('rearL',[254,913,311,916,309,1000,302,1084,237,1084,241,950]),
       piece('rearBootL',[236,1045,310,1045,311,1267,220,1267,226,1077])],
      [[344,932,348,1059,355,1212],piece('rearR',[312,916,372,913,390,1000,388,1084,323,1084,315,985]),
       piece('rearBootR',[318,1045,392,1045,401,1267,318,1267])]
    ],
    sideLeg:[[341,285,340,414,865,548],piece('thigh',[311,263,361,263,377,328,377,436,336,443,313,430,308,343]),
      piece('profileBoot',[824,413,915,408,915,597,780,597,780,436,823,417])]
  }
}
// Place a whole piece at an anchor, or rotate a link into its projected
// joint direction. Only the length changes under foreshortening.
function pin(c,sprite,ox,oy,x,y,angle=0,scale=1/6,along=1){
  c.save()
  c.translate(x,y);c.rotate(angle);c.scale(scale,scale*along)
  c.drawImage(sprite.part,sprite.x-ox,sprite.y-oy)
  c.restore()
}
function link(c,sprite,ox,oy,tx,ty,a,b,scale=1/6){
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const turn=Math.atan2(tx-ox,ty-oy)-Math.atan2(dx,dy)
  pin(c,sprite,ox,oy,a[0],a[1],turn,scale,Math.hypot(dx,dy)/(scale*Math.hypot(tx-ox,ty-oy)))
}
let shoreParts
function makeWalker(canvas){
  const c=canvas.getContext('2d'),atlas=mapHero()
  function paint(pose){
    if(!atlas.naturalWidth)return false
    const p=shoreParts??=landPieces()
    const {limbs,x,z,lean,rise,dig=0,profile,sway,roll}=pose
    const back=z<0
    const far=limbs[x>0?1:0],near=limbs[x>0?0:1]
    c.setTransform(2,0,0,2,128,28)
    c.clearRect(-64,-14,128,128)
    c.imageSmoothingEnabled=true
    const hipX=profile?-x*4*dig:sway
    function arm(limb,kit,mirror=false){
      const [[ax,ay,bx,by,hx,hy],sleeve,wrist,tool]=kit
      const flip=mirror?-1:1
      const point=([a,b])=>[a*flip,b]
      const hand=point(limb.hand)
      c.save();c.scale(flip,1)
      link(c,sleeve,ax,ay,bx,by,point(limb.shoulder),point(limb.elbow))
      link(c,wrist,bx,by,hx,hy,point(limb.elbow),hand)
      pin(c,tool,hx,hy,...hand,kit===p.pail?limb.swing*.14:limb.swing*.38+dig*.18)
      c.restore()
    }
    function leg(limb,kit,mirror=false){
      const [[hx,hy,kx,ky,ax,ay],thigh,boot]=kit
      const {hip,knee,ankle,tilt}=limb
      c.save()
      if(profile)link(c,thigh,hx,hy,kx,ky,hip,knee)
      else{
        // Keep the fabric across the hip parallel to the waistband. Shear
        // along the leg towards the knee instead of rotating the seam open.
        const u=Math.cos(roll)/(back?6.2:6),v=Math.sin(roll)/(back?6.2:6)
        c.save()
        c.transform(u,v,(knee[0]-hip[0]-u*(kx-hx))/(ky-hy),
          (knee[1]-hip[1]-v*(kx-hx))/(ky-hy),...hip)
        c.drawImage(thigh.part,thigh.x-hx,thigh.y-hy)
        c.restore()
      }
      // The boot shaft follows the shin. The sole pivots at the ankle so
      // its size and contact with the sand survive foreshortening.
      const pivotX=profile?865:kx,pivotY=profile?425:ky
      const tx=ankle[0],ty=ankle[1]
      if(mirror){c.translate(tx*2,0);c.scale(-1,1)}
      const dx=(mirror?-1:1)*(tx-knee[0]),dy=ty-knee[1]
      const angle=Math.atan2(ax-pivotX,ay-pivotY)-Math.atan2(dx,dy)
      const scale=Math.hypot(dx,dy)/Math.hypot(ax-pivotX,ay-pivotY)
      const ox=boot.x-ax,oy=boot.y-ay
      c.translate(tx,ty)
      c.save();c.rotate(angle);c.scale(1/6,scale)
      c.drawImage(boot.part,0,0,boot.part.width,-oy+6,ox,oy,boot.part.width,-oy+6)
      c.restore()
      c.rotate(profile?-tilt*.76:angle*.36);c.scale(1/6,1/6)
      c.drawImage(boot.part,0,-oy-16,boot.part.width,boot.part.height+oy+16,
        ox,-16,boot.part.width,boot.part.height+oy+16)
      c.restore()
    }
    if(profile){
      arm(far,p.pail,x>0)
      leg(far,p.sideLeg,x>0)
      leg(near,p.sideLeg,x>0)
      c.save();if(x>0)c.scale(-1,1)
      pin(c,p.profile,853,288,-Math.sign(x)*hipX,48-rise,-Math.atan2(lean+4*dig,22))
      c.restore()
      arm(near,p.sideArm,x>0)
    }else{
      const order=Math.abs(x)>.25?[far,near]:limbs.slice().sort((a,b)=>a.ankle[1]-b.ankle[1])
      for(const limb of order){
        const right=back?limb.side<0:limb.side>0
        leg(limb,(back?p.rear:p.legs)[right?1:0])
      }
      for(const limb of limbs)arm(limb,limb.side>0?p.pail:p.shovel,back)
      if(back)pin(c,p.back,313,931,hipX,48-rise,roll,1/6.2)
      else pin(c,p.front,307,288,hipX,48-rise,roll)
    }
    return true
  }
  return {paint}
}

// The fins trail the shin with a phase delay instead of moving as rigid legs.
function kickPose(phase,power){
  return [-1,1].map(side=>{
    const t=phase+(side===1?Math.PI:0)
    const hip=[49+side*4,47]
    const thigh=.08+side*.14+power*(.16+.14*Math.sin(t))
    const shin=thigh+.08+power*(.24+.19*Math.sin(t-.82))
    const flex=shin*.64+power*.32*Math.sin(t-1.38)
    const extend=([x,y],len,angle)=>[x+len*Math.sin(angle),y+len*Math.cos(angle)]
    const knee=extend(hip,18-1.4*power*(1+Math.sin(t)),thigh)
    const ankle=extend(knee,20,shin)
    return {side,hip,knee,ankle,flex}
  })
}
let diveParts
function makeDiver(canvas){
  const c=canvas.getContext('2d'),atlas=mapHero()
  return function paintDive(phase,power){
    if(!atlas.naturalWidth)return false
    const p=diveParts??={
      coat:piece('suit',[705,637,1045,637,1045,1010,939,1010,936,931,897,927,872,946,850,951,821,923,805,905,787,982,722,1007]),
      legs:[
        [[838,927,832,1048,827,1177],piece('thigh1',[817,900,859,907,859,978,849,1064,802,1060,802,945]),
          piece('shin1',[807,1028,856,1028,847,1182,804,1182]),piece('fin1',[809,1160,847,1160,863,1270,710,1270,725,1200])],
        [[887,927,905,1048,926,1177],piece('thigh2',[860,908,916,903,926,1064,891,1064,861,970]),
          piece('shin2',[878,1025,935,1025,956,1182,909,1182]),piece('fin2',[905,1160,945,1160,1013,1269,887,1269])]
      ]
    }
    c.setTransform(2.4,0,0,2.4,7,3)
    c.clearRect(-3,-2,107,108)
    for(const {hip,knee,ankle,flex,side} of kickPose(phase,power)){
      const [[hx,hy,kx,ky,ax,ay],thigh,shin,fin]=p.legs[side>0?1:0]
      link(c,thigh,hx,hy,kx,ky,hip,knee,1/6.2)
      pin(c,fin,ax,ay,...ankle,-flex,1/6.2)
      link(c,shin,kx,ky,ax,ay,knee,ankle,1/6.2)
    }
    pin(c,p.coat,862,927,49,47,-power*.085,1/6.2)
    return true
  }
}
