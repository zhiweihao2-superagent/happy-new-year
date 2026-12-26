"""Assemble the two delivery targets without packaging preview storage into the mini tool."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import subprocess, shutil
base = Path(__file__).resolve().parents[1]
src = base / 'dist'
out = base / 'release'
out.mkdir(exist_ok=True)
subprocess.run(['node',str(base/'.codex/skills/minitool-zip-builder/scripts/audit_artifact.mjs'),str(src)], check=True)
with ZipFile(out/'new-year-v1.zip','w',ZIP_DEFLATED) as bundle:
    for f in sorted(src.rglob('*')):
        if f.is_file():
            bundle.write(f,f.relative_to(src))
with ZipFile(out/'new-year-v1.zip') as bundle:
    assert not bundle.testzip() and 'index.html' in bundle.namelist()
    assert (out/'new-year-v1.zip').stat().st_size <= 10*1024**2
site = out / 'pages'
shutil.copytree(src,site,dirs_exist_ok=True)
shutil.copyfile(base/'scripts/preview-store.js',site/'preview-store.js')
entry = site/'index.html'
entry.write_text(entry.read_text().replace('<script defer src="game.js','<script defer src="preview-store.js"></script><script defer src="game.js'))
(site/'.nojekyll').touch()
