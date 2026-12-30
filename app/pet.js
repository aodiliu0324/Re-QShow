'use strict'
let model,state,lookKey,down=false,pass=true,last,delay,clickTimer,zoomTime=0
const mask=document.createElement('canvas')
mask.width=140; mask.height=226
const ctx=mask.getContext('2d',{willReadFrequently:true})
function refreshMask(){
  ctx.clearRect(0,0,140,226)
  for(const i of $('figure').children){
    if(!i.complete||!i.naturalWidth||['sparkle','background-decor','text','frame'].includes(i.dataset.slot))continue
    ctx.drawImage(i,0,0,140,226)
  }
  if(last&&!down)hover(last)
}
function hit(x,y){
  const rect=$('body').getBoundingClientRect()
  const a=Math.floor((x-rect.left)*140/rect.width),b=Math.floor((y-rect.top)*226/rect.height)
  return a>=0&&b>=0&&a<140&&b<226&&ctx.getImageData(a,b,1,1).data[3]>20
}
function hover(e){
  last={clientX:e.clientX,clientY:e.clientY}
  if(down)return
  const next=!hit(e.clientX,e.clientY)
  if(pass!==next){pass=next;send('pass',next)}
}
function say(text){
  clearTimeout(delay)
  $('bubble').hidden=!state.talk
  $('bubble').textContent=text
  delay=setTimeout(()=>$('bubble').hidden=true,3500)
}
function update(s){
  state=s
  if(!s.talk)$('bubble').hidden=true
  const key=JSON.stringify(s.look)
  if(key===lookKey)return
  lookKey=key
  dress($('figure'),model,s.look)
  for(const img of $('figure').children)img.onload=refreshMask
  refreshMask()
}
function celebrate(){
  $('body').className=''
  void $('body').offsetWidth
  $('body').className='hop'
  $('hearts').replaceChildren()
  for(let k=0;k<7;k++){
    const dot=node('i','',k%2?'✦':'♥')
    dot.style.cssText='left:'+(41+3*k)+'%;top:'+(22+Math.random()*8)+'%;--dx:'+((k-3)*13)+'px;animation-delay:'+k*40+'ms'
    dot.onanimationend=()=>dot.remove()
    $('hearts').append(dot)
  }
}
let line=0
const phrases=['在吗？我一直在线呀。','今天也要开开心心！','累了就看看窗外吧～','送你一颗小星星！','双击我，去换件衣服吧！','你的好友拍了拍你。']
function gesture(type){
  if(typeof type==='object'){hover(type);return}
  if(type==='tap'){
    if(clickTimer){clearTimeout(clickTimer);clickTimer=null;send('ward');return}
    clickTimer=setTimeout(()=>{clickTimer=null;celebrate();say(phrases[line++%phrases.length])},280)
  }else if(type==='drag'){$('body').className='drag';$('bubble').hidden=true}
  else if(type==='drop')$('body').className='drop'
  else if(type==='new'){celebrate();say('新装扮已上线！')}
}
window.addEventListener('mousemove',e=>{hover(e);if(down)send('move')})
window.addEventListener('pointerdown',e=>{
  if(e.button!==0||!hit(e.clientX,e.clientY))return
  down=true
  document.documentElement.setPointerCapture(e.pointerId)
  send('start')
})
function release(e){
  if(!down)return
  down=false
  send(e.type==='pointerup'?'end':'cancel')
  hover(e)
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
window.addEventListener('lostpointercapture',release)
window.addEventListener('contextmenu',e=>{e.preventDefault();send('menu')})
window.addEventListener('wheel',e=>{
  if(Date.now()-zoomTime>180&&e.deltaY){send('zoom',-Math.sign(e.deltaY));zoomTime=Date.now()}
})
window.desktop.load().then(data=>{
  model=createCloset(data.rows);update(data.state)
  window.desktop.onUpdate(update)
  window.desktop.onPet(gesture)
  say('双击换装 · 右键设置')
  setInterval(()=>{if(!document.hidden&&!down)refreshMask()},450)
})
