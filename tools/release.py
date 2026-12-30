"""Build a local portable archive of a tested distribution."""
from pathlib import Path
import zipfile
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
app=dist/'Re-QShow'
assert (app/'Re-QShow.exe').is_file()

archive=dist/'Re-QShow-1.0.0-win-x64.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
    for file in sorted(app.rglob('*')):
        if file.is_file():
            z.write(file,file.relative_to(dist))
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    print(len(z.namelist()),'files verified',archive.stat().st_size,'bytes')
