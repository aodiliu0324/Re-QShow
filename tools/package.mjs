import {packager} from '@electron/packager'
import {execFileSync,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
const mac=process.platform==='darwin'
assert(mac||process.platform==='win32')
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'))
const stage=fs.mkdtempSync(path.join(os.tmpdir(),'rq-dist-'))
const dir=path.join(stage,'src')
const out=path.resolve('dist/public')
fs.mkdirSync(path.join(dir,'app'),{recursive:true})
fs.mkdirSync(out,{recursive:true})
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit'})
// Build from an allowlist, never the user's assets, data, or local catalog.
const files=['main.cjs','check.cjs','library.cjs','starter.cjs','model.js','shared.js','preload.cjs',
 'ward.js','ward.html','ward.css','pet.js','pet.html','pet.css','star.ico','star.png']
for(const f of files)fs.copyFileSync('app/'+f,path.join(dir,'app',f))
fs.copyFileSync('package.json',path.join(dir,'package.json'))
fs.copyFileSync('NOTICE.md',path.join(dir,'NOTICE.md'))
if(!mac)run(path.join(process.env.SystemRoot,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),[
 '/nologo','/out:'+path.join(dir,'app','fullscreen.exe'),'/r:System.Windows.Forms.dll','/r:System.Drawing.dll',path.resolve('tools/Fullscreen.cs')])
const [built]=await packager({dir,out:stage,platform:process.platform,arch:process.arch,
 name:'Re-QShow',electronVersion:pkg.devDependencies.electron,appVersion:pkg.version,
 appBundleId:'io.github.aodiliu0324.ReQShow',appCategoryType:'public.app-category.entertainment',
 icon:path.resolve(mac?'app/star.icns':'app/star.ico'),prune:false,asar:false,osxSign:false})
const app=path.join(built,'Re-QShow.app')
const bin=mac?path.join(app,'Contents/MacOS/Re-QShow'):path.join(built,'Re-QShow.exe')
if(mac){
 run('codesign',['--force','--deep','--sign','-','--timestamp=none',app])
 run('codesign',['--verify','--deep','--strict','--verbose=2',app])
 assert.equal(execFileSync('lipo',['-archs',bin],{encoding:'utf8'}).trim(),process.arch==='arm64'?'arm64':'x86_64')
}
const env={...process.env}
delete env.ELECTRON_RUN_AS_NODE
const result=spawnSync(bin,['--qs-check'],{stdio:'inherit',windowsHide:true,env,timeout:90000})
if(result.error)throw result.error
const report=fs.readFileSync('check/report.txt','utf8')
console.log(report)
assert.equal(result.status,0)
assert(report.trim().endsWith('PASS'))
const name='Re-QShow-'+pkg.version+(mac?'-mac-':'-win-')+process.arch
if(mac){
 const volume=path.join(stage,'volume')
 fs.mkdirSync(volume)
 fs.renameSync(app,path.join(volume,'Re-QShow.app'))
 fs.symlinkSync('/Applications',path.join(volume,'Applications'))
 fs.copyFileSync('NOTICE.md',path.join(volume,'NOTICE.md'))
 for(const f of ['LICENSE','LICENSES.chromium.html'])if(fs.existsSync(path.join(built,f)))fs.copyFileSync(path.join(built,f),path.join(volume,f))
 const dmg=path.join(out,name+'.dmg')
 run('hdiutil',['create','-ov','-volname','Re-QShow','-srcfolder',volume,'-format','UDZO',dmg])
 run('hdiutil',['verify',dmg])
}else{
 fs.copyFileSync('NOTICE.md',path.join(built,'NOTICE.md'))
 run('python',['-c','import shutil,sys,zipfile; z=shutil.make_archive(sys.argv[1],"zip",sys.argv[2]); assert zipfile.ZipFile(z).testzip() is None',path.join(out,name),built])
}
