'use strict'
const {app,dialog,BrowserWindow,ipcMain,Menu,Tray,screen,nativeImage}=require('electron')
const fs=require('node:fs'), path=require('node:path')
const mac=process.platform==='darwin'
const test=process.argv.includes('--qs-check')
app.setName('Re-QShow')
if(!mac)app.setAppUserModelId('io.github.aodiliu0324.ReQShow')
if(test) app.setPath('userData',fs.mkdtempSync(path.join(app.getPath('temp'),'qs-check-')))
else app.setPath('userData',path.join(app.getPath('appData'),'Re-QShow'))
const home=app.getPath('userData')
const libFile=path.join(home,'library.json')
const useStarter=path.join(home,'starter.flag')
const bundled=path.join(__dirname,'catalog.json')
const external=!fs.existsSync(useStarter)&&fs.existsSync(libFile)
const starter=!external&&(fs.existsSync(useStarter)||!fs.existsSync(bundled))
const rows=starter?require('./starter.cjs')():JSON.parse(fs.readFileSync(external?libFile:bundled,'utf8'))
const model=require('./model.js')(rows)
const data=path.join(home,starter?'starter-closet.json':'closet.json')
const icon=path.join(__dirname,mac?'star.png':'star.ico')
async function switchLibrary(reset){
  const folder=reset?null:await dialog.showOpenDialog(ward,{title:'选择包含 assets 和 src 的 QQ Show 2000 目录',properties:['openDirectory']})
  if(!reset&&folder.canceled)return
  try{
    const list=reset?null:require('./library.cjs')(folder.filePaths[0])
    const confirm=await dialog.showMessageBox(ward,{type:'question',message:reset?'切换至原创衣橱？':'导入 '+list.length+' 件装扮并替换本地素材库？',detail:'程序将重新启动。请先保存试穿搭配。两套衣橱分别存档。',buttons:['取消','切换并重启'],cancelId:0,defaultId:1})
    if(confirm.response!==1)return
    if(reset)fs.writeFileSync(useStarter,'1')
    else{
      fs.writeFileSync(libFile+'.tmp',JSON.stringify(list))
      fs.renameSync(libFile+'.tmp',libFile)
      if(fs.existsSync(useStarter))fs.unlinkSync(useStarter)
    }
    app.relaunch()
    app.quit()
  }catch(e){
    dialog.showErrorBox('无法导入','请选择有权使用的完整素材目录，需包含 assets 和 src/data/categories.ts。请检查文件和磁盘空间。')
  }
}
const defaults={look:model.initial,scale:1.5,top:true,talk:true,quiet:false,pos:null,favs:[],sets:[]}
let state,pet,ward,tray,hidden=false,paused=false,drag=null,watch,pass=true,first=true
const scales=[1,1.25,1.5,1.75,2,2.5,3]
function restore(){
  const files=[data,data+'.bak']
  // Import an existing v1 profile once. Never change the old profile.
  if(!starter&&!test&&!files.some(f=>fs.existsSync(f))){
    const legacy=path.join(app.getPath('appData'),'StarCloset','closet.json')
    files.push(legacy,legacy+'.bak')
  }
  for(const file of files){
    try{
      const d=JSON.parse(fs.readFileSync(file,'utf8'))
      const favs=d.favs.filter(id=>model.byId.has(id))
      const sets=d.sets.map(s=>({name:String(s.name).slice(0,18),look:model.clean(s.look)}))
      first=false
      return {...defaults,look:model.clean(d.look),favs,sets,scale:scales.includes(d.scale)?d.scale:1.5,
        top:d.top!==false,talk:d.talk!==false,quiet:!!d.quiet,
        pos:Number.isInteger(d.pos?.x)&&Number.isInteger(d.pos?.y)?d.pos:null}
    }catch{}
  }
  return {...defaults}
}
function save(){
  try{
    fs.writeFileSync(data+'.tmp',JSON.stringify(state,null,2))
    if(fs.existsSync(data)) fs.copyFileSync(data,data+'.bak')
    fs.renameSync(data+'.tmp',data)
  }catch(e){
    console.error(e)
    ward?.webContents.send('gesture','saveError')
  }
}
function update(){
  save()
  for(const w of [pet,ward]) w?.webContents.send('update',state)
  menus()
}
function createWindow(options){
  const w=new BrowserWindow({show:false,acceptFirstMouse:true,frame:false,icon,autoHideMenuBar:true,
    webPreferences:{offscreen:test,backgroundThrottling:!test,preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false},
    ...options})
  w.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  w.webContents.on('will-navigate',e=>e.preventDefault())
  w.webContents.setZoomFactor(1)
  w.webContents.on('before-input-event',(e,input)=>{
    if(input.control && ['=','+','-','0'].includes(input.key)) e.preventDefault()
  })
  return w
}
function openWard(){
  if(ward){
    if(ward.isMinimized())ward.restore()
    if(!test){ward.show();ward.focus()}
    return
  }
  const area=screen.getDisplayMatching(pet.getBounds()).workArea
  const zoom=Math.min(1,(area.width-16)/888,(area.height-16)/650)
  const width=Math.round(888*zoom),height=Math.round(650*zoom)
  ward=createWindow({width,height,x:Math.round(area.x+(area.width-width)/2),y:Math.round(area.y+(area.height-height)/2),
    resizable:false,maximizable:false,backgroundColor:'#e0f3ff',title:'Re-QShow · 经典 QQ 秀'})
  ward.webContents.setZoomFactor(zoom)
  ward.on('closed',()=>{ward=null;syncVisibility()})
  ward.once('ready-to-show',()=>{if(!test) {ward?.show();syncVisibility()}})
  ward.on('minimize',syncVisibility)
  ward.on('restore',syncVisibility)
  ward.loadFile(path.join(__dirname,'ward.html'))
}
function syncVisibility(){
  if(!pet||pet.isDestroyed()||test)return
  const editing=ward?.isVisible()&&!ward.isMinimized()
  pet.setAlwaysOnTop(state.top&&!editing,'floating')
  if(hidden||paused)pet.hide()
  else if(!pet.isVisible())pet.showInactive()
}
function fit(pos,area,w,h){
  const clamp=(v,a,b)=>Math.round(Math.max(a,Math.min(v,b)))
  return {x:clamp(pos.x,area.x,area.x+area.width-w),y:clamp(pos.y,area.y,area.y+area.height-h)}
}
function place(scale,center=false){
  const prev=pet.getBounds(), width=Math.round(140*scale),height=Math.round(226*scale)+60
  const area=(state.pos&&!center?screen.getDisplayMatching({...state.pos,width,height}):screen.getPrimaryDisplay()).workArea
  const pos=(!state.pos||center)?{x:area.x+area.width-width-40,y:area.y+area.height-height-12}:
    {x:state.pos.x+(scale===state.scale?0:(prev.width-width)/2),y:state.pos.y+(scale===state.scale?0:prev.height-height)}
  state.pos=fit(pos,area,width,height); state.scale=scale
  pet.setBounds({...state.pos,width,height})
}
function startDrag(){
  if(drag)return
  const start=screen.getCursorScreenPoint(), bounds=pet.getBounds()
  drag={start,bounds,moved:false}
}
function moveDrag(){
  if(!drag)return
  const p=screen.getCursorScreenPoint(),{start,bounds}=drag
  const dx=p.x-start.x,dy=p.y-start.y
  if(!drag.moved&&Math.hypot(dx,dy)<4)return
  if(!drag.moved)pet.webContents.send('gesture','drag')
  drag.moved=true
  const pos=fit({x:bounds.x+dx,y:bounds.y+dy},screen.getDisplayNearestPoint(p).workArea,bounds.width,bounds.height)
  state.pos=pos
  pet.setPosition(pos.x,pos.y)
}
function finishDrag(cancel){
  if(!drag)return
  moveDrag()
  if(drag.moved){save();pet.webContents.send('gesture','drop')}
  else if(!cancel)pet.webContents.send('gesture','tap')
  drag=null
}
function toggle(){hidden=!hidden;syncVisibility();menus()}
function random(){state.look=model.random();update();pet.webContents.send('gesture','new')}
function menu(){
  return Menu.buildFromTemplate([
    {label:'打开我的衣橱',click:openWard},{label:'随机换装',click:random},
    {type:'separator'},{label:hidden?'显示桌宠':'隐藏桌宠',click:toggle},
    {label:'找回桌宠',click:()=>{hidden=false;place(state.scale,true);syncVisibility();update()}},
    {label:'始终置顶',type:'checkbox',checked:state.top,click:()=>{state.top=!state.top;syncVisibility();update()}},
    {label:'对话气泡',type:'checkbox',checked:state.talk,click:()=>{state.talk=!state.talk;update()}},
    {label:'人物大小',submenu:scales.map(x=>({label:x*100+'%',type:'radio',checked:x===state.scale,click:()=>{place(x);update()}}))},
    {type:'separator'},{label:'退出 Re-QShow',click:()=>app.quit()}
  ])
}
function menus(){tray?.setContextMenu(menu())}
function watchFullscreen(){
  const bin=path.join(__dirname,'fullscreen.exe')
  if(mac){pet.setVisibleOnAllWorkspaces(true,{visibleOnFullScreen:!state.quiet,skipTransformProcessType:true});return}
  if(!state.quiet){watch?.kill();watch=null;paused=false;syncVisibility();return}
  if(watch||!fs.existsSync(bin))return
  const proc=watch=require('node:child_process').spawn(bin,[String(process.pid)],{windowsHide:true,stdio:['ignore','pipe','ignore']})
  proc.stdout.on('data',chunk=>{
    if(proc!==watch)return
    paused=chunk.toString().trim().endsWith('1')
    syncVisibility()
  })
  function stopped(){if(proc===watch){watch=null;paused=false;syncVisibility()}}
  proc.on('error',stopped);proc.on('exit',stopped)
}
ipcMain.handle('load',e=>{
  if(![pet,ward].some(w=>w?.webContents===e.sender))throw Error('Invalid window')
  return {rows,state,scales,starter,mac,auto:!test&&app.getLoginItemSettings().openAtLogin,fullscreen:mac||fs.existsSync(path.join(__dirname,'fullscreen.exe'))}
})
ipcMain.on('action',(e,type,v)=>{
  if(e.sender===pet?.webContents){
    switch(type){
      case 'pass': if(!drag&&pass!==!!v){pass=!!v;pet.setIgnoreMouseEvents(pass,pass?{forward:true}:{})} break
      case 'start':startDrag();break
      case 'move':moveDrag();break
      case 'end':finishDrag(false);break
      case 'cancel':finishDrag(true);break
      case 'ward':openWard();break
      case 'menu':finishDrag(true);menu().popup({window:pet});break
      case 'zoom':{
        const next=scales[scales.indexOf(state.scale)+Math.sign(v)]
        if(next){place(next);update()} break
      }
    }
    return
  }
  if(e.sender!==ward?.webContents)return
  switch(type){
    case 'library':if(!test)switchLibrary(v==='starter');return
    case 'close':ward.close();return
    case 'min':ward.minimize();return
    case 'apply':state.look=model.clean(v);hidden=false;syncVisibility();pet.webContents.send('gesture','new');break
    case 'fav':if(!model.byId.has(v))return
      state.favs=state.favs.includes(v)?state.favs.filter(x=>x!==v):[v,...state.favs];break
    case 'keep':if(!v?.name?.trim())return
      state.sets=[{name:v.name.trim().slice(0,18),look:model.clean(v.look)},...state.sets];break
    case 'remove':if(!Number.isInteger(v)||v<0)return
      state.sets.splice(v,1);break
    case 'prefs':
      if(!scales.includes(v.scale))return
      if(!test&&app.isPackaged&&v.auto!==app.getLoginItemSettings().openAtLogin)app.setLoginItemSettings({openAtLogin:!!v.auto})
      state.talk=!!v.talk;state.top=!!v.top;state.quiet=!!v.quiet
      place(v.scale);watchFullscreen();syncVisibility();break
    case 'quit':app.quit();return
    default:return
  }
  update()
})
if(!test&&!app.requestSingleInstanceLock())app.quit()
else{
  app.on('activate',()=>{if(pet&&!test)openWard()})
  app.on('second-instance',()=>{if(pet)openWard()})
  app.on('before-quit',()=>{watch?.kill();tray?.destroy();tray=null})
  app.whenReady().then(()=>{
    if(mac)Menu.setApplicationMenu(Menu.buildFromTemplate([
      {role:'appMenu'},{role:'editMenu'},{role:'windowMenu'}
    ]))
    state=restore()
    pet=createWindow({width:210,height:399,title:'Re-QShow',transparent:true,resizable:false,hasShadow:false,
      alwaysOnTop:state.top,skipTaskbar:true,focusable:false,backgroundColor:'#00000000'})
    place(state.scale)
    pet.setIgnoreMouseEvents(true,{forward:true})
    pet.on('closed',()=>{pet=null;if(tray)app.quit()})
    pet.once('ready-to-show',()=>{syncVisibility();if(first&&!test)openWard()})
    pet.loadFile(path.join(__dirname,'pet.html'))
    screen.on('display-removed',()=>place(state.scale))
    screen.on('display-metrics-changed',()=>place(state.scale))
    const star=nativeImage.createFromPath(icon)
    if(star.isEmpty())throw Error('Tray icon unavailable')
    tray=new Tray(mac?star.resize({width:18,height:18}):star)
    tray.setToolTip(mac?'Re-QShow · 点击打开菜单':'Re-QShow · 双击换装，右键设置')
    tray.on('double-click',openWard)
    menus()
    if(test){
      if(mac)watchFullscreen()
      openWard()
      require('./check.cjs')({app,pet,ward,save,restore,state,model,screen})
    }else{
      watchFullscreen();save()
      // Recover hover if Windows did not forward the initial mouse move.
      let inside=false
      setInterval(()=>{
        if(!pet?.isVisible()||drag)return
        const p=screen.getCursorScreenPoint(),b=pet.getBounds()
        const x=p.x-b.x,y=p.y-b.y
        const over=x>=0&&y>=0&&x<b.width&&y<b.height
        if((over&&pass)||(!over&&inside))pet.webContents.send('gesture',{clientX:x,clientY:y})
        inside=over
      },100)
    }
  })
}
