const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const createCloset=require('../app/model.js')
const hasAssets=fs.existsSync(path.join(__dirname,'../app/catalog.json'))
const fixture=Object.keys(createCloset([]).labels).map(cat=>({
 cat,id:cat+'_test',name:'test',src:'assets/'+cat+'/test.gif'
}))
const m=createCloset(hasAssets?require('../app/catalog.json'):fixture)
test('all catalog ids and layers resolve',{skip:!hasAssets},()=>{
 assert.equal(m.rows.length,1239)
 assert.equal(m.byId.size,1239)
 assert.deepEqual(m.clean(m.initial),m.initial)
 assert.equal(Object.values(m.groups).flat().length,20)
 for(const i of m.rows){
   assert.ok(m.labels[i.cat])
   const layers=m.layers(m.wear({},i.id))
   assert.ok(layers.some(l=>l.file===i.src))
   if(i.back) assert.ok(layers.some(l=>l.file===i.back))
   for(const l of layers) assert.ok(fs.existsSync(path.join(__dirname,'../app',l.file)),l.file)
 }
})
test('replacement and default layers',()=>{
 const add=(look,k)=>m.wear(look,m.byCat[k][0].id)
 const suit=add(add(m.initial,'top'),'bottom')
 assert.ok(suit.top&&suit.bottom&&!suit.outfit)
 const back=add(suit,'outfit')
 assert.ok(!back.top&&!back.bottom&&back.outfit)
 const head=add(back,'head-set')
 assert.ok(!head.hair&&!head.makeup&&head['head-set'])
 assert.ok(!add(head,'hair')['head-set'])
 assert.deepEqual(m.layers({}).map(i=>i.k),['back','bottom','top','makeup','hair'])
 assert.deepEqual(m.clean({bad:'?',hair:'not_found'}),{})
})
test('random outfits are complete, background-free and reloadable',()=>{
 for(let i=0;i<500;i++){
   const look=m.random()
   assert.ok(look.outfit||(look.top&&look.bottom))
   assert.ok(look['head-set']||(look.hair&&look.makeup))
   assert.ok(!look.backgrounds)
   assert.deepEqual(m.clean(look),look)
 }
})
