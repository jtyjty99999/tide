// Render the same Markdown history for file://, GitHub Pages and the Mac app.
const fs=require('node:fs')
const path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function sync(check=false){
  const history=read('CHANGELOG.md').trim().split(/^## /m).slice(1)
  let previous=Infinity,version
  const notes=history.map(entry=>{
    const [heading,...items]=entry.trim().split(/\r?\n/).filter(Boolean)
    const match=/^v(\d+\.\d+\.\d+) · (\d{4}-\d\d-\d\d) · (.+)$/.exec(heading)
    if(!match||!items.length||items.some(item=>!item.startsWith('- ')))throw Error('请检查更新记录格式 '+heading)
    const [,v,date,title]=match
    const order=v.split('.').reduce((n,part)=>n*1000+Number(part),0)
    if(order>=previous)throw Error('版本号需从新到旧且不能重复 '+v)
    previous=order
    version??=v
    return `<section><h3><b>v${v}</b>${escape(title)}</h3><time>${date}</time>
<ul>${items.map(item=>'<li>'+escape(item.slice(2))+'</li>').join('')}</ul></section>`
  })
  if(!version)throw Error('缺少更新记录')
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
    `<key>CFBundleVersion</key><string>${history.length}</string>\n<key>CFBundleShortVersionString</key><string>${version}</string>`)
  return version
}
module.exports=sync
if(require.main===module)console.log('潮间日记 v'+sync())
