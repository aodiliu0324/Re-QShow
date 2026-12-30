import {packager} from '@electron/packager'
import {execFileSync,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
assert(process.platform==='win32'&&process.arch==='x64','Windows x64 required')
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
run(path.join(process.env.SystemRoot,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),[
 '/nologo','/out:'+path.join(dir,'app','fullscreen.exe'),'/r:System.Windows.Forms.dll','/r:System.Drawing.dll',path.resolve('tools/Fullscreen.cs')])
const [built]=await packager({dir,out:stage,platform:process.platform,arch:process.arch,
 name:'Re-QShow',electronVersion:pkg.devDependencies.electron,appVersion:pkg.version,
 appBundleId:'io.github.aodiliu0324.ReQShow',appCategoryType:'public.app-category.entertainment',
 icon:path.resolve('app/star.ico'),prune:false,asar:false})
const bin=path.join(built,'Re-QShow.exe')
const env={...process.env}
delete env.ELECTRON_RUN_AS_NODE
const result=spawnSync(bin,['--qs-check'],{stdio:'inherit',windowsHide:true,env,timeout:90000})
if(result.error)throw result.error
const report=fs.readFileSync('check/report.txt','utf8')
console.log(report)
assert.equal(result.status,0)
assert(report.trim().endsWith('PASS'))
const name='Re-QShow-'+pkg.version+'-win-x64'
fs.copyFileSync('NOTICE.md',path.join(built,'NOTICE.md'))
 run('python',['-c','import shutil,sys,zipfile; z=shutil.make_archive(sys.argv[1],"zip",sys.argv[2]); assert zipfile.ZipFile(z).testzip() is None',path.join(out,name),built])
