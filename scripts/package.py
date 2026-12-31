"""Create and verify the two V7.1 release archives from this workspace."""

import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
EVIDENCE = ROOT / 'docs' / 'evidence' / 'v7.1' / 'release'
SOURCE_DIRS = ['art', 'assets', 'background', 'characters', 'config', 'docs', 'fx',
               'layouts', 'media', 'props', 'scripts', 'src', 'tests', 'ui', 'vehicles', 'vendor']
SOURCE_FILES = ['.gitignore', 'README.md', 'check.cjs', 'data.js', 'engine.js', 'index.html',
                'layers.html', 'layers.js', 'package-lock.json', 'package.json', 'preview.js',
                'road.js', 'sound.js', 'start.bat', 'start.command', 'timeline.json', 'YEP_V6.srt']
RUNTIME_DIRS = {'art', 'background', 'characters', 'config', 'fx', 'layouts', 'media', 'props', 'ui', 'vehicles', 'vendor'}
RUNTIME_FILES = {'BUILD.json', 'scripts/server.cjs', 'src/core.js', 'src/visual.js'} | (
    set(SOURCE_FILES) - {'.gitignore', 'check.cjs', 'package-lock.json', 'package.json'}
)
RUNTIME_3D = {'models', 'textures', 'decals', 'environments'}
OMIT_EXTENSIONS = {'.zip', '.7z', '.tar', '.gz', '.bak', '.old', '.tmp', '.log', '.pyc'}
COMPRESSED_EXTENSIONS = {'.blend', '.jpeg', '.jpg', '.mp3', '.mp4', '.png', '.webp'}


def sha256(file):
    with file.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def allowed(file):
    return (file.is_file() and not file.is_symlink() and file.suffix.lower() not in OMIT_EXTENSIONS
            and '__pycache__' not in file.parts and not file.name.endswith(('.blend1', '.blend2', '~')))


def source_files():
    yield from (ROOT / name for name in SOURCE_FILES)
    for folder in SOURCE_DIRS:
        for file in (ROOT / folder).rglob('*'):
            if allowed(file) and file != EVIDENCE / 'packages.json':
                yield file
    previews = ROOT / 'previews' / 'v7.1'
    for file in previews.glob('*'):
        if allowed(file) and file.suffix in {'.png', '.jpg', '.mp4'} and not file.name.endswith('.rendering.mp4'):
            yield file


def presentation_files():
    for file in DIST.rglob('*'):
        if not file.is_file():
            continue
        relative = file.relative_to(DIST)
        parts = relative.parts
        accepted = (relative.as_posix() in RUNTIME_FILES or parts[0] in RUNTIME_DIRS
                    or parts[:2] in {('assets', 'audio'), ('assets', 'fonts'), ('assets', 'v7')}
                    or len(parts) == 4 and parts[:2] == ('assets', 'driving-3d') and parts[2] in RUNTIME_3D)
        if not accepted or not allowed(file) or file.suffix.lower() in {'.blend', '.py', '.cjs'} and relative.as_posix() != 'scripts/server.cjs':
            raise ValueError(f'Unexpected runtime file: {relative}')
        yield file


def archive_files(target, base, files, presentation=False):
    entries = {file.relative_to(base).as_posix(): file for file in files}
    required = {'index.html', 'scripts/server.cjs', 'start.bat', 'start.command'}
    required |= {'config/edit.js', 'assets/audio/music/we-are-one.mp3', 'assets/fonts/be-vietnam-pro/OFL.txt'}
    required |= {'BUILD.json'} if presentation else {'package-lock.json', 'tests/release.cjs', 'docs/DELIVERY_REPORT.md'}
    if missing := required - entries.keys():
        raise ValueError(f'Incomplete archive: {sorted(missing)}')
    for suffix in ('.glb',) if presentation else ('.glb', '.blend'):
        if sum(name.endswith(suffix) for name in entries) != 12:
            raise ValueError(f'Expected 12 {suffix} files')
    pending = target.with_suffix('.zip.tmp')
    try:
        with ZipFile(pending, 'w', ZIP_DEFLATED, compresslevel=4) as archive:
            for name, file in sorted(entries.items()):
                if name == 'start.command':
                    info = ZipInfo.from_file(file, name)
                    info.create_system = 3
                    info.external_attr = 0o100755 << 16
                    archive.writestr(info, file.read_bytes().replace(b'\r\n', b'\n'), compress_type=ZIP_DEFLATED)
                else:
                    method = ZIP_STORED if file.suffix.lower() in COMPRESSED_EXTENSIONS else ZIP_DEFLATED
                    archive.write(file, name, compress_type=method)
        with ZipFile(pending) as archive:
            if archive.testzip() is not None or set(archive.namelist()) != entries.keys():
                raise ValueError(f'Archive integrity failed: {target}')
        pending.replace(target)
    finally:
        pending.unlink(missing_ok=True)
    return {'path': str(target), 'files': len(entries), 'bytes': target.stat().st_size, 'sha256': sha256(target)}


def verify_extracted(target):
    with TemporaryDirectory(prefix='yep-v7-1-extracted-') as temp:
        folder = Path(temp)
        with ZipFile(target) as archive:
            for name in archive.namelist():
                parts = PurePosixPath(name)
                if parts.is_absolute() or '..' in parts.parts or '\\' in name or ':' in name:
                    raise ValueError(f'Invalid archive entry: {name}')
            archive.extractall(folder)
        for file in presentation_files():
            extracted = folder / file.relative_to(DIST)
            if file.name == 'start.command':
                if extracted.read_bytes() != file.read_bytes().replace(b'\r\n', b'\n'):
                    raise ValueError(f'Extracted launcher differs: {extracted}')
            elif sha256(file) != sha256(extracted):
                raise ValueError(f'Extracted file differs: {extracted}')
        env = {**os.environ, 'YEP_ROOT': str(folder), 'YEP_EVIDENCE': str(EVIDENCE)}
        subprocess.run(['node', 'tests/release.cjs', 'smoke'], cwd=ROOT, env=env, check=True)
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only', choices=['source', 'presentation'])
    parser.add_argument('--verify', action='store_true', help='Run offline 3D/2D/audio smoke test from the extracted Presentation ZIP')
    args = parser.parse_args()
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    report = EVIDENCE / 'packages.json'
    outputs = json.loads(report.read_text(encoding='utf-8')) if report.exists() and args.only else {}
    if args.only != 'source':
        target = ROOT.parent / 'YEP_Web_V7_1_Presentation.zip'
        outputs['presentation'] = archive_files(target, DIST, presentation_files(), presentation=True)
        if args.verify:
            outputs['presentation']['extractedSmoke'] = verify_extracted(target)
    if args.only != 'presentation':
        target = ROOT.parent / 'YEP_Web_V7_1_Source.zip'
        outputs['source'] = archive_files(target, ROOT, source_files())
    report.write_text(json.dumps(outputs, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(outputs, indent=2))


if __name__ == '__main__':
    main()
