'use strict'
let model,state,config,historyList=[],step=-1,mode='all',group='服装',cat='outfit',page=0,toastTimer,dialogAction
const pageSize=15, current=()=>historyList[step]
const paths={
 all:'<path fill="#5ebcff" d="M8 3 2 6l2 6 3-1v10h10V11l3 1 2-6-6-3c0 5-8 5-8 0Z"/><path stroke="#fff" d="M9 11h6m-6 3h4"/>',
 favs:'<path fill="#ff7999" stroke="#c94770" d="M12 21C8 17 2 13 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-6 9-10 13Z"/><path stroke="white" d="M5 8q0-2 2-2"/>',
 sets:'<path fill="#ffcf66" stroke="#b9822d" d="M3 4h7l2 3h9v13H3Z"/><path fill="#fff3bb" stroke="#b9822d" d="M3 20l2-10h17l-2 10Z"/>',
 settings:'<path fill="#a1c6e2" d="m10 2 4 0 .6 2.7 2 .9 2.6-1.2 2 3-1.6 2.2.5 2 2.2 1.4-1.2 3.8-2.8.1-1.5 1.5.1 2.2-4 1.2-1.6-2-2-.6-2 1.5-3-2 1-2.5-.8-2L2 14v-4l2.5-.7.8-2L4.4 5l3-2 2 1.6Z"/><circle cx="12" cy="12" r="4" fill="white"/>',
 search:'<circle cx="10" cy="10" r="6.4" fill="none"/><path d="m15 15 6 6"/>',
 random:'<rect x="3" y="3" width="18" height="18" rx="4" fill="#d4f2ff"/><path stroke-width="3.1" d="M8 8h.1M16 16h.1M12 12h.1M8 16h.1M16 8h.1"/>'
}
for(const [id,draw] of Object.entries(paths)){
  const el=id==='search'?$('search').parentNode:$(id)
  const size=['search','random'].includes(id)?16:22
  el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true" width="'+size+'" height="'+size+'" stroke="#376ea8" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+draw+'</svg>')
}
function note(msg){
  clearTimeout(toastTimer)
  $('toast').textContent=msg;$('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,1900)
}
function preview(){
  dress($('preview'),model,current())
  $('undo').disabled=step<1
  $('redo').disabled=step>=historyList.length-1
  $('status').textContent=JSON.stringify(current())===JSON.stringify(state.look)?'我在线上':'试穿中'
}
function change(look){
  historyList.splice(step+1)
  historyList.push(look)
  if(historyList.length>80)historyList.shift()
  step=historyList.length-1
  preview();render()
}
function choose(item){
  const base={...current()}
  if(base[item.cat]===item.id){delete base[item.cat];change(base)}
  else change(model.wear(base,item.id))
}
function selectMode(next){
  mode=next;page=0;$('search').value='';render()
}
function selectCategory(k){
  cat=k
  group=Object.keys(model.groups).find(g=>model.groups[g].includes(cat))
  selectMode('all')
}
function tab(parent,title,on,fn){
  const btn=node('button',on?'on':'',title)
  btn.onclick=fn
  parent.append(btn)
}
function thumb(art,item){
  const [x,y,x2,y2]=item.box
  const zoom=Math.min(88/(x2-x),79/(y2-y),2.7)
  for(const file of [item.back,item.src].filter(Boolean)){
    const img=node('img')
    img.draggable=false;img.alt='';img.src=file
    if(item.src.startsWith('data:image/')&&!item.src.startsWith('data:image/svg')){
      img.onload=()=>{
        const c=document.createElement('canvas');c.width=140;c.height=226
        const ctx=c.getContext('2d');ctx.drawImage(img,0,0,140,226)
        const a=ctx.getImageData(0,0,140,226).data
        let l=140,r=0,t=226,b=0
        for(let p=0;p<140*226;p++)if(a[p*4+3]){
          const u=p%140,v=Math.floor(p/140)
          l=Math.min(l,u);r=Math.max(r,u+1);t=Math.min(t,v);b=Math.max(b,v+1)
        }
        if(r<=l||b<=t)return
        const z=Math.min(88/(r-l),79/(b-t),2.7)
        img.style.cssText='width:'+140*z+'px;height:'+226*z+'px;left:calc(50% - '+(l+r)/2*z+'px);top:calc(50% - '+(t+b)/2*z+'px)'
      }
    }
    img.style.width=(140*zoom)+'px'
    img.style.height=(226*zoom)+'px'
    img.style.left='calc(50% - '+((x+x2)/2*zoom)+'px)'
    img.style.top='calc(50% - '+((y+y2)/2*zoom)+'px)'
    art.append(img)
  }
}
function card(item,index){
  const set=mode==='sets',worn=!set&&current()[item.cat]===item.id
  const el=node('button','card'+(worn?' equipped':''))
  el.title=item.name+(worn?' · 点击卸下':'')
  const art=node('div','art')
  if(set){
    const figure=node('div','layers')
    dress(figure,model,item.look);art.append(figure)
  }else thumb(art,item)
  const liked=state.favs.includes(item.id)
  const heart=node('span','fav'+(liked?' yes':''),set?'×':liked?'♥':'♡')
  heart.title=set?'删除搭配':liked?'取消收藏':'收藏单品'
  heart.onclick=e=>{
    e.stopPropagation()
    if(set)ask('删除搭配',document.createTextNode('确认删除「'+item.name+'」吗？'),()=>send('remove',index))
    else send('fav',item.id)
  }
  el.onclick=()=>set?change({...item.look}):choose(item)
  el.append(art,node('small','',item.name),heart)
  return el
}
function render(){
  const q=$('search').value.trim().toLowerCase()
  for(const key of ['all','favs','sets'])$(key).classList.toggle('on',mode===key)
  $('groups').replaceChildren()
  $('cats').replaceChildren()
  $('search').placeholder=mode==='all'?'搜索全部装扮':mode==='sets'?'搜索搭配':'搜索收藏'
  if(mode==='all'){
    for(const [g,keys] of Object.entries(model.groups))tab($('groups'),g,g===group&&!q,()=>selectCategory(keys[0]))
    if(!q){
      for(const key of model.groups[group]) tab($('cats'),model.labels[key],cat===key,()=>selectCategory(key))
    }else $('cats').textContent='全部分类中的搜索结果'
  }else{
    $('groups').append(node('b','',mode==='sets'?'我的搭配簿':'我的收藏夹'))
    $('cats').textContent=mode==='sets'?'点击搭配试穿，应用后同步到桌面':'点击右上角的心形可取消收藏'
  }
  let list=mode==='sets'?state.sets:mode==='favs'?state.favs.map(id=>model.byId.get(id)):q?model.rows:model.byCat[cat]
  if(q)list=list.filter(x=>x.name.toLowerCase().includes(q))
  const total=Math.max(1,Math.ceil(list.length/pageSize))
  page=Math.min(Math.max(0,page),total-1)
  $('grid').replaceChildren()
  if(!list.length)$('grid').append(node('div','empty',q?'没有找到匹配的装扮，换个词试试吧。':mode==='sets'?'还没有保存搭配\n试穿后点击「存搭配」，下次可以一键换上。':'还没有收藏单品\n点击衣橱中的 ♡ 收藏喜欢的装扮。'))
  list.slice(page*pageSize,(page+1)*pageSize).forEach((item,i)=>$('grid').append(card(item,page*pageSize+i)))
  $('count').textContent='共 '+list.length+(mode==='sets'?' 套':' 件')
  $('pages').textContent=(page+1)+' / '+total
  $('prev').disabled=!page;$('next').disabled=page>=total-1
}
function ask(title,content,fn){
  $('title').textContent=title;$('fields').replaceChildren(content);dialogAction=fn
  $('dialog').showModal()
}
$('form').onsubmit=e=>{e.preventDefault();if(dialogAction()!==false)$('dialog').close()}
$('cancel').onclick=()=>$('dialog').close()
$('version').onclick=()=>{
  const info=node('div','attribution')
  info.append(
    node('b','','Re-QShow 1.0 · 经典 QQ 秀桌宠'),
    node('p','','本项目独立开发，未经腾讯官方背书。'),
    node('p','','素材整理与分类参考 Kay Zeng（@kayzeng777）的 QQ Show 2000。原项目说明 GIF 取自 Internet Archive 的历史存档。'),
    node('p','','QQ、QQ 秀相关商标及原始美术的权利归腾讯及各自权利人所有。详见 NOTICE.md。')
  )
  ask('关于与致谢',info,()=>{})
}
$('settings').onclick=async()=>{
  const latest=await desktop.load()
  const fields=document.createDocumentFragment()
  const scale=node('select')
  for(const n of config.scales)scale.add(new Option(n*100+'%',n,false,n===state.scale))
  const line=node('label','','人物大小');line.append(scale);fields.append(line)
  const toggles={}
  for(const [key,title] of Object.entries({top:'桌宠始终置顶',talk:'显示对话气泡',quiet:'全屏应用运行时自动隐藏',auto:'开机自动启动'})){
    if(key==='quiet'&&!config.fullscreen)continue
    const label=node('label','',title),input=node('input')
    input.type='checkbox';input.checked=key==='auto'?latest.auto:state[key]
    toggles[key]=input;label.prepend(input);fields.append(label)
  }
  const load=node('button','','导入本地经典素材…')
  load.type='button';load.onclick=()=>send('library','classic');fields.append(load)
  if(!config.starter){
    const reset=node('button','','切换至原创衣橱')
    reset.type='button';reset.onclick=()=>send('library','starter');fields.append(reset)
  }
  const exit=node('button','','退出桌宠');exit.type='button';exit.onclick=()=>send('quit');fields.append(exit)
  ask('桌宠设置',fields,()=>{
    const prefs={scale:Number(scale.value)}
    for(const [key,box] of Object.entries(toggles))prefs[key]=box.checked
    send('prefs',prefs);note('桌宠设置已更新')
  })
}
$('keep').onclick=()=>{
  const input=node('input');input.type='text';input.required=true;input.maxLength=18;input.placeholder='搭配名称'
  input.value='我的搭配 '+(state.sets.length+1)
  ask('存入搭配簿',input,()=>{
    if(!input.value.trim()){input.focus();return false}
    send('keep',{name:input.value,look:current()});note('已存入搭配簿')
  })
  input.select()
}
for(const key of ['all','favs','sets'])$(key).onclick=()=>selectMode(key)
for(const key of ['min','close'])$(key).onclick=()=>send(key)
$('search').oninput=()=>{page=0;render()}
$('undo').onclick=()=>{step--;preview();render()}
$('redo').onclick=()=>{step++;preview();render()}
$('random').onclick=()=>change(model.random())
$('clear').onclick=()=>change(state.look)
$('apply').onclick=()=>{send('apply',current());note('已应用到桌面，关闭衣橱后继续陪伴')}
$('prev').onclick=()=>{page--;render()}
$('next').onclick=()=>{page++;render()}
let lastWheel=0
$('grid').onwheel=e=>{
  if(Date.now()-lastWheel>150){lastWheel=Date.now();page+=Math.sign(e.deltaY);render()}
}
document.onkeydown=e=>{
  if($('dialog').open||e.target.tagName==='INPUT')return
  if(e.key==='Escape')send('close')
  if(e.key==='ArrowLeft')$('prev').click()
  if(e.key==='ArrowRight')$('next').click()
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey)$('undo').click()
  if((e.ctrlKey||e.metaKey)&&(e.key==='y'||(e.shiftKey&&e.key.toLowerCase()==='z')))$('redo').click()
}
desktop.load().then(data=>{
  config=data;model=createCloset(data.rows);state=data.state
  $('hint').textContent='共 '+data.rows.length.toLocaleString('en-US')+' 件装扮　·　再次点击可卸下，滚轮可翻页'
  change(state.look)
  desktop.onUpdate(s=>{state=s;preview();render()})
  desktop.onPet(type=>{if(type==='saveError')note('无法写入存档，请检查目录权限')})
})
