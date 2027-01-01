'use strict'
// Local coordinates match a 128 px guide cell. The extra margin is for
// whiskers, walking legs and fin tips, never for the pointer target.
const marineMotion=(()=>{
  const cell=128,pad=8,size=cell+2*pad,step=4,cols=cell/step+1
  const {sin,cos,abs,hypot,atan2,PI,min,max,floor}=Math
  const tau=PI*2
  function ramp(x,a,b){
    const k=max(0,min(1,(x-a)/(b-a)))
    return k*k*(3-2*k)
  }
  const oval=(x,y,cx,cy,rx,ry)=>ramp(((x-cx)/rx)**2+((y-cy)/ry)**2,1,.12)

  // Bind only vertices on non-empty tiles. Child rotations are relative
  // to the posed parent, so a fin or a foot cannot drift off its root.
  function skeleton(texture,id){
    const p=texture.data,tiles=[],points=[],bones=[],index=new Int16Array(cols*cols).fill(-1)
    function point(x,y){
      const key=y*cols+x
      if(index[key]<0){
        index[key]=points.length
        points.push({x:x*step,y:y*step})
      }
      return points[index[key]]
    }
    function opaque(x,y){
      for(let v=y-1;v<=y+step;v++)for(let u=x-1;u<=x+step;u++)
        if(p[((v+pad)*size+u+pad)*4+3])return true
      return false
    }
    for(let j=0;j<cols-1;j++)for(let i=0;i<cols-1;i++)if(opaque(i*step,j*step))
      tiles.push([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)])
    function joint(x,y,mask,drive,parent){
      const weights=[]
      for(const pt of points){
        const w=mask(pt.x,pt.y)
        if(w>.001)weights.push({pt,w})
      }
      const bone={x,y,weights,drive,parent}
      bones.push(bone)
      return bone
    }
    const kind=species[id].group
    if(kind==='鱼类')fish(id,joint)
    else if(kind==='蟹类')crab(id,joint)
    else if(kind==='虾类')prawn(id,joint)
    else softBody(id,joint)

    function pose(t,mode){
      for(const v of points){v.u=v.x+pad;v.v=v.y+pad}
      for(const link of bones){
        const {parent,x,y,weights}=link
        const base=parent?.angle||0
        link.angle=base+link.drive(t,mode)
        link.c=cos(link.angle);link.s=sin(link.angle)
        // Differential skin weights: the parent has already moved every
        // vertex downstream. Add only the rotation at this joint.
        const c=link.c-(parent?.c??1),s=link.s-(parent?.s??0)
        const foreshorten=link.project?.(t,mode)||0
        for(const {pt,w} of weights){
          const dx=pt.x-x,dy=pt.y-y
          pt.u+=(dx*(c-foreshorten)-dy*s)*w
          pt.v+=(dx*s+dy*c)*w
        }
      }
    }
    return {pose,tiles,p}
  }

  // Rasterise the continuous mesh in one pixel buffer. Canvas clip paths
  // would antialias internal seams twice, cutting pale lines through scales.
  // Interpolate in premultiplied alpha to preserve fine translucent antennae.
  function triangle(dst,p,a,b,c){
    const ux=b.u-a.u,uy=b.v-a.v,vx=c.u-a.u,vy=c.v-a.v
    const det=ux*vy-vx*uy
    if(det<.001)return
    const left=max(0,Math.ceil(min(a.u,b.u,c.u)-.5)),right=min(size-1,floor(max(a.u,b.u,c.u)-.5))
    const top=max(0,Math.ceil(min(a.v,b.v,c.v)-.5)),bottom=min(size-1,floor(max(a.v,b.v,c.v)-.5))
    const bx=(b.x-a.x)/det,by=(b.y-a.y)/det,cx=(c.x-a.x)/det,cy=(c.y-a.y)/det
    for(let y=top;y<=bottom;y++){
      const dy=y+.5-a.v
      let u=(left+.5-a.u)*vy-dy*vx,v=dy*ux-(left+.5-a.u)*uy
      for(let x=left;x<=right;x++,u+=vy,v-=uy){
        if(u<-.00001||v<-.00001||u+v>det+.00001)continue
        const sx=a.x+pad-.5+u*bx+v*cx,sy=a.y+pad-.5+u*by+v*cy
        const ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy
        const i=(iy*size+ix)*4,j=i+size*4,k=(y*size+x)*4
        const aa=p[i+3]*(1-fx)*(1-fy),ab=p[i+7]*fx*(1-fy),ba=p[j+3]*(1-fx)*fy,bb=p[j+7]*fx*fy
        const alpha=aa+ab+ba+bb
        if(alpha<5)continue
        dst[k+3]=alpha
        for(let n=0;n<3;n++)dst[k+n]=(aa*p[i+n]+ab*p[i+n+4]+ba*p[j+n]+bb*p[j+n+4])/alpha
      }
    }
  }
  let pixels
  function render(rig,t,mode){
    rig.pose(t,mode)
    const out=pixels??=new ImageData(size,size)
    out.data.fill(0)
    for(const [a,b,c,d] of rig.tiles){
      triangle(out.data,rig.p,a,b,c)
      triangle(out.data,rig.p,a,c,d)
    }
    return out
  }

  // Tail hinge, lateral line, near pectoral root, top of the dorsal fin.
  // These are landmarks in the actual paintings, not dimensions of a stock fish.
  const fin={
    12:[94,65,44,70,26],13:[99,70,44,69,32],14:[91,67,40,70,29],18:[102,65,49,66,56],
    19:[98,65,40,66,37],24:[102,64,49,64,23],25:[103,65,40,64,39],27:[99,69,40,69,43],
    30:[98,66,34,67,24],32:[97,71,42,71,41],33:[93,73,39,73,41],37:[101,67,36,71,26],
    38:[96,70,46,72,50],40:[94,64,42,65,27],42:[93,63,42,65,24],43:[94,63,44,65,5],
    45:[97,62,42,64,17],46:[99,60,34,64,14],47:[93,62,42,67,11],49:[98,67,44,70,38],
    50:[97,69,44,71,37],51:[98,69,43,73,32],52:[97,66,43,71,32],53:[96,68,49,74,35],
    57:[101,64,44,64,21],58:[100,63,46,65,20],59:[99,63,46,70,22],60:[104,63,42,62,44],
    61:[109,65,61,68,24],79:[105,72,29,71,45],80:[96,69,39,70,36],94:[100,70,38,69,41],
    95:[96,66,43,70,28],96:[98,68,41,70,29],111:[95,65,43,63,31],112:[97,70,42,70,24],
    113:[95,64,34,66,36],114:[96,64,42,65,29],115:[98,68,41,67,27],116:[92,68,42,68,9],
    117:[86,65,45,69,15],118:[98,71,42,71,23],119:[96,65,42,69,23],120:[93,66,43,68,28],
    121:[97,68,41,69,28],122:[96,71,41,72,34],123:[94,69,40,71,32],124:[94,67,36,72,31],
    125:[98,73,36,74,23],126:[100,66,51,69,28],127:[99,65,40,66,42],128:[97,66,40,69,32],
    129:[98,64,44,66,18],138:[98,63,43,69,23],139:[96,67,38,72,19],140:[97,67,39,67,34],
    141:[98,65,41,67,27],145:[96,63,45,67,14],146:[96,68,41,69,34],147:[96,73,42,73,34],
    148:[96,68,40,69,35],149:[100,74,40,72,40],150:[99,68,35,75,29],151:[75,68,42,71,18],
    156:[90,64,43,65,19],157:[100,72,38,67,45],158:[99,67,51,67,25],159:[97,70,45,72,25],
    160:[102,69,39,69,26],161:[98,68,43,70,29],162:[103,67,39,68,36],163:[97,65,46,68,28],
    164:[97,66,38,65,42],165:[91,63,37,65,34],166:[91,71,46,75,40],173:[99,72,38,72,31],
    174:[96,70,39,65,37],175:[91,67,38,70,32],176:[96,69,41,70,24],177:[101,68,43,70,21],
    178:[100,66,42,71,23],179:[96,65,42,68,31],180:[89,62,34,64,36],181:[98,63,38,68,20],
    182:[103,65,40,67,22],183:[101,66,40,71,29],184:[100,65,48,65,25],185:[93,64,40,65,31],
    189:[97,66,33,71,30],190:[97,66,35,66,51],192:[101,64,39,65,43],193:[98,66,42,68,33],
    194:[94,64,35,66,36],195:[97,64,39,70,20],196:[100,69,56,74,17],197:[87,66,36,70,40],
    198:[95,63,38,68,28],200:[98,68,37,67,47],201:[103,66,43,69,43]
  }
  function fish(id,joint){
    if([44,142,143,144].includes(id)){
      // The eel is folded back on itself twice. A column cut through the
      // whole animal would drag its jaw along with the end of the tail.
      const bend=id===144?51:60
      const neck=joint(52,38,(x,y)=>ramp(x,34,86)*ramp(y,bend+16,bend-10),t=>.068*sin(t))
      joint(86,bend,(x,y)=>ramp(y,bend-19,bend+8)*ramp(y,107,80),t=>.076*sin(t-1.3),neck)
      joint(41,91,(x,y)=>ramp(y,79,100),t=>.123*sin(t-2.9))
      joint(14,45,(x,y)=>ramp(x,44,14)*ramp(y,36,52)*ramp(y,73,51),t=>.07*sin(t+.5))
      return
    }
    const [tail,axis,finX,finY,crest]=fin[id]
    const flat=[46,79,150,189].includes(id),shark=[165,166,197].includes(id)
    const slender=axis-crest<24,long=[117,151,180,185].includes(id)
    const root=shark?40:tail-(slender?41:33)
    const power=m=>m==='dash'?1.24:m==='idle'?.57:1
    const rear=joint(root,axis,(x,y)=>ramp(x,root-19,root+18), (t,m)=>.065*power(m)*sin(t))
    const stem=joint(tail-12,axis,(x,y)=>ramp(x,tail-29,tail+2),
      (t,m)=>(shark?.14:.097)*power(m)*sin(t-1.04),rear)
    const caudal=joint(tail,axis,(x,y)=>ramp(x,tail-7,tail+11),
      (t,m)=>(long?.15:flat?.13:.26)*power(m)*sin(t-1.82),stem)
    // The lateral sweep projects a shorter fan at either side of the stroke.
    caudal.project=(t,m)=>power(m)*(long?.12:.235)*sin(t-1.54)**2
    // Stiff snout, moving operculum and a fanning pectoral fin.
    joint(finX-9,finY-9,(x,y)=>oval(x,y,finX-7,finY,14,15),t=>.048*sin(t+.68))
    const reach=id===43?43:slender?17:25
    joint(finX,finY,(x,y)=>oval(x,y,finX+10,finY+8,reach,slender?9:24),
      t=>(id===43?.144:.18)*sin(t+2.1))
    joint(finX+9,axis,(x,y)=>ramp(y,axis-6,crest)*ramp(x,finX-15,finX+8)*ramp(x,tail+6,tail-12),
      t=>(id===43?.103:.066)*sin(t-1.2))
    if(flat)for(let i=0;i<5;i++){
      const x0=24+i*17
      joint(x0,axis,(x,y)=>ramp(abs(y-axis),9,28)*oval(x,y,x0,axis,22,65),t=>.075*sin(t*2-i*1.31))
    }
    if(id===27||id===30)joint(27,67,(x,y)=>ramp(y,64,84)*ramp(x,56,31),t=>.22*sin(t))
    if(id===45||id===149)joint(17,78,(x,y)=>ramp(y,75,93)*ramp(x,40,13),t=>.18*cos(t))
    if(id===117||id===151)joint(51,38,(x,y)=>ramp(y,47,19)*ramp(x,43,108),t=>.062*sin(t-2))
  }


  // Walking-leg roots followed by knee/toe pairs on the left half. Several
  // paintings have folded or hidden legs. Animate only the visible ones.
  const legs={
    4:[39,62,14,58,7,75,20,73,14,95,30,82,32,107],
    5:[38,57,15,57,6,81,18,69,11,95,27,75,28,101],
    6:[36,69,12,73,4,94,20,82,16,105,33,87,42,113],
    7:[31,69,11,61,6,73,14,77,9,96,29,85,24,109],
    26:[35,62,13,54,5,78,17,68,13,94,24,79,30,104],
    28:[37,52,12,52,6,89,22,59,16,96,29,68,33,92],
    36:[36,54,19,39,13,56,15,55,10,76,19,68,14,91,27,75,24,104],
    48:[41,54,21,40,9,54,19,54,6,72,18,65,8,87,22,74,19,99],
    54:[42,54,15,52,6,73,19,69,14,99,35,79,26,108],
    75:[42,63,28,47,14,66,24,61,16,85,31,73,25,101,39,78,36,106],
    89:[35,61,23,45,9,65,16,61,6,86,18,74,19,105],
    90:[36,68,16,65,4,77,13,74,9,84],
    91:[37,66,19,56,6,78,17,70,7,93,24,78,22,103],
    97:[39,64,19,66,8,94,26,73,20,102,36,79,33,104],
    98:[37,59,17,61,6,84,21,72,12,97,28,76,26,101],
    99:[35,61,18,59,6,80,15,72,14,99,26,75,27,102],
    100:[38,69,16,57,8,47,13,78,6,96,27,89,16,109,37,98,43,116],
    101:[33,53,13,56,5,77,18,70,9,91,23,78,23,105],
    102:[37,58,21,50,9,68,19,63,12,86,27,73,23,96],
    103:[34,62,16,54,6,76,16,72,12,93,25,81,28,105],
    104:[41,57,21,50,4,72,13,66,5,97,22,75,20,109],
    133:[39,50,29,31,16,50,20,47,7,63,16,59,7,76],
    134:[37,50,25,35,12,54,18,49,7,67,16,63,10,81],
    167:[26,48,14,40,5,61,11,58,4,78,13,72,12,93],
    168:[23,55,10,48,3,63,10,63,6,82],
    169:[44,62,31,14,48,26,18,29,4,47,12,57,6,79,29,78,24,114],
    186:[39,65,15,47,6,61,14,62,4,81,21,77,13,100,34,84,39,111]
  }
  // Two-link solve. During stance the toe counter-travels at the same
  // rate as the carapace. During swing it lifts and returns on an arc.
  function leg(joint,x,y,kx,ky,fx,fy,offset,width,amount,side){
    const l=hypot(kx-x,ky-y),r=hypot(fx-kx,fy-ky)
    const start=atan2(ky-y,kx-x),end=atan2(fy-ky,fx-kx)
    const sign=Math.sign(sin(end-start))||1
    let fold=0
    function place(t,mode){
      const u=(t/tau+offset)%1,stance=.55,step=mode==='idle'?.13:1
      const swing=max(0,(u-stance)/(1-stance))
      const reach=u<=stance?u/stance-.5:.5-ramp(swing,0,1)
      const dx=fx-x+reach*amount*step*side,dy=fy-y-sin(PI*swing)*amount*.47*step
      const d=max(abs(l-r)+.01,min(l+r-.01,hypot(dx,dy)))
      const a=atan2(dy,dx)-sign*Math.acos(max(-1,min(1,(l*l+d*d-r*r)/(2*l*d))))
      const b=atan2(dy-l*sin(a),dx-l*cos(a))
      fold=atan2(sin(b-end-a+start),cos(b-end-a+start))
      return atan2(sin(a-start),cos(a-start))
    }
    const upper=joint(x,y,(u,v)=>{
      const s=max(0,min(1,((u-x)*(kx-x)+(v-y)*(ky-y))/(l*l)))
      const q=max(0,min(1,((u-kx)*(fx-kx)+(v-ky)*(fy-ky))/(r*r)))
      return max(oval(u,v,x+s*(kx-x),y+s*(ky-y),width,width)*s,
        oval(u,v,kx+q*(fx-kx),ky+q*(fy-ky),width,width))
    },place)
    joint(kx,ky,(u,v)=>{
      const q=max(0,min(1,((u-kx)*(fx-kx)+(v-ky)*(fy-ky))/(r*r)))
      return oval(u,v,kx+q*(fx-kx),ky+q*(fy-ky),width,width)*ramp(q,0,.5)
    },()=>fold,upper)
  }
  // Hinge location, claw centre and extent. The fiddlers have one
  // dominant claw and retain their individual left/right orientation.
  const pincers={
    4:[37,55,35,43,17],6:[36,64,31,36,26],7:[34,61,30,44,21],26:[35,51,37,37,22],
    36:[38,76,43,96,16],48:[39,63,44,81,17],54:[42,47,32,35,20],
    75:[48,76,47,87,12],89:[36,71,42,88,17],90:[27,70,37,81,22],
    100:[35,57,27,38,26],101:[24,72,38,87,25],102:[40,60,39,84,18],
    103:[37,50,41,35,22],104:[44,67,43,84,17],133:[34,61,36,83,25],
    134:[33,65,40,85,25],167:[22,63,37,84,27],168:[21,67,37,83,28],186:[40,47,39,30,20]
  }
  const fiddle={
    5:[98,60,'M47 88 Q49 72 78 61 Q84 53 99 53 Q117 54 115 67 Q114 78 89 84 L85 90 L67 97 L49 97Z'],
    28:[96,59,'M36 90 Q37 64 82 51 Q107 45 114 60 Q121 76 103 82 L97 82 L92 87 L76 98 L43 103 L40 92 Q70 85 82 68 Q53 74 42 91Z'],
    97:[99,51,'M43 38 L45 10 H125 V54 Q107 62 67 47 L66 39 Q97 43 92 34 Q83 23 43 38Z'],
    98:[102,68,'M31 81 Q32 64 57 64 L91 60 Q119 54 119 74 Q116 87 90 82 L70 81 L64 85 L32 84Z'],
    99:[100,55,'M46 79 Q48 64 78 53 Q106 32 116 52 Q123 74 89 78 L83 80 L79 87 L49 87 L46 79 Q83 74 85 59 Q62 65 50 79Z']
  }
  // Separate the dominant claw where it overlaps eyes, shell and feet.
  function separateClaw(img,id){
    const [x,y,d]=fiddle[id],path=new Path2D(d)
    const claw=surface(cell),g=claw.getContext('2d')
    g.lineWidth=1.5;g.stroke(path);g.fill(path)
    g.globalCompositeOperation='source-in';g.drawImage(img,0,0)
    const body=img.getContext('2d')
    body.save()
    body.globalCompositeOperation='destination-out'
    body.lineWidth=3;body.stroke(path);body.fill(path)
    body.restore()
    if(id!==97){
      // Restore the shoulder concealed by the claw with the opposite
      // shoulder from this same crab. Grow the exposed ends of the legs
      // up behind it, under the mask rather than over the moving claw.
      body.save()
      body.globalCompositeOperation='destination-over'
      body.save()
      body.beginPath();body.ellipse(83,70,31,11,0,0,tau);body.clip()
      body.translate(128,0);body.scale(-1,1)
      body.drawImage(img,0,0)
      body.restore()
      const base=({5:89,28:88,98:87,99:84})[id]
      body.drawImage(img,75,base,40,4,75,base-19,40,23)
      body.restore()
    }
    return (ctx,t,mode)=>{
      ctx.translate(x+pad,y+pad)
      const wave=(1-cos(t))*.5
      ctx.rotate((id===97?.245:.27)*wave*(mode==='idle'?1:.48))
      ctx.drawImage(claw,-x,-y)
    }
  }
  function crab(id,joint){
    const [cx,cy,...points]=legs[id]
    for(const side of [-1,1]){
      const mirror=x=>side<0?x:128-x
      for(let k=0;k<points.length;k+=4){
        const [x,y,u,v]=points.slice(k,k+4)
        leg(joint,mirror(cx),cy+k*.92,mirror(x),y,mirror(u),v,
          (k/4*.48+(side>0?.5:0))%1,id===169?11:9,id===169?11:8,1)
      }
      if(pincers[id]){
        const [ax,ay,tx,ty,w]=pincers[id],x=mirror(tx)
        const claw=joint(mirror(ax),ay,(u,v)=>oval(u,v,x,ty,w+6,w+6),
          (t,m)=>side*(m==='idle'?.18:.108)*sin(t+side*.83))
        joint(x,ty,(u,v)=>oval(u,v,x-side*w*.48,ty,w*.85,w),
          t=>side*.13*sin(t+side*.83-1.4),claw)
      }
      if([5,28,75,91,97,98,99,104].includes(id)){
        const ey=[28,91,104].includes(id)?30:39
        joint(64+side*13,ey+15,(x,y)=>oval(x,y,64+side*13,ey,12,17),t=>.15*sin(t+side))
      }
    }
  }


  // Eye, abdomen hinge, penultimate segment, tail fan, walking-leg row.
  // A curled tail and an extended one need different local axes.
  const shrimp={
    8:[26,56,66,58,99,69,110,95,24,66,51],9:[24,53,66,56,99,69,109,94,21,65,50],
    20:[33,46,77,51,105,71,88,103,29,61,46],34:[31,74,67,80,90,83,108,100,23,83,44],
    35:[48,70,72,75,100,77,113,97,54,79,38],63:[44,52,70,55,92,51,110,68,46,65,41],
    76:[29,62,66,59,97,77,95,104,31,75,42],77:[32,68,65,67,102,73,116,94,23,78,46],
    78:[53,60,78,67,104,76,108,94,58,77,33],92:[44,62,75,67,103,78,115,96,36,78,47],
    93:[50,55,81,57,109,65,111,86,53,70,37],109:[43,51,73,56,99,62,114,88,35,66,46],
    110:[52,50,80,54,104,60,115,83,53,62,37],130:[60,52,83,59,102,65,117,85,60,69,34],
    131:[40,55,71,60,100,68,112,89,37,72,45],132:[36,69,77,73,96,45,79,18,35,79,51],
    153:[39,50,72,56,99,76,79,103,24,66,49],170:[34,55,70,63,98,66,116,91,28,78,48]
  }
  const dorsalView=id=>[10,55,62,152,187].includes(id)
  function prawn(id,joint){
    if(dorsalView(id)){
      // Dorsal views. Keep the cephalothorax rigid as the pleon curls.
      const wide=id===187,root=id===152?54:62
      const hip=joint(64,root,(x,y)=>ramp(y,root-10,root+15)*ramp(abs(x-64),wide?43:35,15),
        (t,m)=>(m==='dash'?.153:.076)*sin(t))
      joint(64,85,(x,y)=>ramp(y,70,98)*ramp(abs(x-64),45,18),t=>.154*sin(t-1.35),hip)
      for(const side of [-1,1]){
        const width=wide?39:21
        const feel=joint(64+side*16,36,(x,y)=>ramp((x-64)*side,1,23)*ramp(y,51,15),t=>.113*sin(t+side))
        joint(64+side*32,23,(x,y)=>ramp((x-64)*side,24,51)*ramp(y,61,30),t=>.124*sin(t+side-.97),feel)
        if(wide)continue
        for(let k=0;k<4;k++){
          const y=39+k*10
          leg(joint,64+side*12,y,64+side*(width+14-k*1.5),y-7+k*3,
            64+side*(54-k*6),y+16+k*5,(k*.24+(side>0?.5:0))%1,10,7,side)
        }
      }
      return
    }
    const [ex,ey,ax,ay,bx,by,fx,fy,lx,ly,w]=shrimp[id],flip=id===132?-1:1
    const thrust=(t,m)=>m==='dash'?.65-cos(t)*.68:.51*sin(t)
    const pleon=joint(ax,ay,(x,y)=>ramp(x,ax-12,min(bx,fx)+1)*ramp((y-ay)*flip,-26,-6),
      (t,m)=>flip*.24*thrust(t,m))
    const fan=joint(bx,by,(x,y)=>ramp((y-by)*flip,-9,12)*ramp(x,min(bx,fx)-31,min(bx,fx)-8),
      (t,m)=>flip*.255*thrust(t-.72,m),pleon)
    joint((bx+fx)/2,(by+fy)/2,(x,y)=>oval(x,y,fx,fy,21,20),t=>.095*sin(t-1.8),fan)
    // Sweep both antennae about their sockets. Phase delay travels
    // outward along the filaments, independent of the swimming legs.
    const ant=joint(ex,ey,(x,y)=>ramp(y,ey-4,ey-21)*ramp(x,ax+42,ax-11),
      t=>.098*sin(t+.5))
    joint(ex+17,ey-18,(x,y)=>ramp(y,ey-10,ey-35)*ramp(x,ax+55,ax-7),
      t=>.093*sin(t-.72),ant)
    for(let i=0;i<5;i++){
      const x0=lx+i*w/5,y0=ly+sin(i*.9)*2
      const foot=joint(x0,y0,(x,y)=>ramp(y,y0-2,y0+12)*ramp(abs(x-x0-(y-y0)*(.16*i-.29)),w*.3,1),
        t=>.16*sin(t*2-i*1.25))
      joint(x0,y0+10,(x,y)=>oval(x,y,x0+(i-2)*3,y0+21,10,14),
        t=>.15*sin(t*2-i*1.25-.86),foot)
    }
    if([35,63,78,93,110,130].includes(id)){
      const claw=joint(ex+7,ey+7,(x,y)=>ramp(x,ex+9,ex-13)*ramp(y,ey-6,ey+12),
        t=>.092*sin(t+.3))
      joint(ex-18,ey+17,(x,y)=>ramp(x,ex-11,ex-28)*ramp(y,ey,ey+15),t=>.093*sin(t-1),claw)
    }
  }

  function softBody(id,joint){
    if(id===199){
      // Sea hare: wave through the foot, then the parapodia and rhinophores.
      for(let j=0;j<5;j++){
        const x=21+j*20
        joint(x,73,(u,v)=>oval(u,v,x,86,28,26),t=>.18*sin(t-j*1.25))
      }
      joint(69,66,(x,y)=>oval(x,y,82,37,47,36),t=>.125*cos(t))
      joint(29,70,(x,y)=>ramp(x,56,24)*ramp(y,77,47),t=>.18*sin(t+.4))
    }else if(id===88){
      for(let j=0;j<8;j++){
        const x=18+j*13
        joint(x,69,(u,v)=>oval(u,v,x,65,19,75),t=>.068*sin(t-j*.8))
      }
    }else if(id===66)joint(65,88,(x,y)=>oval(x,y,40,101,40,23),t=>.15*sin(t))
    else if(id===82)joint(63,86,(x,y)=>ramp(y,81,110),t=>.205*sin(t))
  }
  // Mineral shells never bend. The moving part is a second valve about
  // its hinge or a soft foot emerging behind the actual aperture.
  const feet={
    16:[54,99,48],21:[55,94,44],22:[54,96,47],23:[58,93,49],29:[36,95,23],
    39:[59,91,44],41:[44,90,37],56:[57,96,48],64:[59,80,47],74:[57,82,47],
    84:[75,96,41],85:[48,97,36],86:[65,98,25],87:[74,96,41],107:[73,97,30],
    135:[66,100,31],136:[63,91,46],137:[60,90,44],154:[62,93,49],155:[65,94,46],
    171:[56,89,47],172:[55,91,46],188:[58,83,48],202:[56,92,45]
  }
  const hinges={
    0:[63,42],1:[110,44],2:[33,95],17:[63,30],31:[44,97],65:[64,28],67:[64,32],
    68:[61,33],69:[62,22],70:[65,26],71:[107,21],72:[76,21],73:[64,31],81:[25,93],
    83:[63,105],105:[64,32],106:[29,104],108:[62,104],191:[62,14]
  }
  function shell(g,img,id,t){
    g.save()
    g.translate(pad,pad)
    if(feet[id]){
      const [cx,base,r]=feet[id],breath=sin(t),reach=cos(t)
      g.save()
      g.translate(cx,base)
      g.lineCap='round'
      g.strokeStyle='#4e2e29';g.lineWidth=2
      g.fillStyle=id===21?'#c2753f':'#b48263'
      g.beginPath()
      g.ellipse(-2-reach*3,0,r+4,9+breath*1.9,0,0,tau)
      g.fill();g.stroke()
      for(const j of [-1,1]){
        const x=-r+7+j*3-reach*2,tip=x-6-j*3+sin(t+j)*3
        const lift=-11+j*3+cos(t+j)*3
        g.beginPath();g.moveTo(x,2);g.quadraticCurveTo(x-5,-3,tip,lift)
        g.lineWidth=3;g.strokeStyle='#513026';g.stroke()
        g.lineWidth=1.35;g.strokeStyle='#ffc086';g.stroke()
      }
      g.restore()
      g.translate(cx,base);g.rotate(.027*breath);g.translate(-cx,-base)
    }else{
      const [x,y]=hinges[id]
      const open=(1-cos(t))*.5
      g.drawImage(img,0,0)
      g.globalCompositeOperation='source-atop'
      g.fillStyle='rgba(70,31,25,.47)';g.fillRect(0,0,cell,cell)
      g.globalCompositeOperation='source-over'
      g.translate(x,y);g.rotate((x>85?.044:-.053)*open)
      g.scale(1,1-(id===71?.042:.076)*open);g.translate(-x,-y)
    }
    g.drawImage(img,0,0)
    g.restore()
  }


  // Reuse the CSS portrait itself, including portable blob URLs. On file:
  // use the same-origin wrapper already used by the scenery renderer.
  const loading=new Map(),textures=new Map(),rigs=new Map(),frames=new Map()
  function surface(n){
    const c=document.createElement('canvas')
    c.width=c.height=n
    return c
  }
  async function decode(id){
    const {sheet,cols:n}=portraitCell(id)
    const tray=document.createElement('span')
    tray.hidden=true
    tray.innerHTML=animal(id,cell)
    document.body.append(tray)
    const url=getComputedStyle(tray.firstElementChild).backgroundImage
    tray.remove()
    const img=new Image()
    img.src=await scenerySource(url.match(/^url\(["']?(.*?)["']?\)$/)[1])
    await img.decode()
    const atlas=surface(n*cell),g=atlas.getContext('2d',{willReadFrequently:true})
    g.imageSmoothingQuality='high'
    // Sample each cell separately to avoid pulling in its neighbours.
    const w=img.naturalWidth/n,h=img.naturalHeight/n
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)
      g.drawImage(img,x*w,y*h,w,h,x*cell,y*cell,cell,cell)
    textures.set(sheet,atlas)
  }
  function load(id){
    const {sheet}=portraitCell(id)
    if(!loading.has(sheet)){
      loading.set(sheet,decode(id).catch(e=>{
        console.warn('Cannot animate '+sheet,e.message)
      }))
    }
    return loading.get(sheet)
  }
  function source(id){
    const {sheet,cols:n,cell:i}=portraitCell(id)
    const atlas=textures.get(sheet)
    if(!atlas)return
    const img=surface(cell)
    img.getContext('2d').drawImage(atlas,i%n*cell,floor(i/n)*cell,cell,cell,0,0,cell,cell)
    // The last column of cell 99 contains a stray sliver of its neighbour.
    if(id===99)img.getContext('2d').clearRect(cell-1,0,1,cell)
    return img
  }
  function prepare(id){
    const img=source(id)
    if(!img){load(id);return}
    if(hinges[id]||feet[id])return {img}
    const foreground=fiddle[id]?separateClaw(img,id):null
    const c=surface(size),g=c.getContext('2d',{willReadFrequently:true})
    g.drawImage(img,pad,pad)
    return {...skeleton(g.getImageData(0,0,size,size),id),foreground}
  }
  function recent(cache,key,create,limit){
    const value=cache.get(key)||create(cache.size>=limit?cache.values().next().value:null)
    if(!value)return
    cache.delete(key)
    if(cache.size>=limit)cache.delete(cache.keys().next().value)
    cache.set(key,value)
    return value
  }
  const phases=20
  function draw(canvas,id,cycle,mode='move'){
    if(!canvas)return false
    const frame=((floor(cycle*phases)%phases)+phases)%phases
    const key=id*100+(mode==='idle'?20:mode==='dash'?40:0)+frame
    if(canvas.pose===key)return true
    // One global frame budget, even for a full museum. Evict individual
    // poses rather than allocating a full animation strip for every animal.
    const pose=recent(frames,key,reuse=>{
      const rig=recent(rigs,id,()=>prepare(id),48)
      if(!rig)return
      const c=reuse||surface(size),g=c.getContext('2d'),t=tau*frame/phases
      g.save()
      if(reuse&&rig.img)g.clearRect(0,0,size,size)
      if(rig.img)shell(g,rig.img,id,t)
      else{
        g.putImageData(render(rig,t,mode),0,0)
        rig.foreground?.(g,t,mode)
      }
      g.restore()
      return c
    },240)
    if(!pose)return false
    const g=canvas.getContext('2d')
    g.globalCompositeOperation='copy'
    g.drawImage(pose,0,0,canvas.width,canvas.height)
    if(canvas.pose==null)canvas.parentNode?.classList.add('animated')
    canvas.pose=key
    return true
  }
  return {load,source,draw,rigs,frames,size,phases,dorsalView}
})()
const strokes=marineMotion.rigs,strokePose=marineMotion.draw
function livingArt(id,width){
  if(!species[id].latin||reducedMotion())return animal(id,width)
  const dim=marineMotion.size
  return '<span class="liveArt" aria-hidden="true" style="width:'+width+'px;height:'+width+'px">'+
    animal(id,width)+'<canvas class="fins" width="'+dim+'" height="'+dim+'"></canvas></span>'
}
