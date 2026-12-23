'use strict'
// Local rig units: 100 from hat to sole. Measure distances in the ground
// plane first so a vertical stride is foreshortened by the same camera as the feet.
const depth=.68
const clamp01=t=>Math.max(0,Math.min(1,t))
const smooth=t=>t*t*(3-2*t)
function planRoute(dx,dy,size){
  const length=Math.hypot(dx,dy/depth)
  const distance=100*length/size
  const count=Math.max(1,Math.ceil(distance/38))
  return {
    x:length?dx/length:0,z:length?dy/depth/length:1,
    count,stride:distance/count,
    duration:distance<1?0:(count+.52)*(count<4?225:202)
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
  const rise=amount*(.9-1.7*Math.cos(beat*2*Math.PI))
  const lean=amount*3
  const project=(right,forward,y,projection=depth)=>[right*z+forward*x,y+projection*(forward*z-right*x)]
  const limbs=[-1,1].map(side=>{
    const {reach,lift,tilt,ground}=footAt(route,beat,side)
    const hipY=69-rise
    const ankleY=92-lift
    // Solve equal thigh and shin links in the leg's sagittal plane.
    const dy=ankleY-hipY,span=Math.hypot(reach,dy)
    const bend=Math.sqrt(Math.max(0,12.5**2-span**2/4))/span
    const hip=project(side*6,0,hipY)
    const knee=project(side*6,reach/2+bend*dy,hipY+dy/2-bend*reach,.45)
    const ankle=project(side*6,reach,ankleY)
    // Counter-swing. Upper arm and forearm are linked at the elbow.
    const swing=side*Math.sin(beat*Math.PI)*amount
    // In front view, keep the hands clear of the bib. Foreshortening is
    // applied to each segment, never by collapsing the wrist into the elbow.
    if(z>.54){
      const bucket=side===1
      const strideSwing=swing*(bucket?.60:1)
      const lift=Math.max(0,strideSwing)
      const root=lean*x
      const shoulder=[root+side*10.3,54-rise+side*x*1.6]
      const elbow=[root+side*(14.2+lift)+x*strideSwing*3,63-rise+strideSwing*1.6]
      const hand=[root+side*(bucket?18.8:20)+x*strideSwing*4,
        71-rise+(bucket?1:-2)+strideSwing*3.3-lift*1.3]
      return {side,hip,knee,ankle,tilt,ground,shoulder,elbow,hand,swing:strideSwing}
    }
    const shoulderAngle=.67*swing-.22
    const elbowAngle=shoulderAngle+.44+amount*.28+Math.max(0,swing)*.21
    const shoulder=project(side*10,lean,54-rise,.25)
    const elbowF=lean+10*Math.sin(shoulderAngle)
    const elbowY=54-rise+10*Math.cos(shoulderAngle)
    const elbow=project(side*13,elbowF,elbowY,.3)
    const hand=project(side*17,elbowF+9*Math.sin(elbowAngle),elbowY+9*Math.cos(elbowAngle),.34)
    return {side,hip,knee,ankle,tilt,ground,shoulder,elbow,hand,swing}
  })
  return {x,z,rise,lean,amount,limbs}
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
// A short squat with planted boots, the spade angled into the sand.
function searchPose(facing,t){
  const pose=poseAt(planRoute(facing,0,100),0)
  pose.rise=-14*t
  pose.lean=10*t
  for(const limb of pose.limbs){
    const near=limb.side===-1
    limb.hip[0]-=facing*3*t;limb.hip[1]+=14*t
    limb.knee[0]+=facing*6*t;limb.knee[1]+=6*t
    limb.shoulder[0]+=facing*12*t;limb.shoulder[1]+=14*t
    limb.elbow[0]+=facing*(near?17:1)*t;limb.elbow[1]+=11*t
    limb.hand[0]+=facing*(near?22:-8)*t;limb.hand[1]+=(near?10:1)*t
    limb.dig=t
  }
  return pose
}
function makeWalker(canvas){
  const c=canvas.getContext('2d')
  const front=new Image(),angles=new Image()
  front.src='assets/hero.png';angles.src='assets/angles.png'
  const brown='#42211d',skin='#ffbf8c',blue='#5797dc',navy='#255385'
  c.lineJoin='round';c.lineCap='round'
  function line(a,b,color,width){
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function shape(color,pts,stroke=brown,width=1.6){
    c.beginPath()
    for(const p of pts)c.lineTo(...p)
    c.closePath();c.fillStyle=color;c.fill()
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function at(p,angle,fn){
    c.save();c.translate(...p);c.rotate(angle);fn();c.restore()
  }
  function head(x,z){
    if(z>.54){
      if(x>0)c.scale(-1,1)
      // Use the head region of the original standing sprite.
      c.beginPath()
      for(const pt of [[0,0],[1247,0],[1247,625],[708,625],[635,642],[576,615],[454,614],[310,627],[210,580],[0,580]])c.lineTo(pt[0]/12.6-49,pt[1]/12.6-50)
      c.closePath();c.clip()
      c.drawImage(front,-49,-50,1247/12.6,1261/12.6)
    }else{
      if(x>0)c.scale(-1,1)
      c.drawImage(angles,0,z<-.54?627:0,1254,627,-53,-51,106,53)
    }
  }
  function leg({hip,knee,ankle,tilt},x){
    line(knee,ankle,brown,9.4);line(knee,ankle,skin,6.3)
    line(hip,knee,brown,13.4);line(hip,knee,navy,10.6)
    line([hip[0]-1,hip[1]],[knee[0]-1,knee[1]],blue,8)
    const angle=Math.atan2(hip[0]-knee[0],knee[1]-hip[1])
    at(knee,angle,()=>{
      rect(-5,0,10,3,'#3762a2');rect(-4.6,.3,8.5,2,'#b0d5fb')
    })
    at(ankle,x*tilt,()=>{
      if(x<0)c.scale(-1,1)
      const toe=5.3+Math.abs(x)*3.5
      shape('#ffbe08',[[-5,-5],[4.5,-5],[4.5,0],[toe,2],[toe,6],[toe-2,7],[-4.8,7]])
      rect(-4.4,4.9,toe+3.8,1.6,'#a75015')
      rect(-4.6,-4.6,8.9,2,'#ffe242');rect(-4,-2,1.8,6,'#e68804')
      rect(toe-4,1.6,3,1.4,'#fffac4')
    })
  }
  function pack(){
    shape('#a4491e',[[-11,-7],[-8,-11],[7,-11],[11,-7],[11,8],[8,11],[-9,11],[-11,7]])
    shape('#de762c',[[-10,-7],[-7,-10],[8,-10],[10,-7],[10,-1],[7,1],[-9,1]])
    rect(-3,-2,6,5,'#65311a');rect(-2,-1,4,3,'#ffca29')
    rect(-7,5,14,4,'#ce632d');rect(-7,5,13,1,'#ffad5a')
  }
  function shirt(z){
    const w=9+Math.abs(z)*2
    shape('#fff2c8',[[-w,-7],[-6,-11],[6,-11],[w,-7],[w,10],[-w,10]])
    for(const side of [-1,1]){
      const x=side*w*.68
      line([x,-9],[x+side,4],brown,5);line([x,-9],[x+side,4],'#b65826',2.3)
    }
    shape(blue,[[-w,-.5],[w,-.5],[w+1,11],[w-1,14],[-w+1,14],[-w-1,11]])
    rect(-w+.3,.5,2,10,'#91c8fd');rect(w-2,1,2,10,navy)
    if(z>.5){
      rect(-4,4,8,5,navy);rect(-3.5,4,7,4,'#85baf4');rect(-3.5,4,7,1,'#d4eaff')
      for(const a of [-8,5]){rect(a,-1,3,3,brown);rect(a+.5,-1,2,2,'#ffdc33')}
    }
  }
  function arm({shoulder,elbow,hand,side,swing,dig=0},x,z){
    const front=z>.54
    line(elbow,hand,brown,front?8:8.8);line(elbow,hand,skin,front?5.4:6)
    if(front){
      const cuff=shoulder.map((v,i)=>v+.73*(elbow[i]-v))
      line(shoulder,cuff,brown,10.4);line(shoulder,cuff,'#ffedc6',7.4)
      line([cuff[0]-2.9,cuff[1]+side],[cuff[0]+2.9,cuff[1]-side],'#d99a62',1.5)
    }else{
      line(shoulder,elbow,brown,11);line(shoulder,elbow,'#ffefcd',8)
      line([shoulder[0]-1,shoulder[1]],[elbow[0]-1,elbow[1]-2],'#fffce8',4)
    }
    const bucket=side===1
    const angle=front?(bucket?-.12*swing:-.42+.12*swing):
      bucket?x*swing*.19:-.4*z+x*(.98+.27*swing+1.17*dig)
    at(hand,angle,()=>{
      if(bucket){
        for(const edge of [-1,1]){
          line([0,-1],[edge*6,7],brown,2.6)
          line([0,-1],[edge*6,7],'#d4eaff',1.2)
        }
        shape('#ed3838',[[-7,6],[7,6],[6,17],[4,19],[-4,19],[-6,17]])
        rect(-6,6,12,2,'#94152a');rect(-6,8,12,1.5,'#ff8585')
        rect(-4,10,1.7,5,'#ffeed9');rect(4,10,1.5,6,'#bd1d25')
      }else{
        line([0,-8],[0,6],brown,4);line([0,-8],[0,6],'#ed373a',2)
        shape('#a1afce',[[-4,-7],[-4,-15],[0,-19],[4,-15],[4,-7]])
        rect(-3,-14,2,5,'#fdfaff');rect(1,-11,2,4,'#75819f')
        rect(-2,5,5,2,'#c91921')
      }
    })
    line(hand,[hand[0]+1,hand[1]],brown,8.7)
    line(hand,[hand[0]+1,hand[1]],skin,6)
  }
  function paint(pose){
    if(!front.naturalWidth||!angles.naturalWidth)return false
    const {limbs,x,z,lean,rise}=pose
    c.setTransform(2,0,0,2,128,28)
    c.clearRect(-64,-14,128,128)
    const back=z<-.54,side=Math.abs(z)<=.54
    const far=limbs[x>0?1:0],near=limbs[x>0?0:1]
    const torso=[lean*x,59-rise]
    if(!back)at([torso[0]-11*x,59-rise],0,pack)
    if(side)arm(far,x,z)
    if(z>.54)for(const limb of limbs)if(limb.swing<0)arm(limb,x,z)
    const order=limbs.slice().sort((a,b)=>a.ankle[1]-b.ankle[1])
    for(const limb of order)leg(limb,x)
    at(torso,-lean*x*.035,()=>shirt(z))
    if(z>.54){
      for(const limb of limbs)if(limb.swing>=0)arm(limb,x,z)
    }else{
      if(!side)arm(far,x,z)
      arm(near,x,z)
    }
    if(back)at([torso[0],60-rise],0,pack)
    at([lean*x*1.25,51-rise],0,()=>head(x,z))
    return true
  }
  return {paint}
}

// The ankle follows the calf. The flexible blade lags the ankle on each kick.
function kickPose(phase,power){
  return [-1,1].map(side=>{
    const t=phase+(side===1?Math.PI:0)
    const hip=[46+side*4.3,59]
    const thigh=.13+side*.1+power*(.22+.115*Math.sin(t))
    const shin=thigh+.19+power*(.24+.26*Math.sin(t-.86))
    const flex=shin*.63+.08+power*.28*Math.sin(t-1.4)
    const extend=([x,y],length,angle)=>[x+length*Math.sin(angle),y+length*Math.cos(angle)]
    const knee=extend(hip,12.4-2.4*power*(1+Math.sin(t)),thigh)
    const ankle=extend(knee,10,shin)
    return {side,hip,knee,ankle,flex}
  })
}
function makeDiver(canvas){
  const c=canvas.getContext('2d'),torso=new Image()
  torso.src='assets/diver.png'
  const ink='#151723'
  function stroke(a,b,color,width){
    c.strokeStyle=color;c.lineWidth=width
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  function drawLeg({hip,knee,ankle,flex,side}){
    stroke(hip,knee,ink,10.6);stroke(knee,ankle,ink,8.6)
    stroke(hip,knee,'#145364',8.7);stroke(knee,ankle,'#106071',6.8)
    stroke([hip[0]+2*side,hip[1]],[knee[0]+2*side,knee[1]],'#2dc5b1',1.5)
    stroke([knee[0]+2*side,knee[1]],[ankle[0]+1.5*side,ankle[1]],'#2ab2ab',1.1)
    stroke(knee,[knee[0],knee[1]+.5],ink,6.7)
    stroke(knee,[knee[0],knee[1]+.5],'#475568',5.1)
    c.save();c.translate(...ankle);c.rotate(-flex)
    c.beginPath()
    for(const p of [[-3,0],[-5.6,12],[-5.3,15],[-2,16.4],[3,16.3],[5.3,14],[3,0]])c.lineTo(...p)
    c.closePath();c.fillStyle='#ffcc0e';c.fill();c.lineWidth=1.15;c.strokeStyle=ink;c.stroke()
    stroke([-2,1],[-4,13],'#ed9421',1.3)
    stroke([1,4],[2.1,13],'#fff6a2',1.3)
    stroke([-2.7,0],[2.7,0],ink,3.9);stroke([-2.7,0],[2.7,0],'#fbb62a',2)
    c.restore()
  }
  return function paintDive(phase,power){
    if(!torso.naturalWidth)return false
    c.setTransform(2.4,0,0,2.4,7,3)
    c.clearRect(-3,-2,107,108)
    c.lineCap='round';c.lineJoin='round'
    const legs=kickPose(phase,power)
    drawLeg(legs[0]);drawLeg(legs[1])
    // Use the existing diver through the belt, including both hands and tank.
    c.save()
    c.beginPath()
    for(const p of [[0,0],[100,0],[100,68],[59,68],[56,60],[52,59],[48,62],[41,62],[37,59],[35,67],[0,67]])c.lineTo(...p)
    c.closePath();c.clip()
    c.drawImage(torso,0,0,100,100)
    c.restore()
    return true
  }
}
