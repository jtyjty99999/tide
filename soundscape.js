'use strict'
// Compressed MP3s are loaded one location at a time, even from file://.
// The portable HTML embeds the same bytes. Only audible layers are decoded.
const soundscape=(()=>{
  const coasts=['beach','rock','grove','reef','deep','kelp','lava']
  const score={name:''},bed={name:''}
  let ctx
  function read(name){
    if(typeof gameSound!=='undefined')return Promise.resolve(gameSound[name])
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='sound/'+name+'.js'
      script.onload=()=>{resolve(script.mp3);script.remove()}
      script.onerror=()=>{reject(new Error(name));script.remove()}
      document.head.append(script)
    })
  }
  function retire(channel,seconds){
    if(!channel.source)return
    const {source,level}=channel,t=ctx.currentTime
    const volume=level.gain.value
    level.gain.cancelScheduledValues(t)
    level.gain.setValueAtTime(volume,t)
    level.gain.linearRampToValueAtTime(0,t+seconds)
    source.stop(t+seconds)
    channel.source=channel.level=null
  }
  async function replace(channel,name,volume){
    if(name===channel.name)return
    channel.name=name
    const ticket=channel.ticket={}
    retire(channel,channel===score ? .72 : .32)
    if(!name)return
    try{
      const encoded=await read(name)
      if(ticket!==channel.ticket)return
      const raw=atob(encoded),bytes=new Uint8Array(raw.length)
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
      const buffer=await ctx.decodeAudioData(bytes.buffer)
      // A slower previous download must never bring surf back underwater.
      if(ticket!==channel.ticket)return
      const source=ctx.createBufferSource(),level=ctx.createGain()
      source.buffer=buffer
      source.loop=true
      source.connect(level).connect(ctx.destination)
      const t=ctx.currentTime
      level.gain.setValueAtTime(0,t)
      level.gain.linearRampToValueAtTime(volume,t+(channel===score ? 1.15 : .65))
      source.onended=()=>{source.disconnect();level.disconnect()}
      source.start(t)
      channel.source=source;channel.level=level
    }catch{
      if(ticket===channel.ticket)console.warn('配乐载入失败',name)
    }
  }
  function sync(){
    if(!ctx)return
    if(!s.sound){
      for(const layer of [score,bed]){
        layer.name='';layer.ticket=null
        retire(layer,0)
      }
      return
    }
    if(document.hidden)return
    const scene=menu==='comic'?'home':menu==='town'?'market':menu==='market'||menu==='museum'?menu:!el('house').hidden?'home':coasts[s.site]
    const ambience=scene==='grove'?'creek':scene==='rock'||scene==='beach'?'surf':coasts.indexOf(scene)>=3?'water':''
    const track=scene==='home'&&s.layout.jukebox&&s.visits.includes(s.song)?coasts[s.song]:scene
    replace(score,s.music?track:'',.48)
    replace(bed,s.ambience?ambience:'',ambience==='water' ? .15 : .19)
  }
  function wake(){
    if(!s.sound||document.hidden||!window.AudioContext)return
    try{
      ctx??=new AudioContext()
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
      sync()
      return ctx
    }catch{}
  }
  function pause(){
    if(!s.sound)sync()
    ctx?.suspend().catch(()=>{})
  }
  function resume(){if(ctx)wake()}
  // Walking and skipping the guide are also valid first gestures.
  for(const event of ['click','keydown'])document.addEventListener(event,e=>{
    if(activeSlot&&e.isTrusted&&e.target.closest?.('[data-act="sound"]')==null&&ctx?.state!=='running')wake()
  },true)
  function quiet(on){
    if(!ctx||!score.level)return
    const gain=score.level.gain
    gain.cancelScheduledValues(ctx.currentTime)
    gain.setTargetAtTime(on?.1:.48,ctx.currentTime,.28)
  }
  return {sync,wake,pause,resume,quiet}
})()
