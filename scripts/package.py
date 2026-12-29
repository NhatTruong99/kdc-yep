"""Package local source and the standalone build without node_modules or raw screenshot bulk."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json

root = Path(__file__).resolve().parent.parent
destination = root.parent
keep_screens = {'V7-start.png', 'V6-F19.png', 'F19-mid.png', 'F47-mid.png'}
source_files = []
for folder in [root]:
    source_files.extend(p for p in folder.iterdir() if p.is_file() and p.suffix != '.log')
for name in ['art','background','characters','vehicles','fx','props','media','ui','layouts','config','src','vendor','scripts','tests','docs']:
    for p in (root / name).rglob('*'):
        if not p.is_file() or '__pycache__' in p.parts:
            continue
        if p.parent == root / 'docs' / 'evidence' and p.suffix == '.png' and p.name not in keep_screens:
            continue
        source_files.append(p)

outputs = []
for label, base, files, prefix in [
    ('source', root, source_files, 'YEP_Web_V7-source'),
    ('presentation', root/'dist', [p for p in (root/'dist').rglob('*') if p.is_file()], 'YEP_Web_V7')
]:
    target = destination / f'YEP_Web_V7-{label}.zip'
    with ZipFile(target, 'w', ZIP_DEFLATED, compresslevel=2) as archive:
        for p in sorted(set(files)):
            archive.write(p, (Path(prefix) / p.relative_to(base)).as_posix())
    with ZipFile(target) as archive:
        assert archive.testzip() is None
    outputs.append({'path':str(target), 'files':len(set(files)), 'bytes':target.stat().st_size})

(root/'docs'/'evidence'/'packages.json').write_text(json.dumps(outputs, indent=2), encoding='utf-8')
print(json.dumps(outputs, indent=2))
