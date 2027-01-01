'use strict'
// Rows use permanent species IDs. An unused alternate drawing is null.
// Both the static guide and the articulated animals address these same cells.
const portraitSheets={
  treasures:[203,204,205,206,207,208,209,210,211,212,213,214,215,216,null,null],
  weatherlife:[189,190,191,192,193,194,195,196,197,198,199,200,201,202,null,null],
  details:[100,153,74,188],
  crabs:[75,89,90,91, 97,98,99,null, 101,102,103,104, 133,134,167,168],
  prawns:[76,77,78,92, 93,109,110,130, 131,132,152,null, 170,187,169,186],
  shells:[null,66,67,68, 69,70,71,72, 73,null,81,82, 83,84,85,null],
  cowries:[87,88,105,106, 107,108,135,136, 137,154,155,171, 172,null,null,null],
  inshore:[79,80,94,95, 96,111,112,113, 114,115,116,117, 118,119,120,121],
  lagoon:[122,123,124,125, 126,127,128,129, 138,139,140,141, 142,143,144,145],
  offshore:[146,147,148,149, 150,151,156,157, 158,159,160,161, 162,163,164,165],
  reefFish:[166,173,174,175, 176,177,178,179, 180,181,182,183, 184,185,65,86]
}
const portraits=new Map()
for(const [sheet,ids] of Object.entries(portraitSheets)){
  ids.forEach((id,cell)=>{if(id!=null)portraits.set(id,{sheet,cell})})
}

function portraitCell(id){
  if(id>=65){
    const {sheet,cell}=portraits.get(id)
    return {sheet,cell,cols:Math.sqrt(portraitSheets[sheet].length)}
  }
  if(id===48)return {sheet:'sandcrab',cell:0,cols:1}
  if(id>=49)return {sheet:'oceanlife',cell:id-49,cols:4}
  return {sheet:id>=32?'tropics':id>=16?'coastal':'species',cell:id%16,cols:4}
}
function fieldAnimal(id,size){
  const {sheet,cell,cols}=portraitCell(id)
  const art=(id>=65||id===48?'portraitArt ':'')+sheet
  return sprite(cell,size,'animal '+art,Math.max(2,cols))
}
