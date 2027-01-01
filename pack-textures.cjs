// Local file:// WebGL upload needs same-origin bytes. No changes to the art.
const fs=require('node:fs')
const path=require('node:path')
const dest=path.join(__dirname,'desktop/textures')
fs.mkdirSync(dest,{recursive:true})
const names=[...fs.readFileSync(path.join(__dirname,'graphics.js'),'utf8').matchAll(/url\(assets\/(\w+)\.(png|webp)\)/g)]
// Local canvas readback is limited to same-origin textures too.
const css=fs.readFileSync(path.join(__dirname,'style.css'),'utf8')
for(const row of css.split('\n')){
  if(!/^\.(animal|coastal|tropics|sprite\.oceanlife|portraitArt\.\w+|weatherlife)\{/.test(row)||row.includes('treasures'))continue
  const file=row.match(/url\(assets\/(\w+)\.(png|webp)\)/)
  if(file)names.push(file)
}
for(const [,name,ext] of names){
  const source=fs.readFileSync(path.join(__dirname,'assets',name+'.'+ext))
  fs.writeFileSync(path.join(dest,name+'.js'),"document.currentScript.texture='data:image/"+ext+";base64,"+source.toString('base64')+"'\n")
}
