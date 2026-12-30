'use strict'
const fs=require('node:fs'),path=require('node:path')
const createCloset=require('./model.js')

// Only read the catalog and explicitly referenced GIF/PNG files. Never execute imported scripts.
function readLibrary(root) {
  root=fs.realpathSync(root)
  let total=0
  function read(rel) {
    if(!/^(src\/data\/categories\.ts|assets\/[^/\\:]+\/[^/\\:]+\.(gif|png))$/i.test(rel))throw Error('Invalid path')
    if(rel.split('/').some(s=>s==='..'||s==='.'))throw Error('Invalid directory')
    const file=fs.realpathSync(path.join(root,rel))
    const fromRoot=path.relative(root,file)
    if(fromRoot.startsWith('..')||path.isAbsolute(fromRoot))throw Error('External file')
    const stat=fs.statSync(file)
    total+=stat.size
    if(!stat.isFile()||stat.size>4194304||total>64*1024*1024)throw Error('Oversized file')
    return fs.readFileSync(file)
  }
  function image(rel) {
    const buf=read(rel.replace(/^\//,''))
    const type=buf.toString('ascii',0,3)==='GIF'?'gif':buf.readUInt32BE(0)===0x89504e47?'png':null
    if(!type)throw Error('Invalid image')
    return 'data:image/'+type+';base64,'+buf.toString('base64')
  }
  const source=read('src/data/categories.ts').toString('utf8')
  const cats=JSON.parse(source.slice(source.indexOf('['),source.lastIndexOf(']')+1))
  const rows=[]
  for(const cat of cats) for(const item of cat.items) {
    if(typeof item.id!=='string'||typeof item.name!=='string'||rows.length>=5000)throw Error('Invalid row')
    const entry={id:item.id,name:item.name,cat:cat.id,src:image(item.image),box:[0,0,140,226]}
    if(item.backHair)entry.back=image(item.backHair.image)
    rows.push(entry)
  }
  const model=createCloset(rows)
  if(model.byId.size!==rows.length||Object.values(model.byCat).some(list=>!list.length))throw Error('Incomplete wardrobe')
  const defaults={}
  for(const key of ['front-hair','back-hair','top','bottom','makeup'])
    defaults[key]=image('assets/'+key+'/default.'+(key==='makeup'?'png':'gif'))
  rows[0].defaults=defaults
  return rows
}
module.exports=readLibrary
