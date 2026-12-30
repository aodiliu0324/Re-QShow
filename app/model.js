'use strict'
function createCloset(rows) {
  const archived=rows.find(i=>i.id==='outfit_2')
  if(archived) archived.name='玫红花影长裙'
  const labels = {hair:'发型',makeup:'妆容','head-set':'妆发',outfit:'套装',top:'上装',bottom:'下装',headwear:'头饰',glasses:'眼镜',earrings:'耳饰',neckwear:'颈饰','face-decor':'脸饰','other-accessories':'配饰',wings:'翅膀',companion:'陪伴',vehicle:'座驾',sparkle:'特效',text:'称号',backgrounds:'背景','background-decor':'布景',frame:'边框'}
  const groups = {'服装':['outfit','top','bottom'],'妆发':['hair','makeup','head-set'],'饰品':['headwear','glasses','earrings','neckwear','face-decor','other-accessories'],'伙伴':['companion','wings','vehicle'],'场景':['backgrounds','background-decor','sparkle','frame','text']}
  const byId = new Map(rows.map(i => [i.id,i]))
  const byCat = Object.fromEntries(Object.keys(labels).map(k=>[k,rows.filter(i=>i.cat===k)]))
  const initial = {hair:'hair_粉贝雷帽棕侧马尾',makeup:'makeup_天蓝眨眼',outfit:'outfit_可爱粉色外套套装',companion:'companion_小橘猫'}
  const fallback=rows[0]?.defaults||{}
  const original=rows[0]?.id.startsWith('local-')
  for(const k of Object.keys(initial)) if(!byId.has(initial[k])&&byCat[k].length)initial[k]=byCat[k][0].id
  if(original)initial.headwear=byCat.headwear[0].id
  const conflicts = {'head-set':['hair','makeup'],hair:['head-set'],makeup:['head-set'],outfit:['top','bottom'],top:['outfit'],bottom:['outfit']}
  function wear(base,id) {
    const item=byId.get(id)
    if (!item) return base
    const k=item.cat, next={...base}
    for (const other of conflicts[k]||[]) delete next[other]
    next[k]=id
    return next
  }
  function clean(data) {
    let look={}
    for(const [k,v] of Object.entries(data||{})) if (byId.get(v)?.cat===k) look=wear(look,v)
    return look
  }
  function random() {
    let look={}
    function add(k) {
      const list=byCat[k]
      look=wear(look,list[Math.floor(Math.random()*list.length)].id)
    }
    if(Math.random()<0.18) add('head-set')
    else { add('makeup'); add('hair') }
    if(Math.random()<0.74) add('outfit')
    else { add('top'); add('bottom') }
    for(const [k,p] of Object.entries({companion:0.45,wings:0.2,headwear:0.2,sparkle:0.17,glasses:0.08})) if(Math.random()<p) add(k)
    return look
  }
  function layers(look) {
    const result=[]
    function put(k,file) {
      if(file?.startsWith('assets/')&&file.includes('/default.')){
        const dir=file.split('/')[1]
        file=original?(k==='back'?byCat.hair[0].back:byCat[k][0].src):(fallback[dir]||file)
      }
      if(file)result.push({k,file})
    }
    function add(k,fallback) {put(k, byId.get(look[k])?.src || fallback)}
    for(const k of ['backgrounds','background-decor','vehicle','wings']) add(k)
    if(!look['head-set']) put('back',look.hair?byId.get(look.hair)?.back:'assets/back-hair/default.gif')
    if(look.outfit) add('outfit')
    else { add('bottom','assets/bottom/default.gif'); add('top','assets/top/default.gif') }
    if(look['head-set']) add('head-set')
    else { add('makeup','assets/makeup/default.png'); add('hair','assets/front-hair/default.gif') }
    for(const k of ['neckwear','earrings','face-decor','glasses','headwear','other-accessories','frame','text','companion','sparkle']) add(k)
    return result
  }
  return {rows,labels,groups,byId,byCat,initial,wear,random,layers,clean}
}
if(typeof module!=='undefined') module.exports=createCloset
