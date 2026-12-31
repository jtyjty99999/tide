'use strict'
// One static pass per distinct painting. The CPU never reads back pixels.
// CSS keeps the full original visible during loading and on unsupported GPUs.
function createSceneryRenderer(canvas){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'low-power'})
  if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null
  function shader(kind,source){
    const code=gl.createShader(kind)
    gl.shaderSource(code,source);gl.compileShader(code)
    return code
  }
  const vertex=shader(gl.VERTEX_SHADER,`#version 300 es
    void main(){
      vec2 corner=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
      gl_Position=vec4(corner*2.-1.,0.,1.);
    }`)
  const programs=coastLayers.concat('').map(layer=>{
    const fragment=shader(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      precision highp sampler2D;
      uniform sampler2D inputMap;
      uniform sampler2D original;
      out vec4 color;
      vec4 sampleAt(ivec2 offset){
        ivec2 p=ivec2(gl_FragCoord.xy)+offset;
        return texelFetch(inputMap,clamp(p,ivec2(0),textureSize(inputMap,0)-1),0);
      }
      ${layer}
      void main(){
        ${layer?'color=hook();':`
          ivec2 size=textureSize(original,0)*2;
          ivec2 p=ivec2(gl_FragCoord.xy);
          p.y=size.y-1-p.y;
          float residual=texelFetch(inputMap,p/2,0)[2*(p.y%2)+p.x%2];
          vec2 uv=(vec2(p)+.5)/vec2(size);
          vec3 base=texture(original,uv).rgb;
          // Small, bounded local contrast gain so bright foam won't halo.
          vec3 nearSum=textureOffset(original,uv,ivec2(1,0)).rgb
                      +textureOffset(original,uv,ivec2(-1,0)).rgb
                      +textureOffset(original,uv,ivec2(0,1)).rgb
                      +textureOffset(original,uv,ivec2(0,-1)).rgb;
          vec3 detail=clamp((base-.25*nearSum)*.32,vec3(-.04),vec3(.04));
          color=vec4(base+detail+residual,1.);`}
      }`)
    const program=gl.createProgram()
    gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program)
    gl.deleteShader(fragment)
    return program
  })
  gl.deleteShader(vertex)
  if(programs.some(p=>!gl.getProgramParameter(p,gl.LINK_STATUS)))return null
  gl.disable(gl.DITHER)
  return image=>{
    const w=image.naturalWidth,h=image.naturalHeight
    if(Math.max(w,h)*2>gl.getParameter(gl.MAX_TEXTURE_SIZE))return false
    if(canvas.width!==2*w)canvas.width=2*w
    if(canvas.height!==2*h)canvas.height=2*h
    if(gl.drawingBufferWidth!==2*w||gl.drawingBufferHeight!==2*h)return false
    const textures=[],buffer=gl.createFramebuffer()
    function texture(source){
      const t=gl.createTexture()
      textures.push(t)
      gl.bindTexture(gl.TEXTURE_2D,t)
      const filter=source?gl.LINEAR:gl.NEAREST
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      if(source)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
      else gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,w,h)
      return t
    }
    try{
      gl.activeTexture(gl.TEXTURE0)
      const source=texture(image),scratch=[texture(),texture()]
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
      gl.viewport(0,0,w,h)
      for(const [i,p] of programs.entries()){
        gl.useProgram(p)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D,i?scratch[(i-1)%2]:source)
        if(i<coastLayers.length){
          gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,scratch[i%2],0)
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return false
        }else{
          gl.bindFramebuffer(gl.FRAMEBUFFER,null)
          gl.viewport(0,0,2*w,2*h)
          gl.activeTexture(gl.TEXTURE1)
          gl.bindTexture(gl.TEXTURE_2D,source)
          gl.uniform1i(gl.getUniformLocation(p,'original'),1)
        }
        gl.drawArrays(gl.TRIANGLES,0,3)
      }
      return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR
    }finally{
      textures.forEach(t=>gl.deleteTexture(t))
      gl.deleteFramebuffer(buffer)
    }
  }
}

// Browsers prohibit uploading file:// URLs to WebGL. The local build supplies
// the exact same bytes in a script envelope. Hosted and portable games load
// the already displayed URL directly.
function scenerySource(url){
  if(!url.startsWith('file:'))return url
  const name=url.split('/').pop().split('.')[0]
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='desktop/textures/'+name+'.js'
    script.onload=()=>{resolve(script.texture);script.remove()}
    script.onerror=()=>{reject(new Error('Missing offline texture'));script.remove()}
    document.head.append(script)
  })
}
const refreshScenery=(()=>{
  let current='',revision=0,renderer,canvas
  return async function(){
    const land=el('land')
    const enabled=!document.documentElement.hasAttribute('data-hd')&&desktopCoast(view.w,view.h)&&!portraitShore()
    const key=enabled?land.style.backgroundImage:''
    if(key===current)return
    current=key
    const turn=++revision
    if(canvas)canvas.hidden=true
    if(!key||renderer===null)return
    try{
      const url=getComputedStyle(land).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1]
      if(!url)return
      const src=await scenerySource(url)
      if(turn!==revision)return
      const image=new Image()
      image.src=src
      await image.decode()
      if(turn!==revision)return
      if(!canvas){
        canvas=document.createElement('canvas')
        canvas.hidden=true
        canvas.addEventListener('webglcontextlost',()=>{canvas.hidden=true;renderer=null})
        renderer=createSceneryRenderer(canvas)
        if(!renderer)return
        land.append(canvas)
      }
      if(renderer&&renderer(image)){
        canvas.dataset.coast=el('coastChart').dataset.coast
        canvas.hidden=false
      }
    }catch{
      // The original painting remains playable without a local pack or WebGL.
    }
  }
})()
