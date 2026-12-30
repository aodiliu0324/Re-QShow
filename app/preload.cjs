const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('desktop',{
  load:()=>ipcRenderer.invoke('load'),
  action:(type,value)=>ipcRenderer.send('action',type,value),
  onUpdate:fn=>ipcRenderer.on('update',(_,state)=>fn(state)),
  onPet:fn=>ipcRenderer.on('gesture',(_,type)=>fn(type))
})
