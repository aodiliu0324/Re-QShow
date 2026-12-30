"""Import a QQ Show web catalog. The input tree is read-only."""
from pathlib import Path
import json, sys, shutil
from PIL import Image

if len(sys.argv) != 2:
    raise SystemExit('Usage: python tools/import.py PATH_TO_QQ_SHOW')
src = Path(sys.argv[1]).resolve()
dest = Path(__file__).resolve().parents[1] / 'app'
assert dest != src and src not in dest.parents
raw = (src/'src/data/categories.ts').read_text(encoding='utf8')
groups = json.loads(raw[raw.index('['):raw.rindex(']')+1])
def copy_image(rel):
    source = (src / rel).resolve()
    target = (dest / rel).resolve()
    if (not source.is_relative_to(src / 'assets') or not target.is_relative_to(dest / 'assets')
            or source.suffix.lower() not in ('.png', '.gif')):
        raise ValueError(f'Invalid image path: {rel}')
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
    return target

for category in ('front-hair','back-hair','top','bottom','makeup'):
    ext = 'png' if category == 'makeup' else 'gif'
    copy_image(f'assets/{category}/default.{ext}')
catalog = []
for group in groups:
    for row in group['items']:
        path = row['image'].lstrip('/')
        file = copy_image(path)
        with Image.open(file) as im:
            if im.format == 'PNG' and file.suffix == '.gif':
                path = path[:-4]+'.png'
                shutil.copyfile(file, dest/path)
            box = im.convert('RGBA').getchannel('A').getbbox()
            try:
                for frame in range(1, im.n_frames):
                    im.seek(frame)
                    im.load()
            except OSError:
                # Only this specific archived file has an incomplete final frame.
                if file.name != '可爱兔子贝雷.gif': raise
                with Image.open(file) as first:
                    path = path[:-4]+'.png'
                    first.convert('RGBA').save(dest/path)
        entry = dict(id=row['id'], name=row['name'], cat=group['id'], src=path, box=box or [0,0,140,226])
        if row.get('backHair'):
            entry['back'] = row['backHair']['image'].lstrip('/')
            copy_image(entry['back'])
        catalog.append(entry)
assert len(set(x['id'] for x in catalog))==len(catalog)
(dest/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=1),encoding='utf8')
print(len(catalog), 'items')
