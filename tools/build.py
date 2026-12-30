"""Assemble a portable Windows x64 directory, using an existing Electron distribution."""
import os, zipfile, shutil, hashlib, subprocess, time
from pathlib import Path
root = Path(__file__).resolve().parents[1]
if not (root/'app/catalog.json').is_file():
    raise SystemExit('Import your local assets first: python tools/import.py PATH_TO_QQ_SHOW')
out = root/'dist'/'Re-QShow'
cache = Path(os.environ['LOCALAPPDATA'])
exe = out/'Re-QShow.exe'
compiler=Path(os.environ['SystemRoot'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
if compiler.exists():
    subprocess.run([compiler,'/nologo',r'/out:app\fullscreen.exe','/r:System.Windows.Forms.dll','/r:System.Drawing.dll',r'tools\Fullscreen.cs'],cwd=root,check=True)
if not exe.exists():
    local = root/'node_modules/electron/dist'
    if (local.parent/'install.js').is_file() and not (local/'electron.exe').is_file():
        subprocess.run(['node',local.parent/'install.js'],cwd=root,check=True)
    if (local/'electron.exe').exists():
        shutil.copytree(local,out,dirs_exist_ok=True)
    else:
        z = next((cache/'electron/Cache').rglob('electron-v45.0.0-win32-x64.zip'),None)
        if not z: raise RuntimeError('Install electron with npm install before building')
        if hashlib.sha256(z.read_bytes()).hexdigest() != 'ae53887a23bb640369c93dbd38c408a2af5c0deb86f2fa76c6c244cb444b7f47':
            raise ValueError('Unexpected cached Electron archive')
        with zipfile.ZipFile(z) as archive:
            archive.extractall(out)
    (out/'electron.exe').rename(exe)
    edit = next((cache/'electron-builder/Cache/winCodeSign').rglob('rcedit-x64.exe'),None)
    if edit:
        for attempt in range(4):
            time.sleep(1)
            result=subprocess.run([edit,exe,'--set-version-string','ProductName','Re-QShow','--set-version-string','FileDescription','Re-QShow · 经典桌宠','--set-file-version','1.0.0','--set-product-version','1.0.0','--set-icon',root/'app/star.ico'])
            if result.returncode==0: break
        else: print('Optional icon update skipped')
target=out/'resources/app'
shutil.copytree(root/'app',target/'app',dirs_exist_ok=True,
                ignore=shutil.ignore_patterns('fonts','screenshots','icons'))
shutil.copyfile(root/'package.json',target/'package.json')
for doc in ('README.md','NOTICE.md'):
    shutil.copyfile(root/doc,out/doc)
if (root/'docs/screenshots').is_dir():
    shutil.copytree(root/'docs/screenshots',out/'docs/screenshots',dirs_exist_ok=True)
print(exe)
