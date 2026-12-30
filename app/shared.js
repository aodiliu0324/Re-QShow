const $=id=>document.getElementById(id)
const send=window.desktop.action
function node(tag,cls='',text=''){
  const el=document.createElement(tag)
  el.className=cls
  el.textContent=text
  return el
}
function dress(container,model,look){
  // Reuse unchanged layers to keep GIFs playing during a clothing change.
  const old=new Map([...container.children].map(img=>[img.dataset.file,img]))
  const layers=model.layers(look).map(({k,file})=>{
    const img=old.get(file)||node('img')
    img.draggable=false
    img.alt=''
    if(!img.dataset.file) img.src=file
    img.dataset.file=file
    img.dataset.slot=k
    return img
  })
  container.replaceChildren(...layers)
}
