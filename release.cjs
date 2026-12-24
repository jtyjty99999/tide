// Render the same Markdown history for file://, GitHub Pages and the Mac app.
const fs=require('node:fs')
const path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function readEntry(entry){
  const [heading,...items]=entry.trim().split(/\r?\n/).filter(Boolean)
  const match=/^v(\d+\.\d+\.\d+) · (\d{4}-\d\d-\d\d) · (.+)$/.exec(heading)
  if(!match||!items.length||items.some(item=>!item.startsWith('- ')))throw Error('请检查更新记录格式 '+heading)
  const [,v,date,title]=match
  const [major,minor,patch]=v.split('.').map(Number)
  const tag=patch?'h4':'h3'
  const html=`<${tag}><b>v${v}</b>${escape(title)}</${tag}><time>${date}</time>
<ul>${items.map(item=>'<li>'+escape(item.slice(2))+'</li>').join('')}</ul>`
  return {v,major,minor,patch,html}
}

function renderHistory(markdown){
  const notes=[]
  let previous,version,build=0
  for(const group of markdown.trim().split(/^## /m).slice(1)){
    const [base,...fixes]=group.split(/^### /m).map(readEntry)
    if(base.patch!==0)throw Error('修复版需放在对应功能版下，使用三级标题 '+base.v)
    if(previous&&(base.major>previous.major||base.major===previous.major&&base.minor>=previous.minor)){
      throw Error('功能版需从新到旧且不能重复 '+base.v)
    }
    previous=base
    let last=Infinity
    for(const fix of fixes){
      if(fix.major!==base.major||fix.minor!==base.minor||!fix.patch)throw Error('修复版与功能版不匹配 '+fix.v)
      if(fix.patch>=last)throw Error('同组修复版需从新到旧且不能重复 '+fix.v)
      last=fix.patch
    }
    version??=(fixes[0]||base).v
    build+=1+fixes.length
    const patches=fixes.map(fix=>'<div class="patch">'+fix.html+'</div>').join('')
    notes.push('<section>'+base.html+patches+'</section>')
  }
  if(!version)throw Error('缺少更新记录')
  return {version,build,notes}
}

function sync(check=false){
  const {version,build,notes}=renderHistory(read('CHANGELOG.md'))
  function update(name,pattern,result){
    const src=read(name)
    if(!pattern.test(src))throw Error('未找到版本标记 '+name)
    const next=src.replace(pattern,()=>result)
    if(src===next)return
    if(check)throw Error(name+' 的版本信息过期，请运行 node release.cjs')
    fs.writeFileSync(path.join(__dirname,name),next)
  }
  update('index.html',/<template id="releaseNotes"[^>]*>[\s\S]*?<\/template>/,
    `<template id="releaseNotes" data-version="v${version}">\n${notes.join('\n')}\n</template>`)
  update('Info.plist',/<key>CFBundleVersion<\/key><string>.*?<\/string>\n<key>CFBundleShortVersionString<\/key><string>.*?<\/string>/,
    `<key>CFBundleVersion</key><string>${build}</string>\n<key>CFBundleShortVersionString</key><string>${version}</string>`)
  return version
}
module.exports=sync
module.exports.renderHistory=renderHistory
if(require.main===module)console.log('潮间日记 v'+sync())
